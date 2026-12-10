import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Spring, type SpringConfig } from './spring.ts';
import { prefersReducedMotion } from './support.ts';

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** A DOM-safe unique id (React's useId output can contain characters that break url(#...)). */
export function useDomId(prefix: string): string {
  return prefix + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

export interface Size { w: number; h: number }

/** Border-box size of an element, kept current with a ResizeObserver. */
export function useElementSize<T extends Element>(): [(el: T | null) => void, Size, T | null] {
  const [el, setEl] = useState<T | null>(null);
  const [size, setSize] = useState<Size>({ w: 0, h: 0 });
  useIsoLayoutEffect(() => {
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      // getBoundingClientRect includes transforms; offsetWidth does not, so prefer it for HTML elements
      const w = (el as unknown as HTMLElement).offsetWidth ?? r.width;
      const h = (el as unknown as HTMLElement).offsetHeight ?? r.height;
      setSize(s => (s.w === w && s.h === h ? s : { w, h }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, size, el];
}

/**
 * True once `value` has stopped changing for `delay` ms. Used to render a low-resolution
 * bevel map while an element is morphing, then a full-resolution one when it settles.
 */
export function useSettled(value: unknown, delay = 140): boolean {
  const [settled, setSettled] = useState(true);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSettled(false);
    const t = setTimeout(() => setSettled(true), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return settled;
}

export interface SpringState { value: number; velocity: number; settled: boolean }

/**
 * Animate a number toward `target` with a spring. Re-renders each frame while moving.
 * With prefers-reduced-motion the value jumps straight to the target.
 */
export function useSpring(target: number, config: SpringConfig): SpringState {
  const spring = useRef<Spring | null>(null);
  if (!spring.current) spring.current = new Spring(target, config);
  const [state, setState] = useState<SpringState>({ value: target, velocity: 0, settled: true });
  const raf = useRef(0);

  useEffect(() => {
    const s = spring.current!;
    s.config = config;
    s.target = target;
    if (prefersReducedMotion()) {
      s.value = target; s.velocity = 0;
      setState({ value: target, velocity: 0, settled: true });
      return;
    }
    if (raf.current) return; // already running; it picks up the new target
    let last = performance.now();
    const tick = (now: number) => {
      const done = s.step((now - last) / 1000);
      last = now;
      setState({ value: s.value, velocity: s.velocity, settled: done });
      raf.current = done ? 0 : requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [target, config.stiffness, config.damping, config.mass]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return state;
}

/** Imperative spring for drag interactions: set the target or jump, and read each frame through onFrame. */
export function useSpringDriver(initial: number, config: SpringConfig, onFrame: (value: number, velocity: number) => void) {
  const spring = useRef<Spring | null>(null);
  if (!spring.current) spring.current = new Spring(initial, config);
  spring.current.config = config;
  const raf = useRef(0);
  const cb = useRef(onFrame);
  cb.current = onFrame;

  const run = useCallback(() => {
    if (raf.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const s = spring.current!;
      const done = s.step((now - last) / 1000);
      last = now;
      cb.current(s.value, s.velocity);
      raf.current = done ? 0 : requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return {
    spring: spring.current,
    /** Spring toward a value. */
    to: useCallback((v: number) => {
      const s = spring.current!;
      s.target = v;
      if (prefersReducedMotion()) { s.value = v; s.velocity = 0; cb.current(v, 0); return; }
      run();
    }, [run]),
    /** Jump to a value (for direct dragging) while tracking the drag velocity. */
    set: useCallback((v: number, velocity: number) => {
      const s = spring.current!;
      s.value = v; s.target = v; s.velocity = velocity;
      cb.current(v, velocity);
    }, []),
  };
}
