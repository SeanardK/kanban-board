import type { Meta, StoryObj } from '@storybook/vue3-vite';
import BaseDialog from './BaseDialog.vue';

const meta = {
  title: 'Components/BaseDialog',
  component: BaseDialog,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Demo dialog', subtitle: 'Demo subtitle' },
  render: (args) => ({
    components: { BaseDialog },
    setup: () => ({ args }),
    template: '<BaseDialog v-bind="args"><p class="p-5">Demo content</p></BaseDialog>',
  }),
} satisfies Meta<typeof BaseDialog>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Wide: StoryObj<typeof meta> = { args: { wide: true } };
