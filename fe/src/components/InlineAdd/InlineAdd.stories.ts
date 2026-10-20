import type { Meta, StoryObj } from '@storybook/vue3-vite';
import InlineAdd from './InlineAdd.vue';

const meta = {
  title: 'Components/InlineAdd',
  component: InlineAdd,
  args: { trigger: 'Add a card', label: 'Card title', action: 'Add card', save: async () => null },
} satisfies Meta<typeof InlineAdd>;

export default meta;

export const Closed: StoryObj<typeof meta> = {};
