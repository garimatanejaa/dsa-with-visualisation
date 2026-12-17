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

// Min-cost flow: successive shortest paths, Dijkstra (dense, O(V²)) on reduced costs.
const MCMF = java`
    static final long INF = Long.MAX_VALUE / 4;
    static int nodes, E = 0;
    static int[] head, nxt, to, cap;
    static long[] cost, pot;

    static void init(int n, int maxEdges) {
        nodes = n;
        head = new int[n + 1];
        Arrays.fill(head, -1);
        nxt = new int[2 * maxEdges]; to = new int[2 * maxEdges]; cap = new int[2 * maxEdges];
        cost = new long[2 * maxEdges];
        pot = new long[n + 1];                                  // all costs are >= 0, so 0 is a valid start
    }

    static void addEdge(int a, int b, int c, long w) {
        to[E] = b; cap[E] = c; cost[E] = w; nxt[E] = head[a]; head[a] = E++;
        to[E] = a; cap[E] = 0; cost[E] = -w; nxt[E] = head[b]; head[b] = E++;
    }

    // sends up to "need" units from s to t; returns {flow, cost}
    static long[] minCostFlow(int s, int t, long need) {
        long flow = 0, total = 0;
        long[] dist = new long[nodes + 1];
        int[] prevE = new int[nodes + 1];
        boolean[] done = new boolean[nodes + 1];
        while (flow < need) {
            Arrays.fill(dist, INF);
            Arrays.fill(done, false);
            dist[s] = 0;
            while (true) {
                int u = -1;
                for (int i = 1; i <= nodes; i++)
                    if (!done[i] && dist[i] < INF && (u == -1 || dist[i] < dist[u])) u = i;
                if (u == -1) break;
                done[u] = true;
                for (int e = head[u]; e != -1; e = nxt[e]) {
                    if (cap[e] == 0) continue;
                    int v = to[e];
                    long nd = dist[u] + cost[e] + pot[u] - pot[v];  // reduced cost, never negative
                    if (nd < dist[v]) { dist[v] = nd; prevE[v] = e; }
                }
            }
            if (dist[t] == INF) break;
            for (int i = 1; i <= nodes; i++) if (dist[i] < INF) pot[i] += dist[i];
            long push = need - flow;
            for (int v = t; v != s; v = to[prevE[v] ^ 1]) push = Math.min(push, cap[prevE[v]]);
            for (int v = t; v != s; v = to[prevE[v] ^ 1]) { cap[prevE[v]] -= push; cap[prevE[v] ^ 1] += push; }
            flow += push;
            total += push * (pot[t] - pot[s]);                   // real cost of the path
        }
        return new long[]{flow, total};
    }`;

export const ADV_E: Lesson[] = [
  {
    id: 'cses-2121',
    gist: 'Send k parcels from city 1 to city n over one-way routes. Each route can carry a limited number of parcels and costs a fixed amount per parcel. Find the cheapest total, or −1 if k parcels cannot get through.',
    example: 'Four cities and k = 3: sending 2 parcels on 1→3→4 (150 each) and 1 parcel on 1→2→4 (450) costs 750.',
    intuition:
      'This is minimum cost flow: capacities are the route limits, costs are per unit. The classic method sends flow along the cheapest path that still has room, again and again. Sending flow creates reverse edges with negative cost, which let a later path “undo” part of an earlier choice. Dijkstra cannot handle negative edges directly, but with potentials (Johnson’s trick) every reduced cost cost(u, v) + p(u) − p(v) stays non-negative, so each round is one Dijkstra. Each round pushes as many parcels as the path allows.',
    pattern: { name: 'Min-cost flow (successive shortest paths)', signals: ['Route capacities and a cost per unit', 'Ship exactly k units at least cost', 'Small graph: n ≤ 500, m ≤ 1000'] },
    dryRun: {
      input: 'routes 1→2 (5, 100), 1→3 (10, 50), 1→4 (7, 500), 2→4 (8, 350), 3→4 (2, 100); k = 3',
      steps: [
        { note: 'Cheapest path 1→3→4 costs 150 and has room for 2. Send 2.', state: 'cost 300, 2 sent' },
        { note: 'Now 3→4 is full. Cheapest path left: 1→2→4 at 450 (1→4 costs 500).', state: '' },
        { note: 'Send the last parcel on it.', state: '750' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every way to split the parcels',
        idea: 'Enumerate how many parcels each route carries and keep valid, cheapest ones.',
        code: java`
// recurse over edges, choose 0..min(r, k) parcels each, check flow conservation at the end`,
        tc: 'Exponential',
        sc: 'O(m)',
        why: 'Only for a handful of routes.',
      },
      {
        level: 'better',
        name: 'One parcel at a time with Bellman–Ford',
        idea: 'Negative reverse edges are fine for Bellman–Ford; send a single parcel per round.',
        code: java`
for (int p = 0; p < k; p++) { if (!bellmanFord(1, n)) { print(-1); return; } augment(1); total += dist[n]; }`,
        tc: 'O(k·n·m)',
        sc: 'O(n + m)',
        why: 'About 5·10^7: fine here, but slow on bigger graphs.',
        gain: 'Correct min cost flow.',
      },
      {
        level: 'optimal',
        name: 'Dijkstra with potentials, pushing the bottleneck',
        idea: 'Potentials keep reduced costs non-negative; push as much as the path allows each round.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${MCMF}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), k = nextInt();
        init(n, m);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt(), r = nextInt(), c = nextInt();
            addEdge(a, b, r, c);
        }
        long[] res = minCostFlow(1, n, k);
        System.out.println(res[0] < k ? -1 : res[1]);
    }
}`,
        tc: 'O(k·n²)',
        sc: 'O(n + m)',
        why: 'At most k rounds, each a dense O(n²) Dijkstra.',
        gain: 'No negative-edge algorithm needed after the first round.',
      },
    ],
    edgeCases: [
      'Total capacity out of city 1 below k: print −1.',
      'Routes into city 1 or out of city n are allowed but never help.',
      'Several routes between the same two cities: each is its own edge.',
    ],
    related: ['cses-2130', 'cses-1694', '/t/graphs'],
  },
  {
    id: 'cses-2129',
    gist: 'n employees and n tasks with a cost for every (employee, task) pair. Give each employee exactly one task so the total cost is minimal, and print the assignment.',
    example: 'With the 4 × 4 sample costs, employees 1..4 take tasks 4, 1, 3, 2 for a total of 33.',
    intuition:
      'This is the assignment problem, minimum-cost perfect matching in a complete bipartite graph. The Hungarian algorithm keeps a price u for each employee and v for each task such that u_i + v_j ≤ cost[i][j] everywhere. Edges where equality holds are “tight”. It adds employees one by one, searching for an augmenting path over tight edges; when none exists it raises prices by the smallest gap, which makes at least one more edge tight without breaking any matched one. With the O(n²)-per-employee version the whole thing is O(n³).',
    pattern: { name: 'Hungarian algorithm (assignment problem)', signals: ['n workers, n jobs, one-to-one', 'Minimise total cost', 'n up to a few hundred'] },
    dryRun: {
      input: '17 8 16 9 / 7 15 12 19 / 6 9 10 11 / 14 7 13 10',
      steps: [
        { note: 'Employee 1 alone: cheapest task is 2 (cost 8).', state: 'match 1→2' },
        { note: 'Employee 2: cheapest is task 1 (7), free.', state: '1→2, 2→1' },
        { note: 'Employee 3 wants task 1 (6) too; prices rise until moving employee 2 or using task 3 (10) is cheapest overall.', state: '' },
        { note: 'Employee 4 takes task 2 (7), pushing employee 1 to task 4 (9).', state: '9 + 7 + 10 + 7 = 33' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every permutation',
        idea: 'Try all n! assignments.',
        code: java`
do { best = Math.min(best, costOf(perm)); } while (nextPermutation(perm));`,
        tc: 'O(n!·n)',
        sc: 'O(n)',
        why: 'Only n up to about 10.',
      },
      {
        level: 'better',
        name: 'Min-cost flow on the bipartite graph',
        idea: 'Source → employees → tasks → sink, all capacities 1, costs on the middle edges.',
        code: java`
// n augmentations, each a Dijkstra over n² edges`,
        tc: 'O(n³ log n) or O(n · n²) dense',
        sc: 'O(n²)',
        why: 'Works, but builds 4·10^4 edges and more code than needed.',
        gain: 'Polynomial.',
      },
      {
        level: 'optimal',
        name: 'Hungarian algorithm with potentials',
        idea: 'Add one employee at a time, keep the cheapest reduced cost to each task, raise potentials by the minimum.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[][] a = new long[n + 1][n + 1];
        for (int i = 1; i <= n; i++) for (int j = 1; j <= n; j++) a[i][j] = nextInt();
        final long INF = Long.MAX_VALUE / 4;
        long[] u = new long[n + 1], v = new long[n + 1];
        int[] p = new int[n + 1], way = new int[n + 1];       // p[j] = employee on task j (0 = none)
        for (int i = 1; i <= n; i++) {
            p[0] = i;
            int j0 = 0;
            long[] minv = new long[n + 1];
            Arrays.fill(minv, INF);
            boolean[] used = new boolean[n + 1];
            do {
                used[j0] = true;
                int i0 = p[j0], j1 = 0;
                long delta = INF;
                for (int j = 1; j <= n; j++) {
                    if (used[j]) continue;
                    long cur = a[i0][j] - u[i0] - v[j];
                    if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
                    if (minv[j] < delta) { delta = minv[j]; j1 = j; }
                }
                for (int j = 0; j <= n; j++) {
                    if (used[j]) { u[p[j]] += delta; v[j] -= delta; }
                    else minv[j] -= delta;
                }
                j0 = j1;
            } while (p[j0] != 0);
            do { int j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0 != 0);   // flip the path
        }
        int[] task = new int[n + 1];
        long total = 0;
        for (int j = 1; j <= n; j++) { task[p[j]] = j; total += a[p[j]][j]; }
        StringBuilder sb = new StringBuilder();
        sb.append(total).append('\n');
        for (int i = 1; i <= n; i++) sb.append(i).append(' ').append(task[i]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Each employee causes at most n price raises, each O(n).',
        gain: '8·10^6 steps for n = 200, with a small array instead of a flow graph.',
      },
    ],
    edgeCases: [
      'n = 1: the only employee takes the only task.',
      'Equal costs everywhere: any permutation is optimal.',
      'Task 0 is a dummy used to start each search; never print it.',
    ],
    related: ['cses-1696', 'cses-2121', '/t/graphs'],
  },
  {
    id: 'cses-2130',
    gist: 'Directed graph of rooms and teleporters. On each of k days walk from room 1 to room n; no teleporter may be used twice in the whole game and each use costs one coin. Minimise the total coins and print the k routes, or −1 if k days are impossible.',
    example: 'In the sample, routes 1→2→4→8 and 1→3→5→8 use 6 teleporters in total.',
    intuition:
      'Each teleporter is an edge with capacity 1 and cost 1. k edge-disjoint routes from 1 to n are a flow of value k, and the coins paid are the flow’s cost. So run min-cost flow for exactly k units. The cheapest flow never contains a cycle (dropping a cycle would save coins), so you can then peel off k routes by walking from room 1 along used teleporters until you reach room n, marking each used teleporter as taken.',
    pattern: { name: 'Min-cost flow + path decomposition', signals: ['k edge-disjoint paths', 'Minimise total path length', 'Print the paths'] },
    dryRun: {
      input: 'the 8-room sample, k = 2',
      steps: [
        { note: 'First cheapest path: 1→2→5→8 or 1→2→4→8, length 3.', state: 'cost 3' },
        { note: 'Second path must avoid used edges; residual edges allow rerouting if needed.', state: 'cost 6' },
        { note: 'Walk the used edges from room 1 twice to print the routes.', state: '1 2 4 8 / 1 3 5 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subset of teleporters',
        idea: 'Keep subsets where each room’s in and out counts balance and room 1 sends out k; take the smallest.',
        code: java`
for (int mask = 0; mask < 1 << m; mask++) if (isFlow(mask, k)) best = Math.min(best, Integer.bitCount(mask));`,
        tc: 'O(2^m · m)',
        sc: 'O(n)',
        why: 'Only for about 20 edges.',
      },
      {
        level: 'better',
        name: 'Greedy shortest paths without reverse edges',
        idea: 'Take a shortest path, delete its edges, repeat.',
        code: java`
for (int d = 0; d < k; d++) { path = bfs(1, n); if (path == null) { print(-1); return; } removeEdges(path); }`,
        tc: 'O(k·(n + m))',
        sc: 'O(n + m)',
        why: 'Wrong: an early short path can block two later ones. Reverse edges are what let the algorithm repair that.',
        gain: 'Shows why residual edges matter.',
      },
      {
        level: 'optimal',
        name: 'Min-cost flow with unit capacities, then walk the used edges',
        idea: 'k rounds of Dijkstra with potentials, then decompose the flow into routes.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${MCMF}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), k = nextInt();
        init(n, m);
        for (int i = 0; i < m; i++) addEdge(nextInt(), nextInt(), 1, 1);
        long[] res = minCostFlow(1, n, k);
        if (res[0] < k) { System.out.println(-1); return; }
        StringBuilder sb = new StringBuilder();
        sb.append(res[1]).append('\n');
        boolean[] taken = new boolean[m];
        for (int d = 0; d < k; d++) {
            ArrayList<Integer> route = new ArrayList<>();
            int cur = 1;
            route.add(cur);
            while (cur != n) {
                for (int e = head[cur]; e != -1; e = nxt[e]) {
                    if ((e & 1) == 0 && cap[e] == 0 && !taken[e >> 1]) {   // a forward edge that carries flow
                        taken[e >> 1] = true;
                        cur = to[e];
                        break;
                    }
                }
                route.add(cur);
            }
            sb.append(route.size()).append('\n');
            for (int i = 0; i < route.size(); i++) sb.append(route.get(i)).append(i + 1 < route.size() ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(k·n² + m)',
        sc: 'O(n + m)',
        why: 'k ≤ n − 1 rounds of dense Dijkstra, then each used edge is walked once.',
        gain: 'Optimal cost and the routes themselves.',
      },
    ],
    edgeCases: [
      'Fewer than k edge-disjoint routes exist: print only −1.',
      'Teleporters a→b and b→a can both exist; the cheapest flow never uses both.',
      'Each route is printed as its length, then the rooms, as in the sample.',
    ],
    related: ['cses-1711', 'cses-2121', '/t/graphs'],
  },
];
