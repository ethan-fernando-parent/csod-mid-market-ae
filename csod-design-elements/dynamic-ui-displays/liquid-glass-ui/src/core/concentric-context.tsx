import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { concentricRadius, DEFAULT_RADIUS } from './geometry.ts';

/**
 * Concentric Radius Context.
 *
 * Every Liquid Glass surface publishes its corner radius and the padding between its
 * edge and its content. A nested surface that has no explicit radius derives its own:
 *
 *   innerRadius = Math.max(0, outerRadius - padding)
 *
 * so the corners of nested glass stay concentric (a constant gap all the way round),
 * however deep the nesting goes and whatever shape the parent is.
 */
export interface ConcentricValue {
  /** Corner radius of the enclosing glass, px. */
  radius: number;
  /** Gap between the enclosing glass's edge and its content, px. */
  padding: number;
}

const ConcentricContext = createContext<ConcentricValue | null>(null);

export function ConcentricProvider({ radius, padding, children }: ConcentricValue & { children?: ReactNode }) {
  const value = useMemo(() => ({ radius, padding }), [radius, padding]);
  return <ConcentricContext.Provider value={value}>{children}</ConcentricContext.Provider>;
}

/** The enclosing surface's radius and padding, or null at the top level. */
export function useConcentricContext(): ConcentricValue | null {
  return useContext(ConcentricContext);
}

/**
 * Radius for a surface: an explicit value wins; otherwise it is concentric with the parent;
 * at the top level it is `fallback`.
 */
export function useConcentricRadius(explicit?: number, fallback = DEFAULT_RADIUS): number {
  const ctx = useContext(ConcentricContext);
  if (explicit !== undefined) return explicit;
  if (ctx) return concentricRadius(ctx.radius, ctx.padding);
  return fallback;
}
