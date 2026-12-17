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

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }`;

export const GRAPH_C: Lesson[] = [
  {
    id: 'cses-1681',
    gist: 'Levels are joined by one-way teleporters with no cycles. Count the different ways to go from level 1 to level n, modulo 10^9 + 7.',
    example: '4 levels, edges 1→2, 2→4, 1→3, 3→4, 1→4 → 3 ways',
    intuition:
      'The number of ways to reach a level is the sum of the ways to reach each level that has a teleporter into it. That is a DP over the graph, and it only works if you fill a level after all the levels that point to it. A topological order gives exactly that, because the graph has no cycles. Kahn’s algorithm produces the order and lets you push ways forward along each edge as you go.',
    pattern: { name: 'DP over a DAG in topological order', signals: ['Directed graph with no cycles', 'Count paths or find best paths', 'Value of a node depends on all its predecessors'] },
    dryRun: {
      input: 'the sample: 1→2, 2→4, 1→3, 3→4, 1→4',
      steps: [
        { note: 'Start: ways[1] = 1, everything else 0. Only level 1 has in-degree 0.', state: 'ways = [1, 0, 0, 0]' },
        { note: 'Pop 1: push 1 way along 1→2, 1→3, 1→4.', state: 'ways = [1, 1, 1, 1]' },
        { note: 'Pop 2: push along 2→4.', state: 'ways[4] = 2' },
        { note: 'Pop 3: push along 3→4. Level 4 now has in-degree 0.', state: 'ways[4] = 3' },
        { note: 'Pop 4: nothing leaves it. Answer ways[4].', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk every path',
        idea: 'DFS from level 1 and add one each time you arrive at level n.',
        code: java`
static long count(int u) {
    if (u == n) return 1;
    long total = 0;
    for (int v : out[u]) total += count(v);   // revisits shared levels again and again
    return total;
}`,
        tc: 'Exponential (the number of paths)',
        sc: 'O(n) recursion',
        why: 'A level shared by many paths is explored once per path that reaches it.',
      },
      {
        level: 'better',
        name: 'Memoised DFS',
        idea: 'ways(u) = sum of ways(v) over edges u→v, cached per level.',
        code: java`
static long ways(int u) {
    if (u == n) return 1;
    if (memo[u] != -1) return memo[u];
    long total = 0;
    for (int v : out[u]) total = (total + ways(v)) % MOD;
    return memo[u] = total;
}`,
        tc: 'O(n + m)',
        sc: 'O(n)',
        why: 'Right complexity, but a chain of 10^5 levels makes the recursion overflow the Java stack.',
        gain: 'Each level is solved once, so the work drops from the number of paths to the number of edges.',
      },
      {
        level: 'optimal',
        name: 'Kahn’s topological order, pushing ways forward',
        idea: 'Process levels whose in-degree hits 0 and add their ways to every level they point to.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;
${CSR}
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] from = new int[m], to = new int[m], indeg = new int[n + 1];
        for (int i = 0; i < m; i++) {
            from[i] = nextInt();
            to[i] = nextInt();
            indeg[to[i]]++;
        }
        build(n, from, to, null);
        long[] ways = new long[n + 1];
        ways[1] = 1;
        int[] queue = new int[n];
        int qh = 0, qt = 0;
        for (int v = 1; v <= n; v++) if (indeg[v] == 0) queue[qt++] = v;
        while (qh < qt) {
            int u = queue[qh++];
            for (int e = head[u]; e < head[u + 1]; e++) {
                int v = adj[e];
                ways[v] = (ways[v] + ways[u]) % MOD;
                if (--indeg[v] == 0) queue[qt++] = v;
            }
        }
        System.out.println(ways[n]);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Every edge is used once, and no recursion is needed.',
        gain: 'Same counting as the memo, but iterative, so long chains are safe.',
      },
    ],
    edgeCases: ['n = 1: one way (stay on level 1)', 'Level n not reachable: answer 0', 'Levels unreachable from 1 still go through the queue but carry 0 ways', 'Parallel teleporters count as different ways'],
    related: ['cses-1679', 'cses-1680', 'cses-1202', '/t/graphs', '/t/dynamic-programming'],
    viz: 'graph',
  },
  {
    id: 'cses-1202',
    gist: 'One-way flights have prices. Find the cheapest price from city 1 to city n, how many cheapest routes there are, and the fewest and most flights a cheapest route can use.',
    example: 'the sample → 5 2 1 2',
    intuition:
      'Run Dijkstra, but carry three extra values per city along with its distance: the number of cheapest routes, and the min and max flight counts among them. When an edge gives a strictly cheaper distance, the city takes over all three values from the city you came from. When it ties, the routes add up and the min and max combine. Prices are at least 1, so every city that feeds a tie is finished before the city it feeds is popped.',
    pattern: { name: 'Dijkstra carrying extra data on ties', signals: ['Shortest path plus “how many” or “fewest steps among shortest”', 'Positive weights', 'Strict improvement replaces, a tie merges'] },
    dryRun: {
      input: 'flights 1→4 (5), 1→2 (4), 2→4 (5), 1→3 (2), 3→4 (3)',
      steps: [
        { note: 'Pop 1 (0): 4 gets 5 with 1 route, 1 flight; 2 gets 4; 3 gets 2.', state: 'dist 4 = 5, cnt 1, min 1, max 1' },
        { note: 'Pop 3 (2): 3→4 gives 5, a tie. Add routes, merge flight counts.', state: 'cnt 2, min 1, max 2' },
        { note: 'Pop 2 (4): 2→4 gives 9, worse. Ignore.', state: 'unchanged' },
        { note: 'Pop 4: done.', state: '5 2 1 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate every simple route',
        idea: 'DFS all routes from 1 to n and keep the stats of the cheapest ones.',
        code: java`
// Try every route with a visited set, track the best price,
// the count at that price and the min and max lengths.
// Exponential in the number of cities.`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'The number of routes explodes on dense graphs.',
      },
      {
        level: 'better',
        name: 'Dijkstra, then DP on the shortest-path DAG',
        idea: 'Find dist, keep only edges with dist[u] + w = dist[v], and do the counts in increasing distance order.',
        code: java`
// 1. Dijkstra for dist[].
// 2. Sort cities by dist and for each tight edge u→v:
//    cnt[v] += cnt[u]; mn[v] = min(mn[v], mn[u] + 1); mx[v] = max(mx[v], mx[u] + 1);`,
        tc: 'O((n + m) log n)',
        sc: 'O(n + m)',
        why: 'Correct, but it needs a second pass and a sort.',
        gain: 'Polynomial: the tight edges form a DAG, so counting is a simple DP.',
      },
      {
        level: 'optimal',
        name: 'One Dijkstra pass with merged statistics',
        idea: 'Replace stats on a strictly cheaper edge; merge them on a tie.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;
${CSR}
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] from = new int[m], to = new int[m], w = new int[m];
        for (int i = 0; i < m; i++) { from[i] = nextInt(); to[i] = nextInt(); w[i] = nextInt(); }
        build(n, from, to, w);
        long[] dist = new long[n + 1], cnt = new long[n + 1];
        int[] mn = new int[n + 1], mx = new int[n + 1];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[1] = 0;
        cnt[1] = 1;
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        pq.add(new long[] { 0, 1 });
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > dist[u]) continue;
            for (int e = head[u]; e < head[u + 1]; e++) {
                int v = adj[e];
                long nd = dist[u] + wt[e];
                if (nd < dist[v]) {
                    dist[v] = nd;
                    cnt[v] = cnt[u];
                    mn[v] = mn[u] + 1;
                    mx[v] = mx[u] + 1;
                    pq.add(new long[] { nd, v });
                } else if (nd == dist[v]) {
                    cnt[v] = (cnt[v] + cnt[u]) % MOD;
                    mn[v] = Math.min(mn[v], mn[u] + 1);
                    mx[v] = Math.max(mx[v], mx[u] + 1);
                }
            }
        }
        System.out.println(dist[n] + " " + cnt[n] + " " + mn[n] + " " + mx[n]);
    }
}`,
        tc: 'O((n + m) log n)',
        sc: 'O(n + m)',
        why: 'Positive prices mean every city that ties into v is final before v is popped, so v’s stats are complete when it leaves the queue.',
        gain: 'No second pass: the DP rides along inside Dijkstra.',
      },
    ],
    edgeCases: ['n = 1: answer 0 1 0 0', 'Prices up to 10^9 over many flights: use long for distances', 'Many tied routes: take the count modulo 10^9 + 7, but never the flight counts', 'Parallel flights with the same price count as two routes'],
    related: ['cses-1671', 'cses-1681', 'cses-1195', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1750',
    gist: 'Every planet has one teleporter to some planet. For each query, start at planet x, teleport k times and print where you end up.',
    example: 't = 2 1 1 4; start 3, 4 jumps → 2',
    intuition:
      'Stepping k times one by one is too slow when k is up to 10^9. But you can precompute where 1, 2, 4, 8, … jumps take you from every planet: two jumps of size 2^j make one jump of size 2^(j+1). Then any k is a sum of powers of two, so a query takes about 30 big jumps. This table is called binary lifting.',
    pattern: { name: 'Binary lifting on a functional graph', signals: ['Each node has exactly one next node', 'Huge step counts k', 'Many queries'] },
    dryRun: {
      input: 't = [2, 1, 1, 4], query (3, 4)',
      steps: [
        { note: 'up[0] = t: 1→2, 2→1, 3→1, 4→4.', state: 'up0 = [2, 1, 1, 4]' },
        { note: 'up[1][i] = up[0][up[0][i]].', state: 'up1 = [1, 2, 2, 4]' },
        { note: 'up[2][i] = up[1][up[1][i]].', state: 'up2 = [1, 2, 2, 4]' },
        { note: 'k = 4 = 100 in binary: one jump with up[2] from 3.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every teleport',
        idea: 'Follow the teleporter k times.',
        code: java`
int cur = x;
for (int s = 0; s < k; s++) cur = t[cur];
System.out.println(cur);`,
        tc: 'O(q · k)',
        sc: 'O(1)',
        why: 'k up to 10^9 for each of 2·10^5 queries is far too slow.',
      },
      {
        level: 'better',
        name: 'Find the cycle, then use k modulo its length',
        idea: 'Walk until you enter the cycle; after that, jumps repeat with the cycle length.',
        code: java`
// Walk at most n steps from x, recording first visit times.
// Once a planet repeats, reduce the remaining k modulo the cycle length.`,
        tc: 'O(q · n)',
        sc: 'O(n)',
        why: 'Each query can still walk up to n planets before the cycle shows up.',
        gain: 'k no longer matters, only n.',
      },
      {
        level: 'optimal',
        name: 'Binary lifting table',
        idea: 'up[j][i] is the planet after 2^j jumps from i; answer with the bits of k.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        final int LOG = 30;
        int[][] up = new int[LOG][n + 1];
        for (int i = 1; i <= n; i++) up[0][i] = nextInt();
        for (int j = 1; j < LOG; j++)
            for (int i = 1; i <= n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int x = nextInt(), k = nextInt();
            for (int j = 0; j < LOG; j++) if ((k >> j & 1) == 1) x = up[j][x];
            sb.append(x).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log k)',
        sc: 'O(n log k)',
        why: 'Build once, then each query is at most 30 lookups.',
        gain: 'From n steps per query down to log k.',
      },
    ],
    edgeCases: ['k = 0: you stay on x', 'Teleporter to itself: the planet is a fixed point', 'k = 10^9 needs 30 levels, since 2^30 is just above 10^9'],
    related: ['cses-1160', 'cses-1751', 'cses-1688', '/t/graphs'],
  },
  {
    id: 'cses-1160',
    gist: 'Every planet has one teleporter. For each query, find the fewest teleports from planet a to planet b, or -1 if b can’t be reached.',
    example: 't = 2 3 2 3 2; 1→2: 1, 1→3: 2, 1→4: -1',
    intuition:
      'A graph where every node has one outgoing edge is made of cycles with trees hanging into them. So for each planet, find which cycle it drains into, the cycle planet where it enters (its root), and how many steps that takes (its depth). Then a query has two cases. If b is on a tree, a must sit above b in the same tree, so jump a up by depth[a] − depth[b] and check you land on b. If b is on the cycle, walk a to its root, then go round the cycle to b.',
    pattern: { name: 'Functional graph: trees feeding into cycles', signals: ['Exactly one outgoing edge per node', 'Distance queries between nodes', 'Cycle positions plus tree depths'] },
    dryRun: {
      input: 't = [2, 3, 2, 3, 2]',
      steps: [
        { note: 'Cycle: 2 → 3 → 2, length 2. Positions: 2 at 0, 3 at 1.', state: 'cycle {2, 3}' },
        { note: 'Trees: 1 → 2 and 5 → 2 have depth 1, root 2. 4 → 3 has depth 1, root 3.', state: 'depth = [1, 0, 0, 1, 1]' },
        { note: 'Query 1→2: b on cycle. depth 1 + (pos 2 − pos 2) = 1.', state: '1' },
        { note: 'Query 1→3: depth 1 + (pos 3 − pos 2) = 2.', state: '2' },
        { note: 'Query 1→4: b is on a tree with depth 1, a has depth 1 but is not b.', state: '-1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk from a until b or a repeat',
        idea: 'Follow teleporters from a, at most n steps.',
        code: java`
int cur = a;
for (int s = 0; s <= n; s++) {
    if (cur == b) return s;
    cur = t[cur];
}
return -1;`,
        tc: 'O(q · n)',
        sc: 'O(1)',
        why: 'Up to 2·10^5 steps for each of 2·10^5 queries.',
      },
      {
        level: 'better',
        name: 'Binary search on the jump count',
        idea: 'Use binary lifting, but you still need to know which k hits b; the landing planet is not monotone.',
        code: java`
// Binary lifting answers "where after k jumps" fast,
// but "first k that hits b" needs the structure of the graph,
// which is what the optimal solution computes.`,
        tc: 'O(n log n) build',
        sc: 'O(n log n)',
        why: 'Jumping is fast, but without knowing cycles and depths you can’t tell which k to try.',
        gain: 'Fast jumps, which the optimal solution reuses inside trees.',
      },
      {
        level: 'optimal',
        name: 'Cycles, roots, depths and lifting inside trees',
        idea: 'Label cycles and positions, compute each planet’s root and depth, then answer each query in O(log n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        final int LOG = 18;
        int[][] up = new int[LOG][n + 1];
        for (int i = 1; i <= n; i++) up[0][i] = nextInt();
        for (int j = 1; j < LOG; j++)
            for (int i = 1; i <= n; i++) up[j][i] = up[j - 1][up[j - 1][i]];
        int[] t = up[0];
        int[] state = new int[n + 1], cyc = new int[n + 1], pos = new int[n + 1], len = new int[n + 1];
        int[] depth = new int[n + 1], root = new int[n + 1], path = new int[n + 1];
        Arrays.fill(cyc, -1);
        int cycles = 0;
        for (int s = 1; s <= n; s++) {
            if (state[s] != 0) continue;
            int sz = 0, cur = s;
            while (state[cur] == 0) { state[cur] = 1; path[sz++] = cur; cur = t[cur]; }
            if (state[cur] == 1) {
                int start = sz - 1;
                while (path[start] != cur) start--;
                int L = sz - start;
                for (int i = start; i < sz; i++) {
                    int v = path[i];
                    cyc[v] = cycles; pos[v] = i - start; len[v] = L; root[v] = v;
                }
                cycles++;
            }
            for (int i = 0; i < sz; i++) state[path[i]] = 2;
        }
        int[] done = new int[n + 1];
        for (int s = 1; s <= n; s++) {
            int sz = 0, cur = s;
            while (cyc[cur] == -1 && done[cur] == 0) { path[sz++] = cur; cur = t[cur]; }
            for (int i = sz - 1; i >= 0; i--) {
                int v = path[i], nx = t[v];
                depth[v] = depth[nx] + 1; root[v] = root[nx]; done[v] = 1;
            }
        }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt();
            long ans = -1;
            if (cyc[root[a]] == cyc[root[b]]) {
                if (depth[b] > 0) {
                    int diff = depth[a] - depth[b];
                    if (diff >= 0) {
                        int x = a;
                        for (int j = 0; j < LOG; j++) if ((diff >> j & 1) == 1) x = up[j][x];
                        if (x == b) ans = diff;
                    }
                } else {
                    int r = root[a];
                    ans = depth[a] + (pos[b] - pos[r] + len[b]) % len[b];
                }
            }
            sb.append(ans).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'All the structure is computed once in O(n); each query is a few comparisons and at most 18 jumps.',
        gain: 'From walking up to n planets per query to O(log n).',
      },
    ],
    edgeCases: ['a = b: answer 0', 'b on a tree but in a different branch: -1', 'a on the cycle and b on a tree: -1, since you never leave the cycle', 'Different cycles: -1'],
    related: ['cses-1750', 'cses-1751', 'cses-1688', '/t/graphs'],
  },
  {
    id: 'cses-1751',
    gist: 'Every planet has one teleporter. Starting from each planet, count teleports until you land on a planet you have already visited.',
    example: 't = 2 4 3 1 4 → 3 3 1 3 4',
    intuition:
      'From a planet on a cycle of length L, you make exactly L teleports before you come back to a seen planet. From a planet on a tree, you make one teleport and then continue as the next planet would, so its answer is the next planet’s answer plus one. Walk each unvisited planet’s path once, find where it hits a cycle or a solved planet, and fill answers backwards.',
    pattern: { name: 'Functional graph: cycle length plus tree distance', signals: ['One outgoing edge per node', 'Walk until a repeat', 'Answers along a path depend on the next node'] },
    dryRun: {
      input: 't = [2, 4, 3, 1, 4]',
      steps: [
        { note: 'Walk from 1: 1 → 2 → 4 → 1 repeats. Cycle {1, 2, 4}, length 3.', state: 'ans 1, 2, 4 = 3' },
        { note: 'Walk from 3: 3 → 3 is a self-loop, cycle of length 1.', state: 'ans 3 = 1' },
        { note: 'Walk from 5: 5 → 4, and 4 is solved. ans 5 = ans 4 + 1.', state: 'ans 5 = 4' },
        { note: 'Print in order.', state: '3 3 1 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate from every planet',
        idea: 'For each planet, walk with a visited set until a repeat.',
        code: java`
for (int s = 1; s <= n; s++) {
    boolean[] seen = new boolean[n + 1];
    int cur = s, steps = 0;
    while (!seen[cur]) { seen[cur] = true; cur = t[cur]; steps++; }
    ans[s] = steps;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'A long chain makes every start walk almost the whole graph.',
      },
      {
        level: 'better',
        name: 'Memoised recursion',
        idea: 'ans[v] = ans[t[v]] + 1 for tree planets, with cycles found first.',
        code: java`
// Find cycles, set ans = cycle length on them,
// then ans[v] = 1 + ans[t[v]] with memo. Recursion depth can reach n.`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'Linear, but deep chains overflow the Java call stack.',
        gain: 'Each planet is solved once.',
      },
      {
        level: 'optimal',
        name: 'Iterative path walk with backward fill',
        idea: 'Walk a path, mark states, handle the cycle, then fill the rest in reverse.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] t = new int[n + 1];
        for (int i = 1; i <= n; i++) t[i] = nextInt();
        int[] state = new int[n + 1], ans = new int[n + 1], path = new int[n + 1], idx = new int[n + 1];
        for (int s = 1; s <= n; s++) {
            if (state[s] != 0) continue;
            int sz = 0, cur = s;
            while (state[cur] == 0) { state[cur] = 1; idx[cur] = sz; path[sz++] = cur; cur = t[cur]; }
            int end = sz;
            if (state[cur] == 1) {
                int start = idx[cur], L = sz - start;
                for (int i = start; i < sz; i++) { ans[path[i]] = L; state[path[i]] = 2; }
                end = start;
            }
            for (int i = end - 1; i >= 0; i--) {
                int v = path[i];
                ans[v] = ans[t[v]] + 1;
                state[v] = 2;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(ans[i]).append(i == n ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Every planet is walked over once and filled once.',
        gain: 'Same linear work as the memo, without recursion.',
      },
    ],
    edgeCases: ['Self-loop: answer 1', 'One big cycle: every answer is n', 'Long chain into a small cycle: the answers grow by 1 per step back'],
    related: ['cses-1750', 'cses-1160', '/t/graphs'],
  },
  {
    id: 'cses-1682',
    gist: 'With one-way flights between n cities, decide whether every city can reach every other. If not, print a pair a, b where b is unreachable from a.',
    example: 'the sample → NO, city 4 can’t reach city 1',
    intuition:
      'Everyone reaches everyone exactly when city 1 reaches every city and every city reaches city 1: any a can go to 1 and then on to b. The first check is a BFS from 1. The second is a BFS from 1 on the graph with every flight reversed. If the first BFS misses v, print 1 v. If the second misses v, then v can’t reach 1, so print v 1.',
    pattern: { name: 'Strong connectivity with two BFS runs', signals: ['“Can everyone reach everyone?”', 'Directed edges', 'Only a yes/no and one bad pair are needed'] },
    dryRun: {
      input: '1→2, 2→3, 3→1, 1→4, 3→4',
      steps: [
        { note: 'BFS from 1 on forward flights reaches 2, 4, 3.', state: 'all reached' },
        { note: 'BFS from 1 on reversed flights: 3 (via 3→1), then 2 (via 2→3).', state: '4 not reached' },
        { note: 'City 4 can’t reach city 1.', state: 'NO / 4 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every city',
        idea: 'Run a BFS from each city and look for one it misses.',
        code: java`
for (int a = 1; a <= n; a++) {
    boolean[] seen = bfs(a);
    for (int b = 1; b <= n; b++) if (!seen[b]) { print("NO\n" + a + " " + b); return; }
}
print("YES");`,
        tc: 'O(n · (n + m))',
        sc: 'O(n + m)',
        why: 'n BFS runs of size n + m is too slow for 10^5 cities.',
      },
      {
        level: 'optimal',
        name: 'Forward and reverse BFS from city 1',
        idea: 'All reach 1 and 1 reaches all ⇔ strongly connected.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}
${READER}

    static boolean[] bfs(int n, int src) {
        boolean[] seen = new boolean[n + 1];
        int[] queue = new int[n];
        int qh = 0, qt = 0;
        seen[src] = true;
        queue[qt++] = src;
        while (qh < qt) {
            int u = queue[qh++];
            for (int e = head[u]; e < head[u + 1]; e++)
                if (!seen[adj[e]]) { seen[adj[e]] = true; queue[qt++] = adj[e]; }
        }
        return seen;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] a = new int[m], b = new int[m];
        for (int i = 0; i < m; i++) { a[i] = nextInt(); b[i] = nextInt(); }
        build(n, a, b, null);
        boolean[] fwd = bfs(n, 1);
        for (int v = 1; v <= n; v++)
            if (!fwd[v]) { System.out.println("NO\n1 " + v); return; }
        build(n, b, a, null);
        boolean[] rev = bfs(n, 1);
        for (int v = 1; v <= n; v++)
            if (!rev[v]) { System.out.println("NO\n" + v + " 1"); return; }
        System.out.println("YES");
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Two BFS runs decide the whole question, because every route can pass through city 1.',
        gain: 'From n searches to two.',
      },
    ],
    edgeCases: ['n = 1: YES', 'No flights and n > 1: NO / 1 2', 'Any valid pair is accepted, so your pair can differ from the sample'],
    related: ['cses-1683', 'cses-1666', '/t/graphs'],
    viz: 'graph',
  },
];
