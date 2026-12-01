<script setup lang="ts">
defineProps<{ errorMessage: string }>()
</script>
<template>
  <div v-if="errorMessage" class="ar-error" role="alert">{{ errorMessage }}</div>
  <div class="sky-hud">
    <span class="live-dot"></span>
    <div><small>OBSERVANDO</small><strong>Terra <span>·</span> Céu noturno</strong></div>
    <div class="horizon-markers"><span>SE</span><i></i><span>S</span><i></i><span>SO</span></div>
  </div>
</template>
