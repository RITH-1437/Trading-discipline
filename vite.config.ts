import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Vercel serves from domain root; GitHub Pages serves from /Trading-discipline/.
  base: process.env.VERCEL ? '/' : '/Trading-discipline/',
  server: {
    port: 3000,
    open: true
  }
})
