import { BadRequestError, NotFoundError } from '../../shared/errors/app-error'
import type {
  CreatePhotoInput,
  PhotoListQuery,
  PhotoRecord,
  PhotoRepositoryContract,
  PhotoStorageContract,
  PhotoUpdate,
  PhotoUploadPart,
  PhotoWithRelations,
  StoredPhotoImages,
  UpdatePhotoInput
} from './photo.types'

type CreatedPhoto = { id: string; index: number; urls: string[] }

export class PhotoService {
  constructor(
    private readonly photos: PhotoRepositoryContract,
    private readonly storage: PhotoStorageContract
  ) {}

  list(query: PhotoListQuery) {
    const {
      page = 1,
      limit = 100,
      category,
      search,
      cx,
      cy = 0,
      width = 1000,
      height = 700
    } = query

    return this.photos.list({
      page,
      limit,
      category,
      search,
      bounds: cx === undefined ? undefined : {
        minX: cx - width / 2,
        maxX: cx + width / 2,
        minY: cy - height / 2,
        maxY: cy + height / 2
      }
    })
  }

  async search(query?: string): Promise<{ items: PhotoWithRelations[] }> {
    const term = query?.trim()
    return { items: term ? await this.photos.search(term) : [] }
  }

  async getById(id: string): Promise<PhotoWithRelations> {
    const photo = await this.photos.findById(id)
    if (!photo) throw new NotFoundError('Foto não encontrada')
    return photo
  }

  create(input: CreatePhotoInput) {
    const urls = [input.thumbnailUrl, input.mediumUrl, input.originalUrl]
    if (urls.some(url => !this.storage.isStoredImageUrl(url))) {
      throw new BadRequestError('As imagens devem ser carregadas pelo endpoint /api/photos/upload.')
    }
    return this.photos.create({
      title: input.title.trim(),
      description: input.description ?? null,
      categoryId: input.categoryId ?? null,
      collectionId: input.collectionId ?? null,
      x: input.x ?? 0,
      y: input.y ?? 0,
      z: input.z ?? 0,
      width: input.width ?? 800,
      height: input.height ?? 600,
      thumbnailUrl: input.thumbnailUrl,
      mediumUrl: input.mediumUrl,
      originalUrl: input.originalUrl
    })
  }

  update(id: string, input: UpdatePhotoInput) {
    const data: PhotoUpdate = {
      ...(input.title === undefined ? {} : { title: input.title.trim() }),
      ...(input.description === undefined ? {} : { description: input.description }),
      ...(input.categoryId === undefined ? {} : { categoryId: input.categoryId }),
      ...(input.collectionId === undefined ? {} : { collectionId: input.collectionId }),
      ...(input.x === undefined ? {} : { x: input.x }),
      ...(input.y === undefined ? {} : { y: input.y }),
      ...(input.z === undefined ? {} : { z: input.z })
    }
    return this.photos.update(id, data)
  }

  async delete(id: string): Promise<{ ok: true }> {
    const photo = await this.photos.delete(id)
    try {
      await this.storage.removeStoredImages([photo.originalUrl, photo.thumbnailUrl, photo.mediumUrl])
    } catch (error) {
      throw new AggregateError(
        [error],
        'A foto foi removida do banco, mas houve falha ao limpar os arquivos.'
      )
    }
    return { ok: true }
  }

  async upload(parts: AsyncIterable<PhotoUploadPart>): Promise<{ items: PhotoWithRelations[] }> {
    const fields: Record<string, string> = {}
    const storedImages: StoredPhotoImages[] = []
    const created: CreatedPhoto[] = []
    const items: PhotoWithRelations[] = []
    const iterator = parts[Symbol.asyncIterator]()

    try {
      while (true) {
        const next = await iterator.next()
        if (next.done) break
        const part = next.value
        if (part.type === 'field') {
          fields[part.name] = part.value
          continue
        }
        if (part.fieldName !== 'files') {
          throw new BadRequestError('Os arquivos devem ser enviados no campo "files".')
        }
        storedImages.push(await this.storage.storeImage(part.stream, part.filename, part.mimetype))
      }

      this.validateUpload(fields, storedImages.length)
      const title = fields.title.trim()

      for (const [index, stored] of storedImages.entries()) {
        const photo = await this.photos.createWithRelations(
          this.createUploadRecord(fields, title, stored, index, storedImages.length)
        )
        created.push({
          id: photo.id,
          index,
          urls: [stored.originalUrl, stored.thumbnailUrl, stored.mediumUrl]
        })
        items.push(photo)
      }
      return { items }
    } catch (error) {
      let uploadError = error
      try {
        await iterator.return?.()
      } catch (cleanupError) {
        uploadError = new AggregateError([error, cleanupError], 'Falha ao encerrar o fluxo multipart após erro no upload.')
      }
      const cleanupErrors = await this.rollback(created, storedImages)
      if (cleanupErrors.length) {
        throw new AggregateError([uploadError, ...cleanupErrors], 'Falha ao reverter o lote de upload.')
      }
      throw uploadError
    }
  }

  private validateUpload(fields: Record<string, string>, fileCount: number): void {
    if (!fileCount) throw new BadRequestError('Selecione ao menos uma imagem.')
    if (!fields.title?.trim()) throw new BadRequestError('O título é obrigatório.')
    if (fields.title.trim().length > 300) {
      throw new BadRequestError('O título deve ter no máximo 300 caracteres.')
    }
    for (const name of ['x', 'y', 'z'] as const) {
      const value = fields[name]
      if (value !== undefined && value !== '' && !Number.isFinite(Number(value))) {
        throw new BadRequestError(`A coordenada ${name.toUpperCase()} deve ser numérica.`)
      }
    }
  }

  private createUploadRecord(
    fields: Record<string, string>,
    title: string,
    stored: StoredPhotoImages,
    index: number,
    fileCount: number
  ): PhotoRecord {
    const angle = index * 2.399963
    const radius = 180 + index * 24
    return {
      title: fileCount === 1 ? title : `${title} ${index + 1}`,
      description: fields.description || null,
      categoryId: fields.categoryId || null,
      collectionId: fields.collectionId || null,
      x: this.coordinate(fields.x, Math.cos(angle) * radius, index),
      y: this.coordinate(fields.y, Math.sin(angle) * radius, index),
      z: fields.z === undefined || fields.z === '' ? 0 : Number(fields.z),
      ...stored
    }
  }

  private coordinate(value: string | undefined, defaultValue: number, index: number): number {
    return value === undefined || value === '' ? defaultValue : Number(value) + index * 36
  }

  private async rollback(created: CreatedPhoto[], storedImages: StoredPhotoImages[]): Promise<unknown[]> {
    const errors: unknown[] = []
    const deletedIds = new Set<string>()

    for (const photo of created) {
      try {
        await this.photos.delete(photo.id)
        deletedIds.add(photo.id)
      } catch (error) {
        errors.push(error)
      }
    }

    for (const [index, stored] of storedImages.entries()) {
      const urls = [stored.originalUrl, stored.thumbnailUrl, stored.mediumUrl]
      const linkedPhoto = created.find(photo => photo.index === index)
      if (linkedPhoto && !deletedIds.has(linkedPhoto.id)) continue
      try {
        await this.storage.removeStoredImages(urls)
      } catch (error) {
        errors.push(error)
      }
    }

    return errors
  }
}
