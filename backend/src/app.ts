import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static'
import Fastify, { type FastifyError, type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify'
import { env } from './config/env'
import { registerCategoryRoutes } from './modules/categories/category.routes'
import type { CategoryController } from './modules/categories/category.controller'
import { registerCollectionRoutes } from './modules/collections/collection.routes'
import type { CollectionController } from './modules/collections/collection.controller'
import { registerPhotoRoutes } from './modules/photos/photo.routes'
import type { PhotoController } from './modules/photos/photo.controller'
import { ApplicationError } from './shared/errors/app-error'

export interface AppDependencies {
  photoController: PhotoController
  categoryController: CategoryController
  collectionController: CollectionController
  photosPath: string
  disconnectDatabase: () => Promise<void>
  checkDatabase: () => Promise<void>
}

function getErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined
  return typeof error.code === 'string' ? error.code : undefined
}

function getClientError(error: unknown): { statusCode: number; message: string } | undefined {
  if (typeof error !== 'object' || error === null || !('statusCode' in error) || !('message' in error)) {
    return undefined
  }
  if (typeof error.statusCode !== 'number' || error.statusCode < 400 || error.statusCode >= 500) {
    return undefined
  }
  return { statusCode: error.statusCode, message: typeof error.message === 'string' ? error.message : 'Solicitação inválida.' }
}

export function createApp(dependencies: AppDependencies): FastifyInstance {
  const app = Fastify({
    logger: true,
    ajv: { customOptions: { removeAdditional: false } }
  })

  app.register(cors, { origin: true })
  app.register(multipart, {
    limits: {
      fileSize: env.maxUploadBytes,
      files: env.maxUploadFiles,
      fields: env.maxUploadFields,
      parts: env.maxUploadParts
    }
  })
  app.register(fastifyStatic, {
    root: dependencies.photosPath,
    prefix: '/uploads/photos/',
    decorateReply: false
  })

  app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    request.log.error(error)
    const errorCode = getErrorCode(error)
    if (errorCode === 'FST_REQ_FILE_TOO_LARGE') {
      return reply.code(413).send({ error: 'O arquivo excede o limite de tamanho.' })
    }
    if (['FST_FILES_LIMIT', 'FST_FIELDS_LIMIT', 'FST_PARTS_LIMIT'].includes(errorCode || '')) {
      return reply.code(400).send({ error: 'A solicitação excede o limite de arquivos ou campos.' })
    }
    if (error instanceof ApplicationError) {
      const statusCode = error.code === 'not_found' ? 404 : error.code === 'conflict' ? 409 : 400
      return reply.code(statusCode).send({ error: error.message })
    }

    const clientError = getClientError(error)
    return reply.code(clientError?.statusCode ?? 500).send({
      error: clientError?.message ?? 'Erro interno do servidor.'
    })
  })

  registerPhotoRoutes(app, dependencies.photoController)
  registerCategoryRoutes(app, dependencies.categoryController)
  registerCollectionRoutes(app, dependencies.collectionController)
  app.get('/api/health', async () => ({ ok: true }))
  app.get('/api/ready', async (_request, reply) => {
    try {
      await dependencies.checkDatabase()
      return { ok: true }
    } catch (error) {
      app.log.warn({ err: error }, 'Readiness check failed.')
      return reply.code(503).send({ ok: false })
    }
  })
  app.addHook('onClose', async () => dependencies.disconnectDatabase())

  return app
}
