<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFavorites } from '../composables/useFavorites'
import { usePhotosStore } from '../stores/photos'
import { UniverseEngine } from '../engine/UniverseEngine'
import type { Photo } from '../types'

const host = ref<HTMLElement>()
const store = usePhotosStore()
const router = useRouter()
const query = ref('')
const results = ref<Photo[]>([])
const favoritesOpen = ref(false)
const arActive = ref(false)
const arError = ref('')
const searchError = ref('')
const { favoriteIds, toggleFavorite } = useFavorites()
const favoritePhotos = computed(() => store.photos.filter(photo => favoriteIds.value.has(photo.id)))
let engine: UniverseEngine | undefined
let searchRequest = 0

onMounted(async () => {
  try {
    await store.loadVisible({ cx: 0, cy: 0, width: 2400, height: 1800 })
  } catch (error) {
    searchError.value = error instanceof Error ? error.message : 'Não foi possível carregar as fotografias.'
  }
  if (!host.value) return
  engine = new UniverseEngine(host.value, photo => { store.selected = photo })
  engine.setPhotos(store.photos)
})
onBeforeUnmount(() => engine?.dispose())

async function runSearch() {
  const request = ++searchRequest
  const searchTerm = query.value.trim()
  searchError.value = ''
  if (!searchTerm) {
    results.value = []
    return
  }
  try {
    const matches = await store.search(searchTerm)
    if (request === searchRequest) results.value = matches
  } catch (error) {
    if (request !== searchRequest) return
    results.value = []
    searchError.value = error instanceof Error ? error.message : 'Não foi possível pesquisar as fotografias.'
  }
}
async function toggleAR() {
  arError.value = ''
  if (!engine) {
    arError.value = 'O céu ainda está carregando. Tente novamente em instantes.'
    return
  }
  if (arActive.value) {
    engine.stopAR()
    arActive.value = false
    return
  }
  try {
    await engine.startAR()
    arActive.value = true
  } catch (error) {
    arError.value = error instanceof Error ? error.message : 'Não foi possível iniciar a realidade aumentada.'
  }
}
function locate(photo: Photo) {
  searchRequest++
  store.selected = photo
  engine?.centerOn(photo)
  results.value = []
  query.value = photo.title
}

function toggleFavorites() {
  favoritesOpen.value = !favoritesOpen.value
  if (favoritesOpen.value) store.selected = null
}

function locateFavorite(photo: Photo) {
  favoritesOpen.value = false
  locate(photo)
}

function formatDate(value?: string) {
  if (!value) return null
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(value))
}
</script>

<template>
  <main class="universe">
    <div ref="host" class="canvas"></div>

    <header class="topbar">
      <button class="brand" @click="engine?.reset()"><span>✦</span> PhotoVerse</button>
      <div class="search-box">
        <v-icon icon="mdi-magnify" size="20"></v-icon>
        <input v-model="query" placeholder="Pesquisar fotografias..." @input="runSearch" @keyup.enter="runSearch" />
        <div v-if="results.length" class="results">
          <button v-for="photo in results" :key="photo.id" @click="locate(photo)">
            <b>{{ photo.title }}</b><small>{{ photo.category?.name }}</small>
          </button>
        </div>
      </div>
      <button class="icon-btn" :class="{ active: arActive }" :title="arActive ? 'Sair da realidade aumentada' : 'Ativar realidade aumentada'" :aria-label="arActive ? 'Sair da realidade aumentada' : 'Ativar realidade aumentada'" @click="toggleAR">
        <v-icon :icon="arActive ? 'mdi-camera-off-outline' : 'mdi-camera-outline'"></v-icon>
      </button>
      <button class="icon-btn" title="Configurações"><v-icon icon="mdi-cog"></v-icon></button>
      <button class="icon-btn" title="Administração" @click="router.push('/admin')"><v-icon icon="mdi-shield-crown"></v-icon></button>
    </header>
    <div v-if="arError || searchError" class="ar-error" role="alert">{{ arError || searchError }}</div>

    <nav class="rail">
      <button title="Explorar universo" class="active"><v-icon icon="mdi-orbit"></v-icon></button>
      <button title="Recentes"><v-icon icon="mdi-clock-outline"></v-icon></button>
      <button title="Categorias"><v-icon icon="mdi-tag-outline"></v-icon></button>
      <button title="Coleções"><v-icon icon="mdi-image-multiple-outline"></v-icon></button>
      <button title="Favoritos" :class="{ active: favoritesOpen }" @click="toggleFavorites">
        <v-icon :icon="favoritesOpen ? 'mdi-star' : 'mdi-star-outline'"></v-icon>
      </button>
    </nav>

    <div class="zoom">
      <button @click="engine?.zoomBy(.78)" title="Aumentar zoom"><v-icon icon="mdi-plus"></v-icon></button>
      <button @click="engine?.zoomBy(1.28)" title="Diminuir zoom"><v-icon icon="mdi-minus"></v-icon></button>
      <button @click="engine?.reset()" title="Centralizar"><v-icon icon="mdi-crosshairs-gps"></v-icon></button>
    </div>

    <div class="sky-hud">
      <span class="live-dot"></span>
      <div><small>OBSERVANDO</small><strong>Terra <span>·</span> Céu noturno</strong></div>
      <div class="horizon-markers"><span>SE</span><i></i><span>S</span><i></i><span>SO</span></div>
    </div>

    <aside v-if="store.selected" class="details">
      <button class="close" @click="store.selected = null"><v-icon icon="mdi-close"></v-icon></button>
      <img :src="store.selected.originalUrl" :alt="store.selected.title" />
      <div class="copy">
        <div class="photo-heading">
          <span v-if="store.selected.category" class="category">{{ store.selected.category.name }}</span>
          <button class="favorite-photo" :class="{ on: favoriteIds.has(store.selected.id) }" :title="favoriteIds.has(store.selected.id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'" @click="toggleFavorite(store.selected.id)">
            <v-icon :icon="favoriteIds.has(store.selected.id) ? 'mdi-star' : 'mdi-star-outline'"></v-icon>
          </button>
        </div>
        <h2>{{ store.selected.title }}</h2>
        <p v-if="store.selected.description">{{ store.selected.description }}</p>
        <dl class="photo-meta">
          <div v-if="store.selected.collection"><dt>Coleção</dt><dd>{{ store.selected.collection.name }}</dd></div>
          <div><dt>Dimensões</dt><dd>{{ store.selected.width }} × {{ store.selected.height }} px</dd></div>
          <div v-if="formatDate(store.selected.createdAt)"><dt>Adicionada em</dt><dd>{{ formatDate(store.selected.createdAt) }}</dd></div>
        </dl>
      </div>
    </aside>

    <aside v-if="favoritesOpen" class="favorites">
      <div class="favorites-header">
        <div><small>COLEÇÃO</small><h2>Favoritos</h2></div>
        <button class="close-inline" title="Fechar favoritos" @click="favoritesOpen = false"><v-icon icon="mdi-close"></v-icon></button>
      </div>
      <p v-if="!favoritePhotos.length" class="empty">Clique na estrela de uma fotografia para salvá-la aqui.</p>
      <button v-for="photo in favoritePhotos" :key="photo.id" class="favorite-item" @click="locateFavorite(photo)">
        <img :src="photo.thumbnailUrl" :alt="photo.title" />
        <span><b>{{ photo.title }}</b><small>{{ photo.category?.name || 'Sem categoria' }}</small></span>
        <v-icon icon="mdi-chevron-right"></v-icon>
      </button>
    </aside>
  </main>
</template>

<style scoped>
.universe { position: relative; width: 100%; height: 100%; color: white; }
.canvas { position:absolute; inset:0; }
.topbar { position:absolute; z-index:5; left:16px; right:16px; top:16px; height:58px; display:flex; align-items:center; gap:10px; padding:8px 10px; border:1px solid rgba(255,255,255,.09); border-radius:14px; background:rgba(8,12,24,.78); backdrop-filter:blur(18px); }
.brand { border:0; background:none; color:white; font-size:17px; font-weight:700; margin-right:auto; cursor:pointer; }
.brand span { color:#91aaff; margin-right:7px; }
.search-box { position:relative; width:min(420px,38vw); height:40px; display:flex; align-items:center; gap:8px; padding:0 12px; border-radius:9px; background:rgba(255,255,255,.07); }
.search-box input { flex:1; border:0; outline:0; background:none; color:white; font-size:14px; }
.results { position:absolute; top:46px; left:0; right:0; max-height:300px; overflow:auto; border-radius:10px; background:#111526; box-shadow:0 16px 40px rgba(0,0,0,.5); }
.results button { width:100%; display:flex; flex-direction:column; align-items:flex-start; border:0; border-bottom:1px solid rgba(255,255,255,.06); padding:10px 12px; background:none; color:white; cursor:pointer; }
.results small { color:#9da7c5; margin-top:3px; }
.icon-btn,.rail button,.zoom button,.close { width:40px; height:40px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.08); border-radius:9px; background:rgba(255,255,255,.06); color:white; cursor:pointer; }
.icon-btn.active { color:#b8c6ff; border-color:rgba(145,170,255,.4); background:rgba(115,137,216,.25); }
.ar-error { position:absolute; z-index:7; top:86px; left:50%; transform:translateX(-50%); max-width:calc(100% - 32px); padding:10px 14px; border:1px solid rgba(255,180,180,.28); border-radius:10px; background:rgba(35,12,20,.92); color:#ffd7dd; font-size:13px; box-shadow:0 12px 30px rgba(0,0,0,.35); }
.rail { position:absolute; z-index:4; left:16px; top:94px; display:flex; flex-direction:column; gap:7px; padding:7px; border:1px solid rgba(255,255,255,.09); border-radius:14px; background:rgba(8,12,24,.72); backdrop-filter:blur(18px); }
.rail .active { background:#7389d8; }
.zoom { position:absolute; z-index:4; right:16px; bottom:16px; display:flex; flex-direction:column; gap:7px; }
.sky-hud { position:absolute; z-index:3; left:86px; bottom:20px; display:flex; align-items:center; gap:12px; padding:10px 14px; border:1px solid rgba(220,232,245,.13); border-radius:12px; background:rgba(7,14,24,.55); backdrop-filter:blur(12px); color:#e7edf5; }
.live-dot { width:7px; height:7px; flex:none; border-radius:50%; background:#bdcb9a; box-shadow:0 0 12px rgba(189,203,154,.75); }
.sky-hud div:nth-child(2) { display:flex; flex-direction:column; gap:3px; }
.sky-hud small { color:#aab8c5; font-size:9px; letter-spacing:.14em; }
.sky-hud strong { font-size:12px; font-weight:500; }
.sky-hud strong span { color:#8494a2; }
.horizon-markers { display:flex; align-items:center; gap:7px; margin-left:12px; color:#98a6b0; font-size:9px; letter-spacing:.08em; }
.horizon-markers i { width:12px; height:1px; background:rgba(220,232,245,.3); }
.details { position:absolute; z-index:6; right:16px; top:90px; bottom:16px; width:min(390px,calc(100% - 32px)); overflow:hidden; border:1px solid rgba(255,255,255,.11); border-radius:16px; background:rgba(8,12,24,.94); backdrop-filter:blur(20px); box-shadow:0 20px 60px rgba(0,0,0,.45); }
.details img { width:100%; height:58%; object-fit:cover; }
.copy { padding:18px 20px; }
.copy h2 { margin:8px 0; }
.copy p { color:#bbc2d8; line-height:1.5; }
.category { color:#aebfff; font-size:12px; text-transform:uppercase; letter-spacing:.12em; }
.close { position:absolute; z-index:2; right:10px; top:10px; background:rgba(5,8,18,.75); }
.photo-heading { display:flex; align-items:center; justify-content:space-between; min-height:40px; }
.favorite-photo { width:40px; height:40px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.1); border-radius:50%; background:rgba(255,255,255,.07); color:#b8c6dc; cursor:pointer; }
.favorite-photo.on { color:#ffd76a; background:rgba(255,215,106,.12); border-color:rgba(255,215,106,.35); }
.photo-meta { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin:14px 0 0; }
.photo-meta div { padding:9px 10px; border:1px solid rgba(255,255,255,.07); border-radius:8px; background:rgba(255,255,255,.025); }
.photo-meta dt { color:#8f9ab5; font-size:10px; text-transform:uppercase; letter-spacing:.08em; }
.photo-meta dd { margin:4px 0 0; font-size:12px; }
.favorites { position:absolute; z-index:6; right:16px; top:90px; bottom:16px; width:min(390px,calc(100% - 32px)); overflow:auto; border:1px solid rgba(255,255,255,.11); border-radius:16px; background:rgba(8,12,24,.94); backdrop-filter:blur(20px); box-shadow:0 20px 60px rgba(0,0,0,.45); padding:16px; }
.favorites-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
.favorites-header small { color:#8f9ab5; font-size:9px; letter-spacing:.16em; }
.favorites-header h2 { margin:3px 0 0; }
.close-inline { width:36px; height:36px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.08); border-radius:9px; background:rgba(255,255,255,.06); color:white; cursor:pointer; }
.empty { color:#bbc2d8; border:1px dashed rgba(255,255,255,.12); border-radius:10px; padding:16px; line-height:1.5; }
.favorite-item { width:100%; display:grid; grid-template-columns:68px 1fr 24px; align-items:center; gap:11px; border:0; border-bottom:1px solid rgba(255,255,255,.07); padding:9px 4px; background:none; color:white; text-align:left; cursor:pointer; }
.favorite-item img { width:68px; height:52px; object-fit:cover; border-radius:8px; }
.favorite-item span { display:flex; flex-direction:column; min-width:0; }
.favorite-item small { color:#9da7c5; margin-top:4px; }
@media(max-width:700px) {
  .topbar { left:8px; right:8px; top:8px; }
  .search-box { width:calc(100% - 230px); }
  .brand { font-size:0; }
  .brand span { font-size:19px; }
  .rail { left:8px; top:78px; }
  .sky-hud { left:8px; bottom:12px; gap:8px; padding:9px 10px; }
  .horizon-markers { gap:5px; margin-left:2px; }
  .horizon-markers i { width:7px; }
  .details { right:8px; top:78px; bottom:8px; width:calc(100% - 16px); }
}
</style>
