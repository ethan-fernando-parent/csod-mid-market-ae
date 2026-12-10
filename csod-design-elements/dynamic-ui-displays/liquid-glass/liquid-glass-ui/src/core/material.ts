/**
 * The user-customisable Liquid Glass material. Every component accepts these as props,
 * and <LiquidGlassProvider material={...}> sets defaults for a subtree.
 */
export interface LiquidGlassMaterial {
  /** Glass tint, any CSS colour. */
  tintColor: string;
  /** 0..1 opacity of the tint fill. */
  opacity: number;
  /** -1..1 (up to ±2). Positive bends light like a convex lens (magnifies the rim); negative is concave. */
  refraction: number;
  /** Backdrop blur in px. */
  blur: number;
  /** 0..1 specular rim and sheen strength. */
  reflection: number;
  /** 0..1 inner and outer glow in the tint colour. */
  glowIntensity: number;
  /** Spring stiffness for motion (morphs, drags, presses). Higher is snappier. */
  stiffness: number;
  /** Spring damping. Lower is bouncier. */
  damping: number;
  /** 0..1 squash and stretch from velocity and presses. 0 is rigid. */
  elasticity: number;
}

/** Defaults tuned against the v8 panel document's glass (white, frosted, orange-tinted rim). */
export const DEFAULT_MATERIAL: LiquidGlassMaterial = {
  tintColor: '#ffffff',
  opacity: 0.42,
  refraction: 0.6,
  blur: 4,
  reflection: 0.65,
  glowIntensity: 0.2,
  stiffness: 320,
  damping: 26,
  elasticity: 0.35,
};

/** Cornerstone brand colours from the v8 document (design/brand-tokens.css). */
export const BRAND = {
  orange: '#FA4616',
  orangeDeep: '#DF3600',
  orangeSoft: '#FF8A63',
  ink: '#141414',
  slate: '#1A202C',
  paper: '#F9F6F4',
} as const;

export const MATERIAL_KEYS = [
  'tintColor', 'opacity', 'refraction', 'blur', 'reflection',
  'glowIntensity', 'stiffness', 'damping', 'elasticity',
] as const satisfies readonly (keyof LiquidGlassMaterial)[];

/** Merge: explicit props > provider > defaults. Undefined props fall through. */
export function resolveMaterial(
  props: Partial<LiquidGlassMaterial>,
  inherited: Partial<LiquidGlassMaterial> = {},
): LiquidGlassMaterial {
  const out = { ...DEFAULT_MATERIAL, ...inherited } as LiquidGlassMaterial;
  for (const k of MATERIAL_KEYS) {
    const v = props[k];
    if (v !== undefined) (out as unknown as Record<string, unknown>)[k] = v;
  }
  return out;
}

/** Split material props from the rest of a props object. */
export function splitMaterial<T extends Partial<LiquidGlassMaterial>>(props: T): [Partial<LiquidGlassMaterial>, Omit<T, keyof LiquidGlassMaterial>] {
  const mat: Partial<LiquidGlassMaterial> = {};
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if ((MATERIAL_KEYS as readonly string[]).includes(k)) (mat as Record<string, unknown>)[k] = v;
    else rest[k] = v;
  }
  return [mat, rest as Omit<T, keyof LiquidGlassMaterial>];
}
