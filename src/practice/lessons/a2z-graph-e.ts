import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const DSU = java`
    static int[] par, sz;

    static void init(int n) {
        par = new int[n]; sz = new int[n];
        for (int i = 0; i < n; i++) { par[i] = i; sz[i] = 1; }
    }

    static int find(int x) {
        while (par[x] != x) { par[x] = par[par[x]]; x = par[x]; }   // path halving
        return x;
    }

    static boolean union(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) { int t = a; a = b; b = t; }              // union by size
        par[b] = a; sz[a] += sz[b];
        return true;
    }`;

const WUND = 'The first line holds n and m: n vertices numbered 0 to n − 1 and m undirected edges, one “u v w” line each for an edge of weight w.';

export const A2Z_GRAPH_E: Lesson[] = [
  {
    id: 'a2z-min-multiplications',
    gist: 'You start with a number and may multiply it by any value from a given list; after each step the number is taken modulo 100000. Find the fewest steps to reach a target, or -1. The first line holds n (up to 1000), the second the n multipliers (1 to 10⁵), the third the start and the target (both below 100000).',
    example: 'Multipliers 2 5 7, start 3, target 30 → 2 (3·2 = 6, 6·5 = 30).',
    intuition: 'There are only 100000 possible values, so treat each value as a vertex and each multiplication as an edge of cost 1. The fewest steps is then a BFS distance. Striver presents it with Dijkstra, but with equal step costs BFS is the same thing, faster.',
    pattern: { name: 'BFS over a state space', signals: ['Fewest operations', 'Values bounded by a modulus'] },
    viz: 'graph',
    dryRun: {
      input: '2 5 7, 3 → 30',
      steps: [
        { note: 'Step 1: 6, 15, 21.', state: '' },
        { note: 'Step 2 from 6: 12, 30. Target reached.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all sequences', idea: 'Recursion over lengths 1, 2, 3 …', code: java`
// iterative deepening over multiplier sequences`, tc: 'O(n^steps)', sc: 'O(steps)', why: 'Repeats the same values endlessly.' },
      { level: 'better', name: 'Dijkstra with cost 1', idea: 'Striver’s version.', code: java`
// priority queue of (steps, value)`, tc: 'O(10⁵ · n · log)', sc: 'O(10⁵)', why: 'Correct, with an unneeded log factor.' },
      { level: 'optimal', name: 'BFS over the 10⁵ values', idea: 'Each value is visited once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int start = ni(), end = ni();
        final int MOD = 100000;
        int[] dist = new int[MOD];
        Arrays.fill(dist, -1);
        int[] q = new int[MOD];
        int h = 0, t = 0;
        dist[start] = 0;
        q[t++] = start;
        while (h < t) {
            int x = q[h++];
            if (x == end) break;
            for (int m : a) {
                int y = (int) ((long) x * m % MOD);
                if (dist[y] == -1) { dist[y] = dist[x] + 1; q[t++] = y; }
            }
        }
        System.out.println(dist[end]);
    }
}`), tc: 'O(10⁵ · n)', sc: 'O(10⁵)', why: 'Each value expanded once with n edges.', gain: 'No heap needed.' },
    ],
    edgeCases: ['start = end: 0.', 'Multiply in long: 99999 · 10⁵ overflows int.'],
    related: ['a2z-shortest-path-unit', 'a2z-word-ladder', 'a2z-dijkstra'],
  },
  {
    id: 'a2z-bellman-ford',
    gist: 'Find shortest distances from a source in a directed graph whose weights may be negative. The first line holds n and m (n up to 500, m up to 5000), then m lines “u v w” with weights from −1000 to 1000, then the source. If a negative cycle can be reached from the source, print NEGATIVE CYCLE. Otherwise print the n distances, with INF for unreachable vertices.',
    example: 'Edges 0→1 (4), 0→2 (5), 1→2 (−3), source 0 → 0 4 1.',
    intuition: 'A shortest path without cycles uses at most n − 1 edges. Relaxing every edge once extends all correct paths by one edge, so n − 1 rounds find every shortest distance. If an n-th round still improves something, a negative cycle is reachable and distances have no minimum.',
    pattern: { name: 'Relax all edges n − 1 times', signals: ['Negative weights', 'Detect a negative cycle'] },
    viz: 'graph',
    dryRun: {
      input: 'source 0',
      steps: [
        { note: 'Round 1: d1 = 4, d2 = 5, then 4 − 3 = 1.', state: '0 4 1' },
        { note: 'Round 2 changes nothing; the extra check finds no cycle.', state: '0 4 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Enumerate paths', idea: 'Every simple path from the source.', code: java`
// DFS over simple paths`, tc: 'Exponential', sc: 'O(n)', why: 'Too many paths.' },
      { level: 'optimal', name: 'Bellman–Ford', idea: 'n − 1 rounds, then one test round.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] u = new int[m], v = new int[m], w = new int[m];
        for (int i = 0; i < m; i++) { u[i] = ni(); v[i] = ni(); w[i] = ni(); }
        int src = ni();
        final long INF = Long.MAX_VALUE;
        long[] d = new long[n];
        Arrays.fill(d, INF);
        d[src] = 0;
        for (int round = 1; round < n; round++) {
            boolean changed = false;
            for (int i = 0; i < m; i++)
                if (d[u[i]] != INF && d[u[i]] + w[i] < d[v[i]]) { d[v[i]] = d[u[i]] + w[i]; changed = true; }
            if (!changed) break;                            // already final
        }
        for (int i = 0; i < m; i++)
            if (d[u[i]] != INF && d[u[i]] + w[i] < d[v[i]]) { System.out.println("NEGATIVE CYCLE"); return; }
        StringBuilder sb = new StringBuilder();
        for (int x = 0; x < n; x++) sb.append(x > 0 ? " " : "").append(d[x] == INF ? "INF" : String.valueOf(d[x]));
        System.out.println(sb);
    }
}`), tc: 'O(n · m)', sc: 'O(n)', why: 'At most n − 1 useful rounds.', gain: 'Early exit when a round changes nothing.' },
    ],
    edgeCases: ['A negative cycle the source cannot reach does not matter.', 'Skip relaxing from INF vertices, or INF + negative looks finite.'],
    related: ['a2z-dijkstra', 'a2z-cheapest-flights', 'a2z-floyd-warshall'],
  },
  {
    id: 'a2z-floyd-warshall',
    gist: 'Find the shortest distance between every pair of vertices of a directed graph. The first line holds n and m (n up to 150), then m lines “u v w” with weights from 0 to 1000. Print n lines of n distances, with INF where there is no path.',
    example: 'Edges 0→1 (3), 1→2 (1), 0→2 (7) → row 0 is 0 3 4.',
    intuition: 'Allow intermediate vertices one at a time. After step k, dist[i][j] is the best path whose middle vertices are all in 0..k. Adding vertex k as a middle option only changes dist[i][j] to dist[i][k] + dist[k][j] if that is shorter.',
    pattern: { name: 'DP over allowed middle vertices', signals: ['All-pairs shortest paths', 'Small n'] },
    viz: 'graph',
    dryRun: {
      input: 'k = 1',
      steps: [
        { note: 'Through vertex 1: dist[0][2] = min(7, 3 + 1) = 4.', state: '0 3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Bellman–Ford from every vertex', idea: 'n runs.', code: java`
for (int s = 0; s < n; s++) bellmanFord(s);`, tc: 'O(n² · m)', sc: 'O(n²)', why: 'Much slower on dense graphs.' },
      { level: 'better', name: 'Dijkstra from every vertex', idea: 'Works with non-negative weights.', code: java`
for (int s = 0; s < n; s++) dijkstra(s);`, tc: 'O(n · m log n)', sc: 'O(n²)', why: 'Faster on sparse graphs; more code.' },
      { level: 'optimal', name: 'Floyd–Warshall', idea: 'Three loops with k outermost.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        final int INF = Integer.MAX_VALUE / 2;              // halved so INF + INF does not overflow
        int[][] d = new int[n][n];
        for (int[] row : d) Arrays.fill(row, INF);
        for (int i = 0; i < n; i++) d[i][i] = 0;
        for (int i = 0; i < m; i++) { int u = ni(), v = ni(), w = ni(); d[u][v] = Math.min(d[u][v], w); }
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) sb.append(j > 0 ? " " : "").append(d[i][j] >= INF ? "INF" : String.valueOf(d[i][j]));
            sb.append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n³)', sc: 'O(n²)', why: 'n³ simple steps.', gain: 'Short code; handles negative edges too, and d[i][i] < 0 reveals a negative cycle.' },
    ],
    edgeCases: ['Several edges between the same pair: keep the cheapest.', 'k must be the outer loop.'],
    related: ['a2z-city-fewest-neighbours', 'a2z-bellman-ford', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-city-fewest-neighbours',
    gist: `For each city, count the other cities within a distance threshold along the roads. Print the city with the fewest such neighbours; on a tie, print the larger city number. ${WUND} Weights are 1 to 10⁴, n is up to 100, and the last line holds the threshold (1 to 10⁴).`,
    example: 'n 4: 0-1 (3), 1-2 (1), 1-3 (4), 2-3 (1), threshold 4 → 3.',
    intuition: 'Every city needs its distances to all others, and n is at most 100, so compute all pairs with Floyd–Warshall. Then count, per city, how many distances are within the threshold.',
    pattern: { name: 'All-pairs distances, then count', signals: ['Compare every source', 'Small n'] },
    viz: 'graph',
    dryRun: {
      input: 'threshold 4',
      steps: [
        { note: 'Within 4: city 0 → {1, 2}, city 1 → {0, 2, 3}, city 2 → {0, 1, 3}, city 3 → {1, 2}.', state: '' },
        { note: 'Cities 0 and 3 tie at 2; the larger is 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Dijkstra from every city', idea: 'n heap runs.', code: java`
for (int s = 0; s < n; s++) count(dijkstra(s));`, tc: 'O(n · m log n)', sc: 'O(n + m)', why: 'Good for big sparse graphs.' },
      { level: 'optimal', name: 'Floyd–Warshall and count', idea: 'n ≤ 100 makes n³ tiny.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        final int INF = Integer.MAX_VALUE / 2;
        int[][] d = new int[n][n];
        for (int[] row : d) Arrays.fill(row, INF);
        for (int i = 0; i < n; i++) d[i][i] = 0;
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni(), w = ni();
            d[u][v] = Math.min(d[u][v], w); d[v][u] = Math.min(d[v][u], w);
        }
        int th = ni();
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
        int best = -1, bestCount = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            int c = 0;
            for (int j = 0; j < n; j++) if (j != i && d[i][j] <= th) c++;
            if (c <= bestCount) { bestCount = c; best = i; }    // <= keeps the larger index on ties
        }
        System.out.println(best);
    }
}`), tc: 'O(n³)', sc: 'O(n²)', why: 'One all-pairs run.', gain: 'Simplest correct code at this size.' },
    ],
    edgeCases: ['Ties go to the larger number: compare with <=.', 'A city alone counts 0 neighbours.'],
    related: ['a2z-floyd-warshall', 'a2z-dijkstra', '/t/graphs'],
  },
  {
    id: 'a2z-prims-mst',
    gist: `Find the total weight of a minimum spanning tree of a connected undirected graph, the cheapest set of edges that connects every vertex. ${WUND} n is up to 10⁵, m up to 2·10⁵, and weights are 1 to 10⁹.`,
    example: 'n 3: 0-1 (5), 1-2 (3), 0-2 (1) → 4.',
    intuition: 'Grow one tree from vertex 0. At each step, the cheapest edge leaving the tree is always safe to add: any spanning tree must cross from the tree to the rest somewhere, and swapping in the cheapest crossing edge never costs more. A min-heap of edges leaving the tree finds it.',
    pattern: { name: 'Greedy growth with a heap', signals: ['Minimum spanning tree', 'Connect everything cheaply'] },
    viz: 'graph',
    dryRun: {
      input: '0-1 (5), 1-2 (3), 0-2 (1)',
      steps: [
        { note: 'From 0: cheapest edge 0-2 (1). Tree {0, 2}.', state: '1' },
        { note: 'Cheapest leaving: 2-1 (3). Tree has all three.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Prim with an array', idea: 'Scan all vertices for the cheapest key each step.', code: java`
for (int it = 0; it < n; it++) { int u = argminKey(); add(u); updateKeys(u); }`, tc: 'O(n² + m)', sc: 'O(n)', why: 'Great for dense graphs, too slow for 10⁵ vertices.' },
      { level: 'optimal', name: 'Prim with a heap', idea: 'Push neighbours; skip vertices already in the tree.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] head = new int[n], nxt = new int[2 * m], to = new int[2 * m], wt = new int[2 * m];
        Arrays.fill(head, -1);
        int ec = 0;
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni(), w = ni();
            to[ec] = v; wt[ec] = w; nxt[ec] = head[u]; head[u] = ec++;
            to[ec] = u; wt[ec] = w; nxt[ec] = head[v]; head[v] = ec++;
        }
        boolean[] in = new boolean[n];
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        pq.add(new long[] { 0, 0 });
        long total = 0;
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (in[u]) continue;                            // already joined by a cheaper edge
            in[u] = true;
            total += top[0];
            for (int e = head[u]; e != -1; e = nxt[e]) if (!in[to[e]]) pq.add(new long[] { wt[e], to[e] });
        }
        System.out.println(total);
    }
}`), tc: 'O(m log m)', sc: 'O(n + m)', why: 'Each edge pushed at most twice.', gain: 'Total can reach 10¹⁴: long.' },
    ],
    edgeCases: ['n = 1: 0.', 'Parallel edges: the heap picks the cheapest.'],
    related: ['a2z-kruskal', 'a2z-disjoint-set', '/t/greedy'],
  },
  {
    id: 'a2z-disjoint-set',
    gist: 'Start with n elements, each in its own group, and answer q operations: “1 u v” joins the groups of u and v, and “2 u v” asks whether u and v are in the same group (print YES or NO). The first line holds n and q (up to 10⁵ and 2·10⁵); elements are 0 to n − 1.',
    example: 'n 5: 1 0 1, 1 2 3, 2 0 2 → NO; 1 1 2, 2 0 3 → YES.',
    intuition: 'Store each group as a tree and name it by its root. Two elements are together when their roots match. Two tricks keep the trees flat: attach the smaller tree under the larger (union by size), and point nodes closer to the root as you walk up (path compression). Together they make each operation almost constant time.',
    pattern: { name: 'Union–find', signals: ['Merge groups', 'Are these connected?', 'Edges arrive over time'] },
    viz: 'graph',
    dryRun: {
      input: 'n 5',
      steps: [
        { note: 'Union 0 1 and union 2 3: groups {0,1}, {2,3}, {4}.', state: '' },
        { note: 'Find 0 and 2: different roots → NO.', state: 'NO' },
        { note: 'Union 1 2: {0,1,2,3}. Find 0 and 3: same root → YES.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Group labels with relabelling', idea: 'On union, rewrite every label of one group.', code: java`
for (int i = 0; i < n; i++) if (label[i] == lb) label[i] = la;`, tc: 'O(n) per union', sc: 'O(n)', why: 'n unions cost n².' },
      { level: 'optimal', name: 'Union by size with path compression', idea: 'Near-constant per operation.', code: prog(HEAD, READ, DSU, java`

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        init(n);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int type = ni(), u = ni(), v = ni();
            if (type == 1) union(u, v);
            else sb.append(find(u) == find(v) ? "YES" : "NO").append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(q · α(n))', sc: 'O(n)', why: 'α grows so slowly it is at most 4 in practice.', gain: 'Union by rank works the same way as by size.' },
    ],
    edgeCases: ['Joining an element with itself changes nothing.', 'Recursive find can overflow the stack without the balancing.'],
    related: ['a2z-kruskal', 'a2z-network-connected', 'a2z-connected-components'],
  },
  {
    id: 'a2z-kruskal',
    gist: `Find the total weight of a minimum spanning tree with Kruskal’s method. ${WUND} n is up to 10⁵, m up to 2·10⁵, and weights are 1 to 10⁹. If the graph is not connected, print -1.`,
    example: 'n 4: 0-1 (1), 1-2 (2), 0-2 (2), 2-3 (4) → 7.',
    intuition: 'Sort all edges by weight and take each one unless it would close a cycle. An edge closes a cycle exactly when its two ends are already connected, which union–find answers fast. The cheapest edge between two separate parts is always safe, so this greedy choice builds a minimum tree.',
    pattern: { name: 'Sorted edges plus union–find', signals: ['Minimum spanning tree', 'Edge list input'] },
    viz: 'graph',
    dryRun: {
      input: 'sorted: 0-1 (1), 1-2 (2), 0-2 (2), 2-3 (4)',
      steps: [
        { note: 'Take 0-1, take 1-2.', state: '3' },
        { note: '0-2 would close a cycle: skip. Take 2-3.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subset of n − 1 edges', idea: 'Check each is a tree.', code: java`
// combinations of n-1 edges`, tc: 'Exponential', sc: 'O(n)', why: 'Astronomical.' },
      { level: 'optimal', name: 'Kruskal', idea: 'Sort, then union–find.', code: prog(HEAD, READ, DSU, java`

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long[][] e = new long[m][];
        for (int i = 0; i < m; i++) { int u = ni(), v = ni(), w = ni(); e[i] = new long[] { w, u, v }; }
        Arrays.sort(e, (a, b) -> Long.compare(a[0], b[0]));
        init(n);
        long total = 0;
        int used = 0;
        for (long[] x : e)
            if (union((int) x[1], (int) x[2])) { total += x[0]; used++; }   // false means a cycle
        System.out.println(used == n - 1 ? total : -1);
    }
}`), tc: 'O(m log m)', sc: 'O(n + m)', why: 'Sorting dominates.', gain: 'Easier than Prim when the input is an edge list.' },
    ],
    edgeCases: ['Disconnected: fewer than n − 1 edges are taken.', 'Equal weights: any order gives the same total.'],
    related: ['a2z-prims-mst', 'a2z-disjoint-set', '/t/greedy'],
  },
  {
    id: 'a2z-network-connected',
    gist: 'n computers (0 to n − 1) are linked by m cables “u v”. You may unplug any cable and use it to join two computers. Find the fewest moves to connect every computer, or -1 if there are not enough cables. The first line holds n and m (up to 10⁵ each); no pair is linked twice.',
    example: 'n 4, cables 0-1, 0-2, 1-2 → 1. n 6, cables 0-1, 0-2, 0-3, 1-2 → -1.',
    intuition: 'Connecting n computers needs at least n − 1 cables, so fewer than that means -1. Otherwise there are always enough spare cables inside the groups, and each move joins two groups, so the answer is the number of groups minus one.',
    pattern: { name: 'Count components', signals: ['Join everything with moves', 'Spare edges'] },
    viz: 'graph',
    dryRun: {
      input: 'n 4, three cables',
      steps: [
        { note: '3 cables ≥ n − 1 = 3.', state: '' },
        { note: 'Groups: {0,1,2} and {3}. Answer 2 − 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'better', name: 'DFS to count components', idea: 'Same count with an adjacency list.', code: java`
for (int v = 0; v < n; v++) if (!seen[v]) { dfs(v); groups++; }`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Builds lists first.' },
      { level: 'optimal', name: 'Union–find', idea: 'Every successful union removes one group.', code: prog(HEAD, READ, DSU, java`

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        init(n);
        int groups = n;
        for (int i = 0; i < m; i++) if (union(ni(), ni())) groups--;
        System.out.println(m < n - 1 ? -1 : groups - 1);
    }
}`), tc: 'O(m · α(n))', sc: 'O(n)', why: 'One pass over the cables.', gain: 'No adjacency lists needed.' },
    ],
    edgeCases: ['n = 1: 0.', 'Check the cable count before the groups.'],
    related: ['a2z-disjoint-set', 'a2z-connected-components', 'a2z-number-of-provinces'],
  },
];
