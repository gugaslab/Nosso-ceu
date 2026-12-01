import { ref } from 'vue'
import { usePhotosStore } from '../stores/photos.store'
import type { Photo } from '../types/photo.types'

export function usePhotoSearch() {
  const store = usePhotosStore()
  const query = ref('')
  const results = ref<Photo[]>([])
  const error = ref('')
  let requestId = 0

  async function search() {
    const currentRequest = ++requestId
    const searchTerm = query.value.trim()
    error.value = ''
    if (!searchTerm) {
      results.value = []
      return
    }
    try {
      const matches = await store.search(searchTerm)
      if (currentRequest === requestId) results.value = matches
    } catch (reason) {
      if (currentRequest !== requestId) return
      results.value = []
      error.value = reason instanceof Error
        ? reason.message
        : 'Não foi possível pesquisar as fotografias.'
    }
  }

  function cancel() {
    requestId++
  }

  function select(photo: Photo) {
    cancel()
    query.value = photo.title
    results.value = []
  }

  return { query, results, error, search, cancel, select }
}
