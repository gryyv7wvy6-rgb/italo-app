import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Die App läuft später unter https://<user>.github.io/italo-app/
export default defineConfig({
  base: '/italo-app/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Italo – Vokabeltrainer',
        short_name: 'Italo',
        description: 'Eigene Italienisch-Vokabeln lernen',
        lang: 'de',
        theme_color: '#009246',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
})
