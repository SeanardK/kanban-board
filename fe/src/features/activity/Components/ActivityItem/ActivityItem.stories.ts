import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ActivityItem from './ActivityItem.vue';

const meta = {
  title: 'Activity/ActivityItem',
  component: ActivityItem,
  decorators: [() => ({ template: '<ul class="max-w-xs"><story /></ul>' })],
  args: {
    actorId: 'demo-1',
    actorName: 'Demo Budi',
    sentence: { before: 'moved', subject: 'Demo card', after: 'to In progress' },
    createdAt: '2026-10-01T09:00:00Z',
  },
} satisfies Meta<typeof ActivityItem>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const WithoutSubject: StoryObj<typeof meta> = { args: { sentence: { before: 'joined the board' } } };
