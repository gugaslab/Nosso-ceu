<script setup lang="ts">
import type { Photo } from '../types/photo.types'

defineProps<{ photos: Photo[] }>()

const emit = defineEmits<{
  close: []
  select: [photo: Photo]
}>()
</script>

<template>
  <aside class="favorites">
    <div class="favorites-header">
      <div><small>COLEÇÃO</small><h2>Favoritos</h2></div>
      <button class="close-inline" title="Fechar favoritos" @click="emit('close')">
        <v-icon icon="mdi-close"></v-icon>
      </button>
    </div>
    <p v-if="!photos.length" class="empty">Clique na estrela de uma fotografia para salvá-la aqui.</p>
    <button
      v-for="photo in photos"
      :key="photo.id"
      class="favorite-item"
      @click="emit('select', photo)"
    >
      <img :src="photo.thumbnailUrl" :alt="photo.title" />
      <span><b>{{ photo.title }}</b><small>{{ photo.category?.name || 'Sem categoria' }}</small></span>
      <v-icon icon="mdi-chevron-right"></v-icon>
    </button>
  </aside>
</template>
