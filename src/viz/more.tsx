import { Cells, Chips, GraphSvg, StackView, type Ptr, type TNode, type Tone } from '../components/parts';
import { marked, parseNums, randInts } from '../lib/marks';
import type { Frame, VizDef } from '../lib/types';
import { buildBST, layoutTree, type BNode } from './trees';

/** Split "a | b | c" input into parts. */
const parts = (input: string) => input.split('|').map((s) => s.trim());

/* ---------------- Merge two sorted linked lists ---------------- */

const mergeCode = marked(`
ListNode merge(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;   //#init
    while (a != null && b != null) {                  //#loop
        if (a.val <= b.val) {                         //#cmp
            tail.next = a; a = a.next;                //#takeA
        } else {
            tail.next = b; b = b.next;                //#takeB
        }
        tail = tail.next;                             //#tail
    }
    tail.next = (a != null) ? a : b;                  //#rest
    return dummy.next;                                //#ret
}
`);

interface MF extends Frame {
  a: number[];
  b: number[];
  i: number;
  j: number;
  out: number[];
  from: ('a' | 'b')[];
  pick: 'a' | 'b' | null;
}

export const mergeViz: VizDef = {
  id: 'merge',
  title: 'Merge two sorted linked lists',
  blurb: 'A dummy node and a tail pointer. Compare the two heads, link the smaller one after tail, and move that list forward.',
  input: {
    label: 'Two sorted lists, split by |',
    default: '1, 2, 4 | 1, 3, 4',
    random: () => `${randInts(4, 1, 30).sort((x, y) => x - y).join(', ')} | ${randInts(4, 1, 30).sort((x, y) => x - y).join(', ')}`,
  },
  code: mergeCode.code,
  generate(input) {
    const [pa, pb] = parts(input);
    if (pb === undefined) return { frames: [], error: 'Write the two lists split by |, like 1, 2, 4 | 1, 3, 4.' };
    const a = parseNums(pa, 0, 7);
    const b = parseNums(pb, 0, 7);
    if (typeof a === 'string') return { frames: [], error: a };
    if (typeof b === 'string') return { frames: [], error: b };
    const sa = [...a].sort((x, y) => x - y);
    const sb = [...b].sort((x, y) => x - y);
    const L = mergeCode.L;
    const frames: MF[] = [];
    let i = 0;
    let j = 0;
    const out: number[] = [];
    const from: ('a' | 'b')[] = [];
    const v = (arr: number[], k: number) => (k < arr.length ? String(arr[k]) : 'null');
    const push = (line: number, msg: string, pick: 'a' | 'b' | null = null) =>
      frames.push({ line, msg, a: sa, b: sb, i, j, out: [...out], from: [...from], pick, vars: { a: v(sa, i), b: v(sb, j), tail: out.length ? out[out.length - 1] : 'dummy' } });
    push(L.init, 'Start with a dummy node so the head needs no special case. tail points at it.');
    while (i < sa.length && j < sb.length) {
      push(L.loop, `Both lists still have nodes: a is ${sa[i]}, b is ${sb[j]}.`);
      if (sa[i] <= sb[j]) {
        push(L.cmp, `${sa[i]} ≤ ${sb[j]}, so the head of a goes next.`, 'a');
        out.push(sa[i]);
        from.push('a');
        i++;
        push(L.takeA, `Link ${out[out.length - 1]} after tail and move a forward to ${v(sa, i)}.`, 'a');
      } else {
        push(L.cmp, `${sa[i]} > ${sb[j]}, so the head of b goes next.`, 'b');
        out.push(sb[j]);
        from.push('b');
        j++;
        push(L.takeB, `Link ${out[out.length - 1]} after tail and move b forward to ${v(sb, j)}.`, 'b');
      }
      push(L.tail, `tail moves to ${out[out.length - 1]}.`);
    }
    const restA = i < sa.length;
    const rest = restA ? sa.slice(i) : sb.slice(j);
    rest.forEach((x) => {
      out.push(x);
      from.push(restA ? 'a' : 'b');
    });
    i = sa.length;
    j = sb.length;
    push(L.rest, rest.length ? `One list ran out. Link the rest of ${restA ? 'a' : 'b'} (${rest.join(', ')}) in one step: it is already sorted.` : 'Both lists ran out together.');
    push(L.ret, `Return dummy.next: ${out.join(' → ') || 'null'}.`);
    return { frames };
  },
  Render({ f }: { f: MF }) {
    const tone = (arr: number[], k: number, who: 'a' | 'b') => {
      const t: Record<number, Tone> = {};
      arr.forEach((_, x) => {
        if (x < k) t[x] = 'muted';
      });
      if (k < arr.length) t[k] = f.pick === who ? 'cur' : 'cmp';
      return t;
    };
    const pa: Ptr[] = f.i < f.a.length ? [{ name: 'a', idx: f.i }] : [];
    const pb: Ptr[] = f.j < f.b.length ? [{ name: 'b', idx: f.j, color: 'b' }] : [];
    return (
      <>
        <Cells label="list a" values={f.a.length ? f.a : ['null']} tone={tone(f.a, f.i, 'a')} pointers={pa} showIndex={false} />
        <Cells label="list b" values={f.b.length ? f.b : ['null']} tone={tone(f.b, f.j, 'b')} pointers={pb} showIndex={false} />
        <Chips
          label="dummy →"
          items={f.out.map((x, k) => `${x}${f.from[k] === 'a' ? 'ᵃ' : 'ᵇ'}`)}
          tone={Object.fromEntries(f.out.map((_, k) => [k, k === f.out.length - 1 ? 'cur' : 'ok']))}
          empty="null"
        />
      </>
    );
  },
};

/* ---------------- Two pointers on a sorted array ---------------- */

const tpCode = marked(`
int[] pairWithSum(int[] a, int target) {   // a is sorted
    int lo = 0, hi = a.length - 1;           //#init
    while (lo < hi) {                        //#loop
        int sum = a[lo] + a[hi];             //#sum
        if (sum == target) return new int[]{lo, hi};  //#found
        if (sum < target) lo++;              //#up
        else hi--;                           //#down
    }
    return new int[]{-1, -1};                //#ret
}
`);

interface TF extends Frame {
  a: number[];
  lo: number;
  hi: number;
  found: boolean;
  gone: number[];
}

export const twoPointersViz: VizDef = {
  id: 'two-pointers',
  title: 'Two pointers from both ends',
  blurb: 'On a sorted array, a sum that is too small can only grow by moving lo right, and one too big can only shrink by moving hi left. Each step rules out a whole row of pairs.',
  input: {
    label: 'Numbers | target',
    default: '1, 3, 4, 6, 8, 11, 15 | 14',
    help: 'The numbers are sorted first.',
    random: () => `${randInts(8, 1, 30).join(', ')} | ${10 + Math.floor(Math.random() * 30)}`,
  },
  code: tpCode.code,
  generate(input) {
    const [pa, pt] = parts(input);
    const nums = parseNums(pa ?? '', 2, 14);
    if (typeof nums === 'string') return { frames: [], error: nums };
    const t = Number(pt);
    if (pt === undefined || !Number.isInteger(t)) return { frames: [], error: 'Add the target after a |, like 1, 3, 4 | 7.' };
    const a = [...nums].sort((x, y) => x - y);
    const L = tpCode.L;
    const frames: TF[] = [];
    let lo = 0;
    let hi = a.length - 1;
    const gone: number[] = [];
    const push = (line: number, msg: string, found = false) =>
      frames.push({ line, msg, a, lo, hi, found, gone: [...gone], vars: { lo, hi, sum: lo < hi ? a[lo] + a[hi] : '-', target: t } });
    push(L.init, `Sorted: ${a.join(', ')}. lo starts at the smallest, hi at the largest.`);
    while (lo < hi) {
      push(L.loop, `lo = ${lo}, hi = ${hi}.`);
      const s = a[lo] + a[hi];
      push(L.sum, `${a[lo]} + ${a[hi]} = ${s}.`);
      if (s === t) {
        push(L.found, `${s} equals the target. Answer: indices ${lo} and ${hi}.`, true);
        return { frames };
      }
      if (s < t) {
        gone.push(lo);
        lo++;
        push(L.up, `${s} < ${t}. Pairing ${a[lo - 1]} with anything smaller than ${a[hi]} is even smaller, so drop ${a[lo - 1]}: lo moves right.`);
      } else {
        gone.push(hi);
        hi--;
        push(L.down, `${s} > ${t}. Pairing ${a[hi + 1]} with anything bigger than ${a[lo]} is even bigger, so drop ${a[hi + 1]}: hi moves left.`);
      }
    }
    push(L.ret, 'The pointers met. No pair adds up to the target.');
    return { frames };
  },
  Render({ f }: { f: TF }) {
    const tone: Record<number, Tone> = {};
    f.gone.forEach((k) => (tone[k] = 'muted'));
    if (f.lo < f.hi) {
      tone[f.lo] = f.found ? 'ok' : 'cur';
      tone[f.hi] = f.found ? 'ok' : 'cmp';
    }
    const ptrs: Ptr[] = f.lo < f.hi ? [{ name: 'lo', idx: f.lo }, { name: 'hi', idx: f.hi, color: 'b' }] : [];
    return <Cells values={f.a} tone={tone} pointers={ptrs} />;
  },
};

/* ---------------- 0/1 knapsack DP table ---------------- */

const ksCode = marked(`
int knapsack(int[] wt, int[] val, int W) {
    int n = wt.length;
    int[][] dp = new int[n + 1][W + 1];             //#init
    for (int i = 1; i <= n; i++) {                  //#row
        for (int c = 0; c <= W; c++) {              //#col
            dp[i][c] = dp[i - 1][c];                //#skip
            if (wt[i - 1] <= c)                     //#fits
                dp[i][c] = Math.max(dp[i][c],
                    val[i - 1] + dp[i - 1][c - wt[i - 1]]);  //#take
        }
    }
    return dp[n][W];                                //#ret
}
`);

interface KF extends Frame {
  dp: (number | null)[][];
  wt: number[];
  val: number[];
  cur: [number, number] | null;
  deps: [number, number][];
  took: boolean;
  path: string[];
}

export const knapsackViz: VizDef = {
  id: 'dp-table',
  title: '0/1 knapsack: filling a DP table',
  blurb: 'Row i means “using the first i items”, column c means “with capacity c”. Each cell either skips item i (the cell above) or takes it (value plus the cell above, wt columns to the left).',
  input: {
    label: 'Weights | values | capacity',
    default: '1, 3, 4, 5 | 1, 4, 5, 7 | 7',
    random: () => `${randInts(4, 1, 5).join(', ')} | ${randInts(4, 1, 9).join(', ')} | ${5 + Math.floor(Math.random() * 5)}`,
  },
  code: ksCode.code,
  generate(input) {
    const [pw, pv, pc] = parts(input);
    const wt = parseNums(pw ?? '', 1, 5);
    const val = parseNums(pv ?? '', 1, 5);
    if (typeof wt === 'string') return { frames: [], error: wt };
    if (typeof val === 'string') return { frames: [], error: val };
    if (wt.length !== val.length) return { frames: [], error: 'Give one value for each weight.' };
    if (wt.some((x) => x < 1) || val.some((x) => x < 0)) return { frames: [], error: 'Weights must be at least 1 and values at least 0.' };
    const W = Number(pc);
    if (!Number.isInteger(W) || W < 1 || W > 10) return { frames: [], error: 'Capacity must be a whole number from 1 to 10.' };
    const n = wt.length;
    const L = ksCode.L;
    const dp: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: W + 1 }, () => (i === 0 ? 0 : null)));
    const frames: KF[] = [];
    const push = (line: number, msg: string, cur: [number, number] | null = null, deps: [number, number][] = [], took = false, path: string[] = []) =>
      frames.push({ line, msg, dp: dp.map((r) => [...r]), wt, val, cur, deps, took, path, vars: cur ? { i: cur[0], c: cur[1], 'dp[i][c]': dp[cur[0]][cur[1]] ?? '-' } : {} });
    push(L.init, 'Row 0 is all zeros: with no items, nothing can be packed.');
    for (let i = 1; i <= n; i++) {
      push(L.row, `Row ${i}: now item ${i} (weight ${wt[i - 1]}, value ${val[i - 1]}) is allowed.`, [i, 0]);
      for (let c = 0; c <= W; c++) {
        const skip = dp[i - 1][c] as number;
        dp[i][c] = skip;
        if (wt[i - 1] <= c) {
          const take = val[i - 1] + (dp[i - 1][c - wt[i - 1]] as number);
          const better = take > skip;
          if (better) dp[i][c] = take;
          push(L.take, `c = ${c}: skip gives ${skip}, take gives ${val[i - 1]} + ${dp[i - 1][c - wt[i - 1]]} = ${take}. Keep ${Math.max(skip, take)}.`, [i, c], [[i - 1, c], [i - 1, c - wt[i - 1]]], better);
        } else {
          push(L.skip, `c = ${c}: item ${i} weighs ${wt[i - 1]}, too heavy. Copy ${skip} from above.`, [i, c], [[i - 1, c]]);
        }
      }
    }
    const path: string[] = [];
    let c = W;
    const picked: number[] = [];
    for (let i = n; i >= 1; i--) {
      path.push(`${i},${c}`);
      if (dp[i][c] !== dp[i - 1][c]) {
        picked.push(i);
        c -= wt[i - 1];
      }
    }
    path.push(`0,${c}`);
    push(L.ret, `Best value is ${dp[n][W]}. Walking back up the table, the items taken are ${picked.reverse().join(', ') || 'none'}.`, null, [], false, path);
    return { frames };
  },
  Render({ f }: { f: KF }) {
    const W = f.dp[0].length - 1;
    const deps = new Set(f.deps.map(([x, y]) => `${x},${y}`));
    const path = new Set(f.path);
    return (
      <div className="cells-scroll">
        <div className="dp-grid" style={{ ['--cols' as string]: W + 2 }}>
          <div className="dp-h">i\c</div>
          {Array.from({ length: W + 1 }, (_, c) => (
            <div key={c} className={`dp-h ${f.cur && f.cur[1] === c ? 'on' : ''}`}>
              {c}
            </div>
          ))}
          {f.dp.map((row, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <div className={`dp-h ${f.cur && f.cur[0] === i ? 'on' : ''}`} title={i ? `weight ${f.wt[i - 1]}, value ${f.val[i - 1]}` : 'no items'}>
                {i === 0 ? '∅' : `${f.wt[i - 1]}/${f.val[i - 1]}`}
              </div>
              {row.map((v, c) => {
                const k = `${i},${c}`;
                let t: Tone;
                if (f.cur && f.cur[0] === i && f.cur[1] === c) t = f.took ? 'ok' : 'cur';
                else if (deps.has(k)) t = 'cmp';
                else if (path.has(k)) t = 'pick';
                return (
                  <div key={c} className={`dp-c t-${t ?? 'none'} ${v === null ? 'empty' : ''}`}>
                    {v ?? ''}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p className="viz-note">Row labels show weight/value of the item that row adds.</p>
      </div>
    );
  },
};

/* ---------------- Stack: valid parentheses ---------------- */

const stCode = marked(`
boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();     //#init
    for (char c : s.toCharArray()) {              //#loop
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);                           //#push
        } else {
            if (st.isEmpty()) return false;       //#empty
            char open = st.pop();                 //#pop
            if (!matches(open, c)) return false;  //#bad
        }
    }
    return st.isEmpty();                          //#ret
}
`);

interface PF extends Frame {
  s: string[];
  k: number;
  st: string[];
  bad: boolean;
  ok: boolean | null;
}

const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

export const stackViz: VizDef = {
  id: 'stack',
  title: 'Stack: matching brackets',
  blurb: 'Every opener waits on the stack. A closer must match the most recent unmatched opener, which is always the top of the stack.',
  input: {
    label: 'Brackets',
    default: '{[()()]}(]',
    random: () => Array.from({ length: 10 }, () => '()[]{}'[Math.floor(Math.random() * 6)]).join(''),
  },
  code: stCode.code,
  generate(input) {
    const str = input.replace(/\s+/g, '');
    if (!str) return { frames: [], error: 'Type some brackets.' };
    if (str.length > 18) return { frames: [], error: 'Keep it to 18 characters.' };
    if (/[^()[\]{}]/.test(str)) return { frames: [], error: 'Use only ( ) [ ] { }.' };
    const s = [...str];
    const L = stCode.L;
    const st: string[] = [];
    const frames: PF[] = [];
    const push = (line: number, msg: string, k: number, bad = false, ok: boolean | null = null) =>
      frames.push({ line, msg, s, k, st: [...st], bad, ok, vars: { c: k >= 0 && k < s.length ? s[k] : '-', size: st.length } });
    push(L.init, 'Empty stack.', -1);
    for (let k = 0; k < s.length; k++) {
      const c = s[k];
      push(L.loop, `Read '${c}'.`, k);
      if (!PAIR[c]) {
        st.push(c);
        push(L.push, `'${c}' opens a group. Push it and wait for its closer.`, k);
        continue;
      }
      if (!st.length) {
        push(L.empty, `'${c}' closes, but nothing is open. Invalid.`, k, true, false);
        return { frames };
      }
      const open = st.pop() as string;
      push(L.pop, `Pop '${open}', the most recent opener.`, k);
      if (open !== PAIR[c]) {
        push(L.bad, `'${open}' does not match '${c}'. Invalid.`, k, true, false);
        return { frames };
      }
    }
    push(L.ret, st.length ? `End of string, but ${st.length} opener${st.length > 1 ? 's are' : ' is'} still waiting. Invalid.` : 'End of string and the stack is empty. Valid.', s.length, st.length > 0, st.length === 0);
    return { frames };
  },
  Render({ f }: { f: PF }) {
    const tone: Record<number, Tone> = {};
    f.s.forEach((_, x) => {
      if (x < f.k) tone[x] = 'muted';
    });
    if (f.k >= 0 && f.k < f.s.length) tone[f.k] = f.bad ? 'bad' : 'cur';
    const stTone: Record<number, Tone> = f.st.length ? { [f.st.length - 1]: f.ok === false ? 'bad' : 'cmp' } : {};
    return (
      <div className="split">
        <div className="split-main">
          <Cells values={f.s} tone={tone} pointers={f.k >= 0 && f.k < f.s.length ? [{ name: 'c', idx: f.k }] : []} />
          {f.ok !== null && <Chips label="result" items={[f.ok ? 'valid' : 'invalid']} tone={{ 0: f.ok ? 'ok' : 'bad' }} />}
        </div>
        <StackView label="stack" items={f.st} tone={stTone} />
      </div>
    );
  },
};

/* ---------------- Tree height and diameter ---------------- */

const htCode = marked(`
int best = 0;
int height(TreeNode node) {
    if (node == null) return 0;              //#base
    int l = height(node.left);               //#left
    int r = height(node.right);              //#right
    best = Math.max(best, l + r);            //#best
    return 1 + Math.max(l, r);               //#ret
}
// diameter (in edges) = best after height(root)
`);

interface HF extends Frame {
  cur: number;
  h: (number | null)[];
  stack: string[];
  best: number;
  bestAt: number;
}

interface HCtx {
  nodes: BNode[];
  pos: { x: number; y: number }[];
  width: number;
  height: number;
}

export const treeHeightViz: VizDef = {
  id: 'tree-height',
  title: 'Tree height and diameter (post-order)',
  blurb: 'Each node asks both children for their height first, then answers its parent. While it has both numbers, it also checks the longest path that bends through it.',
  input: {
    label: 'Insert into a BST',
    default: '50, 30, 70, 20, 40, 35, 45, 80',
    help: 'Values are inserted in this order to build the tree.',
    random: () => [...new Set(randInts(9, 10, 99))].join(', '),
  },
  code: htCode.code,
  generate(input) {
    const vals = parseNums(input, 1, 12);
    if (typeof vals === 'string') return { frames: [], error: vals };
    const nodes = buildBST(vals);
    const lay = layoutTree(nodes);
    const ctx: HCtx = { nodes, ...lay };
    const L = htCode.L;
    const h: (number | null)[] = nodes.map(() => null);
    const stack: number[] = [];
    let best = 0;
    let bestAt = -1;
    const frames: HF[] = [];
    const push = (line: number, msg: string, cur: number) =>
      frames.push({ line, msg, cur, h: [...h], stack: stack.map((x) => `height(${nodes[x].v})`), best, bestAt, vars: { node: cur >= 0 ? nodes[cur].v : '-', best } });
    const rec = (id: number): number => {
      stack.push(id);
      push(L.base, `Enter height(${nodes[id].v}).`, id);
      const kid = (c: number, line: number, side: string) => {
        if (c < 0) {
          push(line, `${nodes[id].v} has no ${side} child: that side is 0.`, id);
          return 0;
        }
        push(line, `Ask the ${side} child ${nodes[c].v} for its height.`, id);
        const r = rec(c);
        push(line, `Back at ${nodes[id].v}: ${side} height is ${r}.`, id);
        return r;
      };
      const l = kid(nodes[id].l, L.left, 'left');
      const r = kid(nodes[id].r, L.right, 'right');
      if (l + r > best) {
        best = l + r;
        bestAt = id;
        push(L.best, `Path bending at ${nodes[id].v} is ${l} + ${r} = ${l + r} edges. New best.`, id);
      } else push(L.best, `Path bending at ${nodes[id].v} is ${l + r} edges. Best stays ${best}.`, id);
      h[id] = 1 + Math.max(l, r);
      push(L.ret, `height(${nodes[id].v}) = 1 + max(${l}, ${r}) = ${h[id]}.`, id);
      stack.pop();
      return h[id] as number;
    };
    rec(0);
    push(L.ret, `Height of the tree is ${h[0]}. Diameter is ${best} edges, bending at ${nodes[bestAt]?.v ?? nodes[0].v}.`, -1);
    return { frames, ctx };
  },
  Render({ f, ctx }: { f: HF; ctx: HCtx }) {
    const tnodes: TNode[] = ctx.nodes.map((n, i) => ({ id: i, label: n.v, ...ctx.pos[i], sub: f.h[i] === null ? undefined : `h=${f.h[i]}` }));
    const edges = ctx.nodes.flatMap((n, i) => [n.l, n.r].filter((c) => c >= 0).map((c) => ({ a: i, b: c })));
    const tone: Record<string, Tone> = {};
    f.h.forEach((v, i) => {
      if (v !== null) tone[i] = 'ok';
    });
    if (f.bestAt >= 0) tone[f.bestAt] = 'pick';
    if (f.cur >= 0) tone[f.cur] = 'cur';
    return (
      <div className="split">
        <div className="split-main">
          <div className="cells-scroll">
            <div style={{ minWidth: Math.min(ctx.width, 520) }}>
              <GraphSvg nodes={tnodes} edges={edges} tone={tone} width={ctx.width} height={ctx.height + 18} />
            </div>
          </div>
          <Chips label="best diameter so far" items={[f.best]} tone={{ 0: 'pick' }} />
        </div>
        <StackView label="call stack" items={f.stack} />
      </div>
    );
  },
};

/* ---------------- Merge intervals ---------------- */

const ivCode = marked(`
int[][] merge(int[][] iv) {
    Arrays.sort(iv, (x, y) -> x[0] - y[0]);         //#sort
    List<int[]> out = new ArrayList<>();
    for (int[] cur : iv) {                          //#loop
        int[] last = out.isEmpty() ? null : out.get(out.size() - 1);
        if (last == null || last[1] < cur[0])
            out.add(cur);                           //#add
        else
            last[1] = Math.max(last[1], cur[1]);    //#extend
    }
    return out.toArray(new int[0][]);               //#ret
}
`);

interface IF extends Frame {
  iv: [number, number][];
  out: [number, number][];
  cur: number;
  maxT: number;
  joined: boolean;
}

export const intervalsViz: VizDef = {
  id: 'intervals',
  title: 'Merge overlapping intervals',
  blurb: 'Sort by start. Then each interval either starts after the last merged block ends (start a new block) or overlaps it (stretch the block’s end).',
  input: {
    label: 'Intervals as start-end',
    default: '8-10, 1-3, 2-6, 15-18, 16-17, 6-7',
    random: () =>
      Array.from({ length: 6 }, () => {
        const s = Math.floor(Math.random() * 18);
        return `${s}-${s + 1 + Math.floor(Math.random() * 5)}`;
      }).join(', '),
  },
  code: ivCode.code,
  generate(input) {
    const items = input.split(',').map((x) => x.trim()).filter(Boolean);
    if (!items.length) return { frames: [], error: 'Type intervals like 1-3, 2-6.' };
    if (items.length > 9) return { frames: [], error: 'Keep it to 9 intervals.' };
    const iv: [number, number][] = [];
    for (const it of items) {
      const m = it.match(/^(\d+)\s*-\s*(\d+)$/);
      if (!m) return { frames: [], error: `Could not read "${it}". Use start-end, like 2-6.` };
      const s = Number(m[1]);
      const e = Number(m[2]);
      if (e < s || e > 40) return { frames: [], error: 'Each end must be at least its start and at most 40.' };
      iv.push([s, e]);
    }
    const L = ivCode.L;
    const maxT = Math.max(...iv.map((x) => x[1])) + 1;
    const frames: IF[] = [];
    const out: [number, number][] = [];
    let sorted = [...iv];
    const push = (line: number, msg: string, cur: number, joined = false) =>
      frames.push({ line, msg, iv: sorted, out: out.map((x) => [...x] as [number, number]), cur, maxT, joined, vars: { cur: cur >= 0 ? `${sorted[cur][0]}-${sorted[cur][1]}` : '-', last: out.length ? `${out[out.length - 1][0]}-${out[out.length - 1][1]}` : '-' } });
    push(L.sort, 'As given.', -1);
    sorted = [...iv].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    push(L.sort, 'Sorted by start, so any overlap is with the block just before.', -1);
    sorted.forEach(([s, e], k) => {
      push(L.loop, `Look at ${s}-${e}.`, k);
      const last = out[out.length - 1];
      if (!last || last[1] < s) {
        out.push([s, e]);
        push(L.add, last ? `${s} starts after the last block ends at ${last[1]}. Start a new block.` : 'Nothing merged yet. Start the first block.', k);
      } else {
        const old = last[1];
        last[1] = Math.max(last[1], e);
        push(L.extend, `${s} ≤ ${old}, so it overlaps. The block now ends at max(${old}, ${e}) = ${last[1]}.`, k, true);
      }
    });
    push(L.ret, `Merged: ${out.map(([s, e]) => `${s}-${e}`).join(', ')}.`, -1);
    return { frames };
  },
  Render({ f }: { f: IF }) {
    const pct = (t: number) => `${(t / f.maxT) * 100}%`;
    const row = (iv: [number, number][], tone: (k: number) => string) =>
      iv.map(([s, e], k) => (
        <div key={k} className="tl-row">
          <div className={`tl-bar ${tone(k)}`} style={{ left: pct(s), width: `max(${pct(e - s)}, 26px)` }}>
            {s}–{e}
          </div>
        </div>
      ));
    return (
      <div className="timeline">
        <div className="viz-label">intervals</div>
        <div className="tl-rows">{row(f.iv, (k) => (k === f.cur ? (f.joined ? 't-cmp' : 't-cur') : f.cur >= 0 && k < f.cur ? 't-muted' : ''))}</div>
        <div className="tl-axis">
          {Array.from({ length: f.maxT + 1 }, (_, t) => (
            <span key={t} style={{ left: pct(t) }}>
              {t % (f.maxT > 20 ? 4 : 2) === 0 ? t : ''}
            </span>
          ))}
        </div>
        <div className="viz-label" style={{ marginTop: 10 }}>
          merged
        </div>
        <div className="tl-rows">{row(f.out, (k) => (k === f.out.length - 1 && f.cur >= 0 ? 't-pick' : 't-ok'))}</div>
      </div>
    );
  },
};

/* ---------------- Prefix sums with a hash map ---------------- */

const pfCode = marked(`
int subarraySum(int[] a, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);                                //#init
    int sum = 0, count = 0;
    for (int x : a) {                              //#loop
        sum += x;                                  //#sum
        count += seen.getOrDefault(sum - k, 0);    //#look
        seen.merge(sum, 1, Integer::sum);          //#put
    }
    return count;                                  //#ret
}
`);

interface XF extends Frame {
  a: number[];
  i: number;
  pre: number[];
  seen: [number, number][];
  hit: number | null;
  count: number;
}

export const prefixViz: VizDef = {
  id: 'prefix-sum',
  title: 'Prefix sums and a hash map',
  blurb: 'A subarray ending here sums to k exactly when some earlier prefix sum equals sum − k. So count how often each prefix sum has appeared.',
  input: {
    label: 'Numbers | k',
    default: '1, 2, 3, -2, 2, 1 | 3',
    random: () => `${randInts(8, -3, 5).join(', ')} | ${Math.floor(Math.random() * 6)}`,
  },
  code: pfCode.code,
  generate(input) {
    const [pa, pk] = parts(input);
    const a = parseNums(pa ?? '', 1, 12);
    if (typeof a === 'string') return { frames: [], error: a };
    const k = Number(pk);
    if (pk === undefined || !Number.isInteger(k)) return { frames: [], error: 'Add k after a |, like 1, 2, 3 | 3.' };
    const L = pfCode.L;
    const seen = new Map<number, number>([[0, 1]]);
    let sum = 0;
    let count = 0;
    const pre: number[] = [];
    const frames: XF[] = [];
    const push = (line: number, msg: string, i: number, hit: number | null = null) =>
      frames.push({ line, msg, a, i, pre: [...pre], seen: [...seen.entries()], hit, count, vars: { sum, 'sum - k': sum - k, count } });
    push(L.init, 'The empty prefix has sum 0, seen once. That lets a subarray starting at index 0 count.', -1);
    a.forEach((x, i) => {
      push(L.loop, `Take a[${i}] = ${x}.`, i);
      sum += x;
      pre.push(sum);
      push(L.sum, `Running sum is now ${sum}.`, i);
      const c = seen.get(sum - k) ?? 0;
      count += c;
      push(L.look, c ? `sum − k = ${sum - k} was seen ${c} time${c > 1 ? 's' : ''}, so ${c} subarray${c > 1 ? 's end' : ' ends'} here with sum ${k}. Count = ${count}.` : `sum − k = ${sum - k} has not been seen, so no subarray ending here sums to ${k}.`, i, c ? sum - k : null);
      seen.set(sum, (seen.get(sum) ?? 0) + 1);
      push(L.put, `Record prefix sum ${sum} (now seen ${seen.get(sum)}×).`, i);
    });
    push(L.ret, `${count} subarray${count === 1 ? '' : 's'} sum to ${k}.`, -1);
    return { frames };
  },
  Render({ f }: { f: XF }) {
    const tone: Record<number, Tone> = {};
    f.a.forEach((_, x) => {
      if (x < f.i) tone[x] = 'muted';
    });
    if (f.i >= 0) tone[f.i] = 'cur';
    const seenTone: Record<number, Tone> = {};
    f.seen.forEach(([s], x) => {
      if (s === f.hit) seenTone[x] = 'ok';
    });
    return (
      <>
        <Cells label="array" values={f.a} tone={tone} pointers={f.i >= 0 ? [{ name: 'i', idx: f.i }] : []} />
        <Cells label="prefix sum up to i" values={f.a.map((_, x) => (x < f.pre.length ? f.pre[x] : ''))} tone={f.i >= 0 ? { [f.i]: 'cmp' } : {}} showIndex={false} />
        <Chips label="seen (sum → times)" items={f.seen.map(([s, c]) => `${s}→${c}`)} tone={seenTone} />
        <Chips label="count" items={[f.count]} tone={{ 0: 'pick' }} />
      </>
    );
  },
};

/* ---------------- Backtracking: subsets ---------------- */

const sbCode = marked(`
void subsets(int[] a, int i, List<Integer> cur, List<List<Integer>> out) {
    if (i == a.length) {                     //#base
        out.add(new ArrayList<>(cur));       //#add
        return;
    }
    cur.add(a[i]);                           //#pick
    subsets(a, i + 1, cur, out);             //#goPick
    cur.remove(cur.size() - 1);              //#undo
    subsets(a, i + 1, cur, out);             //#goSkip
}
`);

interface BF extends Frame {
  a: number[];
  i: number;
  cur: number[];
  out: string[];
  stack: string[];
  undo: boolean;
}

export const subsetsViz: VizDef = {
  id: 'subsets',
  title: 'Backtracking: pick or skip',
  blurb: 'At each index, first try including the element, explore everything below, then undo the choice and try leaving it out. The undo is what makes it backtracking.',
  input: { label: 'Elements (up to 4)', default: '1, 2, 3', random: () => [...new Set(randInts(3, 1, 9))].join(', ') },
  code: sbCode.code,
  generate(input) {
    const a = parseNums(input, 1, 4);
    if (typeof a === 'string') return { frames: [], error: a };
    const L = sbCode.L;
    const cur: number[] = [];
    const out: string[] = [];
    const stack: string[] = [];
    const frames: BF[] = [];
    const fmt = (x: number[]) => `[${x.join(', ')}]`;
    const push = (line: number, msg: string, i: number, undo = false) =>
      frames.push({ line, msg, a, i, cur: [...cur], out: [...out], stack: [...stack], undo, vars: { i, cur: fmt(cur), found: out.length } });
    const rec = (i: number) => {
      stack.push(`i=${i} ${fmt(cur)}`);
      if (i === a.length) {
        push(L.base, `i = ${i}: every element has been decided.`, i);
        out.push(fmt(cur));
        push(L.add, `Record ${fmt(cur)}.`, i);
        stack.pop();
        return;
      }
      cur.push(a[i]);
      push(L.pick, `Pick ${a[i]}: cur is ${fmt(cur)}.`, i);
      push(L.goPick, `Explore everything that includes ${a[i]}.`, i);
      rec(i + 1);
      cur.pop();
      push(L.undo, `Back from the pick branch. Undo: remove ${a[i]}, cur is ${fmt(cur)}.`, i, true);
      push(L.goSkip, `Now explore everything without ${a[i]}.`, i);
      rec(i + 1);
      stack.pop();
    };
    rec(0);
    push(L.base, `Done: ${out.length} subsets, 2^${a.length}.`, -1);
    return { frames };
  },
  Render({ f }: { f: BF }) {
    const tone: Record<number, Tone> = {};
    f.a.forEach((_, x) => {
      if (x < f.i) tone[x] = 'muted';
    });
    if (f.i >= 0 && f.i < f.a.length) tone[f.i] = f.undo ? 'bad' : 'cur';
    return (
      <div className="split">
        <div className="split-main">
          <Cells label="elements" values={f.a} tone={tone} pointers={f.i >= 0 && f.i < f.a.length ? [{ name: 'i', idx: f.i }] : []} />
          <Chips label="cur" items={f.cur} tone={Object.fromEntries(f.cur.map((_, k) => [k, 'pick']))} empty="[]" />
          <Chips label="subsets found" items={f.out} tone={Object.fromEntries(f.out.map((_, k) => [k, k === f.out.length - 1 ? 'cur' : 'ok']))} />
        </div>
        <StackView label="call stack" items={f.stack} />
      </div>
    );
  },
};
