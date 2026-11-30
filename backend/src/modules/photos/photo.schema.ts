import type { FastifySchema } from 'fastify'

export const photoListSchema: FastifySchema = {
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

export const photoSearchSchema: FastifySchema = {
  querystring: {
    type: 'object',
    additionalProperties: false,
    properties: { q: { type: 'string', maxLength: 200 } }
  }
}

export const photoCreateSchema: FastifySchema = {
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

export const photoUpdateSchema: FastifySchema = {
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

export const photoIdSchema: FastifySchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'string', minLength: 1 } }
  }
}
