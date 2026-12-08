/**
 * Component CSS, injected once on first use so the library works without a CSS import.
 * The same rules ship as src/styles/liquid-glass.css for projects that prefer a stylesheet
 * (call setAutoInjectStyles(false) first).
 */
export const LIQUID_GLASS_CSS = `
.lg-shape{position:relative;isolation:isolate;box-sizing:border-box}
.lg-layer{position:absolute;inset:0;pointer-events:none;border-radius:inherit}
.lg-content{position:relative;z-index:1;box-sizing:border-box;height:100%}
.lg-shape[data-lg-pressable]{cursor:pointer;touch-action:manipulation}
.lg-shape:focus-visible{outline:none}
.lg-shape:focus-visible>.lg-focus{opacity:1}
.lg-focus{opacity:0;transition:opacity .2s}

@keyframes lg-materialize{from{opacity:0;filter:blur(8px);transform:translateY(-4px) scale(.96)}to{opacity:1;filter:blur(0);transform:none}}
@keyframes lg-dematerialize{from{opacity:1;filter:blur(0);transform:none}to{opacity:0;filter:blur(6px);transform:translateY(-3px) scale(.97)}}

.lg-dir{list-style:none;margin:0;padding:0}
.lg-dir .lg-dir{padding-left:18px}
.lg-dir-item{display:block}
.lg-dir-row{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;font:inherit;color:inherit;text-align:left;padding:7px 10px;border-radius:var(--lg-row-radius,10px);cursor:pointer;transition:background .2s}
.lg-dir-row:hover{background:rgba(255,255,255,.35)}
.lg-dir-row:focus-visible{outline:2px solid var(--lg-accent,#FA4616);outline-offset:-2px}
.lg-dir-row[aria-selected=true]{background:rgba(255,255,255,.55)}
.lg-dir-chev{width:14px;flex:none;display:inline-grid;place-items:center;transition:transform .35s cubic-bezier(.22,1,.36,1);opacity:.7}
.lg-dir-item[aria-expanded=true]>.lg-dir-row .lg-dir-chev{transform:rotate(90deg)}
.lg-dir-ico{width:16px;height:16px;flex:none}
.lg-dir-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lg-dir-in{animation:lg-materialize .42s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i,0) * 28ms)}
.lg-dir-out{animation:lg-dematerialize .22s ease-in both}

.lg-toggle{display:inline-flex;align-items:center;gap:12px;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none;font:inherit;color:inherit;background:none;border:0;padding:4px}
.lg-toggle[aria-disabled=true]{cursor:not-allowed;opacity:.5}
.lg-toggle:focus-visible{outline:2px solid var(--lg-accent,#FA4616);outline-offset:3px;border-radius:999px}

@media (prefers-reduced-motion:reduce){.lg-dir-in,.lg-dir-out{animation:none}}
`;

let injected = false;
let auto = true;

/** Turn off automatic <style> injection (when you import liquid-glass-ui/styles.css yourself). */
export function setAutoInjectStyles(on: boolean) { auto = on; }

export function ensureStyles() {
  if (injected || !auto || typeof document === 'undefined') return;
  injected = true;
  const s = document.createElement('style');
  s.setAttribute('data-liquid-glass-ui', '');
  s.textContent = LIQUID_GLASS_CSS;
  document.head.appendChild(s);
}
