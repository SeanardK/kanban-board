import type { Meta, StoryObj } from '@storybook/vue3-vite';
import CommentItem from './CommentItem.vue';

const meta = {
  title: 'Comments/CommentItem',
  component: CommentItem,
  decorators: [() => ({ template: '<ul><story /></ul>' })],
  args: {
    authorId: 'demo-1',
    authorName: 'Demo Ana',
    text: 'Demo comment',
    createdAt: '2026-10-01T09:30:00Z',
  },
} satisfies Meta<typeof CommentItem>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Removable: StoryObj<typeof meta> = { args: { removable: true } };
