<script setup lang="ts">
import PhotoAdminList from '../components/PhotoAdminList.vue'
import PhotoUploadForm from '../components/PhotoUploadForm.vue'
import { usePhotoAdmin } from '../composables/usePhotoAdmin'

const { photos, categories, errorMessage, saving, resetKey, save, remove } = usePhotoAdmin()
</script>

<template>
  <main class="admin">
    <header><h1>PhotoVerse · Administração</h1><router-link to="/">Voltar ao universo</router-link></header>
    <section class="grid">
      <PhotoUploadForm
        :categories="categories"
        :error-message="errorMessage"
        :saving="saving"
        :reset-key="resetKey"
        @submit="save"
      />
      <PhotoAdminList :photos="photos" @remove="remove" />
    </section>
  </main>
</template>

<style scoped>
.admin { height:100%; overflow:auto; color:white; background:var(--color-page); padding:24px; }
header { display:flex; align-items:center; justify-content:space-between; max-width:1200px; margin:0 auto 20px; }
header a { color:var(--color-admin-link); }
.grid { max-width:1200px; margin:auto; display:grid; grid-template-columns:380px 1fr; gap:20px; }
:deep(form), :deep(.list) { padding:20px; border:1px solid var(--color-border); border-radius:14px; background:var(--color-panel); }
:deep(.coords) { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
:deep(.list article) { display:grid; grid-template-columns:70px 1fr 40px; align-items:center; gap:12px; padding:8px 0; border-bottom:1px solid rgba(255,255,255,.06); }
:deep(.list img) { width:70px; height:52px; object-fit:cover; border-radius:7px; }
:deep(.list article div) { display:flex; flex-direction:column; }
:deep(.list small) { color:#9da7c5; margin-top:4px; }
@media(max-width:800px){ .grid{grid-template-columns:1fr;} }
</style>
