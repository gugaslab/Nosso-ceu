import type { FastifyInstance } from 'fastify'
import type { CategoryController } from './category.controller'
import type { CreateCategoryInput } from './category.types'
import { categoryCreateSchema } from './category.schema'

export function registerCategoryRoutes(app: FastifyInstance, controller: CategoryController): void {
  app.get('/api/categories', controller.list)
  app.post<{ Body: CreateCategoryInput }>(
    '/api/categories',
    { schema: categoryCreateSchema },
    controller.create
  )
}
