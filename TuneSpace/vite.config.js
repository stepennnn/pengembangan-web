import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/TuneSpace/',
  server: {
    port: 5175,
    open: false,
  },
  build: {
    outDir: '../deploy/TuneSpace',
    emptyOutDir: true,
  },
});
