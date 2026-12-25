// Bundles backend-infa-code/src/liquid-controls.tsx (backend-infa-code/vendor/liquid-glass + React) into liquid-controls.js and liquid-controls.css.
// Uses the vite and React already installed for dynamic-ui-displays/liquid-glass-ui:   node build.mjs
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const here = import.meta.dirname;
const LG = resolve(here, '../../dynamic-ui-displays/liquid-glass-ui');
if (!existsSync(resolve(LG, 'node_modules'))) throw new Error('run npm install in dynamic-ui-displays/liquid-glass-ui first');
const { build } = await import(resolve(LG, 'node_modules/vite/dist/node/index.js'));
const react = (await import(resolve(LG, 'node_modules/@vitejs/plugin-react/dist/index.js'))).default;
// lg- belongs to the liquid-glass-ui shell, so the vendored library moves to ag- (classes, data attributes and variables)
const rename = c => c.replace(/(^|[^A-Za-z0-9])lg-/g, '$1ag-').replace(/dataset\.lg([A-Z])/g, 'dataset.ag$1');
const prefix = { name: 'prefix', enforce: 'pre', transform(c, id) { if (/vendor\/liquid-glass\/src|src\/liquid-controls/.test(id)) return { code: rename(c), map: null }; } };
await build({
  configFile: false, root: resolve(here, 'backend-infa-code/src'), logLevel: 'warn', plugins: [prefix, react()],
  resolve: { alias: [
    { find: /^react-dom(\/.*)?$/, replacement: resolve(LG, 'node_modules/react-dom') + '$1' },
    { find: /^react(\/.*)?$/, replacement: resolve(LG, 'node_modules/react') + '$1' },
  ] },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: here, emptyOutDir: false, minify: true, sourcemap: false,
    lib: { entry: resolve(here, 'backend-infa-code/src/liquid-controls.tsx'), formats: ['iife'], name: 'csodLiquidControls', fileName: () => 'liquid-controls.js', cssFileName: 'liquid-controls' },
    rollupOptions: { output: { banner: '/*! Includes Liquid Glass for the Web 4.0.3, (c) 2026 Zaki Sheriff, MIT; Phosphor Icons, (c) 2023, MIT; React, MIT. See backend-infa-code/vendor/liquid-glass. */' } },
  },
});
const out = ['js', 'css'].map(e => readFileSync(resolve(here, 'liquid-controls.' + e), 'utf8'));
const left = out.join('').match(/(^|[^A-Za-z0-9])lg-[\w-]*/g);
if (left) throw new Error('unrenamed: ' + [...new Set(left)].join(' '));
console.log('built liquid-controls.js, liquid-controls.css', out.map(s => Math.round(s.length / 1024) + ' KB').join(', '));
