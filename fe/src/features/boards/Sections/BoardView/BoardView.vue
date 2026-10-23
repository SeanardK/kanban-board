<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { ColumnMix } from '@/components/ColumnMix';
import { InlineAdd } from '@/components/InlineAdd';
import { NoticeBar } from '@/components/NoticeBar';
import { StatusMessage } from '@/components/StatusMessage';
import { UserAvatar } from '@/components/UserAvatar';
import { useAccountStore } from '@/features/auth';
import { CommentThread } from '@/features/comments';
import { CardDialog, CardTile, mayChangeCard, moveOptions, MoveSelect, type Card } from '@/features/cards';
import { CardDropZone, ColumnActions, ColumnLane } from '@/features/columns';
import { attempt } from '@/composables/useSubmit';
import { columnColor } from '@/utils/column-color';
import { useBoardStore } from '../../boardStore';
import { watchBoard } from '../../realtime';
import { useBoardsStore } from '../../store';

const props = defineProps<{ boardId: number }>();

const store = useBoardStore();
const account = useAccountStore();
const boards = useBoardsStore();
const tab = ref(0);
const slots = useSlots();
const activityTab = computed(() => store.board?.columns.length ?? 0);
const openId = ref<number | null>(null);
const opened = computed(() => store.cards.find((card) => card.id === openId.value));

watch(
  () => props.boardId,
  (id, _previous, onCleanup) => {
    tab.value = 0;
    openId.value = null;
    void store.load(id);
    onCleanup(
      watchBoard(id, {
        changed: () => void store.reload(),
        removed: () => void Promise.all([store.reload(), boards.load()]),
      }),
    );
  },
  { immediate: true },
);

watch(
  () => store.board?.name,
  (name) => {
    if (name) document.title = `${name} - Kanban`;
  },
  { immediate: true },
);

const userId = computed(() => account.account!.id);
const manages = computed(() => store.board?.role !== 'member');
const addCard = (columnId: number) => (title: string) => attempt(() => store.addCard(columnId, title));
const addColumn = (name: string) => attempt(() => store.addColumn(name));
const locked = (card: Card) => !mayChangeCard(store.board!.role, card, userId.value);
const mix = computed(
  () => store.board?.columns.map(({ id, name, cards }) => ({ id, name, cards: cards.length })) ?? [],
);
</script>

<template>
  <div v-if="store.missing" class="p-10 text-center">
    <h1 class="font-extrabold">That board was not found</h1>
    <p class="text-muted">It may have been deleted, or you are no longer a member.</p>
    <RouterLink to="/" class="mt-3 inline-block text-brand underline">Back to your boards</RouterLink>
  </div>
  <StatusMessage
    v-else-if="!store.board && store.failure"
    title="Could not load this board"
    :text="store.failure"
    retryable
    @retry="store.reload"
  />
  <StatusMessage v-else-if="!store.board" loading />
  <template v-else>
    <header class="flex flex-wrap items-start gap-4 px-4 pt-5 pb-3.5 lg:px-6">
      <div class="min-w-0 grow">
        <h1 class="text-[22px] font-extrabold tracking-tight break-words">{{ store.board.name }}</h1>
        <p v-if="store.board.description" class="text-muted">{{ store.board.description }}</p>
      </div>
      <div class="hidden sm:flex">
        <UserAvatar
          v-for="member in store.board.members"
          :key="member.userId"
          :user-id="member.userId"
          :name="member.name"
          class="-ml-2 border-2 border-bg first:ml-0"
        />
      </div>
      <slot name="actions" />
    </header>

    <div class="px-4 lg:px-6">
      <ColumnMix :columns="mix" />
      <ul class="hidden flex-wrap gap-4 pt-2 text-xs text-muted sm:flex" aria-hidden="true">
        <li v-for="(column, index) in mix" :key="column.id" class="flex items-center gap-1.5">
          <span class="size-2 rounded-sm" :class="columnColor(index)"></span>{{ column.name }} {{ column.cards }}
        </li>
      </ul>
    </div>

    <div class="grid gap-4 px-4 py-4 lg:px-6 xl:grid-cols-[minmax(0,1fr)_272px]">
      <div class="min-w-0">
        <div
          class="mb-3 flex gap-1 overflow-x-auto rounded-control border border-line bg-surface p-1 md:hidden"
          role="group"
          aria-label="Column shown"
        >
          <button
            v-for="(column, index) in store.board.columns"
            :key="column.id"
            type="button"
            :aria-pressed="tab === index"
            class="min-h-9 grow rounded-md px-3 text-[13px] whitespace-nowrap"
            :class="tab === index ? 'bg-hover font-extrabold text-fg' : 'text-muted'"
            @click="tab = index"
          >
            {{ column.name }}
          </button>
          <button
            v-if="slots.aside"
            type="button"
            :aria-pressed="tab === activityTab"
            class="min-h-9 grow rounded-md px-3 text-[13px] whitespace-nowrap"
            :class="tab === activityTab ? 'bg-hover font-extrabold text-fg' : 'text-muted'"
            @click="tab = activityTab"
          >
            Activity
          </button>
        </div>
        <div class="grid items-start gap-3 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]"
          :class="tab === activityTab ? 'max-md:hidden' : ''">
          <ColumnLane
            v-for="(column, index) in store.board.columns"
            :key="column.id"
            :name="column.name"
            :count="column.cards.length"
            :index="index"
            :class="tab === index ? '' : 'max-md:!hidden'"
          >
            <template v-if="manages" #actions>
              <ColumnActions
                :column="column"
                :total="store.board.columns.length"
                :update="store.updateColumn"
                :remove="store.removeColumn"
              />
            </template>
            <CardDropZone
              v-model="column.cards"
              :column-id="column.id"
              :is-locked="locked"
              @moved="store.moveCard"
            >
              <template #default="{ item: card }">
                <CardTile
                  :card="card"
                  :mine="card.assigneeId === userId"
                  :locked="locked(card)"
                  :assignee-name="store.memberName(card.assigneeId)"
                  @open="openId = card.id"
                >
                  <template v-if="!locked(card)" #move>
                    <MoveSelect
                      :title="card.title"
                      :options="moveOptions(store.board.columns, card.id)"
                      @move="store.moveCard(card.id, $event.columnId, $event.position)"
                    />
                  </template>
                </CardTile>
              </template>
            </CardDropZone>
            <InlineAdd trigger="Add a card" label="Card title" action="Add card" :save="addCard(column.id)" />
          </ColumnLane>
          <p v-if="store.board.columns.length === 0" class="text-muted">This board has no columns yet.</p>
          <InlineAdd
            v-if="manages"
            trigger="Add a column"
            label="Column name"
            action="Add column"
            :save="addColumn"
          />
        </div>
      </div>
      <div v-if="slots.aside" class="min-w-0" :class="tab === activityTab ? '' : 'max-md:hidden'">
        <slot name="aside" />
      </div>
    </div>
    <CardDialog
      v-if="opened"
      :key="opened.id"
      :card="opened"
      :role="store.board.role"
      :user-id="userId"
      :columns="store.board.columns"
      :members="store.board.members"
      :save="(input) => store.updateCard(opened!.id, input)"
      :move="(columnId, position) => store.placeCard(opened!.id, columnId, position)"
      :remove="() => store.removeCard(opened!.id)"
      @close="openId = null"
    >
      <CommentThread
        :board-id="store.board.id"
        :card-id="opened.id"
        :count="opened.commentCount"
        :role="store.board.role"
        :user-id="userId"
        :changed="store.reload"
      />
    </CardDialog>
    <NoticeBar v-if="store.notice" :message="store.notice" @dismiss="store.notice = ''" />
  </template>
</template>
