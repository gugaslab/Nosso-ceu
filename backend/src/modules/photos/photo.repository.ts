import { Prisma, type PrismaClient } from '@prisma/client'
import { mapPrismaError } from '../../shared/database/prisma'
import type {
  Photo,
  PhotoListCriteria,
  PhotoListResult,
  PhotoRecord,
  PhotoTaxonomy,
  PhotoUpdate,
  PhotoWithRelations,
  PhotoRepositoryContract
} from './photo.types'

const relations = { category: true, collection: true } as const
type PhotoRow = Prisma.PhotoGetPayload<{}>
type PhotoWithRelationsRow = Prisma.PhotoGetPayload<{ include: typeof relations }>

export class PhotoRepository implements PhotoRepositoryContract {
  constructor(private readonly prisma: PrismaClient) {}

  async list(criteria: PhotoListCriteria): Promise<PhotoListResult> {
    const where: Prisma.PhotoWhereInput = {}
    if (criteria.category) where.category = { name: criteria.category }
    if (criteria.search) {
      where.OR = [
        { title: { contains: criteria.search, mode: 'insensitive' } },
        { description: { contains: criteria.search, mode: 'insensitive' } }
      ]
    }
    if (criteria.bounds) {
      where.x = { gte: criteria.bounds.minX, lte: criteria.bounds.maxX }
      where.y = { gte: criteria.bounds.minY, lte: criteria.bounds.maxY }
    }

    try {
      const [rows, total] = await Promise.all([
        this.prisma.photo.findMany({
          where,
          include: relations,
          skip: (criteria.page - 1) * criteria.limit,
          take: criteria.limit
        }),
        this.prisma.photo.count({ where })
      ])
      return {
        items: rows.map(row => this.toPhotoWithRelations(row)),
        total,
        page: criteria.page,
        limit: criteria.limit
      }
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async search(query: string): Promise<PhotoWithRelations[]> {
    try {
      const rows = await this.prisma.photo.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { category: { name: { contains: query, mode: 'insensitive' } } }
          ]
        },
        include: relations,
        take: 20
      })
      return rows.map(row => this.toPhotoWithRelations(row))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async findById(id: string): Promise<PhotoWithRelations | null> {
    try {
      const row = await this.prisma.photo.findUnique({ where: { id }, include: relations })
      return row ? this.toPhotoWithRelations(row) : null
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async create(data: PhotoRecord): Promise<Photo> {
    try {
      return this.toPhoto(await this.prisma.photo.create({ data }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async createWithRelations(data: PhotoRecord): Promise<PhotoWithRelations> {
    try {
      return this.toPhotoWithRelations(await this.prisma.photo.create({ data, include: relations }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async update(id: string, data: PhotoUpdate): Promise<Photo> {
    try {
      return this.toPhoto(await this.prisma.photo.update({ where: { id }, data }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  async delete(id: string): Promise<Photo> {
    try {
      return this.toPhoto(await this.prisma.photo.delete({ where: { id } }))
    } catch (error) {
      throw mapPrismaError(error)
    }
  }

  private toPhoto(row: PhotoRow): Photo {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      categoryId: row.categoryId,
      collectionId: row.collectionId,
      x: row.x,
      y: row.y,
      z: row.z,
      thumbnailUrl: row.thumbnailUrl,
      mediumUrl: row.mediumUrl,
      originalUrl: row.originalUrl,
      width: row.width,
      height: row.height,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    }
  }

  private toPhotoWithRelations(row: PhotoWithRelationsRow): PhotoWithRelations {
    const toTaxonomy = (value: PhotoWithRelationsRow['category']): PhotoTaxonomy | null =>
      value ? { id: value.id, name: value.name, description: value.description } : null

    return {
      ...this.toPhoto(row),
      category: toTaxonomy(row.category),
      collection: toTaxonomy(row.collection)
    }
  }
}
