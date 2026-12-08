/**
 * liquid-glass-ui v2: Liquid Glass for React with SDF-accurate refraction for any shape.
 */

// semantic shape archetypes
export { LiquidShape, LiquidFilter, type LiquidShapeProps } from './shapes/LiquidShape.tsx';
export { LiquidBlock, sampleBackdrop, type LiquidBlockProps } from './shapes/LiquidBlock.tsx';
export { LiquidFrame, type LiquidFrameProps } from './shapes/LiquidFrame.tsx';
export { LiquidDirectory, type LiquidDirectoryProps, type DirNode } from './shapes/LiquidDirectory.tsx';
export { LiquidToggle, type LiquidToggleProps } from './shapes/LiquidToggle.tsx';

// material
export { DEFAULT_MATERIAL, BRAND, MATERIAL_KEYS, resolveMaterial, type LiquidGlassMaterial } from './core/material.ts';
export { LiquidGlassProvider, useMaterial } from './core/material-context.tsx';

// concentric radii
export { ConcentricProvider, useConcentricContext, useConcentricRadius, type ConcentricValue } from './core/concentric-context.tsx';

// SDF bevel engine and geometry
export {
  generateBevelMap, computeBevelField, autoBevel, autoShadow, refractedShift, svgPathRasterizer,
  type BevelOptions, type BevelField, type BevelMap, type ShadowSpec,
} from './core/sdf-bevel-generator.ts';
export {
  concentricRadius, resolveRadius, shapePath, shapePolygon, sdRoundedRect, sdCircle, analyticSDF, hasAnalyticSDF,
  rasterizePolygon, customPathTransform, DEFAULT_RADIUS, DEFAULT_SQUIRCLE_EXPONENT, DEFAULT_SUPERELLIPSE_EXPONENT,
  type ShapeKind, type ShapeSpec, type Point,
} from './core/geometry.ts';
export { signedDistanceFromMask, squaredEDT } from './core/edt.ts';

// motion, colour, support, export
export { Spring, dampingRatio, stretchFromVelocity, type SpringConfig } from './core/spring.ts';
export { useSpring, useSpringDriver } from './core/hooks.ts';
export { extractEdgeColor, dominantEdgeColor, luminance, type RGB } from './core/color.ts';
export { supportsSvgBackdropFilter, resolveRenderMode, setRenderModeOverride, type RenderMode } from './core/support.ts';
export { toJSX, toCSSTokens, type ExportConfig, type Archetype } from './core/export.ts';
export { setAutoInjectStyles, LIQUID_GLASS_CSS } from './core/styles.ts';
