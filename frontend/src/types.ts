export interface Photo {
  id: string
  title: string
  description?: string
  x: number
  y: number
  z: number
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
  width: number
  height: number
  category?: { id: string; name: string }
  collection?: { id: string; name: string }
  createdAt?: string
}
