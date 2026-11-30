export interface Category {
  id: string
  name: string
  description: string | null
}

export interface CategoryWithPhotoCount extends Category {
  _count: { photos: number }
}

export interface CreateCategoryInput {
  name: string
  description?: string | null
}
