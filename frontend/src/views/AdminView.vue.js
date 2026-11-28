import { onMounted, ref } from 'vue';
const photos = ref([]);
const categories = ref([]);
const files = ref([]);
const errorMessage = ref('');
const form = ref({ title: '', description: '', categoryId: '', x: '', y: '', z: '' });
async function load() {
    photos.value = (await (await fetch('/api/photos?limit=500')).json()).items;
    categories.value = await (await fetch('/api/categories')).json();
}
onMounted(load);
async function save() {
    errorMessage.value = '';
    if (!files.value.length) {
        errorMessage.value = 'Selecione uma ou mais imagens.';
        return;
    }
    const data = new FormData();
    data.append('title', form.value.title);
    data.append('description', form.value.description);
    data.append('categoryId', form.value.categoryId);
    data.append('x', form.value.x);
    data.append('y', form.value.y);
    data.append('z', form.value.z);
    files.value.forEach(file => data.append('files', file));
    const response = await fetch('/api/photos/upload', { method: 'POST', body: data });
    if (!response.ok) {
        errorMessage.value = (await response.json()).error || 'Não foi possível enviar as imagens.';
        return;
    }
    await load();
    form.value = { title: '', description: '', categoryId: '', x: '', y: '', z: '' };
    files.value = [];
}
async function remove(id) {
    const response = await fetch(`/api/photos/${id}`, { method: 'DELETE' });
    if (!response.ok) {
        errorMessage.value = (await response.json()).error || 'Não foi possível excluir a fotografia.';
        return;
    }
    await load();
}
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['list']} */ ;
/** @type {__VLS_StyleScopedClasses['list']} */ ;
/** @type {__VLS_StyleScopedClasses['list']} */ ;
/** @type {__VLS_StyleScopedClasses['list']} */ ;
/** @type {__VLS_StyleScopedClasses['grid']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
    ...{ class: "admin" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.header, __VLS_intrinsicElements.header)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({});
const __VLS_0 = {}.RouterLink;
/** @type {[typeof __VLS_components.RouterLink, typeof __VLS_components.routerLink, typeof __VLS_components.RouterLink, typeof __VLS_components.routerLink, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    to: "/",
}));
const __VLS_2 = __VLS_1({
    to: "/",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
var __VLS_3;
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "grid" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.form, __VLS_intrinsicElements.form)({
    ...{ onSubmit: (__VLS_ctx.save) },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
const __VLS_4 = {}.VTextField;
/** @type {[typeof __VLS_components.VTextField, typeof __VLS_components.vTextField, ]} */ ;
// @ts-ignore
const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
    modelValue: (__VLS_ctx.form.title),
    label: "Título",
    required: true,
}));
const __VLS_6 = __VLS_5({
    modelValue: (__VLS_ctx.form.title),
    label: "Título",
    required: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_5));
const __VLS_8 = {}.VTextarea;
/** @type {[typeof __VLS_components.VTextarea, typeof __VLS_components.vTextarea, ]} */ ;
// @ts-ignore
const __VLS_9 = __VLS_asFunctionalComponent(__VLS_8, new __VLS_8({
    modelValue: (__VLS_ctx.form.description),
    label: "Descrição",
    rows: "3",
}));
const __VLS_10 = __VLS_9({
    modelValue: (__VLS_ctx.form.description),
    label: "Descrição",
    rows: "3",
}, ...__VLS_functionalComponentArgsRest(__VLS_9));
const __VLS_12 = {}.VSelect;
/** @type {[typeof __VLS_components.VSelect, typeof __VLS_components.vSelect, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    modelValue: (__VLS_ctx.form.categoryId),
    items: (__VLS_ctx.categories),
    itemTitle: "name",
    itemValue: "id",
    label: "Categoria",
}));
const __VLS_14 = __VLS_13({
    modelValue: (__VLS_ctx.form.categoryId),
    items: (__VLS_ctx.categories),
    itemTitle: "name",
    itemValue: "id",
    label: "Categoria",
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "coords" },
});
const __VLS_16 = {}.VTextField;
/** @type {[typeof __VLS_components.VTextField, typeof __VLS_components.vTextField, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
    modelValue: (__VLS_ctx.form.x),
    label: "X (opcional)",
    type: "number",
}));
const __VLS_18 = __VLS_17({
    modelValue: (__VLS_ctx.form.x),
    label: "X (opcional)",
    type: "number",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
const __VLS_20 = {}.VTextField;
/** @type {[typeof __VLS_components.VTextField, typeof __VLS_components.vTextField, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
    modelValue: (__VLS_ctx.form.y),
    label: "Y (opcional)",
    type: "number",
}));
const __VLS_22 = __VLS_21({
    modelValue: (__VLS_ctx.form.y),
    label: "Y (opcional)",
    type: "number",
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
const __VLS_24 = {}.VTextField;
/** @type {[typeof __VLS_components.VTextField, typeof __VLS_components.vTextField, ]} */ ;
// @ts-ignore
const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
    modelValue: (__VLS_ctx.form.z),
    label: "Z (opcional)",
    type: "number",
}));
const __VLS_26 = __VLS_25({
    modelValue: (__VLS_ctx.form.z),
    label: "Z (opcional)",
    type: "number",
}, ...__VLS_functionalComponentArgsRest(__VLS_25));
const __VLS_28 = {}.VFileInput;
/** @type {[typeof __VLS_components.VFileInput, typeof __VLS_components.vFileInput, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
    modelValue: (__VLS_ctx.files),
    label: "Fotografias",
    accept: "image/jpeg,image/png,image/webp",
    multiple: true,
    showSize: true,
}));
const __VLS_30 = __VLS_29({
    modelValue: (__VLS_ctx.files),
    label: "Fotografias",
    accept: "image/jpeg,image/png,image/webp",
    multiple: true,
    showSize: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
if (__VLS_ctx.errorMessage) {
    const __VLS_32 = {}.VAlert;
    /** @type {[typeof __VLS_components.VAlert, typeof __VLS_components.vAlert, typeof __VLS_components.VAlert, typeof __VLS_components.vAlert, ]} */ ;
    // @ts-ignore
    const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
        type: "error",
        ...{ class: "mb-4" },
    }));
    const __VLS_34 = __VLS_33({
        type: "error",
        ...{ class: "mb-4" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_33));
    __VLS_35.slots.default;
    (__VLS_ctx.errorMessage);
    var __VLS_35;
}
const __VLS_36 = {}.VBtn;
/** @type {[typeof __VLS_components.VBtn, typeof __VLS_components.vBtn, typeof __VLS_components.VBtn, typeof __VLS_components.vBtn, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    type: "submit",
    color: "indigo",
    block: true,
}));
const __VLS_38 = __VLS_37({
    type: "submit",
    color: "indigo",
    block: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
__VLS_39.slots.default;
var __VLS_39;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "list" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
(__VLS_ctx.photos.length);
for (const [photo] of __VLS_getVForSourceType((__VLS_ctx.photos))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.article, __VLS_intrinsicElements.article)({
        key: (photo.id),
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.img)({
        src: (photo.thumbnailUrl),
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
    __VLS_asFunctionalElement(__VLS_intrinsicElements.b, __VLS_intrinsicElements.b)({});
    (photo.title);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.small, __VLS_intrinsicElements.small)({});
    (photo.category?.name || 'Sem categoria');
    const __VLS_40 = {}.VBtn;
    /** @type {[typeof __VLS_components.VBtn, typeof __VLS_components.vBtn, ]} */ ;
    // @ts-ignore
    const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
        ...{ 'onClick': {} },
        icon: "mdi-delete",
        size: "small",
        variant: "text",
    }));
    const __VLS_42 = __VLS_41({
        ...{ 'onClick': {} },
        icon: "mdi-delete",
        size: "small",
        variant: "text",
    }, ...__VLS_functionalComponentArgsRest(__VLS_41));
    let __VLS_44;
    let __VLS_45;
    let __VLS_46;
    const __VLS_47 = {
        onClick: (...[$event]) => {
            __VLS_ctx.remove(photo.id);
        }
    };
    var __VLS_43;
}
/** @type {__VLS_StyleScopedClasses['admin']} */ ;
/** @type {__VLS_StyleScopedClasses['grid']} */ ;
/** @type {__VLS_StyleScopedClasses['coords']} */ ;
/** @type {__VLS_StyleScopedClasses['mb-4']} */ ;
/** @type {__VLS_StyleScopedClasses['list']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            photos: photos,
            categories: categories,
            files: files,
            errorMessage: errorMessage,
            form: form,
            save: save,
            remove: remove,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
