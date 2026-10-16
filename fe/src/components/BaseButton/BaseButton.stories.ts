import type { Meta, StoryObj } from '@storybook/vue3-vite';
import BaseButton from './BaseButton.vue';

const meta = {
  title: 'Components/BaseButton',
  component: BaseButton,
  args: { label: 'Save changes' },
} satisfies Meta<typeof BaseButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Primary: Story = { args: { variant: 'primary', icon: 'plus', label: 'New board' } };
export const Flat: Story = { args: { variant: 'flat' } };
export const Danger: Story = { args: { variant: 'danger', icon: 'trash', label: 'Delete card' } };
export const IconOnly: Story = { args: { iconOnly: true, icon: 'close', label: 'Close' } };
export const Disabled: Story = { args: { disabled: true } };
