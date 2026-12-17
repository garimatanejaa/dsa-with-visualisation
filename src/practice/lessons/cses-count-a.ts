import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0' && b <= '9') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }

    static void readRow(byte[] row) throws IOException {
        int b = in.read();
        while (b < 'A') b = in.read();
        for (int j = 0; j < row.length; j++) { row[j] = (byte) b; b = in.read(); }
    }`;

export const COUNT_A: Lesson[] = [
  {
    id: 'cses-3413',
    gist: 'In an n × n grid of letters, count for each letter how many square subgrids are made only of that letter.',
    example: 'A 2 × 2 block of A’s holds five A-squares: four of side 1 and one of side 2.',
    intuition:
      'Count each square at its bottom-right corner. If the largest all-same square ending at a cell has side t, then the squares of side 1, 2, …, t ending there are all valid, so that cell adds exactly t. The largest side is the classic “maximal square” recurrence: one more than the smallest of the three neighbours above, to the left and diagonally, as long as those three cells carry the same letter.',
    pattern: { name: 'Maximal-square DP, counted per corner', signals: ['Count squares with a property that is closed under shrinking', 'A square of side t at a corner means all sides 1..t work', 'Grid up to 3000 × 3000'] },
    dryRun: {
      input: 'AA\nAA (k = 1)',
      steps: [
        { note: 'Row 1: each cell is on the top edge, so the largest square there has side 1.', state: 'dp = 1 1, total 2' },
        { note: 'Row 2, column 1: on the left edge.', state: 'dp = 1, total 3' },
        { note: 'Row 2, column 2: the three neighbours are A with dp 1, 1, 1.', state: 'dp = 1 + min(1,1,1) = 2, total 5' },
        { note: 'Answer for A.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every square',
        idea: 'For every top-left corner and every side, scan all cells.',
        code: java`
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        for (int s = 1; i + s <= n && j + s <= n; s++)
            if (allSame(i, j, s)) cnt[g[i][j] - 'A']++;`,
        tc: 'O(n⁵)',
        sc: 'O(n²)',
        why: 'Even n = 50 is slow.',
      },
      {
        level: 'better',
        name: 'Grow each square by one ring',
        idea: 'For a fixed corner, increase the side and only check the new row and column; stop at the first failure, because a bigger square contains the failed one.',
        code: java`
for (int s = 1; i + s <= n && j + s <= n; s++) {
    if (!newRowAndColumnSame(i, j, s)) break;
    cnt[g[i][j] - 'A']++;
}`,
        tc: 'O(n⁴) worst case (one letter)',
        sc: 'O(n²)',
        why: 'An all-A 3000 grid still means 10^13 steps.',
        gain: 'Early stop uses the “shrinks stay valid” property.',
      },
      {
        level: 'optimal',
        name: 'Rolling maximal-square DP',
        idea: 'dp = 1, or 1 + min(up, left, diagonal) when those three cells share the letter; add dp to that letter. Keep only two rows.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        byte[] up = new byte[n], row = new byte[n];
        int[] prev = new int[n], cur = new int[n];
        long[] cnt = new long[k];
        for (int i = 0; i < n; i++) {
            readRow(row);
            for (int j = 0; j < n; j++) {
                int v = 1;
                if (i > 0 && j > 0 && row[j] == row[j - 1] && row[j] == up[j] && row[j] == up[j - 1])
                    v = 1 + Math.min(Math.min(prev[j], cur[j - 1]), prev[j - 1]);
                cur[j] = v;
                cnt[row[j] - 'A'] += v;
            }
            byte[] tb = up; up = row; row = tb;
            int[] ti = prev; prev = cur; cur = ti;
        }
        StringBuilder sb = new StringBuilder();
        for (long c : cnt) sb.append(c).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Each cell is handled once with three lookups.',
        gain: 'Counting by bottom-right corner turns “how many squares” into “how big is the largest one”.',
      },
    ],
    edgeCases: ['n = 1', 'A letter that never appears prints 0', 'All one letter: about n³/3 squares, so use long', 'Two neighbours with the same letter but the third different gives dp 1'],
    related: ['cses-3414', 'cses-3417', 'cses-1147', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3414',
    gist: 'In an n × n grid of letters, count for each letter how many rectangles (any width and height) are made only of that letter.',
    example: 'A 1 × 3 strip AAA holds six A-rectangles: three of width 1, two of width 2, one of width 3.',
    intuition:
      'Count rectangles at their bottom-right corner. For each column keep h = how many equal letters stand in a vertical run ending in the current row. A rectangle ending at column j and starting at column l can be as tall as the smallest h between l and j, and every height up to that works. So the count at (i, j) is the sum over l of min(h[l..j]) inside the current run of equal letters. That “sum of minimums of all subarrays ending here” is the classic monotonic-stack recurrence.',
    pattern: { name: 'Histogram heights + monotonic stack sum of minimums', signals: ['Count all-good rectangles', 'Fix the bottom row and look at column heights', 'Sum of min over subarrays ending at each index'] },
    dryRun: {
      input: 'AA\nAA (k = 1)',
      steps: [
        { note: 'Row 1: heights 1 1. Ending at column 1: 1. Ending at column 2: 1 + 1 = 2.', state: 'row total 3' },
        { note: 'Row 2: heights 2 2. Ending at column 1: 2. Ending at column 2: min over [1..2] = 2, plus 2 = 4.', state: 'row total 6' },
        { note: 'Add the rows.', state: 'A = 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every rectangle',
        idea: 'Choose two rows and two columns, then scan the inside.',
        code: java`
for (r1) for (r2 >= r1) for (c1) for (c2 >= c1)
    if (allSame(r1, r2, c1, c2)) cnt[g[r1][c1] - 'A']++;`,
        tc: 'O(n⁶)',
        sc: 'O(n²)',
        why: 'Only for tiny grids.',
      },
      {
        level: 'better',
        name: 'Heights, then walk left',
        idea: 'With h known, for each cell walk left while the letter stays the same, keeping a running minimum of h and adding it.',
        code: java`
int mn = Integer.MAX_VALUE;
for (int l = j; l >= 0 && g[i][l] == g[i][j]; l--) {
    mn = Math.min(mn, h[l]);
    cnt[g[i][j] - 'A'] += mn;
}`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'An all-same 3000 grid is 2.7·10^10 steps.',
        gain: 'Turns the 2D check into one running minimum.',
      },
      {
        level: 'optimal',
        name: 'Monotonic stack inside each letter run',
        idea: 'Let p be the nearest column to the left (in the same letter run) with a smaller height. Then acc[j] = acc[p] + h[j] · (j − p). Restart the stack when the letter changes.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        byte[] up = new byte[n], row = new byte[n];
        int[] h = new int[n], st = new int[n];
        long[] acc = new long[n], cnt = new long[k];
        for (int i = 0; i < n; i++) {
            readRow(row);
            for (int j = 0; j < n; j++) h[j] = (i > 0 && row[j] == up[j]) ? h[j] + 1 : 1;
            int top = 0, start = 0;
            for (int j = 0; j < n; j++) {
                if (j > 0 && row[j] != row[j - 1]) { top = 0; start = j; }
                while (top > 0 && h[st[top - 1]] >= h[j]) top--;
                int p = top > 0 ? st[top - 1] : start - 1;
                acc[j] = (top > 0 ? acc[p] : 0) + (long) h[j] * (j - p);
                st[top++] = j;
                cnt[row[j] - 'A'] += acc[j];
            }
            byte[] t = up; up = row; row = t;
        }
        StringBuilder sb = new StringBuilder();
        for (long c : cnt) sb.append(c).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Each column is pushed and popped once per row.',
        gain: 'Reuses the count of the last smaller column instead of walking left.',
      },
    ],
    edgeCases: ['A height must restart at 1 when the letter above differs', 'The stack must restart when the row letter changes', 'All one letter at n = 3000 gives about 2·10^13, so use long'],
    related: ['cses-3413', 'cses-1147', 'cses-1142', '/t/stacks-queues'],
    viz: 'nge',
  },
  {
    id: 'cses-3415',
    gist: 'In an n × n grid that uses the first k letters, count the square subgrids that contain every one of the k letters at least once.',
    example: 'If a square with top-left (i, j) first contains all letters at side 3, then sides 3, 4, … up to the grid edge all count.',
    intuition:
      'Fix the top-left corner. Growing the square only adds cells, so once it contains all letters it keeps them: the answer for that corner is (largest side − smallest good side + 1). The smallest good side is decided by the letter that is farthest away. For one letter c, let d_c be the Chebyshev distance from the corner to the nearest c below and to the right. It follows the same three-neighbour recurrence as the maximal square: 0 on a c, else 1 + min(down, right, diagonal). The smallest good side is 1 + max over c of d_c.',
    pattern: { name: 'Monotone property → smallest good size per corner', signals: ['“Contains all” only gets easier as the square grows', 'Count = maxSide − minGood + 1 per corner', 'k ≤ 26 small enough to loop over letters'] },
    dryRun: {
      input: 'AB\nBA (k = 2), corner (1,1)',
      steps: [
        { note: 'Nearest A from (1,1) is itself.', state: 'd_A = 0' },
        { note: 'Nearest B is (1,2) or (2,1), one step away.', state: 'd_B = 1' },
        { note: 'Smallest good side = 1 + max(0, 1) = 2, and the largest side here is 2.', state: 'adds 1' },
        { note: 'The other corners only fit side 1 and hold one letter.', state: 'answer 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every square',
        idea: 'Enumerate corner and side and collect the letters inside.',
        code: java`
for (i) for (j) for (s)
    if (distinctLetters(i, j, s) == k) ans++;`,
        tc: 'O(n⁵)',
        sc: 'O(n²)',
        why: 'Far too slow for 3000.',
      },
      {
        level: 'better',
        name: 'Prefix counts + binary search on the side',
        idea: 'Build a 2D prefix count for each letter; for each corner binary search the smallest side where every letter count is positive.',
        code: java`
int lo = 1, hi = maxSide;          // find first side with all k letters
while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (hasAll(i, j, mid)) hi = mid; else lo = mid + 1;
}`,
        tc: 'O(n² · k · log n)',
        sc: 'O(k · n²)',
        why: 'k prefix tables of 9·10^6 ints need almost 1 GB.',
        gain: 'Uses the monotone property to skip sizes.',
      },
      {
        level: 'optimal',
        name: 'Per-letter distance DP, bottom-up',
        idea: 'Go from the last row up, keeping one rolling row per letter of d_c. For each cell take the max over letters, then add max(0, maxSide − (max + 1) + 1).',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        byte[][] g = new byte[n][n];
        for (int i = 0; i < n; i++) readRow(g[i]);
        final int INF = 1 << 20;
        int[][] cur = new int[k][n + 1], nxt = new int[k][n + 1];
        for (int[] a : nxt) java.util.Arrays.fill(a, INF);
        int[] best = new int[n];
        long ans = 0;
        for (int i = n - 1; i >= 0; i--) {
            byte[] row = g[i];
            java.util.Arrays.fill(best, 0);
            for (int c = 0; c < k; c++) {
                int[] cc = cur[c], nc = nxt[c];
                byte ch = (byte) ('A' + c);
                cc[n] = INF;
                for (int j = n - 1; j >= 0; j--) {
                    int v;
                    if (row[j] == ch) v = 0;
                    else {
                        v = Math.min(Math.min(nc[j], cc[j + 1]), nc[j + 1]) + 1;
                        if (v > INF) v = INF;
                    }
                    cc[j] = v;
                    if (v > best[j]) best[j] = v;
                }
            }
            for (int j = 0; j < n; j++) {
                int maxSide = Math.min(n - i, n - j), side = best[j] + 1;
                if (side <= maxSide) ans += maxSide - side + 1;
            }
            int[][] t = cur; cur = nxt; nxt = t;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(k · n²)',
        sc: 'O(n² + k · n)',
        why: 'About 2·10^8 simple steps for n = 3000, k = 26, and only rolling rows per letter.',
        gain: 'Replaces counting tables with “distance to the nearest letter”, which needs no extra grid.',
      },
    ],
    edgeCases: ['A letter that never appears makes the answer 0', 'k = 1: every square counts', 'Cap the distance so INF + 1 never overflows', 'Corners near the bottom-right edge may have no good side'],
    related: ['cses-3416', 'cses-3413', 'cses-1652', '/t/sliding-window'],
  },
  {
    id: 'cses-3416',
    gist: 'In an n × n grid (n ≤ 500) using the first k letters, count the rectangles that contain all k letters.',
    example: 'With rows fixed, a column range qualifies when the letters seen in those columns cover all k letters.',
    intuition:
      'Fix the top and bottom rows. Each column then becomes one bitmask of the letters it holds between those rows, and adding the bottom row only ORs in one letter per column. Now it is a 1D problem: count column ranges whose OR is the full mask. OR only grows when the range grows, so two pointers work: for each left end find the first right end where the OR becomes full; every longer range also counts. The only snag is removing a column from an OR, which a sliding window cannot do directly, so use the two-stack queue trick: keep suffix ORs for the front part and a running OR for the back part.',
    pattern: { name: 'Fix two rows → 1D two pointers on an OR window', signals: ['Rectangles with n ≤ 500 suggest O(n³)', 'Property is monotone in the range', 'OR (or gcd, min) is not invertible: use a two-stack queue'] },
    dryRun: {
      input: 'rows fixed, column masks {A}, {B}, {A}, k = 2',
      steps: [
        { note: 'Left 1: add column 1 → {A}, add column 2 → {A,B} full at right 2.', state: 'ranges [1,2], [1,3] → +2' },
        { note: 'Remove column 1. Window [2,2] = {B}; add column 3 → full.', state: 'range [2,3] → +1' },
        { note: 'Remove column 2. Window [3,3] = {A}; no more columns.', state: 'stop' },
        { note: 'Total for this pair of rows.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every rectangle with a set',
        idea: 'Enumerate both row and column pairs and collect the letters.',
        code: java`
for (r1) for (r2) for (c1) for (c2)
    if (distinct(r1, r2, c1, c2) == k) ans++;`,
        tc: 'O(n⁶)',
        sc: 'O(n²)',
        why: 'Hopeless at 500.',
      },
      {
        level: 'better',
        name: 'Fix rows and left column, grow right',
        idea: 'Keep column masks for the row pair; from each left column OR masks to the right until full, then add n − right.',
        code: java`
for (int l = 0; l < n; l++) {
    int or = 0, r = l;
    while (r < n && or != full) or |= m[r++];
    if (or == full) ans += n - r + 1;
}`,
        tc: 'O(n⁴)',
        sc: 'O(n)',
        why: '6·10^10 at n = 500.',
        gain: 'The column masks reduce each rectangle check to one OR.',
      },
      {
        level: 'optimal',
        name: 'Two pointers with a two-stack OR queue',
        idea: 'Move the right end forward only. When the front stack is empty, rebuild suffix ORs of the current window; the window OR is suffix[l] | backOr.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        byte[][] g = new byte[n][n];
        for (int i = 0; i < n; i++) readRow(g[i]);
        int full = (1 << k) - 1;
        int[] m = new int[n], suf = new int[n];
        long ans = 0;
        for (int r1 = 0; r1 < n; r1++) {
            java.util.Arrays.fill(m, 0);
            for (int r2 = r1; r2 < n; r2++) {
                byte[] row = g[r2];
                int all = 0;
                for (int j = 0; j < n; j++) { m[j] |= 1 << (row[j] - 'A'); all |= m[j]; }
                if (all != full) continue;
                int r = 0, mid = 0, back = 0;
                for (int l = 0; l < n; l++) {
                    while (r < n && ((l < mid ? suf[l] : 0) | back) != full) back |= m[r++];
                    if (((l < mid ? suf[l] : 0) | back) != full) break;
                    ans += n - r + 1;
                    if (l >= mid) {                      // front empty: move window to front
                        for (int i = r - 1; i >= l; i--) suf[i] = m[i] | (i + 1 < r ? suf[i + 1] : 0);
                        mid = r;
                        back = 0;
                    }
                }
            }
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Each column enters the back stack and the front stack once per row pair: about 2·10^8 cheap steps.',
        gain: 'Gets two-pointer speed on OR, which cannot be undone by subtraction.',
      },
    ],
    edgeCases: ['k = 1: every rectangle counts, (n(n+1)/2)² in total', 'Skip a row pair at once if all columns together miss a letter', 'When the window is empty the back OR must be 0'],
    related: ['cses-3415', 'cses-3405', 'cses-1660', '/t/two-pointers'],
    viz: 'window',
  },
  {
    id: 'cses-3417',
    gist: 'For each letter, count the square subgrids whose border cells (the outer ring) all have that letter. The inside can be anything.',
    example: 'A ring of B’s around one A is a valid B-square of side 3 even though its centre is A.',
    intuition:
      'A square of side s with top-left p and bottom-right q (both on the same diagonal) is valid exactly when the top and left edges run far enough from p and the bottom and right edges run far enough back from q. So give each cell a = min(run right, run down) and b = min(run left, run up). On one diagonal, the pair p ≤ q works when q − p < a[p] and q − p < b[q]. Walk the diagonal with q, keep the p’s whose reach a[p] still covers q in a Fenwick tree, and ask how many of them sit inside the last b[q] positions.',
    pattern: { name: 'Corner runs + pair counting on diagonals with a Fenwick tree', signals: ['Validity splits into a condition on the start and one on the end', 'Count pairs (p, q) with q < p + a[p] and p > q − b[q]', 'Offline sweep: activate, expire, range-count'] },
    dryRun: {
      input: 'BBB\nBAB\nBBB, main diagonal',
      steps: [
        { note: 'Runs: (1,1) has a = 3; the centre A has a = b = 1; (3,3) has b = 3.', state: 'a = [3,1,1], b = [1,1,3]' },
        { note: 'q = 1: active {1}, window last 1 → (1,1).', state: 'B +1' },
        { note: 'q = 2 (letter A): active {1,2}, window last 1 → (2,2).', state: 'A +1' },
        { note: 'q = 3: p = 2 expired (2 + 1 ≤ 3); active {1,3}, window last 3 → p = 1 and 3.', state: 'B +2 (side 1 and side 3)' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check each border',
        idea: 'Enumerate corner and side, then walk the four edges.',
        code: java`
for (i) for (j) for (s)
    if (borderSame(i, j, s)) cnt[g[i][j] - 'A']++;`,
        tc: 'O(n⁴)',
        sc: 'O(n²)',
        why: '8·10^13 at n = 3000.',
      },
      {
        level: 'better',
        name: 'Runs, then try every side',
        idea: 'With a and b precomputed, a square is one O(1) check; still every side is tried.',
        code: java`
for (int s = 1; s <= a[i][j]; s++)
    if (b[i + s - 1][j + s - 1] >= s) cnt[g[i][j] - 'A']++;`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Up to 9·10^9 checks for one-letter grids.',
        gain: 'The O(1) border test is the key fact the optimal sweep reuses.',
      },
      {
        level: 'optimal',
        name: 'Sweep each diagonal with a Fenwick tree',
        idea: 'At step q: drop every p with p + a[p] = q, add q, then count active p in (q − b[q], q]. Every counted p has the same letter as q.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static int[] fen;
    static int m;

    static void add(int i, int v) { for (i++; i <= m; i += i & -i) fen[i] += v; }
    static int sum(int i) { int s = 0; for (i++; i > 0; i -= i & -i) s += fen[i]; return s; }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        byte[][] g = new byte[n][n];
        for (int i = 0; i < n; i++) readRow(g[i]);
        short[] a = new short[n * n], b = new short[n * n];
        int[] run = new int[n];
        for (int i = n - 1; i >= 0; i--) {              // a = min(run right, run down)
            int r = 0;
            for (int j = n - 1; j >= 0; j--) {
                r = (j < n - 1 && g[i][j] == g[i][j + 1]) ? r + 1 : 1;
                run[j] = (i < n - 1 && g[i][j] == g[i + 1][j]) ? run[j] + 1 : 1;
                a[i * n + j] = (short) Math.min(r, run[j]);
            }
        }
        for (int i = 0; i < n; i++) {                   // b = min(run left, run up)
            int r = 0;
            for (int j = 0; j < n; j++) {
                r = (j > 0 && g[i][j] == g[i][j - 1]) ? r + 1 : 1;
                run[j] = (i > 0 && g[i][j] == g[i - 1][j]) ? run[j] + 1 : 1;
                b[i * n + j] = (short) Math.min(r, run[j]);
            }
        }
        long[] cnt = new long[k];
        fen = new int[n + 1];
        int[] head = new int[n + 1], next = new int[n];
        for (int d = -(n - 1); d <= n - 1; d++) {
            int i0 = Math.max(0, -d), j0 = Math.max(0, d);
            m = n - Math.abs(d);
            java.util.Arrays.fill(fen, 0, m + 1, 0);
            java.util.Arrays.fill(head, 0, m + 1, -1);
            for (int t = 0; t < m; t++) {
                for (int p = head[t]; p != -1; p = next[p]) add(p, -1);
                int cell = (i0 + t) * n + (j0 + t);
                int expire = t + a[cell];
                if (expire < m) { next[t] = head[expire]; head[expire] = t; }
                add(t, 1);
                int lo = t - b[cell];
                cnt[g[i0 + t][j0 + t] - 'A'] += sum(t) - (lo >= 0 ? sum(lo) : 0);
            }
        }
        StringBuilder sb = new StringBuilder();
        for (long c : cnt) sb.append(c).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n² log n)',
        sc: 'O(n²)',
        why: 'Each cell is added, removed and queried once on its diagonal.',
        gain: 'Turns a search over sides into counting points in a range.',
      },
    ],
    edgeCases: ['Side 1 squares always count', 'Expire p before the query at q = p + a[p]', 'Run lengths up to 3000 fit in short', 'All one letter: n(n+1)(2n+1)/6 squares'],
    related: ['cses-3418', 'cses-3413', 'cses-1648', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3418',
    gist: 'For each letter, count the rectangles (n ≤ 500) whose outer border cells all have that letter.',
    example: 'A 3 × 4 ring of C’s counts as one C-rectangle whatever is inside.',
    intuition:
      'Fix the top row r1 and bottom row r2. A column can serve as a side only if its vertical run of equal letters from r1 reaches r2. Between a left side l and a right side r, the top and bottom edges must be unbroken, which means both horizontal runs starting at column l reach column r. So for each usable left column the right side can be any usable column inside a window of width min(runTop[l], runBottom[l]). A prefix count of usable columns answers that in O(1).',
    pattern: { name: 'Fix two rows, prefix-count usable columns', signals: ['n ≤ 500 allows O(n³)', 'Border conditions split into “sides” and “edges”', 'Count valid partners inside a window'] },
    dryRun: {
      input: 'AAA\nABA\nAAA, rows 1..3',
      steps: [
        { note: 'Height 3: columns whose down run from row 1 reaches row 3 are 1 and 3.', state: 'usable = {1, 3}' },
        { note: 'Left = 1: top run from (1,1) is 3, bottom run is 3 → window columns 1..3.', state: 'usable in window: 1, 3 → +2' },
        { note: 'Left = 3: window is only column 3.', state: '+1' },
        { note: 'These are the 3 × 1 strips and the full 3 × 3 ring.', state: 'A +3 for this pair' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every border',
        idea: 'Enumerate all rectangles and walk their four edges.',
        code: java`
for (r1) for (r2) for (c1) for (c2)
    if (borderSame(r1, r2, c1, c2)) cnt[g[r1][c1] - 'A']++;`,
        tc: 'O(n⁵)',
        sc: 'O(n²)',
        why: 'Too slow at 500.',
      },
      {
        level: 'better',
        name: 'Runs + every column pair',
        idea: 'Precompute right and down runs so each rectangle is an O(1) check.',
        code: java`
if (D[r1][l] >= h && D[r1][r] >= h && R[r1][l] > r - l && R[r2][l] > r - l)
    cnt[g[r1][l] - 'A']++;`,
        tc: 'O(n⁴)',
        sc: 'O(n²)',
        why: '1.5·10^10 checks.',
        gain: 'All four edges become two run lookups each.',
      },
      {
        level: 'optimal',
        name: 'Prefix count of usable sides',
        idea: 'For each row pair build pref over usable columns; each usable left column adds pref[min(n, l + w)] − pref[l]. Stop growing r2 once no column is usable.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        byte[][] g = new byte[n][n];
        for (int i = 0; i < n; i++) readRow(g[i]);
        int[][] R = new int[n][n], D = new int[n][n];
        for (int i = n - 1; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                R[i][j] = (j < n - 1 && g[i][j] == g[i][j + 1]) ? R[i][j + 1] + 1 : 1;
                D[i][j] = (i < n - 1 && g[i][j] == g[i + 1][j]) ? D[i + 1][j] + 1 : 1;
            }
        long[] cnt = new long[k];
        int[] pref = new int[n + 1];
        for (int r1 = 0; r1 < n; r1++) {
            for (int r2 = r1; r2 < n; r2++) {
                int h = r2 - r1 + 1;
                boolean any = false;
                for (int j = 0; j < n; j++) {
                    boolean ok = D[r1][j] >= h;
                    any |= ok;
                    pref[j + 1] = pref[j] + (ok ? 1 : 0);
                }
                if (!any) break;
                for (int l = 0; l < n; l++) {
                    if (D[r1][l] < h) continue;
                    int w = Math.min(R[r1][l], R[r2][l]);
                    cnt[g[r1][l] - 'A'] += pref[Math.min(n, l + w)] - pref[l];
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (long c : cnt) sb.append(c).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'About 1.25·10^8 steps for n = 500.',
        gain: 'Counts all right sides for a left side at once.',
      },
    ],
    edgeCases: ['Height 1 and width 1 rectangles count (the whole strip is border)', 'Usable columns already share the top-left letter, so no extra letter check is needed', 'All one letter: (n(n+1)/2)²'],
    related: ['cses-3417', 'cses-3414', 'cses-1147', '/t/arrays-hashing'],
  },
];
