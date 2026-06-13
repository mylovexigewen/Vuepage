import { createRouter, createWebHistory } from 'vue-router'
import Login from './components/views/Login.vue'
import Index from './components/index.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: Login
  },
  {
    path: '/',
    name: 'index',
    component: Index,
    meta: { requiresAuth: true }
  },
  {
    path: '/show/001',
    name: 'show_001',
    component: () => import('./components/pages/Page001.vue')
  },
  {
    path: '/show/002',
    name: 'show_002',
    component: () => import('./components/pages/Page002.vue')
  },
  {
    path: '/show/003',
    name: 'show_003',
    component: () => import('./components/pages/Page003.vue')
  },
  {
    path: '/show/004',
    name: 'show_004',
    component: () => import('./components/pages/Page004.vue')
  },
  {
    path: '/loading',
    name: 'loading',
    component: () => import('./components/pages/LoadingPage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    next({ name: 'login' })
  } else if (to.name === 'login' && token) {
    next({ name: 'index' })
  } else {
    next()
  }
})

export default router
