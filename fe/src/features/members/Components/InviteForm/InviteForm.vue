<script setup lang="ts">
import { ref } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { SelectField } from '@/components/SelectField';
import { TextField } from '@/components/TextField';
import { useSubmit } from '@/composables/useSubmit';
import { roleOptions } from '../../types';

const props = defineProps<{ invite: (input: { email: string; role: string }) => Promise<unknown> }>();

const email = ref('');
const role = ref('member');
const sent = ref('');
const { pending, fields, failure, submit } = useSubmit();

async function send() {
  const address = email.value.trim();
  sent.value = '';
  if (await submit(() => props.invite({ email: address, role: role.value }))) {
    sent.value = `Invitation sent to ${address}.`;
    email.value = '';
  }
}
</script>

<template>
  <form class="grid gap-2 pt-4" novalidate @submit.prevent="send">
    <h3 class="text-[11px] font-extrabold tracking-wider text-muted uppercase">Invite by email</h3>
    <div class="flex flex-wrap items-start gap-2">
      <TextField
        v-model="email"
        class="flex-1 basis-48"
        label="Email address"
        hide-label
        type="email"
        placeholder="name@example.com"
        :error="fields.email"
      />
      <SelectField label="Role" hide-label :value="role" :options="roleOptions" @choose="role = $event" />
      <BaseButton
        type="submit"
        variant="primary"
        icon="mail"
        label="Invite"
        class="min-h-10"
        :disabled="pending || !email.trim()"
      />
    </div>
    <p v-if="fields.role" role="alert" class="text-xs text-bad">{{ fields.role }}</p>
    <p v-if="failure" role="alert" class="text-sm text-bad">{{ failure }}</p>
    <p role="status" class="text-sm text-muted">{{ sent }}</p>
  </form>
</template>
