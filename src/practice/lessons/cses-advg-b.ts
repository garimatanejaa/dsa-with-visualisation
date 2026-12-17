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

export const ADVG_B: Lesson[] = [
  {
    id: 'cses-2179',
    gist: 'Give every edge of an undirected graph a direction so that every node has an even number of outgoing edges, or say it is impossible.',
    example: 'A 4-cycle 1–2–3–4–1 works: 1→2, 3→2, 3→4, 1→4 gives out-degrees 2, 0, 2, 0. Any valid orientation is accepted.',
    intuition:
      'Every edge adds exactly one to some out-degree, so inside a connected component the out-degrees add up to its number of edges. If that number is odd, some node must be odd: impossible. If it is even, it always works. Take any spanning tree. Point every non-tree edge however you like. Then fix nodes from the leaves upward: a node’s only undecided edge is the one to its parent, so point it up if the node’s count is odd right now, otherwise point it down. Each node ends even, and the root ends even because the total is even.',
    pattern: { name: 'Parity fixing along a spanning tree', signals: ['Every node needs an even (or chosen) parity', 'Each edge must go to exactly one endpoint', 'Fix leaves first, the root takes what is left'] },
    dryRun: {
      input: 'edges 1–2, 2–3, 3–4, 1–4',
      steps: [
        { note: 'BFS tree from 1: 1–4, 1–2, then 4–3. The non-tree edge 2–3 points 2→3.', state: 'out: node 2 has 1' },
        { note: 'Fix from the bottom. Node 3 is even: 4→3. Node 2 is odd: 2→1. Node 4 is now odd: 4→1.', state: 'out: 1:0, 2:2, 3:0, 4:2' },
        { note: 'Every count is even.', state: 'valid' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every orientation',
        idea: 'Check all 2^m choices.',
        code: java`
for (int mask = 0; mask < 1 << m; mask++) if (allEven(mask)) { print(mask); return; }`,
        tc: 'O(2^m·m)',
        sc: 'O(n)',
        why: 'Only for tiny graphs.',
      },
      {
        level: 'better',
        name: 'Repair odd nodes along paths',
        idea: 'Start from any orientation and flip edges along paths between pairs of odd nodes.',
        code: java`
// pair up odd nodes in each component; flipping a path changes only its two ends`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: 'Works but each repair walks a path.',
        gain: 'Shows why the parity of each component is all that matters.',
      },
      {
        level: 'optimal',
        name: 'Spanning tree, leaves upward',
        idea: 'One BFS for the tree, then process nodes in reverse BFS order.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] A = new int[m], B = new int[m];
        int[] head = new int[n + 1], nxt = new int[2 * m], to = new int[2 * m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            A[i] = nextInt(); B[i] = nextInt();
            to[2 * i] = B[i]; nxt[2 * i] = head[A[i]]; head[A[i]] = 2 * i;
            to[2 * i + 1] = A[i]; nxt[2 * i + 1] = head[B[i]]; head[B[i]] = 2 * i + 1;
        }
        int[] parEdge = new int[n + 1], order = new int[n], out = new int[n + 1];
        boolean[] seen = new boolean[n + 1], tree = new boolean[m];
        int cnt = 0;
        for (int s = 1; s <= n; s++) {
            if (seen[s]) continue;
            seen[s] = true; parEdge[s] = -1;
            int start = cnt, edges = 0;
            order[cnt++] = s;
            for (int qi = start; qi < cnt; qi++) {
                int u = order[qi];
                for (int e = head[u]; e != -1; e = nxt[e]) {
                    edges++;
                    int v = to[e];
                    if (!seen[v]) { seen[v] = true; parEdge[v] = e >> 1; tree[e >> 1] = true; order[cnt++] = v; }
                }
            }
            if ((edges / 2) % 2 == 1) { System.out.println("IMPOSSIBLE"); return; }   // odd edge count
        }
        int[] from = new int[m], dest = new int[m];
        for (int i = 0; i < m; i++) if (!tree[i]) { from[i] = A[i]; dest[i] = B[i]; out[A[i]]++; }
        for (int i = n - 1; i >= 0; i--) {                       // children before parents
            int u = order[i], e = parEdge[u];
            if (e < 0) continue;
            int p = A[e] == u ? B[e] : A[e];
            if (out[u] % 2 == 1) { from[e] = u; dest[e] = p; out[u]++; }
            else { from[e] = p; dest[e] = u; out[p]++; }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) sb.append(from[i]).append(' ').append(dest[i]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'One BFS and one backward pass.',
        gain: 'Linear and always succeeds when the parity allows.',
      },
    ],
    edgeCases: [
      'The check is per connected component, not for the whole graph.',
      'Isolated nodes have out-degree 0, which is even.',
      'A single edge alone in its component is impossible.',
    ],
    related: ['cses-1756', 'cses-2177', '/t/graphs'],
  },
  {
    id: 'cses-1707',
    gist: 'Find the length of the shortest cycle in an undirected graph, or −1 if it has none.',
    example: 'In the sample, 2–4–5 is a triangle, so the girth is 3.',
    intuition:
      'Run a BFS from a node s. When BFS finds an edge u–v where v is already discovered and v is not u’s BFS parent, there is a cycle through s of length at most dist[u] + dist[v] + 1. For the shortest cycle, a BFS started from any node on it finds exactly its length, and no BFS ever reports something shorter than a real cycle. So the minimum over all starting nodes is the girth. With n ≤ 2500 and m ≤ 5000, n BFS runs are only about 10^7 steps.',
    pattern: { name: 'BFS from every node for the shortest cycle', signals: ['Shortest cycle in an unweighted graph', 'n·m small enough (around 10^7)', 'Non-tree edge closes a cycle'] },
    dryRun: {
      input: 'edges 1–2, 1–3, 2–4, 2–5, 3–4, 4–5',
      steps: [
        { note: 'BFS from 1: 2 and 3 at 1; 4 and 5 at 2.', state: '' },
        { note: 'Edge 3–4 with 4 already found from 2: 1 + 2 + 1 = 4.', state: 'best 4' },
        { note: 'BFS from 2: 4 and 5 at 1; edge 4–5: 1 + 1 + 1 = 3.', state: 'best 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Remove each edge and find the shortest way around',
        idea: 'For every edge u–v, delete it and BFS from u to v; the cycle length is that distance + 1.',
        code: java`
for (int e = 0; e < m; e++) { int d = bfsWithout(e, A[e], B[e]); if (d >= 0) best = Math.min(best, d + 1); }`,
        tc: 'O(m·(n + m))',
        sc: 'O(n + m)',
        why: '5·10^7 with a bigger constant: fine but slower.',
      },
      {
        level: 'better',
        name: 'BFS from every node, no pruning',
        idea: 'As explained, but every search runs to the end.',
        code: java`
for (int s = 1; s <= n; s++) best = Math.min(best, bfsCycle(s));`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: 'About 1.9·10^7 steps.',
        gain: 'One BFS per node instead of per edge.',
      },
      {
        level: 'optimal',
        name: 'BFS from every node, stopping early',
        idea: 'Once 2·dist[u] + 1 ≥ best, nothing shorter can be found from this start.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] head = new int[n + 1], nxt = new int[2 * m], to = new int[2 * m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
        int[] dist = new int[n + 1], parEdge = new int[n + 1], queue = new int[n];
        int best = Integer.MAX_VALUE;
        for (int s = 1; s <= n; s++) {
            Arrays.fill(dist, -1);
            dist[s] = 0; parEdge[s] = -1;
            int qh = 0, qt = 0;
            queue[qt++] = s;
            search:
            while (qh < qt) {
                int u = queue[qh++];
                if (2 * dist[u] + 1 >= best) break;
                for (int e = head[u]; e != -1; e = nxt[e]) {
                    if ((e >> 1) == parEdge[u]) continue;
                    int v = to[e];
                    if (dist[v] == -1) { dist[v] = dist[u] + 1; parEdge[v] = e >> 1; queue[qt++] = v; }
                    else {
                        best = Math.min(best, dist[u] + dist[v] + 1);
                        if (2 * dist[u] + 1 >= best) break search;
                    }
                }
            }
        }
        System.out.println(best == Integer.MAX_VALUE ? -1 : best);
    }
}`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: 'Same worst case, much faster in practice once a short cycle is known.',
        gain: 'Early stopping.',
      },
    ],
    edgeCases: [
      'A forest has no cycle: print −1.',
      'Skip only the edge you came from, by its id.',
      'The smallest possible answer in a simple graph is 3.',
    ],
    related: ['cses-1669', 'cses-1667', '/t/graphs'],
  },
  {
    id: 'cses-3357',
    gist: 'In a connected simple graph, answer many questions: is there a walk from a to b using exactly x edges (edges may repeat)?',
    example: 'From 2 back to 2 in 1 step is impossible, but in 2 steps (2→1→2) it is possible.',
    intuition:
      'A walk can always be stretched by 2 by stepping to a neighbour and back. So for each parity, only the shortest walk of that parity matters: a walk of length x exists exactly when the shortest walk from a to b with the same parity as x has length ≤ x. Shortest walks by parity come from a BFS over states (node, parity), where every edge flips the parity. One BFS per distinct start node answers all queries from it.',
    pattern: { name: 'BFS on (node, parity) states', signals: ['Walk of exactly x steps, edges may repeat', 'x up to 10^9', 'Answer depends only on x’s parity and a threshold'] },
    dryRun: {
      input: 'edges 1–2, 2–3, 1–3, 2–4, 3–4; query 2 2 1',
      steps: [
        { note: 'States from (2, even): neighbours give (1, odd), (3, odd), (4, odd).', state: '' },
        { note: 'The triangle 1–2–3 gives odd walks, so shortest odd 2→2 is 3.', state: 'odd[2] = 3' },
        { note: 'x = 1 is odd but 1 < 3.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Step through all x moves',
        idea: 'Keep the set of nodes reachable in exactly t steps, for t = 1..x.',
        code: java`
for (int t = 0; t < x; t++) cur = neighboursOf(cur);   // per query`,
        tc: 'O(q·x·m)',
        sc: 'O(n)',
        why: 'x can be 10^9.',
      },
      {
        level: 'better',
        name: 'Matrix powers of the adjacency matrix',
        idea: 'Boolean matrix exponentiation answers “exactly x steps”.',
        code: java`
// reach = A^x with boolean products, per distinct x`,
        tc: 'O(n³ log x) per distinct x',
        sc: 'O(n²)',
        why: 'Far too slow for n = 2500.',
        gain: 'Handles huge x.',
      },
      {
        level: 'optimal',
        name: 'Parity BFS from each queried start',
        idea: 'Group queries by start; one BFS over 2n states each.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), q = nextInt();
        int[] head = new int[n + 1], nxt = new int[2 * m], to = new int[2 * m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
        int[] qa = new int[q], qb = new int[q], qx = new int[q], qHead = new int[n + 1], qNext = new int[q];
        Arrays.fill(qHead, -1);
        for (int i = 0; i < q; i++) {
            qa[i] = nextInt(); qb[i] = nextInt(); qx[i] = nextInt();
            qNext[i] = qHead[qa[i]]; qHead[qa[i]] = i;
        }
        boolean[] ans = new boolean[q];
        int[] dist = new int[2 * (n + 1)], queue = new int[2 * (n + 1)];   // state = 2·node + parity
        for (int s = 1; s <= n; s++) {
            if (qHead[s] == -1) continue;
            Arrays.fill(dist, -1);
            int qh = 0, qt = 0;
            dist[2 * s] = 0;
            queue[qt++] = 2 * s;
            while (qh < qt) {
                int st = queue[qh++], u = st >> 1, p = st & 1;
                for (int e = head[u]; e != -1; e = nxt[e]) {
                    int ns = 2 * to[e] + (p ^ 1);
                    if (dist[ns] == -1) { dist[ns] = dist[st] + 1; queue[qt++] = ns; }
                }
            }
            for (int i = qHead[s]; i != -1; i = qNext[i]) {
                int d = dist[2 * qb[i] + (qx[i] & 1)];
                ans[i] = d != -1 && d <= qx[i];
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) sb.append(ans[i] ? "YES\n" : "NO\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n·(n + m) + q)',
        sc: 'O(n + m + q)',
        why: 'At most n searches over 2n states and 4m transitions each: about 6·10^7.',
        gain: 'Each query becomes one lookup.',
      },
    ],
    edgeCases: [
      'x = 0: YES only when a = b.',
      'A bipartite graph has no odd closed walk: the wrong parity is unreachable.',
      'x is up to 10^9, so compare with the distance, never simulate.',
    ],
    related: ['cses-1667', 'cses-1668', '/t/graphs'],
  },
  {
    id: 'cses-3111',
    gist: 'In a tree, the speed between two computers is the slowest link on their path. Find the sum of speeds over all pairs of computers.',
    example: 'Links 1–2 (5), 2–3 (1), 2–4 (2): the six pair speeds are 5, 1, 2, 1, 2, 1, summing to 12.',
    intuition:
      'Flip the question: for each link, count the pairs for which it is the slowest link. Add links from fastest to slowest with union-find. When a link of speed x joins two groups of sizes A and B, every pair across them gets connected right now, through links that are all at least x, and this link is the slowest on their path. So it contributes x·A·B. Summing over links answers every pair exactly once.',
    pattern: { name: 'Kruskal-style contribution counting', signals: ['Sum over all pairs of the min (or max) edge on the tree path', 'Sort edges, merge components', 'Each edge contributes value × size × size'] },
    dryRun: {
      input: 'links 1–2 (5), 2–4 (2), 2–3 (1)',
      steps: [
        { note: 'Speed 5 joins {1} and {2}: 5·1·1 = 5.', state: '5' },
        { note: 'Speed 2 joins {1, 2} and {4}: 2·2·1 = 4.', state: '9' },
        { note: 'Speed 1 joins {1, 2, 4} and {3}: 1·3·1 = 3.', state: '12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk every path',
        idea: 'From each node, DFS and track the minimum edge so far.',
        code: java`
for (int s = 1; s <= n; s++) dfsMin(s, 0, Integer.MAX_VALUE);   // adds min to the answer for each t > s`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '4·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Remove the slowest edge recursively',
        idea: 'The slowest edge splits the tree; it is the minimum for every pair across. Recurse on both sides.',
        code: java`
// answer(tree) = minEdge · |L|·|R| + answer(L) + answer(R)`,
        tc: 'O(n²) on a path',
        sc: 'O(n)',
        why: 'Finding and splitting repeatedly is slow without the right data structure.',
        gain: 'Shows the contribution idea.',
      },
      {
        level: 'optimal',
        name: 'Sort links by speed, union-find from fastest',
        idea: 'The reverse of splitting: merge from the fastest link down.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int[] par, size;

    static int find(int x) {
        while (par[x] != x) { par[x] = par[par[x]]; x = par[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] key = new long[n - 1];
        int[] A = new int[n - 1], B = new int[n - 1];
        for (int i = 0; i < n - 1; i++) {
            A[i] = nextInt(); B[i] = nextInt();
            key[i] = (long) nextInt() << 20 | i;               // sort by speed, keep the index
        }
        Arrays.sort(key);
        par = new int[n + 1]; size = new int[n + 1];
        for (int i = 1; i <= n; i++) { par[i] = i; size[i] = 1; }
        long total = 0;
        for (int j = n - 2; j >= 0; j--) {                     // fastest first
            int i = (int) (key[j] & ((1 << 20) - 1));
            long x = key[j] >> 20;
            int a = find(A[i]), b = find(B[i]);
            total += x * size[a] * size[b];
            if (size[a] < size[b]) { int t = a; a = b; b = t; }
            par[b] = a; size[a] += size[b];
        }
        System.out.println(total);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates; each union-find step is nearly constant.',
        gain: 'Every pair is counted at the exact moment its slowest link is added.',
      },
    ],
    edgeCases: [
      'n = 1: no pairs, print 0.',
      'The total can reach about 2·10^16: use long, and multiply in long.',
      'Equal speeds can be merged in any order; the total is the same.',
    ],
    related: ['cses-1675', 'cses-3407', '/t/graphs'],
  },
  {
    id: 'cses-3407',
    gist: 'For every edge of a connected weighted graph, decide whether it belongs to at least one minimum spanning tree.',
    example: 'In the sample, the weight-4 edge 1–2 is never needed: 1–3–4–2 connects the same nodes with lighter edges.',
    intuition:
      'Think of Kruskal’s algorithm, but handle all edges of one weight together. Before adding any edge of weight w, the components are exactly what lighter edges can connect. An edge of weight w can be in some MST precisely when its two ends are still in different components at that moment; otherwise lighter edges already connect them and it would be the strict heaviest on a cycle. So: check the whole group first, then merge the whole group.',
    pattern: { name: 'Kruskal by weight groups', signals: ['Can this edge be in some MST', 'Ties in weights matter', 'Check before merging edges of the same weight'] },
    dryRun: {
      input: 'edges 1–2 (4), 1–3 (2), 2–4 (2), 3–4 (1), 3–5 (3), 4–5 (3)',
      steps: [
        { note: 'Weight 1: 3–4 joins different parts: YES. Merge.', state: '{3, 4}' },
        { note: 'Weight 2: 1–3 and 2–4 both join different parts: YES. Merge.', state: '{1, 2, 3, 4}' },
        { note: 'Weight 3: 3–5 and 4–5 are both checked before merging: both YES.', state: '' },
        { note: 'Weight 4: 1–2 is inside one part: NO.', state: 'NO YES YES YES YES YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Force the edge in and compare costs',
        idea: 'For each edge, run Kruskal starting with that edge and compare with the MST cost.',
        code: java`
for (int e = 0; e < m; e++) ans[e] = kruskalWith(e) == mstCost;`,
        tc: 'O(m² α)',
        sc: 'O(n + m)',
        why: '4·10^10 operations.',
      },
      {
        level: 'better',
        name: 'Path maximum on one MST',
        idea: 'Build one MST; a non-tree edge works iff its weight equals the maximum on the tree path between its ends.',
        code: java`
ans[e] = inTree[e] || w[e] == pathMax(A[e], B[e]);   // binary lifting`,
        tc: 'O(m log n)',
        sc: 'O(n log n)',
        why: 'Correct, but binary lifting is much more code.',
        gain: 'Fast.',
      },
      {
        level: 'optimal',
        name: 'Check a whole weight group, then merge it',
        idea: 'Two passes over each group of equal weight.',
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
        int[] A = new int[m], B = new int[m];
        long[] key = new long[m];
        for (int i = 0; i < m; i++) {
            A[i] = nextInt(); B[i] = nextInt();
            key[i] = (long) nextInt() << 20 | i;
        }
        Arrays.sort(key);
        par = new int[n + 1];
        for (int i = 1; i <= n; i++) par[i] = i;
        boolean[] ok = new boolean[m];
        for (int s = 0; s < m; ) {
            int t = s;
            while (t < m && (key[t] >> 20) == (key[s] >> 20)) t++;
            for (int j = s; j < t; j++) {                       // check against lighter edges only
                int i = (int) (key[j] & ((1 << 20) - 1));
                ok[i] = find(A[i]) != find(B[i]);
            }
            for (int j = s; j < t; j++) {                       // then merge the group
                int i = (int) (key[j] & ((1 << 20) - 1));
                par[find(A[i])] = find(B[i]);
            }
            s = t;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) sb.append(ok[i] ? "YES\n" : "NO\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(m log m)',
        sc: 'O(n + m)',
        why: 'Sorting dominates.',
        gain: 'No tree queries at all.',
      },
    ],
    edgeCases: [
      'Two equal-weight edges closing the same cycle are both YES (either can be chosen).',
      'Checking and merging in the same loop would wrongly say NO to the second of two equal edges.',
      'Weights reach 10^9: they fit beside a 20-bit index in one long.',
    ],
    related: ['cses-3408', 'cses-1675', '/t/graphs'],
  },
  {
    id: 'cses-3408',
    gist: 'For several sets of edges in a weighted graph, decide whether one minimum spanning tree can contain all edges of the set together.',
    example: 'Edges 2, 3 and 4 can be in one MST, but edge 1 alone already cannot.',
    intuition:
      'From MST Edge Check: an edge of weight w is allowed when its ends are in different components of the “lighter edges only” graph. A set is fine when, for each weight w, its edges of weight w are each allowed and also do not form a cycle among themselves when the components are shrunk to single points. Edges of different weights never interfere. So record, for every edge, the two component ids just before its weight group is merged. Then for a query, group its edges by weight and union those component ids in a small union-find that is rolled back after each group.',
    pattern: { name: 'MST queries with component snapshots + rollback DSU', signals: ['Can a set of edges be in one MST', 'Edges of equal weight interact', 'Total query size up to m'] },
    dryRun: {
      input: 'set {2, 3, 4}: 1–3 (2), 2–4 (2), 3–4 (1)',
      steps: [
        { note: 'Snapshot before weight 1: 3 and 4 separate. Before weight 2: components {3, 4}, {1}, {2}.', state: '' },
        { note: 'Weight 1 group: 3–4 joins different ids. OK.', state: '' },
        { note: 'Weight 2 group: 1–{3,4} then 2–{3,4}: no cycle among the shrunk ids.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Force the set into Kruskal',
        idea: 'Add the set first (no cycle allowed), then finish Kruskal and compare with the MST cost.',
        code: java`
for (int[] set : queries) ans = acyclic(set) && kruskalAfter(set) == mstCost;`,
        tc: 'O(q·m α)',
        sc: 'O(n + m)',
        why: '4·10^10 for the largest input.',
      },
      {
        level: 'better',
        name: 'Snapshots, fresh union-find per query',
        idea: 'Same idea, but reset an n-sized union-find for each weight group.',
        code: java`
Arrays.fill(par, ...);   // per group: O(n) reset`,
        tc: 'O(q·n)',
        sc: 'O(n + m)',
        why: 'Resetting costs n each time.',
        gain: 'Correct grouping by weight.',
      },
      {
        level: 'optimal',
        name: 'Snapshots + rollback union-find',
        idea: 'Undo only the unions a group made, so each query costs its own size times log n.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int[] par, size, stack;
    static int top = 0;

    static int find(int x) { while (par[x] != x) x = par[x]; return x; }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), q = nextInt();
        int[] A = new int[m + 1], B = new int[m + 1];
        long[] w = new long[m + 1], key = new long[m];
        for (int i = 1; i <= m; i++) {
            A[i] = nextInt(); B[i] = nextInt(); w[i] = nextInt();
            key[i - 1] = w[i] << 20 | i;
        }
        Arrays.sort(key);
        par = new int[n + 1]; size = new int[n + 1]; stack = new int[n + 1];
        for (int i = 1; i <= n; i++) { par[i] = i; size[i] = 1; }
        int[] ca = new int[m + 1], cb = new int[m + 1];
        for (int s = 0; s < m; ) {
            int t = s;
            while (t < m && (key[t] >> 20) == (key[s] >> 20)) t++;
            for (int j = s; j < t; j++) {                       // snapshot before this weight
                int i = (int) (key[j] & ((1 << 20) - 1));
                ca[i] = find(A[i]); cb[i] = find(B[i]);
            }
            for (int j = s; j < t; j++) {
                int i = (int) (key[j] & ((1 << 20) - 1));
                int a = find(A[i]), b = find(B[i]);
                if (a == b) continue;
                if (size[a] < size[b]) { int x = a; a = b; b = x; }
                par[b] = a; size[a] += size[b];
            }
            s = t;
        }
        for (int i = 1; i <= n; i++) { par[i] = i; size[i] = 1; }   // reuse as the rollback DSU
        StringBuilder sb = new StringBuilder();
        for (int qi = 0; qi < q; qi++) {
            int k = nextInt();
            long[] set = new long[k];
            for (int j = 0; j < k; j++) { int e = nextInt(); set[j] = w[e] << 20 | e; }
            Arrays.sort(set);
            boolean ok = true;
            for (int s = 0; s < k && ok; ) {
                int t = s;
                while (t < k && (set[t] >> 20) == (set[s] >> 20)) t++;
                for (int j = s; j < t && ok; j++) {
                    int e = (int) (set[j] & ((1 << 20) - 1));
                    int a = find(ca[e]), b = find(cb[e]);
                    if (a == b) { ok = false; break; }           // cycle with lighter or equal edges
                    if (size[a] < size[b]) { int x = a; a = b; b = x; }
                    par[b] = a; size[a] += size[b]; stack[top++] = b;
                }
                while (top > 0) { int b = stack[--top]; size[par[b]] -= size[b]; par[b] = b; }   // roll back
                s = t;
            }
            sb.append(ok ? "YES\n" : "NO\n");
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log m)',
        sc: 'O(n + m)',
        why: 'Total query size is at most m; each union-find step is O(log n) without compression.',
        gain: 'No per-query resets.',
      },
    ],
    edgeCases: [
      'A set with one edge reduces to MST Edge Check.',
      'Two equal-weight edges that close a cycle together: each alone is YES, both together NO.',
      'Rollback needs union by size and no path compression.',
    ],
    related: ['cses-3407', 'cses-2133', '/t/graphs'],
  },
];
