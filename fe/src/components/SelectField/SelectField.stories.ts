import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SelectField from './SelectField.vue';

const meta = {
  title: 'Components/SelectField',
  component: SelectField,
  args: {
    label: 'Assigned to',
    value: '',
    options: [
      { value: '', label: 'Nobody' },
      { value: 'demo', label: 'Demo Ana' },
    ],
  },
} satisfies Meta<typeof SelectField>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } };
