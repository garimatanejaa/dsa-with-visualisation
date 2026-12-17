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

// adjacency of a tree, BFS order from a root, parent and depth
const TREE = java`
    static int n;
    static int[] head, nxt, to, order, parent, depth;

    static void readTree() throws IOException {
        head = new int[n + 1]; nxt = new int[2 * (n - 1)]; to = new int[2 * (n - 1)];
        Arrays.fill(head, -1);
        for (int i = 0; i < n - 1; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
    }

    static void bfs(int root) {
        order = new int[n]; parent = new int[n + 1]; depth = new int[n + 1];
        boolean[] seen = new boolean[n + 1];
        int cnt = 0;
        order[cnt++] = root; seen[root] = true; parent[root] = root;
        for (int i = 0; i < cnt; i++) {
            int u = order[i];
            for (int e = head[u]; e != -1; e = nxt[e]) {
                int v = to[e];
                if (!seen[v]) { seen[v] = true; parent[v] = u; depth[v] = depth[u] + 1; order[cnt++] = v; }
            }
        }
    }`;

export const ADVG_C: Lesson[] = [
  {
    id: 'cses-3409',
    gist: 'For every edge of a connected weighted graph, find the cost of the cheapest spanning tree that must include that edge.',
    example: 'In the sample the MST costs 8; forcing the weight-4 edge 1–2 in costs 10, because it replaces the heaviest edge (2) on the tree path between 1 and 2.',
    intuition:
      'Build one MST with cost C. A tree edge already belongs, so its answer is C. Forcing in a non-tree edge (a, b, w) creates exactly one cycle: the edge plus the tree path from a to b. To get back to a tree, drop the heaviest edge on that path. So the answer is C + w − (max edge on the tree path from a to b). Binary lifting stores, for each node and each power of two, the ancestor that far up and the heaviest edge on the way, which answers each path maximum in O(log n).',
    pattern: { name: 'MST + path maximum with binary lifting', signals: ['Force an edge into the MST', 'Replace the heaviest edge on the tree path', 'Many edges, n up to 10^5'] },
    dryRun: {
      input: 'edges 1–2 (4), 1–3 (2), 2–4 (2), 3–4 (1), 3–5 (4), 4–5 (3)',
      steps: [
        { note: 'Kruskal picks 3–4 (1), 1–3 (2), 2–4 (2), 4–5 (3).', state: 'C = 8' },
        { note: 'Edge 1–2 (4): tree path 1–3–4–2 has max 2.', state: '8 + 4 − 2 = 10' },
        { note: 'Edge 3–5 (4): tree path 3–4–5 has max 3.', state: '8 + 4 − 3 = 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Kruskal with the edge forced, for every edge',
        idea: 'Start the union-find with that edge, then run Kruskal.',
        code: java`
for (int e = 0; e < m; e++) ans[e] = kruskalWith(e);`,
        tc: 'O(m²α)',
        sc: 'O(n + m)',
        why: '4·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Walk the tree path for each edge',
        idea: 'Find the path maximum by climbing parent pointers.',
        code: java`
while (a != b) { if (depth[a] < depth[b]) { int t = a; a = b; b = t; } best = Math.max(best, upW[a]); a = parent[a]; }`,
        tc: 'O(m·n) on a long path',
        sc: 'O(n)',
        why: 'A chain-shaped MST makes every walk long.',
        gain: 'One MST instead of m.',
      },
      {
        level: 'optimal',
        name: 'Binary lifting with path maxima',
        idea: 'Jump by powers of two, keeping the heaviest edge seen.',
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
        long[] W = new long[m], key = new long[m];
        for (int i = 0; i < m; i++) {
            A[i] = nextInt(); B[i] = nextInt(); W[i] = nextInt();
            key[i] = W[i] << 20 | i;
        }
        Arrays.sort(key);
        par = new int[n + 1];
        for (int i = 1; i <= n; i++) par[i] = i;
        boolean[] inTree = new boolean[m];
        int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n];
        long[] wt = new long[2 * n];
        Arrays.fill(head, -1);
        long C = 0;
        int E = 0;
        for (long k : key) {
            int i = (int) (k & ((1 << 20) - 1));
            int a = find(A[i]), b = find(B[i]);
            if (a == b) continue;
            par[a] = b; inTree[i] = true; C += W[i];
            to[E] = B[i]; wt[E] = W[i]; nxt[E] = head[A[i]]; head[A[i]] = E++;
            to[E] = A[i]; wt[E] = W[i]; nxt[E] = head[B[i]]; head[B[i]] = E++;
        }
        int LOG = 1;
        while ((1 << LOG) < n) LOG++;
        int[][] up = new int[LOG + 1][n + 1];
        long[][] mx = new long[LOG + 1][n + 1];
        int[] depth = new int[n + 1], order = new int[n];
        boolean[] seen = new boolean[n + 1];
        int cnt = 0;
        order[cnt++] = 1; seen[1] = true; up[0][1] = 1;
        for (int i = 0; i < cnt; i++) {
            int u = order[i];
            for (int e = head[u]; e != -1; e = nxt[e]) {
                int v = to[e];
                if (!seen[v]) { seen[v] = true; up[0][v] = u; mx[0][v] = wt[e]; depth[v] = depth[u] + 1; order[cnt++] = v; }
            }
        }
        for (int j = 1; j <= LOG; j++)
            for (int v = 1; v <= n; v++) {
                up[j][v] = up[j - 1][up[j - 1][v]];
                mx[j][v] = Math.max(mx[j - 1][v], mx[j - 1][up[j - 1][v]]);
            }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) {
            if (inTree[i]) { sb.append(C).append('\n'); continue; }
            int a = A[i], b = B[i];
            long best = 0;
            if (depth[a] < depth[b]) { int t = a; a = b; b = t; }
            for (int j = LOG; j >= 0; j--)
                if (depth[a] - (1 << j) >= depth[b]) { best = Math.max(best, mx[j][a]); a = up[j][a]; }
            if (a != b) {
                for (int j = LOG; j >= 0; j--)
                    if (up[j][a] != up[j][b]) {
                        best = Math.max(best, Math.max(mx[j][a], mx[j][b]));
                        a = up[j][a]; b = up[j][b];
                    }
                best = Math.max(best, Math.max(mx[0][a], mx[0][b]));
            }
            sb.append(C + W[i] - best).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(m log m + (n + m) log n)',
        sc: 'O(n log n + m)',
        why: 'Sorting plus one O(log n) query per edge.',
        gain: 'Every answer from a single MST.',
      },
    ],
    edgeCases: [
      'A non-tree edge with the same weight as its path maximum gives C again.',
      'Costs reach about 10^14: use long.',
      'Weights up to 10^9 fit beside a 20-bit index inside one long sort key.',
    ],
    related: ['cses-3407', 'cses-1675', '/t/graphs'],
  },
  {
    id: 'cses-1677',
    gist: 'Connections in a network break one at a time and are never repaired. After each breakdown, print the number of connected components.',
    example: 'Removing 3–4, then 2–3, then 4–5 from the sample network gives 2, 2 and 3 components.',
    intuition:
      'Union-find cannot delete edges, but it adds them easily. So run time backwards. Start from the final network (all listed breakdowns already happened) and count its components. Then put the broken connections back in reverse order; each time one joins two different components, the count goes down by one. Reading those counts in reverse gives the answer after each breakdown.',
    pattern: { name: 'Reverse the deletions into insertions (offline DSU)', signals: ['Only deletions, never re-insertions', 'All events known in advance', 'Connectivity counts after each step'] },
    dryRun: {
      input: 'edges 1–2, 1–3, 2–3, 3–4, 4–5; remove 3–4, 2–3, 4–5',
      steps: [
        { note: 'Final network: 1–2, 1–3 only. Components {1,2,3}, {4}, {5}.', state: 'after 3rd: 3' },
        { note: 'Add back 4–5: joins two parts.', state: 'after 2nd: 2' },
        { note: 'Add back 2–3: already together.', state: 'after 1st: 2' },
        { note: 'Print in forward order.', state: '2 2 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recount after each removal',
        idea: 'Rebuild a union-find from scratch every time.',
        code: java`
for (int t = 0; t < k; t++) { remove(event[t]); ans[t] = countComponents(); }`,
        tc: 'O(k·(n + m))',
        sc: 'O(n + m)',
        why: '6·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Fully dynamic connectivity',
        idea: 'Segment tree over time with rollback, as in Dynamic Connectivity.',
        code: java`
// works, but deletions-only does not need it`,
        tc: 'O((m + k) log k log n)',
        sc: 'O((m + k) log k)',
        why: 'Overkill for this special case.',
        gain: 'Handles any mix of additions and deletions.',
      },
      {
        level: 'optimal',
        name: 'Reverse order with a plain union-find',
        idea: 'Insert the surviving edges, then add removed edges from last to first.',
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
        int n = nextInt(), m = nextInt(), k = nextInt();
        int[] A = new int[m], B = new int[m];
        HashMap<Long, Integer> left = new HashMap<>();
        for (int i = 0; i < m; i++) {
            A[i] = nextInt(); B[i] = nextInt();
            left.merge((long) Math.min(A[i], B[i]) * (n + 1) + Math.max(A[i], B[i]), 1, Integer::sum);
        }
        int[] RA = new int[k], RB = new int[k];
        for (int t = 0; t < k; t++) {
            RA[t] = nextInt(); RB[t] = nextInt();
            left.merge((long) Math.min(RA[t], RB[t]) * (n + 1) + Math.max(RA[t], RB[t]), -1, Integer::sum);
        }
        par = new int[n + 1];
        for (int i = 1; i <= n; i++) par[i] = i;
        int comps = n;
        for (Map.Entry<Long, Integer> en : left.entrySet()) {
            if (en.getValue() <= 0) continue;                    // every copy of this edge was removed
            int a = (int) (en.getKey() / (n + 1)), b = (int) (en.getKey() % (n + 1));
            int x = find(a), y = find(b);
            if (x != y) { par[x] = y; comps--; }
        }
        int[] ans = new int[k];
        for (int t = k - 1; t >= 0; t--) {
            ans[t] = comps;                                      // state after breakdown t
            int x = find(RA[t]), y = find(RB[t]);
            if (x != y) { par[x] = y; comps--; }
        }
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < k; t++) sb.append(ans[t]).append(t + 1 < k ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) α(n))',
        sc: 'O(n + m)',
        why: 'Each edge is unioned once.',
        gain: 'Deletions become cheap insertions.',
      },
    ],
    edgeCases: [
      'Edges can be given as b a when removed: compare them as (min, max).',
      'If the same pair is listed twice, removing one copy keeps them connected: count copies.',
      'The answer after the last breakdown is the starting point of the reverse pass.',
    ],
    related: ['cses-2133', 'cses-1676', '/t/graphs'],
  },
  {
    id: 'cses-3114',
    gist: 'Some tree nodes hold coins. For each query (a, b), find the shortest walk from a to b that visits at least one coin node.',
    example: 'From 3 to 2 with no coin on that edge, you detour one step to a coin and back: 1 + 2 = 3.',
    intuition:
      'If the path from a to b already passes a coin, the answer is just dist(a, b). Otherwise you leave the path at some node v, walk to the nearest coin, and come back: that adds 2·(distance from v to its nearest coin). So the answer is dist(a, b) + 2·min over v on the path of near[v], where near comes from one multi-source BFS from all coins. The minimum over a tree path is answered with binary lifting that stores minima alongside ancestors.',
    pattern: { name: 'Multi-source BFS + path minimum with binary lifting', signals: ['Visit at least one special node between a and b', 'Tree, many queries', 'Detour cost is twice the distance off the path'] },
    dryRun: {
      input: 'coins at 1 and 4; edges 2–4, 2–3, 1–3, 3–5',
      steps: [
        { note: 'near: 1→0, 4→0, 2→1, 3→1, 5→2.', state: '' },
        { note: 'Query 1 5: path 1–3–5 contains coin 1.', state: '2 + 0 = 2' },
        { note: 'Query 5 5: path is just 5, near = 2.', state: '0 + 4 = 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every coin',
        idea: 'Answer = min over coins c of dist(a, c) + dist(c, b).',
        code: java`
for (int c : coins) best = Math.min(best, dist(a, c) + dist(c, b));   // LCA distances`,
        tc: 'O(q·k·log n)',
        sc: 'O(n log n)',
        why: '4·10^10 for many coins and queries.',
      },
      {
        level: 'better',
        name: 'Walk the path for each query',
        idea: 'Climb from a and b to their LCA taking the minimum of near.',
        code: java`
while (a != b) { if (depth[a] < depth[b]) swap; best = Math.min(best, near[a]); a = parent[a]; }`,
        tc: 'O(q·n) on a long path',
        sc: 'O(n)',
        why: 'A chain makes every walk long.',
        gain: 'Uses the near[] idea.',
      },
      {
        level: 'optimal',
        name: 'Binary lifting with path minima',
        idea: 'mn[j][v] is the minimum of near over the 2^j nodes from v upward.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        int[] coin = new int[n + 1];
        for (int i = 1; i <= n; i++) coin[i] = nextInt();
        readTree();
        int[] near = new int[n + 1], queue = new int[n];
        Arrays.fill(near, -1);
        int qh = 0, qt = 0;
        for (int v = 1; v <= n; v++) if (coin[v] == 1) { near[v] = 0; queue[qt++] = v; }
        while (qh < qt) {
            int u = queue[qh++];
            for (int e = head[u]; e != -1; e = nxt[e]) if (near[to[e]] == -1) { near[to[e]] = near[u] + 1; queue[qt++] = to[e]; }
        }
        bfs(1);
        int LOG = 1;
        while ((1 << LOG) < n) LOG++;
        int[][] up = new int[LOG + 1][], mn = new int[LOG + 1][];
        up[0] = parent; mn[0] = near;
        for (int j = 1; j <= LOG; j++) {
            up[j] = new int[n + 1]; mn[j] = new int[n + 1];
            for (int v = 1; v <= n; v++) {
                up[j][v] = up[j - 1][up[j - 1][v]];
                mn[j][v] = Math.min(mn[j - 1][v], mn[j - 1][up[j - 1][v]]);
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int a = nextInt(), b = nextInt();
            int dist = depth[a] + depth[b];
            int best = Integer.MAX_VALUE;
            if (depth[a] < depth[b]) { int t = a; a = b; b = t; }
            for (int j = LOG; j >= 0; j--)
                if (depth[a] - (1 << j) >= depth[b]) { best = Math.min(best, mn[j][a]); a = up[j][a]; }
            if (a != b) {
                for (int j = LOG; j >= 0; j--)
                    if (up[j][a] != up[j][b]) {
                        best = Math.min(best, Math.min(mn[j][a], mn[j][b]));
                        a = up[j][a]; b = up[j][b];
                    }
                best = Math.min(best, Math.min(near[a], near[b]));
                a = parent[a];                                   // the LCA
            }
            best = Math.min(best, near[a]);
            dist -= 2 * depth[a];
            sb.append(dist + 2L * best).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'Each query is two O(log n) climbs.',
        gain: 'From a walk per query to a logarithmic jump.',
      },
    ],
    edgeCases: [
      'a = b: answer is 2·near[a].',
      'Remember to include the LCA itself in the minimum.',
      'Every node can reach a coin because the tree is connected and at least one coin exists.',
    ],
    related: ['cses-3149', 'cses-1135', '/t/trees'],
  },
  {
    id: 'cses-3149',
    gist: 'Some tree nodes hold coins. For each query (a, b), find the shortest walk from a to b that visits every coin node.',
    example: 'With coins at 1 and 4, going from 5 back to 5 must cover 5–3–1 and 3–2–4: 8 steps.',
    intuition:
      'A walk that must visit a set of nodes in a tree uses every edge of the smallest subtree connecting them (the Steiner tree). Starting at a and ending at b, each such edge is walked twice except those on the a–b path, which are walked once. So the answer is 2·(edges of the Steiner tree of coins ∪ {a, b}) − dist(a, b). Root the tree at a coin; then the coin Steiner tree S is closed upward. Its size is fixed. Adding a and b adds the nodes on their root paths that are outside S: up[a] + up[b] − up[lca(a, b)], since the shared part above the LCA is counted twice.',
    pattern: { name: 'Steiner tree size + LCA', signals: ['Visit all marked nodes in a tree, start a, end b', 'Each extra edge walked twice, the a–b path once', 'Root at a marked node'] },
    dryRun: {
      input: 'coins 1, 4; edges 2–4, 2–3, 1–3, 3–5; root at 1',
      steps: [
        { note: 'Coin subtree S = {1, 3, 2, 4}: 3 edges. up[5] = 1, all others 0.', state: '' },
        { note: 'Query 1 5: edges 3 + 0 + 1 − 0 = 4, dist 2.', state: '2·4 − 2 = 6' },
        { note: 'Query 5 5: edges 3 + 1 + 1 − 1 = 4, dist 0.', state: '8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build the Steiner tree per query',
        idea: 'Mark coins and a, b; count edges whose subtree holds a mark but not all marks.',
        code: java`
for (each query) { count edges e where 0 < marksBelow(e) < totalMarks; ans = 2 * count - dist(a, b); }`,
        tc: 'O(q·n)',
        sc: 'O(n)',
        why: '4·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Fixed coin tree, attach a and b by walking',
        idea: 'Walk up from a and b until reaching the coin tree.',
        code: java`
while (!inS[a]) { extra++; a = parent[a]; }   // same for b, but beware of shared parts`,
        tc: 'O(q·n) worst case',
        sc: 'O(n)',
        why: 'Long branches outside S make every walk long, and overlaps are easy to double-count.',
        gain: 'The coin tree is computed once.',
      },
      {
        level: 'optimal',
        name: 'Root at a coin, precompute up[], answer with LCA',
        idea: 'Edges = |S| − 1 + up[a] + up[b] − up[lca].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        int[] coin = new int[n + 1];
        int root = 1;
        for (int i = 1; i <= n; i++) coin[i] = nextInt();
        for (int i = n; i >= 1; i--) if (coin[i] == 1) root = i;
        readTree();
        bfs(root);
        int[] below = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            int v = order[i];
            below[v] += coin[v];
            if (v != root) below[parent[v]] += below[v];
        }
        int[] up = new int[n + 1];
        int sizeS = 0;
        for (int i = 0; i < n; i++) {
            int v = order[i];
            if (below[v] > 0) sizeS++;                           // v lies on a path from the root to a coin
            else up[v] = up[parent[v]] + 1;
        }
        int LOG = 1;
        while ((1 << LOG) < n) LOG++;
        int[][] anc = new int[LOG + 1][];
        anc[0] = parent;
        for (int j = 1; j <= LOG; j++) {
            anc[j] = new int[n + 1];
            for (int v = 1; v <= n; v++) anc[j][v] = anc[j - 1][anc[j - 1][v]];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int a = nextInt(), b = nextInt();
            int x = a, y = b;
            if (depth[x] < depth[y]) { int t = x; x = y; y = t; }
            for (int j = LOG; j >= 0; j--) if (depth[x] - (1 << j) >= depth[y]) x = anc[j][x];
            if (x != y) {
                for (int j = LOG; j >= 0; j--) if (anc[j][x] != anc[j][y]) { x = anc[j][x]; y = anc[j][y]; }
                x = parent[x];
            }
            long edges = sizeS - 1 + up[a] + up[b] - up[x];
            long dist = depth[a] + depth[b] - 2L * depth[x];
            sb.append(2 * edges - dist).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'Linear precomputation and one LCA per query.',
        gain: 'Overlaps handled by a single subtraction.',
      },
    ],
    edgeCases: [
      'One coin: S has no edges, and the walk must still touch that node.',
      'a and b on the same branch outside S: their shared climb is counted once through up[lca].',
      'Rooting at a coin is what makes S closed upward.',
    ],
    related: ['cses-3114', 'cses-1688', '/t/trees'],
  },
  {
    id: 'cses-1700',
    gist: 'Two rooted trees (both rooted at node 1). Decide whether one can be redrawn to look exactly like the other.',
    example: 'A path 1–2–3 rooted at 1 is not the same shape as 1 with two children 2 and 3.',
    intuition:
      'Give every subtree a shape id. Leaves all get the same id. A node’s shape is the sorted list of its children’s shape ids: order of children does not matter, so sorting makes equal shapes produce equal lists. Map each distinct list to a new small integer with a hash map shared by both trees. The two trees are isomorphic exactly when their roots receive the same id. This is the AHU algorithm.',
    pattern: { name: 'Canonical subtree ids (AHU hashing)', signals: ['Are two rooted trees the same shape', 'Children are unordered', 'Total size up to about 10^5'] },
    dryRun: {
      input: 'tree 1: 1–2, 2–3; tree 2: 1–2, 1–3',
      steps: [
        { note: 'Leaves get id 0 (the empty list).', state: '[] → 0' },
        { note: 'Tree 1: node 2 has children [0] → id 1; root has [1] → id 2.', state: '' },
        { note: 'Tree 2: root has children [0, 0] → id 3.', state: '2 ≠ 3: NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try all child orderings',
        idea: 'Recursively match children of the two roots in every possible pairing.',
        code: java`
// iso(u, v): same number of children and some pairing of children with iso(...) everywhere`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Wide trees explode.',
      },
      {
        level: 'better',
        name: 'Canonical strings',
        idea: 'Encode each subtree as “(” + sorted child strings + “)” and compare root strings.',
        code: java`
String enc(int u) { List<String> c = ...; Collections.sort(c); return "(" + String.join("", c) + ")"; }`,
        tc: 'O(n²) for long strings',
        sc: 'O(n²)',
        why: 'String lengths add up badly on a deep tree.',
        gain: 'Correct and simple.',
      },
      {
        level: 'optimal',
        name: 'Integer ids for sorted child-id lists',
        idea: 'Replace each canonical string by a small integer from a shared map.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static HashMap<List<Integer>, Integer> ids = new HashMap<>();

    static int rootId(int n) throws IOException {
        int[] head = new int[n + 1], nxt = new int[2 * (n - 1)], to = new int[2 * (n - 1)];
        Arrays.fill(head, -1);
        for (int i = 0; i < n - 1; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
        int[] order = new int[n], parent = new int[n + 1], id = new int[n + 1];
        order[0] = 1; parent[1] = 0;
        int cnt = 1;
        for (int i = 0; i < cnt; i++) {
            int u = order[i];
            for (int e = head[u]; e != -1; e = nxt[e]) if (to[e] != parent[u]) { parent[to[e]] = u; order[cnt++] = to[e]; }
        }
        for (int i = n - 1; i >= 0; i--) {                       // children before parents
            int u = order[i];
            ArrayList<Integer> list = new ArrayList<>();
            for (int e = head[u]; e != -1; e = nxt[e]) if (to[e] != parent[u]) list.add(id[to[e]]);
            Collections.sort(list);
            Integer got = ids.get(list);
            if (got == null) { got = ids.size(); ids.put(list, got); }
            id[u] = got;
        }
        return id[1];
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int a = rootId(n), b = rootId(n);
            sb.append(a == b ? "YES\n" : "NO\n");
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Each node’s list is sorted once; the lists add up to n − 1 entries.',
        gain: 'Ids replace long strings.',
      },
    ],
    edgeCases: [
      'Both trees must share the same id map, or equal shapes could get different numbers.',
      'Sorting the child ids is what makes child order irrelevant.',
      'The map may be shared across test cases too; it only grows.',
    ],
    related: ['cses-1701', 'cses-1674', '/t/trees'],
  },
  {
    id: 'cses-1701',
    gist: 'Two unrooted trees with the same number of nodes. Decide whether they are the same shape.',
    example: 'The path 1–2–3 and the path 1–3–2 are the same shape: both are paths of three nodes.',
    intuition:
      'Without a root, we need a root that both trees would agree on. The center of a tree (found by peeling leaves layer by layer until one or two nodes remain) is such a choice: any isomorphism maps center to center. So root each tree at its center and compare canonical ids as in the rooted version. If a tree has two centers, try rooting at each; one match is enough.',
    pattern: { name: 'Tree center + rooted canonical ids', signals: ['Unrooted tree isomorphism', 'Need a root both trees agree on', 'Center has one or two candidates'] },
    dryRun: {
      input: 'tree 1: 1–2, 2–3; tree 2: 1–3, 3–2',
      steps: [
        { note: 'Peel leaves: center of tree 1 is 2, center of tree 2 is 3.', state: '' },
        { note: 'Rooted at the center, both are a root with two leaf children.', state: 'same id' },
        { note: 'Isomorphic.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every root in one tree',
        idea: 'Fix tree 2’s root anywhere, try all n roots of tree 1.',
        code: java`
for (int r = 1; r <= n; r++) if (rootId(tree1, r) == rootId(tree2, 1)) yes = true;   // wrong root in tree 2!`,
        tc: 'O(n² log n)',
        sc: 'O(n)',
        why: 'Too slow, and the fixed root in tree 2 must also be matched, so it really needs n roots on both sides.',
      },
      {
        level: 'better',
        name: 'Rerooting with hashes',
        idea: 'Compute a hash for the tree rooted at every node in O(n) total, compare the sets.',
        code: java`
// polynomial or random-multiset hashing with a rerooting DP`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Fast but relies on hashing and is tricky to write.',
        gain: 'All roots at once.',
      },
      {
        level: 'optimal',
        name: 'Root at the centers, compare canonical ids',
        idea: 'At most two candidate roots per tree.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static HashMap<List<Integer>, Integer> ids = new HashMap<>();
    static int n;
    static int[] head, nxt, to;

    static void readTree() throws IOException {
        head = new int[n + 1]; nxt = new int[2 * (n - 1)]; to = new int[2 * (n - 1)];
        Arrays.fill(head, -1);
        for (int i = 0; i < n - 1; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
    }

    static int[] centers() {
        int[] deg = new int[n + 1], layer = new int[n];
        int cnt = 0;
        for (int v = 1; v <= n; v++) {
            for (int e = head[v]; e != -1; e = nxt[e]) deg[v]++;
            if (deg[v] <= 1) layer[cnt++] = v;
        }
        int removed = cnt, start = 0;
        while (removed < n) {                                    // peel leaves layer by layer
            int end = cnt;
            for (int i = start; i < end; i++)
                for (int e = head[layer[i]]; e != -1; e = nxt[e])
                    if (--deg[to[e]] == 1) layer[cnt++] = to[e];
            start = end;
            removed = cnt;
        }
        return Arrays.copyOfRange(layer, start, cnt);
    }

    static int rootId(int root) {
        int[] order = new int[n], parent = new int[n + 1], id = new int[n + 1];
        order[0] = root;
        int cnt = 1;
        for (int i = 0; i < cnt; i++) {
            int u = order[i];
            for (int e = head[u]; e != -1; e = nxt[e]) if (to[e] != parent[u]) { parent[to[e]] = u; order[cnt++] = to[e]; }
        }
        for (int i = n - 1; i >= 0; i--) {
            int u = order[i];
            ArrayList<Integer> list = new ArrayList<>();
            for (int e = head[u]; e != -1; e = nxt[e]) if (to[e] != parent[u]) list.add(id[to[e]]);
            Collections.sort(list);
            Integer got = ids.get(list);
            if (got == null) { got = ids.size(); ids.put(list, got); }
            id[u] = got;
        }
        return id[root];
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            n = nextInt();
            readTree();
            int[] c1 = centers();
            int[] id1 = new int[c1.length];
            for (int i = 0; i < c1.length; i++) id1[i] = rootId(c1[i]);
            readTree();
            int[] c2 = centers();
            int id2 = rootId(c2[0]);
            boolean same = false;
            for (int x : id1) if (x == id2) same = true;
            sb.append(same ? "YES\n" : "NO\n");
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Peeling is linear, and at most three rooted id computations are made.',
        gain: 'Reduces the unrooted problem to the rooted one.',
      },
    ],
    edgeCases: [
      'n = 2: both nodes are centers.',
      'Parent 0 is safe as “no parent” because nodes start at 1.',
      'The id map must be shared between the two trees of a test.',
    ],
    related: ['cses-1700', 'cses-1131', '/t/trees'],
  },
];
