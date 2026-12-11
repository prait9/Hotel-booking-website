import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // Forward /api requests to the Express server during development.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
