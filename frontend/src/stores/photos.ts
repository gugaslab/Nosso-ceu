import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Photo } from '../types'

export const usePhotosStore = defineStore('photos', () => {
  const photos = ref<Photo[]>([])
  const loading = ref(false)
  const selected = ref<Photo | null>(null)

  async function loadVisible(params: Record<string, number | string> = {}) {
    loading.value = true
    const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]))
    const response = await fetch(`/api/photos?${query}`)
    photos.value = (await response.json()).items
    loading.value = false
  }

  async function search(query: string) {
    const response = await fetch(`/api/photos/search?q=${encodeURIComponent(query)}`)
    return ((await response.json()).items as Photo[])
  }
  return { photos, loading, selected, loadVisible, search }
})
