import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ColumnLane from './ColumnLane.vue';

const meta = {
  title: 'Columns/ColumnLane',
  component: ColumnLane,
  args: { name: 'To do', count: 0, index: 0 },
} satisfies Meta<typeof ColumnLane>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Counted: Story = { args: { name: 'In progress', count: 3, index: 1 } };
