<script setup lang="ts">
import { ref } from 'vue'
import { usePhotosStore } from '../../photos/stores/photos.store'
import { useUniverseEngine } from '../composables/useUniverseEngine'
import type { Photo } from '../../photos/types/photo.types'

const emit = defineEmits<{ select: [photo: Photo] }>()
const host = ref<HTMLElement | null>(null)
const photosStore = usePhotosStore()
const { zoomBy, reset, centerOn, toggleAR, stopAR } = useUniverseEngine(
  host,
  () => photosStore.photos,
  photo => emit('select', photo)
)

defineExpose({ zoomBy, reset, centerOn, toggleAR, stopAR })
</script>

<template>
  <div ref="host" class="canvas"></div>
</template>
