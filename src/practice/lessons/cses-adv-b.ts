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
    }

    static int nextChar() throws IOException {
        int b = in.read();
        while (b <= ' ') b = in.read();
        return b;
    }`;

const TREAP = java`
    // Implicit treap: a node's position is the size of everything to its left.
    static int[] lc, rc, sz, pr;
    static long[] val, sum;
    static boolean[] rev;
    static int cnt = 0, seed = 0x2545F491;
    static int sl, sr;                                  // the two halves returned by split

    static void init(int n) {
        lc = new int[n + 1]; rc = new int[n + 1]; sz = new int[n + 1]; pr = new int[n + 1];
        val = new long[n + 1]; sum = new long[n + 1]; rev = new boolean[n + 1];
    }

    static int newNode(long v) {
        int t = ++cnt;
        val[t] = sum[t] = v; sz[t] = 1;
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        pr[t] = seed;
        return t;
    }

    static void push(int t) {                           // hand a pending reversal to the children
        if (rev[t]) {
            int x = lc[t]; lc[t] = rc[t]; rc[t] = x;
            rev[lc[t]] ^= true; rev[rc[t]] ^= true;
            rev[t] = false;
        }
    }

    static void upd(int t) {
        sz[t] = 1 + sz[lc[t]] + sz[rc[t]];
        sum[t] = val[t] + sum[lc[t]] + sum[rc[t]];
    }

    // Split t into the first k elements (sl) and the rest (sr).
    static void split(int t, int k) {
        if (t == 0) { sl = sr = 0; return; }
        push(t);
        if (sz[lc[t]] >= k) { split(lc[t], k); lc[t] = sr; upd(t); sr = t; }
        else { split(rc[t], k - sz[lc[t]] - 1); rc[t] = sl; upd(t); sl = t; }
    }

    static int merge(int a, int b) {
        if (a == 0) return b;
        if (b == 0) return a;
        if (pr[a] > pr[b]) { push(a); rc[a] = merge(rc[a], b); upd(a); return a; }
        push(b); lc[b] = merge(a, lc[b]); upd(b); return b;
    }

    static void inorder(int t, StringBuilder sb) {
        int[] st = new int[cnt + 1];
        int sp = 0, cur = t;
        while (cur != 0 || sp > 0) {
            while (cur != 0) { push(cur); st[sp++] = cur; cur = lc[cur]; }
            cur = st[--sp];
            sb.append((char) val[cur]);
            cur = rc[cur];
        }
    }`;

const LOWLINK = java`
    static int n, m;
    static int[] head, to, eid, tin, low, pe;

    // Graph as flat arrays: the edges of v are head[v] .. head[v+1]-1, with neighbour to[] and edge id eid[].
    static void read() throws IOException {
        n = nextInt(); m = nextInt();
        int[] ea = new int[m], eb = new int[m];
        head = new int[n + 1];
        for (int i = 0; i < m; i++) { ea[i] = nextInt() - 1; eb[i] = nextInt() - 1; head[ea[i] + 1]++; head[eb[i] + 1]++; }
        for (int i = 0; i < n; i++) head[i + 1] += head[i];
        to = new int[2 * m]; eid = new int[2 * m];
        int[] pos = head.clone();
        for (int i = 0; i < m; i++) {
            to[pos[ea[i]]] = eb[i]; eid[pos[ea[i]]++] = i;
            to[pos[eb[i]]] = ea[i]; eid[pos[eb[i]]++] = i;
        }
    }`;

export const ADV_B: Lesson[] = [
  {
    id: 'cses-2072',
    gist: 'Apply up to 2·10^5 operations to a string: cut out positions a..b and paste them at the end. Print the final string.',
    example: 'AYBABTU, cut 3..5 (BAB) gives AYTUBAB; cut 3..5 again (TUB) gives AYABTUB.',
    intuition:
      'Cutting a piece out of a plain string moves everything after it, O(n) per operation. An implicit treap is a balanced tree where a node’s position is not stored but counted: it is the number of nodes to its left. With that, “split off the first k characters” and “glue two pieces” are both O(log n). A cut and paste is then two splits and two merges: A | B | C becomes A + C + B.',
    pattern: { name: 'Implicit treap (split and merge by position)', signals: ['Move, cut, insert or reverse ranges of a sequence', 'n and m around 2·10^5', 'Arrays or strings too slow because of shifting'] },
    dryRun: {
      input: 'AYBABTU, cut 3..5',
      steps: [
        { note: 'Split after 2 characters: A = AY, rest = BABTU.', state: 'AY | BABTU' },
        { note: 'Split the rest after 3: B = BAB, C = TU.', state: 'AY | BAB | TU' },
        { note: 'Merge A, C, then B.', state: 'AYTUBAB' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'String building per operation',
        idea: 'Rebuild the string from three substrings.',
        code: java`
s = s.substring(0, a - 1) + s.substring(b) + s.substring(a - 1, b);`,
        tc: 'O(n·m)',
        sc: 'O(n)',
        why: '4·10^10 character copies.',
      },
      {
        level: 'better',
        name: 'Square-root blocks',
        idea: 'Keep the string as a list of blocks of about √n characters; split blocks at the cut points and move whole blocks; rebuild when blocks get too many.',
        code: java`
List<StringBuilder> blocks; // cut at a and b, move the middle blocks to the end, rebuild every √n ops`,
        tc: 'O(m·√n)',
        sc: 'O(n)',
        why: 'Around 10^8 steps with a fiddly rebuild.',
        gain: 'From O(n) to O(√n) per operation.',
      },
      {
        level: 'optimal',
        name: 'Implicit treap',
        idea: 'Two splits and two merges per operation, then one in-order walk.',
        code: java`
import java.io.*;

public class Main {
${READER}
${TREAP}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        init(n);
        int root = 0;
        for (int i = 0; i < n; i++) root = merge(root, newNode(nextChar()));
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            split(root, a - 1); int A = sl, rest = sr;
            split(rest, b - a + 1); int B = sl, C = sr;
            root = merge(merge(A, C), B);
        }
        StringBuilder sb = new StringBuilder();
        inorder(root, sb);
        System.out.println(sb);
    }
}`,
        tc: 'O((n + m) log n) expected',
        sc: 'O(n)',
        why: 'Random priorities keep the tree depth O(log n) with high probability.',
        gain: 'Every operation is a handful of O(log n) splits and merges.',
      },
    ],
    edgeCases: [
      'b = n: the piece is already at the end, nothing changes.',
      'a = 1, b = n: the whole string moves to the end, also no change.',
      'Print with an iterative walk: a recursive one is fine for a balanced tree, but iteration is safer.',
    ],
    related: ['cses-2073', 'cses-2074', '/t/trees'],
  },
  {
    id: 'cses-2073',
    gist: 'Apply up to 2·10^5 reversals of substrings a..b and print the final string.',
    example: 'AYBABTU, reverse 3..4 gives AYABBTU; reverse 4..7 gives AYAUTBB.',
    intuition:
      'Split out the middle piece with an implicit treap, then reversing it means swapping left and right children at every node in it. Doing that right away is O(length), so instead put a “reverse me” flag on the piece’s root. A flag is pushed down one level whenever we visit the node later (in split, merge or the final walk), so each operation costs O(log n). Reversing twice just clears the flag.',
    pattern: { name: 'Implicit treap with a lazy reverse flag', signals: ['Range reversals', 'Lazy propagation on a tree you split and merge', 'Order matters only at the end or at queries'] },
    dryRun: {
      input: 'AYABBTU, reverse 4..7',
      steps: [
        { note: 'Split into AYA | BBTU | (empty).', state: '' },
        { note: 'Flip the flag on the BBTU piece’s root; nothing else moves yet.', state: 'BBTU*' },
        { note: 'Merge back. The final walk pushes the flag down, reading UTBB.', state: 'AYAUTBB' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Reverse in a char array',
        idea: 'Swap from both ends of the range.',
        code: java`
for (int i = a - 1, j = b - 1; i < j; i++, j--) { char t = s[i]; s[i] = s[j]; s[j] = t; }`,
        tc: 'O(n·m)',
        sc: 'O(n)',
        why: 'Up to 2·10^10 swaps.',
      },
      {
        level: 'better',
        name: 'Square-root blocks with reversed flags',
        idea: 'Reverse the order of whole blocks and flag each as reversed; split partial blocks.',
        code: java`
// cut at a and b, reverse the block list between, toggle each block's flag`,
        tc: 'O(m·√n)',
        sc: 'O(n)',
        why: 'Works, with careful rebuilding.',
        gain: 'No per-character work for whole blocks.',
      },
      {
        level: 'optimal',
        name: 'Implicit treap, lazy reverse',
        idea: 'Split, toggle the flag on the middle, merge.',
        code: java`
import java.io.*;

public class Main {
${READER}
${TREAP}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        init(n);
        int root = 0;
        for (int i = 0; i < n; i++) root = merge(root, newNode(nextChar()));
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            split(root, a - 1); int A = sl, rest = sr;
            split(rest, b - a + 1); int B = sl, C = sr;
            rev[B] ^= true;                              // reverse the middle later, lazily
            root = merge(merge(A, B), C);
        }
        StringBuilder sb = new StringBuilder();
        inorder(root, sb);
        System.out.println(sb);
    }
}`,
        tc: 'O((n + m) log n) expected',
        sc: 'O(n)',
        why: 'The flag moves one level per visit, so each operation stays logarithmic.',
        gain: 'A reversal of 10^5 characters costs the same as one of 2.',
      },
    ],
    edgeCases: [
      'a = b: reversing one character changes nothing.',
      'The same range reversed twice clears the flag: XOR, not set.',
      'Always push before reading a node’s children, including in the final walk.',
    ],
    related: ['cses-2072', 'cses-2074', '/t/trees'],
  },
  {
    id: 'cses-2074',
    gist: 'An array gets range reversals mixed with range sum questions. Answer each sum.',
    example: 'For 2 1 3 4 5 3 4 4: sum of 2..4 is 8; reverse 3..6 to get 2 1 3 5 4 3 4 4; sum of 2..4 is now 9.',
    intuition:
      'A Fenwick or segment tree answers sums but can’t reorder elements. An implicit treap can reorder by split and merge, and each node can also keep the sum of its whole subtree. Reversal does not change a piece’s sum, so the lazy reverse flag and the sum live together without any conflict. A sum query is: split out a..b, read its root’s sum, merge back.',
    pattern: { name: 'Implicit treap with subtree aggregates', signals: ['Reorder ranges and also ask range totals', 'Aggregates unaffected by the reorder (sum, min, max)', 'Online mix of updates and queries'] },
    dryRun: {
      input: '2 1 3 4 5 3 4 4; ask 2..4; reverse 3..6; ask 2..4',
      steps: [
        { note: 'Split out 2..4 = (1, 3, 4); its root’s sum is 8.', state: '8' },
        { note: 'Split out 3..6 = (3, 4, 5, 3), flip its flag, merge.', state: '2 1 [3 5 4 3] 4 4' },
        { note: 'Split out 2..4 = (1, 3, 5).', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain array',
        idea: 'Reverse by swapping, sum by looping.',
        code: java`
if (t == 1) reverse(x, a - 1, b - 1);
else { long s = 0; for (int i = a - 1; i < b; i++) s += x[i]; sb.append(s).append('\n'); }`,
        tc: 'O(n·m)',
        sc: 'O(n)',
        why: '2·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Square-root blocks with sums',
        idea: 'Blocks know their sum and a reversed flag; whole blocks answer sums in O(1).',
        code: java`
// sum = partial ends + Σ blockSum over whole blocks; reversal reorders blocks and toggles flags`,
        tc: 'O(m·√n)',
        sc: 'O(n)',
        why: 'Fine in C++, tight in Java.',
        gain: 'Whole blocks are O(1).',
      },
      {
        level: 'optimal',
        name: 'Implicit treap with sums and a lazy reverse',
        idea: 'Split, read or flag the middle, merge.',
        code: java`
import java.io.*;

public class Main {
${READER}
${TREAP}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        init(n);
        int root = 0;
        for (int i = 0; i < n; i++) root = merge(root, newNode(nextInt()));
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) {
            int t = nextInt(), a = nextInt(), b = nextInt();
            split(root, a - 1); int A = sl, rest = sr;
            split(rest, b - a + 1); int B = sl, C = sr;
            if (t == 1) rev[B] ^= true;
            else sb.append(sum[B]).append('\n');        // a reversal never changes a sum
            root = merge(merge(A, B), C);
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log n) expected',
        sc: 'O(n)',
        why: 'Each operation is two splits and two merges.',
        gain: 'Both operation types are logarithmic.',
      },
    ],
    edgeCases: [
      'Sums reach 2·10^14: keep them in long.',
      'Values can be 0; that needs no special case.',
      'The sum is read before merging back, while B is still its own tree.',
    ],
    related: ['cses-2073', 'cses-1648', '/t/trees'],
  },
  {
    id: 'cses-2076',
    gist: 'In a connected road network, list every road whose removal would disconnect some pair of cities (the bridges).',
    example: 'With roads 1–2, 1–4, 2–4, 4–5, 3–5, the triangle 1, 2, 4 survives losing any one road, but 4–5 and 3–5 are bridges.',
    intuition:
      'Run a DFS and record when each node is first reached (tin). For every node also compute low: the earliest tin it can reach by going down the DFS tree and then taking one non-tree edge back up. A tree edge p → v is a bridge exactly when v’s whole subtree can’t climb back to p or above without that edge, which is low[v] > tin[p]. Any other edge lies on a cycle, so removing it keeps everything connected.',
    pattern: { name: 'Tarjan lowlink (bridges)', signals: ['Critical edges or single points of failure', 'Undirected connectivity under one removal', 'One DFS, linear time'] },
    dryRun: {
      input: 'roads 1–2, 1–4, 2–4, 4–5, 3–5',
      steps: [
        { note: 'DFS 1 → 2 → 4 → 5 → 3, tin 1 2 3 4 5.', state: '' },
        { note: '3 and 5 have no back edges: low[3] = 5, low[5] = 4.', state: '' },
        { note: '4 has the back edge to 1: low[4] = 1, and low[2] = 1.', state: '' },
        { note: 'Edge 5–3: low[3] = 5 > tin[5] = 4. Edge 4–5: low[5] = 4 > tin[4] = 3. Others fail the test.', state: '3 5 and 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Remove each edge and check connectivity',
        idea: 'One BFS per edge.',
        code: java`
for (int e = 0; e < m; e++) if (!connectedWithout(e)) bridges.add(e);`,
        tc: 'O(m·(n + m))',
        sc: 'O(n + m)',
        why: 'About 6·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Only tree edges can be bridges',
        idea: 'Build any spanning tree; only its n − 1 edges need the removal test.',
        code: java`
for (int e : spanningTree) if (!connectedWithout(e)) bridges.add(e);`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: 'Still around 3·10^10.',
        gain: 'Non-tree edges are skipped because the tree still connects everything without them.',
      },
      {
        level: 'optimal',
        name: 'One DFS with tin and low',
        idea: 'Iterative DFS; skip the edge you came in by (by edge id), then test low[v] > tin[p] when leaving v.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${LOWLINK}

    public static void main(String[] args) throws IOException {
        read();
        tin = new int[n]; low = new int[n]; pe = new int[n];
        int[] it = new int[n], st = new int[n];
        long[] found = new long[n];
        int cntB = 0, timer = 1;
        for (int s = 0; s < n; s++) {
            if (tin[s] != 0) continue;
            int sp = 0;
            st[sp++] = s; tin[s] = low[s] = timer++; pe[s] = -1; it[s] = head[s];
            while (sp > 0) {
                int v = st[sp - 1];
                if (it[v] < head[v + 1]) {
                    int e = it[v]++, u = to[e];
                    if (eid[e] == pe[v]) continue;       // don't walk back along the same edge
                    if (tin[u] != 0) low[v] = Math.min(low[v], tin[u]);
                    else { tin[u] = low[u] = timer++; pe[u] = eid[e]; it[u] = head[u]; st[sp++] = u; }
                } else {
                    sp--;
                    if (sp > 0) {
                        int p = st[sp - 1];
                        low[p] = Math.min(low[p], low[v]);
                        if (low[v] > tin[p]) {           // v's subtree can't get above v without this edge
                            int a = Math.min(p, v) + 1, b = Math.max(p, v) + 1;
                            found[cntB++] = (long) a * (n + 1) + b;
                        }
                    }
                }
            }
        }
        Arrays.sort(found, 0, cntB);
        StringBuilder sb = new StringBuilder();
        sb.append(cntB).append('\n');
        for (int i = 0; i < cntB; i++) sb.append(found[i] / (n + 1)).append(' ').append(found[i] % (n + 1)).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m), plus sorting the output',
        sc: 'O(n + m)',
        why: 'Each edge is looked at twice.',
        gain: 'Every bridge is found in one pass.',
      },
    ],
    edgeCases: [
      'A tree: every edge is a bridge.',
      'A single cycle: no bridges, print 0.',
      'Skip the parent by edge id, not by parent node, so it stays correct if parallel edges ever appear.',
      'A recursive DFS can overflow the stack on a 10^5 path, so keep it iterative.',
    ],
    related: ['cses-2077', 'cses-1668', '/t/graphs'],
  },
  {
    id: 'cses-2077',
    gist: 'In a connected network, list every city whose removal (with its roads) would disconnect the rest (the articulation points).',
    example: 'With roads 1–2, 1–4, 2–4, 4–5, 3–5: removing 4 cuts {1,2} off from {3,5}, and removing 5 cuts 3 off. So 4 and 5.',
    intuition:
      'Same DFS with tin and low as for bridges. A non-root node p is a cut vertex if some child v can’t climb above p without p: low[v] ≥ tin[p] (≥ now, because reaching p itself doesn’t help when p is removed). The DFS root is special: it is a cut vertex exactly when it has two or more DFS children, since those subtrees can only meet through the root.',
    pattern: { name: 'Tarjan lowlink (articulation points)', signals: ['Critical nodes, single points of failure', 'Removing a vertex, not an edge', 'Same DFS as bridges with ≥ and a root rule'] },
    dryRun: {
      input: 'roads 1–2, 1–4, 2–4, 4–5, 3–5',
      steps: [
        { note: 'DFS 1 → 2 → 4 → 5 → 3, tin 1 2 3 4 5; low 1 1 1 4 5 for nodes 1 2 4 5 3.', state: '' },
        { note: 'Child 3 of 5: low 5 ≥ tin[5] = 4, so 5 is a cut vertex.', state: '{5}' },
        { note: 'Child 5 of 4: low 4 ≥ tin[4] = 3, so 4 is a cut vertex.', state: '{4,5}' },
        { note: 'Child 4 of 2 has low 1 < 2. The root 1 has one DFS child.', state: '4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Remove each city and check',
        idea: 'One BFS per removed node.',
        code: java`
for (int v = 1; v <= n; v++) if (!connectedWithoutNode(v)) cut.add(v);`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: '3·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Recursive lowlink DFS',
        idea: 'The same tin and low idea written as a recursive function.',
        code: java`
static void dfs(int v, int parentEdge) {
    tin[v] = low[v] = ++timer;
    for (int e = head[v]; e < head[v + 1]; e++) {
        if (eid[e] == parentEdge) continue;
        int u = to[e];
        if (tin[u] != 0) low[v] = Math.min(low[v], tin[u]);
        else { dfs(u, eid[e]); low[v] = Math.min(low[v], low[u]); if (low[u] >= tin[v] && parentEdge != -1) cut[v] = true; }
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m), plus recursion depth up to n',
        why: 'Correct, but a path of 10^5 cities overflows Java’s default stack.',
        gain: 'Linear time instead of one search per city.',
      },
      {
        level: 'optimal',
        name: 'One DFS with tin, low and the root rule',
        idea: 'Mark p when low[v] ≥ tin[p] for a child v (p not the root); mark the root if it has ≥ 2 children.',
        code: java`
import java.io.*;

public class Main {
${READER}
${LOWLINK}

    public static void main(String[] args) throws IOException {
        read();
        tin = new int[n]; low = new int[n]; pe = new int[n];
        int[] it = new int[n], st = new int[n];
        boolean[] cut = new boolean[n];
        int timer = 1;
        for (int s = 0; s < n; s++) {
            if (tin[s] != 0) continue;
            int sp = 0, rootChildren = 0;
            st[sp++] = s; tin[s] = low[s] = timer++; pe[s] = -1; it[s] = head[s];
            while (sp > 0) {
                int v = st[sp - 1];
                if (it[v] < head[v + 1]) {
                    int e = it[v]++, u = to[e];
                    if (eid[e] == pe[v]) continue;
                    if (tin[u] != 0) low[v] = Math.min(low[v], tin[u]);
                    else {
                        tin[u] = low[u] = timer++; pe[u] = eid[e]; it[u] = head[u]; st[sp++] = u;
                        if (v == s) rootChildren++;
                    }
                } else {
                    sp--;
                    if (sp > 0) {
                        int p = st[sp - 1];
                        low[p] = Math.min(low[p], low[v]);
                        if (p != s && low[v] >= tin[p]) cut[p] = true;
                    }
                }
            }
            if (rootChildren >= 2) cut[s] = true;
        }
        StringBuilder sb = new StringBuilder();
        int k = 0;
        for (int v = 0; v < n; v++) if (cut[v]) k++;
        sb.append(k).append('\n');
        boolean first = true;
        for (int v = 0; v < n; v++) if (cut[v]) { if (!first) sb.append(' '); sb.append(v + 1); first = false; }
        System.out.println(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'The same single DFS as for bridges.',
        gain: 'Handles cut vertices with no bridges around them.',
      },
    ],
    edgeCases: [
      'n = 2 with one road: removing either city leaves one city, which is still connected, so the answer is 0.',
      'The root needs the children rule, because low[v] ≥ tin[root] is always true.',
      'A node can be found by several children; mark it, don’t count it twice.',
    ],
    related: ['cses-2076', 'cses-1668', '/t/graphs'],
  },
  {
    id: 'cses-2078',
    gist: 'Count the edge subsets of a graph in which every node has even degree, modulo 10^9 + 7.',
    example: 'For a triangle plus an isolated node, only “no edges” and “all three edges” work, so 2.',
    intuition:
      'Think of an edge subset as a vector of m bits. Adding two even-degree subsets with XOR keeps every degree even, so these subsets form a vector space (the cycle space). Its dimension is m − n + c, where c is the number of connected components: a spanning forest has n − c edges, and each of the other edges closes exactly one independent cycle. So the answer is 2^(m − n + c), and all we need is c from a union-find.',
    pattern: { name: 'Count by dimension (linear algebra over XOR)', signals: ['Parity conditions on subsets', 'XOR of two valid choices is valid', 'Answer is a power of 2'] },
    dryRun: {
      input: 'n = 4, edges 1–2, 1–3, 2–3',
      steps: [
        { note: 'Union-find: 1, 2, 3 join; 4 alone. c = 2.', state: 'c = 2' },
        { note: 'Dimension m − n + c = 3 − 4 + 2 = 1.', state: '2^1' },
        { note: 'The two subsets are empty and the whole triangle.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every subset',
        idea: 'Try all 2^m subsets and test every degree.',
        code: java`
for (long mask = 0; mask < (1L << m); mask++) if (allEven(mask)) cnt++;`,
        tc: 'O(2^m · m)',
        sc: 'O(n)',
        why: 'm can be 2·10^5.',
      },
      {
        level: 'better',
        name: 'Gaussian elimination',
        idea: 'Write the n degree-parity equations over m variables and count free variables.',
        code: java`
// rank of the n × m incidence matrix over GF(2); answer = 2^(m - rank)`,
        tc: 'O(n·m·min(n, m) / 64)',
        sc: 'O(n·m / 64)',
        why: 'Correct, but far too big here.',
        gain: 'Shows the answer is 2^(m − rank).',
      },
      {
        level: 'optimal',
        name: 'Rank from union-find',
        idea: 'The incidence matrix has rank n − c, so the answer is 2^(m − n + c).',
        code: java`
import java.io.*;

public class Main {
${READER}

    static int[] parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        int n = nextInt(), m = nextInt();
        parent = new int[n + 1];
        for (int i = 1; i <= n; i++) parent[i] = i;
        int c = n;
        for (int i = 0; i < m; i++) {
            int a = find(nextInt()), b = find(nextInt());
            if (a != b) { parent[a] = b; c--; }
        }
        long e = (long) m - n + c, r = 1, base = 2;
        while (e > 0) { if ((e & 1) == 1) r = r * base % MOD; base = base * base % MOD; e >>= 1; }
        System.out.println(r);
    }
}`,
        tc: 'O(m α(n) + log m)',
        sc: 'O(n)',
        why: 'One pass of unions and one fast power.',
        gain: 'The whole linear algebra collapses to counting components.',
      },
    ],
    edgeCases: [
      'm = 0: only the empty subset, and m − n + c = 0 gives 1.',
      'A forest: no cycles, the answer is 1.',
      'Each component counts in c, including isolated nodes.',
    ],
    related: ['cses-1676', 'cses-2076', '/t/graphs'],
  },
];
