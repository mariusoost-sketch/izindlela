import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
// Plain JavaScript plugin. Typed at the call site below.
import izindlelaApi from './server/vite-plugin.mjs'

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), izindlelaApi()],
  server: { host: '0.0.0.0', port: 4179, strictPort: true },
  preview: { host: '0.0.0.0', port: 4179, strictPort: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
