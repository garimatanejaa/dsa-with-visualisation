import { Cells, Chips, type Tone } from './parts';

/** One drawable piece of a dry-run state string. */
export type Piece =
  | { kind: 'cells'; label: string; values: string[] }
  | { kind: 'map'; label: string; items: string[] }
  | { kind: 'groups'; groups: string[][] }
  | { kind: 'var'; label: string; value: string }
  | { kind: 'text'; text: string };

const TOKEN = /^[-−+]?(\d+(\.\d+)?|∞|_|[A-Za-z]|true|false|T|F|#|\.)$/;

/** Split on commas and semicolons that are not inside brackets. */
function topSplit(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
    if ((ch === ',' || ch === ';') && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function listTokens(s: string): string[] | null {
  const t = s.trim().replace(/^\[|\]$/g, '').trim();
  if (!t) return null;
  const parts = t.split(/[\s,]+/).filter(Boolean);
  if (parts.length < 2 || parts.length > 24) return null;
  if (!parts.every((p) => TOKEN.test(p))) return null;
  // Letters count as cells only in an all-letter row (a grid or a string).
  const letters = parts.filter((p) => /^[A-Za-z]$/.test(p)).length;
  return letters === 0 || letters === parts.length ? parts : null;
}

function piece(seg: string): Piece {
  const s = seg.trim();
  if (/^[-−+]?\d+(\.\d+)?$|^(true|false|YES|NO|Yes|No)$/.test(s)) return { kind: 'var', label: 'value', value: s };
  // {a:b, c:d} or {1,2,3}
  const mm = s.match(/^(.{0,24}?)\s*[=:]?\s*\{(.*)\}$/);
  if (mm) {
    const inner = mm[2].trim();
    const items = inner ? topSplit(inner).map((x) => x.replace(/\s*:\s*/, ' → ')) : [];
    return { kind: 'map', label: mm[1].trim(), items };
  }
  const whole = listTokens(s);
  if (whole) return { kind: 'cells', label: '', values: whole };
  // "label = 1 2 3", "stack 7 3", "dp: [0, 1, 1]"
  const lm = s.match(/^([A-Za-z][\w'’.[\]()]{0,20}(?: [a-z][\w']{0,12})?)\s*(=|:|is)?\s*(.+)$/);
  if (lm) {
    const vals = listTokens(lm[3]);
    if (vals) return { kind: 'cells', label: lm[1], values: vals };
    if (lm[3].length <= 18 && !/\s→\s/.test(lm[3])) return { kind: 'var', label: lm[1], value: lm[3] };
  }
  return { kind: 'text', text: s };
}

export function parseState(state: string): Piece[] {
  if (!state || !state.trim()) return [];
  // "label = 1, 2, 3" or "1, 2, 3": one row of cells.
  const whole = piece(state);
  if (whole.kind === 'cells') return [whole];
  // "0 | 0 2 1 1 | 2": one array split into regions.
  if (state.includes(' | ')) {
    const groups = state.split(' | ').map((g) => g.trim().split(/\s+/).filter(Boolean));
    if (groups.length <= 4 && groups.every((g) => g.length >= 1 && g.length <= 16 && g.every((t) => /^[-−]?\d+$|^_$/.test(t))))
      return [{ kind: 'groups', groups }];
    const rows = state.split(' | ').map(piece);
    if (rows.every((r) => r.kind === 'cells')) return rows;
  }
  const segs = topSplit(state);
  const ps = segs.map(piece);
  // A plain sentence split on commas reads better whole.
  if (ps.length > 1 && ps.every((p) => p.kind === 'text')) return [{ kind: 'text', text: state.trim() }];
  return ps;
}

export function StateView({ state, prev, note }: { state: string; prev?: string; note?: string }) {
  const ps = parseState(state);
  if (!ps.length) return <div className="sv-text">{note ?? '—'}</div>;
  const before = prev ? parseState(prev) : [];
  const findPrev = (label: string, kind: Piece['kind']) => before.find((b) => b.kind === kind && 'label' in b && b.label === label);
  const vars = ps.filter((p): p is Extract<Piece, { kind: 'var' }> => p.kind === 'var');
  return (
    <div className="sv">
      {ps.map((p, k) => {
        if (p.kind === 'cells') {
          const old = findPrev(p.label, 'cells') as Extract<Piece, { kind: 'cells' }> | undefined;
          const tone: Record<number, Tone> = {};
          p.values.forEach((v, i) => {
            if (!old) return;
            if (old.values[i] !== v) tone[i] = 'cur';
          });
          return <Cells key={k} label={p.label || undefined} values={p.values} tone={tone} showIndex={p.values.length > 2} />;
        }
        if (p.kind === 'map') {
          const old = findPrev(p.label, 'map') as Extract<Piece, { kind: 'map' }> | undefined;
          const tone: Record<number, Tone> = {};
          p.items.forEach((it, i) => {
            if (old && !old.items.includes(it)) tone[i] = 'pick';
          });
          return <Chips key={k} label={p.label || (p.items.some((x) => x.includes('→')) ? 'map' : 'set')} items={p.items} tone={tone} empty="empty" />;
        }
        if (p.kind === 'groups') {
          const flatOld = before.length === 1 && before[0].kind === 'groups' ? before[0].groups.flat() : null;
          let at = 0;
          return (
            <div key={k} className="sv-groups">
              {p.groups.map((g, gi) => {
                const tone: Record<number, Tone> = {};
                g.forEach((v, i) => {
                  if (flatOld && flatOld[at + i] !== v) tone[i] = 'cur';
                });
                at += g.length;
                return (
                  <div key={gi} className="sv-group">
                    <Cells values={g} tone={tone} showIndex={false} />
                  </div>
                );
              })}
            </div>
          );
        }
        if (p.kind === 'text') return <div key={k} className="sv-text">{p.text}</div>;
        return null;
      })}
      {vars.length > 0 && (
        <div className="sv-vars">
          {vars.map((v, i) => {
            const old = findPrev(v.label, 'var') as Extract<Piece, { kind: 'var' }> | undefined;
            const changed = !old || old.value !== v.value;
            return (
              <span key={i} className={`sv-var ${changed && prev !== undefined ? 'sv-changed' : ''}`}>
                <span className="sv-k">{v.label}</span>
                <span className="sv-v">{v.value}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Input lines: numeric rows become cells, everything else stays text. */
export function InputView({ input }: { input: string }) {
  const lines = input.split('\n');
  return (
    <div className="sv">
      {lines.map((ln, k) => {
        const toks = ln.trim().split(/\s+/).filter(Boolean);
        const numeric = toks.length >= 3 && toks.length <= 24 && toks.every((t) => /^-?\d+$/.test(t));
        return numeric ? <Cells key={k} values={toks} showIndex={false} /> : <pre key={k} className="sv-line">{ln}</pre>;
      })}
    </div>
  );
}
