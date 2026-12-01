<script setup lang="ts">
import type { Photo } from '../../photos/types/photo.types'

defineProps<{ photos: Photo[] }>()
const emit = defineEmits<{ remove: [id: string] }>()
</script>

<template>
  <div class="list">
    <h2>Fotografias ({{ photos.length }})</h2>
    <article v-for="photo in photos" :key="photo.id">
      <img :src="photo.thumbnailUrl" :alt="photo.title" />
      <div><b>{{ photo.title }}</b><small>{{ photo.category?.name || 'Sem categoria' }}</small></div>
      <v-btn icon="mdi-delete" size="small" variant="text" @click="emit('remove', photo.id)" />
    </article>
  </div>
</template>
