import type { Meta, StoryObj } from '@storybook/vue3-vite';
import TextField from './TextField.vue';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Board name', modelValue: 'Demo launch board' },
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Multiline: Story = { args: { label: 'Description', multiline: true } };
export const Invalid: Story = { args: { error: 'Use 1 to 255 characters.', modelValue: '' } };
export const Disabled: Story = { args: { disabled: true } };
