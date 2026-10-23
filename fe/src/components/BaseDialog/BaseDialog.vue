<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { BaseButton } from '@/components/BaseButton';

withDefaults(defineProps<{ title: string; subtitle?: string; wide?: boolean }>(), { subtitle: undefined });
const emit = defineEmits<{ close: [] }>();

const dialog = ref<HTMLDialogElement>();
const titleId = useId();
let opener: HTMLElement | null = null;

onMounted(() => {
  opener = document.activeElement as HTMLElement | null;
  dialog.value?.showModal();
});

onBeforeUnmount(() => {
  dialog.value?.close();
  opener?.focus();
});
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-dialog border border-line bg-surface p-0 text-fg shadow-lift backdrop:bg-black/70 backdrop:backdrop-blur-[3px]"
    :class="wide ? 'max-w-3xl' : 'max-w-lg'"
    @cancel.prevent="emit('close')"
    @click.self="emit('close')"
  >
    <header class="flex items-center gap-3 border-b border-line px-5 py-4">
      <div class="min-w-0 grow">
        <h2 :id="titleId" class="text-[17px] leading-snug font-extrabold break-words">{{ title }}</h2>
        <p v-if="subtitle" class="text-xs text-muted">{{ subtitle }}</p>
      </div>
      <BaseButton variant="flat" icon="close" label="Close" icon-only @click="emit('close')" />
    </header>
    <slot />
  </dialog>
</template>
