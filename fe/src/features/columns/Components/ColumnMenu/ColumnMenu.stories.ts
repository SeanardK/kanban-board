import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ColumnMenu from './ColumnMenu.vue';

const meta = {
  title: 'Columns/ColumnMenu',
  component: ColumnMenu,
  args: { name: 'To do', isFirst: false, isLast: false },
} satisfies Meta<typeof ColumnMenu>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const First: StoryObj<typeof meta> = { args: { isFirst: true } };
