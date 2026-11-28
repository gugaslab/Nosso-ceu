import Fastify from 'fastify'
import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static'
import { Prisma, PrismaClient } from '@prisma/client'
import path from 'node:path'
import { promises as fs } from 'node:fs'
import { ImageValidationError, initializeStorage, isStoredImageUrl, photosPath, removeStoredImages, storeImage } from './storage'

const app = Fastify({ logger: true })
const prisma = new PrismaClient()
const configuredUploadLimit = Number(process.env.MAX_UPLOAD_SIZE_MB || 20)
const maxUploadBytes = (Number.isFinite(configuredUploadLimit) && configuredUploadLimit > 0 ? configuredUploadLimit : 20) * 1024 * 1024
const maxUploadFiles = 20

async function start() {
await initializeStorage()
await app.register(cors, { origin: true })
await app.register(multipart, {
  limits: { fileSize: maxUploadBytes, files: maxUploadFiles, fields: 20 }
})
await app.register(fastifyStatic, {
  root: photosPath,
  prefix: '/uploads/photos/',
  decorateReply: false
})

app.setErrorHandler((error, request, reply) => {
  request.log.error(error)
  const errorCode = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  const status = errorCode === 'FST_REQ_FILE_TOO_LARGE' ? 413
    : errorCode === 'FST_FILES_LIMIT' || errorCode === 'FST_FIELDS_LIMIT' ? 400
      : error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025' ? 404
        : 500
  const message = error instanceof Error ? error.message : 'Erro interno do servidor.'
  reply.code(status).send({ error: status === 413 ? 'O arquivo excede o limite de tamanho.' : message })
})

async function seed() {
  if (await prisma.photo.count()) return

  const demoDir = path.join(photosPath, 'demo')
  await fs.mkdir(demoDir, { recursive: true })
  const categories = await Promise.all(['Paisagens', 'Arquitetura', 'Natureza'].map(name =>
    prisma.category.upsert({ where: { name }, update: {}, create: { name } })
  ))
  const collections = await Promise.all(['Constelações', 'Horizontes', 'Mundos'].map(name =>
    prisma.collection.upsert({ where: { name }, update: {}, create: { name } })
  ))

  for (let i = 0; i < 30; i++) {
    const hue = (i * 137) % 360
    const cx = 180 + (i * 13 % 440)
    const cy = 180 + (i * 17 % 300)
    const filename = `photo-${i + 1}.svg`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue},70%,55%)"/><stop offset="1" stop-color="#111827"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="${cx}" cy="${cy}" r="110" fill="white" opacity=".12"/><path d="M0 470 Q180 330 360 470 T800 430 V600 H0Z" fill="#090d18" opacity=".8"/><text x="40" y="560" fill="white" font-family="sans-serif" font-size="34">PhotoVerse ${i + 1}</text></svg>`
    await fs.writeFile(path.join(demoDir, filename), svg)
    const url = `/uploads/photos/demo/${filename}`
    const angle = i * 2.399963
    const radius = 80 + (i % 10) * 24
    await prisma.photo.create({
      data: {
        title: `Mundo Fotográfico ${i + 1}`,
        description: 'Uma paisagem demonstrativa criada para explorar o universo PhotoVerse.',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: (i % 7) - 3,
        thumbnailUrl: url,
        mediumUrl: url,
        originalUrl: url,
        width: 800,
        height: 600,
        categoryId: categories[i % categories.length].id,
        collectionId: collections[i % collections.length].id
      }
    })
  }
}

app.get('/api/health', async () => ({ ok: true }))

app.get('/api/photos', async (request) => {
  const q = request.query as Record<string, string | undefined>
  const page = Math.max(1, Number(q.page || 1))
  const limit = Math.min(500, Math.max(1, Number(q.limit || 100)))
  const where: Prisma.PhotoWhereInput = {}
  if (q.category) where.category = { name: q.category }
  if (q.search) where.OR = [
    { title: { contains: q.search, mode: 'insensitive' } },
    { description: { contains: q.search, mode: 'insensitive' } }
  ]
  if (q.cx !== undefined) {
    const cx = Number(q.cx), cy = Number(q.cy), w = Number(q.width || 1000), h = Number(q.height || 700)
    where.x = { gte: cx - w / 2, lte: cx + w / 2 }
    where.y = { gte: cy - h / 2, lte: cy + h / 2 }
  }
  const [items, total] = await Promise.all([
    prisma.photo.findMany({ where, include: { category: true, collection: true }, skip: (page - 1) * limit, take: limit }),
    prisma.photo.count({ where })
  ])
  return { items, total, page, limit }
})

app.get('/api/photos/search', async (request) => {
  const q = String((request.query as any).q || '').trim()
  if (!q) return { items: [] }
  const items = await prisma.photo.findMany({
    where: { OR: [{ title: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }, { category: { name: { contains: q, mode: 'insensitive' } } }] },
    include: { category: true, collection: true }, take: 20
  })
  return { items }
})

app.get('/api/photos/:id', async (request, reply) => {
  const { id } = request.params as { id: string }
  const photo = await prisma.photo.findUnique({ where: { id }, include: { category: true, collection: true } })
  if (!photo) return reply.code(404).send({ error: 'Foto não encontrada' })
  return photo
})

app.post('/api/photos/upload', async (request, reply) => {
  const fields: Record<string, string> = {}
  const files: Array<{ buffer: Buffer; filename: string; mimetype: string }> = []
  for await (const part of request.parts()) {
    if (part.type === 'file') {
      if (part.fieldname !== 'files') {
        await part.toBuffer()
        return reply.code(400).send({ error: 'Os arquivos devem ser enviados no campo "files".' })
      }
      files.push({ buffer: await part.toBuffer(), filename: part.filename, mimetype: part.mimetype })
    } else {
      fields[part.fieldname] = String(part.value)
    }
  }
  if (!files.length) return reply.code(400).send({ error: 'Selecione ao menos uma imagem.' })
  if (!fields.title?.trim()) return reply.code(400).send({ error: 'O título é obrigatório.' })
  for (const name of ['x', 'y', 'z']) {
    if (fields[name] !== undefined && fields[name] !== '' && !Number.isFinite(Number(fields[name]))) {
      return reply.code(400).send({ error: `A coordenada ${name.toUpperCase()} deve ser numérica.` })
    }
  }

  const created: Array<{ id: string; urls: string[] }> = []
  try {
    const batchOffset = created.length
    for (const [index, file] of files.entries()) {
      const stored = await storeImage(file.buffer, file.filename, file.mimetype)
      const angle = (batchOffset + index) * 2.399963
      const radius = 180 + (batchOffset + index) * 24
      try {
        const photo = await prisma.photo.create({
          data: {
            title: files.length === 1 ? fields.title.trim() : `${fields.title.trim()} ${index + 1}`,
            description: fields.description || null,
            categoryId: fields.categoryId || null,
            collectionId: fields.collectionId || null,
            x: fields.x === undefined || fields.x === '' ? Math.cos(angle) * radius : Number(fields.x) + index * 36,
            y: fields.y === undefined || fields.y === '' ? Math.sin(angle) * radius : Number(fields.y) + index * 36,
            z: fields.z === undefined || fields.z === '' ? 0 : Number(fields.z),
            ...stored
          }
        })
        created.push({ id: photo.id, urls: [stored.originalUrl, stored.thumbnailUrl, stored.mediumUrl] })
      } catch (error) {
        await removeStoredImages([stored.originalUrl, stored.thumbnailUrl, stored.mediumUrl])
        throw error
      }
    }
    return reply.code(201).send({ items: await Promise.all(created.map(({ id }) =>
      prisma.photo.findUnique({ where: { id }, include: { category: true, collection: true } })
    )) })
  } catch (error) {
    for (const item of created) {
      await prisma.photo.delete({ where: { id: item.id } }).catch(cleanupError => request.log.error(cleanupError))
      await removeStoredImages(item.urls).catch(cleanupError => request.log.error(cleanupError))
    }
    if (error instanceof ImageValidationError) return reply.code(400).send({ error: error.message })
    throw error
  }
})

app.post('/api/photos', async (request, reply) => {
  const body = request.body as any
  const imageUrls = [body.thumbnailUrl, body.mediumUrl, body.originalUrl]
  if (imageUrls.some(url => !isStoredImageUrl(url))) {
    return reply.code(400).send({ error: 'As imagens devem ser carregadas pelo endpoint /api/photos/upload.' })
  }
  return prisma.photo.create({
    data: {
      ...body,
      width: Number(body.width || 800),
      height: Number(body.height || 600),
      x: Number(body.x || 0),
      y: Number(body.y || 0),
      z: Number(body.z || 0)
    }
  })
})

app.put('/api/photos/:id', async (request) => {
  const { id } = request.params as { id: string }
  const body = request.body as any
  const { title, description, categoryId, collectionId, x, y, z } = body
  return prisma.photo.update({ where: { id }, data: { title, description, categoryId, collectionId, x, y, z } })
})

app.delete('/api/photos/:id', async (request) => {
  const { id } = request.params as { id: string }
  const photo = await prisma.photo.delete({ where: { id } })
  await removeStoredImages([photo.originalUrl, photo.thumbnailUrl, photo.mediumUrl])
  return { ok: true }
})

app.get('/api/categories', async () => prisma.category.findMany({ include: { _count: { select: { photos: true } } } }))
app.post('/api/categories', async (request) => prisma.category.create({ data: request.body as any }))
app.get('/api/collections', async () => prisma.collection.findMany({ include: { _count: { select: { photos: true } } } }))
app.post('/api/collections', async (request) => prisma.collection.create({ data: request.body as any }))

const port = Number(process.env.PORT || 3000)
await seed()
await app.listen({ host: '0.0.0.0', port })
}

start().catch(error => {
  app.log.error(error)
  process.exitCode = 1
})
