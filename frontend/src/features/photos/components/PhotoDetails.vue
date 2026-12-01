<script setup lang="ts">
import type { Photo } from '../types/photo.types'

defineProps<{
  photo: Photo
  isFavorite: boolean
}>()

const emit = defineEmits<{
  close: []
  toggleFavorite: [id: string]
}>()

function formatDate(value?: string) {
  if (!value) return null
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(value))
}
</script>

<template>
  <aside class="details">
    <button class="close" @click="emit('close')"><v-icon icon="mdi-close"></v-icon></button>
    <img :src="photo.originalUrl" :alt="photo.title" />
    <div class="copy">
      <div class="photo-heading">
        <span v-if="photo.category" class="category">{{ photo.category.name }}</span>
        <button
          class="favorite-photo"
          :class="{ on: isFavorite }"
          :title="isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'"
          @click="emit('toggleFavorite', photo.id)"
        >
          <v-icon :icon="isFavorite ? 'mdi-star' : 'mdi-star-outline'"></v-icon>
        </button>
      </div>
      <h2>{{ photo.title }}</h2>
      <p v-if="photo.description">{{ photo.description }}</p>
      <dl class="photo-meta">
        <div v-if="photo.collection"><dt>Coleção</dt><dd>{{ photo.collection.name }}</dd></div>
        <div><dt>Dimensões</dt><dd>{{ photo.width }} × {{ photo.height }} px</dd></div>
        <div v-if="formatDate(photo.createdAt)"><dt>Adicionada em</dt><dd>{{ formatDate(photo.createdAt) }}</dd></div>
      </dl>
    </div>
  </aside>
</template>
