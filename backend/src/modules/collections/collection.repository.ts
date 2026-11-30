import { Prisma, type PrismaClient } from '@prisma/client'
import { mapPrismaError } from '../../shared/database/prisma'
import type { Collection, CollectionWithPhotoCount, CreateCollectionInput } from './collection.types'

type CollectionRow = Prisma.CollectionGetPayload<{}>
type CollectionWithCountRow = Prisma.CollectionGetPayload<{ include: { _count: { select: { photos: true } } } }>

export class CollectionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async list(): Promise<CollectionWithPhotoCount[]> {
    try {
      const rows = await this.prisma.collection.findMany({
        include: { _count: { select: { photos: true } } }
      })
      return rows.map(row => ({ ...this.toCollection(row), _count: row._count }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async create(input: CreateCollectionInput): Promise<Collection> {
    try {
      return this.toCollection(await this.prisma.collection.create({
        data: { name: input.name, description: input.description }
      }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  private toCollection(row: CollectionRow): Collection {
    return { id: row.id, name: row.name, description: row.description }
  }
}
