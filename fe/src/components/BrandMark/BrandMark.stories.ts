import type { Meta, StoryObj } from '@storybook/vue3-vite';
import BrandMark from './BrandMark.vue';

const meta = { title: 'Components/BrandMark', component: BrandMark } satisfies Meta<typeof BrandMark>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
