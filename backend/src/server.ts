import type { FastifyInstance } from 'fastify'
import { createApp } from './app'
import { env } from './config/env'
import { CategoryController } from './modules/categories/category.controller'
import { CategoryRepository } from './modules/categories/category.repository'
import { CategoryService } from './modules/categories/category.service'
import { CollectionController } from './modules/collections/collection.controller'
import { CollectionRepository } from './modules/collections/collection.repository'
import { CollectionService } from './modules/collections/collection.service'
import { PhotoController } from './modules/photos/photo.controller'
import { PhotoRepository } from './modules/photos/photo.repository'
import { PhotoService } from './modules/photos/photo.service'
import { ImageStorage } from './infrastructure/storage/image-storage'
import { prisma } from './shared/database/prisma'

export async function startServer(): Promise<void> {
  let app: FastifyInstance | undefined

  try {
    const storage = new ImageStorage(env.storagePath)
    const photos = new PhotoRepository(prisma)
    const categories = new CategoryRepository(prisma)
    const collections = new CollectionRepository(prisma)
    app = createApp({
      photoController: new PhotoController(new PhotoService(photos, storage)),
      categoryController: new CategoryController(new CategoryService(categories)),
      collectionController: new CollectionController(new CollectionService(collections)),
      photosPath: storage.photosPath,
      disconnectDatabase: () => prisma.$disconnect(),
      checkDatabase: async () => { await prisma.$queryRaw`SELECT 1` }
    })

    await storage.initialize()
    await app.listen({ host: '0.0.0.0', port: env.port })
  } catch (error) {
    if (app) {
      app.log.error(error)
      try {
        await app.close()
      } catch (closeError) {
        app.log.error(closeError)
      }
    } else {
      console.error('Application initialization failed.', error)
      await prisma.$disconnect()
    }
    process.exitCode = 1
  }
}
