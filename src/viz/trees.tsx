import { Cells, Chips, GraphSvg, layoutHeap, StackView, type TNode, type Tone } from '../components/parts';
import { marked, parseNums, randInts } from '../lib/marks';
import type { Frame, VizDef } from '../lib/types';

/* ---------------- Tree traversals ---------------- */

const mkRec = (order: 'pre' | 'in' | 'post') => {
  const body = {
    pre: ['    visit(node);                //#visit', '    traverse(node.left);        //#left', '    traverse(node.right);       //#right'],
    in: ['    traverse(node.left);        //#left', '    visit(node);                //#visit', '    traverse(node.right);       //#right'],
    post: ['    traverse(node.left);        //#left', '    traverse(node.right);       //#right', '    visit(node);                //#visit'],
  }[order];
  const name = { pre: 'Preorder', in: 'Inorder', post: 'Postorder' }[order];
  return marked(`
// ${name}: ${order === 'pre' ? 'node, left, right' : order === 'in' ? 'left, node, right' : 'left, right, node'}
void traverse(TreeNode node) {
    if (node == null) return;   //#base
${body.join('\n')}
}
`);
};

const recCodes = { pre: mkRec('pre'), in: mkRec('in'), post: mkRec('post') };
const lvl = marked(`
void levelOrder(TreeNode root) {
    Queue<TreeNode> q = new LinkedList<>();    //#init
    q.add(root);
    while (!q.isEmpty()) {                     //#loop
        TreeNode node = q.poll();              //#poll
        visit(node);                           //#visit
        if (node.left != null) q.add(node.left);   //#left
        if (node.right != null) q.add(node.right); //#right
    }
}
`);

export interface BNode {
  v: number;
  l: number;
  r: number;
}

export function buildBST(vals: number[]) {
  const nodes: BNode[] = [];
  for (const v of vals) {
    if (nodes.some((n) => n.v === v)) continue;
    const id = nodes.length;
    nodes.push({ v, l: -1, r: -1 });
    if (id === 0) continue;
    let c = 0;
    for (;;) {
      const nd = nodes[c];
      if (v < nd.v) {
        if (nd.l < 0) {
          nd.l = id;
          break;
        }
        c = nd.l;
      } else {
        if (nd.r < 0) {
          nd.r = id;
          break;
        }
        c = nd.r;
      }
    }
  }
  return nodes;
}

export function layoutTree(nodes: BNode[]) {
  const pos: { x: number; y: number }[] = nodes.map(() => ({ x: 0, y: 0 }));
  let rank = 0;
  let maxD = 0;
  const walk = (id: number, d: number) => {
    if (id < 0) return;
    walk(nodes[id].l, d + 1);
    pos[id] = { x: 30 + rank * 50, y: 30 + d * 64 };
    rank++;
    maxD = Math.max(maxD, d);
    walk(nodes[id].r, d + 1);
  };
  walk(0, 0);
  return { pos, width: 60 + (rank - 1) * 50, height: 60 + maxD * 64 };
}

interface TrF extends Frame {
  cur: number;
  out: number[];
  aux: string[];
  auxLabel: string;
}

interface TreeCtx {
  nodes: BNode[];
  pos: { x: number; y: number }[];
  width: number;
  height: number;
}

export const traversalViz: VizDef = {
  id: 'traversal',
  title: 'Binary tree traversals',
  blurb: 'Same tree, four orders. Watch the call stack (DFS) or the queue (BFS) decide which node is visited next.',
  input: {
    label: 'Insert into a BST',
    default: '50, 30, 70, 20, 40, 60, 80, 35',
    help: 'Values are inserted in this order to build a binary search tree.',
    random: () => [...new Set(randInts(9, 10, 99))].join(', '),
  },
  variants: [
    { key: 'in', label: 'Inorder', code: recCodes.in.code },
    { key: 'pre', label: 'Preorder', code: recCodes.pre.code },
    { key: 'post', label: 'Postorder', code: recCodes.post.code },
    { key: 'level', label: 'Level order', code: lvl.code },
  ],
  generate(input, variant) {
    const vals = parseNums(input, 1, 12);
    if (typeof vals === 'string') return { frames: [], error: vals };
    const nodes = buildBST(vals);
    const lay = layoutTree(nodes);
    const ctx: TreeCtx = { nodes, ...lay };
    const frames: TrF[] = [];
    const out: number[] = [];
    if (variant === 'level') {
      const L = lvl.L;
      const q: number[] = [0];
      const push = (line: number, msg: string, cur: number) =>
        frames.push({ line, msg, cur, out: [...out], aux: q.map((i) => String(nodes[i].v)), auxLabel: 'queue (front at bottom)' });
      push(L.init, `Put the root ${nodes[0].v} in the queue.`, -1);
      while (q.length) {
        const id = q.shift()!;
        push(L.poll, `Take ${nodes[id].v} from the front of the queue.`, id);
        out.push(id);
        push(L.visit, `Visit ${nodes[id].v}.`, id);
        if (nodes[id].l >= 0) {
          q.push(nodes[id].l);
          push(L.left, `Queue its left child ${nodes[nodes[id].l].v}.`, id);
        }
        if (nodes[id].r >= 0) {
          q.push(nodes[id].r);
          push(L.right, `Queue its right child ${nodes[nodes[id].r].v}.`, id);
        }
      }
      push(L.loop, 'Queue is empty. Every level was visited left to right.', -1);
      return { frames, ctx };
    }
    const mk = recCodes[variant as 'pre' | 'in' | 'post'];
    const L = mk.L;
    const stack: number[] = [];
    const push = (line: number, msg: string, cur: number) =>
      frames.push({ line, msg, cur, out: [...out], aux: stack.map((i) => `traverse(${nodes[i].v})`), auxLabel: 'call stack' });
    const visit = (id: number) => {
      out.push(id);
      push(L.visit, `Visit ${nodes[id].v}.`, id);
    };
    const goChild = (id: number, side: 'l' | 'r') => {
      const c = nodes[id][side];
      const line = side === 'l' ? L.left : L.right;
      if (c < 0) {
        push(line, `${nodes[id].v} has no ${side === 'l' ? 'left' : 'right'} child, so that call returns immediately.`, id);
        return;
      }
      push(line, `Go ${side === 'l' ? 'left' : 'right'} to ${nodes[c].v}.`, id);
      rec(c);
      push(line, `Back at ${nodes[id].v}.`, id);
    };
    const rec = (id: number) => {
      stack.push(id);
      push(L.base, `Enter traverse(${nodes[id].v}).`, id);
      for (const step of variant === 'pre' ? ['v', 'l', 'r'] : variant === 'in' ? ['l', 'v', 'r'] : ['l', 'r', 'v']) {
        if (step === 'v') visit(id);
        else goChild(id, step as 'l' | 'r');
      }
      stack.pop();
    };
    rec(0);
    push(L.base, `Done. ${variant === 'in' ? 'Inorder of a BST comes out sorted.' : 'All nodes visited.'}`, -1);
    return { frames, ctx };
  },
  Render({ f, ctx }: { f: TrF; ctx: TreeCtx }) {
    const tnodes: TNode[] = ctx.nodes.map((n, i) => ({ id: i, label: n.v, ...ctx.pos[i] }));
    const edges = ctx.nodes.flatMap((n, i) => [n.l, n.r].filter((c) => c >= 0).map((c) => ({ a: i, b: c })));
    const tone: Record<string, Tone> = {};
    f.out.forEach((i) => (tone[i] = 'ok'));
    if (f.cur >= 0) tone[f.cur] = 'cur';
    return (
      <div className="split">
        <div className="split-main">
          <div className="cells-scroll">
            <div style={{ minWidth: Math.min(ctx.width, 520) }}>
              <GraphSvg nodes={tnodes} edges={edges} tone={tone} width={ctx.width} height={ctx.height} />
            </div>
          </div>
          <Chips label="visited order" items={f.out.map((i) => ctx.nodes[i].v)} tone={Object.fromEntries(f.out.map((_, k) => [k, 'ok']))} />
        </div>
        <StackView label={f.auxLabel} items={f.aux} empty="empty" />
      </div>
    );
  },
};

/* ---------------- Min-heap ---------------- */

const heap = marked(`
void offer(int x) {
    heap.add(x);                                  //#add
    int i = heap.size() - 1;
    while (i > 0 && heap.get((i - 1) / 2) > heap.get(i)) { //#upcmp
        swap(i, (i - 1) / 2);                     //#upswap
        i = (i - 1) / 2;
    }
}

int poll() {
    int min = heap.get(0);                        //#take
    heap.set(0, heap.get(heap.size() - 1));       //#last
    heap.remove(heap.size() - 1);
    int i = 0;
    while (true) {
        int l = 2 * i + 1, r = 2 * i + 2, s = i;  //#pick
        if (l < heap.size() && heap.get(l) < heap.get(s)) s = l;
        if (r < heap.size() && heap.get(r) < heap.get(s)) s = r;
        if (s == i) break;                        //#stop
        swap(i, s);                               //#downswap
        i = s;
    }
    return min;                                   //#ret
}
`);

interface HF extends Frame {
  h: number[];
  hot: number[];
  bad: boolean;
  out: number[];
}

export const heapViz: VizDef = {
  id: 'heap',
  title: 'Min-heap: offer and poll',
  blurb: 'A heap is a tree stored in an array. Inserting bubbles a value up; removing the min sinks the replacement down. Both are O(log n).',
  input: { label: 'Values to insert', default: '7, 3, 9, 1, 5, 8, 2', random: () => randInts(7, 1, 40).join(', ') },
  code: heap.code,
  generate(input) {
    const vals = parseNums(input, 1, 10);
    if (typeof vals === 'string') return { frames: [], error: vals };
    const L = heap.L;
    const h: number[] = [];
    const out: number[] = [];
    const frames: HF[] = [];
    const push = (line: number, msg: string, hot: number[] = [], bad = false) =>
      frames.push({ line, msg, h: [...h], hot, bad, out: [...out], vars: { size: h.length } });
    for (const x of vals) {
      h.push(x);
      let i = h.length - 1;
      push(L.add, `offer(${x}): append at index ${i}.`, [i]);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (h[p] > h[i]) {
          push(L.upcmp, `Parent ${h[p]} > ${h[i]}: heap order broken.`, [i, p], true);
          [h[p], h[i]] = [h[i], h[p]];
          push(L.upswap, `Swap them. ${h[p]} moves up.`, [p]);
          i = p;
        } else {
          push(L.upcmp, `Parent ${h[p]} ≤ ${h[i]}: in place.`, [i, p]);
          break;
        }
      }
    }
    push(L.ret, `All inserted. The minimum ${h[0]} is at the root. Now poll() repeatedly.`, [0]);
    while (h.length) {
      const min = h[0];
      push(L.take, `poll(): the root ${min} is the minimum.`, [0]);
      out.push(min);
      const last = h.pop()!;
      if (!h.length) {
        push(L.ret, `Heap is empty. Polled values come out sorted: ${out.join(', ')}.`);
        break;
      }
      h[0] = last;
      push(L.last, `Move the last element ${last} to the root.`, [0]);
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        let s = i;
        if (l < h.length && h[l] < h[s]) s = l;
        if (r < h.length && h[r] < h[s]) s = r;
        push(L.pick, `Smallest of ${[i, l, r].filter((k) => k < h.length).map((k) => h[k]).join(', ')} is ${h[s]}.`, [i, l, r].filter((k) => k < h.length));
        if (s === i) {
          push(L.stop, `${h[i]} is smaller than its children. Done sinking.`, [i]);
          break;
        }
        [h[i], h[s]] = [h[s], h[i]];
        push(L.downswap, `Swap ${h[s]} down with ${h[i]}.`, [s]);
        i = s;
      }
    }
    return { frames };
  },
  Render({ f }: { f: HF }) {
    const W = 520;
    const pos = layoutHeap(f.h.length, W);
    const H = f.h.length ? pos[pos.length - 1].y + 34 : 80;
    const tnodes: TNode[] = f.h.map((v, i) => ({ id: i, label: v, ...pos[i] }));
    const edges = f.h.slice(1).map((_, k) => ({ a: (k + 1 - 1) >> 1, b: k + 1 }));
    const tone: Record<string, Tone> = {};
    f.hot.forEach((i) => (tone[i] = f.bad ? 'bad' : 'cur'));
    const ct: Record<number, Tone> = {};
    f.hot.forEach((i) => (ct[i] = f.bad ? 'bad' : 'cur'));
    return (
      <>
        <GraphSvg nodes={tnodes} edges={edges} tone={tone} width={W} height={Math.max(H, 80)} />
        {f.h.length > 0 && <Cells label="backing array (children of i at 2i+1, 2i+2)" values={f.h} tone={ct} />}
        <Chips label="polled" items={f.out} />
      </>
    );
  },
};

/* ---------------- Graph: BFS / DFS / Dijkstra ---------------- */

const G = {
  names: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  pos: [
    [50, 150],
    [165, 55],
    [165, 245],
    [290, 150],
    [410, 55],
    [410, 245],
    [500, 150],
  ],
  edges: [
    [0, 1, 4],
    [0, 2, 2],
    [1, 2, 1],
    [1, 3, 5],
    [2, 3, 8],
    [2, 5, 10],
    [3, 4, 2],
    [3, 5, 6],
    [4, 6, 3],
    [5, 6, 2],
  ],
};
const adj: [number, number][][] = G.names.map(() => []);
for (const [a, b, w] of G.edges) {
  adj[a].push([b, w]);
  adj[b].push([a, w]);
}
adj.forEach((l) => l.sort((x, y) => x[0] - y[0]));

const bfs = marked(`
void bfs(int src) {
    Queue<Integer> q = new ArrayDeque<>();     //#init
    q.add(src); visited[src] = true;
    while (!q.isEmpty()) {                     //#loop
        int u = q.poll();                      //#poll
        for (int v : adj.get(u)) {             //#edge
            if (!visited[v]) {                 //#check
                visited[v] = true;             //#push
                q.add(v);
            }
        }
    }
}
`);
const dfs = marked(`
void dfs(int u) {
    visited[u] = true;                 //#visit
    for (int v : adj.get(u)) {         //#edge
        if (!visited[v])               //#check
            dfs(v);                    //#recurse
    }
}                                      //#back
`);
const dij = marked(`
int[] dijkstra(int src) {
    Arrays.fill(dist, INF); dist[src] = 0;            //#init
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]);
    pq.add(new int[]{src, 0});
    while (!pq.isEmpty()) {                           //#loop
        int[] top = pq.poll(); int u = top[0];        //#poll
        if (top[1] > dist[u]) continue;               //#stale
        for (int[] e : adj.get(u)) {                  //#edge
            int v = e[0], w = e[1];
            if (dist[u] + w < dist[v]) {              //#relax
                dist[v] = dist[u] + w;                //#update
                pq.add(new int[]{v, dist[v]});
            }
        }
    }
    return dist;                                      //#ret
}
`);

interface GF extends Frame {
  cur: number;
  seen: number[];
  done: number[];
  edge: [number, number] | null;
  edgeOk: boolean;
  aux: string[];
  auxLabel: string;
  dist?: number[];
  order: number[];
}

const ek = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;

export const graphViz: VizDef = {
  id: 'graph',
  title: 'Graph traversal: BFS, DFS, Dijkstra',
  blurb: 'BFS spreads out level by level with a queue. DFS dives deep with recursion. Dijkstra always expands the closest unfinished node using a min-heap.',
  input: { label: 'Start node (A–G)', default: 'A' },
  variants: [
    { key: 'bfs', label: 'BFS', code: bfs.code },
    { key: 'dfs', label: 'DFS', code: dfs.code },
    { key: 'dij', label: 'Dijkstra', code: dij.code },
  ],
  generate(input, variant) {
    const src = G.names.indexOf(input.trim().toUpperCase());
    if (src < 0) return { frames: [], error: 'Pick a start node from A to G.' };
    const N = G.names;
    const frames: GF[] = [];
    const seen = new Set<number>();
    const done = new Set<number>();
    const order: number[] = [];
    if (variant === 'bfs') {
      const L = bfs.L;
      const q: number[] = [];
      const push = (line: number, msg: string, cur: number, edge: [number, number] | null = null, edgeOk = false) =>
        frames.push({ line, msg, cur, seen: [...seen], done: [...done], edge, edgeOk, aux: q.map((i) => N[i]), auxLabel: 'queue (front at bottom)', order: [...order] });
      q.push(src);
      seen.add(src);
      push(L.init, `Start at ${N[src]}: mark it visited and queue it.`, -1);
      while (q.length) {
        const u = q.shift()!;
        order.push(u);
        push(L.poll, `Dequeue ${N[u]}.`, u);
        for (const [v] of adj[u]) {
          if (!seen.has(v)) {
            seen.add(v);
            q.push(v);
            push(L.push, `${N[v]} is new: mark visited, enqueue.`, u, [u, v], true);
          } else push(L.check, `${N[v]} already visited, skip.`, u, [u, v]);
        }
        done.add(u);
      }
      push(L.loop, `Queue empty. BFS order: ${order.map((i) => N[i]).join(' → ')}.`, -1);
      return { frames };
    }
    if (variant === 'dfs') {
      const L = dfs.L;
      const stack: number[] = [];
      const push = (line: number, msg: string, cur: number, edge: [number, number] | null = null, edgeOk = false) =>
        frames.push({ line, msg, cur, seen: [...seen], done: [...done], edge, edgeOk, aux: stack.map((i) => `dfs(${N[i]})`), auxLabel: 'call stack', order: [...order] });
      const rec = (u: number) => {
        stack.push(u);
        seen.add(u);
        order.push(u);
        push(L.visit, `Visit ${N[u]}.`, u);
        for (const [v] of adj[u]) {
          if (!seen.has(v)) {
            push(L.recurse, `${N[v]} not visited: go deeper.`, u, [u, v], true);
            rec(v);
            push(L.edge, `Back in dfs(${N[u]}).`, u);
          } else push(L.check, `${N[v]} already visited, skip.`, u, [u, v]);
        }
        done.add(u);
        stack.pop();
        push(L.back, `All neighbours of ${N[u]} done. Return.`, u);
      };
      rec(src);
      push(L.back, `DFS order: ${order.map((i) => N[i]).join(' → ')}.`, -1);
      return { frames };
    }
    const L = dij.L;
    const dist = N.map(() => Infinity);
    let pq: [number, number][] = [];
    const push = (line: number, msg: string, cur: number, edge: [number, number] | null = null, edgeOk = false) =>
      frames.push({
        line,
        msg,
        cur,
        seen: [...seen],
        done: [...done],
        edge,
        edgeOk,
        aux: [...pq].sort((a, b) => b[1] - a[1]).map(([v, d]) => `${N[v]}:${d}`),
        auxLabel: 'min-heap (smallest at bottom)',
        dist: [...dist],
        order: [...order],
      });
    dist[src] = 0;
    pq.push([src, 0]);
    seen.add(src);
    push(L.init, `dist[${N[src]}] = 0, everything else ∞.`, -1);
    while (pq.length) {
      pq.sort((a, b) => a[1] - b[1]);
      const [u, d] = pq.shift()!;
      push(L.poll, `Pop the closest entry: ${N[u]} at distance ${d}.`, u);
      if (d > dist[u]) {
        push(L.stale, `Stale entry (we already found ${dist[u]}). Skip.`, u);
        continue;
      }
      done.add(u);
      order.push(u);
      for (const [v, w] of adj[u]) {
        if (dist[u] + w < dist[v]) {
          const old = dist[v];
          dist[v] = dist[u] + w;
          seen.add(v);
          pq = [...pq, [v, dist[v]]];
          push(L.update, `Relax ${N[u]}→${N[v]}: ${dist[u]} + ${w} = ${dist[v]} < ${old === Infinity ? '∞' : old}. Update.`, u, [u, v], true);
        } else push(L.relax, `${N[u]}→${N[v]}: ${dist[u]} + ${w} is not better than ${dist[v]}.`, u, [u, v]);
      }
    }
    push(L.ret, `Shortest distances from ${N[src]}: ${N.map((n, i) => `${n}=${dist[i]}`).join(', ')}.`, -1);
    return { frames };
  },
  Render({ f }: { f: GF }) {
    const tone: Record<string, Tone> = {};
    f.seen.forEach((i) => (tone[i] = 'win'));
    f.done.forEach((i) => (tone[i] = 'ok'));
    if (f.cur >= 0) tone[f.cur] = 'cur';
    const edgeTone: Record<string, Tone> = {};
    if (f.edge) edgeTone[ek(...f.edge)] = f.edgeOk ? 'cur' : 'cmp';
    const nodes: TNode[] = G.names.map((n, i) => ({
      id: i,
      label: n,
      x: G.pos[i][0],
      y: G.pos[i][1],
      sub: f.dist ? (f.dist[i] === Infinity ? '∞' : String(f.dist[i])) : undefined,
    }));
    const edges = G.edges.map(([a, b, w]) => ({ a, b, w: f.dist ? w : undefined, key: ek(a, b) }));
    return (
      <div className="split">
        <div className="split-main">
          <GraphSvg nodes={nodes} edges={edges} tone={tone} edgeTone={edgeTone} width={550} height={300} />
          <Chips label={f.dist ? 'finalised order' : 'visit order'} items={f.order.map((i) => G.names[i])} />
        </div>
        <StackView label={f.auxLabel} items={f.aux} />
      </div>
    );
  },
};
