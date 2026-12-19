import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // ECharts is imported as a whole (simpler than registering every chart type), so the bundle is about
    // 1.4 MB (about 460 kB compressed). That is fine for this local app, so the warning starts above that.
    chunkSizeWarningLimit: 1500,
  },
  server: {
    // During development, requests to /api are forwarded to the Spring Boot backend.
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
