import type { FastifySchema } from 'fastify'

export const collectionCreateSchema: FastifySchema = {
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
