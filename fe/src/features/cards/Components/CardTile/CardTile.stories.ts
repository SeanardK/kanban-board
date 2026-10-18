import type { Meta, StoryObj } from '@storybook/vue3-vite';
import CardTile from './CardTile.vue';

const card = {
  id: 1,
  columnId: 1,
  title: 'Demo: write the launch checklist',
  description: 'Demo description',
  position: 0,
  assigneeId: 'demo-3',
  createdBy: 'demo-1',
  createdAt: '2026-10-01T00:00:00Z',
  updatedAt: '2026-10-01T00:00:00Z',
  commentCount: 2,
};

const meta = {
  title: 'Cards/CardTile',
  component: CardTile,
  args: { card, mine: false, locked: false, assigneeName: 'Demo Citra' },
} satisfies Meta<typeof CardTile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mine: Story = { args: { mine: true } };
export const Locked: Story = { args: { locked: true } };
