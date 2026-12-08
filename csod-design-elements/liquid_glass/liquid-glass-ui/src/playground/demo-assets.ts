import type { DirNode } from '../shapes/LiquidDirectory.tsx';

/** Cornerstone logomark (from the v8 panel document) as a custom-shape preset. */
export const LOGOMARK_PATH = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';

export const CUSTOM_PRESETS: { name: string; path: string; viewBox: [number, number, number, number] }[] = [
  { name: 'Cornerstone mark', path: LOGOMARK_PATH, viewBox: [0, 0, 145.6, 146.4] },
  { name: 'Droplet', path: 'M50 2C50 2 12 46 12 66a38 38 0 0 0 76 0C88 46 50 2 50 2z', viewBox: [0, 0, 100, 106] },
  { name: 'Speech bubble', path: 'M14 6h72a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H44L24 88V70H14A12 12 0 0 1 2 58V18A12 12 0 0 1 14 6z', viewBox: [0, 0, 100, 90] },
  { name: 'Star', path: 'M50 3l13.6 30.4 33 3.3-24.8 22.1 7 32.4L50 74.6 21.2 91.2l7-32.4L3.4 36.7l33-3.3z', viewBox: [0, 0, 100, 95] },
];

/** The repository as a directory tree. */
export const DEMO_TREE: DirNode[] = [
  { id: 'panel', name: 'csod-panel-document', children: [
    { id: 'panel-html', name: 'cornerstone-bramble-role-play.html' },
    { id: 'panel-readme', name: 'README.md' },
  ] },
  { id: 'design', name: 'csod-design-elements', children: [
    { id: 'd-design', name: 'design', children: [
      { id: 'd-tokens', name: 'brand-tokens.css' }, { id: 'd-type', name: 'typography.css' },
      { id: 'd-logo', name: 'logo', children: [{ id: 'd-logo1', name: 'cornerstone-logo.svg' }, { id: 'd-logo2', name: 'cornerstone-logomark.svg' }] },
    ] },
    { id: 'd-int', name: 'interactive', children: [
      { id: 'd-seg', name: 'segmented-control' }, { id: 'd-cards', name: 'expanding-cards' }, { id: 'd-pipe', name: 'value-pipeline' },
      { id: 'd-tog', name: 'glass-toggle' }, { id: 'd-range', name: 'glass-range-slider' },
    ] },
    { id: 'd-home', name: 'home-screen-animations', children: [{ id: 'd-pre', name: 'logo-preloader' }, { id: 'd-hero', name: 'hero-reveal' }] },
    { id: 'd-bg', name: 'backgrounds', children: [{ id: 'd-field', name: 'logomark-field' }] },
    { id: 'd-lg', name: 'liquid_glass', children: [
      { id: 'd-ref', name: 'reference' },
      { id: 'd-ui', name: 'liquid-glass-ui', children: [{ id: 'd-src', name: 'src' }, { id: 'd-test', name: 'test' }, { id: 'd-pkg', name: 'package.json' }] },
    ] },
  ] },
];

export type Scene = 'sunset' | 'ocean' | 'meadow';

/** Procedural photo-like landscape (same-origin, so edge-colour extraction always works). */
export function makeScene(scene: Scene, w = 880, h = 660): string {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const P = {
    sunset: { sky: ['#2B1055', '#D53A6B', '#FF9A4D'], sun: '#FFE29A', hills: ['#5B1D4A', '#3A1238', '#1E0B24'], water: '#7A2E5C' },
    ocean: { sky: ['#0B3D91', '#3C8DDB', '#BFE6FF'], sun: '#FFFFFF', hills: ['#1F6F8B', '#145374', '#0B2E4F'], water: '#0E5E8C' },
    meadow: { sky: ['#9BD3F5', '#D8F1FF', '#FFF6D6'], sun: '#FFF3B0', hills: ['#7CB342', '#558B2F', '#33691E'], water: '#4E8F3A' },
  }[scene];
  const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
  P.sky.forEach((col, i) => sky.addColorStop(i / (P.sky.length - 1), col));
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const sun = g.createRadialGradient(w * 0.68, h * 0.42, 0, w * 0.68, h * 0.42, h * 0.3);
  sun.addColorStop(0, P.sun); sun.addColorStop(0.25, P.sun + 'cc'); sun.addColorStop(1, P.sun + '00');
  g.fillStyle = sun; g.fillRect(0, 0, w, h);
  P.hills.forEach((col, k) => {
    g.fillStyle = col;
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) {
      const y = h * (0.5 + k * 0.09) + Math.sin(x / (90 - k * 18) + k * 2) * (26 - k * 5) + Math.sin(x / 31 + k) * 6;
      g.lineTo(x, y);
    }
    g.lineTo(w, h); g.closePath(); g.fill();
  });
  g.fillStyle = P.water; g.globalAlpha = 0.55;
  for (let y = h * 0.82; y < h; y += 7) g.fillRect(0, y, w, 2);
  g.globalAlpha = 1;
  return c.toDataURL('image/png');
}
