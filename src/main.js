import { clearReadCache } from '@/services/ReadService'

/* eslint-disable import/order */
import '@/@iconify/icons-bundle'
import App from '@/App.vue'
import layoutsPlugin from '@/plugins/layouts'
import vuetify from '@/plugins/vuetify'
import { loadFonts } from '@/plugins/webfontloader'
import router from '@/router'
import '@core/scss/template/index.scss'
import '@styles/styles.scss'
import { useUserDataStore } from '@/stores/userDataStore'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import './styles/global.css'

// import { PerfectScrollbarPlugin } from 'vue3-perfect-scrollbar';
import piniaPersist from 'pinia-plugin-persistedstate'

// Safari can allow pinch gestures even with a fixed viewport scale.
if (window.matchMedia('(pointer: coarse)').matches)
  document.addEventListener('gesturestart', event => event.preventDefault(), { passive: false })

if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach(registration => registration.unregister())
    })
  }
  else {
    navigator.serviceWorker.ready.then((registration) => {
      registration.addEventListener('updatefound', () => {
        // New service worker is being installed
        const newWorker = registration.installing
        if (!newWorker)
          return

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'activated') {
            // When the new service worker is activated, reload the page to get the updated app
            window.location.reload()
          }
        })
      })

      // Optionally, you can force an immediate update
      registration.update()
    })
  }
}

// Remove credentials and theme permissions left by earlier releases.
localStorage.removeItem('accessToken')
localStorage.removeItem('userAbilities')
loadFonts()

// Create vue app
const app = createApp(App)

/// for install mobile app button (PWA)
const isPromptAvailable = ref(false)
const deferredPrompt = ref()

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault() // Prevent the default mini-info bar
  deferredPrompt.value = e // Store the event
  isPromptAvailable.value = true
})

// to be able to inject in install-mobile.vue
app.provide('isPromptAvailable', isPromptAvailable)
app.provide('deferredPrompt', deferredPrompt)
///

// Use plugins
const pinia = createPinia()
pinia.use(piniaPersist)

app.use(pinia)
const session = useUserDataStore()
if (session.user?.role)
  delete session.user.role

// Another tab may sign out or switch accounts while a financial view is open.
window.addEventListener('storage', (event) => {
  if (event.key !== 'userData' && event.key !== null)
    return
  const uid = session.user?.id
  if (!uid)
    return
  let nextUid
  try {
    nextUid = JSON.parse(event.newValue)?.user?.id
  }
  catch {
    nextUid = null
  }
  if (nextUid !== uid) {
    clearReadCache()
    window.location.replace('/login')
  }
})
app.use(vuetify)
app.use(router)
app.use(layoutsPlugin)
// app.use(PerfectScrollbarPlugin, {
//   componentName: 'Scrollbar'
// })

// Mount vue app
app.mount('#app')

// Refresh visible financial screens after returning from another tab/device.
function refreshFinancialScreens() {
  clearReadCache({ keepPreview: true })
  window.dispatchEvent(new Event('budgetvuey:refresh'))
}

window.addEventListener('online', refreshFinancialScreens)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible')
    refreshFinancialScreens()
})
