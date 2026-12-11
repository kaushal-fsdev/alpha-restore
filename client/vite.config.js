import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the React site (port 5173) forwards /api and /uploads to the Express server (port 5000).
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // lets phones and other devices on the same network open the site
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
