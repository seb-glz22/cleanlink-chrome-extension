import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: 'public',
  css: {
    // Evita que PostCSS escale al package.json vacío del esqueleto padre
    postcss: {
      plugins: [],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: 'src/popup/popup.html',
      },
    },
  },
});
