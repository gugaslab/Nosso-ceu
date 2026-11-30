import { apiRequest } from './http'
import type { Category } from '../types'

export function listCategories() {
  return apiRequest<Category[]>('/api/categories')
}
