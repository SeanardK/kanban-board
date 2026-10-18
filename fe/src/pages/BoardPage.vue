<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { BoardView } from '@/features/boards';

const route = useRoute();
const boardId = computed(() => Number(route.params.id));
</script>

<template>
  <BoardView :board-id="boardId" />
</template>
