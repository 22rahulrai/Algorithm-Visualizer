import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // Relative paths, so the built site also works in a subfolder (GitHub Pages).
  base: './',
  plugins: [react()],
})
