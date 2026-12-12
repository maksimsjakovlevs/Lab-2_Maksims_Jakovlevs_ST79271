import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// "./" keeps asset paths relative, so the same build works locally and on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
});
