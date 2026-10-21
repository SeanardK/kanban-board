import type { Meta, StoryObj } from '@storybook/vue3-vite';
import MemberRow from './MemberRow.vue';

const meta = {
  title: 'Members/MemberRow',
  component: MemberRow,
  decorators: [() => ({ template: '<ul class="max-w-lg"><story /></ul>' })],
  args: {
    member: { userId: 'demo-1', name: 'Demo Ana', email: 'demo-ana@example.test', role: 'admin' },
  },
} satisfies Meta<typeof MemberRow>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Managed: StoryObj<typeof meta> = { args: { manages: true } };
export const Yourself: StoryObj<typeof meta> = { args: { self: true } };
export const Pending: StoryObj<typeof meta> = { args: { manages: true, pending: true } };
