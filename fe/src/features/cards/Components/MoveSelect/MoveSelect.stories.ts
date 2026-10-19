import type { Meta, StoryObj } from '@storybook/vue3-vite';
import MoveSelect from './MoveSelect.vue';

const meta = {
  title: 'Cards/MoveSelect',
  component: MoveSelect,
  args: {
    title: 'Demo card',
    options: [{ value: '2:0', label: 'To Done', columnId: 2, position: 0 }],
  },
} satisfies Meta<typeof MoveSelect>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
