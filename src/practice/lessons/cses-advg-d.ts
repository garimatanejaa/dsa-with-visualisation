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

export const ADVG_D: Lesson[] = [
  {
    id: 'cses-1699',
    gist: 'Given required one-way routes a → b between cities, find the fewest one-way flights so that every required route can be travelled, possibly with stops.',
    example: 'Requests 1→2, 2→3, 2→4, 3→1, 3→4 need 4 flights, for example the cycle 1→2→3→4→1.',
    intuition:
      'Requests only interact inside a weakly connected group (connected if you ignore directions), so handle each group alone. A group of s cities needs at least s − 1 flights just to be connected. If the requests inside it have no directed cycle, put the cities in a topological order and chain them: s − 1 flights reach everything forward, which is all that is needed. If the requests contain a cycle, a chain is not enough because something must go backwards, but one big cycle through all s cities with s flights reaches every pair. So the answer is n minus the number of groups whose requests are acyclic.',
    pattern: { name: 'Weak components + cycle detection', signals: ['Fewest edges to realise given reachability', 'Groups are independent', 'Chain if acyclic, one big cycle if not'] },
    dryRun: {
      input: 'n = 4: 1→2, 2→3, 2→4, 3→1, 3→4',
      steps: [
        { note: 'All four cities form one weak group.', state: 'groups: {1,2,3,4}' },
        { note: 'Kahn’s algorithm cannot remove 1, 2, 3: they form a cycle.', state: 'cyclic' },
        { note: 'Cyclic group of 4 needs 4 flights.', state: 'answer 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try sets of flights',
        idea: 'Try every set of k directed edges for growing k and check reachability.',
        code: java`
for (int k = 0; ; k++) for (each set of k flights) if (satisfiesAll()) return k;`,
        tc: 'Exponential',
        sc: 'O(n²)',
        why: 'Only for four or five cities.',
      },
      {
        level: 'better',
        name: 'Group by DFS, detect cycles with colours per group',
        idea: 'Same formula, using recursion for both steps.',
        code: java`
// recursive DFS: white / grey / black colouring finds a back edge`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Recursion depth 10^5 overflows Java’s stack.',
        gain: 'Linear time.',
      },
      {
        level: 'optimal',
        name: 'Union-find for groups, Kahn for cycles',
        idea: 'Both steps are iterative and linear.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int[] par;

    static int find(int x) {
        while (par[x] != x) { par[x] = par[par[x]]; x = par[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        par = new int[n + 1];
        for (int i = 1; i <= n; i++) par[i] = i;
        int[] head = new int[n + 1], nxt = new int[m], to = new int[m], indeg = new int[n + 1];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            to[i] = b; nxt[i] = head[a]; head[a] = i; indeg[b]++;
            par[find(a)] = find(b);
        }
        int[] queue = new int[n];
        int qh = 0, qt = 0;
        for (int v = 1; v <= n; v++) if (indeg[v] == 0) queue[qt++] = v;
        while (qh < qt) {
            int u = queue[qh++];
            for (int e = head[u]; e != -1; e = nxt[e]) if (--indeg[to[e]] == 0) queue[qt++] = to[e];
        }
        boolean[] cyclic = new boolean[n + 1];
        for (int v = 1; v <= n; v++) if (indeg[v] > 0) cyclic[find(v)] = true;   // never removed: on or behind a cycle
        int answer = n;
        for (int v = 1; v <= n; v++) if (find(v) == v && !cyclic[v]) answer--;
        System.out.println(answer);
    }
}`,
        tc: 'O((n + m) α(n))',
        sc: 'O(n + m)',
        why: 'One pass to group, one pass to peel.',
        gain: 'No recursion.',
      },
    ],
    edgeCases: [
      'A city with no requests is its own acyclic group and needs 0 flights (1 − 1).',
      'Nodes left after Kahn may only lie behind a cycle, but they are in the same group, which is what matters.',
      'Use the sum over groups, not the number of cycles.',
    ],
    related: ['cses-1678', 'cses-1679', '/t/graphs'],
  },
  {
    id: 'cses-1703',
    gist: 'In a directed graph, find every city that lies on every route from city 1 to city n.',
    example: 'With routes 1→2→3→5 and 1→2→4→5, cities 1, 2 and 5 are unavoidable but 3 and 4 are not.',
    intuition:
      'Any unavoidable city lies on every route, so it lies on one particular route P we find with BFS. Walk along P from the start and keep “far”: the furthest position on P that we can already reach while only stepping onto P from earlier positions. A city P[i] is unavoidable exactly when far has not passed i at the moment we arrive at it: nothing before it can jump over it. After checking, explore from P[i] through cities that are not on P, and raise far for every edge that lands back on P.',
    pattern: { name: 'Path sweep with furthest reach (dominators on one path)', signals: ['Nodes every path must visit', 'One source and one target', 'Linear time without a full dominator tree'] },
    dryRun: {
      input: '1→2, 2→3, 2→4, 3→5, 4→5; path P = 1, 2, 3, 5',
      steps: [
        { note: 'i = 0 (city 1): far = 0, critical. Edge to 2 sets far = 1.', state: 'critical: 1' },
        { note: 'i = 1 (city 2): far = 1, critical. Edges reach 3 (pos 2) and, through 4, city 5 (pos 3).', state: 'far = 3' },
        { note: 'i = 2 (city 3): far = 3 > 2, skippable. i = 3 (city 5): far = 3, critical.', state: '1 2 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Delete each city and test',
        idea: 'Remove city v and BFS from 1; v is critical if n becomes unreachable.',
        code: java`
for (int v = 1; v <= n; v++) if (v == 1 || v == n || !reachable(1, n, v)) crit.add(v);`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: '3·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Dominator tree',
        idea: 'Lengauer–Tarjan; the critical cities are n’s dominators.',
        code: java`
// semi-dominators with a link-eval forest`,
        tc: 'O(m α(n))',
        sc: 'O(n + m)',
        why: 'Correct and general, but long and easy to get wrong.',
        gain: 'Answers dominators for every node.',
      },
      {
        level: 'optimal',
        name: 'Sweep one BFS path',
        idea: 'Each off-path city is explored once, from the first path city that reaches it.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] head = new int[n + 1], nxt = new int[m], to = new int[m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) { int a = nextInt(), b = nextInt(); to[i] = b; nxt[i] = head[a]; head[a] = i; }
        int[] prev = new int[n + 1], queue = new int[n];
        Arrays.fill(prev, -1);
        int qh = 0, qt = 0;
        queue[qt++] = 1; prev[1] = 0;
        while (qh < qt) {
            int u = queue[qh++];
            for (int e = head[u]; e != -1; e = nxt[e]) if (prev[to[e]] == -1) { prev[to[e]] = u; queue[qt++] = to[e]; }
        }
        int len = 0;
        for (int v = n; v != 0; v = prev[v]) len++;
        int[] path = new int[len], pos = new int[n + 1];
        Arrays.fill(pos, -1);
        int k = len;
        for (int v = n; v != 0; v = prev[v]) path[--k] = v;
        for (int i = 0; i < len; i++) pos[path[i]] = i;
        boolean[] seen = new boolean[n + 1];
        int[] stack = new int[n];
        int far = 0, count = 0;
        boolean[] critical = new boolean[n + 1];
        for (int i = 0; i < len; i++) {
            if (far == i) { count++; critical[path[i]] = true; }
            int sp = 0;
            stack[sp++] = path[i];
            while (sp > 0) {
                int u = stack[--sp];
                for (int e = head[u]; e != -1; e = nxt[e]) {
                    int v = to[e];
                    if (pos[v] >= 0) far = Math.max(far, pos[v]);
                    else if (!seen[v]) { seen[v] = true; stack[sp++] = v; }
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        sb.append(count).append('\n');
        for (int v = 1; v <= n; v++) if (critical[v]) sb.append(v).append(' ');   // increasing order
        System.out.println(sb.toString().trim());
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Every edge is looked at once.',
        gain: 'Dominators of one target without the heavy machinery.',
      },
    ],
    edgeCases: [
      'Cities 1 and n are always critical.',
      'Off-path cities stay marked across steps: once reachable from earlier, they never need re-exploring.',
      'Only edges landing on the path raise far; off-path cities just pass reachability along.',
    ],
    related: ['cses-1203', 'cses-1667', '/t/graphs'],
  },
  {
    id: 'cses-1203',
    gist: 'Flights are one-way with prices. Find every city that appears on every cheapest route from city 1 to city n.',
    example: 'If two cheapest routes are 1→2→3→4→5 and 1→3→4→5, then 1, 3, 4 and 5 are on both, but 2 is not.',
    intuition:
      'Run Dijkstra from 1 (d1) and from n on reversed flights (d2). A city v is on some cheapest route when d1[v] + d2[v] = D, the best cost; an edge u→w is on one when d1[u] + c + d2[w] = D. Think of each cheapest-route city as a point on a number line at d1[v]. A cheapest route moves strictly to the right along those edges. City v is forced unless another cheapest-route city sits at the same d1, or some cheapest-route edge jumps from before v to after v. Sort the distinct d1 values and mark covered gaps with a difference array.',
    pattern: { name: 'Shortest-path DAG + interval covering', signals: ['Nodes on all shortest paths', 'Two Dijkstras: from start and from end', 'An edge that jumps over a node makes it avoidable'] },
    dryRun: {
      input: '1→2 (3), 1→3 (4), 2→3 (1), 2→4 (5), 3→4 (1), 4→5 (8)',
      steps: [
        { note: 'd1 = 0, 3, 4, 5, 13 and d2 = 13, 10, 9, 8, 0. D = 13, every city lies on some cheapest route.', state: '' },
        { note: 'Cheapest-route edge 1→3 jumps from d1 0 to 4, over city 2 at 3.', state: 'city 2 avoidable' },
        { note: 'No other jump covers 1, 3, 4, 5.', state: '1 3 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Remove each city',
        idea: 'Run Dijkstra without v; v is needed if the cost grows or n becomes unreachable.',
        code: java`
for (int v = 2; v < n; v++) if (dijkstraWithout(v) > D) need.add(v);`,
        tc: 'O(n·m log n)',
        sc: 'O(n + m)',
        why: 'Far too slow for 10^5 cities.',
      },
      {
        level: 'better',
        name: 'Count cheapest routes',
        idea: 'v is needed when ways1[v]·ways2[v] = ways1[n], with counts kept modulo a large prime.',
        code: java`
if (w1[v] * w2[v] % P == w1[n]) need.add(v);`,
        tc: 'O(m log n)',
        sc: 'O(n + m)',
        why: 'Fast, but counts modulo a prime can collide.',
        gain: 'Linear after Dijkstra.',
      },
      {
        level: 'optimal',
        name: 'Interval cover over d1 values',
        idea: 'A deterministic check with sorting and a difference array.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static long[] dijkstra(int n, int src, int[] head, int[] nxt, int[] to, int[] cost) {
        long[] d = new long[n + 1];
        Arrays.fill(d, Long.MAX_VALUE);
        d[src] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        pq.add(new long[]{0, src});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > d[u]) continue;
            for (int e = head[u]; e != -1; e = nxt[e])
                if (d[u] + cost[e] < d[to[e]]) { d[to[e]] = d[u] + cost[e]; pq.add(new long[]{d[to[e]], to[e]}); }
        }
        return d;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] A = new int[m], B = new int[m], C = new int[m];
        int[] h1 = new int[n + 1], h2 = new int[n + 1], n1 = new int[m], n2 = new int[m];
        Arrays.fill(h1, -1); Arrays.fill(h2, -1);
        for (int i = 0; i < m; i++) {
            A[i] = nextInt(); B[i] = nextInt(); C[i] = nextInt();
            n1[i] = h1[A[i]]; h1[A[i]] = i;
            n2[i] = h2[B[i]]; h2[B[i]] = i;
        }
        long[] d1 = dijkstra(n, 1, h1, n1, B, C), d2 = dijkstra(n, n, h2, n2, A, C);
        long D = d1[n];
        boolean[] on = new boolean[n + 1];
        int cnt = 0;
        for (int v = 1; v <= n; v++)
            if (d1[v] != Long.MAX_VALUE && d2[v] != Long.MAX_VALUE && d1[v] + d2[v] == D) { on[v] = true; cnt++; }
        long[] vals = new long[cnt];
        int k = 0;
        for (int v = 1; v <= n; v++) if (on[v]) vals[k++] = d1[v];
        Arrays.sort(vals);
        int[] cover = new int[cnt + 1];
        for (int i = 0; i < m; i++) {
            int u = A[i], w = B[i];
            if (!on[u] || !on[w] || d1[u] + C[i] + d2[w] != D) continue;   // not a cheapest-route edge
            int x = lower(vals, d1[u]), y = lower(vals, d1[w]);
            cover[x + 1]++; cover[y]--;                                    // positions strictly between are jumped over
        }
        int[] covered = new int[cnt];
        int run = 0;
        for (int i = 0; i < cnt; i++) { run += cover[i]; covered[i] = run; }
        StringBuilder sb = new StringBuilder();
        int found = 0;
        for (int v = 1; v <= n; v++) {
            if (!on[v]) continue;
            int p = lower(vals, d1[v]);
            int dup = upper(vals, d1[v]) - p;                              // cities sharing this d1
            if (dup == 1 && covered[p] == 0) { found++; sb.append(v).append(' '); }
        }
        System.out.println(found);
        System.out.println(sb.toString().trim());
    }

    static int lower(long[] a, long x) {
        int lo = 0, hi = a.length;
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (a[mid] < x) lo = mid + 1; else hi = mid; }
        return lo;
    }

    static int upper(long[] a, long x) {
        int lo = 0, hi = a.length;
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (a[mid] <= x) lo = mid + 1; else hi = mid; }
        return lo;
    }
}`,
        tc: 'O(m log n)',
        sc: 'O(n + m)',
        why: 'Two Dijkstras dominate; the rest is sorting and a sweep.',
        gain: 'Exact, with no hashing risk.',
      },
    ],
    edgeCases: [
      'Distances reach 10^14: use long.',
      'Two cheapest-route cities at the same distance from 1 can each be skipped.',
      'Costs are at least 1, so every cheapest-route edge moves strictly right on the number line.',
    ],
    related: ['cses-1703', 'cses-1671', '/t/graphs'],
  },
  {
    id: 'cses-3308',
    gist: 'Colour the nodes of a graph with at most 16 nodes using as few colours as possible so that no edge joins two nodes of the same colour.',
    example: 'A 4-cycle 1–2–3–4–1 needs two colours: 1 and 3 share one, 2 and 4 the other.',
    intuition:
      'One colour class is an independent set: no edges inside it. So a colouring is a split of all nodes into independent sets, and we want the fewest parts. With 16 nodes, every subset fits in a 16-bit mask. First mark which masks are independent. Then dp[mask] is the fewest colours for the nodes in mask: pick the independent set holding mask’s lowest node (so each split is counted once) and add one to dp of what remains. Remember the chosen set to rebuild the colours.',
    pattern: { name: 'Bitmask DP over subsets (set partition)', signals: ['n at most about 16', 'Split all nodes into groups with a property', 'Iterate submasks: 3^n total'] },
    dryRun: {
      input: '4-cycle 1–2–3–4–1',
      steps: [
        { note: 'Independent sets include {1,3} and {2,4}.', state: '' },
        { note: 'dp[{2,4}] = 1, dp[{1,2,3,4}] = dp[{2,4}] + 1 using {1,3}.', state: 'dp = 2' },
        { note: 'Colour {1,3} with 1 and {2,4} with 2.', state: '1 2 1 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try k colours for k = 1, 2, …',
        idea: 'Backtrack over k^n assignments.',
        code: java`
for (int k = 1; k <= n; k++) if (tryColour(0, k)) break;`,
        tc: 'O(n^n) worst case',
        sc: 'O(n)',
        why: '16^16 in the worst case.',
      },
      {
        level: 'better',
        name: 'Greedy colouring',
        idea: 'Give each node the smallest colour its neighbours do not use.',
        code: java`
for (int v = 0; v < n; v++) colour[v] = smallestFree(v);`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Fast but not always minimal.',
        gain: 'A good upper bound.',
      },
      {
        level: 'optimal',
        name: 'Submask DP',
        idea: 'Partition into independent sets, fixing the lowest node to avoid repeats.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] adj = new int[n];
        for (int i = 0; i < m; i++) {
            int a = nextInt() - 1, b = nextInt() - 1;
            adj[a] |= 1 << b; adj[b] |= 1 << a;
        }
        int full = (1 << n) - 1;
        boolean[] ind = new boolean[1 << n];
        ind[0] = true;
        for (int mask = 1; mask <= full; mask++) {
            int low = mask & -mask, rest = mask ^ low;
            ind[mask] = ind[rest] && (adj[Integer.numberOfTrailingZeros(low)] & rest) == 0;
        }
        int[] dp = new int[1 << n], choice = new int[1 << n];
        for (int mask = 1; mask <= full; mask++) {
            int low = mask & -mask, rest = mask ^ low, best = Integer.MAX_VALUE;
            for (int s = rest; ; s = (s - 1) & rest) {                  // every set that contains the lowest node
                int t = s | low;
                if (ind[t] && dp[mask ^ t] + 1 < best) { best = dp[mask ^ t] + 1; choice[mask] = t; }
                if (s == 0) break;
            }
            dp[mask] = best;
        }
        int[] colour = new int[n];
        int c = 1;
        for (int mask = full; mask != 0; mask ^= choice[mask], c++)
            for (int v = 0; v < n; v++) if ((choice[mask] >> v & 1) == 1) colour[v] = c;
        StringBuilder sb = new StringBuilder();
        sb.append(dp[full]).append('\n');
        for (int v = 0; v < n; v++) sb.append(colour[v]).append(v + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(3^n)',
        sc: 'O(2^n)',
        why: 'About 4·10^7 submask steps for n = 16.',
        gain: 'Always minimal.',
      },
    ],
    edgeCases: [
      'No edges: one colour.',
      'A complete graph needs n colours.',
      'Fixing the lowest node in the chosen set stops each partition being counted many times.',
    ],
    related: ['cses-1690', 'cses-1653', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3158',
    gist: 'Each bus company has a ticket price and a set of cities; one ticket lets you travel between any two of its cities. Find the cheapest cost from city 1 to every city.',
    example: 'In the sample, reaching city 2 costs 5: company 2 (price 3) to city 5, then company 3 (price 2) to city 2.',
    intuition:
      'Connecting every pair of a company’s cities with an edge would create up to k² edges per company. Instead add one extra node for each company. Getting on costs the ticket price (city → company), getting off is free (company → city). Now a ticket ride is two edges, the total number of edges is 2·(sum of k), and plain Dijkstra on n + m nodes gives all answers.',
    pattern: { name: 'Virtual node per group (star instead of clique)', signals: ['A cost to move between any two members of a group', 'Groups can be large', 'Shortest paths over the result'] },
    dryRun: {
      input: 'prices 4, 3, 2; company 1: 1 4 3; company 2: 5 1; company 3: 2 3 4 5',
      steps: [
        { note: 'From city 1: board company 2 (3) or company 1 (4).', state: '' },
        { note: 'Company 2 lands at 5 for 3; company 1 lands at 3 and 4 for 4.', state: '5: 3, 3: 4, 4: 4' },
        { note: 'From 5 board company 3 (+2) to reach 2 for 5.', state: '0 5 4 4 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Clique per company',
        idea: 'Add an edge of the ticket price between every pair of its cities.',
        code: java`
for (int x : cities) for (int y : cities) if (x != y) addEdge(x, y, price);`,
        tc: 'O(Σk² log n)',
        sc: 'O(Σk²)',
        why: 'One company with 10^5 cities makes 10^10 edges.',
      },
      {
        level: 'better',
        name: 'Use each company once',
        idea: 'In Dijkstra, the first time any city of a company is popped, relax all of its cities and never use it again.',
        code: java`
if (!used[c]) { used[c] = true; for (int y : cities[c]) relax(y, d[u] + price[c]); }`,
        tc: 'O(Σk log n)',
        sc: 'O(n + Σk)',
        why: 'Correct, because the first pop is the cheapest boarding point, but the extra node makes it automatic.',
        gain: 'Linear in the input.',
      },
      {
        level: 'optimal',
        name: 'Company nodes with Dijkstra',
        idea: 'City → company costs the price, company → city costs 0.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        long[] price = new long[m];
        for (int i = 0; i < m; i++) price[i] = nextInt();
        int N = n + m;                                           // company i is node n + 1 + i
        int[][] lists = new int[m][];
        int total = 0;
        for (int i = 0; i < m; i++) {
            int k = nextInt();
            lists[i] = new int[k];
            for (int j = 0; j < k; j++) lists[i][j] = nextInt();
            total += k;
        }
        int[] head = new int[N + 1], nxt = new int[2 * total], to = new int[2 * total];
        long[] w = new long[2 * total];
        Arrays.fill(head, -1);
        int E = 0;
        for (int i = 0; i < m; i++) {
            int c = n + 1 + i;
            for (int x : lists[i]) {
                to[E] = c; w[E] = price[i]; nxt[E] = head[x]; head[x] = E++;
                to[E] = x; w[E] = 0; nxt[E] = head[c]; head[c] = E++;
            }
        }
        long[] d = new long[N + 1];
        Arrays.fill(d, Long.MAX_VALUE);
        d[1] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        pq.add(new long[]{0, 1});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > d[u]) continue;
            for (int e = head[u]; e != -1; e = nxt[e])
                if (d[u] + w[e] < d[to[e]]) { d[to[e]] = d[u] + w[e]; pq.add(new long[]{d[to[e]], to[e]}); }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) sb.append(d[v]).append(v < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m + Σk) log(n + m))',
        sc: 'O(n + m + Σk)',
        why: 'Edges grow with Σk, not Σk².',
        gain: 'From quadratic to linear graph size.',
      },
    ],
    edgeCases: [
      'Costs reach 10^14: use long.',
      'Put the whole price on boarding (or on leaving), not both.',
      'Every city is reachable, so no infinity is printed.',
    ],
    related: ['cses-1671', 'cses-1195', '/t/graphs'],
  },
  {
    id: 'cses-3358',
    gist: 'In a directed acyclic graph, split all nodes into two paths that follow edges (one may be empty), or say it is impossible.',
    example: 'Edges 1→2, 1→4, 3→4, 4→5 split into paths 1→2 and 3→4→5. A star 1→2, 1→3, 1→4, 1→5 cannot be split.',
    intuition:
      'Each path follows edges, so in any topological order its nodes appear in path order. That means both paths are subsequences of one fixed topological order, so we can sweep it. After placing the first k nodes, node k ends one path; the only thing that matters is where the other path ends (some earlier node j, or nowhere). Keep the set S of possible j. Node k + 1 can extend node k’s path if the edge k→k+1 exists (S stays as it is), or extend the other path if some j in S has an edge to it (then node k becomes the other end). Because S either keeps growing or resets to a single value, membership checks are O(1) with a generation counter.',
    pattern: { name: 'DP over a topological order with a set of states', signals: ['Cover a DAG with two paths', 'Paths are subsequences of any topological order', 'State: where the other path ends'] },
    dryRun: {
      input: 'edges 1→2, 1→4, 3→4, 4→5; order 1, 3, 2, 4, 5',
      steps: [
        { note: 'After 1: other end is empty, S = {∅}. Node 3: no 1→3 edge, start the second path, S = {1}.', state: 'S = {1}' },
        { note: 'Node 2: no 3→2 edge, but 1 ∈ S has 1→2, so S = {3}. Node 4: no 2→4, but 3 ∈ S has 3→4, so S = {2}.', state: 'S = {2}' },
        { note: 'Node 5: edge 4→5 extends, S stays {2}. Paths 1→2 and 3→4→5.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'Assign each node to path A or B and check each part is a path.',
        code: java`
for (int mask = 0; mask < 1 << n; mask++) if (isPath(mask) && isPath(~mask)) return yes;`,
        tc: 'O(2^n·(n + m))',
        sc: 'O(n + m)',
        why: 'Only for tiny graphs.',
      },
      {
        level: 'better',
        name: 'DP over pairs of ends',
        idea: 'dp[k][j] says node k ends one path and node j the other.',
        code: java`
if (dp[k][j] && edge(k, k + 1)) dp[k + 1][j] = true;
if (dp[k][j] && (j == 0 || edge(j, k + 1))) dp[k + 1][k] = true;`,
        tc: 'O(n² + m)',
        sc: 'O(n²)',
        why: '4·10^10 for 2·10^5 nodes.',
        gain: 'Polynomial.',
      },
      {
        level: 'optimal',
        name: 'Same DP, set kept with a generation counter',
        idea: 'S either keeps all members or becomes {k}; check incoming edges against it.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] oh = new int[n + 1], on = new int[m], ot = new int[m], ih = new int[n + 1], inx = new int[m], from = new int[m];
        int[] indeg = new int[n + 1];
        Arrays.fill(oh, -1); Arrays.fill(ih, -1);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            ot[i] = b; on[i] = oh[a]; oh[a] = i;
            from[i] = a; inx[i] = ih[b]; ih[b] = i;
            indeg[b]++;
        }
        int[] order = new int[n + 1], pos = new int[n + 1];       // order[1..n], position 0 = empty path
        int qh = 1, qt = 1;
        for (int v = 1; v <= n; v++) if (indeg[v] == 0) order[qt++] = v;
        while (qh < qt) {
            int u = order[qh++];
            for (int e = oh[u]; e != -1; e = on[e]) if (--indeg[ot[e]] == 0) order[qt++] = ot[e];
        }
        for (int i = 1; i <= n; i++) pos[order[i]] = i;
        int[] member = new int[n + 1], jumpFrom = new int[n + 1];
        int gen = 1, anchor = 0;
        member[0] = gen;                                          // S = {empty}
        for (int k = 1; k < n; k++) {
            int v = order[k + 1];
            boolean extend = false;
            int jump = -1;
            if (member[0] == gen) jump = 0;
            for (int e = ih[v]; e != -1; e = inx[e]) {
                int j = pos[from[e]];
                if (j == k) extend = true;
                else if (jump == -1 && member[j] == gen) jump = j;
            }
            if (!extend && jump == -1) { System.out.println("NO"); return; }
            if (!extend) { gen++; anchor = k; }                   // only the jump survives: S = {k}
            if (jump != -1) { member[k] = gen; jumpFrom[k + 1] = jump; }
            else jumpFrom[k + 1] = -1;
        }
        int[] label = new int[n + 1];
        int ca = 0, cb = 1, j = anchor;
        for (int k = n; k >= 1; k--) {
            label[k] = ca;
            if (k > 1 && j == k - 1) { j = jumpFrom[k]; int t = ca; ca = cb; cb = t; }   // node k joined the other path
        }
        StringBuilder sb = new StringBuilder("YES\n");
        for (int c = 0; c < 2; c++) {
            int cnt = 0;
            StringBuilder line = new StringBuilder();
            for (int k = 1; k <= n; k++) if (label[k] == c) { cnt++; line.append(' ').append(order[k]); }
            sb.append(cnt).append(line).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each edge is checked once and each node joins S at most once.',
        gain: 'From quadratic states to a linear sweep.',
      },
    ],
    edgeCases: [
      'One path may be empty: print 0 for it.',
      'Any topological order works, because every valid path is a subsequence of every topological order.',
      'When node k + 1 extends the other path, the other end becomes k, which is why S can reset to {k}.',
    ],
    related: ['cses-1681', 'cses-1679', '/t/graphs'],
  },
];
