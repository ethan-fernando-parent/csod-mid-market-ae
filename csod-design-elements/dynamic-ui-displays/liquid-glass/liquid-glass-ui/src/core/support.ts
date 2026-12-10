/**
 * Rendering-path detection.
 *
 * True refraction needs `backdrop-filter: url(#svg-filter)`, which only Chromium-based
 * browsers render today. Safari and Firefox parse the declaration but drop it, so
 * components fall back to `blur() saturate()` plus the SVG rim and sheen. Shapes,
 * springs, the concentric radii and every other feature work in both paths.
 */
export type RenderMode = 'auto' | 'svg' | 'css';

let cached: boolean | undefined;

export function supportsSvgBackdropFilter(): boolean {
  if (cached !== undefined) return cached;
  if (typeof navigator === 'undefined' || typeof CSS === 'undefined') return (cached = false);
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  // Edge, Opera, Brave and Arc are all Chromium, so the brand list (or "Chrome/" in the UA) is enough
  const chromium = brands ? brands.some(b => /Chromium/i.test(b.brand)) : /Chrome\/\d+/.test(navigator.userAgent);
  cached = chromium && CSS.supports('backdrop-filter', 'url(#a)');
  return cached;
}

let override: 'svg' | 'css' | null = null;

/** Force every component without an explicit renderMode onto one path (e.g. to preview the Safari/Firefox fallback in Chrome). */
export function setRenderModeOverride(mode: 'svg' | 'css' | null) { override = mode; }

export function resolveRenderMode(mode: RenderMode | undefined): 'svg' | 'css' {
  if (mode === 'svg' || mode === 'css') return mode;
  if (override) return override;
  return supportsSvgBackdropFilter() ? 'svg' : 'css';
}

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
