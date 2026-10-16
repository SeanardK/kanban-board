<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { BrandMark } from '@/components/BrandMark';
</script>

<template>
  <main class="grid min-h-screen place-content-center justify-items-center gap-3 p-6 text-center">
    <BrandMark />
    <h1 class="text-xl font-extrabold">Page not found</h1>
    <RouterLink to="/" class="text-brand underline">Back to your boards</RouterLink>
  </main>
</template>
