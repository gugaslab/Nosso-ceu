import { randomUUID } from 'node:crypto'
import { createWriteStream, promises as fs } from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import sharp, { type Metadata } from 'sharp'
import { BadRequestError } from '../../shared/errors/app-error'
import type { PhotoStorageContract, StoredPhotoImages } from '../../modules/photos/photo.types'

const acceptedFormats: Record<string, { mime: string; extensions: string[] }> = {
  jpeg: { mime: 'image/jpeg', extensions: ['.jpg', '.jpeg'] },
  png: { mime: 'image/png', extensions: ['.png'] },
  webp: { mime: 'image/webp', extensions: ['.webp'] }
}

export class ImageStorage implements PhotoStorageContract {
  readonly photosPath: string
  private readonly uploadsPath: string

  constructor(storagePath: string) {
    this.photosPath = path.join(storagePath, 'photos')
    this.uploadsPath = path.join(storagePath, 'uploads')
  }

  async initialize(): Promise<void> {
    await Promise.all([
      fs.mkdir(path.join(this.photosPath, 'originals'), { recursive: true }),
      fs.mkdir(path.join(this.photosPath, 'thumbnails'), { recursive: true }),
      fs.mkdir(path.join(this.photosPath, 'medium'), { recursive: true }),
      fs.mkdir(path.join(this.photosPath, 'demo'), { recursive: true }),
      fs.mkdir(this.uploadsPath, { recursive: true })
    ])
  }

  async storeImage(
    stream: AsyncIterable<Uint8Array>,
    originalName: string,
    mimeType: string
  ): Promise<StoredPhotoImages> {
    const extension = path.extname(originalName).toLowerCase()
    const extFormat = Object.entries(acceptedFormats).find(([, value]) => value.extensions.includes(extension))
    if (!extFormat || extFormat[1].mime !== mimeType.toLowerCase()) {
      for await (const _chunk of stream) {
        // Consume rejected multipart streams so the request can finish cleanly.
      }
      throw new BadRequestError('Formato de imagem inválido. Envie JPEG, PNG ou WebP.')
    }

    const id = randomUUID()
    const temporaryPath = path.join(this.uploadsPath, `${id}.upload`)
    const originalPath = path.join(this.photosPath, 'originals', `${id}${extension}`)
    const thumbnailPath = path.join(this.photosPath, 'thumbnails', `${id}.webp`)
    const mediumPath = path.join(this.photosPath, 'medium', `${id}.webp`)
    const files = [temporaryPath, originalPath, thumbnailPath, mediumPath]

    try {
      await pipeline(Readable.from(stream), createWriteStream(temporaryPath, { flags: 'wx' }))
      let metadata: Metadata
      try {
        metadata = await sharp(temporaryPath, { failOn: 'error', limitInputPixels: 100_000_000 }).metadata()
      } catch {
        throw new BadRequestError('O arquivo enviado não é uma imagem válida.')
      }

      const matchingFormat = acceptedFormats[metadata.format || '']
      if (!matchingFormat || matchingFormat.mime !== mimeType.toLowerCase() || !matchingFormat.extensions.includes(extension)) {
        throw new BadRequestError('O conteúdo do arquivo não corresponde ao formato informado.')
      }

      await fs.copyFile(temporaryPath, originalPath)
      await Promise.all([
        sharp(temporaryPath, { limitInputPixels: 100_000_000 })
          .rotate()
          .resize({ width: 400, height: 400, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 78 })
          .toFile(thumbnailPath),
        sharp(temporaryPath, { limitInputPixels: 100_000_000 })
          .rotate()
          .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 84 })
          .toFile(mediumPath)
      ])

      await fs.rm(temporaryPath, { force: true })
      return {
        originalUrl: `/uploads/photos/originals/${path.basename(originalPath)}`,
        thumbnailUrl: `/uploads/photos/thumbnails/${path.basename(thumbnailPath)}`,
        mediumUrl: `/uploads/photos/medium/${path.basename(mediumPath)}`,
        width: metadata.width || 800,
        height: metadata.height || 600
      }
    } catch (error) {
      const cleanup = await Promise.allSettled(files.map(file => fs.rm(file, { force: true })))
      const cleanupErrors = cleanup
        .filter((result): result is PromiseRejectedResult => result.status === 'rejected')
        .map(result => result.reason)
      if (cleanupErrors.length) {
        throw new AggregateError([error, ...cleanupErrors], 'Falha ao limpar arquivos temporários da imagem.')
      }
      throw error
    }
  }

  resolveStoredImage(url: string): string | null {
    const demoMatch = /^\/uploads\/photos\/demo\/photo-[0-9]+\.svg$/.exec(url)
    if (demoMatch) return path.resolve(this.photosPath, 'demo', path.basename(url))
    const match = /^\/uploads\/photos\/(originals|thumbnails|medium)\/([a-zA-Z0-9-]+\.(?:jpg|jpeg|png|webp))$/.exec(url)
    if (!match) return null
    const resolved = path.resolve(this.photosPath, match[1], match[2])
    const relative = path.relative(this.photosPath, resolved)
    if (relative.startsWith('..') || path.isAbsolute(relative)) return null
    return resolved
  }

  isStoredImageUrl(url: unknown): url is string {
    return typeof url === 'string' && this.resolveStoredImage(url) !== null
  }

  async removeStoredImages(urls: string[]): Promise<void> {
    const paths = [...new Set(urls.map(url => this.resolveStoredImage(url)).filter((value): value is string => value !== null))]
    await Promise.all(paths.map(file => fs.rm(file, { force: true })))
  }
}
