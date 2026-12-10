import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { resolveMaterial, type LiquidGlassMaterial } from './material.ts';

const MaterialContext = createContext<Partial<LiquidGlassMaterial>>({});

/**
 * Sets default material values for every Liquid Glass component below it.
 * Props on a component still win. Providers nest and merge.
 */
export function LiquidGlassProvider({ material, children }: { material: Partial<LiquidGlassMaterial>; children?: ReactNode }) {
  const parent = useContext(MaterialContext);
  const value = useMemo(() => ({ ...parent, ...material }), [parent, material]);
  return <MaterialContext.Provider value={value}>{children}</MaterialContext.Provider>;
}

/** Resolve a component's material: its props, then the nearest provider, then the defaults. */
export function useMaterial(props: Partial<LiquidGlassMaterial>): LiquidGlassMaterial {
  const inherited = useContext(MaterialContext);
  return resolveMaterial(props, inherited);
}
