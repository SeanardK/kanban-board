<script setup lang="ts">
import { BaseButton } from '@/components/BaseButton';
import { SelectField } from '@/components/SelectField';
import { UserAvatar } from '@/components/UserAvatar';
import { roleOptions, type MemberEntry } from '../../types';

defineProps<{ member: MemberEntry; self?: boolean; manages?: boolean; pending?: boolean }>();
defineEmits<{ role: [value: string]; remove: [] }>();
</script>

<template>
  <li class="flex flex-wrap items-center gap-3 border-b border-line py-3">
    <UserAvatar :user-id="member.userId" :name="member.name" />
    <div class="min-w-0 flex-1 basis-40">
      <p class="font-bold break-words">{{ member.name }}</p>
      <p class="text-xs break-all text-muted">{{ member.email }}</p>
    </div>
    <SelectField
      v-if="manages && member.role !== 'owner'"
      :label="`Role of ${member.name}`"
      hide-label
      :value="member.role"
      :options="roleOptions"
      :disabled="pending"
      @choose="$emit('role', $event)"
    />
    <span v-else class="rounded-md border border-line px-2 py-0.5 text-xs font-bold text-muted">
      {{ member.role }}
    </span>
    <template v-if="member.role !== 'owner'">
      <BaseButton v-if="self" variant="danger" icon="logout" label="Leave board" @click="$emit('remove')" />
      <BaseButton
        v-else-if="manages"
        variant="flat"
        icon="trash"
        icon-only
        :label="`Remove ${member.name}`"
        @click="$emit('remove')"
      />
    </template>
  </li>
</template>
