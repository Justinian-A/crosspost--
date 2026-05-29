import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  root: './src/renderer',
  publicDir: '../../public',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src/renderer/src'),
      '@shared': path.resolve(__dirname, './src/shared'),
      '../../shared/constants': path.resolve(__dirname, './src/shared/constants'),
      '../../../shared/constants': path.resolve(__dirname, './src/shared/constants')
    }
  },
  server: {
    port: 3000,
    open: true,
    host: '0.0.0.0'
  },
  build: {
    outDir: '../../dist-web',
    emptyOutDir: true
  }
})
