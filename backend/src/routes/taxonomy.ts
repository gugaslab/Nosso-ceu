import type { FastifyInstance, FastifySchema } from 'fastify'
import { Prisma, PrismaClient } from '@prisma/client'

type TaxonomyBody = { name: string; description?: string | null }

const taxonomyBodySchema: FastifySchema = {
  body: {
    type: 'object',
    additionalProperties: false,
    required: ['name'],
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 150, pattern: '\\S' },
      description: { anyOf: [{ type: 'string' }, { type: 'null' }] }
    }
  }
}

export function registerTaxonomyRoutes(app: FastifyInstance, prisma: PrismaClient) {
  app.get('/api/categories', async () =>
    prisma.category.findMany({ include: { _count: { select: { photos: true } } } })
  )
  app.post<{ Body: TaxonomyBody }>('/api/categories', { schema: taxonomyBodySchema }, async (request, reply) => {
    const data: Prisma.CategoryCreateInput = {
      name: request.body.name.trim(),
      description: request.body.description ?? null
    }
    return prisma.category.create({ data })
  })
  app.get('/api/collections', async () =>
    prisma.collection.findMany({ include: { _count: { select: { photos: true } } } })
  )
  app.post<{ Body: TaxonomyBody }>('/api/collections', { schema: taxonomyBodySchema }, async (request, reply) => {
    const data: Prisma.CollectionCreateInput = {
      name: request.body.name.trim(),
      description: request.body.description ?? null
    }
    return prisma.collection.create({ data })
  })
}
