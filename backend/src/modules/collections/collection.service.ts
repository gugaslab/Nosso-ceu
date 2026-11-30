import type { CollectionRepository } from './collection.repository'
import type { CreateCollectionInput } from './collection.types'

export class CollectionService {
  constructor(private readonly collections: Pick<CollectionRepository, 'list' | 'create'>) {}

  list() {
    return this.collections.list()
  }

  create(input: CreateCollectionInput) {
    return this.collections.create({
      name: input.name.trim(),
      description: input.description ?? null
    })
  }
}
