import { PrismaClient } from '@prisma/client'
import { BadRequestError, ConflictError, NotFoundError } from '../errors/app-error'

export const prisma = new PrismaClient()

export function mapPrismaError(error: unknown): Error {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? error.code
    : undefined

  switch (code) {
    case 'P2025':
      return new NotFoundError('O registro solicitado não foi encontrado.')
    case 'P2002':
      return new ConflictError('Já existe um registro com esses dados.')
    case 'P2003':
      return new BadRequestError('A categoria ou coleção informada não é válida.')
    default:
      return error instanceof Error ? error : new Error('Erro desconhecido no Prisma.')
  }
}
