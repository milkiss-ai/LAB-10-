import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const cdnProxy = {
  '/cdn-images': {
    target: 'https://cdn.dummyjson.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/cdn-images/, ''),
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: cdnProxy },
  preview: { proxy: cdnProxy },
})
