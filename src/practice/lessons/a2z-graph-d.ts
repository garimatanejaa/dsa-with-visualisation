import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ, UNDIRECTED, GRAPH_FORMAT } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

// weighted directed edges stored as flat arrays: head[u] -> edge ids via nxt
const WEDGES = java`
    static int[] head, nxt, to, wt;
    static int ec = 0;

    static void initEdges(int n, int m) {
        head = new int[n];
        Arrays.fill(head, -1);
        nxt = new int[m]; to = new int[m]; wt = new int[m];
    }

    static void addEdge(int u, int v, int w) {
        to[ec] = v; wt[ec] = w; nxt[ec] = head[u]; head[u] = ec++;
    }`;

const WFORMAT = 'The first line holds n and m: n vertices numbered 0 to n − 1 and m directed edges, one “u v w” line each for an edge from u to v of weight w.';

export const A2Z_GRAPH_D: Lesson[] = [
  {
    id: 'a2z-shortest-path-unit',
    gist: `Find the fewest edges from a source to every vertex of an undirected graph. ${GRAPH_FORMAT} The last line holds the source. n is up to 10⁵ and m up to 2·10⁵. Print the n distances on one line, with -1 for vertices that cannot be reached.`,
    example: 'n 5, edges 0-1, 1-2, 0-3, 3-4, source 0 → 0 1 2 1 2.',
    intuition: 'When every edge costs the same, BFS reaches vertices in order of distance: all vertices at distance 1, then 2, and so on. So the first time BFS reaches a vertex, its distance is final.',
    pattern: { name: 'BFS distances', signals: ['Unweighted shortest path', 'Fewest moves'] },
    viz: 'graph',
    dryRun: {
      input: 'source 0',
      steps: [
        { note: 'Distance 1: 1 and 3.', state: '0 1 - 1 -' },
        { note: 'Distance 2: 2 (from 1) and 4 (from 3).', state: '0 1 2 1 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Bellman–Ford with unit weights', idea: 'Relax every edge n − 1 times.', code: java`
for (int r = 1; r < n; r++) for (edge (u, v)) { relax both ways }`, tc: 'O(n · m)', sc: 'O(n)', why: 'Does not use that all weights are equal.' },
      { level: 'optimal', name: 'BFS', idea: 'Distance of a neighbour = distance + 1, set once.', code: prog(HEAD, READ, UNDIRECTED, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] adj = readUndirected(n, m);
        int src = ni();
        int[] dist = new int[n], q = new int[n];
        Arrays.fill(dist, -1);
        int head = 0, tail = 0;
        dist[src] = 0;
        q[tail++] = src;
        while (head < tail) {
            int u = q[head++];
            for (int v : adj[u]) if (dist[v] == -1) { dist[v] = dist[u] + 1; q[tail++] = v; }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 0; v < n; v++) sb.append(v > 0 ? " " : "").append(dist[v]);
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each vertex once.', gain: 'Linear; Dijkstra would add a log factor for nothing.' },
    ],
    edgeCases: ['Unreachable vertices: -1.', 'Source alone: 0.'],
    related: ['a2z-graph-bfs', 'a2z-dijkstra', 'a2z-zero-one-matrix'],
  },
  {
    id: 'a2z-shortest-path-dag',
    gist: `Find shortest distances from vertex 0 in a weighted directed acyclic graph; weights may be negative. ${WFORMAT} Weights are between −1000 and 1000, n is up to 10⁵ and m up to 2·10⁵. Print the n distances on one line, with INF for vertices that cannot be reached.`,
    example: 'n 4, edges 0→1 (2), 0→2 (5), 1→2 (−4), 2→3 (1) → 0 2 -2 -1.',
    intuition: 'In a DAG, a topological order lists every vertex after all vertices that lead to it. So if you relax the out-edges of vertices in that order, each vertex’s distance is already final when you use it. Negative weights are fine because there are no cycles to exploit them.',
    pattern: { name: 'Relax in topological order', signals: ['Shortest path in a DAG', 'Negative weights without cycles'] },
    viz: 'graph',
    dryRun: {
      input: 'order 0 1 2 3',
      steps: [
        { note: 'From 0: d1 = 2, d2 = 5.', state: '0 2 5 INF' },
        { note: 'From 1: d2 = min(5, 2 − 4) = −2.', state: '0 2 -2 INF' },
        { note: 'From 2: d3 = −1.', state: '0 2 -2 -1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Bellman–Ford', idea: 'n − 1 rounds over all edges.', code: java`
for (int r = 1; r < n; r++) for (each edge) relax;`, tc: 'O(n · m)', sc: 'O(n)', why: 'Ignores that the graph has no cycles.' },
      { level: 'optimal', name: 'Kahn order, then relax', idea: 'Topological sort and relaxation together.', code: prog(HEAD, READ, WEDGES, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        initEdges(n, m);
        int[] indeg = new int[n];
        for (int i = 0; i < m; i++) { int u = ni(), v = ni(), w = ni(); addEdge(u, v, w); indeg[v]++; }
        final long INF = Long.MAX_VALUE;
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[0] = 0;
        int[] q = new int[n];
        int h = 0, t = 0;
        for (int v = 0; v < n; v++) if (indeg[v] == 0) q[t++] = v;
        while (h < t) {
            int u = q[h++];                                 // all edges into u are already relaxed
            for (int e = head[u]; e != -1; e = nxt[e]) {
                int v = to[e];
                if (dist[u] != INF && dist[u] + wt[e] < dist[v]) dist[v] = dist[u] + wt[e];
                if (--indeg[v] == 0) q[t++] = v;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 0; v < n; v++) sb.append(v > 0 ? " " : "").append(dist[v] == INF ? "INF" : String.valueOf(dist[v]));
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each edge relaxed exactly once.', gain: 'Faster than Dijkstra and handles negative weights.' },
    ],
    edgeCases: ['Vertices before 0 in the order stay INF.', 'Longest paths in a DAG: negate the weights.'],
    related: ['a2z-topo-sort', 'a2z-dijkstra', 'a2z-bellman-ford'],
  },
  {
    id: 'a2z-dijkstra',
    gist: `Find shortest distances from a source in a directed graph with non-negative weights. ${WFORMAT} The last line holds the source. Weights are between 0 and 10⁹, n is up to 10⁵ and m up to 2·10⁵. Print the n distances on one line, with -1 for unreachable vertices.`,
    example: 'n 3, edges 0→1 (4), 0→2 (1), 2→1 (2), source 0 → 0 3 1.',
    intuition: 'Always settle the closest unsettled vertex next. With no negative edges, no later route can come back cheaper, so its distance is final. A priority queue finds the closest one; entries that became stale after a better distance was found are skipped when popped.',
    pattern: { name: 'Dijkstra with a min-heap', signals: ['Shortest path, non-negative weights'] },
    viz: 'graph',
    dryRun: {
      input: '0→1 (4), 0→2 (1), 2→1 (2)',
      steps: [
        { note: 'Pop 0: d1 = 4, d2 = 1.', state: '0 4 1' },
        { note: 'Pop 2 (distance 1): d1 = min(4, 3) = 3.', state: '0 3 1' },
        { note: 'Pop 1 (3). The old entry (4) is stale and skipped.', state: '0 3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Array scan for the closest vertex', idea: 'O(n) search for the minimum each step.', code: java`
for (int it = 0; it < n; it++) { int u = argminUnsettled(); settle(u); relax(u); }`, tc: 'O(n² + m)', sc: 'O(n)', why: 'Best for dense graphs, slow for 10⁵ vertices.' },
      { level: 'optimal', name: 'Binary heap with lazy deletion', idea: 'Push (distance, vertex); skip stale pops.', code: prog(HEAD, READ, WEDGES, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        initEdges(n, m);
        for (int i = 0; i < m; i++) { int u = ni(), v = ni(), w = ni(); addEdge(u, v, w); }
        int src = ni();
        long[] dist = new long[n];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        pq.add(new long[] { 0, src });
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > dist[u]) continue;                 // stale entry
            for (int e = head[u]; e != -1; e = nxt[e]) {
                int v = to[e];
                long nd = dist[u] + wt[e];
                if (nd < dist[v]) { dist[v] = nd; pq.add(new long[] { nd, v }); }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 0; v < n; v++) sb.append(v > 0 ? " " : "").append(dist[v] == Long.MAX_VALUE ? -1 : dist[v]);
        System.out.println(sb);
    }
}`), tc: 'O((n + m) log m)', sc: 'O(n + m)', why: 'Each edge can push one heap entry.', gain: 'A TreeSet with removal does the same with at most n entries.' },
    ],
    edgeCases: ['Distances can exceed int: use long.', 'Negative edges break it; use Bellman–Ford.'],
    related: ['a2z-network-delay', 'a2z-ways-to-arrive', 'a2z-bellman-ford'],
  },
  {
    id: 'a2z-shortest-path-binary-matrix',
    gist: 'In an n × n grid of 0s (open) and 1s (blocked), find the length of the shortest path from the top-left cell to the bottom-right cell moving in any of the 8 directions through open cells; the length counts the cells visited. The first line holds n (up to 500), then the grid with values separated by spaces. Print the length or -1.',
    example: '0 1 / 1 0 → 2. 0 0 0 / 1 1 0 / 1 1 0 → 4.',
    intuition: 'Every move costs one step, so this is BFS on a grid with eight neighbours instead of four. If the start or the end is blocked there is no path at all.',
    pattern: { name: 'Grid BFS with 8 directions', signals: ['Fewest steps', 'Diagonal moves allowed'] },
    viz: 'graph',
    dryRun: {
      input: '0 0 0 / 1 1 0 / 1 1 0',
      steps: [
        { note: '(0,0) is step 1, (0,1) step 2, (0,2) and (1,2) step 3.', state: '' },
        { note: '(2,2) is reached at step 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS over all paths', idea: 'Try every route, keep the shortest.', code: java`
// backtracking over open cells`, tc: 'Exponential', sc: 'O(n²)', why: 'Explores huge numbers of routes.' },
      { level: 'optimal', name: 'BFS', idea: 'Steps stored per cell.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] g = new int[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) g[i][j] = ni();
        if (g[0][0] == 1 || g[n - 1][n - 1] == 1) { System.out.println(-1); return; }
        int[][] d = new int[n][n];
        int[] q = new int[n * n];
        int h = 0, t = 0;
        d[0][0] = 1;
        q[t++] = 0;
        while (h < t) {
            int r = q[h] / n, c = q[h++] % n;
            for (int dr = -1; dr <= 1; dr++)
                for (int dc = -1; dc <= 1; dc++) {
                    int nr = r + dr, nc = c + dc;
                    if (nr < 0 || nc < 0 || nr >= n || nc >= n || g[nr][nc] == 1 || d[nr][nc] != 0) continue;
                    d[nr][nc] = d[r][c] + 1;
                    q[t++] = nr * n + nc;
                }
        }
        System.out.println(d[n - 1][n - 1] == 0 ? -1 : d[n - 1][n - 1]);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Each cell once, eight neighbours each.', gain: 'Linear in the number of cells.' },
    ],
    edgeCases: ['n = 1 with an open cell: 1.', 'Blocked start or end: -1.'],
    related: ['a2z-shortest-path-unit', 'a2z-min-effort-path', '/t/graphs'],
  },
  {
    id: 'a2z-min-effort-path',
    gist: 'A grid of heights is given. Walking up, down, left or right, the effort of a route is the largest absolute height difference between two consecutive cells on it. Find the smallest possible effort from the top-left to the bottom-right cell. The first line holds the rows and columns (rows × columns up to 10⁵), then the heights (1 to 10⁶) separated by spaces.',
    example: '1 2 2 / 3 8 2 / 5 3 5 → 2.',
    intuition: 'This is a shortest-path problem where a route’s cost is its biggest step instead of the sum of steps. Dijkstra still works, because extending a route never lowers its maximum. Keep the best known effort for each cell and always expand the cell with the smallest one.',
    pattern: { name: 'Dijkstra on a max instead of a sum', signals: ['Minimise the worst step', 'Bottleneck path'] },
    viz: 'graph',
    dryRun: {
      input: '1 2 2 / 3 8 2 / 5 3 5',
      steps: [
        { note: 'Route 1 → 3 → 5 → 3 → 5 has steps 2, 2, 2, 2.', state: 'effort 2' },
        { note: 'Any route through 8 needs a step of at least 5.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every route', idea: 'DFS all simple paths.', code: java`
// backtracking with the running maximum`, tc: 'Exponential', sc: 'O(nm)', why: 'Far too many routes.' },
      { level: 'better', name: 'Binary search on the effort', idea: 'Is there a route with every step ≤ e? BFS to check.', code: java`
// lo = 0, hi = 10^6; check(e) = BFS using only steps <= e`, tc: 'O(nm · log H)', sc: 'O(nm)', why: 'Good, but a log factor of heights.' },
      { level: 'optimal', name: 'Dijkstra with max', idea: 'Effort through u to v = max(effort[u], |h[u] − h[v]|).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] h = new int[n * m];
        for (int i = 0; i < n * m; i++) h[i] = ni();
        int[] eff = new int[n * m];
        Arrays.fill(eff, Integer.MAX_VALUE);
        eff[0] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        pq.add(new int[] { 0, 0 });
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int u = top[1];
            if (top[0] > eff[u]) continue;
            if (u == n * m - 1) break;                      // the target is settled
            int r = u / m, c = u % m;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= n || nc >= m) continue;
                int v = nr * m + nc;
                int e = Math.max(eff[u], Math.abs(h[u] - h[v]));
                if (e < eff[v]) { eff[v] = e; pq.add(new int[] { e, v }); }
            }
        }
        System.out.println(eff[n * m - 1]);
    }
}`), tc: 'O(nm log(nm))', sc: 'O(nm)', why: 'Each cell settled once through the heap.', gain: 'No outer binary search.' },
    ],
    edgeCases: ['A single cell: 0.', 'Union-find over edges sorted by difference also works.'],
    related: ['a2z-dijkstra', 'a2z-swim-rising-water', '/t/binary-search'],
  },
  {
    id: 'a2z-cheapest-flights',
    gist: 'n cities (0 to n − 1) and m one-way flights “u v price” are given, then “src dst k”. Find the cheapest price from src to dst using at most k stops (k + 1 flights), or -1. The first line holds n and m (n up to 100, m up to 5000), prices are 1 to 10⁴, and k is below n.',
    example: 'Flights 0→1 (100), 1→2 (100), 0→2 (500); src 0, dst 2, k 1 → 200; k 0 → 500.',
    intuition: 'Plain Dijkstra fails because the cheapest route to a city may use too many stops. Count flights instead: after round r, best[v] is the cheapest price to v with at most r flights. Each round relaxes every flight once, using the previous round’s prices so that one round adds only one flight.',
    pattern: { name: 'Bellman–Ford limited to k + 1 rounds', signals: ['Shortest path with a limit on edges'] },
    viz: 'graph',
    dryRun: {
      input: 'k 1',
      steps: [
        { note: 'Round 1 (1 flight): best 1 = 100, best 2 = 500.', state: '' },
        { note: 'Round 2 (2 flights): best 2 = min(500, 100 + 100) = 200.', state: '200' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS over routes up to k + 1 flights', idea: 'Try every flight sequence.', code: java`
// dfs(city, flightsLeft, cost)`, tc: 'O(deg^(k+1))', sc: 'O(k)', why: 'Explodes with many flights.' },
      { level: 'better', name: 'BFS by number of stops', idea: 'Queue of (city, cost) level by level, keep the best cost per city.', code: java`
// for stops 0..k: expand the queue once, push improvements`, tc: 'O(k · m)', sc: 'O(n + m)', why: 'Same bound; Striver’s version.' },
      { level: 'optimal', name: 'k + 1 rounds of relaxing all flights', idea: 'Copy the previous round before relaxing.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] u = new int[m], v = new int[m], p = new int[m];
        for (int i = 0; i < m; i++) { u[i] = ni(); v[i] = ni(); p[i] = ni(); }
        int src = ni(), dst = ni(), k = ni();
        final int INF = Integer.MAX_VALUE;
        int[] best = new int[n];
        Arrays.fill(best, INF);
        best[src] = 0;
        for (int round = 0; round <= k; round++) {
            int[] prev = best.clone();                    // only one more flight per round
            for (int i = 0; i < m; i++)
                if (prev[u[i]] != INF && prev[u[i]] + p[i] < best[v[i]]) best[v[i]] = prev[u[i]] + p[i];
        }
        System.out.println(best[dst] == INF ? -1 : best[dst]);
    }
}`), tc: 'O(k · m)', sc: 'O(n)', why: 'k + 1 passes over the flights.', gain: 'Simple and exact for the stop limit.' },
    ],
    edgeCases: ['src equals dst: 0.', 'Relaxing in place without the copy lets one round use several flights: the classic bug.'],
    related: ['a2z-bellman-ford', 'a2z-dijkstra', '/t/graphs'],
  },
  {
    id: 'a2z-network-delay',
    gist: 'A network has n nodes labelled 1 to n and m one-way links “u v t” that carry a signal in time t. A signal is sent from node k. Find the time until every node has received it, or -1 if some never do. The first line holds n and m (up to 10⁴ and 6·10⁴), then the links, then k; times are 0 to 100.',
    example: 'n 4, links 2→1 (1), 2→3 (1), 3→4 (1), k 2 → 2.',
    intuition: 'Each node receives the signal at its shortest-path distance from k, so the answer is the largest of those distances. Weights are non-negative, so Dijkstra computes them.',
    pattern: { name: 'Dijkstra, then take the maximum', signals: ['Time for everyone to be reached'] },
    viz: 'graph',
    dryRun: {
      input: 'k 2',
      steps: [
        { note: 'Distances: node 1 → 1, node 3 → 1, node 4 → 2.', state: '' },
        { note: 'Largest is 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Bellman–Ford', idea: 'n − 1 rounds.', code: java`
for (int r = 1; r < n; r++) for (each link) relax;`, tc: 'O(n · m)', sc: 'O(n)', why: 'Slower than needed with non-negative times.' },
      { level: 'optimal', name: 'Dijkstra from k', idea: 'Then the maximum distance.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] head = new int[n + 1], nxt = new int[m], to = new int[m], wt = new int[m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) { int u = ni(); to[i] = ni(); wt[i] = ni(); nxt[i] = head[u]; head[u] = i; }
        int k = ni();
        int[] dist = new int[n + 1];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[k] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        pq.add(new int[] { 0, k });
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int u = top[1];
            if (top[0] > dist[u]) continue;
            for (int e = head[u]; e != -1; e = nxt[e])
                if (dist[u] + wt[e] < dist[to[e]]) { dist[to[e]] = dist[u] + wt[e]; pq.add(new int[] { dist[to[e]], to[e] }); }
        }
        int worst = 0;
        for (int v = 1; v <= n; v++) {
            if (dist[v] == Integer.MAX_VALUE) { System.out.println(-1); return; }
            worst = Math.max(worst, dist[v]);
        }
        System.out.println(worst);
    }
}`), tc: 'O((n + m) log m)', sc: 'O(n + m)', why: 'One Dijkstra run.', gain: 'One-based labels: size arrays n + 1.' },
    ],
    edgeCases: ['A node with no incoming path: -1.', 'n = 1: 0.'],
    related: ['a2z-dijkstra', 'a2z-ways-to-arrive', '/t/graphs'],
  },
  {
    id: 'a2z-ways-to-arrive',
    gist: 'A city has n intersections (0 to n − 1) and m two-way roads “u v t” taking time t. Count the routes from 0 to n − 1 that take the shortest possible time, modulo 1 000 000 007. The first line holds n and m (n up to 200, m up to n(n − 1)/2), then the roads; times are 1 to 10⁹.',
    example: 'n 7: roads 0-6 (7), 0-1 (2), 1-2 (3), 1-3 (3), 6-3 (3), 3-5 (1), 6-5 (1), 2-5 (1), 0-4 (5), 4-6 (2) → 4.',
    intuition: 'Run Dijkstra and carry a count with each distance. When a road gives a strictly shorter time to v, v’s count becomes u’s count. When it gives the same time, add u’s count. Because vertices are settled in order of distance, u’s count is final before it is passed on.',
    pattern: { name: 'Dijkstra with path counts', signals: ['Number of shortest paths'] },
    viz: 'graph',
    dryRun: {
      input: 'the 7-node example',
      steps: [
        { note: 'Shortest time to 6 is 7, reached four ways: direct, 0-4-6, 0-1-2-5-6, 0-1-3-5-6.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Enumerate routes', idea: 'DFS all simple paths, count those of minimum time.', code: java`
// backtracking over simple paths`, tc: 'Exponential', sc: 'O(n)', why: 'Too many paths.' },
      { level: 'optimal', name: 'Dijkstra carrying counts', idea: 'Reset on shorter, add on equal.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        final long MOD = 1_000_000_007L;
        List<int[]>[] adj = new List[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) { int u = ni(), v = ni(), t = ni(); adj[u].add(new int[] { v, t }); adj[v].add(new int[] { u, t }); }
        long[] dist = new long[n], ways = new long[n];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[0] = 0;
        ways[0] = 1;
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        pq.add(new long[] { 0, 0 });
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > dist[u]) continue;
            for (int[] e : adj[u]) {
                long nd = dist[u] + e[1];
                if (nd < dist[e[0]]) { dist[e[0]] = nd; ways[e[0]] = ways[u]; pq.add(new long[] { nd, e[0] }); }
                else if (nd == dist[e[0]]) ways[e[0]] = (ways[e[0]] + ways[u]) % MOD;   // another shortest way
            }
        }
        System.out.println(ways[n - 1]);
    }
}`), tc: 'O((n + m) log m)', sc: 'O(n + m)', why: 'One Dijkstra with constant extra work per edge.', gain: 'Counting rides along at no extra cost.' },
    ],
    edgeCases: ['n = 1: one way.', 'Times up to 10⁹ make distances exceed int.'],
    related: ['a2z-dijkstra', 'a2z-network-delay', '/t/dynamic-programming'],
  },
];
