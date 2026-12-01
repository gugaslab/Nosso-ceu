<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFavorites } from '../../photos/composables/useFavorites'
import { usePhotoSearch } from '../../photos/composables/usePhotoSearch'
import PhotoDetails from '../../photos/components/PhotoDetails.vue'
import PhotoFavorites from '../../photos/components/PhotoFavorites.vue'
import { usePhotosStore } from '../../photos/stores/photos.store'
import type { Photo } from '../../photos/types/photo.types'
import PhotoSearch from '../components/PhotoSearch.vue'
import UniverseCanvas from '../components/UniverseCanvas.vue'
import UniverseControls from '../components/UniverseControls.vue'
import UniverseHud from '../components/UniverseHud.vue'

const store = usePhotosStore()
const router = useRouter()
const search = usePhotoSearch()
const { favoriteIds, toggleFavorite } = useFavorites()
const universeCanvas = ref<InstanceType<typeof UniverseCanvas> | null>(null)
const favoritesOpen = ref(false)
const arActive = ref(false)
const arError = ref('')
const loadError = ref('')
const favoritePhotos = computed(() => store.photos.filter(photo => favoriteIds.value.has(photo.id)))
const errorMessage = computed(() => arError.value || loadError.value || search.error.value)

onMounted(async () => {
  try {
    await store.loadVisible({ cx: 0, cy: 0, width: 2400, height: 1800 })
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Não foi possível carregar as fotografias.'
  }
})

async function toggleAR() {
  arError.value = ''
  if (arActive.value) {
    universeCanvas.value?.stopAR()
    arActive.value = false
    return
  }
  if (!universeCanvas.value) {
    arError.value = 'O céu ainda está carregando. Tente novamente em instantes.'
    return
  }
  try {
    await universeCanvas.value.toggleAR()
    arActive.value = true
  } catch (error) {
    arError.value = error instanceof Error ? error.message : 'Não foi possível iniciar a realidade aumentada.'
  }
}

function locate(photo: Photo) {
  search.select(photo)
  store.selected = photo
  universeCanvas.value?.centerOn(photo)
}

function toggleFavorites() {
  favoritesOpen.value = !favoritesOpen.value
  if (favoritesOpen.value) store.selected = null
}

function locateFavorite(photo: Photo) {
  favoritesOpen.value = false
  locate(photo)
}
</script>

<template>
  <main class="universe">
    <UniverseCanvas
      ref="universeCanvas"
      @select="store.selected = $event"
    />

    <UniverseControls
      :ar-active="arActive"
      :favorites-open="favoritesOpen"
      @reset="universeCanvas?.reset()"
      @zoom="universeCanvas?.zoomBy($event)"
      @toggle-ar="toggleAR"
      @toggle-favorites="toggleFavorites"
      @admin="router.push('/admin')"
    >
      <PhotoSearch
        v-model="search.query.value"
        :results="search.results.value"
        @search="search.search"
        @select="locate"
      />
    </UniverseControls>

    <UniverseHud :error-message="errorMessage" />

    <PhotoDetails
      v-if="store.selected"
      :photo="store.selected"
      :is-favorite="favoriteIds.has(store.selected.id)"
      @close="store.selected = null"
      @toggle-favorite="toggleFavorite"
    />

    <PhotoFavorites
      v-if="favoritesOpen"
      :photos="favoritePhotos"
      @close="favoritesOpen = false"
      @select="locateFavorite"
    />
  </main>
</template>

<style scoped>
.universe { position: relative; width: 100%; height: 100%; color: white; }
.universe :deep(.canvas) { position:absolute; inset:0; }
.universe :deep(.topbar) { position:absolute; z-index:5; left:16px; right:16px; top:16px; height:58px; display:flex; align-items:center; gap:10px; padding:8px 10px; border:1px solid rgba(255,255,255,.09); border-radius:14px; background:rgba(8,12,24,.78); backdrop-filter:blur(18px); }
.universe :deep(.brand) { border:0; background:none; color:white; font-size:17px; font-weight:700; margin-right:auto; cursor:pointer; }
.universe :deep(.brand span) { color:#91aaff; margin-right:7px; }
.universe :deep(.search-box) { position:relative; width:min(420px,38vw); height:40px; display:flex; align-items:center; gap:8px; padding:0 12px; border-radius:9px; background:rgba(255,255,255,.07); }
.universe :deep(.search-box input) { flex:1; border:0; outline:0; background:none; color:white; font-size:14px; }
.universe :deep(.results) { position:absolute; top:46px; left:0; right:0; max-height:300px; overflow:auto; border-radius:10px; background:#111526; box-shadow:0 16px 40px rgba(0,0,0,.5); }
.universe :deep(.results button) { width:100%; display:flex; flex-direction:column; align-items:flex-start; border:0; border-bottom:1px solid rgba(255,255,255,.06); padding:10px 12px; background:none; color:white; cursor:pointer; }
.universe :deep(.results small) { color:#9da7c5; margin-top:3px; }
.universe :deep(.icon-btn), .universe :deep(.rail button), .universe :deep(.zoom button), .universe :deep(.close) { width:40px; height:40px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.08); border-radius:9px; background:rgba(255,255,255,.06); color:white; cursor:pointer; }
.universe :deep(.icon-btn.active) { color:#b8c6ff; border-color:rgba(145,170,255,.4); background:rgba(115,137,216,.25); }
.universe :deep(.ar-error) { position:absolute; z-index:7; top:86px; left:50%; transform:translateX(-50%); max-width:calc(100% - 32px); padding:10px 14px; border:1px solid rgba(255,180,180,.28); border-radius:10px; background:rgba(35,12,20,.92); color:#ffd7dd; font-size:13px; box-shadow:0 12px 30px rgba(0,0,0,.35); }
.universe :deep(.rail) { position:absolute; z-index:4; left:16px; top:94px; display:flex; flex-direction:column; gap:7px; padding:7px; border:1px solid rgba(255,255,255,.09); border-radius:14px; background:rgba(8,12,24,.72); backdrop-filter:blur(18px); }
.universe :deep(.rail .active) { background:#7389d8; }
.universe :deep(.zoom) { position:absolute; z-index:4; right:16px; bottom:16px; display:flex; flex-direction:column; gap:7px; }
.universe :deep(.sky-hud) { position:absolute; z-index:3; left:86px; bottom:20px; display:flex; align-items:center; gap:12px; padding:10px 14px; border:1px solid rgba(220,232,245,.13); border-radius:12px; background:rgba(7,14,24,.55); backdrop-filter:blur(12px); color:#e7edf5; }
.universe :deep(.live-dot) { width:7px; height:7px; flex:none; border-radius:50%; background:#bdcb9a; box-shadow:0 0 12px rgba(189,203,154,.75); }
.universe :deep(.sky-hud div:nth-child(2)) { display:flex; flex-direction:column; gap:3px; }
.universe :deep(.sky-hud small) { color:#aab8c5; font-size:9px; letter-spacing:.14em; }
.universe :deep(.sky-hud strong) { font-size:12px; font-weight:500; }
.universe :deep(.sky-hud strong span) { color:#8494a2; }
.universe :deep(.horizon-markers) { display:flex; align-items:center; gap:7px; margin-left:12px; color:#98a6b0; font-size:9px; letter-spacing:.08em; }
.universe :deep(.horizon-markers i) { width:12px; height:1px; background:rgba(220,232,245,.3); }
.universe :deep(.details) { position:absolute; z-index:6; right:16px; top:90px; bottom:16px; width:min(390px,calc(100% - 32px)); overflow:hidden; border:1px solid rgba(255,255,255,.11); border-radius:16px; background:rgba(8,12,24,.94); backdrop-filter:blur(20px); box-shadow:0 20px 60px rgba(0,0,0,.45); }
.universe :deep(.details img) { width:100%; height:58%; object-fit:cover; }
.universe :deep(.copy) { padding:18px 20px; }
.universe :deep(.copy h2) { margin:8px 0; }
.universe :deep(.copy p) { color:#bbc2d8; line-height:1.5; }
.universe :deep(.category) { color:#aebfff; font-size:12px; text-transform:uppercase; letter-spacing:.12em; }
.universe :deep(.close) { position:absolute; z-index:2; right:10px; top:10px; background:rgba(5,8,18,.75); }
.universe :deep(.photo-heading) { display:flex; align-items:center; justify-content:space-between; min-height:40px; }
.universe :deep(.favorite-photo) { width:40px; height:40px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.1); border-radius:50%; background:rgba(255,255,255,.07); color:#b8c6dc; cursor:pointer; }
.universe :deep(.favorite-photo.on) { color:#ffd76a; background:rgba(255,215,106,.12); border-color:rgba(255,215,106,.35); }
.universe :deep(.photo-meta) { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin:14px 0 0; }
.universe :deep(.photo-meta div) { padding:9px 10px; border:1px solid rgba(255,255,255,.07); border-radius:8px; background:rgba(255,255,255,.025); }
.universe :deep(.photo-meta dt) { color:#8f9ab5; font-size:10px; text-transform:uppercase; letter-spacing:.08em; }
.universe :deep(.photo-meta dd) { margin:4px 0 0; font-size:12px; }
.universe :deep(.favorites) { position:absolute; z-index:6; right:16px; top:90px; bottom:16px; width:min(390px,calc(100% - 32px)); overflow:auto; border:1px solid rgba(255,255,255,.11); border-radius:16px; background:rgba(8,12,24,.94); backdrop-filter:blur(20px); box-shadow:0 20px 60px rgba(0,0,0,.45); padding:16px; }
.universe :deep(.favorites-header) { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
.universe :deep(.favorites-header small) { color:#8f9ab5; font-size:9px; letter-spacing:.16em; }
.universe :deep(.favorites-header h2) { margin:3px 0 0; }
.universe :deep(.close-inline) { width:36px; height:36px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.08); border-radius:9px; background:rgba(255,255,255,.06); color:white; cursor:pointer; }
.universe :deep(.empty) { color:#bbc2d8; border:1px dashed rgba(255,255,255,.12); border-radius:10px; padding:16px; line-height:1.5; }
.universe :deep(.favorite-item) { width:100%; display:grid; grid-template-columns:68px 1fr 24px; align-items:center; gap:11px; border:0; border-bottom:1px solid rgba(255,255,255,.07); padding:9px 4px; background:none; color:white; text-align:left; cursor:pointer; }
.universe :deep(.favorite-item img) { width:68px; height:52px; object-fit:cover; border-radius:8px; }
.universe :deep(.favorite-item span) { display:flex; flex-direction:column; min-width:0; }
.universe :deep(.favorite-item small) { color:#9da7c5; margin-top:4px; }
@media(max-width:700px) {
  .universe :deep(.topbar) { left:8px; right:8px; top:8px; }
  .universe :deep(.search-box) { width:calc(100% - 230px); }
  .universe :deep(.brand) { font-size:0; }
  .universe :deep(.brand span) { font-size:19px; }
  .universe :deep(.rail) { left:8px; top:78px; }
  .universe :deep(.sky-hud) { left:8px; bottom:12px; gap:8px; padding:9px 10px; }
  .universe :deep(.horizon-markers) { gap:5px; margin-left:2px; }
  .universe :deep(.horizon-markers i) { width:7px; }
  .universe :deep(.details) { right:8px; top:78px; bottom:8px; width:calc(100% - 16px); }
}
</style>
