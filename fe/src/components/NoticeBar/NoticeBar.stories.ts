import type { Meta, StoryObj } from '@storybook/vue3-vite';
import NoticeBar from './NoticeBar.vue';

const meta = {
  title: 'Components/NoticeBar',
  component: NoticeBar,
  args: { message: 'Demo: the card could not be moved.' },
} satisfies Meta<typeof NoticeBar>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
