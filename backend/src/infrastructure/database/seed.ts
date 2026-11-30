import { promises as fs } from 'node:fs'
import path from 'node:path'
import type { PrismaClient } from '@prisma/client'
import type { ImageStorage } from '../storage/image-storage'

export async function seedDemoData(prisma: PrismaClient, storage: ImageStorage): Promise<void> {
  if (await prisma.photo.count()) return

  const demoDirectory = path.join(storage.photosPath, 'demo')
  await fs.mkdir(demoDirectory, { recursive: true })
  const categories = await Promise.all(['Paisagens', 'Arquitetura', 'Natureza'].map(name =>
    prisma.category.upsert({ where: { name }, update: {}, create: { name } })
  ))
  const collections = await Promise.all(['Constelações', 'Horizontes', 'Mundos'].map(name =>
    prisma.collection.upsert({ where: { name }, update: {}, create: { name } })
  ))

  for (let index = 0; index < 30; index++) {
    const hue = (index * 137) % 360
    const centerX = 180 + index * 13 % 440
    const centerY = 180 + index * 17 % 300
    const filename = `photo-${index + 1}.svg`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue},70%,55%)"/><stop offset="1" stop-color="#111827"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="${centerX}" cy="${centerY}" r="110" fill="white" opacity=".12"/><path d="M0 470 Q180 330 360 470 T800 430 V600 H0Z" fill="#090d18" opacity=".8"/><text x="40" y="560" fill="white" font-family="sans-serif" font-size="34">PhotoVerse ${index + 1}</text></svg>`
    await fs.writeFile(path.join(demoDirectory, filename), svg)

    const angle = index * 2.399963
    const radius = 80 + index % 10 * 24
    const url = `/uploads/photos/demo/${filename}`
    await prisma.photo.create({
      data: {
        title: `Mundo Fotográfico ${index + 1}`,
        description: 'Uma paisagem demonstrativa criada para explorar o universo PhotoVerse.',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: index % 7 - 3,
        thumbnailUrl: url,
        mediumUrl: url,
        originalUrl: url,
        width: 800,
        height: 600,
        categoryId: categories[index % categories.length].id,
        collectionId: collections[index % collections.length].id
      }
    })
  }
}
