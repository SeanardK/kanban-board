import type { Meta, StoryObj } from '@storybook/vue3-vite';
import BoardForm from './BoardForm.vue';

const meta = {
  title: 'Boards/BoardForm',
  component: BoardForm,
  args: { action: 'Create board' },
} satisfies Meta<typeof BoardForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Pending: Story = { args: { pending: true, initial: { name: 'Demo board', description: null } } };
export const Failed: Story = {
  args: { fields: { name: 'Use 1 to 255 characters.' }, failure: 'Demo failure message.' },
};
