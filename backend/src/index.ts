import { PrismaClient } from '@prisma/client'
import { createApp } from './app'
import { config } from './config'
import { seedDatabase } from './seed'
import { initializeStorage } from './storage'

async function start() {
  const prisma = new PrismaClient()
  const app = createApp(prisma)

  try {
    await initializeStorage()
    await seedDatabase(prisma)
    await app.listen({ host: '0.0.0.0', port: config.port })
  } catch (error) {
    app.log.error(error)
    await app.close()
    process.exitCode = 1
  }
}

void start()
