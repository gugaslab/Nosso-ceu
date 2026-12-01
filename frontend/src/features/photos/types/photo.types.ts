export interface Photo {
  id: string
  title: string
  description?: string | null
  x: number
  y: number
  z: number
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
  width: number
  height: number
  category?: { id: string; name: string } | null
  collection?: { id: string; name: string } | null
  createdAt?: string
}

export interface PhotoPage {
  items: Photo[]
  total: number
  page: number
  limit: number
}

export interface Category {
  id: string
  name: string
  description?: string | null
  _count?: { photos: number }
}

export interface PhotoQuery {
  cx?: number
  cy?: number
  width?: number
  height?: number
  page?: number
  limit?: number
}

export interface PhotoUploadFields {
  title: string
  description: string
  categoryId: string
  x: string
  y: string
  z: string
}
