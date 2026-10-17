import type { RouteRecordRaw } from 'vue-router';
import HomePage from './pages/HomePage.vue';
import NotFoundPage from './pages/NotFoundPage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage, meta: { title: 'Your boards' } },
  { path: '/:pathMatch(.*)*', component: NotFoundPage, meta: { title: 'Page not found' } },
];
