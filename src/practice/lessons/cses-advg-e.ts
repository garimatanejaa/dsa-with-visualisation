import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        int r = 0;
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }`;

export const ADVG_E: Lesson[] = [
  {
    id: 'cses-1704',
    gist: 'A tree network breaks apart if any single connection fails. Add the fewest new connections so that no single failure can disconnect it.',
    example: 'The tree 1–2, 1–3, 3–4, 3–5 has leaves 2, 4 and 5; adding 2–4 and 4–5 makes every connection lie on a cycle.',
    intuition:
      'Every leaf hangs on a single edge, so each leaf needs at least one new connection: with L leaves we need at least ⌈L/2⌉, since one new connection touches two leaves. That many is also enough. List the leaves in DFS order from a non-leaf root and join leaf i with leaf i + ⌊L/2⌋. Because of the DFS order, every subtree’s leaves sit in one contiguous block, and a block (unless it holds every leaf) always has a partner outside it, so every tree edge ends up on a cycle.',
    pattern: { name: 'Pair leaves across the DFS order', signals: ['Make a tree survive any single edge failure', 'Lower bound: every leaf needs an extra edge', 'Leaves of a subtree are contiguous in DFS order'] },
    dryRun: {
      input: 'edges 1–2, 1–3, 3–4, 3–5',
      steps: [
        { note: 'Root at 1 (not a leaf). DFS meets the leaves in the order 2, 4, 5.', state: 'L = 3, k = 2' },
        { note: 'Shift by ⌊3/2⌋ = 1: pair leaf 0 with leaf 1, and leaf 1 with leaf 2.', state: '2–4, 4–5' },
        { note: 'Edge 1–3 lies on the cycle 2–1–3–4–2; the others are covered too.', state: 'no bridge left' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try sets of new edges',
        idea: 'Add k edges for growing k and test whether any bridge remains.',
        code: java`
for (int k = 0; ; k++) for (each set of k new edges) if (noBridges()) return k;`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Only for tiny trees.',
      },
      {
        level: 'better',
        name: 'Pair leaves arbitrarily, then repair',
        idea: 'Pair leaves in any order, find remaining bridges and fix them with swaps.',
        code: java`
// pair neighbours, then swap partners while some edge is still a bridge`,
        tc: 'O(n²) with repeated bridge checks',
        sc: 'O(n)',
        why: 'Pairing nearby leaves can leave a whole branch hanging on one edge.',
        gain: 'Shows why the pairing order matters.',
      },
      {
        level: 'optimal',
        name: 'Half-shift pairing in DFS order',
        idea: 'Leaf i joins leaf i + ⌊L/2⌋; with odd L one leaf is used twice.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] head = new int[n + 1], nxt = new int[2 * (n - 1)], to = new int[2 * (n - 1)], deg = new int[n + 1];
        Arrays.fill(head, -1);
        for (int i = 0; i < n - 1; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
            deg[a]++; deg[b]++;
        }
        int root = 1;
        while (deg[root] == 1) root++;                            // n >= 3, so a non-leaf exists
        int[] stack = new int[n], leaves = new int[n];
        boolean[] seen = new boolean[n + 1];
        int sp = 0, L = 0;
        stack[sp++] = root; seen[root] = true;
        while (sp > 0) {
            int u = stack[--sp];
            if (deg[u] == 1) leaves[L++] = u;
            for (int e = head[u]; e != -1; e = nxt[e]) if (!seen[to[e]]) { seen[to[e]] = true; stack[sp++] = to[e]; }
        }
        int k = (L + 1) / 2;
        StringBuilder sb = new StringBuilder();
        sb.append(k).append('\n');
        for (int i = 0; i < k; i++) sb.append(leaves[i]).append(' ').append(leaves[i + L / 2]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One DFS and one pass over the leaves.',
        gain: 'Optimal count with a simple, provable pairing.',
      },
    ],
    edgeCases: [
      'Root at a non-leaf, or the root itself would be counted as a leaf.',
      'Odd L: the middle leaf is joined twice, which is fine.',
      'A star with L leaves needs ⌈L/2⌉ edges, matching the lower bound.',
    ],
    related: ['cses-2076', 'cses-1131', '/t/trees'],
  },
  {
    id: 'cses-1705',
    gist: 'For many queries (a, b, c) on a connected undirected graph, decide whether a can reach b without passing through city c.',
    example: 'In the sample, every route from 3 to 5 passes city 4, but a route from 3 to 5 that avoids 2 exists.',
    intuition:
      'Removing c only matters if c is a cut vertex. Build the block-cut tree: one node per city and one node per biconnected block, with each city joined to the blocks that contain it. Inside a block there are always two disjoint routes, so the only cities that can be unavoidable between a and b are the cut vertices on the tree path between a’s node and b’s node. So the answer is NO exactly when c lies on that tree path (which includes c = a or c = b), checked with LCA distances.',
    pattern: { name: 'Block-cut tree + path membership', signals: ['Avoid one vertex, many queries', 'Undirected and connected', 'Cut vertices behave like tree nodes'] },
    dryRun: {
      input: 'edges 1–2, 1–3, 2–3, 2–4, 3–4, 4–5',
      steps: [
        { note: 'Blocks: {1, 2, 3, 4} and {4, 5}. City 4 is the only cut vertex.', state: 'tree: 1,2,3 – B1 – 4 – B2 – 5' },
        { note: 'Query 1 4 2: path 1 – B1 – 4 skips 2.', state: 'YES' },
        { note: 'Query 3 5 4: path 3 – B1 – 4 – B2 – 5 passes 4.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS without c per query',
        idea: 'Delete c and search from a.',
        code: java`
for (each query) answer = (c != a && c != b && reachableWithout(a, b, c));`,
        tc: 'O(q·(n + m))',
        sc: 'O(n + m)',
        why: '3·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Only cut vertices need work',
        idea: 'If c is not an articulation point the answer is YES; otherwise BFS.',
        code: java`
if (!isCut[c]) answer = (c != a && c != b); else answer = reachableWithout(a, b, c);`,
        tc: 'O(q·(n + m)) worst case',
        sc: 'O(n + m)',
        why: 'Queries can all name cut vertices.',
        gain: 'Fast when cut vertices are rare.',
      },
      {
        level: 'optimal',
        name: 'Block-cut tree with LCA',
        idea: 'c is unavoidable iff dist(a, c) + dist(c, b) = dist(a, b) in the tree.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int N, E;
    static int[] th, tn, tt;

    static void link(int x, int y) {
        tt[E] = y; tn[E] = th[x]; th[x] = E++;
        tt[E] = x; tn[E] = th[y]; th[y] = E++;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), q = nextInt();
        int[] head = new int[n + 1], nxt = new int[2 * m], to = new int[2 * m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            if (a == b) continue;                                 // a self loop changes nothing
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
        th = new int[2 * n + 2]; tn = new int[4 * n + 4]; tt = new int[4 * n + 4];
        Arrays.fill(th, -1);
        N = n;
        int[] tin = new int[n + 1], low = new int[n + 1], it = new int[n + 1], pe = new int[n + 1];
        int[] call = new int[n], vs = new int[n];
        int cs = 0, vsp = 0, timer = 0;
        for (int v = 1; v <= n; v++) it[v] = head[v];
        tin[1] = low[1] = ++timer; pe[1] = -1;
        call[cs++] = 1; vs[vsp++] = 1;
        while (cs > 0) {
            int u = call[cs - 1], e = it[u];
            if (e != -1) {
                it[u] = nxt[e];
                if ((e >> 1) == pe[u]) continue;                  // do not go back along the same edge
                int v = to[e];
                if (tin[v] == 0) { pe[v] = e >> 1; tin[v] = low[v] = ++timer; call[cs++] = v; vs[vsp++] = v; }
                else low[u] = Math.min(low[u], tin[v]);
            } else {
                cs--;
                if (cs == 0) break;
                int p = call[cs - 1];
                low[p] = Math.min(low[p], low[u]);
                if (low[u] >= tin[p]) {                           // u's subtree with p forms a block
                    int B = ++N;
                    while (true) { int x = vs[--vsp]; link(x, B); if (x == u) break; }
                    link(p, B);
                }
            }
        }
        int LOG = 1;
        while ((1 << LOG) < N) LOG++;
        int[][] up = new int[LOG + 1][N + 1];
        int[] depth = new int[N + 1], order = new int[N];
        boolean[] seen = new boolean[N + 1];
        int cnt = 0;
        order[cnt++] = 1; seen[1] = true; up[0][1] = 1;
        for (int i = 0; i < cnt; i++) {
            int u = order[i];
            for (int e = th[u]; e != -1; e = tn[e]) {
                int v = tt[e];
                if (!seen[v]) { seen[v] = true; up[0][v] = u; depth[v] = depth[u] + 1; order[cnt++] = v; }
            }
        }
        for (int j = 1; j <= LOG; j++) for (int v = 1; v <= N; v++) up[j][v] = up[j - 1][up[j - 1][v]];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int a = nextInt(), b = nextInt(), c = nextInt();
            boolean blocked = dist(a, c, up, depth, LOG) + dist(c, b, up, depth, LOG) == dist(a, b, up, depth, LOG);
            sb.append(blocked ? "NO\n" : "YES\n");
        }
        System.out.print(sb);
    }

    static int dist(int x, int y, int[][] up, int[] depth, int LOG) {
        int d = depth[x] + depth[y];
        if (depth[x] < depth[y]) { int t = x; x = y; y = t; }
        for (int j = LOG; j >= 0; j--) if (depth[x] - (1 << j) >= depth[y]) x = up[j][x];
        if (x != y) {
            for (int j = LOG; j >= 0; j--) if (up[j][x] != up[j][y]) { x = up[j][x]; y = up[j][y]; }
            x = up[0][x];
        }
        return d - 2 * depth[x];
    }
}`,
        tc: 'O(n + m + q log n)',
        sc: 'O(n log n + m)',
        why: 'One DFS builds the tree; each query is three LCA lookups.',
        gain: 'Every query answered in logarithmic time.',
      },
    ],
    edgeCases: [
      'c = a or c = b: always NO, and the path test covers it automatically.',
      'Parallel roads: skip the parent edge by its id, not by the parent city.',
      'A city that is not a cut vertex is a leaf of the block-cut tree, so it can only be on the path as an end.',
    ],
    related: ['cses-2077', 'cses-1704', '/t/graphs'],
  },
  {
    id: 'cses-1752',
    gist: 'In a tree, choose as many cities as possible for offices so that every two offices are at least d roads apart.',
    example: 'For the path 1–2–3 with 4 and 5 hanging off 3 and d = 3, two offices fit, such as 1 and 4.',
    intuition:
      'Go from the deepest city upward and take a city whenever it is at least d away from every office taken so far. Taking the deepest available city is safe: any other choice for the bottom of the tree blocks at least as much of the rest. The work is answering “how far is the nearest office?” quickly as offices are added. Centroid decomposition does this: every city has about log n centroid ancestors, each storing the distance to its nearest office in its piece, so both the query and the update touch log n values.',
    pattern: { name: 'Deepest-first greedy + centroid decomposition for nearest marked node', signals: ['Pick nodes pairwise far apart in a tree', 'Greedy from the leaves up', 'Dynamic nearest-marked-node distance'] },
    dryRun: {
      input: 'edges 1–2, 2–3, 3–4, 3–5, d = 3; depths from 1: 0, 1, 2, 3, 3',
      steps: [
        { note: 'Deepest first: take 4 (no offices yet).', state: 'offices {4}' },
        { note: 'Next 5 is 2 away from 4, skip. 3 is 1 away, skip. 2 is 2 away, skip.', state: '' },
        { note: '1 is 3 away from 4, take it.', state: '2 offices: 1 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset',
        idea: 'Check all pairs in each subset.',
        code: java`
for (int mask = 0; mask < 1 << n; mask++) if (farApart(mask)) best = Math.max(best, Integer.bitCount(mask));`,
        tc: 'O(2^n·n²)',
        sc: 'O(n²)',
        why: 'Only for about 20 cities.',
      },
      {
        level: 'better',
        name: 'Greedy with a BFS per city',
        idea: 'Same greedy, but check each city by searching up to distance d − 1.',
        code: java`
if (bfsFindsOfficeWithin(v, d - 1) == false) take(v);`,
        tc: 'O(n²) for large d',
        sc: 'O(n)',
        why: 'Each check can visit the whole tree.',
        gain: 'Correct answers with the right greedy.',
      },
      {
        level: 'optimal',
        name: 'Greedy with centroid ancestors',
        idea: 'best[c] = distance from centroid c to its nearest office; query and update along log n ancestors.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), d = nextInt();
        int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n];
        Arrays.fill(head, -1);
        for (int i = 0; i < n - 1; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
        int[] order = new int[n], par = new int[n + 1];
        order[0] = 1; par[1] = 0;
        int cnt = 1;
        for (int i = 0; i < cnt; i++) {
            int u = order[i];
            for (int e = head[u]; e != -1; e = nxt[e]) if (to[e] != par[u]) { par[to[e]] = u; order[cnt++] = to[e]; }
        }
        // centroid decomposition
        int LV = 20;
        int[][] dist = new int[LV][];
        boolean[] removed = new boolean[n + 1];
        int[] cpar = new int[n + 1], clev = new int[n + 1], sub = new int[n + 1], bp = new int[n + 1], q = new int[n];
        int[] stRoot = new int[n], stPar = new int[n], stLev = new int[n];
        int sp = 0;
        stRoot[sp] = 1; stPar[sp] = 0; stLev[sp++] = 0;
        while (sp > 0) {
            sp--;
            int r = stRoot[sp], pc = stPar[sp], lev = stLev[sp];
            if (dist[lev] == null) dist[lev] = new int[n + 1];
            int qt = 0;
            q[qt++] = r; bp[r] = 0;
            for (int i = 0; i < qt; i++) {
                int u = q[i];
                for (int e = head[u]; e != -1; e = nxt[e]) { int v = to[e]; if (v != bp[u] && !removed[v]) { bp[v] = u; q[qt++] = v; } }
            }
            for (int i = qt - 1; i >= 0; i--) { int u = q[i]; sub[u] = 1; for (int e = head[u]; e != -1; e = nxt[e]) { int v = to[e]; if (v != bp[u] && !removed[v]) sub[u] += sub[v]; } }
            int c = r;
            boolean moved = true;
            while (moved) {
                moved = false;
                for (int e = head[c]; e != -1; e = nxt[e]) {
                    int v = to[e];
                    if (v != bp[c] && !removed[v] && sub[v] * 2 > qt) { c = v; moved = true; break; }
                }
            }
            int[] dl = dist[lev];
            qt = 0; q[qt++] = c; bp[c] = 0; dl[c] = 0;
            for (int i = 0; i < qt; i++) {
                int u = q[i];
                for (int e = head[u]; e != -1; e = nxt[e]) { int v = to[e]; if (v != bp[u] && !removed[v]) { bp[v] = u; dl[v] = dl[u] + 1; q[qt++] = v; } }
            }
            removed[c] = true; cpar[c] = pc; clev[c] = lev;
            for (int e = head[c]; e != -1; e = nxt[e]) if (!removed[to[e]]) { stRoot[sp] = to[e]; stPar[sp] = c; stLev[sp++] = lev + 1; }
        }
        final int INF = 1_000_000_000;
        int[] best = new int[n + 1];
        Arrays.fill(best, INF);
        boolean[] office = new boolean[n + 1];
        int k = 0;
        for (int i = n - 1; i >= 0; i--) {                       // deepest first
            int v = order[i], near = INF;
            for (int c = v; c != 0; c = cpar[c]) near = Math.min(near, best[c] + dist[clev[c]][v]);
            if (near < d) continue;
            office[v] = true; k++;
            for (int c = v; c != 0; c = cpar[c]) best[c] = Math.min(best[c], dist[clev[c]][v]);
        }
        StringBuilder sb = new StringBuilder();
        sb.append(k).append('\n');
        for (int v = 1; v <= n; v++) if (office[v]) sb.append(v).append(' ');
        System.out.println(sb.toString().trim());
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n log n)',
        why: 'Each city has about log n centroid ancestors.',
        gain: 'Nearest-office checks in logarithmic time.',
      },
    ],
    edgeCases: [
      'd = 1: every city can hold an office.',
      'd larger than the diameter: only one office fits.',
      'Process strictly by depth from a fixed root; ties can be in any order.',
    ],
    related: ['cses-1130', 'cses-1131', '/t/trees'],
  },
  {
    id: 'cses-1685',
    gist: 'Add the fewest one-way flights so that every city can reach every other city.',
    example: 'With 1→2→3→1 and both 1 and 3 flying to 4, one extra flight from 4 back into the cycle is enough.',
    intuition:
      'Shrink each strongly connected component to a single node; the result is a DAG. A component with no incoming flight (a source) needs a new incoming flight, and one with no outgoing flight (a sink) needs a new outgoing one, so at least max(sources, sinks) flights are needed (0 if there is only one component). That many is also enough: match as many sources to sinks as possible with source-to-sink paths, chain the matched pairs into one big cycle (each sink to the next pair’s source), then connect each leftover sink to a leftover source, and any extras to the cycle.',
    pattern: { name: 'SCC condensation + source/sink pairing', signals: ['Make a directed graph strongly connected', 'Count sources and sinks of the condensation', 'Answer max(sources, sinks)'] },
    dryRun: {
      input: '1→2, 2→3, 3→1, 1→4, 3→4',
      steps: [
        { note: 'Components: A = {1, 2, 3} and B = {4}. A → B.', state: 'sources {A}, sinks {B}' },
        { note: 'Match A with B; the cycle of matched pairs needs B → A.', state: '1 flight' },
        { note: 'Use representative cities: 4 → 1.', state: '1\n4 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Add edges greedily and recheck',
        idea: 'Repeatedly add some edge between components and recompute SCCs.',
        code: java`
while (sccCount() > 1) addSomeEdge();`,
        tc: 'O(k·(n + m))',
        sc: 'O(n + m)',
        why: 'Slow and, done naively, not minimal.',
      },
      {
        level: 'better',
        name: 'Connect sinks to sources in a ring',
        idea: 'Join sink i to source i + 1 without matching first.',
        code: java`
for (int i = 0; i < k; i++) add(sink[i], source[(i + 1) % k]);`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Right count, but some orders leave parts disconnected.',
        gain: 'Shows why the matched pairs come first.',
      },
      {
        level: 'optimal',
        name: 'Eswaran–Tarjan pairing',
        idea: 'Greedy DFS matches sources to reachable sinks, then the pairs form a cycle and leftovers attach.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] A = new int[m], B = new int[m];
        int[] oh = new int[n + 1], on = new int[m], ih = new int[n + 1], inx = new int[m];
        Arrays.fill(oh, -1); Arrays.fill(ih, -1);
        for (int i = 0; i < m; i++) {
            A[i] = nextInt(); B[i] = nextInt();
            on[i] = oh[A[i]]; oh[A[i]] = i;
            inx[i] = ih[B[i]]; ih[B[i]] = i;
        }
        // Kosaraju: finish order on the graph, then components on the reverse graph
        int[] fin = new int[n], it = new int[n + 1], stack = new int[n];
        boolean[] seen = new boolean[n + 1];
        int fc = 0;
        for (int s = 1; s <= n; s++) {
            if (seen[s]) continue;
            int sp = 0;
            stack[sp++] = s; seen[s] = true; it[s] = oh[s];
            while (sp > 0) {
                int u = stack[sp - 1], e = it[u];
                if (e != -1) {
                    it[u] = on[e];
                    int v = B[e];
                    if (!seen[v]) { seen[v] = true; it[v] = oh[v]; stack[sp++] = v; }
                } else { fin[fc++] = u; sp--; }
            }
        }
        int[] comp = new int[n + 1];
        Arrays.fill(comp, -1);
        int C = 0;
        for (int i = n - 1; i >= 0; i--) {
            int s = fin[i];
            if (comp[s] != -1) continue;
            int sp = 0;
            stack[sp++] = s; comp[s] = C;
            while (sp > 0) {
                int u = stack[--sp];
                for (int e = ih[u]; e != -1; e = inx[e]) if (comp[A[e]] == -1) { comp[A[e]] = C; stack[sp++] = A[e]; }
            }
            C++;
        }
        if (C == 1) { System.out.println(0); return; }
        int[] rep = new int[C];
        Arrays.fill(rep, Integer.MAX_VALUE);
        for (int v = 1; v <= n; v++) rep[comp[v]] = Math.min(rep[comp[v]], v);
        int[] cnt = new int[C + 1];
        boolean[] hasIn = new boolean[C], hasOut = new boolean[C];
        for (int i = 0; i < m; i++) {
            int x = comp[A[i]], y = comp[B[i]];
            if (x != y) { cnt[x + 1]++; hasOut[x] = true; hasIn[y] = true; }
        }
        for (int c = 0; c < C; c++) cnt[c + 1] += cnt[c];
        int[] adj = new int[cnt[C]], fill = Arrays.copyOf(cnt, C + 1);
        for (int i = 0; i < m; i++) {                             // input order
            int x = comp[A[i]], y = comp[B[i]];
            if (x != y) adj[fill[x]++] = y;
        }
        Integer[] byRep = new Integer[C];
        for (int c = 0; c < C; c++) byRep[c] = c;
        Arrays.sort(byRep, (x, y) -> Integer.compare(rep[x], rep[y]));
        boolean[] visited = new boolean[C], usedSrc = new boolean[C], usedSnk = new boolean[C];
        int[] ms = new int[C], mt = new int[C], ptr = new int[C], cst = new int[C];
        int p = 0;
        for (int s : byRep) {
            if (hasIn[s]) continue;                               // only sources start a search
            if (visited[s]) continue;
            int found = -1;
            visited[s] = true;
            if (!hasOut[s]) found = s;
            else {
                int sp = 0;
                cst[sp++] = s; ptr[s] = cnt[s];
                while (sp > 0 && found == -1) {
                    int u = cst[sp - 1];
                    if (ptr[u] < cnt[u + 1]) {
                        int v = adj[ptr[u]++];
                        if (visited[v]) continue;
                        visited[v] = true;
                        if (!hasOut[v]) found = v;
                        else { ptr[v] = cnt[v]; cst[sp++] = v; }
                    } else sp--;
                }
            }
            if (found != -1) { ms[p] = s; mt[p] = found; p++; usedSrc[s] = true; usedSnk[found] = true; }
        }
        int[] s2 = new int[C], t2 = new int[C];
        int a2 = 0, b2 = 0;
        for (int c : byRep) {
            if (!hasIn[c] && !usedSrc[c]) s2[a2++] = c;
            if (!hasOut[c] && !usedSnk[c]) t2[b2++] = c;
        }
        StringBuilder sb = new StringBuilder();
        int total = p + Math.max(a2, b2);
        sb.append(total).append('\n');
        for (int i = 0; i < p; i++) sb.append(rep[mt[i]]).append(' ').append(rep[ms[(i + 1) % p]]).append('\n');
        int both = Math.min(a2, b2);
        for (int i = 0; i < both; i++) sb.append(rep[t2[i]]).append(' ').append(rep[s2[i]]).append('\n');
        for (int i = both; i < b2; i++) sb.append(rep[t2[i]]).append(' ').append(rep[ms[0]]).append('\n');   // extra sinks
        for (int i = both; i < a2; i++) sb.append(rep[mt[0]]).append(' ').append(rep[s2[i]]).append('\n');   // extra sources
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Kosaraju, one condensation pass and one shared DFS for the matching.',
        gain: 'Provably minimal and always valid.',
      },
    ],
    edgeCases: [
      'Already strongly connected: print 0.',
      'An isolated city is both a source and a sink and matches with itself.',
      'Print real city numbers: pick one representative per component.',
    ],
    related: ['cses-1682', 'cses-1683', '/t/graphs'],
  },
];
