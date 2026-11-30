import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import sharp, { type Metadata } from 'sharp'

const storagePath = path.resolve(process.env.STORAGE_PATH || path.join(process.cwd(), 'storage'))
export const photosPath = path.join(storagePath, 'photos')
export const uploadsPath = path.join(storagePath, 'uploads')
const acceptedFormats: Record<string, { mime: string; extensions: string[] }> = {
  jpeg: { mime: 'image/jpeg', extensions: ['.jpg', '.jpeg'] },
  png: { mime: 'image/png', extensions: ['.png'] },
  webp: { mime: 'image/webp', extensions: ['.webp'] }
}

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ImageValidationError'
  }
}

export interface StoredImageUrls {
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
  width: number
  height: number
}

export async function initializeStorage() {
  await Promise.all([
    fs.mkdir(path.join(photosPath, 'originals'), { recursive: true }),
    fs.mkdir(path.join(photosPath, 'thumbnails'), { recursive: true }),
    fs.mkdir(path.join(photosPath, 'medium'), { recursive: true }),
    fs.mkdir(uploadsPath, { recursive: true })
  ])
}

export async function storeImage(buffer: Buffer, originalName: string, mimeType: string): Promise<StoredImageUrls> {
  const extension = path.extname(originalName).toLowerCase()
  const extFormat = Object.entries(acceptedFormats).find(([, value]) => value.extensions.includes(extension))
  if (!extFormat || extFormat[1].mime !== mimeType.toLowerCase()) {
    throw new ImageValidationError('Formato de imagem inválido. Envie JPEG, PNG ou WebP.')
  }

  const id = randomUUID()
  const temporaryPath = path.join(uploadsPath, `${id}.upload`)
  const originalPath = path.join(photosPath, 'originals', `${id}${extension}`)
  const thumbnailPath = path.join(photosPath, 'thumbnails', `${id}.webp`)
  const mediumPath = path.join(photosPath, 'medium', `${id}.webp`)
  const files = [temporaryPath, originalPath, thumbnailPath, mediumPath]

  try {
    await fs.writeFile(temporaryPath, buffer, { flag: 'wx' })
    let metadata: Metadata
    try {
      metadata = await sharp(temporaryPath, { failOn: 'error', limitInputPixels: 100_000_000 }).metadata()
    } catch {
      throw new ImageValidationError('O arquivo enviado não é uma imagem válida.')
    }
    const matchingFormat = acceptedFormats[metadata.format || '']
    if (!matchingFormat || matchingFormat.mime !== mimeType.toLowerCase() || !matchingFormat.extensions.includes(extension)) {
      throw new ImageValidationError('O conteúdo do arquivo não corresponde ao formato informado.')
    }

    await fs.copyFile(temporaryPath, originalPath)
    await Promise.all([
      sharp(temporaryPath, { limitInputPixels: 100_000_000 }).rotate().resize({ width: 400, height: 400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(thumbnailPath),
      sharp(temporaryPath, { limitInputPixels: 100_000_000 }).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toFile(mediumPath)
    ])

    return {
      originalUrl: `/uploads/photos/originals/${path.basename(originalPath)}`,
      thumbnailUrl: `/uploads/photos/thumbnails/${path.basename(thumbnailPath)}`,
      mediumUrl: `/uploads/photos/medium/${path.basename(mediumPath)}`,
      width: metadata.width || 800,
      height: metadata.height || 600
    }
  } catch (error) {
    await Promise.all(files.map(file => fs.rm(file, { force: true })))
    throw error
  } finally {
    await fs.rm(temporaryPath, { force: true })
  }
}

export function resolveStoredImage(url: string): string | null {
  const demoMatch = /^\/uploads\/photos\/demo\/photo-[0-9]+\.svg$/.exec(url)
  if (demoMatch) return path.resolve(photosPath, 'demo', path.basename(url))
  const match = /^\/uploads\/photos\/(originals|thumbnails|medium)\/([a-zA-Z0-9-]+\.(?:jpg|jpeg|png|webp))$/.exec(url)
  if (!match) return null
  const resolved = path.resolve(photosPath, match[1], match[2])
  const relative = path.relative(photosPath, resolved)
  if (relative.startsWith('..') || path.isAbsolute(relative)) return null
  return resolved
}

export function isStoredImageUrl(url: unknown): url is string {
  return typeof url === 'string' && resolveStoredImage(url) !== null
}

export async function removeStoredImages(urls: string[]) {
  const paths = [...new Set(urls.map(resolveStoredImage).filter((value): value is string => value !== null))]
  await Promise.all(paths.map(file => fs.rm(file, { force: true })))
}
