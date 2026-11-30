import type { FastifyInstance } from 'fastify'
import type { PhotoController } from './photo.controller'
import type { CreatePhotoInput, PhotoListQuery, UpdatePhotoInput } from './photo.types'
import {
  photoCreateSchema,
  photoIdSchema,
  photoListSchema,
  photoSearchSchema,
  photoUpdateSchema
} from './photo.schema'

type PhotoIdParams = { id: string }
type SearchQuery = { q?: string }

export function registerPhotoRoutes(app: FastifyInstance, controller: PhotoController): void {
  app.get<{ Querystring: PhotoListQuery }>(
    '/api/photos',
    { schema: photoListSchema },
    controller.list
  )
  app.get<{ Querystring: SearchQuery }>(
    '/api/photos/search',
    { schema: photoSearchSchema },
    controller.search
  )
  app.get<{ Params: PhotoIdParams }>('/api/photos/:id', { schema: photoIdSchema }, controller.getById)
  app.post('/api/photos/upload', controller.upload)
  app.post<{ Body: CreatePhotoInput }>('/api/photos', { schema: photoCreateSchema }, controller.create)
  app.put<{ Params: PhotoIdParams; Body: UpdatePhotoInput }>(
    '/api/photos/:id',
    { schema: photoUpdateSchema },
    controller.update
  )
  app.delete<{ Params: PhotoIdParams }>('/api/photos/:id', { schema: photoIdSchema }, controller.delete)
}
