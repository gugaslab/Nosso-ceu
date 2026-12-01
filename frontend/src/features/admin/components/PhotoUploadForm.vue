<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Category, PhotoUploadFields } from '../../photos/types/photo.types'

const props = defineProps<{
  categories: Category[]
  errorMessage: string
  saving: boolean
  resetKey: number
}>()

const emit = defineEmits<{
  submit: [fields: PhotoUploadFields, files: File[]]
}>()

const files = ref<File[]>([])
const form = ref<PhotoUploadFields>({
  title: '',
  description: '',
  categoryId: '',
  x: '',
  y: '',
  z: ''
})

watch(() => props.resetKey, () => {
  form.value = { title: '', description: '', categoryId: '', x: '', y: '', z: '' }
  files.value = []
})

function submit() {
  emit('submit', { ...form.value }, [...files.value])
}
</script>

<template>
  <form @submit.prevent="submit">
    <h2>Nova fotografia</h2>
    <v-text-field v-model="form.title" label="Título" required />
    <v-textarea v-model="form.description" label="Descrição" rows="3" />
    <v-select v-model="form.categoryId" :items="categories" item-title="name" item-value="id" label="Categoria" />
    <div class="coords">
      <v-text-field v-model="form.x" label="X (opcional)" type="number" />
      <v-text-field v-model="form.y" label="Y (opcional)" type="number" />
      <v-text-field v-model="form.z" label="Z (opcional)" type="number" />
    </div>
    <v-file-input v-model="files" label="Fotografias" accept="image/jpeg,image/png,image/webp" multiple show-size />
    <v-alert v-if="errorMessage" type="error" class="mb-4">{{ errorMessage }}</v-alert>
    <v-btn type="submit" color="indigo" block :loading="saving" :disabled="saving">Cadastrar</v-btn>
  </form>
</template>
