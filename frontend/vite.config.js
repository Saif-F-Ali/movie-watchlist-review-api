import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The backend runs on 127.0.0.1:8000 (see watchspect/). Everything under /api is
// proxied there, so the browser only ever talks to 127.0.0.1:5173 and no CORS
// preflight is involved during development.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: false,
      },
    },
  },
})
