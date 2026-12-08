import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev: Vite on 3100 proxies the API and the public unsubscribe pages to the
// Express server on 8710. Build: static bundle in dist/, which Vercel serves.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3100,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:8710',
      '/u': 'http://localhost:8710',
    },
  },
});
