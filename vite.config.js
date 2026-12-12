// SIMKA PRO | vite.config.js | v1.5 | 14.38.9: warna manifest netral agar bilah tombol sistem HP tidak merah | 12/12/2026
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath, URL } from 'node:url'

// Mode "demo" menghasilkan satu berkas HTML mandiri (tanpa Supabase) untuk pratinjau tampilan.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const demo = mode === 'demo'
  return {
    base: env.VITE_BASE || './',
    define: { __WAKTU_BUILD__: JSON.stringify(new Date().toISOString()) },
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    plugins: [
      vue(),
      demo && viteSingleFile(),
      VitePWA({
            disable: demo,            // mode demo: tanpa service worker
            registerType: 'autoUpdate',
            injectRegister: false,    // didaftarkan di main.js agar halaman memuat ulang otomatis saat ada versi baru
            includeAssets: ['ikon.svg'],
            manifest: {
              name: 'SIMKA PRO Imam Asy-Syathiby',
              short_name: 'SIMKA PRO',
              description: 'Sistem Manajemen Kepegawaian Terintegrasi Pondok Pesantren Imam Asy-Syathiby',
              lang: 'id',
              // 14.38.9: netral (warna permukaan terang), bukan merah. Chrome Android memakai theme_color manifest untuk
              // bilah tombol sistem HP (kembali, beranda, terbaru) dan tidak dapat diubah per tema dari halaman.
              // Warna bilah status tetap mengikuti tema lewat <meta name="theme-color"> yang diatur saat aplikasi berjalan.
              theme_color: '#FFFFFF',
              background_color: '#FAF6F3',
              display: 'standalone',
              orientation: 'portrait',
              id: './',               // identitas aplikasi tetap (tidak berubah antarversi)
              start_url: './',
              scope: './',
              icons: [
                { src: 'ikon/ikon-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'ikon/ikon-512.png', sizes: '512x512', type: 'image/png' },
                { src: 'ikon/ikon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
              ],
            },
            workbox: {
              navigateFallback: 'index.html', globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2}'],
              cleanupOutdatedCaches: true, clientsClaim: true, skipWaiting: true,
              importScripts: ['sw-dorong.js'],   // notifikasi dorong (web push)
            },
          }),
    ],
    build: demo
      ? { outDir: 'dist-demo', assetsInlineLimit: 100000000, cssCodeSplit: false, chunkSizeWarningLimit: 4000 }
      : { outDir: 'dist', chunkSizeWarningLimit: 1200 },
  }
})
