/* liquid-controls: the Liquid Glass for the Web components (vendor/liquid-glass, MIT, Zaki Sheriff) for plain pages.

     const c = csod.liquidGlass.mount(el, 'GlassSlider', { value: 4, min: 0, max: 12, onChange: v => c.set({ value: v }) });
     c.set({...}); c.destroy();
     csod.liquidGlass.attach(el, { intensity: 5, thickness: 1 });   // turns an existing element into a refracting glass card
     csod.liquidGlass.quality('auto' | 'high' | 'low');

   Components: GlassButton, GlassSwitch, GlassSlider, GlassSegmented, GlassNav, GlassMenu, GlassInput, GlassCard, GlassSheet. */
import { createElement, useEffect, useRef, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  GlassButton, GlassCard, GlassInput, GlassMenu, GlassNav, GlassSegmented, GlassSheet, GlassSlider, GlassSwitch, setGlassQuality, useRefraction,
} from '../vendor/liquid-glass/src/index';

type Props = Record<string, unknown>;
const ALL = { GlassButton, GlassCard, GlassInput, GlassMenu, GlassNav, GlassSegmented, GlassSheet, GlassSlider, GlassSwitch } as unknown as Record<string, ComponentType<Props>>;

/* `content` (a DOM node) is placed as the component's children */
function Node({ node }: { node: HTMLElement }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current!.replaceChildren(node); }, [node]);
  return <div ref={ref} />;
}

function mount(el: HTMLElement, name: string, props: Props = {}) {
  const C = ALL[name];
  if (!C) throw new Error('csod.liquidGlass: unknown component "' + name + '"');
  el.dataset.theme = 'light'; // the components follow the visitor's dark mode unless told otherwise
  const root = createRoot(el);
  let p = { ...props };
  const view = () => {
    const { content, ...rest } = p;
    return content ? createElement(C, rest, <Node node={content as HTMLElement} />) : createElement(C, rest);
  };
  flushSync(() => root.render(view()));
  /* the source slider only follows a drag; a click on the rail should also move it there */
  let at: { x: number; y: number } | null = null;
  const down = (e: PointerEvent) => { at = { x: e.clientX, y: e.clientY }; };
  const up = (e: PointerEvent) => {
    if (!at || p.disabled || Math.hypot(e.clientX - at.x, e.clientY - at.y) > 4) { at = null; return; }
    at = null;
    const box = el.getBoundingClientRect(), pad = p.showThumb === false ? 0 : 19;
    const min = Number(p.min ?? 0), max = Number(p.max ?? 100), step = Number(p.step), span = box.width - pad * 2;
    if (span <= 0 || max <= min) return;
    const thumb = box.left + pad + span * (Number(p.value ?? 0) - min) / (max - min);
    if (pad && Math.abs(e.clientX - thumb) < 19) return;
    let v = min + Math.max(0, Math.min(1, (e.clientX - box.left - pad) / span)) * (max - min);
    if (step > 0) v = Math.min(max, min + Math.round((v - min) / step) * step);
    (p.onChange as ((v: number) => void) | undefined)?.(v);
  };
  if (name === 'GlassSlider') { el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); }
  return {
    el,
    set(n: Props) { p = { ...p, ...n }; root.render(view()); },
    destroy() { el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up); root.unmount(); },
  };
}

interface Surface { intensity?: number; thickness?: number }
function Refract({ target, intensity = 5, thickness = 1 }: Surface & { target: { current: HTMLElement } }) {
  /* the same optics as GlassCard */
  useRefraction(target, { kind: 'surface', strength: intensity / 5, bezel: 16 * Math.max(.5, thickness), thickness: 22 * Math.max(.5, thickness) });
  return null;
}
function attach(el: HTMLElement, opts: Surface = {}) {
  const cls = ['lg-glass', 'lg-glass--host', 'lg-card'], target = { current: el }, root = createRoot(document.createElement('div'));
  let o = opts;
  el.classList.add(...cls); el.dataset.theme = 'light';
  const draw = () => root.render(<Refract target={target} {...o} />);
  draw();
  return { el, set(n: Surface) { o = { ...o, ...n }; draw(); }, destroy() { root.unmount(); el.classList.remove(...cls); delete el.dataset.theme; } };
}

const w = window as unknown as { csod?: Record<string, unknown> };
(w.csod = w.csod || {}).liquidGlass = { mount, attach, quality: setGlassQuality, components: Object.keys(ALL) };
