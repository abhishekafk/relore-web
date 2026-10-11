import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.svg',
        'favicon.ico',
        'favicon-48x48.png',
        'favicon-32x32.png',
        'favicon-16x16.png',
        'apple-touch-icon.png',
        'pwa-192.png',
        'pwa-512.png',
        'maskable-512.png',
        'og-image.png',
      ],
      manifest: {
        name: 'Relore',
        short_name: 'Relore',
        description: 'Your Instagram saves, turned into searchable, actionable lore.',
        start_url: '/',
        display: 'standalone',
        background_color: '#FBF9F5',
        theme_color: '#FBF9F5',
        icons: [
          {
            src: '/pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        share_target: {
          action: '/share',
          method: 'GET',
          enctype: 'application/x-www-form-urlencoded',
          params: {
            title: 'title',
            text: 'text',
            url: 'url',
          },
        },
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
        // Authenticated endpoints MUST NEVER be handled by service worker navigation fallback
        navigateFallbackDenylist: [
          /^\/vault/,
          /^\/search/,
          /^\/chat/,
          /^\/routine/,
          /^\/collections/,
          /^\/account/,
          /^\/auth/,
        ],
        runtimeCaching: [
          // 1. Explicit NetworkOnly for authenticated endpoints to guarantee zero persistent credentialed caching
          {
            urlPattern: ({ url }) => {
              const pathname = url.pathname;
              return (
                pathname.startsWith('/vault') ||
                pathname.startsWith('/search') ||
                pathname.startsWith('/chat') ||
                pathname.startsWith('/routine') ||
                pathname.startsWith('/collections') ||
                pathname.startsWith('/account') ||
                pathname.startsWith('/auth')
              );
            },
            handler: 'NetworkOnly',
          },
          // 2. Runtime cache for image thumbnails only (stale-while-revalidate with expiry)
          {
            urlPattern: ({ url, request }) => {
              const pathname = url.pathname;
              if (
                pathname.startsWith('/vault') ||
                pathname.startsWith('/search') ||
                pathname.startsWith('/chat') ||
                pathname.startsWith('/routine') ||
                pathname.startsWith('/collections') ||
                pathname.startsWith('/account') ||
                pathname.startsWith('/auth')
              ) {
                return false;
              }
              return (
                request.destination === 'image' ||
                /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(pathname)
              );
            },
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'relore-thumbnails-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})

