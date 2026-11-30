import type { FastifyRequest } from 'fastify'
import type { CollectionService } from './collection.service'
import type { CreateCollectionInput } from './collection.types'

export class CollectionController {
  constructor(private readonly collections: CollectionService) {}

  list = () => this.collections.list()

  create = (request: FastifyRequest<{ Body: CreateCollectionInput }>) =>
    this.collections.create(request.body)
}
