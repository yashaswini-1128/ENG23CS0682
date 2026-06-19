import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Proxy all /evaluation-service/* calls to the external API
      // This runs server-side so it bypasses browser CORS and SSL cert restrictions
      '/evaluation-service': {
        target: 'https://4.224.186.213',
        changeOrigin: true,
        secure: false,        // allow self-signed certificate
        rewrite: (path) => path,
      },
    },
  },
})
