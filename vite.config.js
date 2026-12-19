import { defineConfig } from 'vite';

// GitHub Pages serves the site at https://bicho26.github.io/My_Portfolio/
export default defineConfig({
  base: '/My_Portfolio/',
  build: {
    // Three.js (~130 kB gzipped) is its own chunk, loaded only after the
    // 2D content is on screen, so its size does not slow the first paint.
    chunkSizeWarningLimit: 600
  }
});
