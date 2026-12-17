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

const LIFT = java`
    static int LOG;
    static int[][] up;

    static void buildLift(int n) {
        LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        up = new int[LOG][n + 1];
        for (int v = 1; v <= n; v++) up[0][v] = par[v] == 0 ? v : par[v];
        for (int j = 1; j < LOG; j++)
            for (int v = 1; v <= n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
    }

    static int lca(int a, int b) {
        if (depth[a] < depth[b]) { int t = a; a = b; b = t; }
        int diff = depth[a] - depth[b];
        for (int j = 0; j < LOG; j++) if ((diff >> j & 1) == 1) a = up[j][a];
        if (a == b) return a;
        for (int j = LOG - 1; j >= 0; j--)
            if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; }
        return up[0][a];
    }`;

const EULER = java`
    static int[] tin, size;

    // preorder positions 1..n; the subtree of v is [tin[v], tin[v] + size[v] - 1]
    static void euler(int n) {
        tin = new int[n + 1]; size = new int[n + 1];
        int[] stack = new int[n], pre = new int[n];
        int sp = 0, t = 0;
        stack[sp++] = 1;
        while (sp > 0) {
            int v = stack[--sp];
            pre[t++] = v;
            tin[v] = t;
            for (int e = head[v]; e < head[v + 1]; e++) if (adj[e] != par[v]) stack[sp++] = adj[e];
        }
        for (int i = n - 1; i >= 0; i--) {
            int v = pre[i];
            size[v]++;
            if (v != 1) size[par[v]] += size[v];
        }
    }`;

export const TREE_B: Lesson[] = [
  {
    id: 'cses-1688',
    gist: 'Employees form a tree under the director (employee 1). For each pair a, b, find their lowest common boss: the nearest employee above or equal to both.',
    example: 'bosses 1 1 3 3; (4, 5) → 3, (2, 5) → 1, (1, 4) → 1',
    intuition:
      'If you lift the deeper employee until both are at the same depth, the answer is where their two chains of bosses first meet. Walking one boss at a time is O(n) per query. Binary lifting stores the 1st, 2nd, 4th, 8th, … boss of every employee, so you can lift by any amount in log n jumps. After equalising depths, jump both up by the largest power of two that keeps them on different employees; their common parent is then the answer.',
    pattern: { name: 'Lowest common ancestor with binary lifting', signals: ['Tree queries about two nodes', '“Nearest common ancestor”', 'Many queries, n up to 2·10^5'] },
    dryRun: {
      input: 'tree 1–2, 1–3, 3–4, 3–5; query (4, 5)',
      steps: [
        { note: 'Depths: 1 → 0, 2 and 3 → 1, 4 and 5 → 2. Same depth already.', state: 'a = 4, b = 5' },
        { note: 'Try a jump of 2: both land on 1, which is equal, so skip it.', state: 'a = 4, b = 5' },
        { note: 'Try a jump of 1: 4 → 3 and 5 → 3, equal again, skip.', state: 'a = 4, b = 5' },
        { note: 'They are now just below the meeting point: answer is their parent.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Mark one chain, walk the other',
        idea: 'Mark every boss of a, then walk up from b until you hit a marked employee.',
        code: java`
boolean[] mark = new boolean[n + 1];
for (int v = a; v != 0; v = par[v]) mark[v] = true;
int v = b;
while (!mark[v]) v = par[v];
return v;`,
        tc: 'O(n) per query',
        sc: 'O(n)',
        why: 'A long chain of bosses makes each query walk the whole tree.',
      },
      {
        level: 'better',
        name: 'Equalise depth, then step together',
        idea: 'Lift the deeper one step by step, then lift both until they meet.',
        code: java`
while (depth[a] > depth[b]) a = par[a];
while (depth[b] > depth[a]) b = par[b];
while (a != b) { a = par[a]; b = par[b]; }
return a;`,
        tc: 'O(depth) per query',
        sc: 'O(1) extra',
        why: 'No marking array, but a path-shaped tree still costs O(n) per query.',
        gain: 'Only the path between the two and their meeting point is walked.',
      },
      {
        level: 'optimal',
        name: 'Binary lifting',
        idea: 'up[j][v] is the 2^j-th boss of v; equalise depths by bits, then jump both while they differ.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
    static int[] par, depth;
${LIFT}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        par = new int[n + 1];
        depth = new int[n + 1];
        for (int v = 2; v <= n; v++) { par[v] = nextInt(); depth[v] = depth[par[v]] + 1; }
        buildLift(n);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) sb.append(lca(nextInt(), nextInt())).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'Each query is about 2 log n table lookups.',
        gain: 'From O(n) walks to O(log n) jumps.',
      },
    ],
    edgeCases: ['a = b: the answer is a', 'One is the boss of the other: the answer is the higher one', 'Bosses always have smaller numbers, so depths can be filled in index order'],
    related: ['cses-1687', 'cses-1135', 'cses-1136', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-1135',
    gist: 'Answer many questions: how many edges are on the path between nodes a and b in a tree?',
    example: 'edges 1–2, 1–3, 3–4, 3–5; (2, 5) → 3',
    intuition:
      'Root the tree at node 1 and record every node’s depth. The path from a to b goes up to their lowest common ancestor and back down, so its length is depth[a] + depth[b] − 2 · depth[lca]. With binary lifting, the LCA takes O(log n), and so does every query.',
    pattern: { name: 'Distance through the LCA', signals: ['Distances between pairs in a tree', 'Many queries', 'Rooting turns a path into “up, then down”'] },
    dryRun: {
      input: 'query (2, 5)',
      steps: [
        { note: 'Depths: 2 → 1, 5 → 2.', state: '' },
        { note: 'LCA of 2 and 5 is 1, depth 0.', state: '' },
        { note: '1 + 2 − 2 · 0 = 3.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS per query',
        idea: 'BFS from a until you reach b.',
        code: java`
int[] dist = bfsFrom(a);
return dist[b];`,
        tc: 'O(n) per query',
        sc: 'O(n)',
        why: '2·10^5 queries × 2·10^5 nodes is far too much.',
      },
      {
        level: 'optimal',
        name: 'Depths plus binary-lifting LCA',
        idea: 'Root once, build the lifting table, answer each query with one LCA.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}
${LIFT}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        readTree(n);
        buildLift(n);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt();
            sb.append(depth[a] + depth[b] - 2 * depth[lca(a, b)]).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'All the shared work is done once when rooting.',
        gain: 'From a BFS per query to log n jumps.',
      },
    ],
    edgeCases: ['a = b: distance 0', 'n = 1: every query is 0', 'Use a BFS for rooting so a long path doesn’t overflow the stack'],
    related: ['cses-1688', 'cses-1131', 'cses-1132', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-1136',
    gist: 'Given many paths in a tree, count for every node how many of the paths pass through it.',
    example: 'paths 1–3, 2–5, 1–4 → 3 1 3 1 1',
    intuition:
      'Adding 1 to every node of a path is slow, but on an array you would use a difference array. The tree version: add 1 at both ends a and b, subtract 1 at their LCA, and subtract 1 at the LCA’s parent. Then make each node’s count the sum of its whole subtree. Nodes on the path from a up to the LCA see +1 from a; the same for b; the LCA sees +1 +1 −1 = 1; and above the LCA everything cancels.',
    pattern: { name: 'Difference array on a tree with subtree sums', signals: ['Many “add along a path” operations', 'Only final totals are asked', 'LCA splits a path in two'] },
    dryRun: {
      input: 'path 2–5 (LCA 1, no parent)',
      steps: [
        { note: '+1 at 2, +1 at 5, −1 at the LCA 1.', state: 'c = [−1, 1, 0, 0, 1]' },
        { note: 'Sum subtrees from the leaves: 5 gives 1 to 3; 3 then has 1.', state: 'c3 = 1' },
        { note: 'Node 1 collects 1 (from 2) + 1 (from 3) − 1 = 1.', state: 'path 2–1–3–5 each counted once' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk every path',
        idea: 'For each path, climb from a and b to the LCA and add 1 to every node.',
        code: java`
int l = lca(a, b);
for (int v = a; v != l; v = par[v]) cnt[v]++;
for (int v = b; v != l; v = par[v]) cnt[v]++;
cnt[l]++;`,
        tc: 'O(m · n)',
        sc: 'O(n)',
        why: 'Long paths make each of the m updates cost up to n.',
      },
      {
        level: 'optimal',
        name: 'Four point updates per path, one subtree sweep',
        idea: '+1 at a and b, −1 at lca and parent(lca), then add children into parents in reverse BFS order.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}
${LIFT}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        readTree(n);
        buildLift(n);
        long[] c = new long[n + 1];
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt(), l = lca(a, b);
            c[a]++; c[b]++; c[l]--;
            if (par[l] != 0) c[par[l]]--;
        }
        for (int i = n - 1; i > 0; i--) c[par[order[i]]] += c[order[i]];
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) sb.append(c[v]).append(v == n ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log n)',
        sc: 'O(n log n)',
        why: 'Each path is O(log n) for its LCA plus four additions; the sweep is O(n).',
        gain: 'From walking paths to constant-size marks.',
      },
    ],
    edgeCases: ['a = b: the path is one node; +2 at a, −1 at a and −1 at its parent leaves exactly 1', 'Paths through the root: the LCA has no parent, so skip that −1', 'Reverse BFS order processes children before parents without recursion'],
    related: ['cses-1688', 'cses-1135', 'cses-1138', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-1137',
    gist: 'Each node of a rooted tree has a value. Handle updates to a node’s value and questions about the sum of a node’s whole subtree.',
    example: 'values 4 2 5 2 1; sum of subtree 3 → 8; set node 5 to 3; sum again → 10',
    intuition:
      'Number the nodes in DFS preorder. A subtree is then a block of consecutive numbers: the node itself, followed by all its descendants. So “sum of subtree of v” becomes “sum of positions tin[v] to tin[v] + size[v] − 1” in an array, and a node update is a point update. A Fenwick tree handles both in O(log n).',
    pattern: { name: 'Euler tour flattening plus Fenwick tree', signals: ['Subtree queries on a rooted tree', 'Values change between queries', 'Sums (subtractable)'] },
    dryRun: {
      input: 'tree 1–2, 1–3, 3–4, 3–5',
      steps: [
        { note: 'Preorder: 1, 3, 5, 4, 2 gets positions 1 to 5.', state: 'subtree of 3 = positions 2..4' },
        { note: 'Sum of positions 2..4 = 5 + 1 + 2.', state: '8' },
        { note: 'Set node 5 to 3: add 2 at its position.', state: '' },
        { note: 'Sum again.', state: '10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk the subtree each time',
        idea: 'DFS from s and add every value.',
        code: java`
long sum = 0;
Deque<Integer> st = new ArrayDeque<>(List.of(s));
while (!st.isEmpty()) {
    int v = st.pop();
    sum += val[v];
    for (int c : children[v]) st.push(c);
}`,
        tc: 'O(n) per query',
        sc: 'O(n)',
        why: 'The root’s subtree is the whole tree.',
      },
      {
        level: 'better',
        name: 'Precomputed subtree sums',
        idea: 'Store each subtree’s sum; an update adds the difference to every ancestor.',
        code: java`
// query: return sub[s];
// update: for (v = s; v != 0; v = par[v]) sub[v] += x - val[s];`,
        tc: 'O(1) query, O(depth) update',
        sc: 'O(n)',
        why: 'A deep path makes every update O(n).',
        gain: 'Queries become instant.',
      },
      {
        level: 'optimal',
        name: 'Preorder positions plus Fenwick',
        idea: 'Flatten with tin and size; point update and range sum in O(log n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}
${EULER}

    static long[] bit;
    static int N;

    static void add(int i, long d) { for (; i <= N; i += i & -i) bit[i] += d; }
    static long sum(int i) { long s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] val = new long[n + 1];
        for (int v = 1; v <= n; v++) val[v] = nextInt();
        readTree(n);
        euler(n);
        N = n;
        bit = new long[n + 1];
        for (int v = 1; v <= n; v++) add(tin[v], val[v]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            if (nextInt() == 1) {
                int s = nextInt();
                long x = nextInt();
                add(tin[s], x - val[s]);
                val[s] = x;
            } else {
                int s = nextInt();
                sb.append(sum(tin[s] + size[s] - 1) - sum(tin[s] - 1)).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n)',
        why: 'Both operations touch log n Fenwick cells.',
        gain: 'Balanced: neither queries nor updates depend on the tree’s shape.',
      },
    ],
    edgeCases: ['Sums reach 2·10^14: use long', 'An update sets the value, so add the difference', 'Preorder from an explicit stack keeps every subtree contiguous'],
    related: ['cses-1138', 'cses-1674', 'cses-1648', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-1138',
    gist: 'Each node of a rooted tree has a value. Handle value updates and questions about the sum on the path from the root down to a node.',
    example: 'values 4 2 5 2 1; root-to-4 sum → 11; set node 3 to 2; again → 8',
    intuition:
      'Turn the question around: which nodes does a value of v contribute to? Every node in v’s subtree has v on its root path. In preorder numbering, that subtree is a block, so “add val[v] to the whole block” is a range update. A root-path sum then becomes a single point read. A Fenwick tree over a difference array does range add and point read in O(log n).',
    pattern: { name: 'Euler tour with range add and point query', signals: ['Root-to-node path sums', 'Point updates on node values', 'A node affects exactly its subtree'] },
    dryRun: {
      input: 'preorder 1, 3, 5, 4, 2',
      steps: [
        { note: 'Node 1 adds 4 to positions 1..5, node 3 adds 5 to positions 2..4, and so on.', state: '' },
        { note: 'Read position of 4: 4 (from 1) + 5 (from 3) + 2 (itself).', state: '11' },
        { note: 'Set node 3 to 2: add −3 to positions 2..4.', state: '' },
        { note: 'Read position of 4 again.', state: '8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Climb to the root each time',
        idea: 'Add values while following parents from s up to 1.',
        code: java`
long sum = 0;
for (int v = s; v != 0; v = par[v]) sum += val[v];`,
        tc: 'O(depth) per query',
        sc: 'O(1)',
        why: 'A path-shaped tree makes every query O(n).',
      },
      {
        level: 'optimal',
        name: 'Fenwick range add, point read',
        idea: 'Each node adds its value over [tin, tin + size − 1]; a query is a prefix sum at tin[s].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${TREE}
${EULER}

    static long[] bit;
    static int N;

    static void add(int i, long d) { for (; i <= N; i += i & -i) bit[i] += d; }
    static long prefix(int i) { long s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }
    static void rangeAdd(int l, int r, long d) { add(l, d); if (r + 1 <= N) add(r + 1, -d); }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] val = new long[n + 1];
        for (int v = 1; v <= n; v++) val[v] = nextInt();
        readTree(n);
        euler(n);
        N = n;
        bit = new long[n + 2];
        for (int v = 1; v <= n; v++) rangeAdd(tin[v], tin[v] + size[v] - 1, val[v]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            if (nextInt() == 1) {
                int s = nextInt();
                long x = nextInt();
                rangeAdd(tin[s], tin[s] + size[s] - 1, x - val[s]);
                val[s] = x;
            } else {
                sb.append(prefix(tin[nextInt()])).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n)',
        why: 'Every operation touches about 2 log n Fenwick cells.',
        gain: 'From O(depth) climbs to O(log n), regardless of shape.',
      },
    ],
    edgeCases: ['Sums reach 2·10^14: use long', 'The root’s value reaches every node', 'Setting a value means adding the difference over its subtree'],
    related: ['cses-1137', 'cses-1136', 'cses-1651', '/t/trees'],
    viz: 'traversal',
  },
];
