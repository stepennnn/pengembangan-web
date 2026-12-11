import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/tugas4/',
  server: {
    port: 5175,
    open: false,
  },
  build: {
    outDir: '../deploy/tugas4',
    emptyOutDir: true,
  },
});
