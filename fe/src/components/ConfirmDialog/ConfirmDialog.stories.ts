import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ConfirmDialog from './ConfirmDialog.vue';

const meta = {
  title: 'Components/ConfirmDialog',
  component: ConfirmDialog,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Delete this column?', message: 'Demo: its cards go with it.', action: 'Delete column' },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Pending: StoryObj<typeof meta> = { args: { pending: true } };
