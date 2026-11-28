import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';
import { usePhotosStore } from '../stores/photos';
import { UniverseEngine } from '../engine/UniverseEngine';
const host = ref();
const store = usePhotosStore();
const router = useRouter();
const query = ref('');
const results = ref([]);
const favoritesOpen = ref(false);
const arActive = ref(false);
const arError = ref('');
const favoriteIds = ref(new Set(readFavorites()));
const favoritePhotos = computed(() => store.photos.filter(photo => favoriteIds.value.has(photo.id)));
let engine;
function readFavorites() {
    try {
        const value = JSON.parse(localStorage.getItem('phoverse-favorites') || '[]');
        return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
    }
    catch {
        return [];
    }
}
onMounted(async () => {
    await store.loadVisible({ cx: 0, cy: 0, width: 2400, height: 1800 });
    engine = new UniverseEngine(host.value, photo => { store.selected = photo; });
    engine.setPhotos(store.photos);
});
onBeforeUnmount(() => engine?.dispose());
async function runSearch() {
    results.value = query.value ? await store.search(query.value) : [];
}
async function toggleAR() {
    arError.value = '';
    if (!engine) {
        arError.value = 'O céu ainda está carregando. Tente novamente em instantes.';
        return;
    }
    if (arActive.value) {
        engine.stopAR();
        arActive.value = false;
        return;
    }
    try {
        await engine.startAR();
        arActive.value = true;
    }
    catch (error) {
        arError.value = error instanceof Error ? error.message : 'Não foi possível iniciar a realidade aumentada.';
    }
}
function locate(photo) {
    store.selected = photo;
    engine?.centerOn(photo);
    results.value = [];
    query.value = photo.title;
}
function toggleFavorites() {
    favoritesOpen.value = !favoritesOpen.value;
    if (favoritesOpen.value)
        store.selected = null;
}
function toggleFavorite(photo) {
    const next = new Set(favoriteIds.value);
    if (next.has(photo.id))
        next.delete(photo.id);
    else
        next.add(photo.id);
    favoriteIds.value = next;
    localStorage.setItem('phoverse-favorites', JSON.stringify([...next]));
}
function locateFavorite(photo) {
    favoritesOpen.value = false;
    locate(photo);
}
function formatDate(value) {
    if (!value)
        return null;
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(value));
}
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['brand']} */ ;
/** @type {__VLS_StyleScopedClasses['search-box']} */ ;
/** @type {__VLS_StyleScopedClasses['results']} */ ;
/** @type {__VLS_StyleScopedClasses['results']} */ ;
/** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['rail']} */ ;
/** @type {__VLS_StyleScopedClasses['rail']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
/** @type {__VLS_StyleScopedClasses['zoom']} */ ;
/** @type {__VLS_StyleScopedClasses['sky-hud']} */ ;
/** @type {__VLS_StyleScopedClasses['sky-hud']} */ ;
/** @type {__VLS_StyleScopedClasses['sky-hud']} */ ;
/** @type {__VLS_StyleScopedClasses['sky-hud']} */ ;
/** @type {__VLS_StyleScopedClasses['horizon-markers']} */ ;
/** @type {__VLS_StyleScopedClasses['details']} */ ;
/** @type {__VLS_StyleScopedClasses['copy']} */ ;
/** @type {__VLS_StyleScopedClasses['copy']} */ ;
/** @type {__VLS_StyleScopedClasses['close']} */ ;
/** @type {__VLS_StyleScopedClasses['favorite-photo']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-meta']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-meta']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-meta']} */ ;
/** @type {__VLS_StyleScopedClasses['favorites-header']} */ ;
/** @type {__VLS_StyleScopedClasses['favorites-header']} */ ;
/** @type {__VLS_StyleScopedClasses['favorite-item']} */ ;
/** @type {__VLS_StyleScopedClasses['favorite-item']} */ ;
/** @type {__VLS_StyleScopedClasses['favorite-item']} */ ;
/** @type {__VLS_StyleScopedClasses['topbar']} */ ;
/** @type {__VLS_StyleScopedClasses['search-box']} */ ;
/** @type {__VLS_StyleScopedClasses['brand']} */ ;
/** @type {__VLS_StyleScopedClasses['brand']} */ ;
/** @type {__VLS_StyleScopedClasses['rail']} */ ;
/** @type {__VLS_StyleScopedClasses['sky-hud']} */ ;
/** @type {__VLS_StyleScopedClasses['horizon-markers']} */ ;
/** @type {__VLS_StyleScopedClasses['horizon-markers']} */ ;
/** @type {__VLS_StyleScopedClasses['details']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
    ...{ class: "universe" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ref: "host",
    ...{ class: "canvas" },
});
/** @type {typeof __VLS_ctx.host} */ ;
__VLS_asFunctionalElement(__VLS_intrinsicElements.header, __VLS_intrinsicElements.header)({
    ...{ class: "topbar" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.engine?.reset();
        } },
    ...{ class: "brand" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "search-box" },
});
const __VLS_0 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    icon: "mdi-magnify",
    size: "20",
}));
const __VLS_2 = __VLS_1({
    icon: "mdi-magnify",
    size: "20",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_asFunctionalElement(__VLS_intrinsicElements.input)({
    ...{ onInput: (__VLS_ctx.runSearch) },
    ...{ onKeyup: (__VLS_ctx.runSearch) },
    placeholder: "Pesquisar fotografias...",
});
(__VLS_ctx.query);
if (__VLS_ctx.results.length) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "results" },
    });
    for (const [photo] of __VLS_getVForSourceType((__VLS_ctx.results))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.results.length))
                        return;
                    __VLS_ctx.locate(photo);
                } },
            key: (photo.id),
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.b, __VLS_intrinsicElements.b)({});
        (photo.title);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
        (photo.category?.name);
    }
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.toggleAR) },
    ...{ class: "icon-btn" },
    ...{ class: ({ active: __VLS_ctx.arActive }) },
    title: (__VLS_ctx.arActive ? 'Sair da realidade aumentada' : 'Ativar realidade aumentada'),
    'aria-label': (__VLS_ctx.arActive ? 'Sair da realidade aumentada' : 'Ativar realidade aumentada'),
});
const __VLS_4 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
    icon: (__VLS_ctx.arActive ? 'mdi-camera-off-outline' : 'mdi-camera-outline'),
}));
const __VLS_6 = __VLS_5({
    icon: (__VLS_ctx.arActive ? 'mdi-camera-off-outline' : 'mdi-camera-outline'),
}, ...__VLS_functionalComponentArgsRest(__VLS_5));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ class: "icon-btn" },
    title: "Configurações",
});
const __VLS_8 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_9 = __VLS_asFunctionalComponent(__VLS_8, new __VLS_8({
    icon: "mdi-cog",
}));
const __VLS_10 = __VLS_9({
    icon: "mdi-cog",
}, ...__VLS_functionalComponentArgsRest(__VLS_9));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.router.push('/admin');
        } },
    ...{ class: "icon-btn" },
    title: "Administração",
});
const __VLS_12 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    icon: "mdi-shield-crown",
}));
const __VLS_14 = __VLS_13({
    icon: "mdi-shield-crown",
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
if (__VLS_ctx.arError) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "ar-error" },
        role: "alert",
    });
    (__VLS_ctx.arError);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.nav, __VLS_intrinsicElements.nav)({
    ...{ class: "rail" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    title: "Explorar universo",
    ...{ class: "active" },
});
const __VLS_16 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
    icon: "mdi-orbit",
}));
const __VLS_18 = __VLS_17({
    icon: "mdi-orbit",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    title: "Recentes",
});
const __VLS_20 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
    icon: "mdi-clock-outline",
}));
const __VLS_22 = __VLS_21({
    icon: "mdi-clock-outline",
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    title: "Categorias",
});
const __VLS_24 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
    icon: "mdi-tag-outline",
}));
const __VLS_26 = __VLS_25({
    icon: "mdi-tag-outline",
}, ...__VLS_functionalComponentArgsRest(__VLS_25));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    title: "Coleções",
});
const __VLS_28 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
    icon: "mdi-image-multiple-outline",
}));
const __VLS_30 = __VLS_29({
    icon: "mdi-image-multiple-outline",
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.toggleFavorites) },
    title: "Favoritos",
    ...{ class: ({ active: __VLS_ctx.favoritesOpen }) },
});
const __VLS_32 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
    icon: (__VLS_ctx.favoritesOpen ? 'mdi-star' : 'mdi-star-outline'),
}));
const __VLS_34 = __VLS_33({
    icon: (__VLS_ctx.favoritesOpen ? 'mdi-star' : 'mdi-star-outline'),
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "zoom" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.engine?.zoomBy(.78);
        } },
    title: "Aumentar zoom",
});
const __VLS_36 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    icon: "mdi-plus",
}));
const __VLS_38 = __VLS_37({
    icon: "mdi-plus",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.engine?.zoomBy(1.28);
        } },
    title: "Diminuir zoom",
});
const __VLS_40 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
    icon: "mdi-minus",
}));
const __VLS_42 = __VLS_41({
    icon: "mdi-minus",
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.engine?.reset();
        } },
    title: "Centralizar",
});
const __VLS_44 = {}.VIcon;
/** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({
    icon: "mdi-crosshairs-gps",
}));
const __VLS_46 = __VLS_45({
    icon: "mdi-crosshairs-gps",
}, ...__VLS_functionalComponentArgsRest(__VLS_45));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "sky-hud" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
    ...{ class: "live-dot" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "horizon-markers" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.i, __VLS_intrinsicElements.i)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.i, __VLS_intrinsicElements.i)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
if (__VLS_ctx.store.selected) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.aside, __VLS_intrinsicElements.aside)({
        ...{ class: "details" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.store.selected))
                    return;
                __VLS_ctx.store.selected = null;
            } },
        ...{ class: "close" },
    });
    const __VLS_48 = {}.VIcon;
    /** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
    // @ts-ignore
    const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({
        icon: "mdi-close",
    }));
    const __VLS_50 = __VLS_49({
        icon: "mdi-close",
    }, ...__VLS_functionalComponentArgsRest(__VLS_49));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.img)({
        src: (__VLS_ctx.store.selected.originalUrl),
        alt: (__VLS_ctx.store.selected.title),
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "copy" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "photo-heading" },
    });
    if (__VLS_ctx.store.selected.category) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: "category" },
        });
        (__VLS_ctx.store.selected.category.name);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.store.selected))
                    return;
                __VLS_ctx.toggleFavorite(__VLS_ctx.store.selected);
            } },
        ...{ class: "favorite-photo" },
        ...{ class: ({ on: __VLS_ctx.favoriteIds.has(__VLS_ctx.store.selected.id) }) },
        title: (__VLS_ctx.favoriteIds.has(__VLS_ctx.store.selected.id) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'),
    });
    const __VLS_52 = {}.VIcon;
    /** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
    // @ts-ignore
    const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
        icon: (__VLS_ctx.favoriteIds.has(__VLS_ctx.store.selected.id) ? 'mdi-star' : 'mdi-star-outline'),
    }));
    const __VLS_54 = __VLS_53({
        icon: (__VLS_ctx.favoriteIds.has(__VLS_ctx.store.selected.id) ? 'mdi-star' : 'mdi-star-outline'),
    }, ...__VLS_functionalComponentArgsRest(__VLS_53));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
    (__VLS_ctx.store.selected.title);
    if (__VLS_ctx.store.selected.description) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
        (__VLS_ctx.store.selected.description);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dl, __VLS_intrinsicElements.dl)({
        ...{ class: "photo-meta" },
    });
    if (__VLS_ctx.store.selected.collection) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
        (__VLS_ctx.store.selected.collection.name);
    }
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
    (__VLS_ctx.store.selected.width);
    (__VLS_ctx.store.selected.height);
    if (__VLS_ctx.formatDate(__VLS_ctx.store.selected.createdAt)) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.dt, __VLS_intrinsicElements.dt)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.dd, __VLS_intrinsicElements.dd)({});
        (__VLS_ctx.formatDate(__VLS_ctx.store.selected.createdAt));
    }
}
if (__VLS_ctx.favoritesOpen) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.aside, __VLS_intrinsicElements.aside)({
        ...{ class: "favorites" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "favorites-header" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
        ...{ onClick: (...[$event]) => {
                if (!(__VLS_ctx.favoritesOpen))
                    return;
                __VLS_ctx.favoritesOpen = false;
            } },
        ...{ class: "close-inline" },
        title: "Fechar favoritos",
    });
    const __VLS_56 = {}.VIcon;
    /** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
    // @ts-ignore
    const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
        icon: "mdi-close",
    }));
    const __VLS_58 = __VLS_57({
        icon: "mdi-close",
    }, ...__VLS_functionalComponentArgsRest(__VLS_57));
    if (!__VLS_ctx.favoritePhotos.length) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            ...{ class: "empty" },
        });
    }
    for (const [photo] of __VLS_getVForSourceType((__VLS_ctx.favoritePhotos))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
            ...{ onClick: (...[$event]) => {
                    if (!(__VLS_ctx.favoritesOpen))
                        return;
                    __VLS_ctx.locateFavorite(photo);
                } },
            key: (photo.id),
            ...{ class: "favorite-item" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.img)({
            src: (photo.thumbnailUrl),
            alt: (photo.title),
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
        __VLS_asFunctionalElement(__VLS_intrinsicElements.b, __VLS_intrinsicElements.b)({});
        (photo.title);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
        (photo.category?.name || 'Sem categoria');
        const __VLS_60 = {}.VIcon;
        /** @type {[typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, typeof __VLS_components.VIcon, typeof __VLS_components.vIcon, ]} */ ;
        // @ts-ignore
        const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({
            icon: "mdi-chevron-right",
        }));
        const __VLS_62 = __VLS_61({
            icon: "mdi-chevron-right",
        }, ...__VLS_functionalComponentArgsRest(__VLS_61));
    }
}
/** @type {__VLS_StyleScopedClasses['universe']} */ ;
/** @type {__VLS_StyleScopedClasses['canvas']} */ ;
/** @type {__VLS_StyleScopedClasses['topbar']} */ ;
/** @type {__VLS_StyleScopedClasses['brand']} */ ;
/** @type {__VLS_StyleScopedClasses['search-box']} */ ;
/** @type {__VLS_StyleScopedClasses['results']} */ ;
/** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
/** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['ar-error']} */ ;
/** @type {__VLS_StyleScopedClasses['rail']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
/** @type {__VLS_StyleScopedClasses['zoom']} */ ;
/** @type {__VLS_StyleScopedClasses['sky-hud']} */ ;
/** @type {__VLS_StyleScopedClasses['live-dot']} */ ;
/** @type {__VLS_StyleScopedClasses['horizon-markers']} */ ;
/** @type {__VLS_StyleScopedClasses['details']} */ ;
/** @type {__VLS_StyleScopedClasses['close']} */ ;
/** @type {__VLS_StyleScopedClasses['copy']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['category']} */ ;
/** @type {__VLS_StyleScopedClasses['favorite-photo']} */ ;
/** @type {__VLS_StyleScopedClasses['on']} */ ;
/** @type {__VLS_StyleScopedClasses['photo-meta']} */ ;
/** @type {__VLS_StyleScopedClasses['favorites']} */ ;
/** @type {__VLS_StyleScopedClasses['favorites-header']} */ ;
/** @type {__VLS_StyleScopedClasses['close-inline']} */ ;
/** @type {__VLS_StyleScopedClasses['empty']} */ ;
/** @type {__VLS_StyleScopedClasses['favorite-item']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            host: host,
            store: store,
            router: router,
            query: query,
            results: results,
            favoritesOpen: favoritesOpen,
            arActive: arActive,
            arError: arError,
            favoriteIds: favoriteIds,
            favoritePhotos: favoritePhotos,
            engine: engine,
            runSearch: runSearch,
            toggleAR: toggleAR,
            locate: locate,
            toggleFavorites: toggleFavorites,
            toggleFavorite: toggleFavorite,
            locateFavorite: locateFavorite,
            formatDate: formatDate,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
