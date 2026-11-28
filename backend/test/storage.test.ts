import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { test } from 'node:test'

test('stores safe uploads and creates optimized WebP variants', async () => {
  const storagePath = await mkdtemp(path.join(os.tmpdir(), 'photoverse-storage-'))
  process.env.STORAGE_PATH = storagePath
  const storage = await import('../src/storage')

  try {
    await storage.initializeStorage()
    const input = await sharp({ create: { width: 64, height: 48, channels: 3, background: '#456789' } }).png().toBuffer()
    const stored = await storage.storeImage(input, 'source.png', 'image/png')
    const originalPath = path.join(storagePath, stored.originalUrl.replace('/uploads/photos/', 'photos/'))
    const thumbnailPath = path.join(storagePath, stored.thumbnailUrl.replace('/uploads/photos/', 'photos/'))
    assert.match(stored.originalUrl, /^\/uploads\/photos\/originals\/[a-z0-9-]+\.png$/)
    assert.equal(stored.width, 64)
    assert.equal(stored.height, 48)
    assert.equal((await sharp(await readFile(thumbnailPath)).metadata()).format, 'webp')
    assert.equal(storage.isStoredImageUrl(stored.originalUrl), true)
    assert.equal(storage.isStoredImageUrl('/uploads/photos/../../etc/passwd'), false)

    await storage.removeStoredImages([stored.originalUrl, stored.thumbnailUrl, stored.mediumUrl])
    await assert.rejects(stat(originalPath))
    await assert.rejects(
      storage.storeImage(input, 'mismatched.jpg', 'image/jpeg'),
      storage.ImageValidationError
    )
  } finally {
    await rm(storagePath, { recursive: true, force: true })
  }
})
