if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.addEventListener('updatefound', () => {
        // New service worker is being installed
        const newWorker = registration.installing;
  
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'activated') {
            // When the new service worker is activated, reload the page to get the updated app
            window.location.reload();
          }
        });
      });
  
      // Optionally, you can force an immediate update
      registration.update();
    });
  }

/* eslint-disable import/order */
import '@/@iconify/icons-bundle'
import App from '@/App.vue'
import layoutsPlugin from '@/plugins/layouts'
import vuetify from '@/plugins/vuetify'
import { loadFonts } from '@/plugins/webfontloader'
import router from '@/router'
import '@core/scss/template/index.scss'
import '@styles/styles.scss'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { db } from './firebase'; 
import './styles/global.css';

loadFonts()


// Create vue app
const app = createApp(App)


// Use plugins
app.use(vuetify)
app.use(createPinia())
app.use(router)
app.use(layoutsPlugin)

// Mount vue app
app.mount('#app')
