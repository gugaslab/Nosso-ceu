export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function isErrorPayload(value: unknown): value is { error: string } {
  return typeof value === 'object'
    && value !== null
    && 'error' in value
    && typeof value.error === 'string'
}

export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  if (!response.ok) {
    const body = await response.text()
    let message = response.statusText || 'A solicitação não foi concluída.'
    if (body) {
      try {
        const payload: unknown = JSON.parse(body)
        if (isErrorPayload(payload)) message = payload.error
      } catch {
        message = response.statusText || 'A solicitação não foi concluída.'
      }
    }
    throw new ApiError(message, response.status)
  }
  return await response.json() as T
}
