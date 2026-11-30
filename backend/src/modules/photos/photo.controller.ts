import type { FastifyReply, FastifyRequest } from 'fastify'
import { BadRequestError } from '../../shared/errors/app-error'
import type {
  CreatePhotoInput,
  PhotoListQuery,
  PhotoUploadPart,
  UpdatePhotoInput
} from './photo.types'
import type { PhotoService } from './photo.service'

type PhotoIdParams = { id: string }
type SearchQuery = { q?: string }

export class PhotoController {
  constructor(private readonly photos: PhotoService) {}

  list = (request: FastifyRequest<{ Querystring: PhotoListQuery }>) =>
    this.photos.list(request.query)

  search = (request: FastifyRequest<{ Querystring: SearchQuery }>) =>
    this.photos.search(request.query.q)

  getById = (request: FastifyRequest<{ Params: PhotoIdParams }>) =>
    this.photos.getById(request.params.id)

  create = (request: FastifyRequest<{ Body: CreatePhotoInput }>) =>
    this.photos.create(request.body)

  update = (request: FastifyRequest<{ Params: PhotoIdParams; Body: UpdatePhotoInput }>) =>
    this.photos.update(request.params.id, request.body)

  delete = (request: FastifyRequest<{ Params: PhotoIdParams }>) =>
    this.photos.delete(request.params.id)

  upload = async (request: FastifyRequest, reply: FastifyReply) =>
    reply.code(201).send(await this.photos.upload(this.readUploadParts(request)))

  private async *readUploadParts(request: FastifyRequest): AsyncGenerator<PhotoUploadPart> {
    const iterator = request.parts()[Symbol.asyncIterator]()
    let activeFile: AsyncIterable<Uint8Array> | undefined
    let partsFailed = false
    let invalidFileField = false
    let partsError: unknown

    try {
      while (true) {
        const next = await iterator.next()
        if (next.done) break
        const part = next.value
        if (part.type === 'file') {
          activeFile = part.file
          if (part.fieldname !== 'files') {
            await this.drain(activeFile)
            activeFile = undefined
            invalidFileField = true
            continue
          }
          if (invalidFileField) {
            await this.drain(activeFile)
            activeFile = undefined
            continue
          }
          yield {
            type: 'file',
            fieldName: part.fieldname,
            filename: part.filename,
            mimetype: part.mimetype,
            stream: part.file
          }
          await this.drain(activeFile)
          activeFile = undefined
        } else {
          yield { type: 'field', name: part.fieldname, value: String(part.value) }
        }
      }
      if (invalidFileField) {
        throw new BadRequestError('Os arquivos devem ser enviados no campo "files".')
      }
    } catch (error) {
      partsFailed = true
      partsError = error
      throw error
    } finally {
      let cleanupError: unknown
      try {
        if (activeFile) await this.drain(activeFile)
        if (!partsFailed) {
          while (true) {
            const next = await iterator.next()
            if (next.done) break
            if (next.value.type === 'file') await this.drain(next.value.file)
          }
        }
      } catch (error) {
        cleanupError = error
      }

      if (cleanupError) {
        if (partsError) {
          throw new AggregateError(
            [partsError, cleanupError],
            'Falha ao consumir o restante da solicitação multipart.'
          )
        }
        throw cleanupError
      }
    }
  }

  private async drain(stream: AsyncIterable<Uint8Array>): Promise<void> {
    for await (const _chunk of stream) {
      // Drain multipart streams without buffering them in memory.
    }
  }
}
