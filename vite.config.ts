import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Un solo archivo de config para Vite y Vitest: los tests del domain no necesitan DOM,
// pero jsdom queda disponible para los tests de componentes que vengan después.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    // Dobles de lo que jsdom no implementa (scrollTo de ScrollRestoration, spec 12).
    setupFiles: ['src/test/setup.ts'],
  },
});
