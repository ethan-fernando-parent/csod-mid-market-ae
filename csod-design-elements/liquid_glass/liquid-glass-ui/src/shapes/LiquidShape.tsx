import {
  forwardRef, useCallback, useEffect, useMemo, useState,
  type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode, type Ref,
} from 'react';
import {
  type ShapeKind, type ShapeSpec, customPathTransform, resolveRadius, shapePath,
  DEFAULT_SQUIRCLE_EXPONENT,
} from '../core/geometry.ts';
import { autoShadow, generateBevelMap, type BevelMap, type ShadowSpec } from '../core/sdf-bevel-generator.ts';
import { ConcentricProvider, useConcentricRadius } from '../core/concentric-context.tsx';
import { useMaterial } from '../core/material-context.tsx';
import { type LiquidGlassMaterial } from '../core/material.ts';
import { resolveRenderMode, type RenderMode } from '../core/support.ts';
import { useDomId, useElementSize, useIsoLayoutEffect, useSettled, useSpring } from '../core/hooks.ts';
import { ensureStyles } from '../core/styles.ts';

export interface LiquidShapeProps extends Partial<LiquidGlassMaterial>, Omit<HTMLAttributes<HTMLElement>, 'color'> {
  /** Geometry. Default 'squircle'. */
  shape?: ShapeKind;
  /** Corner radius, px (squircle / rect). Defaults to concentric with the parent glass, else 24. */
  radius?: number;
  /** Superellipse exponent (squircle corners, or the whole superellipse). */
  exponent?: number;
  /** `custom` only: SVG path data. */
  path?: string;
  /** `custom` only: [minX, minY, width, height] of the path's coordinates. */
  viewBox?: readonly [number, number, number, number];
  /** `custom` only: keep the path's aspect ratio. Default true. */
  preserveAspectRatio?: boolean;
  /** Content padding, px. Also tells nested glass how far in it sits (concentric radii). */
  padding?: number;
  /** Override the automatic, area-based bevel width, px. */
  bevelWidth?: number;
  /** Light direction for the specular rim, degrees (0 = top, -45 = top-left). */
  lightAngle?: number;
  /** 'svg' = true SDF refraction (Chromium), 'css' = blur fallback, 'auto' = detect. */
  renderMode?: RenderMode;
  /**
   * What the glass refracts: 'backdrop' (what is behind it, the default) or 'content'
   * (its own children, for image and video frames). 'content' has no blur.
   */
  refract?: 'backdrop' | 'content';
  /** Prismatic colour separation at the rim, 0..1. Default 0 (0.35 in LiquidFrame). */
  dispersion?: number;
  /** Shape-exact drop shadow. true = area-based; or override parts; false = none. */
  shadow?: boolean | Partial<ShadowSpec>;
  /** Shadow colour (any CSS colour). Default slate. */
  shadowColor?: string;
  /** Glow colour. Defaults to tintColor. */
  glowColor?: string;
  /** Press to lift: springs scale with stiffness / damping / elasticity. */
  pressable?: boolean;
  /** Pointer-following sheen (the v8 ::before highlight, now clipped to the true shape). Default true. */
  sheen?: boolean;
  width?: number | string;
  height?: number | string;
  as?: ElementType;
  contentClassName?: string;
  contentStyle?: CSSProperties;
  /** CSS background painted over the glass, clipped to the shape (LiquidBlock uses it as a legibility veil). */
  veil?: string;
  children?: ReactNode;
}

/** The effective corner radius that children should be concentric with. */
function publishedRadius(spec: ShapeSpec, w: number, h: number): number {
  if (spec.kind === 'custom') return spec.radius ?? 0;
  if (spec.kind === 'superellipse') {
    // where the Lamé curve leaves the box diagonal, as a radius-equivalent
    const n = spec.exponent ?? 4;
    return (Math.min(w, h) / 2) * (1 - Math.pow(2, -1 / n)) * 3.4;
  }
  return resolveRadius(spec, w, h);
}

const MATERIAL_PROP_KEYS = new Set(['tintColor', 'opacity', 'refraction', 'blur', 'reflection', 'glowIntensity', 'stiffness', 'damping', 'elasticity']);

function mergeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (el: T | null) => {
    for (const r of refs) {
      if (typeof r === 'function') r(el);
      else if (r) (r as { current: T | null }).current = el;
    }
  };
}

/**
 * Base polymorphic Liquid Glass primitive. Renders, in order:
 *   shadow   shape-exact SVG drop shadow (and outer glow), depth scaled by area
 *   glass    backdrop refraction through the SDF bevel map, clipped to the true outline
 *   sheen    pointer-following highlight, clipped to the outline
 *   rim      specular stroke along the outline, lit from lightAngle
 *   content  children, with ConcentricProvider so nested glass stays concentric
 */
export const LiquidShape = forwardRef<HTMLElement, LiquidShapeProps>(function LiquidShape(props, forwardedRef) {
  ensureStyles();
  const {
    shape = 'squircle', radius: radiusProp, exponent, path, viewBox, preserveAspectRatio,
    padding = 0, bevelWidth, lightAngle = -45, renderMode, refract = 'backdrop', dispersion = 0,
    shadow = true, shadowColor = 'rgb(26,32,44)', glowColor, pressable, sheen = true,
    width, height, as: Comp = 'div', className, style, contentClassName, contentStyle, veil, children,
    onPointerMove, onPointerDown, onPointerUp, onPointerLeave, onPointerCancel,
    ...rest
  } = props;
  const htmlRest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rest)) if (!MATERIAL_PROP_KEYS.has(k)) htmlRest[k] = v;

  const m = useMaterial(props);
  const radius = useConcentricRadius(radiusProp);
  const [sizeRef, { w, h }] = useElementSize<HTMLElement>();
  const settled = useSettled(`${w}x${h}`);
  const [mode, setMode] = useState<'svg' | 'css'>('css');
  useIsoLayoutEffect(() => setMode(resolveRenderMode(renderMode)), [renderMode]);

  const spec: ShapeSpec = useMemo(() => ({
    kind: shape, radius, exponent: exponent ?? (shape === 'squircle' ? DEFAULT_SQUIRCLE_EXPONENT : undefined),
    path, viewBox, preserveAspectRatio,
  }), [shape, radius, exponent, path, viewBox?.join(','), preserveAspectRatio]);

  const ids = { clip: useDomId('lgc'), filter: useDomId('lgf'), shadow: useDomId('lgs'), rim: useDomId('lgr'), glow: useDomId('lgg') };
  const ready = w > 0 && h > 0;
  const d = ready ? shapePath(spec, w, h) : '';
  const tf = ready && spec.kind === 'custom'
    ? (() => { const [sx, sy, tx, ty] = customPathTransform(spec, w, h); return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`; })()
    : undefined;

  // Bevel map: low resolution while the size is changing (morphs), full resolution once settled.
  const map: BevelMap | null = useMemo(() => {
    if (!ready || mode !== 'svg') return null;
    if ((refract === 'backdrop' && m.refraction === 0 && m.reflection === 0)) return null;
    try {
      return generateBevelMap({
        width: w, height: h, shape: spec, refraction: m.refraction, reflection: m.reflection,
        bevelWidth, lightAngle, maxMapSize: settled ? undefined : 96,
      });
    } catch (e) {
      console.warn('liquid-glass-ui: could not build bevel map', e);
      return null;
    }
  }, [ready, mode, w, h, spec, m.refraction, m.reflection, bevelWidth, lightAngle, settled, refract]);

  // Press-to-lift spring
  const [pressed, setPressed] = useState(false);
  const lift = useSpring(pressed ? 1 + 0.06 * m.elasticity : 1, { stiffness: m.stiffness, damping: m.damping });
  const squash = pressed ? 1 + (lift.value - 1) * 0.6 : lift.value; // a touch wider than tall while held

  const onMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    if (!sheen) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--lg-mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--lg-my', `${e.clientY - r.top}px`);
  }, [onPointerMove, sheen]);

  useEffect(() => {
    if (!pressed) return;
    const up = () => setPressed(false);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    return () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, [pressed]);

  const sh: ShadowSpec | null = shadow === false || !ready ? null : { ...autoShadow(w, h), ...(typeof shadow === 'object' ? shadow : {}) };
  const glow = glowColor ?? m.tintColor;
  const pad = sh ? Math.ceil(sh.blur * 2 + sh.y + 4) : 0;
  const tint = `color-mix(in srgb, ${m.tintColor} ${Math.round(m.opacity * 100)}%, transparent)`;
  const cssBackdrop = `blur(${m.blur + 8}px) saturate(180%)`;
  const backdrop = refract === 'backdrop' ? (mode === 'svg' && map ? `url(#${ids.filter})` : cssBackdrop) : undefined;

  const rootStyle: CSSProperties = {
    width, height, borderRadius: spec.kind === 'custom' ? undefined : resolveRadius(spec, w || 1e6, h || 1e6),
    transform: lift.value !== 1 ? `scale(${squash}, ${lift.value})` : undefined,
    ...style,
  };
  const clip = ready ? `url(#${ids.clip})` : undefined;

  return (
    <Comp
      ref={mergeRefs(sizeRef, forwardedRef)}
      className={'lg-shape' + (className ? ' ' + className : '')}
      data-lg-shape={shape}
      data-lg-mode={mode}
      data-lg-pressable={pressable ? '' : undefined}
      style={rootStyle}
      onPointerMove={onMove}
      onPointerDown={(e: React.PointerEvent<HTMLElement>) => { onPointerDown?.(e); if (pressable) setPressed(true); }}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerCancel}
      {...htmlRest}
    >
      {ready && (
        <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
          <defs>
            <clipPath id={ids.clip} clipPathUnits="userSpaceOnUse"><path d={d} transform={tf} /></clipPath>
            {map && <LiquidFilter id={ids.filter} map={map} w={w} h={h} blur={refract === 'backdrop' ? m.blur : 0} dispersion={dispersion} saturate={refract === 'backdrop' ? 1.7 : 1} />}
          </defs>
        </svg>
      )}

      {sh && (
        <svg className="lg-layer" aria-hidden="true" width={w + pad * 2} height={h + pad * 2}
          style={{ left: -pad, top: -pad, right: 'auto', bottom: 'auto', zIndex: -1, overflow: 'visible' }}>
          <filter id={ids.shadow} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={sh.blur / 2} /></filter>
          <filter id={ids.glow} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={4 + 0.22 * sh.blur} /></filter>
          <g transform={`translate(${pad} ${pad})`}>
            <path d={d} transform={`translate(0 ${sh.y})${tf ? ' ' + tf : ''}`} fill={shadowColor} opacity={sh.opacity} filter={`url(#${ids.shadow})`} />
            {m.glowIntensity > 0 && <path d={d} transform={tf} fill={glow} opacity={m.glowIntensity * 0.6} filter={`url(#${ids.glow})`} />}
          </g>
        </svg>
      )}

      <span className="lg-layer lg-glass" aria-hidden="true" style={{
        clipPath: clip, background: tint, backdropFilter: backdrop, WebkitBackdropFilter: refract === 'backdrop' ? cssBackdrop : undefined,
      }} />
      {veil && <span className="lg-layer lg-veil" aria-hidden="true" style={{ clipPath: clip, background: veil, transition: 'background .45s ease' }} />}
      {sheen && m.reflection > 0 && (
        <span className="lg-layer lg-sheen" aria-hidden="true" style={{
          clipPath: clip, opacity: 0.55 * m.reflection,
          background: `radial-gradient(${Math.max(120, Math.min(420, (w + h) / 2))}px circle at var(--lg-mx, 22%) var(--lg-my, 0%), rgba(255,255,255,.85), rgba(255,255,255,0) 60%)`,
        }} />
      )}
      {ready && (
        <svg className="lg-layer lg-rim" aria-hidden="true" width={w} height={h} style={{ overflow: 'visible', zIndex: 2 }}>
          <defs>
            <linearGradient id={ids.rim} gradientUnits="userSpaceOnUse" x1={w / 2 - Math.sin((lightAngle * Math.PI) / 180) * w / 2} y1={h / 2 + Math.cos((lightAngle * Math.PI) / 180) * h / 2} x2={w / 2 + Math.sin((lightAngle * Math.PI) / 180) * w / 2} y2={h / 2 - Math.cos((lightAngle * Math.PI) / 180) * h / 2}>
              <stop offset="0" stopColor="#fff" stopOpacity={0.55 * m.reflection} />
              <stop offset="0.45" stopColor="#fff" stopOpacity={0.04} />
              <stop offset="0.75" stopColor="#fff" stopOpacity={0.08} />
              <stop offset="1" stopColor="#fff" stopOpacity={Math.min(1, 1.15 * m.reflection + 0.1)} />
            </linearGradient>
          </defs>
          {m.glowIntensity > 0 && (
            <path d={d} transform={tf} fill="none" stroke={glow} strokeWidth={Math.min(w, h) * 0.18} opacity={m.glowIntensity * 0.5}
              style={{ clipPath: clip, filter: `blur(${Math.min(w, h) * 0.06}px)` }} />
          )}
          <path d={d} transform={tf} fill="none" stroke={`url(#${ids.rim})`} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
        </svg>
      )}

      <ConcentricProvider radius={ready ? publishedRadius(spec, w, h) : radius} padding={padding}>
        <div className={'lg-content' + (contentClassName ? ' ' + contentClassName : '')} style={{
          padding, clipPath: refract === 'content' ? clip : undefined,
          filter: refract === 'content' && map ? `url(#${ids.filter})` : undefined,
          ...contentStyle,
        }}>
          {children}
        </div>
      </ConcentricProvider>
    </Comp>
  );
});

/**
 * The SVG filter behind the glass:
 *   blur -> refract through the SDF map (optionally split per colour channel) -> saturate -> add specular (map B channel)
 */
export function LiquidFilter({ id, map, w, h, blur, dispersion, saturate }: {
  id: string; map: BevelMap; w: number; h: number; blur: number; dispersion: number; saturate: number;
}) {
  const src = blur > 0 ? 'lgb' : 'SourceGraphic';
  const disp = Math.max(0, Math.min(1, dispersion));
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      {blur > 0 && <feGaussianBlur in="SourceGraphic" stdDeviation={blur} edgeMode="duplicate" result="lgb" />}
      <feImage href={map.url} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="lgm" />
      {disp > 0 ? (
        <>
          <feDisplacementMap in={src} in2="lgm" scale={map.scale * (1 + 0.5 * disp)} xChannelSelector="R" yChannelSelector="G" result="lgdr" />
          <feDisplacementMap in={src} in2="lgm" scale={map.scale} xChannelSelector="R" yChannelSelector="G" result="lgdg" />
          <feDisplacementMap in={src} in2="lgm" scale={map.scale * (1 - 0.5 * disp)} xChannelSelector="R" yChannelSelector="G" result="lgdb" />
          <feColorMatrix in="lgdr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="lgcr" />
          <feColorMatrix in="lgdg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="lgcg" />
          <feColorMatrix in="lgdb" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="lgcb" />
          <feComposite in="lgcr" in2="lgcg" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="lgrg" />
          <feComposite in="lgrg" in2="lgcb" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="lgd" />
        </>
      ) : (
        <feDisplacementMap in={src} in2="lgm" scale={map.scale} xChannelSelector="R" yChannelSelector="G" result="lgd" />
      )}
      <feColorMatrix in="lgd" type="saturate" values={String(saturate)} result="lgs" />
      <feColorMatrix in="lgm" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 0" result="lgsp" />
      <feComposite in="lgsp" in2="lgs" operator="over" />
    </filter>
  );
}
