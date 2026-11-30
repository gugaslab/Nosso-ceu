<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { deletePhoto, listPhotos, uploadPhotos } from '../api/photos'
import { listCategories } from '../api/taxonomy'
import type { Category, Photo } from '../types'

const photos = ref<Photo[]>([])
const categories = ref<Category[]>([])
const files = ref<File[]>([])
const errorMessage = ref('')
const saving = ref(false)
const form = ref({ title: '', description: '', categoryId: '', x: '', y: '', z: '' })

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

async function save() {
  errorMessage.value = ''
  if (!files.value.length) {
    errorMessage.value = 'Selecione uma ou mais imagens.'
    return
  }
  const data = new FormData()
  data.append('title', form.value.title)
  data.append('description', form.value.description)
  data.append('categoryId', form.value.categoryId)
  data.append('x', form.value.x)
  data.append('y', form.value.y)
  data.append('z', form.value.z)
  files.value.forEach(file => data.append('files', file))

  saving.value = true
  try {
    await uploadPhotos(data)
    await load()
    form.value = { title: '', description: '', categoryId: '', x: '', y: '', z: '' }
    files.value = []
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
</script>

<template>
  <main class="admin">
    <header><h1>PhotoVerse · Administração</h1><router-link to="/">Voltar ao universo</router-link></header>
    <section class="grid">
      <form @submit.prevent="save">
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
      <div class="list">
        <h2>Fotografias ({{ photos.length }})</h2>
        <article v-for="photo in photos" :key="photo.id">
          <img :src="photo.thumbnailUrl" :alt="photo.title" />
          <div><b>{{ photo.title }}</b><small>{{ photo.category?.name || 'Sem categoria' }}</small></div>
          <v-btn icon="mdi-delete" size="small" variant="text" @click="remove(photo.id)" />
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.admin { height:100%; overflow:auto; color:white; background:#090d1a; padding:24px; }
header { display:flex; align-items:center; justify-content:space-between; max-width:1200px; margin:0 auto 20px; }
header a { color:#bac7ff; }
.grid { max-width:1200px; margin:auto; display:grid; grid-template-columns:380px 1fr; gap:20px; }
form,.list { padding:20px; border:1px solid rgba(255,255,255,.09); border-radius:14px; background:#111627; }
.coords { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.list article { display:grid; grid-template-columns:70px 1fr 40px; align-items:center; gap:12px; padding:8px 0; border-bottom:1px solid rgba(255,255,255,.06); }
.list img { width:70px; height:52px; object-fit:cover; border-radius:7px; }
.list article div { display:flex; flex-direction:column; }
.list small { color:#9da7c5; margin-top:4px; }
@media(max-width:800px){ .grid{grid-template-columns:1fr;} }
</style>
