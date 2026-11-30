import type { CategoryRepository } from './category.repository'
import type { CreateCategoryInput } from './category.types'

export class CategoryService {
  constructor(private readonly categories: Pick<CategoryRepository, 'list' | 'create'>) {}

  list() {
    return this.categories.list()
  }

  create(input: CreateCategoryInput) {
    return this.categories.create({
      name: input.name.trim(),
      description: input.description ?? null
    })
  }
}
