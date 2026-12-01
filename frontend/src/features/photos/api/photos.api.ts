import { apiRequest } from '../../../shared/api/http'
import type { Photo, PhotoPage, PhotoQuery } from '../types/photo.types'

export function listPhotos(params: PhotoQuery = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, String(value))
  }
  return apiRequest<PhotoPage>(`/api/photos?${query}`)
}

export function searchPhotos(query: string) {
  return apiRequest<{ items: Photo[] }>(`/api/photos/search?q=${encodeURIComponent(query)}`)
}

export function uploadPhotos(data: FormData) {
  return apiRequest<{ items: Photo[] }>('/api/photos/upload', { method: 'POST', body: data })
}

export function deletePhoto(id: string) {
  return apiRequest<{ ok: boolean }>(`/api/photos/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
