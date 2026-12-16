import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Relative Pfade: die App funktioniert unter jeder Adresse (z. B. auf Hostinger)
export default defineConfig({
  base: './',
  // Beim Entwickeln: Anfragen an /api an den lokalen Server weiterleiten
  server: { proxy: { '/api': 'http://localhost:3000' } },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Daten immer frisch vom Server holen, nie aus dem Offline-Speicher
      workbox: { navigateFallbackDenylist: [/^\/api/] },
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
