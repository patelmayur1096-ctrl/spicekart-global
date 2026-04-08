
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    target: ['es2015', 'safari14', 'chrome80'],
    cssTarget: ['chrome80', 'safari14'],
  }
})
