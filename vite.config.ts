import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/airtransys/',
  plugins: [react()],
  // Cấu hình server cho development
  server: {
    port: 3000,
    host: true,
  },
  // Cấu hình build
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
