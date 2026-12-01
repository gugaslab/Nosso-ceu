<script setup lang="ts">
defineProps<{
  arActive: boolean
  favoritesOpen: boolean
}>()

const emit = defineEmits<{
  reset: []
  zoom: [factor: number]
  toggleAr: []
  toggleFavorites: []
  admin: []
}>()
</script>

<template>
  <header class="topbar">
    <button class="brand" @click="emit('reset')"><span>✦</span> PhotoVerse</button>
    <slot />
    <button
      class="icon-btn"
      :class="{ active: arActive }"
      :title="arActive ? 'Sair da realidade aumentada' : 'Ativar realidade aumentada'"
      :aria-label="arActive ? 'Sair da realidade aumentada' : 'Ativar realidade aumentada'"
      @click="emit('toggleAr')"
    >
      <v-icon :icon="arActive ? 'mdi-camera-off-outline' : 'mdi-camera-outline'"></v-icon>
    </button>
    <button class="icon-btn" title="Configurações"><v-icon icon="mdi-cog"></v-icon></button>
    <button class="icon-btn" title="Administração" @click="emit('admin')">
      <v-icon icon="mdi-shield-crown"></v-icon>
    </button>
  </header>

  <nav class="rail">
    <button title="Explorar universo" class="active"><v-icon icon="mdi-orbit"></v-icon></button>
    <button title="Recentes"><v-icon icon="mdi-clock-outline"></v-icon></button>
    <button title="Categorias"><v-icon icon="mdi-tag-outline"></v-icon></button>
    <button title="Coleções"><v-icon icon="mdi-image-multiple-outline"></v-icon></button>
    <button
      title="Favoritos"
      :class="{ active: favoritesOpen }"
      @click="emit('toggleFavorites')"
    >
      <v-icon :icon="favoritesOpen ? 'mdi-star' : 'mdi-star-outline'"></v-icon>
    </button>
  </nav>

  <div class="zoom">
    <button @click="emit('zoom', .78)" title="Aumentar zoom"><v-icon icon="mdi-plus"></v-icon></button>
    <button @click="emit('zoom', 1.28)" title="Diminuir zoom"><v-icon icon="mdi-minus"></v-icon></button>
    <button @click="emit('reset')" title="Centralizar"><v-icon icon="mdi-crosshairs-gps"></v-icon></button>
  </div>
</template>
