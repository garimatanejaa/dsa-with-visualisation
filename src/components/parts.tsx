import type { ReactNode } from 'react';

export type Tone = 'cur' | 'cmp' | 'ok' | 'bad' | 'win' | 'dim' | 'pick' | 'muted' | undefined;

export interface Ptr {
  name: string;
  idx: number;
  color?: 'a' | 'b' | 'c' | 'd';
}

function PtrRow({ n, pointers }: { n: number; pointers: Ptr[] }) {
  if (!pointers.length) return null;
  return (
    <div className="ptr-row">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="ptr-slot">
          {pointers
            .filter((p) => p.idx === i)
            .map((p) => (
              <span key={p.name} className={`ptr ptr-${p.color ?? 'a'}`}>
                <span className="ptr-caret">▲</span>
                {p.name}
              </span>
            ))}
        </div>
      ))}
    </div>
  );
}

export function Cells({
  values,
  tone = {},
  pointers = [],
  showIndex = true,
  label,
}: {
  values: (number | string)[];
  tone?: Record<number, Tone>;
  pointers?: Ptr[];
  showIndex?: boolean;
  label?: string;
}) {
  return (
    <div className="cells-wrap">
      {label && <div className="viz-label">{label}</div>}
      <div className="cells-scroll">
        <div className="cells" style={{ ['--n' as string]: values.length }}>
          <div className="cell-row">
            {values.map((v, i) => (
              <div key={i} className={`cell t-${tone[i] ?? 'none'}`}>
                {v}
              </div>
            ))}
          </div>
          {showIndex && (
            <div className="idx-row">
              {values.map((_, i) => (
                <div key={i} className="idx">
                  {i}
                </div>
              ))}
            </div>
          )}
          <PtrRow n={values.length} pointers={pointers} />
        </div>
      </div>
    </div>
  );
}

export function Bars({
  values,
  tone = {},
  pointers = [],
  water,
  height = 180,
}: {
  values: number[];
  tone?: Record<number, Tone>;
  pointers?: Ptr[];
  water?: number[];
  height?: number;
}) {
  const max = Math.max(1, ...values.map((v, i) => v + (water?.[i] ?? 0)));
  return (
    <div className="cells-scroll">
      <div className="bars-wrap" style={{ ['--n' as string]: values.length }}>
        <div className="bars" style={{ height }}>
          {values.map((v, i) => (
            <div key={i} className="bar-col">
              {water && water[i] > 0 && (
                <div className="bar-water" style={{ height: `${(water[i] / max) * 100}%` }}>
                  <span>{water[i]}</span>
                </div>
              )}
              <div className={`bar t-${tone[i] ?? 'none'}`} style={{ height: `${Math.max(2, (Math.max(0, v) / max) * 100)}%` }}>
                <span className="bar-val">{v}</span>
              </div>
            </div>
          ))}
        </div>
        <PtrRow n={values.length} pointers={pointers} />
      </div>
    </div>
  );
}

export function StackView({ items, label, tone = {}, empty = 'empty' }: { items: (number | string)[]; label: string; tone?: Record<number, Tone>; empty?: string }) {
  return (
    <div className="stack-view">
      <div className="viz-label">{label}</div>
      <div className="stack">
        {items.length === 0 && <div className="stack-empty">{empty}</div>}
        {[...items].reverse().map((v, ri) => {
          const i = items.length - 1 - ri;
          return (
            <div key={i} className={`stack-item t-${tone[i] ?? 'none'}`}>
              {v}
              {ri === 0 && <span className="stack-top">top</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Chips({ items, label, empty = '—', tone = {} }: { items: (number | string)[]; label: string; empty?: string; tone?: Record<number, Tone> }) {
  return (
    <div className="chips-wrap">
      <span className="viz-label">{label}</span>
      <div className="chips">
        {items.length === 0 ? (
          <span className="chip-empty">{empty}</span>
        ) : (
          items.map((v, i) => (
            <span key={i} className={`chip t-${tone[i] ?? 'none'}`}>
              {v}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export interface TNode {
  id: number | string;
  label: string | number;
  x: number;
  y: number;
  sub?: string;
}

export function GraphSvg({
  nodes,
  edges,
  tone = {},
  edgeTone = {},
  directed,
  width,
  height,
  r = 18,
}: {
  nodes: TNode[];
  edges: { a: number | string; b: number | string; w?: number | string; key?: string }[];
  tone?: Record<string, Tone>;
  edgeTone?: Record<string, Tone>;
  directed?: boolean;
  width: number;
  height: number;
  r?: number;
}) {
  const pos = new Map(nodes.map((n) => [String(n.id), n]));
  return (
    <svg className="graph-svg" viewBox={`0 0 ${width} ${height}`} role="img">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
        </marker>
      </defs>
      {edges.map((e) => {
        const A = pos.get(String(e.a));
        const B = pos.get(String(e.b));
        if (!A || !B) return null;
        const key = e.key ?? `${e.a}-${e.b}`;
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const len = Math.hypot(dx, dy) || 1;
        const x1 = A.x + (dx / len) * r;
        const y1 = A.y + (dy / len) * r;
        const x2 = B.x - (dx / len) * (r + (directed ? 3 : 0));
        const y2 = B.y - (dy / len) * (r + (directed ? 3 : 0));
        const t = edgeTone[key];
        return (
          <g key={key} className={`edge t-${t ?? 'none'}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={directed ? 'url(#arrow)' : undefined} />
            {e.w !== undefined && (
              <g>
                <rect x={(A.x + B.x) / 2 - 10} y={(A.y + B.y) / 2 - 9} width={20} height={18} rx={5} className="edge-w-bg" />
                <text x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 + 4} className="edge-w">
                  {e.w}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {nodes.map((n) => (
        <g key={n.id} className={`node t-${tone[String(n.id)] ?? 'none'}`}>
          <circle cx={n.x} cy={n.y} r={r} />
          <text x={n.x} y={n.y + 5} className="node-label">
            {n.label}
          </text>
          {n.sub !== undefined && (
            <text x={n.x} y={n.y + r + 15} className="node-sub">
              {n.sub}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`viz-panel ${className}`}>{children}</div>;
}

/** Lay out a binary tree stored as an array (heap order) or as explicit nodes. */
export function layoutHeap(n: number, width: number, levelH = 62) {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const depth = Math.floor(Math.log2(i + 1));
    const first = 2 ** depth - 1;
    const slot = i - first;
    const count = 2 ** depth;
    out.push({ x: ((slot + 0.5) / count) * width, y: 30 + depth * levelH });
  }
  return out;
}
