import type { RouteRecordRaw } from 'vue-router';
import NotFoundPage from './pages/NotFoundPage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/:pathMatch(.*)*', component: NotFoundPage, meta: { title: 'Page not found' } },
];
