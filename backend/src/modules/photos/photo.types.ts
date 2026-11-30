export interface PhotoTaxonomy {
  id: string
  name: string
  description: string | null
}

export interface Photo {
  id: string
  title: string
  description: string | null
  categoryId: string | null
  collectionId: string | null
  x: number
  y: number
  z: number
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
  width: number
  height: number
  createdAt: Date
  updatedAt: Date
}

export interface PhotoWithRelations extends Photo {
  category: PhotoTaxonomy | null
  collection: PhotoTaxonomy | null
}

export interface StoredPhotoImages {
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
  width: number
  height: number
}

export interface PhotoRecord {
  title: string
  description: string | null
  categoryId: string | null
  collectionId: string | null
  x: number
  y: number
  z: number
  width: number
  height: number
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
}

export type PhotoUpdate = Partial<
  Pick<PhotoRecord, 'title' | 'description' | 'categoryId' | 'collectionId' | 'x' | 'y' | 'z'>
>

export interface PhotoListQuery {
  page?: number
  limit?: number
  category?: string
  search?: string
  cx?: number
  cy?: number
  width?: number
  height?: number
}

export interface PhotoListCriteria {
  page: number
  limit: number
  category?: string
  search?: string
  bounds?: {
    minX: number
    maxX: number
    minY: number
    maxY: number
  }
}

export interface PhotoListResult {
  items: PhotoWithRelations[]
  total: number
  page: number
  limit: number
}

export interface CreatePhotoInput extends Partial<Pick<PhotoRecord, 'description' | 'categoryId' | 'collectionId' | 'x' | 'y' | 'z' | 'width' | 'height'>> {
  title: string
  thumbnailUrl: string
  mediumUrl: string
  originalUrl: string
}

export type UpdatePhotoInput = Partial<
  Pick<CreatePhotoInput, 'title' | 'description' | 'categoryId' | 'collectionId' | 'x' | 'y' | 'z'>
>

export type PhotoUploadPart =
  | { type: 'field'; name: string; value: string }
  | {
      type: 'file'
      fieldName: string
      filename: string
      mimetype: string
      stream: AsyncIterable<Uint8Array>
    }

export interface PhotoRepositoryContract {
  list(criteria: PhotoListCriteria): Promise<PhotoListResult>
  search(query: string): Promise<PhotoWithRelations[]>
  findById(id: string): Promise<PhotoWithRelations | null>
  create(data: PhotoRecord): Promise<Photo>
  createWithRelations(data: PhotoRecord): Promise<PhotoWithRelations>
  update(id: string, data: PhotoUpdate): Promise<Photo>
  delete(id: string): Promise<Photo>
}

export interface PhotoStorageContract {
  readonly photosPath: string
  initialize(): Promise<void>
  storeImage(stream: AsyncIterable<Uint8Array>, originalName: string, mimeType: string): Promise<StoredPhotoImages>
  isStoredImageUrl(url: unknown): url is string
  removeStoredImages(urls: string[]): Promise<void>
}
