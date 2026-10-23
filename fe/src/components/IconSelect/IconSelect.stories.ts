import type { Meta, StoryObj } from '@storybook/vue3-vite';
import IconSelect from './IconSelect.vue';

const meta = {
  title: 'Components/IconSelect',
  component: IconSelect,
  args: {
    label: 'Actions for column Demo',
    icon: 'more',
    options: [
      { value: 'rename', label: 'Rename' },
      { value: 'left', label: 'Move left', disabled: true },
    ],
  },
} satisfies Meta<typeof IconSelect>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
