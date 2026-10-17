import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import { loadConfig, startKeycloak } from './lib/keycloak';
import { setSession } from './lib/session';
import { routes } from './router';
import './styles/main.css';

async function start() {
  setSession(await startKeycloak(await loadConfig()));
  const router = createRouter({ history: createWebHistory(), routes });
  router.afterEach((to) => {
    document.title = to.meta.title ? `${String(to.meta.title)} - Kanban` : 'Kanban';
  });
  createApp(App).use(createPinia()).use(router).mount('#app');
}

start().catch(() => {
  const message = document.createElement('p');
  message.setAttribute('role', 'alert');
  message.className = 'p-10 text-center';
  message.textContent = 'Sign in is not available right now. Reload to try again.';
  document.getElementById('app')?.replaceChildren(message);
});
