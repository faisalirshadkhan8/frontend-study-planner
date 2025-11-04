import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // Frontend calls to /api/* will be proxied to backend during dev to avoid CORS
        '/api': {
          target: 'http://127.0.0.1:5000',
          changeOrigin: true,
          // Remove /api prefix when forwarding
          rewrite: (path) => path.replace(/^\/api/, ''),
          secure: false,
        },
      },
    },
  }
})
