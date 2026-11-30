import { Prisma, type PrismaClient } from '@prisma/client'
import { mapPrismaError } from '../../shared/database/prisma'
import type { Category, CategoryWithPhotoCount, CreateCategoryInput } from './category.types'

type CategoryRow = Prisma.CategoryGetPayload<{}>
type CategoryWithCountRow = Prisma.CategoryGetPayload<{ include: { _count: { select: { photos: true } } } }>

export class CategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(): Promise<CategoryWithPhotoCount[]> {
    try {
      const rows = await this.prisma.category.findMany({
        include: { _count: { select: { photos: true } } }
      })
      return rows.map(row => ({ ...this.toCategory(row), _count: row._count }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async create(input: CreateCategoryInput): Promise<Category> {
    try {
      return this.toCategory(await this.prisma.category.create({
        data: { name: input.name, description: input.description }
      }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  private toCategory(row: CategoryRow): Category {
    return { id: row.id, name: row.name, description: row.description }
  }
}
