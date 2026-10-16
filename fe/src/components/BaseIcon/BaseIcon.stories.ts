import type { Meta, StoryObj } from '@storybook/vue3-vite';
import BaseIcon from './BaseIcon.vue';

const meta = {
  title: 'Components/BaseIcon',
  component: BaseIcon,
  args: { name: 'plus' },
} satisfies Meta<typeof BaseIcon>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
