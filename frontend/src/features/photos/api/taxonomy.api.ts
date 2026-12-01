import { apiRequest } from '../../../shared/api/http'
import type { Category } from '../types/photo.types'

export function listCategories() {
  return apiRequest<Category[]>('/api/categories')
}
