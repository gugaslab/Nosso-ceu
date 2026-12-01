import { onBeforeUnmount, onMounted, shallowRef, watch, type Ref } from 'vue'
import { UniverseEngine } from '../engine/UniverseEngine'
import type { Photo } from '../../photos/types/photo.types'

export function useUniverseEngine(
  host: Ref<HTMLElement | null>,
  photos: () => Photo[],
  onSelect: (photo: Photo) => void
) {
  const engine = shallowRef<UniverseEngine | null>(null)

  onMounted(() => {
    if (!host.value) return
    engine.value = new UniverseEngine(host.value, onSelect)
    engine.value.setPhotos(photos())
  })

  watch(photos, value => engine.value?.setPhotos(value))

  onBeforeUnmount(() => {
    engine.value?.dispose()
    engine.value = null
  })

  function zoomBy(factor: number) {
    engine.value?.zoomBy(factor)
  }

  function reset() {
    engine.value?.reset()
  }

  function centerOn(photo: Photo) {
    engine.value?.centerOn(photo)
  }

  async function toggleAR() {
    if (!engine.value) {
      throw new Error('O céu ainda está carregando. Tente novamente em instantes.')
    }
    return engine.value.startAR()
  }

  function stopAR() {
    engine.value?.stopAR()
  }

  return { zoomBy, reset, centerOn, toggleAR, stopAR }
}
