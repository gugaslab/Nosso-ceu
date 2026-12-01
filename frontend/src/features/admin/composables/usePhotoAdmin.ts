import { onMounted, ref } from 'vue'
import { deletePhoto, listPhotos, uploadPhotos } from '../../photos/api/photos.api'
import { listCategories } from '../../photos/api/taxonomy.api'
import type { Category, Photo, PhotoUploadFields } from '../../photos/types/photo.types'

export function usePhotoAdmin() {
  const photos = ref<Photo[]>([])
  const categories = ref<Category[]>([])
  const errorMessage = ref('')
  const saving = ref(false)
  const resetKey = ref(0)

  async function load() {
    const [photoPage, categoryItems] = await Promise.all([
      listPhotos({ limit: 500 }),
      listCategories()
    ])
    photos.value = photoPage.items
    categories.value = categoryItems
  }

  onMounted(() => {
    void load().catch((error: unknown) => {
      errorMessage.value = error instanceof Error ? error.message : 'Não foi possível carregar a administração.'
    })
  })

  async function save(fields: PhotoUploadFields, files: File[]) {
    errorMessage.value = ''
    if (!files.length) {
      errorMessage.value = 'Selecione uma ou mais imagens.'
      return
    }

    const data = new FormData()
    data.append('title', fields.title)
    data.append('description', fields.description)
    data.append('categoryId', fields.categoryId)
    data.append('x', fields.x)
    data.append('y', fields.y)
    data.append('z', fields.z)
    files.forEach(file => data.append('files', file))

    saving.value = true
    try {
      await uploadPhotos(data)
      await load()
      resetKey.value++
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Não foi possível enviar as imagens.'
    } finally {
      saving.value = false
    }
  }

  async function remove(id: string) {
    errorMessage.value = ''
    try {
      await deletePhoto(id)
      await load()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Não foi possível excluir a fotografia.'
    }
  }

  return { photos, categories, errorMessage, saving, resetKey, save, remove }
}
