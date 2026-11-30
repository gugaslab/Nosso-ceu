import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static'
import Fastify, { type FastifyInstance } from 'fastify'
import { PrismaClient } from '@prisma/client'
import { config } from './config'
import { photosPath } from './storage'
import { registerPhotoRoutes } from './routes/photos'
import { registerTaxonomyRoutes } from './routes/taxonomy'

function isKnownPrismaError(error: unknown, code: string): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code
}

function getErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined
  return typeof error.code === 'string' ? error.code : undefined
}

function getClientError(error: unknown): { statusCode: number; message: string } | undefined {
  if (typeof error !== 'object' || error === null) return undefined
  if (!('statusCode' in error) || !('message' in error)) return undefined
  if (typeof error.statusCode !== 'number' || error.statusCode < 400 || error.statusCode >= 500) return undefined
  return { statusCode: error.statusCode, message: typeof error.message === 'string' ? error.message : 'Solicitação inválida.' }
}

export function createApp(prisma: PrismaClient): FastifyInstance {
  const app = Fastify({
    logger: true,
    ajv: { customOptions: { removeAdditional: false } }
  })

  app.register(cors, { origin: true })
  app.register(multipart, {
    limits: { fileSize: config.maxUploadBytes, files: config.maxUploadFiles, fields: 20 }
  })
  app.register(fastifyStatic, {
    root: photosPath,
    prefix: '/uploads/photos/',
    decorateReply: false
  })

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error)
    const errorCode = getErrorCode(error)
    if (errorCode === 'FST_REQ_FILE_TOO_LARGE') {
      return reply.code(413).send({ error: 'O arquivo excede o limite de tamanho.' })
    }
    if (errorCode === 'FST_FILES_LIMIT' || errorCode === 'FST_FIELDS_LIMIT') {
      return reply.code(400).send({ error: 'A solicitação excede o limite de arquivos ou campos.' })
    }
    if (isKnownPrismaError(error, 'P2025')) {
      return reply.code(404).send({ error: 'O registro solicitado não foi encontrado.' })
    }
    if (isKnownPrismaError(error, 'P2002')) {
      return reply.code(409).send({ error: 'Já existe um registro com esses dados.' })
    }
    if (isKnownPrismaError(error, 'P2003')) {
      return reply.code(400).send({ error: 'A categoria ou coleção informada não é válida.' })
    }

    const clientError = getClientError(error)
    return reply.code(clientError?.statusCode ?? 500).send({
      error: clientError?.message ?? 'Erro interno do servidor.'
    })
  })

  registerPhotoRoutes(app, prisma)
  registerTaxonomyRoutes(app, prisma)
  app.get('/api/health', async () => ({ ok: true }))
  app.addHook('onClose', async () => prisma.$disconnect())

  return app
}
