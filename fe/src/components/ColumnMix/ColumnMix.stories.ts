import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ColumnMix from './ColumnMix.vue';

const meta = {
  title: 'Components/ColumnMix',
  component: ColumnMix,
  args: {
    columns: [
      { id: 1, name: 'To do', cards: 2 },
      { id: 2, name: 'In progress', cards: 1 },
      { id: 3, name: 'Done', cards: 1 },
    ],
  },
} satisfies Meta<typeof ColumnMix>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Empty: StoryObj<typeof meta> = { args: { columns: [] } };
