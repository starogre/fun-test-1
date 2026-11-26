import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' + HashRouter so the build runs from any static host or sub-path.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
