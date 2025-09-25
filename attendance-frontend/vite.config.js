import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { 
    port: 5175,
    proxy: {
      '/.netlify/functions': 'http://localhost:8888'
    }
  },
  resolve: {
    alias: {
      '@': '/src'
    }
  }
})
