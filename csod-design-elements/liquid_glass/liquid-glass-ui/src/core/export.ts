/**
 * One-click export: turn a material + shape configuration into JSX and CSS custom properties.
 * Pure, no DOM.
 */
import { DEFAULT_MATERIAL, MATERIAL_KEYS, type LiquidGlassMaterial } from './material.ts';
import type { ShapeKind } from './geometry.ts';

export type Archetype = 'block' | 'frame' | 'directory' | 'toggle' | 'dock';

export interface ExportConfig {
  archetype: Archetype;
  shape: ShapeKind;
  radius?: number;
  exponent?: number;
  path?: string;
  viewBox?: readonly [number, number, number, number];
  bevelWidth?: number | null;
  lightAngle?: number;
  material: LiquidGlassMaterial;
}

const COMPONENT: Record<Archetype, string> = {
  block: 'LiquidBlock',
  frame: 'LiquidFrame',
  directory: 'LiquidDirectory',
  toggle: 'LiquidToggle',
  dock: 'LiquidShape',
};

const num = (v: number) => String(Math.round(v * 1000) / 1000);
const jsxVal = (v: unknown) => (typeof v === 'string' ? JSON.stringify(v) : '{' + (typeof v === 'number' ? num(v) : JSON.stringify(v)) + '}');

/** JSX for the configured component. Material values equal to the defaults are left out unless `all` is set. */
export function toJSX(cfg: ExportConfig, all = false): string {
  const name = COMPONENT[cfg.archetype];
  const attrs: [string, unknown][] = [];
  if (cfg.archetype !== 'toggle') {
    attrs.push(['shape', cfg.archetype === 'dock' && cfg.shape === 'squircle' ? 'pill' : cfg.shape]);
    if ((cfg.shape === 'squircle' || cfg.shape === 'rect') && cfg.radius != null) attrs.push(['radius', cfg.radius]);
    if ((cfg.shape === 'squircle' || cfg.shape === 'superellipse') && cfg.exponent != null) attrs.push(['exponent', cfg.exponent]);
    if (cfg.shape === 'custom' && cfg.path) {
      attrs.push(['path', cfg.path]);
      if (cfg.viewBox) attrs.push(['viewBox', [...cfg.viewBox]]);
    }
    if (cfg.bevelWidth != null) attrs.push(['bevelWidth', cfg.bevelWidth]);
    if (cfg.lightAngle != null && cfg.lightAngle !== -45) attrs.push(['lightAngle', cfg.lightAngle]);
  }
  for (const k of MATERIAL_KEYS) {
    const v = cfg.material[k];
    if (all || v !== DEFAULT_MATERIAL[k]) attrs.push([k, v]);
  }
  const body: Record<Archetype, string> = {
    block: '  <h2>Title</h2>\n  <p>Content stays legible over anything.</p>',
    frame: '',
    directory: '',
    toggle: '',
    dock: '  {/* dock items */}',
  };
  const extra: Record<Archetype, [string, unknown][]> = {
    block: [['contrast', 'auto']],
    frame: [['src', '/photo.jpg'], ['alt', '']],
    directory: [['tree', '__TREE__']],
    toggle: [['aria-label', 'Setting']],
    dock: [['padding', 8]],
  };
  const lines = [...extra[cfg.archetype], ...attrs].map(([k, v]) => `  ${k}=${v === '__TREE__' ? '{tree}' : jsxVal(v)}`);
  const open = `<${name}\n${lines.join('\n')}`;
  return body[cfg.archetype] ? `${open}\n>\n${body[cfg.archetype]}\n</${name}>` : `${open}\n/>`;
}

/** CSS custom properties for the same configuration (for CSS-only use, or to share with design tools). */
export function toCSSTokens(cfg: ExportConfig, selector = ':root'): string {
  const m = cfg.material;
  const rows: [string, string][] = [
    ['--lg-shape', cfg.shape],
    ...(cfg.radius != null ? [['--lg-radius', `${num(cfg.radius)}px`] as [string, string]] : []),
    ...(cfg.exponent != null ? [['--lg-exponent', num(cfg.exponent)] as [string, string]] : []),
    ['--lg-tint', m.tintColor],
    ['--lg-opacity', num(m.opacity)],
    ['--lg-tint-fill', `color-mix(in srgb, ${m.tintColor} ${Math.round(m.opacity * 100)}%, transparent)`],
    ['--lg-refraction', num(m.refraction)],
    ['--lg-blur', `${num(m.blur)}px`],
    ['--lg-reflection', num(m.reflection)],
    ['--lg-glow', num(m.glowIntensity)],
    ['--lg-spring-stiffness', num(m.stiffness)],
    ['--lg-spring-damping', num(m.damping)],
    ['--lg-elasticity', num(m.elasticity)],
    ['--lg-light-angle', `${num(cfg.lightAngle ?? -45)}deg`],
    ['--lg-backdrop-fallback', `blur(${num(m.blur + 8)}px) saturate(180%)`],
  ];
  return `${selector} {\n${rows.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;
}
