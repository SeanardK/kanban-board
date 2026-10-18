import type { RouteRecordRaw } from 'vue-router';
import BoardPage from './pages/BoardPage.vue';
import HomePage from './pages/HomePage.vue';
import NotFoundPage from './pages/NotFoundPage.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage, meta: { title: 'Your boards' } },
  { path: '/boards/:id(\\d+)', component: BoardPage, meta: { title: 'Board' } },
  { path: '/:pathMatch(.*)*', component: NotFoundPage, meta: { title: 'Page not found' } },
];
