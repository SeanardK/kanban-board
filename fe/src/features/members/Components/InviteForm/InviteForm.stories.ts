import type { Meta, StoryObj } from '@storybook/vue3-vite';
import InviteForm from './InviteForm.vue';

const meta = {
  title: 'Members/InviteForm',
  component: InviteForm,
  args: { invite: async () => undefined },
} satisfies Meta<typeof InviteForm>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
