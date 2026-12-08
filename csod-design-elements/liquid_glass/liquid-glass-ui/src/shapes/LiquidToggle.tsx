import { forwardRef, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { LiquidShape } from './LiquidShape.tsx';
import { useMaterial } from '../core/material-context.tsx';
import { type LiquidGlassMaterial, BRAND } from '../core/material.ts';
import { stretchFromVelocity } from '../core/spring.ts';
import { useSpringDriver } from '../core/hooks.ts';
import { ensureStyles } from '../core/styles.ts';
import type { RenderMode } from '../core/support.ts';

export interface LiquidToggleProps extends Partial<LiquidGlassMaterial> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Visible label beside the switch. */
  label?: ReactNode;
  'aria-label'?: string;
  id?: string;
  /** Colour that lights the track from within when on. Default Cornerstone orange. */
  accentColor?: string;
  renderMode?: RenderMode;
  className?: string;
  style?: CSSProperties;
}

const SIZES = {
  sm: { tw: 50, th: 24, kw: 30, kh: 20 },
  md: { tw: 64, th: 30, kw: 38, kh: 26 },
  lg: { tw: 80, th: 36, kw: 48, kh: 32 },
} as const;

/**
 * Switch with a draggable glass thumb. Grab the thumb and it lifts and turns into a
 * magnifying lens over the track. While it moves it stretches along the drag and thins
 * across it, in proportion to velocity (scale is area-preserving, scaled by elasticity),
 * and a spring settles it (stiffness / damping). The track lights from within in the
 * accent colour as the thumb travels, with glowIntensity setting the bloom.
 * A tap toggles it; a drag or fling past halfway sets it. Space, Enter and the arrow keys also work.
 */
export const LiquidToggle = forwardRef<HTMLButtonElement, LiquidToggleProps>(function LiquidToggle(props, ref) {
  ensureStyles();
  const {
    checked: controlled, defaultChecked = false, onCheckedChange, disabled, size = 'md', label, id,
    accentColor = BRAND.orange, renderMode, className, style,
  } = props;
  const m = useMaterial(props);
  const S = SIZES[size];
  const inset = (S.th - S.kh) / 2;
  const travel = S.tw - S.kw - inset * 2;

  const [inner, setInner] = useState(defaultChecked);
  const checked = controlled ?? inner;
  const [lifted, setLifted] = useState(false);

  const thumbBox = useRef<HTMLSpanElement>(null);
  const lit = useRef<HTMLSpanElement>(null);
  const liftRef = useRef(1);
  const paint = useCallback((x: number, v: number) => {
    const p = Math.max(0, Math.min(1, x / travel));
    const [along, across] = stretchFromVelocity(v, m.elasticity);
    const L = liftRef.current;
    if (thumbBox.current) thumbBox.current.style.transform = `translateX(${x}px) scale(${along * L}, ${across * L})`;
    if (lit.current) {
      lit.current.style.opacity = String(p);
      lit.current.style.boxShadow = `inset 0 0 ${6 + 14 * m.glowIntensity}px ${2 + 4 * m.glowIntensity}px color-mix(in srgb, ${accentColor} ${Math.round(40 + 50 * m.glowIntensity)}%, white), 0 0 ${18 * m.glowIntensity * p}px color-mix(in srgb, ${accentColor} ${Math.round(70 * m.glowIntensity)}%, transparent)`;
    }
  }, [travel, m.elasticity, m.glowIntensity, accentColor]);

  const driver = useSpringDriver(checked ? travel : 0, { stiffness: m.stiffness, damping: m.damping }, paint);

  // follow external changes
  useEffect(() => { driver.to(checked ? travel : 0); }, [checked, travel]);
  useEffect(() => { paint(driver.spring.value, 0); }, [paint]);

  const commit = (next: boolean) => {
    if (disabled) return;
    if (controlled === undefined) setInner(next);
    onCheckedChange?.(next);
    driver.to(next ? travel : 0);
  };

  // drag state
  const drag = useRef<{ x0: number; p0: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null);
  const setLift = (on: boolean) => {
    setLifted(on);
    liftRef.current = on ? 1 + 0.22 * Math.max(0.3, m.elasticity) : 1;
    paint(driver.spring.value, driver.spring.velocity);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x0: e.clientX, p0: driver.spring.value, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
    setLift(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (Math.abs(dx) > 3) d.moved = true;
    const now = performance.now(), dt = Math.max(1, now - d.lastT) / 1000;
    d.v = d.v * 0.6 + ((e.clientX - d.lastX) / dt) * 0.4;
    d.lastX = e.clientX; d.lastT = now;
    const x = Math.max(-6, Math.min(travel + 6, d.p0 + dx)); // a little rubber-band past the ends
    driver.set(x, d.v);
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    setLift(false);
    if (!d) return;
    if (!d.moved) { commit(!checked); return; }
    const x = driver.spring.value;
    const next = Math.abs(d.v) > 350 ? d.v > 0 : x > travel / 2;
    if (next !== checked) commit(next); else driver.to(checked ? travel : 0);
  };

  const thumbMaterial = lifted
    ? { tintColor: '#ffffff', opacity: 0.12, refraction: Math.max(0.9, m.refraction), reflection: Math.max(0.8, m.reflection), blur: 0 }
    : { tintColor: '#ffffff', opacity: 0.96, refraction: m.refraction * 0.4, reflection: m.reflection, blur: m.blur };

  return (
    <button
      ref={ref}
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={props['aria-label']}
      aria-disabled={disabled || undefined}
      className={'lg-toggle' + (className ? ' ' + className : '')}
      style={{ ['--lg-accent' as string]: accentColor, ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={e => { if (e.detail === 0) commit(!checked); /* keyboard (Space/Enter) */ }}
      onKeyDown={e => {
        if (e.key === 'ArrowRight' && !checked) { e.preventDefault(); commit(true); }
        if (e.key === 'ArrowLeft' && checked) { e.preventDefault(); commit(false); }
      }}
    >
      <LiquidShape
        as="span"
        shape="pill"
        width={S.tw}
        height={S.th}
        tintColor="#e2e8f0"
        opacity={0.55}
        refraction={m.refraction * 0.5}
        blur={m.blur}
        reflection={m.reflection}
        glowIntensity={0}
        shadow={{ blur: 4, y: 1, opacity: 0.12 }}
        sheen={false}
        renderMode={renderMode}
        style={{ display: 'block', flex: 'none' }}
      >
        <span ref={lit} aria-hidden="true" style={{
          position: 'absolute', inset: 0, borderRadius: 999, opacity: checked ? 1 : 0,
          background: `linear-gradient(180deg, color-mix(in srgb, ${accentColor} 55%, white), ${accentColor})`,
        }} />
        <span ref={thumbBox} aria-hidden="true" style={{
          position: 'absolute', left: inset, top: inset, width: S.kw, height: S.kh, transformOrigin: 'center', willChange: 'transform', zIndex: 3,
        }}>
          <LiquidShape
            as="span"
            shape="pill"
            width={S.kw}
            height={S.kh}
            {...thumbMaterial}
            glowIntensity={lifted ? m.glowIntensity * 0.5 : 0}
            glowColor={accentColor}
            shadow={{ blur: lifted ? 10 : 5, y: lifted ? 4 : 2, opacity: lifted ? 0.28 : 0.22 }}
            sheen={false}
            renderMode={renderMode}
            style={{ display: 'block' }}
          />
        </span>
      </LiquidShape>
      {label != null && <span>{label}</span>}
    </button>
  );
});
