<script setup lang="ts">
import { ref, watch } from 'vue';
import { BaseButton } from '@/components/BaseButton';
import { StatusMessage } from '@/components/StatusMessage';
import { messageOf, request } from '@/shared/api/client';
import { ActivityItem } from '../../Components/ActivityItem';
import { describeActivity, type Activity } from '../../describe';

const step = 20;
const most = 100;

const props = defineProps<{ boardId: number; revision: unknown }>();

const entries = ref<Activity[] | null>(null);
const total = ref(0);
const limit = ref(step);
const failure = ref('');
let latest = 0;

async function load() {
  const current = ++latest;
  failure.value = '';
  try {
    const { data, meta } = await request<Activity[]>(
      `/boards/${props.boardId}/activity?page=1&limit=${limit.value}`,
    );
    if (current !== latest) return;
    entries.value = data;
    total.value = meta?.total ?? data.length;
  } catch (error) {
    if (current === latest) failure.value = messageOf(error);
  }
}

function showMore() {
  limit.value = Math.min(limit.value + step, most);
  void load();
}

watch(
  () => props.boardId,
  () => {
    entries.value = null;
    limit.value = step;
  },
);
watch(() => props.revision, load, { immediate: true });
</script>

<template>
  <aside aria-label="Activity" class="grid content-start gap-3.5 rounded-card border border-line bg-side p-3.5">
    <h2 class="text-[13px] font-extrabold">Activity</h2>
    <StatusMessage v-if="failure" retryable :text="failure" @retry="load" />
    <StatusMessage v-else-if="!entries" loading />
    <p v-else-if="!entries.length" class="text-sm text-muted">Nothing has happened yet.</p>
    <template v-else>
      <ul class="grid gap-3.5">
        <ActivityItem
          v-for="entry in entries"
          :key="entry.id"
          :actor-id="entry.actorId"
          :actor-name="entry.actorName"
          :sentence="describeActivity(entry)"
          :created-at="entry.createdAt"
        />
      </ul>
      <BaseButton v-if="entries.length < total && limit < most" label="Show older" @click="showMore" />
    </template>
  </aside>
</template>
