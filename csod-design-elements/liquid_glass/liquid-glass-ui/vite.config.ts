import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const here = import.meta.dirname;

// `vite`                  -> dev server for the Shape Matrix Studio playground (src/playground/index.html)
// `vite build`            -> the playground as static files in demo/ (served by GitHub Pages)
// `vite build --mode lib` -> the library as ES modules in dist/ (React stays external)
export default defineConfig(({ mode }) =>
  mode === 'lib'
    ? {
        plugins: [react()],
        build: {
          outDir: resolve(here, 'dist'),
          emptyOutDir: true,
          sourcemap: true,
          lib: { entry: resolve(here, 'src/index.ts'), formats: ['es'], fileName: () => 'liquid-glass-ui.js' },
          rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
        },
      }
    : {
        plugins: [react()],
        root: resolve(here, 'src/playground'),
        base: './',
        publicDir: false,
        build: { outDir: resolve(here, 'demo'), emptyOutDir: true, assetsDir: 'assets' },
      },
);
