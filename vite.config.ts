import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import path from 'path'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const giphyKey = env.GIPHY_API_KEY || env.VITE_GIPHY_API_KEY || ''

  return {
    plugins: [
      react(),
      {
        name: 'giphy-proxy-middleware',
        configureServer(server) {
          server.middlewares.use('/api/giphy', async (req, res) => {
            try {
              const urlObj = new URL(req.url || '', 'http://localhost')
              const endpoint = urlObj.pathname.replace(/^\//, '')
              const finalUrl = new URL(`https://api.giphy.com/v1/${endpoint}`)

              urlObj.searchParams.forEach((val, key) => {
                finalUrl.searchParams.set(key, val)
              })
              finalUrl.searchParams.set('api_key', giphyKey)

              const fetchResponse = await fetch(finalUrl.toString())
              const data = await fetchResponse.text()

              res.setHeader('Content-Type', 'application/json')
              res.setHeader('Access-Control-Allow-Origin', '*')
              res.statusCode = fetchResponse.status
              res.end(data)
            } catch (err: any) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: err.message || 'Proxy error' }))
            }
          })
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: [
          'favicon.svg',
          'favicon-64x64.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          name: 'Apuntes — Notas minimalistas',
          short_name: 'Apuntes',
          description:
            'Aplicación minimalista y rápida para tomar notas y apuntes en cualquier dispositivo',
          theme_color: '#2563eb',
          background_color: '#ffffff',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          id: '/',
          categories: ['productivity', 'utilities', 'lifestyle'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'Nueva nota',
              short_name: 'Nueva',
              description: 'Crear una nota rápidamente',
              url: '/',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
            },
          ],
          related_applications: [
            {
              platform: 'webapp',
              url: '/manifest.webmanifest',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/media[0-9]*\.giphy\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'giphy-media-cache',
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
        devOptions: {
          enabled: true,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
