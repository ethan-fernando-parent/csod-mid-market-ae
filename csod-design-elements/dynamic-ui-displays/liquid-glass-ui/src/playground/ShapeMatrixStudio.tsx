import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LiquidShape } from '../shapes/LiquidShape.tsx';
import { LiquidBlock } from '../shapes/LiquidBlock.tsx';
import { LiquidFrame } from '../shapes/LiquidFrame.tsx';
import { LiquidDirectory } from '../shapes/LiquidDirectory.tsx';
import { LiquidToggle } from '../shapes/LiquidToggle.tsx';
import { LiquidGlassProvider } from '../core/material-context.tsx';
import { DEFAULT_MATERIAL, BRAND, type LiquidGlassMaterial } from '../core/material.ts';
import { autoBevel } from '../core/sdf-bevel-generator.ts';
import { resolveRenderMode } from '../core/support.ts';
import { toCSSTokens, toJSX, type Archetype, type ExportConfig } from '../core/export.ts';
import type { ShapeKind } from '../core/geometry.ts';
import { CUSTOM_PRESETS, DEMO_TREE, makeScene, type Scene } from './demo-assets.ts';

const TABS: { id: Archetype; label: string; blurb: string }[] = [
  { id: 'block', label: 'Content Block', blurb: 'A content container whose veil and ink adapt to what scrolls behind it.' },
  { id: 'frame', label: 'Image Frame', blurb: 'A clear optical centre with a magnifying, prismatic rim. The image’s edge colour bleeds into the rim and shadow.' },
  { id: 'directory', label: 'Directory Tree', blurb: 'Open and close folders: the glass outline springs to its new height while rows materialise in.' },
  { id: 'toggle', label: 'Toggle', blurb: 'Drag the thumb: it lifts into a magnifying lens, stretches with velocity and lights the track.' },
  { id: 'dock', label: 'Dock Pill', blurb: 'A floating control bar. Nested glass derives concentric radii from its padding.' },
];

/** Per-archetype starting points. */
const PRESETS: Record<Archetype, { shape: ShapeKind; radius: number; exponent: number; material: Partial<LiquidGlassMaterial> }> = {
  block: { shape: 'squircle', radius: 36, exponent: 5, material: { opacity: 0.3, refraction: 0.7, blur: 3 } },
  frame: { shape: 'squircle', radius: 34, exponent: 5, material: { refraction: 0.9, reflection: 0.7, glowIntensity: 0.35, opacity: 0 } },
  directory: { shape: 'squircle', radius: 24, exponent: 5, material: { opacity: 0.38, refraction: 0.6, blur: 5, stiffness: 260, damping: 22 } },
  toggle: { shape: 'pill', radius: 999, exponent: 2, material: { refraction: 0.8, glowIntensity: 0.55, elasticity: 0.55, stiffness: 420, damping: 24 } },
  dock: { shape: 'pill', radius: 999, exponent: 2, material: { opacity: 0.34, refraction: 0.8, blur: 2 } },
};

const SHAPES: ShapeKind[] = ['squircle', 'superellipse', 'pill', 'circle', 'rect', 'custom'];

function readHash(): Archetype {
  const h = location.hash.replace('#', '') as Archetype;
  return TABS.some(t => t.id === h) ? h : 'block';
}

export function ShapeMatrixStudio() {
  const [tab, setTab] = useState<Archetype>(readHash);
  const [shape, setShape] = useState<ShapeKind>(PRESETS[tab].shape);
  const [radius, setRadius] = useState(PRESETS[tab].radius);
  const [exponent, setExponent] = useState(PRESETS[tab].exponent);
  const [preset, setPreset] = useState(0);
  const [customPath, setCustomPath] = useState(CUSTOM_PRESETS[0].path);
  const [lightAngle, setLightAngle] = useState(-45);
  const [bevel, setBevel] = useState<number | null>(null);
  const [material, setMaterial] = useState<LiquidGlassMaterial>({ ...DEFAULT_MATERIAL, ...PRESETS[tab].material });
  const [drift, setDrift] = useState(true);
  const [copied, setCopied] = useState('');
  const svg = useMemo(() => resolveRenderMode('auto') === 'svg', []);

  const choose = (t: Archetype) => {
    setTab(t);
    history.replaceState(null, '', '#' + t);
    const p = PRESETS[t];
    setShape(p.shape); setRadius(p.radius); setExponent(p.exponent); setBevel(null);
    setMaterial({ ...DEFAULT_MATERIAL, ...p.material });
  };
  useEffect(() => {
    const on = () => choose(readHash());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  const set = <K extends keyof LiquidGlassMaterial>(k: K, v: LiquidGlassMaterial[K]) => setMaterial(m => ({ ...m, [k]: v }));
  const custom = CUSTOM_PRESETS[preset];
  const shapeProps = {
    shape, radius, exponent,
    ...(shape === 'custom' ? { path: customPath, viewBox: custom.viewBox } : {}),
    bevelWidth: bevel ?? undefined, lightAngle,
  };
  const cfg: ExportConfig = { archetype: tab, shape, radius, exponent, path: shape === 'custom' ? customPath : undefined, viewBox: shape === 'custom' ? custom.viewBox : undefined, bevelWidth: bevel, lightAngle, material };
  const jsx = toJSX(cfg);
  const css = toCSSTokens(cfg, '.liquid-glass');
  const copy = async (what: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); } catch { setCopied('select and copy manually'); }
    setTimeout(() => setCopied(''), 1600);
  };

  return (
    <div className="studio">
      <header className="studio-head">
        <div>
          <span className="kick">liquid-glass-ui v2 · CSOD design elements</span>
          <h1>Shape Matrix Studio</h1>
        </div>
        <nav className="studio-tabs" role="tablist" aria-label="Shape archetype">
          {TABS.map(t => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => choose(t.id)}>{t.label}</button>
          ))}
        </nav>
        <span className={'badge ' + (svg ? 'ok' : 'warn')} title={svg ? 'backdrop-filter: url(#svg) is supported' : 'This browser drops SVG backdrop filters; showing the blur fallback'}>
          {svg ? 'True SDF refraction' : 'Fallback: blur (open in Chrome or Edge for refraction)'}
        </span>
      </header>

      <main className="studio-main">
        <Stage drift={drift}>
          <LiquidGlassProvider material={material}>
            <div className="stage-float" data-archetype={tab}>
              <Specimen tab={tab} shapeProps={shapeProps} />
            </div>
          </LiquidGlassProvider>
        </Stage>

        <aside className="studio-panel" aria-label="Controls">
          <p className="blurb">{TABS.find(t => t.id === tab)!.blurb}</p>

          {tab !== 'toggle' && (
            <Section title="Shape">
              <div className="chips" role="radiogroup" aria-label="Shape">
                {SHAPES.map(s => <button key={s} role="radio" aria-checked={shape === s} onClick={() => setShape(s)}>{s}</button>)}
              </div>
              {(shape === 'squircle' || shape === 'rect') && <Range label="Corner radius" unit="px" min={0} max={120} step={1} value={radius} onChange={setRadius} />}
              {(shape === 'squircle' || shape === 'superellipse') && <Range label="Superellipse exponent" min={2} max={12} step={0.1} value={exponent} onChange={setExponent} hint="2 = circular, 4 to 5 = Apple-like squircle, high = boxy" />}
              {shape === 'custom' && (
                <>
                  <label className="field">Preset
                    <select value={preset} onChange={e => { const i = +e.target.value; setPreset(i); setCustomPath(CUSTOM_PRESETS[i].path); }}>
                      {CUSTOM_PRESETS.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}
                    </select>
                  </label>
                  <label className="field">SVG path (viewBox {custom.viewBox.join(' ')})
                    <textarea rows={3} value={customPath} onChange={e => setCustomPath(e.target.value)} spellCheck={false} />
                  </label>
                </>
              )}
              <Range label="Light angle" unit="°" min={-180} max={180} step={1} value={lightAngle} onChange={setLightAngle} />
              <label className="check"><input type="checkbox" checked={bevel != null} onChange={e => setBevel(e.target.checked ? 24 : null)} /> Override bevel width (default: from area)</label>
              {bevel != null && <Range label="Bevel width" unit="px" min={2} max={120} step={1} value={bevel} onChange={setBevel} />}
            </Section>
          )}

          <Section title="Material">
            <label className="field row">Tint colour
              <span className="color"><input type="color" value={material.tintColor} onChange={e => set('tintColor', e.target.value)} /><code>{material.tintColor}</code>
                <button onClick={() => set('tintColor', '#ffffff')}>White</button><button onClick={() => set('tintColor', BRAND.orange)}>Orange</button><button onClick={() => set('tintColor', BRAND.slate)}>Slate</button></span>
            </label>
            <Range label="Opacity" min={0} max={1} step={0.01} value={material.opacity} onChange={v => set('opacity', v)} />
            <Range label="Refraction" min={-1} max={2} step={0.01} value={material.refraction} onChange={v => set('refraction', v)} hint="negative = concave" />
            <Range label="Blur" unit="px" min={0} max={24} step={0.5} value={material.blur} onChange={v => set('blur', v)} />
            <Range label="Reflection" min={0} max={1} step={0.01} value={material.reflection} onChange={v => set('reflection', v)} />
            <Range label="Glow intensity" min={0} max={1} step={0.01} value={material.glowIntensity} onChange={v => set('glowIntensity', v)} />
          </Section>

          <Section title="Motion">
            <Range label="Stiffness" min={40} max={1000} step={5} value={material.stiffness} onChange={v => set('stiffness', v)} />
            <Range label="Damping" min={2} max={80} step={0.5} value={material.damping} onChange={v => set('damping', v)} />
            <Range label="Elasticity" min={0} max={1} step={0.01} value={material.elasticity} onChange={v => set('elasticity', v)} />
            <label className="check"><input type="checkbox" checked={drift} onChange={e => setDrift(e.target.checked)} /> Animate background</label>
          </Section>

          <Section title="Export">
            <div className="export">
              <div className="ex-head"><b>JSX</b><button onClick={() => copy('JSX', jsx)}>Copy JSX</button></div>
              <pre><code>{jsx}</code></pre>
              <div className="ex-head"><b>CSS tokens</b><button onClick={() => copy('CSS', css)}>Copy CSS</button></div>
              <pre><code>{css}</code></pre>
              <button className="primary" onClick={() => copy('JSX + CSS', jsx + '\n\n/* tokens */\n' + css)}>Copy JSX + CSS</button>
              <span className="copied" aria-live="polite">{copied && `Copied ${copied}`}</span>
            </div>
          </Section>
        </aside>
      </main>
    </div>
  );
}

function Specimen({ tab, shapeProps }: { tab: Archetype; shapeProps: Record<string, unknown> }) {
  const [scene, setScene] = useState<Scene>('sunset');
  const img = useMemo(() => (typeof document === 'undefined' ? '' : makeScene(scene)), [scene]);
  const [on, setOn] = useState(true);
  const [edge, setEdge] = useState('');

  // round outlines (circle, custom marks) need a square box, with the copy kept inside the curve
  const round = shapeProps.shape === 'circle' || shapeProps.shape === 'custom';
  if (tab === 'block') return (
    <LiquidBlock {...shapeProps} padding={round ? 72 : 28} width={round ? 400 : 440} height={round ? 400 : undefined} contrast="auto"
      contentStyle={round ? { display: 'grid', alignContent: 'center', textAlign: 'center' } : undefined}>
      <span className="kick" style={{ color: 'inherit', opacity: 0.75 }}>LiquidBlock · contrast auto</span>
      <h2 style={{ margin: '6px 0 8px' }}>Legible over anything</h2>
      <p style={{ margin: 0 }}>The block samples what is behind it as the page scrolls. Light bands get dark ink on a white veil; dark and photo bands flip to white ink on a smoky veil.</p>
    </LiquidBlock>
  );
  if (tab === 'frame') return (
    <div className="frame-wrap">
      <LiquidFrame {...shapeProps} src={img} alt={`Procedural ${scene} landscape`} width={460} onEdgeColor={c => setEdge(`rgb(${c.join(',')})`)} />
      <div className="scene-pick" role="radiogroup" aria-label="Image">
        {(['sunset', 'ocean', 'meadow'] as Scene[]).map(s => <button key={s} role="radio" aria-checked={scene === s} onClick={() => setScene(s)}>{s}</button>)}
        {edge && <span className="edge"><i style={{ background: edge }} />edge colour {edge}</span>}
      </div>
    </div>
  );
  if (tab === 'directory') return <LiquidDirectory {...shapeProps} tree={DEMO_TREE} defaultExpanded={['design', 'd-lg']} width={320} label="Repository" />;
  if (tab === 'toggle') return (
    <div className="toggles">
      <LiquidShape shape="squircle" radius={28} padding={22} width={360}>
        <div className="toggle-row"><span>Audit simulation</span><LiquidToggle size="lg" checked={on} onCheckedChange={setOn} aria-label="Audit simulation" /></div>
        <div className="toggle-row"><span>Robotics savings</span><LiquidToggle defaultChecked aria-label="Robotics savings" /></div>
        <div className="toggle-row"><span>Compact</span><LiquidToggle size="sm" aria-label="Compact" /></div>
      </LiquidShape>
    </div>
  );
  // dock
  const icons = ['M4 10l8-6 8 6v9H4z', 'M4 6h16v12H4zM4 6l8 7 8-7', 'M12 3v18M3 12h18', 'M5 19V9m7 10V5m7 14v-7', 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z'];
  return (
    <LiquidShape {...shapeProps} padding={10} as="nav" aria-label="Dock" className="dock">
      <div className="dock-row">
        {icons.map((d, i) => (
          <LiquidShape key={i} as="button" shape="squircle" pressable tintColor="#ffffff" opacity={0.75} refraction={0.4} blur={0} reflection={0.7} glowIntensity={0}
            shadow={{ blur: 6, y: 2, opacity: 0.16 }} width={52} height={52} aria-label={['Home', 'Mail', 'Add', 'Stats', 'Profile'][i]} style={{ border: 0, padding: 0 }}>
            <svg viewBox="0 0 24 24" width="24" height="24" style={{ display: 'block', margin: '14px auto' }} aria-hidden="true"><path d={d} fill="none" stroke={BRAND.orange} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>
          </LiquidShape>
        ))}
      </div>
    </LiquidShape>
  );
}

/** Live dynamic background: drifting brand blobs plus a scrolling column of light, dark, orange and photo bands. */
function Stage({ children, drift }: { children: ReactNode; drift: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);
  const photo = useMemo(() => (typeof document === 'undefined' ? '' : makeScene('ocean', 900, 500)), []);
  useEffect(() => {
    if (!drift || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, last = performance.now(), dir = 1;
    const tick = (now: number) => {
      const el = scroller.current;
      if (el) {
        el.scrollTop += dir * (now - last) * 0.045;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) dir = -1;
        if (el.scrollTop <= 0) dir = 1;
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drift]);
  const words = 'Cornerstone · Liquid Glass · Refraction follows the true perimeter · ';
  return (
    <section className="stage" aria-label="Live preview">
      <div className="stage-scroll" ref={scroller}>
        <div className="band paper"><Blobs /><p className="big">{words.repeat(3)}</p><Stripes /></div>
        <div className="band slate"><p className="big light">{words.repeat(3)}</p><Grid /></div>
        <div className="band orange"><p className="big light">{words.repeat(3)}</p><Stripes light /></div>
        <div className="band photo" style={{ backgroundImage: `url(${photo})` }}><p className="big light">{words.repeat(2)}</p></div>
        <div className="band paper"><Blobs /><Grid dark /><p className="big">{words.repeat(3)}</p></div>
      </div>
      <div className="stage-overlay">{children}</div>
      <p className="stage-hint">autoBevel(300 × 200) = {autoBevel(300, 200).toFixed(1)} px · autoBevel(64 × 30) = {autoBevel(64, 30).toFixed(1)} px</p>
    </section>
  );
}

const Blobs = () => <div className="blobs" aria-hidden="true"><i /><i /><i /></div>;
const Stripes = ({ light }: { light?: boolean }) => <div className={'stripes' + (light ? ' light' : '')} aria-hidden="true" />;
const Grid = ({ dark }: { dark?: boolean }) => <div className={'grid' + (dark ? ' dark' : '')} aria-hidden="true" />;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="section"><h2>{title}</h2>{children}</section>;
}

function Range({ label, unit = '', min, max, step, value, onChange, hint }: {
  label: string; unit?: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void; hint?: string;
}) {
  return (
    <label className="range">
      <span className="range-top"><span>{label}</span><output>{Number.isInteger(step) ? value : value.toFixed(2)}{unit}</output></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)}
        style={{ ['--fill' as string]: `${((value - min) / (max - min)) * 100}%` }} />
      {hint && <small>{hint}</small>}
    </label>
  );
}
