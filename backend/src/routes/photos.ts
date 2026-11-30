import type { FastifyInstance, FastifySchema } from 'fastify'
import { Prisma, PrismaClient } from '@prisma/client'
import {
  ImageValidationError,
  isStoredImageUrl,
  removeStoredImages,
  storeImage
} from '../storage'

type PhotoListQuery = {
  page?: number
  limit?: number
  category?: string
  search?: string
  cx?: number
  cy?: number
  width?: number
  height?: number
}

type PhotoSearchQuery = { q?: string }
type PhotoIdParams = { id: string }

type PhotoCreateBody = {
  title: string
  description?: string | null
  categoryId?: string | null
  collectionId?: string | null
  x?: number
  y?: number
  z?: number
  width?: number
  height?: number
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
}

type PhotoUpdateBody = Partial<Pick<
  PhotoCreateBody,
  'title' | 'description' | 'categoryId' | 'collectionId' | 'x' | 'y' | 'z'
>>

const photoListSchema: FastifySchema = {
  querystring: {
    type: 'object',
    additionalProperties: false,
    properties: {
      page: { type: 'integer', minimum: 1 },
      limit: { type: 'integer', minimum: 1, maximum: 500 },
      category: { type: 'string', maxLength: 150 },
      search: { type: 'string', maxLength: 200 },
      cx: { type: 'number' },
      cy: { type: 'number' },
      width: { type: 'number', exclusiveMinimum: 0 },
      height: { type: 'number', exclusiveMinimum: 0 }
    }
  }
}

const photoSearchSchema: FastifySchema = {
  querystring: {
    type: 'object',
    additionalProperties: false,
    properties: { q: { type: 'string', maxLength: 200 } }
  }
}

const photoCreateSchema: FastifySchema = {
  body: {
    type: 'object',
    additionalProperties: false,
    required: ['title', 'thumbnailUrl', 'mediumUrl', 'originalUrl'],
    properties: {
      title: { type: 'string', minLength: 1, maxLength: 300, pattern: '\\S' },
      description: { anyOf: [{ type: 'string' }, { type: 'null' }] },
      categoryId: { anyOf: [{ type: 'string' }, { type: 'null' }] },
      collectionId: { anyOf: [{ type: 'string' }, { type: 'null' }] },
      x: { type: 'number' },
      y: { type: 'number' },
      z: { type: 'number' },
      width: { type: 'integer', minimum: 1 },
      height: { type: 'integer', minimum: 1 },
      thumbnailUrl: { type: 'string', minLength: 1 },
      mediumUrl: { type: 'string', minLength: 1 },
      originalUrl: { type: 'string', minLength: 1 }
    }
  }
}

const photoUpdateSchema: FastifySchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', minLength: 1 } }
  },
  body: {
    type: 'object',
    additionalProperties: false,
    minProperties: 1,
    properties: {
      title: { type: 'string', minLength: 1, maxLength: 300, pattern: '\\S' },
      description: { anyOf: [{ type: 'string' }, { type: 'null' }] },
      categoryId: { anyOf: [{ type: 'string' }, { type: 'null' }] },
      collectionId: { anyOf: [{ type: 'string' }, { type: 'null' }] },
      x: { type: 'number' },
      y: { type: 'number' },
      z: { type: 'number' }
    }
  }
}

const photoIdSchema: FastifySchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', minLength: 1 } }
  }
}

export function registerPhotoRoutes(app: FastifyInstance, prisma: PrismaClient) {
  app.get<{ Querystring: PhotoListQuery }>('/api/photos', { schema: photoListSchema }, async (request) => {
    const { page = 1, limit = 100, category, search, cx, cy = 0, width = 1000, height = 700 } = request.query
    const where: Prisma.PhotoWhereInput = {}
    if (category) where.category = { name: category }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }
    if (cx !== undefined) {
      where.x = { gte: cx - width / 2, lte: cx + width / 2 }
      where.y = { gte: cy - height / 2, lte: cy + height / 2 }
    }

    const [items, total] = await Promise.all([
      prisma.photo.findMany({
        where,
        include: { category: true, collection: true },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.photo.count({ where })
    ])
    return { items, total, page, limit }
  })

  app.get<{ Querystring: PhotoSearchQuery }>('/api/photos/search', { schema: photoSearchSchema }, async (request) => {
    const query = request.query.q?.trim()
    if (!query) return { items: [] }

    const items = await prisma.photo.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { category: { name: { contains: query, mode: 'insensitive' } } }
        ]
      },
      include: { category: true, collection: true },
      take: 20
    })
    return { items }
  })

  app.get<{ Params: PhotoIdParams }>('/api/photos/:id', { schema: photoIdSchema }, async (request, reply) => {
    const photo = await prisma.photo.findUnique({
      where: { id: request.params.id },
      include: { category: true, collection: true }
    })
    if (!photo) return reply.code(404).send({ error: 'Foto não encontrada' })
    return photo
  })

  app.post('/api/photos/upload', async (request, reply) => {
    const fields: Record<string, string> = {}
    const files: Array<{ buffer: Buffer; filename: string; mimetype: string }> = []
    for await (const part of request.parts()) {
      if (part.type === 'file') {
        if (part.fieldname !== 'files') {
          await part.toBuffer()
          return reply.code(400).send({ error: 'Os arquivos devem ser enviados no campo "files".' })
        }
        files.push({ buffer: await part.toBuffer(), filename: part.filename, mimetype: part.mimetype })
      } else {
        fields[part.fieldname] = String(part.value)
      }
    }
    if (!files.length) return reply.code(400).send({ error: 'Selecione ao menos uma imagem.' })
    if (!fields.title?.trim()) return reply.code(400).send({ error: 'O título é obrigatório.' })
    if (fields.title.trim().length > 300) return reply.code(400).send({ error: 'O título deve ter no máximo 300 caracteres.' })
    for (const name of ['x', 'y', 'z']) {
      if (fields[name] !== undefined && fields[name] !== '' && !Number.isFinite(Number(fields[name]))) {
        return reply.code(400).send({ error: `A coordenada ${name.toUpperCase()} deve ser numérica.` })
      }
    }

    const created: Array<{ id: string; urls: string[] }> = []
    try {
      for (const [index, file] of files.entries()) {
        const stored = await storeImage(file.buffer, file.filename, file.mimetype)
        const angle = index * 2.399963
        const radius = 180 + index * 24
        try {
          const photo = await prisma.photo.create({
            data: {
              title: files.length === 1 ? fields.title.trim() : `${fields.title.trim()} ${index + 1}`,
              description: fields.description || null,
              categoryId: fields.categoryId || null,
              collectionId: fields.collectionId || null,
              x: fields.x === undefined || fields.x === '' ? Math.cos(angle) * radius : Number(fields.x) + index * 36,
              y: fields.y === undefined || fields.y === '' ? Math.sin(angle) * radius : Number(fields.y) + index * 36,
              z: fields.z === undefined || fields.z === '' ? 0 : Number(fields.z),
              ...stored
            }
          })
          created.push({ id: photo.id, urls: [stored.originalUrl, stored.thumbnailUrl, stored.mediumUrl] })
        } catch (error) {
          await removeStoredImages([stored.originalUrl, stored.thumbnailUrl, stored.mediumUrl])
          throw error
        }
      }
      return reply.code(201).send({
        items: await Promise.all(created.map(({ id }) =>
          prisma.photo.findUnique({ where: { id }, include: { category: true, collection: true } })
        ))
      })
    } catch (error) {
      for (const item of created) {
        await prisma.photo.delete({ where: { id: item.id } })
          .catch(cleanupError => request.log.error(cleanupError))
        await removeStoredImages(item.urls)
          .catch(cleanupError => request.log.error(cleanupError))
      }
      if (error instanceof ImageValidationError) return reply.code(400).send({ error: error.message })
      throw error
    }
  })

  app.post<{ Body: PhotoCreateBody }>('/api/photos', { schema: photoCreateSchema }, async (request, reply) => {
    const body = request.body
    const imageUrls = [body.thumbnailUrl, body.mediumUrl, body.originalUrl]
    if (imageUrls.some(url => !isStoredImageUrl(url))) {
      return reply.code(400).send({ error: 'As imagens devem ser carregadas pelo endpoint /api/photos/upload.' })
    }
    const data: Prisma.PhotoUncheckedCreateInput = {
      title: body.title.trim(),
      description: body.description ?? null,
      categoryId: body.categoryId ?? null,
      collectionId: body.collectionId ?? null,
      x: body.x ?? 0,
      y: body.y ?? 0,
      z: body.z ?? 0,
      width: body.width ?? 800,
      height: body.height ?? 600,
      thumbnailUrl: body.thumbnailUrl,
      mediumUrl: body.mediumUrl,
      originalUrl: body.originalUrl
    }
    return prisma.photo.create({ data })
  })

  app.put<{ Params: PhotoIdParams; Body: PhotoUpdateBody }>(
    '/api/photos/:id',
    { schema: photoUpdateSchema },
    async (request) => {
      const { id } = request.params
      const { title, description, categoryId, collectionId, x, y, z } = request.body
      const data: Prisma.PhotoUncheckedUpdateInput = {
        ...(title === undefined ? {} : { title: title.trim() }),
        ...(description === undefined ? {} : { description }),
        ...(categoryId === undefined ? {} : { categoryId }),
        ...(collectionId === undefined ? {} : { collectionId }),
        ...(x === undefined ? {} : { x }),
        ...(y === undefined ? {} : { y }),
        ...(z === undefined ? {} : { z })
      }
      return prisma.photo.update({ where: { id }, data })
    }
  )

  app.delete<{ Params: PhotoIdParams }>('/api/photos/:id', { schema: photoIdSchema }, async (request) => {
    const photo = await prisma.photo.delete({ where: { id: request.params.id } })
    await removeStoredImages([photo.originalUrl, photo.thumbnailUrl, photo.mediumUrl])
    return { ok: true }
  })
}
