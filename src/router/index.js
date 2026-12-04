import { setupLayouts } from 'virtual:generated-layouts'
import { createRouter, createWebHistory } from 'vue-router'
import { isUserLoggedIn } from './utils'
import routes from '~pages'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: (to) => {
        let userData = null
        try {
          userData = JSON.parse(localStorage.getItem('userData') || 'null')
        }
        catch {
          userData = null
        }

        if (userData?.user?.id)
          return { name: 'dashboard' }

        return { name: 'login', query: to.query }
      },
    },
    ...setupLayouts(routes),
  ],
})

// Global navigation guard
router.beforeEach(async (to, from, next) => {
  let isLoggedIn = false
  try {
    isLoggedIn = await isUserLoggedIn()
  }
  catch {
    isLoggedIn = false
  }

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
