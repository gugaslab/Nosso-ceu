import { env } from './config/env'
import { ImageStorage } from './infrastructure/storage/image-storage'
import { seedDemoData } from './infrastructure/database/seed'
import { prisma } from './shared/database/prisma'

async function seedDatabase(): Promise<void> {
  const storage = new ImageStorage(env.storagePath)
  try {
    await storage.initialize()
    await seedDemoData(prisma, storage)
  } finally {
    await prisma.$disconnect()
  }
}

void seedDatabase().catch(error => {
  console.error('Database seed failed.', error)
  process.exitCode = 1
})
