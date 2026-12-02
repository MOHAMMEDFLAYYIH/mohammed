import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        resume: resolve(__dirname, 'resume.html'),
        mostar: resolve(__dirname, 'work/mostar.html'),
        newslingo: resolve(__dirname, 'work/newslingo.html'),
        splitease: resolve(__dirname, 'work/splitease.html'),
        meney: resolve(__dirname, 'work/meney.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three-vendor';
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'motion-vendor';
        },
      },
    },
  },
});
