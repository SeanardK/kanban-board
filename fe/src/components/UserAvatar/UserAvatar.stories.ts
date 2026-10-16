import type { Meta, StoryObj } from '@storybook/vue3-vite';
import UserAvatar from './UserAvatar.vue';

const meta = {
  title: 'Components/UserAvatar',
  component: UserAvatar,
  args: { userId: 'demo-1', name: 'Demo Ana' },
} satisfies Meta<typeof UserAvatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { small: true, userId: 'demo-2', name: 'Demo Budi' } };
