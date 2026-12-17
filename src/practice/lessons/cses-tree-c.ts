import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }`;

const TREE = java`
    static int[] head, adj, par, depth, order;

    // reads n - 1 edges, roots the tree at 1 with a BFS (order = BFS order)
    static void readTree(int n) throws IOException {
        int[] a = new int[n - 1], b = new int[n - 1];
        head = new int[n + 2];
        for (int i = 0; i < n - 1; i++) {
            a[i] = nextInt(); b[i] = nextInt();
            head[a[i] + 1]++; head[b[i] + 1]++;
        }
        for (int i = 1; i <= n + 1; i++) head[i] += head[i - 1];
        int[] pos = head.clone();
        adj = new int[2 * (n - 1)];
        for (int i = 0; i < n - 1; i++) { adj[pos[a[i]]++] = b[i]; adj[pos[b[i]]++] = a[i]; }
        par = new int[n + 1]; depth = new int[n + 1]; order = new int[n];
        int qh = 0, qt = 0;
        order[qt++] = 1;
        while (qh < qt) {
            int u = order[qh++];
            for (int e = head[u]; e < head[u + 1]; e++) {
                int v = adj[e];
                if (v != par[u]) { par[v] = u; depth[v] = depth[u] + 1; order[qt++] = v; }
            }
        }
    }`;

const CENTROID = java`
    static boolean[] removed;
    static int[] sz, bpar, bq;
    static int compSize;

    // BFS over the part that still contains root, then pick its centroid
    static int centroid(int root) {
        int qh = 0, qt = 0;
        bq[qt++] = root;
        bpar[root] = 0;
        while (qh < qt) {
            int u = bq[qh++];
            for (int e = head[u]; e < head[u + 1]; e++) {
                int v = adj[e];
                if (v != bpar[u] && !removed[v]) { bpar[v] = u; bq[qt++] = v; }
            }
        }
        for (int i = qt - 1; i >= 0; i--) {
            int u = bq[i];
            sz[u] = 1;
            for (int e = head[u]; e < head[u + 1]; e++) {
                int v = adj[e];
                if (v != bpar[u] && !removed[v]) sz[u] += sz[v];
            }
        }
        int total = qt;
        compSize = qt;
        for (int i = 0; i < qt; i++) {
            int u = bq[i], biggest = total - sz[u];
            for (int e = head[u]; e < head[u + 1]; e++) {
                int v = adj[e];
                if (v != bpar[u] && !removed[v]) biggest = Math.max(biggest, sz[v]);
            }
            if (2 * biggest <= total) return u;
        }
        return root;
    }

    static int[] dq, dd;

    // depths of every node in the branch that starts at u, hanging off c; returns the count
    static int branch(int u, int c) {
        int qh = 0, qt = 0;
        dq[qt] = u; dd[qt++] = 1;
        bpar[u] = c;
        while (qh < qt) {
            int x = dq[qh], dx = dd[qh++];
            for (int e = head[x]; e < head[x + 1]; e++) {
                int y = adj[e];
                if (y != bpar[x] && !removed[y]) { bpar[y] = x; dq[qt] = y; dd[qt++] = dx + 1; }
            }
        }
        return qt;
    }

    static void initCentroid(int n) {
        removed = new boolean[n + 1];
        sz = new int[n + 1]; bpar = new int[n + 1]; bq = new int[n];
        dq = new int[n]; dd = new int[n];
    }`;

export const TREE_C: Lesson[] = [
  {
    id: 'cses-2134',
    gist: 'Nodes of a tree hold values. Handle value updates and questions asking for the largest value on the path between two nodes.',
    example: 'values 2 4 1 3 3; max on path 3–5 → 4; set node 2 to 2; again → 3',
    intuition:
      'Path questions on a tree become array questions if you cut the tree into chains that sit in consecutive positions. Heavy-light decomposition does that: from each node, continue the chain into the child with the biggest subtree. Any root-to-node path then crosses only O(log n) chains, because every time you leave a chain for a light child the subtree size at least halves. A segment tree over the chain order answers each piece in O(log n).',
    pattern: { name: 'Heavy-light decomposition plus segment tree', signals: ['Max, min or sum on a tree path', 'Point updates', 'Min or max (not subtractable), so Euler tricks fail'] },
    dryRun: {
      input: 'edges 1–2, 1–3, 2–4, 2–5; query 3 to 5',
      steps: [
        { note: 'Sizes: 2 has 3 nodes, so 1’s heavy child is 2. Chains: 1–2–4, then 5 alone, then 3 alone.', state: 'positions 1, 2, 4, 5, 3' },
        { note: '3 and 5 are on different chains. Take the deeper chain head first: 5 alone gives max 3, jump to 2.', state: 'best 3' },
        { note: '3 is its own chain: max 1, jump to 1.', state: 'best 3' },
        { note: 'Now 2 and 1 share a chain: range max over positions 1..2 is 4.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk the path each time',
        idea: 'Climb from a and b to their LCA and take the max value seen.',
        code: java`
int best = 0;
while (a != b) {
    if (depth[a] < depth[b]) { int t = a; a = b; b = t; }
    best = Math.max(best, val[a]);
    a = par[a];
}
best = Math.max(best, val[a]);`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'Long paths make each of the 2·10^5 queries O(n).',
      },
      {
        level: 'better',
        name: 'Binary lifting with path maxima',
        idea: 'Store the max over each 2^j jump; rebuild the tables after an update.',
        code: java`
// mx[j][v] = max value on the 2^j nodes above v.
// Queries are O(log n), but an update can change mx for every node below it,
// so it costs O(n log n) to rebuild.`,
        tc: 'O(log n) query, O(n log n) update',
        sc: 'O(n log n)',
        why: 'Great for a static tree, but updates break it.',
        gain: 'Queries drop to O(log n).',
      },
      {
        level: 'optimal',
        name: 'Heavy-light chains on a segment tree',
        idea: 'Number nodes chain by chain; a path splits into O(log n) chain pieces, each a range max.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}

    static int N;
    static int[] seg;

    static void set(int p, int v) {
        p += N;
        seg[p] = v;
        for (p >>= 1; p >= 1; p >>= 1) seg[p] = Math.max(seg[2 * p], seg[2 * p + 1]);
    }

    static int query(int l, int r) {
        int res = 0;
        for (l += N, r += N + 1; l < r; l >>= 1, r >>= 1) {
            if ((l & 1) == 1) res = Math.max(res, seg[l++]);
            if ((r & 1) == 1) res = Math.max(res, seg[--r]);
        }
        return res;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] val = new int[n + 1];
        for (int v = 1; v <= n; v++) val[v] = nextInt();
        readTree(n);
        int[] size = new int[n + 1], heavy = new int[n + 1], chain = new int[n + 1], pos = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            int v = order[i];
            size[v]++;
            if (v != 1) size[par[v]] += size[v];
        }
        for (int v = 1; v <= n; v++)
            for (int e = head[v]; e < head[v + 1]; e++) {
                int c = adj[e];
                if (c != par[v] && (heavy[v] == 0 || size[c] > size[heavy[v]])) heavy[v] = c;
            }
        int[] stack = new int[n];
        int sp = 0, cur = 0;
        stack[sp++] = 1;
        chain[1] = 1;
        while (sp > 0) {
            int v = stack[--sp];
            pos[v] = cur++;
            for (int e = head[v]; e < head[v + 1]; e++) {
                int c = adj[e];
                if (c != par[v] && c != heavy[v]) { chain[c] = c; stack[sp++] = c; }
            }
            if (heavy[v] != 0) { chain[heavy[v]] = chain[v]; stack[sp++] = heavy[v]; }
        }
        N = n;
        seg = new int[2 * n];
        for (int v = 1; v <= n; v++) set(pos[v], val[v]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            if (nextInt() == 1) {
                int s = nextInt(), x = nextInt();
                set(pos[s], x);
            } else {
                int a = nextInt(), b = nextInt(), best = 0;
                while (chain[a] != chain[b]) {
                    if (depth[chain[a]] < depth[chain[b]]) { int t = a; a = b; b = t; }
                    best = Math.max(best, query(pos[chain[a]], pos[a]));
                    a = par[chain[a]];
                }
                best = Math.max(best, query(Math.min(pos[a], pos[b]), Math.max(pos[a], pos[b])));
                if (sb.length() > 0) sb.append(' ');
                sb.append(best);
            }
        }
        System.out.println(sb);
    }
}`,
        tc: 'O((n + q) log² n)',
        sc: 'O(n)',
        why: 'A path crosses O(log n) chains, and each chain piece is one O(log n) range query.',
        gain: 'Updates stay O(log n) because each node is one position in one segment tree.',
      },
    ],
    edgeCases: ['a = b: the answer is that node’s value', 'Pushing the heavy child last on the stack gives it the next position, so chains stay consecutive', 'The sample prints answers on one line separated by spaces'],
    related: ['cses-1138', 'cses-1135', 'cses-1649', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-1139',
    gist: 'Each node of a rooted tree has a colour. For every node, count the different colours in its subtree.',
    example: 'colours 2 3 2 2 1 → 3 1 2 1 1',
    intuition:
      'A node’s set of colours is its own colour merged with its children’s sets. Merging naively copies big sets again and again. The fix is “small to large”: always pour the smaller set into the bigger one. Any single colour entry moves only when its set at least doubles in size, so it moves at most log n times overall.',
    pattern: { name: 'Small-to-large merging (DSU on tree)', signals: ['Per-subtree “how many distinct”', 'Children’s answers combine into the parent’s', 'Sets that keep growing toward the root'] },
    dryRun: {
      input: 'edges 1–2, 1–3, 3–4, 3–5',
      steps: [
        { note: 'Leaves: 2 → {3}, 4 → {2}, 5 → {1}. Each answer is 1.', state: '' },
        { note: 'Node 3 starts with {2}; merge in {2} and {1}.', state: '3 → {1, 2}, answer 2' },
        { note: 'Node 1 starts with {2}; merge in {3} and {1, 2}, keeping the bigger set and adding the smaller.', state: '1 → {1, 2, 3}, answer 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Collect each subtree separately',
        idea: 'For every node, walk its subtree into a fresh set.',
        code: java`
for (int v = 1; v <= n; v++) {
    Set<Integer> seen = new HashSet<>();
    walkSubtree(v, seen);
    ans[v] = seen.size();
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'A path-shaped tree makes the subtree sizes add up to n²/2.',
      },
      {
        level: 'better',
        name: 'Euler tour plus offline distinct counting',
        idea: 'Flatten the tree; each subtree is a range; count distinct values in ranges with a Fenwick tree sorted by right end.',
        code: java`
// Sort subtree ranges by right end. Sweep positions left to right,
// keep only the last occurrence of each colour marked in a Fenwick tree,
// and answer each range as the number of marks inside it.`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Just as fast, but it needs the offline range-distinct trick on top of the Euler tour.',
        gain: 'From n² to n log n.',
      },
      {
        level: 'optimal',
        name: 'Small-to-large set merging',
        idea: 'Process nodes from the leaves up; pour the smaller set into the larger before passing it to the parent.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}

    @SuppressWarnings("unchecked")
    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] colour = new int[n + 1];
        for (int v = 1; v <= n; v++) colour[v] = nextInt();
        readTree(n);
        HashSet<Integer>[] set = new HashSet[n + 1];
        for (int v = 1; v <= n; v++) { set[v] = new HashSet<>(); set[v].add(colour[v]); }
        int[] ans = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            int v = order[i];
            ans[v] = set[v].size();
            if (v == 1) continue;
            int p = par[v];
            if (set[p].size() < set[v].size()) { HashSet<Integer> t = set[p]; set[p] = set[v]; set[v] = t; }
            set[p].addAll(set[v]);
            set[v] = null;
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) sb.append(ans[v]).append(v == n ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n) set operations',
        sc: 'O(n)',
        why: 'Each colour entry moves only into a set at least twice as big, so at most log n times.',
        gain: 'Same speed as the offline method with far less machinery.',
      },
    ],
    edgeCases: ['Colours go up to 10^9, so use a hash set rather than an array', 'Reverse BFS order guarantees all children are merged before a node’s answer is taken', 'A node whose whole subtree shares one colour answers 1'],
    related: ['cses-1137', 'cses-1734', 'cses-1674', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-2079',
    gist: 'Find a centroid of a tree: a node whose removal leaves no piece with more than n/2 nodes.',
    example: 'path 1–2–3 with 4 and 5 hanging on 3 → 3',
    intuition:
      'Root the tree at 1 and compute subtree sizes. Start at the root and look for a child whose subtree has more than n/2 nodes. If there is one, the centroid must be inside it, because staying here leaves that heavy piece too big; so step into it. When no child is too big, the piece above you is also small: you only stepped down because the subtree below had more than half, so what is left above has less than half.',
    pattern: { name: 'Centroid by walking toward the heavy child', signals: ['Balanced split point of a tree', 'Every piece ≤ n/2 after removal', 'Building block for centroid decomposition'] },
    dryRun: {
      input: 'edges 1–2, 2–3, 3–4, 3–5',
      steps: [
        { note: 'Sizes from root 1: 1 → 5, 2 → 4, 3 → 3, 4 → 1, 5 → 1. Half of 5 is 2.', state: '' },
        { note: 'At 1: child 2 has 4 > 2, so step to 2.', state: '' },
        { note: 'At 2: child 3 has 3 > 2, so step to 3.', state: '' },
        { note: 'At 3: children have 1 each. Stop.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every node',
        idea: 'Remove each node in turn and measure the pieces with BFS.',
        code: java`
for (int c = 1; c <= n; c++) {
    int biggest = largestPieceAfterRemoving(c);   // BFS from each neighbour
    if (2 * biggest <= n) return c;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n BFS runs on a 2·10^5-node tree.',
      },
      {
        level: 'optimal',
        name: 'Subtree sizes, then walk down',
        idea: 'One pass for sizes; move into the child with more than n/2 nodes until none is left.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        readTree(n);
        int[] size = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            int v = order[i];
            size[v]++;
            if (v != 1) size[par[v]] += size[v];
        }
        int v = 1;
        while (true) {
            int next = 0;
            for (int e = head[v]; e < head[v + 1]; e++) {
                int c = adj[e];
                if (c != par[v] && 2 * size[c] > n) next = c;
            }
            if (next == 0) break;
            v = next;
        }
        System.out.println(v);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Sizes take one pass, and the walk only goes down.',
        gain: 'From n BFS runs to one.',
      },
    ],
    edgeCases: ['n = 1: the only node', 'Two centroids can exist (two equal halves); any one is accepted', 'At most one child can have more than n/2 nodes, so the walk never has to choose'],
    related: ['cses-2080', 'cses-2081', 'cses-1674', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-2080',
    gist: 'Count the paths in a tree that have exactly k edges.',
    example: 'path 1–2–3 with 4 and 5 on 3, k = 2 → 4',
    intuition:
      'Pick a centroid c. Every path either passes through c or lies entirely inside one of the pieces left after removing c. For the paths through c, go branch by branch: a node at depth d in this branch pairs with every earlier node at depth k − d (count them with an array cnt, where cnt[0] = 1 stands for c itself). Then add this branch’s depths to cnt, so a path never pairs two nodes from the same branch. Remove c and repeat in each piece. Pieces at least halve, so every node is handled O(log n) times.',
    pattern: { name: 'Centroid decomposition with depth counts', signals: ['Count paths with a length condition', 'All pairs of nodes in a tree', 'n up to 2·10^5'] },
    dryRun: {
      input: 'edges 1–2, 2–3, 3–4, 3–5; k = 2',
      steps: [
        { note: 'Centroid 3. cnt[0] = 1.', state: '' },
        { note: 'Branch 2: depths 1 (node 2), 2 (node 1). Depth 2 pairs with cnt[0]: path 1–2–3.', state: '1 path' },
        { note: 'Branch 4: depth 1 pairs with cnt[1] = 1 (node 2): path 2–3–4.', state: '2 paths' },
        { note: 'Branch 5: depth 1 pairs with cnt[1] = 2 (nodes 2 and 4).', state: '4 paths' },
        { note: 'Pieces {1, 2}, {4}, {5} have no paths of length 2.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every node',
        idea: 'Count nodes at distance exactly k from each node, then halve.',
        code: java`
long total = 0;
for (int s = 1; s <= n; s++) {
    int[] dist = bfsFrom(s);
    for (int t = 1; t <= n; t++) if (dist[t] == k) total++;
}
return total / 2;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '4·10^10 steps for the largest trees.',
      },
      {
        level: 'better',
        name: 'Depth arrays merged at each node',
        idea: 'For every node, combine children’s depth counts, pairing depths that sum to k.',
        code: java`
// dp[v][d] = nodes at depth d below v. Merging child arrays costs their lengths,
// so on a path-shaped tree it adds up to O(n · k).`,
        tc: 'O(n · k)',
        sc: 'O(n)',
        why: 'Good for small k, but k can be as large as n.',
        gain: 'Only pairs that meet at a node are counted.',
      },
      {
        level: 'optimal',
        name: 'Centroid decomposition',
        idea: 'Count paths through the centroid branch by branch with a depth counter, then recurse into the pieces.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}
${CENTROID}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        readTree(n);
        initCentroid(n);
        long[] cnt = new long[n + 1];
        long answer = 0;
        int[] todo = new int[n];
        int tp = 0;
        todo[tp++] = 1;
        while (tp > 0) {
            int c = centroid(todo[--tp]);
            cnt[0] = 1;
            int maxD = 0;
            for (int e = head[c]; e < head[c + 1]; e++) {
                int u = adj[e];
                if (removed[u]) continue;
                int len = branch(u, c);
                for (int i = 0; i < len; i++) if (dd[i] <= k) answer += cnt[k - dd[i]];
                for (int i = 0; i < len; i++)
                    if (dd[i] <= k) { cnt[dd[i]]++; maxD = Math.max(maxD, dd[i]); }
            }
            Arrays.fill(cnt, 0, maxD + 1, 0);
            removed[c] = true;
            for (int e = head[c]; e < head[c + 1]; e++) if (!removed[adj[e]]) todo[tp++] = adj[e];
        }
        System.out.println(answer);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Each node is in O(log n) pieces, and each piece costs linear work.',
        gain: 'From n² pairs to n log n.',
      },
    ],
    edgeCases: ['k larger than the diameter: answer 0', 'The answer can reach about n²/2, so use long', 'Clear only cnt[0..maxD] so each piece costs its own size'],
    related: ['cses-2079', 'cses-2081', 'cses-1131', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-2081',
    gist: 'Count the paths in a tree whose number of edges is between k1 and k2.',
    example: 'path 1–2–3 with 4 and 5 on 3, k1 = 2, k2 = 3 → 6',
    intuition:
      'Count paths of length at most K and take G(k2) − G(k1 − 1). With a centroid c, the depths of the nodes in its piece (c at depth 0) give pairs with d1 + d2 ≤ K, counted with a depth histogram and its prefix sums. That also counts pairs inside the same branch, whose real distance is shorter, so subtract the same count done on each branch on its own. Then remove c and repeat in each piece.',
    pattern: { name: 'Centroid decomposition with inclusion–exclusion', signals: ['Path length in a range', '“At most K” is easier than “exactly K”', 'Prefix sums over depth counts'] },
    dryRun: {
      input: 'edges 1–2, 2–3, 3–4, 3–5; k1 = 2, k2 = 3',
      steps: [
        { note: 'Centroid 3. Depths: 3 → 0; 2, 4, 5 → 1; 1 → 2.', state: '' },
        { note: 'Pairs with depth sum ≤ 3 in the whole piece: 10. Same-branch pairs (only 1–2 in branch 2) with sum ≤ 3: 1. Through 3: 9.', state: 'G(3) part 9' },
        { note: 'Pairs with depth sum ≤ 1: the 3 pairs (3, child). Through 3: 3.', state: 'G(1) part 3' },
        { note: 'Piece {1, 2} adds the edge 1–2 to both counts, so it cancels.', state: '9 − 3 = 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every node',
        idea: 'Count nodes whose distance lies in [k1, k2] from each node, then halve.',
        code: java`
long total = 0;
for (int s = 1; s <= n; s++) {
    int[] dist = bfsFrom(s);
    for (int t = 1; t <= n; t++) if (dist[t] >= k1 && dist[t] <= k2) total++;
}
return total / 2;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Too slow for 2·10^5 nodes.',
      },
      {
        level: 'better',
        name: 'Centroid decomposition with a Fenwick tree',
        idea: 'Same as the exact-k version, but each depth d asks a range [k1 − d, k2 − d] in a Fenwick tree of depth counts.',
        code: java`
// For each branch: for every depth d, answer += fenwick.sum(k1 - d, k2 - d);
// then add the branch's depths to the Fenwick tree.`,
        tc: 'O(n log² n)',
        sc: 'O(n)',
        why: 'Fast enough, but each depth pays an extra log n for the Fenwick tree.',
        gain: 'Ranges of lengths become one query each.',
      },
      {
        level: 'optimal',
        name: 'Centroid decomposition with prefix sums',
        idea: 'G(K) = pairs with depth sum ≤ K in the piece, minus the same inside each branch; answer G(k2) − G(k1 − 1).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}
${CENTROID}

    // unordered pairs of different entries in histogram h with depth sum <= K
    static long pairs(long[] h, int D, int K) {
        if (K < 0) return 0;
        long[] pre = new long[D + 1];
        for (int d = 0; d <= D; d++) pre[d] = (d > 0 ? pre[d - 1] : 0) + h[d];
        long s = 0, self = 0;
        for (int d = 0; d <= D && d <= K; d++) {
            s += h[d] * pre[Math.min(K - d, D)];
            if (2 * d <= K) self += h[d];
        }
        return (s - self) / 2;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k1 = nextInt(), k2 = nextInt();
        readTree(n);
        initCentroid(n);
        long answer = 0;
        int[] todo = new int[n];
        int tp = 0;
        todo[tp++] = 1;
        while (tp > 0) {
            int c = centroid(todo[--tp]);
            long[] all = new long[compSize + 1];
            all[0] = 1;
            int allD = 0;
            for (int e = head[c]; e < head[c + 1]; e++) {
                int u = adj[e];
                if (removed[u]) continue;
                int len = branch(u, c), D = dd[len - 1];
                long[] h = new long[D + 1];
                for (int i = 0; i < len; i++) { h[dd[i]]++; all[dd[i]]++; }
                allD = Math.max(allD, D);
                answer -= pairs(h, D, k2) - pairs(h, D, k1 - 1);
            }
            answer += pairs(all, allD, k2) - pairs(all, allD, k1 - 1);
            removed[c] = true;
            for (int e = head[c]; e < head[c + 1]; e++) if (!removed[adj[e]]) todo[tp++] = adj[e];
        }
        System.out.println(answer);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Every histogram is as long as its piece’s depth, so each level of the decomposition is linear.',
        gain: 'No Fenwick tree: prefix sums answer every “≤ K” count at once.',
      },
    ],
    edgeCases: ['k1 = 1: G(0) is 0, since no two different nodes are at distance 0', 'A branch’s BFS lists depths in increasing order, so its last entry is its maximum depth', 'Use long: the count can reach about n²/2'],
    related: ['cses-2080', 'cses-2079', 'cses-1135', '/t/trees'],
    viz: 'traversal',
  },
];
