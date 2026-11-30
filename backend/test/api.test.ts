import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { test } from 'node:test'
import { createApp } from '../src/app'
import { ImageStorage } from '../src/infrastructure/storage/image-storage'
import { CategoryController } from '../src/modules/categories/category.controller'
import { CategoryRepository } from '../src/modules/categories/category.repository'
import { CategoryService } from '../src/modules/categories/category.service'
import { CollectionController } from '../src/modules/collections/collection.controller'
import { CollectionRepository } from '../src/modules/collections/collection.repository'
import { CollectionService } from '../src/modules/collections/collection.service'
import { PhotoController } from '../src/modules/photos/photo.controller'
import { PhotoRepository } from '../src/modules/photos/photo.repository'
import { PhotoService } from '../src/modules/photos/photo.service'

test('registers API routes and rejects invalid photo queries and mass-assigned fields', async () => {
  const storagePath = await mkdtemp(path.join(os.tmpdir(), 'photoverse-api-'))

  try {
    const prisma = new PrismaClient()
    const storage = new ImageStorage(storagePath)
    await storage.initialize()
    let databaseAvailable = true
    const app = createApp({
      photoController: new PhotoController(new PhotoService(new PhotoRepository(prisma), storage)),
      categoryController: new CategoryController(new CategoryService(new CategoryRepository(prisma))),
      collectionController: new CollectionController(new CollectionService(new CollectionRepository(prisma))),
      photosPath: storage.photosPath,
      disconnectDatabase: () => prisma.$disconnect(),
      checkDatabase: async () => {
        if (!databaseAvailable) throw new Error('database unavailable')
      }
    })
    try {
      await app.ready()
      const routes = [
        ['GET', '/api/health'],
        ['GET', '/api/ready'],
        ['GET', '/api/photos'],
        ['GET', '/api/photos/search'],
        ['GET', '/api/photos/:id'],
        ['POST', '/api/photos/upload'],
        ['POST', '/api/photos'],
        ['PUT', '/api/photos/:id'],
        ['DELETE', '/api/photos/:id'],
        ['GET', '/api/categories'],
        ['POST', '/api/categories'],
        ['GET', '/api/collections'],
        ['POST', '/api/collections']
      ] as const
      for (const [method, url] of routes) {
        assert.equal(app.hasRoute({ method, url }), true, `${method} ${url} should be registered`)
      }

      assert.equal((await app.inject({ method: 'GET', url: '/api/health' })).statusCode, 200)
      assert.equal((await app.inject({ method: 'GET', url: '/api/ready' })).statusCode, 200)
      databaseAvailable = false
      assert.equal((await app.inject({ method: 'GET', url: '/api/ready' })).statusCode, 503)
      assert.equal((await app.inject({ method: 'GET', url: '/api/health' })).statusCode, 200)
      const invalidQuery = await app.inject({ method: 'GET', url: '/api/photos?limit=501' })
      assert.equal(invalidQuery.statusCode, 400)

      const massAssignment = await app.inject({
        method: 'POST',
        url: '/api/photos',
        payload: {
          id: 'attacker-controlled-id',
          title: 'Test',
          thumbnailUrl: '/uploads/photos/demo/photo-1.svg',
          mediumUrl: '/uploads/photos/demo/photo-1.svg',
          originalUrl: '/uploads/photos/demo/photo-1.svg'
        }
      })
      assert.equal(massAssignment.statusCode, 400)

      const boundary = 'photoverse-test-boundary'
      const multipartPayload = [
        `--${boundary}`,
        'Content-Disposition: form-data; name="title"',
        '',
        'Rejected upload',
        `--${boundary}`,
        'Content-Disposition: form-data; name="files"; filename="invalid.gif"',
        'Content-Type: image/gif',
        '',
        'not an image',
        `--${boundary}`,
        'Content-Disposition: form-data; name="files"; filename="second.gif"',
        'Content-Type: image/gif',
        '',
        'another invalid image',
        `--${boundary}--`,
        ''
      ].join('\r\n')
      const invalidUpload = await app.inject({
        method: 'POST',
        url: '/api/photos/upload',
        headers: { 'content-type': `multipart/form-data; boundary=${boundary}` },
        payload: multipartPayload
      })
      assert.equal(invalidUpload.statusCode, 400)
    } finally {
      await app.close()
    }
  } finally {
    await rm(storagePath, { recursive: true, force: true })
  }
})
