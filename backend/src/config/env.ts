import path from 'node:path'

function positiveInteger(value: string | undefined, fallback: number, name: string, maximum: number): number {
  if (value === undefined || value === '') return fallback
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw new Error(`${name} deve ser um inteiro entre 1 e ${maximum}.`)
  }
  return parsed
}

function positiveNumber(value: string | undefined, fallback: number, name: string, maximum: number): number {
  if (value === undefined || value === '') return fallback
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > maximum) {
    throw new Error(`${name} deve ser um número maior que 0 e menor ou igual a ${maximum}.`)
  }
  return parsed
}

const maxUploadMegabytes = positiveNumber(process.env.MAX_UPLOAD_SIZE_MB, 20, 'MAX_UPLOAD_SIZE_MB', 1024)

export const env = {
  port: positiveInteger(process.env.PORT, 3000, 'PORT', 65535),
  storagePath: path.resolve(process.env.STORAGE_PATH || path.join(process.cwd(), 'storage')),
  maxUploadBytes: maxUploadMegabytes * 1024 * 1024,
  maxUploadFiles: 20,
  maxUploadFields: 20,
  maxUploadParts: 40
}
