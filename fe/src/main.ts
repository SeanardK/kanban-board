import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import { routes } from './router';
import './styles/main.css';

const router = createRouter({ history: createWebHistory(), routes });

router.afterEach((to) => {
  document.title = to.meta.title ? `${String(to.meta.title)} - Kanban` : 'Kanban';
});

createApp(App).use(createPinia()).use(router).mount('#app');
