import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { setup } from '@storybook/vue3-vite';
import { createMemoryHistory, createRouter } from 'vue-router';
import AppShell from './AppShell.vue';

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:pathMatch(.*)*', component: { render: () => null } }],
});

setup((app) => {
  app.use(router);
});

const meta = {
  title: 'Components/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  args: {
    account: { id: 'demo-1', name: 'Demo Citra', email: 'demo-citra@example.test' },
    boards: [
      { id: 1, name: 'Demo launch board' },
      { id: 2, name: 'Demo office move' },
    ],
  },
} satisfies Meta<typeof AppShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoBoards: Story = { args: { boards: [] } };
