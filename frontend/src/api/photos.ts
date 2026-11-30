import { apiRequest } from './http'
import type { Photo, PhotoPage } from '../types'

export type PhotoQuery = Record<string, number | string>

export function listPhotos(params: PhotoQuery = {}) {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  )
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
