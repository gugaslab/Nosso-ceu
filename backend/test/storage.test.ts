import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { test } from 'node:test'

async function* asStream(buffer: Buffer): AsyncGenerator<Uint8Array> {
  yield buffer.subarray(0, Math.ceil(buffer.length / 2))
  yield buffer.subarray(Math.ceil(buffer.length / 2))
}

test('stores safe uploads and creates optimized WebP variants', async () => {
  const storagePath = await mkdtemp(path.join(os.tmpdir(), 'photoverse-storage-'))
  const { ImageStorage } = await import('../src/infrastructure/storage/image-storage')
  const { BadRequestError } = await import('../src/shared/errors/app-error')
  const storage = new ImageStorage(storagePath)
  try {
    await storage.initialize()
    const input = await sharp({ create: { width: 64, height: 48, channels: 3, background: '#456789' } }).png().toBuffer()
    const stored = await storage.storeImage(asStream(input), 'source.png', 'image/png')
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
      storage.storeImage(asStream(input), 'mismatched.jpg', 'image/jpeg'),
      BadRequestError
    )
    let rejectedStreamChunks = 0
    async function* rejectedStream(): AsyncGenerator<Uint8Array> {
      rejectedStreamChunks++
      yield new Uint8Array([1])
      rejectedStreamChunks++
      yield new Uint8Array([2])
    }
    await assert.rejects(
      storage.storeImage(rejectedStream(), 'mismatched.jpg', 'image/jpeg'),
      BadRequestError
    )
    assert.equal(rejectedStreamChunks, 2)
  } finally {
    await rm(storagePath, { recursive: true, force: true })
  }
})
