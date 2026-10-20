<script setup lang="ts">
import { BaseButton } from '@/components/BaseButton';
import { BaseDialog } from '@/components/BaseDialog';

defineProps<{ title: string; message: string; action: string; pending?: boolean }>();
defineEmits<{ confirm: []; close: [] }>();
</script>

<template>
  <BaseDialog :title="title" @close="$emit('close')">
    <div class="grid gap-4 p-5">
      <p class="text-muted">{{ message }}</p>
      <div class="flex justify-end gap-2">
        <BaseButton label="Keep it" @click="$emit('close')" />
        <BaseButton variant="danger" icon="trash" :label="action" :disabled="pending" @click="$emit('confirm')" />
      </div>
    </div>
  </BaseDialog>
</template>
