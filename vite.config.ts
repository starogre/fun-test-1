import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

// base './' + HashRouter so the build runs from any static host or sub-path.
// Two entries: the prototype + lab (index.html) and the standalone reel (reel.html).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, 'index.html'), reel: resolve(__dirname, 'reel.html') },
    },
  },
})
