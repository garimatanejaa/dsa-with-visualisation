import { Cells, StackView, type Ptr, type Tone } from '../components/parts';
import { marked, parseNums, randInts } from '../lib/marks';
import type { Frame, VizDef } from '../lib/types';

/* ---------------- Reverse a linked list ---------------- */

const rev = marked(`
ListNode reverse(ListNode head) {
    ListNode prev = null, curr = head;   //#init
    while (curr != null) {               //#loop
        ListNode next = curr.next;       //#next
        curr.next = prev;                //#link
        prev = curr;                     //#prev
        curr = next;                     //#curr
    }
    return prev;                         //#ret
}
`);

interface LF extends Frame {
  vals: number[];
  next: number[]; // index each node points to; -1 or n mean null
  prev: number;
  curr: number;
  nxt: number | null;
  changed: number;
}

export const reverseViz: VizDef = {
  id: 'reverse',
  title: 'Reverse a linked list',
  blurb: 'Three pointers walk the list. Each step saves next, flips one arrow backwards, then shifts prev and curr forward.',
  input: { label: 'List values', default: '1, 2, 3, 4, 5', random: () => randInts(5, 1, 99).join(', ') },
  code: rev.code,
  generate(input) {
    const vals = parseNums(input, 1, 7);
    if (typeof vals === 'string') return { frames: [], error: vals };
    const n = vals.length;
    const L = rev.L;
    const next = vals.map((_, i) => i + 1);
    let prev = -1;
    let curr = 0;
    let nxt: number | null = null;
    const frames: LF[] = [];
    const name = (k: number) => (k < 0 || k >= n ? 'null' : `node(${vals[k]})`);
    const push = (line: number, msg: string, changed = -1) =>
      frames.push({ line, msg, vals, next: [...next], prev, curr, nxt, changed, vars: { prev: name(prev), curr: name(curr), next: nxt === null ? '-' : name(nxt) } });
    push(L.init, 'prev starts at null, curr at the head.');
    while (curr < n) {
      push(L.loop, `curr is ${name(curr)}, keep going.`);
      nxt = next[curr];
      push(L.next, `Save next = ${name(nxt)} before we lose it.`);
      next[curr] = prev;
      push(L.link, `Flip: ${name(curr)}.next now points to ${name(prev)}.`, curr);
      prev = curr;
      push(L.prev, `Move prev to ${name(prev)}.`);
      curr = nxt;
      push(L.curr, `Move curr to ${name(curr)}.`);
    }
    push(L.ret, `curr is null. prev = ${name(prev)} is the new head.`);
    return { frames };
  },
  Render({ f }: { f: LF }) {
    const n = f.vals.length;
    const gap = 78;
    const x = (k: number) => 44 + (k + 1) * gap;
    const W = x(n) + 44;
    const H = 170;
    const y = 62;
    const labelsAt = new Map<number, string[]>();
    const add = (k: number, s: string) => labelsAt.set(k, [...(labelsAt.get(k) ?? []), s]);
    add(f.prev, 'prev');
    add(f.curr, 'curr');
    if (f.nxt !== null) add(f.nxt, 'next');
    return (
      <div className="cells-scroll">
        <svg className="ll-svg" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 560) }}>
          <defs>
            <marker id="ll-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
            </marker>
          </defs>
          {[-1, n].map((k) => (
            <g key={k} className="ll-null">
              <rect x={x(k) - 22} y={y - 16} width={44} height={32} rx={8} />
              <text x={x(k)} y={y + 5}>null</text>
            </g>
          ))}
          {f.next.map((t, k) => {
            const forward = t > k;
            const cls = `ll-edge ${k === f.changed ? 't-cur' : forward ? '' : 't-ok'}`;
            if (forward) {
              return <line key={k} className={cls} x1={x(k) + 24} y1={y} x2={x(t) - 26} y2={y} markerEnd="url(#ll-arrow)" />;
            }
            const x1 = x(k) - 6;
            const x2 = x(t) + 8;
            return <path key={k} className={cls} d={`M${x1},${y + 20} C${x1},${y + 52} ${x2},${y + 52} ${x2},${y + 22}`} fill="none" markerEnd="url(#ll-arrow)" />;
          })}
          {f.vals.map((v, k) => (
            <g key={k} className={`ll-node ${k === f.curr ? 't-cur' : k === f.prev ? 't-pick' : ''}`}>
              <rect x={x(k) - 24} y={y - 20} width={48} height={40} rx={10} />
              <text x={x(k)} y={y + 6}>{v}</text>
            </g>
          ))}
          {[...labelsAt.entries()].map(([k, names]) => (
            <text key={k} className="ll-ptr" x={x(Math.max(-1, Math.min(n, k)))} y={y + 74}>
              {names.join(' · ')}
            </text>
          ))}
        </svg>
      </div>
    );
  },
};

/* ---------------- Next greater element (monotonic stack) ---------------- */

const nge = marked(`
int[] nextGreater(int[] a) {
    int n = a.length;
    int[] res = new int[n];                       //#init
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = n - 1; i >= 0; i--) {            //#loop
        while (!st.isEmpty() && st.peek() <= a[i])  //#while
            st.pop();                             //#pop
        res[i] = st.isEmpty() ? -1 : st.peek();   //#res
        st.push(a[i]);                            //#push
    }
    return res;                                   //#ret
}
`);

interface NF extends Frame {
  a: number[];
  i: number;
  st: number[];
  res: (number | string)[];
  popped: number | null;
}

export const ngeViz: VizDef = {
  id: 'nge',
  title: 'Next greater element (monotonic stack)',
  blurb: 'Walk from the right. Pop everything that is not bigger than the current value; whatever is left on top is its next greater element.',
  input: { label: 'Array', default: '4, 5, 2, 10, 8, 3, 6', random: () => randInts(8, 1, 20).join(', ') },
  code: nge.code,
  generate(input) {
    const a = parseNums(input, 1, 12);
    if (typeof a === 'string') return { frames: [], error: a };
    const L = nge.L;
    const n = a.length;
    const res: (number | string)[] = a.map(() => '?');
    const st: number[] = [];
    const frames: NF[] = [];
    const push = (line: number, msg: string, i: number, popped: number | null = null) =>
      frames.push({ line, msg, a, i, st: [...st], res: [...res], popped, vars: { i: i < 0 || i >= n ? '-' : i, 'a[i]': i >= 0 && i < n ? a[i] : '-' } });
    push(L.init, 'Empty stack. Answers are unknown.', n);
    for (let i = n - 1; i >= 0; i--) {
      push(L.loop, `Process index ${i}, value ${a[i]}.`, i);
      while (st.length && st[st.length - 1] <= a[i]) {
        push(L.while, `Top ${st[st.length - 1]} ≤ ${a[i]}, so it can never be anyone's next greater from here on.`, i);
        const p = st.pop()!;
        push(L.pop, `Pop ${p}.`, i, p);
      }
      res[i] = st.length ? st[st.length - 1] : -1;
      push(L.res, st.length ? `Top ${res[i]} is bigger than ${a[i]}: that's the answer.` : `Stack is empty: no greater element, answer -1.`, i);
      st.push(a[i]);
      push(L.push, `Push ${a[i]} for elements further left.`, i);
    }
    push(L.ret, `Done: [${res.join(', ')}]. Each element is pushed and popped at most once, so O(n).`, -1);
    return { frames };
  },
  Render({ f }: { f: NF }) {
    const tone: Record<number, Tone> = {};
    f.a.forEach((_, k) => {
      if (f.i >= 0 && k > f.i) tone[k] = 'muted';
    });
    if (f.i >= 0 && f.i < f.a.length) tone[f.i] = 'cur';
    const rt: Record<number, Tone> = {};
    f.res.forEach((v, k) => {
      if (v !== '?') rt[k] = 'ok';
    });
    const ptrs: Ptr[] = f.i >= 0 && f.i < f.a.length ? [{ name: 'i', idx: f.i }] : [];
    return (
      <div className="split">
        <div className="split-main">
          <Cells label="input a[]" values={f.a} tone={tone} pointers={ptrs} />
          <Cells label="answer res[]" values={f.res} tone={rt} showIndex={false} />
        </div>
        <StackView label="stack" items={f.st} tone={{ [f.st.length - 1]: 'cmp' }} />
      </div>
    );
  },
};

/* ---------------- N-Queens (backtracking) ---------------- */

const nq = marked(`
void solve(int row) {
    if (row == n) { addSolution(); return; }        //#base
    for (int col = 0; col < n; col++) {             //#loop
        if (cols[col] || d1[row + col] || d2[row - col + n - 1])
            continue;                               //#check
        place(row, col);                            //#place
        solve(row + 1);                             //#recurse
        remove(row, col);                           //#remove
    }
}
`);

interface QF extends Frame {
  n: number;
  q: number[]; // q[row] = col or -1
  tryAt: [number, number] | null;
  bad: boolean;
  solutions: number;
  solved: boolean;
}

export const queensViz: VizDef = {
  id: 'queens',
  title: 'N-Queens (backtracking)',
  blurb: 'Place one queen per row. If a square is attacked, try the next column. If a row has no safe square, undo the last queen and move it.',
  input: { label: 'Board size N (4–8)', default: '4', help: 'N=4 shows every solution. Larger boards stop at the first solution.' },
  code: nq.code,
  generate(input) {
    const n = Number(input.trim());
    if (!Number.isInteger(n) || n < 4 || n > 8) return { frames: [], error: 'Pick N between 4 and 8.' };
    const L = nq.L;
    const q = Array(n).fill(-1);
    const cols = Array(n).fill(false);
    const d1 = Array(2 * n).fill(false);
    const d2 = Array(2 * n).fill(false);
    const frames: QF[] = [];
    let solutions = 0;
    const all = n === 4;
    let stop = false;
    const LIMIT = 1600;
    const push = (line: number, msg: string, row: number, tryAt: [number, number] | null = null, bad = false, solved = false) => {
      if (frames.length >= LIMIT) {
        stop = true;
        return;
      }
      frames.push({ line, msg, n, q: [...q], tryAt, bad, solutions, solved, vars: { row, solutions } });
    };
    const solve = (row: number) => {
      if (stop) return;
      if (row === n) {
        solutions++;
        push(L.base, `All ${n} queens placed. Solution #${solutions}!`, row, null, false, true);
        if (!all) stop = true;
        return;
      }
      for (let col = 0; col < n && !stop; col++) {
        if (cols[col] || d1[row + col] || d2[row - col + n - 1]) {
          push(L.check, `(${row}, ${col}) is attacked. Skip.`, row, [row, col], true);
          continue;
        }
        q[row] = col;
        cols[col] = d1[row + col] = d2[row - col + n - 1] = true;
        push(L.place, `Place a queen at (${row}, ${col}).`, row, [row, col]);
        push(L.recurse, `Recurse into row ${row + 1}.`, row);
        solve(row + 1);
        if (stop) return;
        q[row] = -1;
        cols[col] = d1[row + col] = d2[row - col + n - 1] = false;
        push(L.remove, `Backtrack: remove the queen from (${row}, ${col}).`, row, [row, col]);
      }
    };
    push(L.loop, `Empty ${n}×${n} board. Start at row 0.`, 0);
    solve(0);
    if (frames.length >= LIMIT) frames[frames.length - 1].msg += ' (stopped here to keep the animation short)';
    else frames.push({ ...frames[frames.length - 1], msg: all ? `Search finished: ${solutions} solutions for N=${n}.` : `First solution found for N=${n}.` });
    return { frames };
  },
  Render({ f }: { f: QF }) {
    const hits = (qr: number, qc: number, r: number, c: number) => qc === c || qr + qc === r + c || qr - qc === r - c;
    return (
      <div className="board-wrap">
        <div className="board" style={{ ['--n' as string]: f.n }}>
          {Array.from({ length: f.n * f.n }, (_, k) => {
            const r = Math.floor(k / f.n);
            const c = k % f.n;
            const isQ = f.q[r] === c;
            const isTry = f.tryAt && f.tryAt[0] === r && f.tryAt[1] === c;
            let cls = (r + c) % 2 ? 'sq dark' : 'sq';
            if (isTry && f.bad) cls += ' t-bad';
            else if (isTry) cls += ' t-cur';
            else if (isQ && f.bad && f.tryAt && hits(r, c, f.tryAt[0], f.tryAt[1])) cls += ' t-cmp';
            if (f.solved && isQ) cls += ' t-ok';
            return (
              <div key={k} className={cls}>
                {isQ ? '♛' : isTry && f.bad ? '×' : ''}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
};
