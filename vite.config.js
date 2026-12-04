import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Portfolio_src/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
