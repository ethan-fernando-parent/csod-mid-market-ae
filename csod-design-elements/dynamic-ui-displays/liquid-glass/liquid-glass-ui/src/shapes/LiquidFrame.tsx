import { forwardRef, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { LiquidShape, type LiquidShapeProps } from './LiquidShape.tsx';
import { extractEdgeColor, rgbCss, type RGB } from '../core/color.ts';

export interface LiquidFrameProps extends Omit<LiquidShapeProps, 'refract' | 'children'> {
  /** Image or video URL. */
  src?: string;
  alt?: string;
  /** Default: inferred from the file extension. */
  media?: 'image' | 'video';
  poster?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  /** Needed for colour extraction from another origin (the server must send CORS headers). */
  crossOrigin?: '' | 'anonymous' | 'use-credentials';
  objectFit?: 'cover' | 'contain';
  /** CSS aspect-ratio when no height is given. Default '4 / 3'. */
  aspectRatio?: string;
  /** Bleed the media's dominant edge colour into the rim and drop shadow. Default true. */
  extractColor?: boolean;
  /** Called when the edge colour changes. */
  onEdgeColor?: (rgb: RGB) => void;
  /** Custom media instead of src (e.g. a <canvas>). Colour extraction then reads the first img/video/canvas inside. */
  children?: ReactNode;
}

const VIDEO_EXT = /\.(mp4|webm|ogv|mov|m4v)(\?|#|$)/i;

/**
 * Image and video holder. The SDF map has exactly zero displacement in the flat interior,
 * so the optical centre stays crystal clear, while the bevel magnifies and splits colours
 * prismatically at the border (dispersion). The dominant colour of the media's outer
 * pixels tints the inner rim glow, the outer glow and the drop shadow. It is re-sampled
 * as a video plays.
 */
export const LiquidFrame = forwardRef<HTMLElement, LiquidFrameProps>(function LiquidFrame(
  {
    src, alt = '', media, poster, autoPlay, loop, muted, crossOrigin, objectFit = 'cover', aspectRatio = '4 / 3',
    extractColor = true, onEdgeColor, children, style,
    refraction = 0.9, dispersion = 0.35, opacity = 0, glowIntensity = 0.35, reflection = 0.7, shape = 'squircle', radius = 28,
    ...props
  },
  ref,
) {
  const box = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState<RGB | null>(null);
  const kind = media ?? (src && VIDEO_EXT.test(src) ? 'video' : 'image');

  const sample = useCallback(() => {
    if (!extractColor || !box.current) return;
    const el = box.current.querySelector('img, video, canvas') as HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null;
    if (!el) return;
    const c = extractEdgeColor(el);
    if (c) setEdge(prev => (prev && prev.every((v, i) => Math.abs(v - c[i]) < 6) ? prev : c));
  }, [extractColor]);

  useEffect(() => { if (edge) onEdgeColor?.(edge); }, [edge, onEdgeColor]);

  // custom canvas children: sample after mount and periodically
  useEffect(() => {
    if (!children || !extractColor) return;
    const t = setTimeout(sample, 50);
    const iv = setInterval(sample, 1000);
    return () => { clearTimeout(t); clearInterval(iv); };
  }, [children, extractColor, sample]);

  // video: re-sample while playing (at most every 700 ms)
  const lastVideoSample = useRef(0);
  const onTime = () => { const now = performance.now(); if (now - lastVideoSample.current > 700) { lastVideoSample.current = now; sample(); } };

  const tint = edge ? rgbCss(edge) : 'rgb(26,32,44)';
  const mediaStyle = { display: 'block', width: '100%', height: '100%', objectFit } as const;

  return (
    <LiquidShape
      ref={ref}
      refract="content"
      shape={shape}
      radius={radius}
      refraction={refraction}
      dispersion={dispersion}
      opacity={opacity}
      reflection={reflection}
      glowIntensity={glowIntensity}
      glowColor={edge ? rgbCss(edge) : '#ffffff'}
      shadowColor={tint}
      style={{ aspectRatio: props.height ? undefined : aspectRatio, ...style }}
      {...props}
    >
      <div ref={box} style={{ width: '100%', height: '100%' }}>
        {children ?? (kind === 'video'
          ? <video src={src} poster={poster} autoPlay={autoPlay} loop={loop} muted={muted ?? autoPlay} playsInline crossOrigin={crossOrigin}
              onLoadedData={sample} onTimeUpdate={onTime} style={mediaStyle} />
          : <img src={src} alt={alt} crossOrigin={crossOrigin} onLoad={sample} style={mediaStyle} draggable={false} />)}
      </div>
    </LiquidShape>
  );
});
