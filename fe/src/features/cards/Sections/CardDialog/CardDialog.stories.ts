import type { Meta, StoryObj } from '@storybook/vue3-vite';
import CardDialog from './CardDialog.vue';

const card = {
  id: 1,
  columnId: 1,
  title: 'Demo: write the launch checklist',
  description: 'Demo description',
  position: 0,
  assigneeId: null,
  createdBy: 'demo-1',
  createdAt: '2026-10-01T00:00:00Z',
  updatedAt: '2026-10-01T00:00:00Z',
  commentCount: 0,
};

const meta = {
  title: 'Cards/CardDialog',
  component: CardDialog,
  parameters: { layout: 'fullscreen' },
  args: {
    card,
    role: 'admin',
    userId: 'demo-1',
    columns: [{ id: 1, name: 'To do', cards: [] }],
    members: [{ userId: 'demo-1', name: 'Demo Ana' }],
    save: async () => undefined,
    move: async () => undefined,
    remove: async () => undefined,
  },
} satisfies Meta<typeof CardDialog>;

export default meta;

export const Editable: StoryObj<typeof meta> = {};
export const ReadOnly: StoryObj<typeof meta> = { args: { role: 'member', userId: 'demo-2' } };
