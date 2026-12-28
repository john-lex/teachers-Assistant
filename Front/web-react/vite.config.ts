import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.ts',
    env: {
      VITE_USE_MOCK: 'true',
      VITE_API_URL: 'http://127.0.0.1:8000',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: [
        '**/*.css',
        'tests/**',
        'src/main.tsx',
        'src/vite-env.d.ts',
        'src/types/**',
        'src/services/mock*.ts',
      ],
    },
  },
});
