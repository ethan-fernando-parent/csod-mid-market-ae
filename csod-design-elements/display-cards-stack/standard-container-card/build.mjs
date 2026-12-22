// Bundles src/standard-container-card.tsx with liquid-glass-ui (its source in this repository) and React into one
// classic script, standard-container-card.js, so pages can load it with a plain <script> tag, even from file://.
// Run from this folder after `npm install` in dynamic-ui-displays/liquid-glass-ui:   node build.mjs
import { resolve } from 'node:path';
const here = import.meta.dirname;
const LG = resolve(here, '../../dynamic-ui-displays/liquid-glass-ui');
const { build } = await import(resolve(LG, 'node_modules/vite/dist/node/index.js'));
const react = (await import(resolve(LG, 'node_modules/@vitejs/plugin-react/dist/index.js'))).default;
await build({
  configFile: false, root: resolve(here, 'src'), logLevel: 'warn', plugins: [react()],
  resolve: { alias: [
    { find: /^liquid-glass-ui-playground\/(.*)$/, replacement: resolve(LG, 'src/playground') + '/$1' },
    { find: /^liquid-glass-ui$/, replacement: resolve(LG, 'src/index.ts') },
    { find: /^react-dom(\/.*)?$/, replacement: resolve(LG, 'node_modules/react-dom') + '$1' },
    { find: /^react(\/.*)?$/, replacement: resolve(LG, 'node_modules/react') + '$1' },
  ] },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: here, emptyOutDir: false, minify: true, sourcemap: false,
    lib: { entry: resolve(here, 'src/standard-container-card.tsx'), formats: ['iife'], name: 'csodStandardContainerCard', fileName: () => 'standard-container-card.js' },
  },
});
console.log('built standard-container-card.js');
