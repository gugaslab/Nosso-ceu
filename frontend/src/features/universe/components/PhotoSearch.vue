<script setup lang="ts">
import type { Photo } from '../../photos/types/photo.types'

defineProps<{
  modelValue: string
  results: Photo[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: []
  select: [photo: Photo]
}>()
</script>

<template>
  <div class="search-box">
    <v-icon icon="mdi-magnify" size="20"></v-icon>
    <input
      :value="modelValue"
      placeholder="Pesquisar fotografias..."
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value); emit('search')"
      @keyup.enter="emit('search')"
    />
    <div v-if="results.length" class="results">
      <button v-for="photo in results" :key="photo.id" @click="emit('select', photo)">
        <b>{{ photo.title }}</b><small>{{ photo.category?.name }}</small>
      </button>
    </div>
  </div>
</template>
