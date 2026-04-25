import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Use relative paths so the build works on any GitHub Pages subpath
// (user/org pages OR project pages) without rebuilding.
export default defineConfig({
  plugins: [react()],
  base: './',
})
