/* standard-container-card: the proposal's standard liquid-glass container, built on liquid-glass-ui v2.
   One approved spec serves every container (hero, body and footer keep a `kind` so each can be tuned on its own).
   Each container is a clean liquid-glass shell, a LiquidBlock (adaptive contrast) or LiquidShape: SDF refraction
   along the true squircle outline, an area-scaled bevel and shadow, a specular rim, a pointer-following sheen and
   spring motion. On top of the library it adds a shine sweep, a hover glow and lift, and a rise-in entrance.
   Nothing is drawn inside: the shells keep the panel document's proportions (minHeight per kind) and grow to fit
   whatever content you place in them.

   Vanilla API (bundled with React into one classic script):
     const card = csod.mountDyCard(el, { kind: 'hero' | 'body' | 'footer', ...options });
     // content: any HTML already inside el, or card.setContent('<h1>…</h1>' | element | null)
     card.set({...}); card.setContent(html); card.replay(); card.shine(); card.options(); card.destroy(); */
import { createRoot, type Root } from 'react-dom/client';
import { useEffect, useRef } from 'react';
import { LiquidShape, LiquidBlock, useSpring, type LiquidShapeProps } from 'liquid-glass-ui';
import { makeScene } from 'liquid-glass-ui-playground/demo-assets.ts';

type Kind = 'hero' | 'body' | 'footer';
type ShapeKind = 'squircle' | 'superellipse' | 'rect' | 'pill';
export interface DyOptions {
  kind: Kind;
  /* size: the shell keeps at least this height and grows with content */
  minHeight: number; maxWidth: number;
  /* container: liquid-glass-ui */
  container: 'shape' | 'block'; contrast: 'auto' | 'light' | 'dark'; legibility: number;
  shape: ShapeKind; radius: number; exponent: number; padding: number;
  tintColor: string; opacity: number; refraction: number; blur: number; reflection: number; glowIntensity: number; glowColor: string;
  stiffness: number; damping: number; elasticity: number;
  lightAngle: number; bevelWidth: number; dispersion: number; renderMode: 'auto' | 'svg' | 'css';
  shadow: boolean; shadowBlur: number; shadowY: number; shadowOpacity: number; shadowColor: string; sheen: boolean; pressable: boolean;
  /* shine */
  shine: number; shineWidth: number; shineAngle: number; shineDuration: number; shineColor: string;
  shineTrigger: 'hover' | 'loop' | 'both' | 'off'; shineInterval: number;
  /* hover */
  hoverLift: number; hoverScale: number; hoverGlow: number; hoverGlowColor: string;
  /* entrance */
  entrance: boolean; rise: number; riseTime: number;
}

const BASE: DyOptions = {
  kind: 'hero',
  /* approved 22 Dec 2026: one spec for every container */
  minHeight: 450, maxWidth: 1260,
  container: 'shape', contrast: 'auto', legibility: .5,
  shape: 'rect', radius: 45, exponent: 7.5, padding: 30,
  tintColor: '#ffffff', opacity: 0, refraction: .5, blur: 5, reflection: .65, glowIntensity: .5, glowColor: '#ffffff',
  stiffness: 330, damping: 26, elasticity: .5,
  lightAngle: -45, bevelWidth: 0, dispersion: 0, renderMode: 'auto',
  shadow: true, shadowBlur: 0, shadowY: 0, shadowOpacity: 0, shadowColor: '#1f2123', sheen: true, pressable: false,
  shine: .7, shineWidth: .18, shineAngle: 20, shineDuration: 1.4, shineColor: '#ffffff', shineTrigger: 'hover', shineInterval: 6,
  hoverLift: 0, hoverScale: 1, hoverGlow: .45, hoverGlowColor: '#fffbfa',
  entrance: true, rise: 18, riseTime: .6,
};
/* all three share the approved spec; kind stays so each container can be tuned on its own later */
const KIND: Record<Kind, Partial<DyOptions>> = { hero: {}, body: {}, footer: {} };
function defaults(kind?: string): DyOptions {
  const k = (kind && kind in KIND ? kind : 'hero') as Kind;
  return { ...BASE, ...KIND[k], kind: k };
}

function hex(c: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return null;
  const s = m[1].length === 3 ? m[1].split('').map(x => x + x).join('') : m[1];
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function mix(a: string, b: string, t: number): string {
  const A = hex(a), B = hex(b);
  if (!A || !B) return t < .5 ? a : b;
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
}
function shadowOf(o: DyOptions): LiquidShapeProps['shadow'] {
  if (!o.shadow) return false;
  const s: { blur?: number; y?: number; opacity?: number } = {};
  if (o.shadowBlur > 0) s.blur = o.shadowBlur;
  if (o.shadowY > 0) s.y = o.shadowY;
  if (o.shadowOpacity > 0) s.opacity = o.shadowOpacity;
  return Object.keys(s).length ? s : true;
}

/* the content slot: author HTML or a DOM node, placed as-is */
function Slot({ content }: { content: string | Node | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.replaceChildren();
    if (content == null) return;
    if (typeof content === 'string') el.innerHTML = content; else el.appendChild(content);
  }, [content]);
  return <div ref={ref} className="dy-slot" />;
}

function Card({ o, hover, content }: { o: DyOptions; hover: boolean; content: string | Node | null }) {
  const p = useSpring(hover ? 1 : 0, { stiffness: o.stiffness, damping: o.damping });
  const t = Math.max(0, p.value);
  const props: LiquidShapeProps = {
    className: 'dy-card',
    style: { minHeight: o.minHeight },
    shape: o.shape, radius: o.radius, exponent: o.shape === 'squircle' || o.shape === 'superellipse' ? o.exponent : undefined, padding: o.padding,
    tintColor: o.tintColor, opacity: o.opacity, refraction: o.refraction, blur: o.blur, reflection: o.reflection,
    glowIntensity: o.glowIntensity + (o.hoverGlow - o.glowIntensity) * t, glowColor: mix(o.glowColor, o.hoverGlowColor, t),
    stiffness: o.stiffness, damping: o.damping, elasticity: o.elasticity,
    lightAngle: o.lightAngle, bevelWidth: o.bevelWidth > 0 ? o.bevelWidth : undefined, dispersion: o.dispersion, renderMode: o.renderMode,
    shadow: shadowOf(o), shadowColor: o.shadowColor, sheen: o.sheen, pressable: o.pressable,
  };
  const inner = (<>
    <span className="dy-shine" aria-hidden="true"><i /></span>
    <Slot content={content} />
  </>);
  return o.container === 'block'
    ? <LiquidBlock {...props} contrast={o.contrast} legibility={o.legibility}>{inner}</LiquidBlock>
    : <LiquidShape {...props}>{inner}</LiquidShape>;
}

/* ------------------------------------------------------------ vanilla mount */
function mountDyCard(el: HTMLElement, opts: Partial<DyOptions> = {}) {
  if (!el) throw new Error('csod.mountDyCard: no element');
  let o: DyOptions = { ...defaults(opts.kind) };
  for (const k in opts) if ((opts as Record<string, unknown>)[k] !== undefined) (o as unknown as Record<string, unknown>)[k] = (opts as Record<string, unknown>)[k];
  const own = el.innerHTML.trim();
  let content: string | Node | null = own || null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.innerHTML = '';
  el.classList.add('dy');
  let hover = false, gen = 0, loop = 0;
  const root: Root = createRoot(el);
  const render = () => root.render(<Card key={gen} o={o} hover={hover} content={content} />);

  function style() {
    const s = el.style, set = (n: string, v: string) => s.setProperty(n, v);
    el.dataset.kind = o.kind;
    s.maxWidth = o.maxWidth > 0 ? o.maxWidth + 'px' : '';
    set('--dy-r', o.radius + 'px');
    set('--dy-shine-o', String(o.shine)); set('--dy-shine-w', o.shineWidth * 100 + '%'); set('--dy-shine-a', o.shineAngle + 'deg');
    set('--dy-shine-d', o.shineDuration + 's'); set('--dy-shine-c', o.shineColor);
    set('--dy-lift', -o.hoverLift + 'px'); set('--dy-hs', String(o.hoverScale));
    set('--dy-rise', o.rise + 'px'); set('--dy-rise-t', o.riseTime + 's');
    clearInterval(loop); loop = 0;
    if ((o.shineTrigger === 'loop' || o.shineTrigger === 'both') && !reduce) loop = window.setInterval(() => { if (!document.hidden) sweep(); }, Math.max(1, o.shineInterval) * 1000);
  }
  function sweep() {
    if (!o.shine || reduce) return;
    const s = el.querySelector('.dy-shine');
    if (!s) return;
    s.classList.remove('go'); void (s as HTMLElement).offsetWidth; s.classList.add('go');
  }
  function replay() {
    el.classList.remove('is-in');
    if (!o.entrance || reduce) return;
    void el.offsetWidth; el.classList.add('is-in');
  }
  const enter = () => { hover = true; el.classList.add('is-hover'); render(); if (o.shineTrigger === 'hover' || o.shineTrigger === 'both') sweep(); };
  const leave = () => { hover = false; el.classList.remove('is-hover'); render(); };
  el.addEventListener('pointerenter', enter);
  el.addEventListener('pointerleave', leave);
  style(); render(); replay();

  return {
    el,
    options: () => ({ ...o }),
    set(n: Partial<DyOptions>) {
      const rebuild = (n.kind !== undefined && n.kind !== o.kind) || (n.container !== undefined && n.container !== o.container);
      for (const k in n) { const v = (n as Record<string, unknown>)[k]; if (v !== undefined) (o as unknown as Record<string, unknown>)[k] = v; }
      o = { ...o };
      if (rebuild) gen++;
      style(); render();
    },
    /* place content in the shell: an HTML string, a DOM node, or null to empty it. The glass re-fits once the size settles. */
    setContent(c: string | Node | null) { content = c; render(); },
    replay, shine: sweep,
    destroy() {
      clearInterval(loop); root.unmount();
      el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave);
      el.classList.remove('dy', 'is-hover', 'is-in'); el.removeAttribute('style'); el.innerHTML = own;
    },
  };
}
mountDyCard.defaults = defaults;
mountDyCard.kinds = Object.keys(KIND);
const w = window as unknown as { csod?: Record<string, unknown> };
(w.csod = w.csod || {}).mountDyCard = mountDyCard;
/* the Studio's photo-band generator, so preview pages can rebuild the Shape Matrix Studio stage */
w.csod.lgMakeScene = makeScene;
export { mountDyCard, defaults };
