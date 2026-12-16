import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Relative Pfade: die App funktioniert unter jeder Adresse (z. B. auf Hostinger)
export default defineConfig({
  base: './',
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
