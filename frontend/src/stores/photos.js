import { defineStore } from 'pinia';
import { ref } from 'vue';
export const usePhotosStore = defineStore('photos', () => {
    const photos = ref([]);
    const loading = ref(false);
    const selected = ref(null);
    async function loadVisible(params = {}) {
        loading.value = true;
        const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
        const response = await fetch(`/api/photos?${query}`);
        photos.value = (await response.json()).items;
        loading.value = false;
    }
    async function search(query) {
        const response = await fetch(`/api/photos/search?q=${encodeURIComponent(query)}`);
        return (await response.json()).items;
    }
    return { photos, loading, selected, loadVisible, search };
});
