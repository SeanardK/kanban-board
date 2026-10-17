import type { Meta, StoryObj } from '@storybook/vue3-vite';
import StatusMessage from './StatusMessage.vue';

const meta = { title: 'Components/StatusMessage', component: StatusMessage } satisfies Meta<
  typeof StatusMessage
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { title: 'No boards yet', text: 'Demo empty state.' } };
export const Failed: Story = { args: { title: 'Could not load', text: 'Demo failure.', retryable: true } };
