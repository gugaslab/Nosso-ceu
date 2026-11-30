import assert from 'node:assert/strict'
import { test } from 'node:test'
import type {
  PhotoRecord,
  Photo,
  PhotoListCriteria,
  PhotoListResult,
  PhotoWithRelations,
  StoredPhotoImages,
  PhotoUpdate,
  PhotoRepositoryContract,
  PhotoStorageContract,
  PhotoUploadPart
} from '../src/modules/photos/photo.types'
import { PhotoService } from '../src/modules/photos/photo.service'

class InMemoryPhotoRepository implements PhotoRepositoryContract {
  readonly records: PhotoWithRelations[] = []
  failCreateAt?: number
  failDelete = false

  async list(criteria: PhotoListCriteria): Promise<PhotoListResult> {
    return { items: this.records, total: this.records.length, page: criteria.page, limit: criteria.limit }
  }

  async search(): Promise<PhotoWithRelations[]> {
    return this.records
  }

  async findById(id: string): Promise<PhotoWithRelations | null> {
    return this.records.find(photo => photo.id === id) ?? null
  }

  async create(data: PhotoRecord): Promise<Photo> {
    const photo = this.makePhoto(data)
    this.records.push({ ...photo, category: null, collection: null })
    return photo
  }

  async createWithRelations(data: PhotoRecord): Promise<PhotoWithRelations> {
    if (this.failCreateAt === this.records.length + 1) throw new Error('simulated create failure')
    const photo = { ...this.makePhoto(data), category: null, collection: null }
    this.records.push(photo)
    return photo
  }

  async update(id: string, data: PhotoUpdate): Promise<Photo> {
    const photo = this.records.find(item => item.id === id)
    if (!photo) throw new Error('missing photo')
    Object.assign(photo, data)
    return photo
  }

  async delete(id: string): Promise<Photo> {
    if (this.failDelete) throw new Error('simulated delete failure')
    const index = this.records.findIndex(photo => photo.id === id)
    if (index < 0) throw new Error('missing photo')
    return this.records.splice(index, 1)[0]
  }

  private makePhoto(data: PhotoRecord): Photo {
    return {
      id: `photo-${this.records.length + 1}`,
      ...data,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z')
    }
  }
}

class InMemoryPhotoStorage implements PhotoStorageContract {
  readonly photosPath = '/tmp/photos'
  readonly removed: string[][] = []
  private sequence = 0

  async initialize(): Promise<void> {}

  async storeImage(stream: AsyncIterable<Uint8Array>): Promise<StoredPhotoImages> {
    let byteCount = 0
    for await (const chunk of stream) byteCount += chunk.byteLength
    assert.ok(byteCount > 0)
    this.sequence++
    const id = `image-${this.sequence}`
    return {
      originalUrl: `/uploads/photos/originals/${id}.png`,
      thumbnailUrl: `/uploads/photos/thumbnails/${id}.webp`,
      mediumUrl: `/uploads/photos/medium/${id}.webp`,
      width: 10,
      height: 8
    }
  }

  isStoredImageUrl(url: unknown): url is string {
    return typeof url === 'string' && url.startsWith('/uploads/photos/')
  }

  async removeStoredImages(urls: string[]): Promise<void> {
    this.removed.push(urls)
  }
}

async function* uploadParts(): AsyncGenerator<PhotoUploadPart> {
  yield { type: 'field', name: 'title', value: 'Batch' }
  yield { type: 'file', fieldName: 'files', filename: 'one.png', mimetype: 'image/png', stream: chunks([1, 2]) }
  yield { type: 'field', name: 'x', value: '10' }
  yield { type: 'file', fieldName: 'files', filename: 'two.png', mimetype: 'image/png', stream: chunks([3, 4]) }
}

async function* chunks(values: number[]): AsyncGenerator<Uint8Array> {
  yield Uint8Array.from(values)
}

test('PhotoService streams a multipart batch and persists its coordinates and response items', async () => {
  const repository = new InMemoryPhotoRepository()
  const storage = new InMemoryPhotoStorage()
  const result = await new PhotoService(repository, storage).upload(uploadParts())

  assert.equal(result.items.length, 2)
  assert.equal(result.items[0].title, 'Batch 1')
  assert.equal(result.items[0].x, 10)
  assert.equal(result.items[1].title, 'Batch 2')
  assert.equal(result.items[1].x, 46)
  assert.equal(repository.records.length, 2)
})

test('removes previously created rows and files when a later row fails', async () => {
  const repository = new InMemoryPhotoRepository()
  repository.failCreateAt = 2
  const storage = new InMemoryPhotoStorage()

  await assert.rejects(new PhotoService(repository, storage).upload(uploadParts()), /simulated create failure/)
  assert.equal(repository.records.length, 0)
  assert.equal(storage.removed.length, 2)
})

test('keeps files referenced by a row when rollback cannot delete that row', async () => {
  const repository = new InMemoryPhotoRepository()
  repository.failCreateAt = 2
  repository.failDelete = true
  const storage = new InMemoryPhotoStorage()

  await assert.rejects(
    new PhotoService(repository, storage).upload(uploadParts()),
    AggregateError
  )
  assert.equal(repository.records.length, 1)
  assert.equal(storage.removed.length, 1)
  assert.ok(storage.removed[0][0].includes('image-2'))
})
