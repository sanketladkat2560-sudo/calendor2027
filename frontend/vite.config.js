import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration — proxies /api calls to our Node.js backend (Step 6)
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
