import type { FastifyInstance } from 'fastify'
import type { CollectionController } from './collection.controller'
import type { CreateCollectionInput } from './collection.types'
import { collectionCreateSchema } from './collection.schema'

export function registerCollectionRoutes(app: FastifyInstance, controller: CollectionController): void {
  app.get('/api/collections', controller.list)
  app.post<{ Body: CreateCollectionInput }>(
    '/api/collections',
    { schema: collectionCreateSchema },
    controller.create
  )
}
