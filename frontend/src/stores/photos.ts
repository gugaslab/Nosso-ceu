import { defineStore } from 'pinia'
import { ref } from 'vue'
import { listPhotos, searchPhotos, type PhotoQuery } from '../api/photos'
import type { Photo } from '../types'

export const usePhotosStore = defineStore('photos', () => {
  const photos = ref<Photo[]>([])
  const loading = ref(false)
  const selected = ref<Photo | null>(null)

  async function loadVisible(params: PhotoQuery = {}) {
    loading.value = true
    try {
      const result = await listPhotos(params)
      photos.value = result.items
    } finally {
      loading.value = false
    }
  }

  async function search(query: string) {
    return (await searchPhotos(query)).items
  }
  return { photos, loading, selected, loadVisible, search }
})
