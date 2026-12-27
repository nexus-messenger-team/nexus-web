import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Адрес бэкенда в разработке. Запросы на /api, /livez и /readyz
// уходят туда, чтобы фронт и бэкенд жили на одном origin и не нужен был CORS.
const backend = 'http://localhost:8080';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': backend,
      '/livez': backend,
      '/readyz': backend,
    },
  },
});
