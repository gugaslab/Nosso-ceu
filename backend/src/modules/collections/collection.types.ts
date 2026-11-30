export interface Collection {
  id: string
  name: string
  description: string | null
}

export interface CollectionWithPhotoCount extends Collection {
  _count: { photos: number }
}

export interface CreateCollectionInput {
  name: string
  description?: string | null
}
