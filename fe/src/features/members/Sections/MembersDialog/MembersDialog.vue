<script setup lang="ts">
import { computed, ref } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { BaseDialog } from '@/components/BaseDialog';
import { BaseIcon } from '@/components/BaseIcon';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatusMessage } from '@/components/StatusMessage';
import { useSubmit } from '@/composables/useSubmit';
import { messageOf, request } from '@/shared/api/client';
import { InviteForm } from '../../Components/InviteForm';
import { MemberRow } from '../../Components/MemberRow';
import type { Invitation, MemberEntry } from '../../types';

const props = defineProps<{
  boardId: number;
  boardName: string;
  role: string;
  userId: string;
  changed: () => Promise<unknown>;
}>();
const emit = defineEmits<{ close: []; left: [] }>();

const members = ref<MemberEntry[] | null>(null);
const invitations = ref<Invitation[]>([]);
const loadFailure = ref('');
const doomed = ref<MemberEntry | null>(null);
const { pending, failure, submit } = useSubmit();
const manages = computed(() => props.role === 'owner');
const base = `/boards/${props.boardId}`;

async function load() {
  loadFailure.value = '';
  try {
    const { data } = await request<{ members: MemberEntry[]; invitations?: Invitation[] }>(`${base}/members`);
    members.value = data.members;
    invitations.value = data.invitations ?? [];
  } catch (error) {
    loadFailure.value = messageOf(error);
  }
}

void load();

async function refresh() {
  await load();
  await props.changed();
}

async function invite(input: { email: string; role: string }) {
  await request(`${base}/invitations`, { method: 'POST', body: input });
  await refresh();
}

const cancel = (id: number) =>
  submit(async () => {
    await request(`${base}/invitations/${id}`, { method: 'DELETE' });
    await refresh();
  });

const changeRole = (target: string, role: string) =>
  submit(async () => {
    await request(`${base}/members/${target}`, { method: 'PATCH', body: { role } });
    await refresh();
  });

async function remove(target: MemberEntry) {
  const leaving = target.userId === props.userId;
  const done = await submit(async () => {
    await request(`${base}/members/${target.userId}`, { method: 'DELETE' });
    if (!leaving) await refresh();
  });
  doomed.value = null;
  if (done && leaving) emit('left');
}
</script>

<template>
  <BaseDialog title="Members" :subtitle="`${boardName}, as ${role}`" @close="emit('close')">
    <div class="px-5 pt-2 pb-5">
      <StatusMessage v-if="loadFailure" retryable :text="loadFailure" @retry="load" />
      <StatusMessage v-else-if="!members" loading />
      <template v-else>
        <ul>
          <MemberRow
            v-for="member in members"
            :key="member.userId"
            :member="member"
            :self="member.userId === userId"
            :manages="manages"
            :pending="pending"
            @role="changeRole(member.userId, $event)"
            @remove="doomed = member"
          />
          <li
            v-for="invitation in invitations"
            :key="invitation.id"
            class="flex flex-wrap items-center gap-3 border-b border-line py-3"
          >
            <span
              class="grid size-8 shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-muted"
            >
              <BaseIcon name="mail" />
            </span>
            <div class="min-w-0 flex-1 basis-40">
              <p class="font-bold break-all">{{ invitation.email }}</p>
              <p class="text-xs text-muted">Invited as {{ invitation.role }}</p>
            </div>
            <BaseButton
              variant="flat"
              label="Cancel"
              :aria-label="`Cancel invitation to ${invitation.email}`"
              :disabled="pending"
              @click="cancel(invitation.id)"
            />
          </li>
        </ul>
        <p v-if="failure" role="alert" class="pt-3 text-sm text-bad">{{ failure }}</p>
        <InviteForm v-if="manages" :invite="invite" />
      </template>
    </div>
    <ConfirmDialog
      v-if="doomed"
      :title="doomed.userId === userId ? 'Leave this board?' : `Remove ${doomed.name}?`"
      :message="
        doomed.userId === userId
          ? 'Your cards become unassigned. Someone has to invite you again to return.'
          : 'Their cards become unassigned.'
      "
      :action="doomed.userId === userId ? 'Leave' : 'Remove'"
      :pending="pending"
      @close="doomed = null"
      @confirm="remove(doomed!)"
    />
  </BaseDialog>
</template>
