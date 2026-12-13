import { forwardRef, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { LiquidShape, type LiquidShapeProps } from './LiquidShape.tsx';
import { useMaterial } from '../core/material-context.tsx';
import { useIsoLayoutEffect, useSpring } from '../core/hooks.ts';

export interface DirNode {
  id: string;
  name: string;
  children?: DirNode[];
  icon?: ReactNode;
}

export interface LiquidDirectoryProps extends Omit<LiquidShapeProps, 'children' | 'height' | 'onSelect'> {
  tree: DirNode[];
  /** Uncontrolled: folders open initially. */
  defaultExpanded?: string[];
  /** Controlled: open folders. */
  expanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selected?: string | null;
  onSelect?: (node: DirNode) => void;
  /** Accessible name of the tree. */
  label?: string;
  /** Accent for focus rings. */
  accentColor?: string;
}

const FolderIcon = () => (
  <svg className="lg-dir-ico" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" opacity=".85" d="M1.5 3.5A1.5 1.5 0 0 1 3 2h3.2l1.5 1.6H13A1.5 1.5 0 0 1 14.5 5v7A1.5 1.5 0 0 1 13 13.5H3A1.5 1.5 0 0 1 1.5 12z" /></svg>
);
const FileIcon = () => (
  <svg className="lg-dir-ico" viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".8" d="M4 1.8h5.2L12.4 5v9.2H4z M9 1.8V5.2h3.4" /></svg>
);
const Chevron = () => (
  <span className="lg-dir-chev" aria-hidden="true"><svg width="8" height="10" viewBox="0 0 8 10"><path d="M1.5 1l5 4-5 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
);

/** Visible nodes in display order, with parent links (for keyboard navigation). */
function flatten(nodes: DirNode[], open: Set<string>, parent: string | null = null, out: { node: DirNode; parent: string | null }[] = []) {
  for (const n of nodes) {
    out.push({ node: n, parent });
    if (n.children && open.has(n.id)) flatten(n.children, open, n.id, out);
  }
  return out;
}

/**
 * Collapsible folder / file tree in glass. Expanding or collapsing a folder springs the
 * glass silhouette to the new height (stiffness / damping / elasticity from the material),
 * with the bevel map redrawn at draft resolution while it moves and at full resolution once
 * it settles. Child rows materialise in, going from blurred and scaled down to sharp, one after another.
 * Keyboard: Up/Down to move, Right to open or step in, Left to close or step out,
 * Home/End, and Enter/Space to select or toggle.
 */
export const LiquidDirectory = forwardRef<HTMLElement, LiquidDirectoryProps>(function LiquidDirectory(
  { tree, defaultExpanded = [], expanded, onExpandedChange, selected, onSelect, label = 'Files', accentColor = '#FA4616', padding = 10, style, ...props },
  ref,
) {
  const m = useMaterial(props);
  const [innerOpen, setInnerOpen] = useState(() => new Set(defaultExpanded));
  const open = useMemo(() => (expanded ? new Set(expanded) : innerOpen), [expanded, innerOpen]);
  const [focusId, setFocusId] = useState<string | null>(tree[0]?.id ?? null);
  const [sel, setSel] = useState<string | null>(selected ?? null);
  useEffect(() => { if (selected !== undefined) setSel(selected); }, [selected]);

  const setOpen = useCallback((next: Set<string>) => {
    if (!expanded) setInnerOpen(next);
    onExpandedChange?.([...next]);
  }, [expanded, onExpandedChange]);
  const toggle = useCallback((id: string) => {
    const next = new Set(open);
    if (next.has(id)) next.delete(id); else next.add(id);
    setOpen(next);
  }, [open, setOpen]);

  // Measure the natural height of the list and spring the glass to it.
  const listRef = useRef<HTMLUListElement>(null);
  const [natural, setNatural] = useState(0);
  useIsoLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const read = () => setNatural(el.scrollHeight);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const target = natural + padding * 2;
  // elasticity lowers damping a little for a livelier settle
  const h = useSpring(target, { stiffness: m.stiffness, damping: m.damping * (1 - 0.35 * m.elasticity) });
  const height = natural ? Math.max(padding * 2, h.value) : undefined;

  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const visible = useMemo(() => flatten(tree, open), [tree, open]);
  const focusRow = (id: string) => { setFocusId(id); requestAnimationFrame(() => rowRefs.current.get(id)?.focus()); };

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = visible.findIndex(v => v.node.id === focusId);
    if (i < 0) return;
    const { node, parent } = visible[i];
    const isDir = !!node.children;
    const keys: Record<string, () => void> = {
      ArrowDown: () => visible[i + 1] && focusRow(visible[i + 1].node.id),
      ArrowUp: () => visible[i - 1] && focusRow(visible[i - 1].node.id),
      Home: () => focusRow(visible[0].node.id),
      End: () => focusRow(visible[visible.length - 1].node.id),
      ArrowRight: () => { if (isDir && !open.has(node.id)) toggle(node.id); else if (isDir && node.children!.length) focusRow(node.children![0].id); },
      ArrowLeft: () => { if (isDir && open.has(node.id)) toggle(node.id); else if (parent) focusRow(parent); },
    };
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
  };

  const activate = (node: DirNode) => {
    setFocusId(node.id);
    if (node.children) toggle(node.id);
    else { setSel(node.id); onSelect?.(node); }
  };

  return (
    <LiquidShape
      ref={ref}
      padding={padding}
      height={height}
      style={{ ['--lg-accent' as string]: accentColor, ...style }}
      contentStyle={{ height: 'auto', overflow: 'hidden' }}
      {...props}
    >
      <ul ref={listRef} className="lg-dir" role="tree" aria-label={label} onKeyDown={onKey} style={{ ['--lg-row-radius' as string]: '10px' }}>
        {tree.map((n, i) => (
          <DirItem key={n.id} node={n} index={i} depth={1} open={open} sel={sel} focusId={focusId} rowRefs={rowRefs.current} onActivate={activate} onFocusRow={setFocusId} />
        ))}
      </ul>
    </LiquidShape>
  );
});

function DirItem({ node, index, depth, open, sel, focusId, rowRefs, onActivate, onFocusRow }: {
  node: DirNode; index: number; depth: number; open: Set<string>; sel: string | null; focusId: string | null;
  rowRefs: Map<string, HTMLButtonElement>; onActivate: (n: DirNode) => void; onFocusRow: (id: string) => void;
}) {
  const isDir = !!node.children;
  const isOpen = isDir && open.has(node.id);
  // keep children mounted briefly while they dematerialise
  const [render, setRender] = useState(isOpen);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (isOpen) { setRender(true); setLeaving(false); return; }
    if (!render) return;
    setLeaving(true);
    const t = setTimeout(() => { setRender(false); setLeaving(false); }, 200);
    return () => clearTimeout(t);
  }, [isOpen]);

  return (
    <li className="lg-dir-item lg-dir-in" role="treeitem" aria-expanded={isDir ? isOpen : undefined} aria-selected={sel === node.id}
      aria-level={depth} style={{ ['--i' as string]: index }}>
      <button
        type="button"
        ref={el => { if (el) rowRefs.set(node.id, el); else rowRefs.delete(node.id); }}
        className="lg-dir-row"
        tabIndex={focusId === node.id ? 0 : -1}
        aria-selected={sel === node.id}
        onClick={() => onActivate(node)}
        onFocus={() => onFocusRow(node.id)}
      >
        {isDir ? <Chevron /> : <span className="lg-dir-chev" />}
        {node.icon ?? (isDir ? <FolderIcon /> : <FileIcon />)}
        <span className="lg-dir-name">{node.name}</span>
      </button>
      {isDir && render && (
        <ul className={'lg-dir' + (leaving ? ' lg-dir-out' : '')} role="group">
          {node.children!.map((c, i) => (
            <DirItem key={c.id} node={c} index={i} depth={depth + 1} open={open} sel={sel} focusId={focusId} rowRefs={rowRefs} onActivate={onActivate} onFocusRow={onFocusRow} />
          ))}
        </ul>
      )}
    </li>
  );
}
