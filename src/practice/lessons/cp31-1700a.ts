import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1700, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1700_A: Lesson[] = [
  {
    id: 'cf-2050F',
    gist: 'For each range query, find the largest m such that every number in the range leaves the same remainder mod m. Print 0 if m can be as large as you like.',
    example: 'Range 14 2 6 → 4 (all leave remainder 2).',
    intuition:
      'Two numbers have the same remainder mod m exactly when m divides their difference. For a whole range it is enough that m divides every difference of neighbours, because any other difference is a sum of those. So the answer is the gcd of |a[i+1] − a[i]| over the range. If all numbers are equal every difference is 0, the gcd is 0, and that is exactly the case where we print 0. Range gcd queries on a fixed array are what a sparse table is for: gcd is idempotent, so two overlapping blocks answer any range in O(1).',
    pattern: { name: 'Same remainder means m divides the differences', signals: ['"Same remainder mod m" for a group of numbers', 'Many range queries on a fixed array', 'An operation that can overlap safely, like gcd, min or max'] },
    dryRun: {
      input: 'a = 5 14 2 6 3, query [2, 4]',
      steps: [
        { note: 'Neighbour differences: |14 − 5| = 9, |2 − 14| = 12, |6 − 2| = 4, |3 − 6| = 3.', state: 'd = 9 12 4 3' },
        { note: 'Range [2, 4] of a uses differences d[2] and d[3] (between positions 2–3 and 3–4).', state: '12, 4' },
        { note: 'gcd(12, 4) = 4.', state: 'answer 4' },
        { note: 'Check: 14, 2 and 6 all leave 2 mod 4.', state: '✓' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every m',
        idea: 'For each query, test m from the largest value downwards.',
        code: java`
// for m = max .. 1: if every a[i] % m in [l, r] is equal, answer m`,
        tc: 'O(q · n · 10⁹)',
        sc: 'O(1)',
        why: 'm can be up to 10⁹.',
      },
      {
        level: 'better',
        name: 'gcd of differences per query',
        idea: 'Loop over the range and fold gcd of neighbour differences.',
        gain: 'Removes the search over m.',
        code: java`
int g = 0;
for (int i = l; i < r; i++) g = gcd(g, Math.abs(a[i + 1] - a[i]));`,
        tc: 'O(q · n · log)',
        sc: 'O(1)',
        why: '4 · 10¹⁰ steps when n and q are both 2 · 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sparse table of gcds',
        idea: 'sp[j][i] = gcd of 2ʲ differences from i. A query uses two overlapping blocks.',
        gain: 'O(1) gcds per query after O(n log n) building.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    static int gcd(int a, int b) { while (b != 0) { int t = a % b; a = b; b = t; } return a; }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), q = nextInt();
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            int len = Math.max(1, n - 1);
            int[] lg = new int[len + 1];
            for (int i = 2; i <= len; i++) lg[i] = lg[i / 2] + 1;
            int[][] sp = new int[lg[len] + 1][len];
            for (int i = 0; i < n - 1; i++) sp[0][i] = Math.abs(a[i + 1] - a[i]);
            for (int j = 1; j <= lg[len]; j++)
                for (int i = 0; i + (1 << j) <= len; i++)
                    sp[j][i] = gcd(sp[j - 1][i], sp[j - 1][i + (1 << (j - 1))]);
            for (int k = 0; k < q; k++) {
                int l = nextInt() - 1, r = nextInt() - 1;
                int ans = 0;
                if (l < r) {
                    int j = lg[r - l];
                    ans = gcd(sp[j][l], sp[j][r - (1 << j)]);
                }
                if (k > 0) out.append(' ');
                out.append(ans);
            }
            out.append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'Fits the limits easily.',
      },
    ],
    edgeCases: ['l = r: a single number works for any m, so print 0.', 'All equal in the range: gcd 0, print 0.', 'gcd(0, x) = x, which makes 0 a safe start.'],
    related: ['cf-1349A', 'cf-1305C', '/t/arrays-hashing'],
  },
  {
    id: 'cf-2041D',
    gist: 'Shortest path from S to T in a grid maze, but you may never take more than three steps in a row in the same direction.',
    example: 'Sample 1: S and T are 9 cells apart along one corridor, and the answer is 15 steps.',
    intuition:
      'Plain BFS on cells fails because arriving at a cell after three steps right is not the same as arriving there after one: the first forbids another step right. So put that memory into the state: (cell, last direction, how many steps in a row). There are at most 4 · 3 such states per cell, every move costs 1, and BFS on this bigger graph gives the true shortest path.',
    pattern: { name: 'BFS on an expanded state', signals: ['Shortest path with unit steps', 'A rule that depends on how you arrived', 'The extra memory is small'] },
    dryRun: {
      input: 'Corridor S . . . . T (5 steps to the right, walls above, open row below)',
      steps: [
        { note: 'Three steps right reach column 3 with count 3.', state: '(c3, R, 3) at 3' },
        { note: 'A fourth right is banned. Step down: (c3 below, D, 1) at 4.', state: 'down' },
        { note: 'Then right once and up once, or similar, to break the run.', state: 'zig-zag' },
        { note: 'BFS explores all such states in order of steps, so the first time T is reached is the minimum.', state: 'first arrival wins' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Remember the whole path',
        idea: 'DFS over all paths, rejecting a fourth step in the same direction.',
        code: java`
// dfs(cell, path) over every simple-or-not path, keep the shortest`,
        tc: 'Exponential',
        sc: 'O(path)',
        why: 'The grid has up to 2 · 10⁵ cells.',
      },
      {
        level: 'better',
        name: 'BFS on (cell, last three directions)',
        idea: 'Store the last three moves in the state.',
        gain: 'Polynomial.',
        code: java`
// state = (cell, d1, d2, d3): 64 states per cell`,
        tc: 'O(64 · n · m)',
        sc: 'O(64 · n · m)',
        why: 'Most of that history is useless: only the current run matters.',
      },
      {
        level: 'optimal',
        name: 'BFS on (cell, direction, run length)',
        idea: 'State index = (cell · 4 + dir) · 3 + run − 1. Moving the same way adds 1 to the run; turning resets it to 1.',
        gain: '12 states per cell.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        char[][] g = new char[n][];
        int s = 0, t = 0;
        for (int i = 0; i < n; i++) {
            g[i] = br.readLine().trim().toCharArray();
            for (int j = 0; j < m; j++) {
                if (g[i][j] == 'S') s = i * m + j;
                if (g[i][j] == 'T') t = i * m + j;
            }
        }
        int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};
        int total = n * m * 12;
        int[] dist = new int[total];
        Arrays.fill(dist, -1);
        int[] queue = new int[total];
        int head = 0, tail = 0;
        int sr = s / m, sc = s % m;
        for (int d = 0; d < 4; d++) {
            int r = sr + dr[d], c = sc + dc[d];
            if (g[r][c] == '#') continue;
            int id = ((r * m + c) * 4 + d) * 3;
            dist[id] = 1;
            queue[tail++] = id;
        }
        int ans = -1;
        while (head < tail) {
            int id = queue[head++];
            int run = id % 3 + 1, dir = id / 3 % 4, cell = id / 12;
            if (cell == t) { ans = dist[id]; break; }
            int r = cell / m, c = cell % m;
            for (int d = 0; d < 4; d++) {
                int nrun = d == dir ? run + 1 : 1;
                if (nrun > 3) continue;
                int nr = r + dr[d], nc = c + dc[d];
                if (g[nr][nc] == '#') continue;
                int nid = ((nr * m + nc) * 4 + d) * 3 + nrun - 1;
                if (dist[nid] == -1) { dist[nid] = dist[id] + 1; queue[tail++] = nid; }
            }
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(12 · n · m)',
        sc: 'O(12 · n · m)',
        why: 'About 2.4 million states.',
      },
    ],
    edgeCases: ['T unreachable: print −1.', 'The border is all walls, so no bounds checks are needed.', 'S next to T: answer 1.'],
    related: ['cses-1193', 'cses-1192', '/t/graphs'],
  },
  {
    id: 'cf-2018C',
    gist: 'A tree rooted at 1. Repeatedly delete leaves until all remaining leaves are at the same depth. Find the fewest deletions.',
    example: 'The first sample tree needs 2 deletions.',
    intuition:
      'Flip it around: choose the final leaf depth D and keep as many vertices as possible. A vertex v can stay only if its depth is at most D (deeper ones must go) and some leaf in its subtree reaches depth D (otherwise its branch dies out above D and leaves a leaf at the wrong depth). Every vertex that passes both tests can stay together. So vertex v is kept for every D in [depth(v), deepest(v)], where deepest(v) is the deepest depth in its subtree. A difference array counts, for each D, how many vertices survive. Answer = n − the best count.',
    pattern: { name: 'Fix the target, count survivors with a difference array', signals: ['"Make all leaves the same depth" or "equalise" with deletions', 'Each element is valid for a contiguous range of targets', 'Minimise removals = maximise what stays'] },
    dryRun: {
      input: 'Edges 1–2, 1–3, 2–4, 2–5, 4–6, 4–7',
      steps: [
        { note: 'Depths: 1:0, 2:1, 3:1, 4:2, 5:2, 6:3, 7:3.', state: 'depth' },
        { note: 'Deepest in each subtree: 1:3, 2:3, 3:1, 4:3, 5:2, 6:3, 7:3.', state: 'deepest' },
        { note: 'D = 3 keeps 1, 2, 4, 6, 7 (3 and 5 die out early): 5 vertices.', state: 'D = 3 → 5' },
        { note: 'No D keeps more, so 7 − 5 = 2 deletions.', state: 'answer 2' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Try every kept subtree',
        idea: 'Enumerate root-containing subtrees and check the leaf depths.',
        code: java`
// for each subset closed under "parent is kept": check all leaves share a depth`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'n reaches 5 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Try every D, count directly',
        idea: 'For each depth D, count vertices with depth ≤ D ≤ deepest.',
        gain: 'Polynomial.',
        code: java`
for (int D = 0; D <= maxDepth; D++) for (int v = 1; v <= n; v++) if (dep[v] <= D && D <= deep[v]) cnt++;`,
        tc: 'O(n · depth)',
        sc: 'O(n)',
        why: 'A path makes this 2.5 · 10¹¹.',
      },
      {
        level: 'optimal',
        name: 'Difference array over D',
        idea: 'Add 1 at depth(v) and subtract 1 after deepest(v); a prefix sum gives the survivors for every D.',
        gain: 'All targets at once in O(n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n];
            Arrays.fill(head, -1);
            for (int i = 0, e = 0; i < n - 1; i++) {
                int u = nextInt(), v = nextInt();
                to[e] = v; nxt[e] = head[u]; head[u] = e++;
                to[e] = u; nxt[e] = head[v]; head[v] = e++;
            }
            int[] order = new int[n], par = new int[n + 1], dep = new int[n + 1], deep = new int[n + 1];
            order[0] = 1;
            for (int i = 0, len = 1; i < len; i++) {
                int x = order[i];
                for (int e = head[x]; e != -1; e = nxt[e]) {
                    int y = to[e];
                    if (y != par[x]) { par[y] = x; dep[y] = dep[x] + 1; order[len++] = y; }
                }
            }
            for (int v = 1; v <= n; v++) deep[v] = dep[v];
            for (int i = n - 1; i > 0; i--) {
                int x = order[i];
                deep[par[x]] = Math.max(deep[par[x]], deep[x]);
            }
            int[] diff = new int[n + 2];
            for (int v = 1; v <= n; v++) { diff[dep[v]]++; diff[deep[v] + 1]--; }
            int best = 0, cur = 0;
            for (int d = 0; d <= n; d++) { cur += diff[d]; best = Math.max(best, cur); }
            out.append(n - best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One BFS, one reverse pass, one prefix sum.',
      },
    ],
    edgeCases: ['All leaves already at one depth: answer 0.', 'A star: every leaf is at depth 1, answer 0.', 'Use an iterative BFS: the tree can be a path of 5 · 10⁵.'],
    related: ['cf-1336A', 'cses-1674', '/t/trees'],
  },
  {
    id: 'cf-2006A',
    gist: 'A rooted tree with 0, 1 and ? on its vertices. A leaf scores if its root-to-leaf string has a nonzero count of "10" minus "01". Iris (maximising) and Dora (minimising) take turns filling in ?s, Iris first. Find the final score.',
    example: 'Root ?, leaves 1, ?, 0, 1 (sample 3) → 1.',
    intuition:
      'In any 0/1 string, "10" and "01" alternate, so their counts differ by at most one, and they differ exactly when the first and last characters differ. So a leaf scores iff its value differs from the root. Middle vertices never matter. If the root is known, the players just fight over the ? leaves: Iris sets one opposite the root, Dora sets one equal, and Iris, moving first, wins ⌈q/2⌉ of them. If the root is ?, and the known leaves are unbalanced, Iris fixes the root against the majority at once and then Dora is first on the ? leaves, so Iris gets ⌊q/2⌋ more. If they are balanced, whoever touches the root or a ? leaf first hands the other player the lead, so both stall on the useless middle ?s; their count decides who is forced to move first.',
    pattern: { name: 'Simplify the score, then count moves in a game', signals: ['Two players alternate filling unknowns', 'The score collapses to a simple condition', 'Parity of "wasted" moves decides who acts first'] },
    dryRun: {
      input: 'Sample 3: values ?1?01 on edges 1–2, 1–3, 2–4, 2–5',
      steps: [
        { note: 'Leaves are 3, 4, 5 with values ?, 0, 1. Vertex 2 (value 1) is a middle vertex.', state: 'c0 = 1, c1 = 1, q = 1' },
        { note: 'Root is ?. Known leaves are balanced (1 and 1).', state: 'balanced' },
        { note: 'Middle ?s: none, so Iris has no stalling move and must act first.', state: 'stall count 0 (even)' },
        { note: 'Score = c0 + ⌊q/2⌋ = 1 + 0 = 1.', state: 'answer 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Full minimax',
        idea: 'Try every order of moves and every value, computing the score at the end.',
        code: java`
// go(state, turn) = max/min over each ? and each value of go(next, other)`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'n reaches 10⁵.',
      },
      {
        level: 'better',
        name: 'Score = leaves differing from the root',
        idea: 'Drop the middle vertices from the game and only reason about the root and the leaves.',
        gain: 'The game becomes small enough to reason about by hand.',
        code: java`
// weight(leaf) != 0  <=>  value(leaf) != value(root)`,
        tc: 'Still a game over q leaves if searched',
        sc: '—',
        why: 'We still need the closed form for who wins each leaf.',
      },
      {
        level: 'optimal',
        name: 'Count leaves and stalling moves',
        idea: 'Count c0, c1, q (? leaves) and u (? middle vertices) and apply the three cases.',
        gain: 'O(n).',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    static byte[] nextToken(int n) throws IOException {
        byte[] s = new byte[n];
        int b = in.read();
        while (b <= ' ') b = in.read();
        for (int i = 0; i < n; i++) { s[i] = (byte) b; b = in.read(); }
        return s;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] deg = new int[n + 1];
            for (int i = 0; i < n - 1; i++) { deg[nextInt()]++; deg[nextInt()]++; }
            byte[] s = nextToken(n);
            int c0 = 0, c1 = 0, q = 0, u = 0;
            for (int v = 2; v <= n; v++) {
                byte ch = s[v - 1];
                if (deg[v] == 1) {
                    if (ch == '0') c0++;
                    else if (ch == '1') c1++;
                    else q++;
                } else if (ch == '?') u++;
            }
            int ans;
            if (s[0] != '?') ans = (s[0] == '0' ? c1 : c0) + (q + 1) / 2;
            else if (c0 != c1) ans = Math.max(c0, c1) + q / 2;
            else ans = c0 + (u % 2 == 1 ? (q + 1) / 2 : q / 2);
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Only degrees and four counters.',
      },
    ],
    edgeCases: ['n = 2: the root is never a leaf, so vertex 2 is the only leaf.', 'No ? at all: just count leaves that differ from the root.', 'Root ? with balanced leaves: the parity of middle ?s decides.'],
    related: ['cf-1336A', '/t/trees', '/t/greedy'],
  },
];
