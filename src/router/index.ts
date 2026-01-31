import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import Layout from '../components/Layout.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: Layout,
    children: [
      {
        path: '',
        redirect: '/games'
      },
      {
        path: 'games',
        name: 'Games',
        component: () => import('../views/GamesView.vue')
      },
      {
        path: 'game/speed-calc',
        name: 'SpeedCalc',
        component: () => import('../views/games/SpeedCalcView.vue')
      },
      {
        path: 'game/memory',
        name: 'MemoryGame',
        component: () => import('../views/games/MemoryGameView.vue')
      },
      {
        path: 'progress',
        name: 'Progress',
        component: () => import('../views/ProgressView.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../views/ProfileView.vue')
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
