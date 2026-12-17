import { java } from '../../content/util';
import type { Lesson } from './types';

const CSR = java`
    static int[] head, adj, wt;

    static void build(int n, int[] from, int[] to, int[] w) {
        int m = from.length;
        head = new int[n + 2];
        for (int i = 0; i < m; i++) head[from[i] + 1]++;
        for (int i = 1; i <= n + 1; i++) head[i] += head[i - 1];
        int[] pos = head.clone();
        adj = new int[m];
        wt = new int[m];
        for (int i = 0; i < m; i++) {
            adj[pos[from[i]]] = to[i];
            wt[pos[from[i]]++] = w == null ? 0 : w[i];
        }
    }`;

export const GRAPH_B: Lesson[] = [
  {
    id: 'cses-1194',
    gist: 'In a grid maze you start at A, and monsters M move one step each time you do. Find a path to any border square that is safe however the monsters move, or say NO.',
    example: '5 × 8 maze from the problem → YES, a path of length 5',
    intuition:
      'A square is safe to step on at time t only if you get there strictly before any monster could. So first compute, with one BFS started from all monsters at once, the earliest time a monster can reach each square. Then run a BFS from A, and only enter a square if your time to reach it is smaller than the monsters’ time. The first border square you reach gives a safe path; rebuild it from the stored move into each square.',
    pattern: { name: 'Two BFS passes: multi-source, then constrained', signals: ['Escape before chasers arrive', 'Chasers’ earliest arrival times from a multi-source BFS', 'Your BFS only enters squares you reach strictly first'] },
    dryRun: {
      input: 'the sample maze',
      steps: [
        { note: 'Monster BFS: each square gets the earliest time a monster can be there.', state: '' },
        { note: 'BFS from A enters a square at time t only if t < monster time.', state: '' },
        { note: 'The first border square reached ends the search; follow the stored moves back.', state: 'YES, length 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Re-run the monster search for every candidate step',
        idea: 'For each move of a DFS from A, simulate where monsters could be at that time.',
        code: java`
// For every partial path of length t, recompute the set of squares
// monsters can reach in t steps and reject the path if it meets one.
// The number of paths grows exponentially with the grid size.`,
        tc: 'Exponential',
        sc: 'O(n · m)',
        why: 'Paths explode, and the monster sets are recomputed again and again.',
      },
      {
        level: 'optimal',
        name: 'Monster times, then a BFS that stays ahead',
        idea: 'mdist from all monsters; BFS from A with dist + 1 < mdist; rebuild the path.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        char[][] g = new char[n][];
        for (int i = 0; i < n; i++) g[i] = br.readLine().toCharArray();
        int total = n * m, start = -1;
        int[] mdist = new int[total], queue = new int[total];
        Arrays.fill(mdist, Integer.MAX_VALUE);
        int head = 0, tail = 0;
        for (int r = 0; r < n; r++)
            for (int c = 0; c < m; c++) {
                if (g[r][c] == 'M') { mdist[r * m + c] = 0; queue[tail++] = r * m + c; }
                if (g[r][c] == 'A') start = r * m + c;
            }
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        char[] name = { 'U', 'D', 'L', 'R' };
        while (head < tail) {
            int cur = queue[head++], r = cur / m, c = cur % m;
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr < 0 || nc < 0 || nr >= n || nc >= m || g[nr][nc] == '#') continue;
                int nx = nr * m + nc;
                if (mdist[nx] == Integer.MAX_VALUE) { mdist[nx] = mdist[cur] + 1; queue[tail++] = nx; }
            }
        }
        int[] dist = new int[total];
        byte[] move = new byte[total];
        Arrays.fill(dist, -1);
        dist[start] = 0;
        head = 0; tail = 0;
        queue[tail++] = start;
        int goal = -1;
        while (head < tail && goal < 0) {
            int cur = queue[head++], r = cur / m, c = cur % m;
            if (r == 0 || c == 0 || r == n - 1 || c == m - 1) { goal = cur; break; }
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (g[nr][nc] == '#') continue;
                int nx = nr * m + nc;
                if (dist[nx] >= 0 || dist[cur] + 1 >= mdist[nx]) continue;
                dist[nx] = dist[cur] + 1;
                move[nx] = (byte) k;
                queue[tail++] = nx;
            }
        }
        if (goal < 0) { System.out.println("NO"); return; }
        StringBuilder path = new StringBuilder();
        for (int cur = goal; cur != start; ) {
            int k = move[cur];
            path.append(name[k]);
            cur = (cur / m - dr[k]) * m + (cur % m - dc[k]);
        }
        System.out.println("YES\n" + path.length() + "\n" + path.reverse());
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m)',
        why: 'Two BFS passes over the grid.',
        gain: 'The monsters’ best moves are summarised by one arrival time per square, so their choices never need to be simulated.',
      },
    ],
    edgeCases: ['A already on the border: YES with a path of length 0.', 'You must arrive strictly before a monster; arriving at the same time loses.', 'No monsters: every reachable border square is safe.'],
    related: ['cses-1193', 'cses-1192', '/t/graphs'],
  },
  {
    id: 'cses-1673',
    gist: 'A directed graph has weighted tunnels (weights may be negative). Find the largest score on a walk from room 1 to room n, or print −1 if it can be made arbitrarily large.',
    example: '4 rooms, 5 tunnels → 5',
    intuition:
      'Maximising a sum is minimising its negative, so this is Bellman-Ford looking for the longest path. After n − 1 rounds of relaxation, every simple path has been considered. If an edge can still improve some room, that room sits on or after a positive cycle. The score is unbounded only if such a cycle is reachable from room 1 and can still reach room n, so also compute which rooms can reach n (a BFS on reversed edges) and only those improvements count.',
    pattern: { name: 'Bellman-Ford with reachability', signals: ['Negative or positive weights, cycles allowed', 'Detect unbounded answers', 'Only cycles on some 1 → n route matter'] },
    dryRun: {
      input: 'edges 1→2 (3), 2→4 (−1), 1→3 (−2), 3→4 (7), 1→4 (4)',
      steps: [
        { note: 'Round 1: room 2 = 3, room 3 = −2, room 4 = 4.', state: '' },
        { note: 'Round 2: room 4 = max(4, 3 − 1, −2 + 7) = 5.', state: '' },
        { note: 'No more improvements: answer 5.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate walks up to a length limit',
        idea: 'DFS over walks from 1 with a step cap, keeping the best score at n.',
        code: java`
long best = Long.MIN_VALUE;
void walk(int u, long score, int steps) {
    if (u == n) best = Math.max(best, score);
    if (steps == LIMIT) return;
    for (int[] e : out[u]) walk(e[0], score + e[1], steps + 1);
}`,
        tc: 'Exponential',
        sc: 'O(LIMIT)',
        why: 'It can’t tell an unbounded score from a large one.',
      },
      {
        level: 'optimal',
        name: 'Longest-path Bellman-Ford plus a reverse BFS',
        idea: 'n − 1 rounds; one more round finds improvable edges whose head can reach n.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = new int[m], b = new int[m];
        long[] x = new long[m];
        List<List<Integer>> rev = new ArrayList<>();
        for (int i = 0; i <= n; i++) rev.add(new ArrayList<>());
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            a[i] = Integer.parseInt(st.nextToken());
            b[i] = Integer.parseInt(st.nextToken());
            x[i] = Long.parseLong(st.nextToken());
            rev.get(b[i]).add(a[i]);
        }
        boolean[] reachesEnd = new boolean[n + 1];
        ArrayDeque<Integer> q = new ArrayDeque<>();
        reachesEnd[n] = true;
        q.add(n);
        while (!q.isEmpty()) for (int v : rev.get(q.poll())) if (!reachesEnd[v]) { reachesEnd[v] = true; q.add(v); }
        final long NONE = Long.MIN_VALUE;
        long[] dist = new long[n + 1];
        Arrays.fill(dist, NONE);
        dist[1] = 0;
        for (int round = 1; round < n; round++)
            for (int i = 0; i < m; i++)
                if (dist[a[i]] != NONE && dist[a[i]] + x[i] > dist[b[i]]) dist[b[i]] = dist[a[i]] + x[i];
        for (int i = 0; i < m; i++)
            if (dist[a[i]] != NONE && dist[a[i]] + x[i] > dist[b[i]] && reachesEnd[b[i]]) {
                System.out.println(-1);
                return;
            }
        System.out.println(dist[n]);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n + m)',
        why: 'About 1.25 · 10^7 relaxations.',
        gain: 'Bellman-Ford handles negative weights and tells you exactly when cycles matter.',
      },
    ],
    edgeCases: ['A positive cycle that can’t reach room n does not make the answer −1.', 'Skip edges out of rooms not reached yet (score is NONE).', 'Scores reach about 10^13 before the check, which fits in long.'],
    related: ['cses-1197', 'cses-1671', '/t/graphs'],
  },
  {
    id: 'cses-1195',
    gist: 'Find the cheapest route from city 1 to city n in a directed graph, where one flight on the route may be bought at half price (rounded down).',
    example: '3 cities, 4 flights → 2',
    intuition:
      'Add one bit of state: whether the coupon is already used. From (city, unused) you can fly normally to (next, unused) or use the coupon to (next, used) for half price; from (city, used) you fly normally. All costs are positive, so Dijkstra on these 2n states gives the answer at (n, used).',
    pattern: { name: 'Dijkstra on a layered state graph', signals: ['Shortest path with one special action', 'State = node plus a small flag', 'Positive weights'] },
    dryRun: {
      input: '1→2 (3), 2→3 (1), 1→3 (7), 2→1 (5)',
      steps: [
        { note: '(1, unused) = 0. Coupon on 1→2: (2, used) = 1. Normal: (2, unused) = 3.', state: '' },
        { note: '(2, used) → 3 normally: 1 + 1 = 2. Coupon on 1→3: 3.', state: '' },
        { note: '(3, used) = 2.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try the coupon on every flight',
        idea: 'For each edge, halve it and run Dijkstra.',
        code: java`
long best = Long.MAX_VALUE;
for (int e = 0; e < m; e++) {
    w[e] /= 2;  // try the coupon here, keeping the original in orig[e]
    best = Math.min(best, dijkstra(1, n));
    w[e] = orig[e];
}`,
        tc: 'O(m · (n + m) log n)',
        sc: 'O(n + m)',
        why: '2 · 10^5 Dijkstra runs is far too slow.',
      },
      {
        level: 'optimal',
        name: 'Dijkstra over (city, coupon used)',
        idea: 'dist[2][n]; each edge gives two or three transitions.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}

    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = nextInt(in), m = nextInt(in);
        int[] from = new int[m], to = new int[m], w = new int[m];
        for (int i = 0; i < m; i++) { from[i] = nextInt(in); to[i] = nextInt(in); w[i] = nextInt(in); }
        build(n, from, to, w);
        long[][] dist = new long[2][n + 1];
        for (long[] row : dist) Arrays.fill(row, Long.MAX_VALUE);
        dist[0][1] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>((p, q) -> Long.compare(p[0], q[0]));
        pq.add(new long[] { 0, 1, 0 });
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1], used = (int) top[2];
            if (top[0] > dist[used][u]) continue;
            for (int e = head[u]; e < head[u + 1]; e++) {
                int v = adj[e];
                long c = wt[e];
                if (dist[used][u] + c < dist[used][v]) {
                    dist[used][v] = dist[used][u] + c;
                    pq.add(new long[] { dist[used][v], v, used });
                }
                if (used == 0 && dist[0][u] + c / 2 < dist[1][v]) {
                    dist[1][v] = dist[0][u] + c / 2;
                    pq.add(new long[] { dist[1][v], v, 1 });
                }
            }
        }
        System.out.println(dist[1][n]);
    }

    static int nextInt(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }
}`,
        tc: 'O((n + m) log n)',
        sc: 'O(n + m)',
        why: 'One Dijkstra on twice the nodes.',
        gain: 'The coupon choice becomes part of the state, so one search covers every place to use it.',
      },
    ],
    edgeCases: ['Using the coupon is always at least as good, so the answer is dist at (n, used).', 'Halve with integer division (round down).', 'Costs sum past 2^31: use long.'],
    related: ['cses-1671', 'cses-1196', '/t/graphs'],
  },
  {
    id: 'cses-1197',
    gist: 'Decide whether a directed weighted graph has a negative cycle, and if so print one.',
    example: '4 nodes, 5 edges → YES and a cycle such as 1 2 4 1',
    intuition:
      'Start every node at distance 0, as if a free source connects to all of them, and run Bellman-Ford for n rounds while remembering which edge last improved each node. Without negative cycles, nothing improves in round n. If something still improved, follow the stored predecessors n times from that node: you are now guaranteed to be inside the cycle. Walk the predecessors until you return to the same node to list the cycle.',
    pattern: { name: 'Bellman-Ford cycle recovery', signals: ['Negative cycle detection', 'Need the cycle, not just yes or no', 'Walk predecessors n steps to land on the cycle'] },
    dryRun: {
      input: 'edges 1→2 (1), 2→4 (1), 3→1 (1), 4→1 (−3), 4→3 (−2)',
      steps: [
        { note: 'Cycle 1 → 2 → 4 → 1 has weight 1 + 1 − 3 = −1.', state: '' },
        { note: 'Distances keep dropping in round n, so some node was relaxed.', state: '' },
        { note: 'Step back n times through predecessors, then walk the loop.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search for a negative cycle from every node',
        idea: 'DFS over simple paths and check each closing edge.',
        code: java`
// For each start s, try every simple path from s and check whether an
// edge back to s makes the total negative. Exponential in the worst case.`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Simple paths are far too many.',
      },
      {
        level: 'optimal',
        name: 'Bellman-Ford from all nodes with predecessor tracking',
        idea: 'n rounds; last relaxed node x; x = par[x] n times; list the loop.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = new int[m], b = new int[m];
        long[] c = new long[m];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            a[i] = Integer.parseInt(st.nextToken());
            b[i] = Integer.parseInt(st.nextToken());
            c[i] = Long.parseLong(st.nextToken());
        }
        long[] dist = new long[n + 1];
        int[] par = new int[n + 1];
        int x = -1;
        for (int round = 0; round < n; round++) {
            x = -1;
            for (int i = 0; i < m; i++)
                if (dist[a[i]] + c[i] < dist[b[i]]) {
                    dist[b[i]] = dist[a[i]] + c[i];
                    par[b[i]] = a[i];
                    x = b[i];
                }
        }
        if (x == -1) { System.out.println("NO"); return; }
        for (int i = 0; i < n; i++) x = par[x];
        List<Integer> cycle = new ArrayList<>();
        int v = x;
        do { cycle.add(v); v = par[v]; } while (v != x);
        cycle.add(x);
        Collections.reverse(cycle);
        StringBuilder sb = new StringBuilder("YES\n");
        for (int i = 0; i < cycle.size(); i++) sb.append(cycle.get(i)).append(i == cycle.size() - 1 ? "" : " ");
        System.out.println(sb);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n + m)',
        why: 'n rounds over all edges.',
        gain: 'Starting every node at 0 finds cycles anywhere in the graph, not just near one source.',
      },
    ],
    edgeCases: ['Self-loops with negative weight are cycles of one node: print it twice.', 'The relaxed node itself may hang off the cycle; stepping back n times fixes that.', 'Reverse the predecessor walk so the edges point forwards.'],
    related: ['cses-1673', 'cses-1669', '/t/graphs'],
  },
  {
    id: 'cses-1196',
    gist: 'Print the prices of the k cheapest routes (k ≤ 10) from city 1 to city n in a directed graph; routes may repeat cities.',
    example: '4 cities, 6 flights, k = 3 → 4 4 7',
    intuition:
      'Run Dijkstra, but let each city be settled up to k times instead of once. Each time a city comes off the priority queue, that is its next cheapest route. The k-th time city n is popped, you have its k cheapest prices. A city popped more than k times can be skipped: any route through its (k + 1)-th visit is beaten by k cheaper ones.',
    pattern: { name: 'k-shortest walks with Dijkstra', signals: ['k cheapest routes, small k', 'Routes may repeat nodes', 'Allow each node to be popped k times'] },
    dryRun: {
      input: 'k = 3',
      steps: [
        { note: 'Pops in order: 1 (0), 2 (1), 3 (3), 3 (3), 4 (4) …', state: 'first 4' },
        { note: 'Next route to 4 also costs 4 (1 → 3 → 4).', state: '4 4' },
        { note: 'Third: 1 → 2 → 4 costs 7.', state: '4 4 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'List all routes up to a length limit',
        idea: 'Enumerate walks from 1 to n and sort the prices.',
        code: java`
void walk(int u, long cost, int steps, List<Long> prices) {
    if (u == n) prices.add(cost);
    if (steps == LIMIT) return;
    for (int[] e : out[u]) walk(e[0], cost + e[1], steps + 1, prices);
}`,
        tc: 'Exponential',
        sc: 'O(number of walks)',
        why: 'Even short walks are too many to list.',
      },
      {
        level: 'optimal',
        name: 'Dijkstra with k pops per node',
        idea: 'Push freely, pop each node at most k times, collect pops of n.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}

    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = nextInt(in), m = nextInt(in), k = nextInt(in);
        int[] from = new int[m], to = new int[m], w = new int[m];
        for (int i = 0; i < m; i++) { from[i] = nextInt(in); to[i] = nextInt(in); w[i] = nextInt(in); }
        build(n, from, to, w);
        int[] popped = new int[n + 1];
        PriorityQueue<long[]> pq = new PriorityQueue<>((p, q) -> Long.compare(p[0], q[0]));
        pq.add(new long[] { 0, 1 });
        StringBuilder sb = new StringBuilder();
        int found = 0;
        while (!pq.isEmpty() && found < k) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (popped[u] >= k) continue;
            popped[u]++;
            if (u == n) { sb.append(top[0]).append(++found == k ? '\n' : ' '); }
            for (int e = head[u]; e < head[u + 1]; e++) pq.add(new long[] { top[0] + wt[e], adj[e] });
        }
        System.out.print(sb);
    }

    static int nextInt(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }
}`,
        tc: 'O(k · m log(k · m))',
        sc: 'O(k · m)',
        why: 'Each edge is used at most k times.',
        gain: 'Popping a node k times gives its k best prices in order with no enumeration.',
      },
    ],
    edgeCases: ['Equal prices count separately, so print duplicates.', 'Prices reach about 10^14: use long.', 'Stop as soon as city n has been popped k times.'],
    related: ['cses-1195', 'cses-1671', '/t/heaps'],
  },
  {
    id: 'cses-1678',
    gist: 'Find any directed cycle in a graph of up to 10^5 cities and 2 · 10^5 flights and print it, or print IMPOSSIBLE.',
    example: '4 cities, 5 flights → 4 / 1 3 2 1 (any cycle is accepted)',
    intuition:
      'Do a depth-first search and colour nodes: white (unvisited), grey (on the current path) and black (finished). An edge into a grey node goes back to an ancestor on the current path, which closes a cycle. Walk the parent links from the current node back to that ancestor to list the cycle. Use an explicit stack, because a recursive DFS can be 10^5 deep.',
    pattern: { name: 'DFS colouring for directed cycles', signals: ['Cycle in a directed graph', 'Back edge to a node still on the stack', 'Iterative DFS for deep graphs'] },
    dryRun: {
      input: 'edges 1→3, 2→1, 2→4, 3→2, 3→4',
      steps: [
        { note: 'DFS from 1: 1 → 3 → 2. All grey.', state: 'path 1 3 2' },
        { note: 'From 2, edge 2 → 1 hits grey node 1.', state: 'back edge' },
        { note: 'Walk parents 2 → 3 → 1: cycle 1 3 2 1.', state: '4 / 1 3 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search for a path back from every node',
        idea: 'For each node s, DFS from s and stop if you return to s.',
        code: java`
for (int s = 1; s <= n; s++) {
    boolean[] seen = new boolean[n + 1];
    int[] par = new int[n + 1];
    if (dfsBack(s, s, seen, par)) { printCycle(s, par); return; }
}`,
        tc: 'O(n · (n + m))',
        sc: 'O(n)',
        why: 'Repeats nearly the same search n times.',
      },
      {
        level: 'optimal',
        name: 'One colouring DFS with an explicit stack',
        idea: 'Grey target means a cycle; rebuild it from parents.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}

    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = nextInt(in), m = nextInt(in);
        int[] from = new int[m], to = new int[m];
        for (int i = 0; i < m; i++) { from[i] = nextInt(in); to[i] = nextInt(in); }
        build(n, from, to, null);
        int[] color = new int[n + 1], parent = new int[n + 1], ptr = new int[n + 1], stack = new int[n + 1];
        for (int s = 1; s <= n; s++) {
            if (color[s] != 0) continue;
            int top = 0;
            stack[top++] = s;
            color[s] = 1;
            ptr[s] = head[s];
            while (top > 0) {
                int u = stack[top - 1];
                if (ptr[u] < head[u + 1]) {
                    int v = adj[ptr[u]++];
                    if (v == u) continue;
                    if (color[v] == 0) {
                        color[v] = 1;
                        parent[v] = u;
                        ptr[v] = head[v];
                        stack[top++] = v;
                    } else if (color[v] == 1) {
                        List<Integer> cyc = new ArrayList<>();
                        for (int cur = u; cur != v; cur = parent[cur]) cyc.add(cur);
                        cyc.add(v);
                        Collections.reverse(cyc);
                        cyc.add(v);
                        StringBuilder sb = new StringBuilder().append(cyc.size()).append('\n');
                        for (int i = 0; i < cyc.size(); i++) sb.append(cyc.get(i)).append(i == cyc.size() - 1 ? "" : " ");
                        System.out.println(sb);
                        return;
                    }
                } else {
                    color[u] = 2;
                    top--;
                }
            }
        }
        System.out.println("IMPOSSIBLE");
    }

    static int nextInt(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each node and edge is handled once.',
        gain: 'Colours tell a back edge (cycle) from a cross edge (no cycle) in one pass.',
      },
    ],
    edgeCases: ['An edge into a black node is not a cycle; that node is finished.', 'Skip self-loops: the route must pass through at least one other city.', 'Any valid cycle is accepted.'],
    related: ['cses-1669', 'cses-1679', '/t/graphs'],
  },
];
