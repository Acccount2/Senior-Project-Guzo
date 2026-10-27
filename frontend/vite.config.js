import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      react: 'react',
      'react-dom': 'react-dom',
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'lucide-react',
      '@radix-ui/react-select',
      '@radix-ui/react-use-controllable-state'
    ]
  },
  build: {
    outDir: 'dist' // make sure output directory is 'dist'
  },
  server: {
    port: 5173,
    host: true,
    historyApiFallback: true // 👈 this fixes the 404 issue
  }
});

