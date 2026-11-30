import { ref } from 'vue'

const storageKey = 'phoverse-favorites'

function readFavoriteIds(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const favoriteIds = ref(new Set(readFavoriteIds()))

  function toggleFavorite(id: string) {
    const next = new Set(favoriteIds.value)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    favoriteIds.value = next
    localStorage.setItem(storageKey, JSON.stringify([...next]))
  }

  return { favoriteIds, toggleFavorite }
}
