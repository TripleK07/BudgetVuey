import { createRouter, createWebHistory } from 'vue-router'
import { isUserLoggedIn } from './utils'
import routes from '~pages'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: to => ({ name: 'dashboard', query: to.query }),
    },
    ...routes.map(route => ({
      path: route.path,
      component: route.meta?.layout === 'blank'
        ? () => import('@/layouts/blank.vue')
        : () => import('@/layouts/default.vue'),
      children: [{ ...route, path: '' }],
    })),
  ],
})

// Global navigation guard
router.beforeEach(async (to, from, next) => {
  const started = performance.now()
  let isLoggedIn = false
  try {
    isLoggedIn = await isUserLoggedIn()
  }
  catch {
    isLoggedIn = false
  }

  performance.measure('navigation:auth', { start: started })

  // Check if the user is trying to access the login page
  if (isLoggedIn && to.name === 'login') {
    next({ name: 'dashboard' })
  }
  else if (!isLoggedIn && (to.name === 'login' || to.name === 'register' || to.name === 'forgot-password')) {
    next()
  }
  else if (isLoggedIn) {
    // If the user is logged in, continue to the requested route
    next()
  }
  else {
    // If the user is not logged in, redirect to the login page
    next({ name: 'login', query: { to: to.fullPath } })
  }
})

export default router
