import type { FastifyRequest } from 'fastify'
import type { CategoryService } from './category.service'
import type { CreateCategoryInput } from './category.types'

export class CategoryController {
  constructor(private readonly categories: CategoryService) {}

  list = () => this.categories.list()

  create = (request: FastifyRequest<{ Body: CreateCategoryInput }>) =>
    this.categories.create(request.body)
}
