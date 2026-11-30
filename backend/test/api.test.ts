import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { test } from 'node:test'

test('rejects invalid photo queries and mass-assigned photo fields', async () => {
  const storagePath = await mkdtemp(path.join(os.tmpdir(), 'photoverse-api-'))
  const previousStoragePath = process.env.STORAGE_PATH
  process.env.STORAGE_PATH = storagePath

  try {
    const [{ createApp }, { initializeStorage }] = await Promise.all([
      import('../src/app'),
      import('../src/storage')
    ])
    await initializeStorage()

    const app = createApp(new PrismaClient())
    try {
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
    } finally {
      await app.close()
    }
  } finally {
    if (previousStoragePath === undefined) delete process.env.STORAGE_PATH
    else process.env.STORAGE_PATH = previousStoragePath
    await rm(storagePath, { recursive: true, force: true })
  }
})
