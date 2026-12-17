import { java } from '../../content/util';
import type { Lesson } from './types';

export const DP_B: Lesson[] = [
  {
    id: 'cses-2413',
    gist: 'Count the ways to build a tower 2 blocks wide and n tall from rectangular blocks of any integer size, modulo 10^9 + 7 (up to 100 queries, n up to 10^6).',
    example: 'n = 2 → 8, n = 6 → 2864',
    intuition:
      'Build the tower one row at a time and look only at the top row. Either the two columns are separate there (two blocks side by side), or one wide block spans both. Call the counts a(n) and b(n). Going up a row, a wide block can be extended or closed and a new one started; two separate blocks can each be extended or closed independently, which gives four options, or both can close and a wide block start. That gives a(n + 1) = 4a(n) + b(n) and b(n + 1) = a(n) + 2b(n), with a(1) = b(1) = 1.',
    pattern: { name: 'DP on the shape of the top row', signals: ['Tilings counted row by row', 'Only the boundary state matters', 'A few states with fixed transitions'] },
    dryRun: {
      input: 'n = 1 → 2',
      steps: [
        { note: 'n = 1: a = 1 (two 1×1 blocks), b = 1 (one 2×1 block).', state: 'total 2' },
        { note: 'n = 2: a = 4 · 1 + 1 = 5, b = 1 + 2 · 1 = 3.', state: 'total 8' },
        { note: 'n = 3: a = 23, b = 11.', state: 'total 34' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain recursion on the top-row state',
        idea: 'Count towers of height n ending separate or joined, without remembering results.',
        code: java`
long ways(int n, boolean joined) {
    if (n == 1) return 1;
    if (joined) return ways(n - 1, false) + 2 * ways(n - 1, true);
    return 4 * ways(n - 1, false) + ways(n - 1, true);
}
// answer = ways(n, false) + ways(n, true)`,
        tc: 'O(5^n)',
        sc: 'O(n)',
        why: 'The same heights are recomputed exponentially often.',
      },
      {
        level: 'optimal',
        name: 'Precompute both states up to the largest n',
        idea: 'Fill a and b once, answer each query in O(1).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        int[] qs = new int[t];
        int max = 1;
        for (int i = 0; i < t; i++) { qs[i] = Integer.parseInt(br.readLine().trim()); max = Math.max(max, qs[i]); }
        final long MOD = 1_000_000_007L;
        long[] a = new long[max + 1], b = new long[max + 1];
        a[1] = 1; b[1] = 1;
        for (int i = 1; i < max; i++) {
            a[i + 1] = (4 * a[i] + b[i]) % MOD;
            b[i + 1] = (a[i] + 2 * b[i]) % MOD;
        }
        StringBuilder sb = new StringBuilder();
        for (int n : qs) sb.append((a[n] + b[n]) % MOD).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(max n + t)',
        sc: 'O(max n)',
        why: 'One linear pass serves all queries.',
        gain: 'Two numbers per height summarise every tower, so nothing is recounted.',
      },
    ],
    edgeCases: ['n = 1 has exactly 2 towers.', 'Reduce mod 10^9 + 7 at every step.', 'Mirror images count as different towers, which the counts already include.'],
    related: ['cses-1633', 'cses-2181', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3403',
    gist: 'Given two arrays (up to 1000 each), print the length of their longest common subsequence and one such subsequence.',
    example: '3 1 3 2 7 4 8 2 and 6 5 1 2 3 4 → 3 (for example 1 3 4)',
    intuition:
      'Let dp[i][j] be the LCS length of the first i elements of A and the first j of B. If A[i] = B[j], the best uses that pair: dp[i − 1][j − 1] + 1. Otherwise one of them is unused: max(dp[i − 1][j], dp[i][j − 1]). To print a subsequence, walk back from (n, m): on a match take the element and step diagonally, otherwise step towards the larger neighbour.',
    pattern: { name: 'Two-sequence DP with reconstruction', signals: ['Longest common subsequence', 'Table over prefixes of both inputs', 'Walk back through the table to rebuild the answer'] },
    dryRun: {
      input: 'A = 3 1 3 2 7 4 8 2, B = 6 5 1 2 3 4',
      steps: [
        { note: 'dp[2][3] = 1: the 1s match.', state: '' },
        { note: 'dp[4][4] = 2: the 2s match after the 1s.', state: '' },
        { note: 'dp[8][6] = 3; walking back from the end collects 4, 3, 1. Reversed, that is 1 3 4, another valid answer.', state: '1 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursion without memo',
        idea: 'lcs(i, j) tries skipping either side when the elements differ.',
        code: java`
int lcs(int[] a, int[] b, int i, int j) {
    if (i == 0 || j == 0) return 0;
    if (a[i - 1] == b[j - 1]) return 1 + lcs(a, b, i - 1, j - 1);
    return Math.max(lcs(a, b, i - 1, j), lcs(a, b, i, j - 1));
}`,
        tc: 'O(2^(n + m))',
        sc: 'O(n + m)',
        why: 'Overlapping subproblems blow up.',
      },
      {
        level: 'optimal',
        name: 'Prefix table plus backtrack',
        idea: 'Fill dp bottom-up, then trace one optimal path.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = new int[n + 1], b = new int[m + 1];
        st = new StringTokenizer(br.readLine());
        for (int i = 1; i <= n; i++) a[i] = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        for (int j = 1; j <= m; j++) b[j] = Integer.parseInt(st.nextToken());
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= m; j++)
                dp[i][j] = a[i] == b[j] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        int len = dp[n][m];
        int[] seq = new int[len];
        int i = n, j = m, k = len;
        while (i > 0 && j > 0) {
            if (a[i] == b[j]) { seq[--k] = a[i]; i--; j--; }
            else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
            else j--;
        }
        StringBuilder sb = new StringBuilder().append(len).append('\n');
        for (int t = 0; t < len; t++) sb.append(seq[t]).append(t == len - 1 ? "" : " ");
        System.out.println(sb);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m)',
        why: 'About 10^6 cells.',
        gain: 'Each pair of prefixes is solved once, and the table also tells you how to rebuild the answer.',
      },
    ],
    edgeCases: ['No common element: print 0 and an empty second line.', 'Taking a match when A[i] = B[j] is always safe for the length.', 'Any LCS is accepted, so the tie rule in the walk back can be either way.'],
    related: ['cses-1639', 'cses-1145', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3359',
    gist: 'In an n × n grid of letters (n up to 3000), move from the top-left to the bottom-right only right or down. Print the smallest string any path can spell.',
    example: 'AACA / BABC / ABDA / AACA → AAABACA',
    intuition:
      'Every path has the same length, and its k-th letter comes from the k-th anti-diagonal (cells with r + c = k). So decide the answer one diagonal at a time. Keep the set of cells on the current diagonal that some smallest-so-far path can reach. On the next diagonal, look at the cells reachable from that set, take the smallest letter among them, and keep only the cells with that letter. Comparing whole strings is never needed.',
    pattern: { name: 'Layer-by-layer greedy over diagonals', signals: ['Lexicographically smallest path', 'All paths have equal length', 'Keep every tied candidate, not just one'] },
    dryRun: {
      input: 'AACA / BABC / ABDA / AACA',
      steps: [
        { note: 'Diagonal 0: A. Diagonal 1: (0,1) = A, (1,0) = B → keep (0,1).', state: 'AA' },
        { note: 'Diagonal 2: from (0,1) reach C and A → keep (1,1).', state: 'AAA' },
        { note: 'Continue: B, A, C, A.', state: 'AAABACA' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Best string for every cell',
        idea: 'best[r][c] = letter + min(best from the right cell, best from the cell below).',
        code: java`
String smallest(char[][] g) {
    int n = g.length;
    String[][] best = new String[n][n];
    for (int r = n - 1; r >= 0; r--)
        for (int c = n - 1; c >= 0; c--) {
            String tail = null;
            if (r + 1 < n) tail = best[r + 1][c];
            if (c + 1 < n && (tail == null || best[r][c + 1].compareTo(tail) < 0)) tail = best[r][c + 1];
            best[r][c] = g[r][c] + (tail == null ? "" : tail);
        }
    return best[0][0];
}`,
        tc: 'O(n³)',
        sc: 'O(n³)',
        why: 'Strings of length 2n at every cell.',
      },
      {
        level: 'optimal',
        name: 'Keep the minimal frontier on each diagonal',
        idea: 'Mark reachable cells, pick the smallest letter, keep only those cells.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        char[][] g = new char[n][];
        for (int i = 0; i < n; i++) g[i] = br.readLine().trim().toCharArray();
        boolean[] cur = new boolean[n], next = new boolean[n];
        cur[0] = true;
        StringBuilder sb = new StringBuilder().append(g[0][0]);
        for (int d = 1; d <= 2 * n - 2; d++) {
            int lo = Math.max(0, d - n + 1), hi = Math.min(n - 1, d);
            char best = '[';
            for (int r = lo; r <= hi; r++) {
                boolean reach = (r <= d - 1 && cur[r]) || (r > 0 && cur[r - 1]);
                next[r] = reach;
                if (reach && g[r][d - r] < best) best = g[r][d - r];
            }
            for (int r = 0; r < n; r++) cur[r] = false;
            for (int r = lo; r <= hi; r++) cur[r] = next[r] && g[r][d - r] == best;
            sb.append(best);
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n²) for the grid',
        why: 'Each cell is looked at once.',
        gain: 'Ties are kept as a set of cells, so the answer is built one letter at a time with no string comparisons.',
      },
    ],
    edgeCases: ['n = 1: the answer is the single letter.', 'Keep every tied cell; dropping one can lose a smaller letter later.', 'cur[r] from the previous diagonal means cell (r, d − 1 − r); check its row range before using it.'],
    related: ['cses-1638', 'cses-1639', '/t/greedy'],
  },
  {
    id: 'cses-1140',
    gist: 'n projects each have a start day, end day and reward. You can work on one project per day. Find the largest total reward.',
    example: '(2,4,4) (3,6,6) (6,8,2) (5,7,3) → 7',
    intuition:
      'Sort projects by end day. dp[i] is the best reward using only the first i projects. For project i you either skip it (dp[i − 1]) or take it, and then the previous projects you may keep are exactly those ending before its start day. Because the list is sorted by end, those form a prefix, found by binary search: dp[i] = max(dp[i − 1], reward + dp[j]).',
    pattern: { name: 'Weighted interval scheduling', signals: ['Intervals with weights, no overlap', 'Sort by end time', 'Binary search the last compatible interval'] },
    dryRun: {
      input: 'sorted by end: (2,4,4) (3,6,6) (5,7,3) (6,8,2)',
      steps: [
        { note: 'dp = 4 after (2,4,4); (3,6,6) overlaps, take it alone → 6.', state: 'dp 4, 6' },
        { note: '(5,7,3): compatible prefix ends before day 5 → (2,4,4): 4 + 3 = 7.', state: 'dp 7' },
        { note: '(6,8,2): prefix before day 6 is (2,4,4): 4 + 2 = 6 < 7.', state: 'answer 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset',
        idea: 'Check each subset for overlaps and sum the rewards.',
        code: java`
long best(int[][] p) {
    int n = p.length;
    long best = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        boolean ok = true;
        long sum = 0;
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) {
            sum += p[i][2];
            for (int j = i + 1; j < n; j++)
                if ((mask >> j & 1) == 1 && p[i][0] <= p[j][1] && p[j][0] <= p[i][1]) ok = false;
        }
        if (ok) best = Math.max(best, sum);
    }
    return best;
}`,
        tc: 'O(2^n · n²)',
        sc: 'O(1)',
        why: 'Only for about 20 projects.',
      },
      {
        level: 'optimal',
        name: 'Sort by end, DP with binary search',
        idea: 'dp[i + 1] = max(dp[i], p_i + dp[number of projects ending before start_i]).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[][] p = new int[n][3];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            for (int k = 0; k < 3; k++) p[i][k] = Integer.parseInt(st.nextToken());
        }
        Arrays.sort(p, (x, y) -> Integer.compare(x[1], y[1]));
        int[] ends = new int[n];
        for (int i = 0; i < n; i++) ends[i] = p[i][1];
        long[] dp = new long[n + 1];
        for (int i = 0; i < n; i++) {
            int lo = 0, hi = i;
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (ends[mid] < p[i][0]) lo = mid + 1; else hi = mid;
            }
            dp[i + 1] = Math.max(dp[i], dp[lo] + p[i][2]);
        }
        System.out.println(dp[n]);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'A sort and one binary search per project.',
        gain: 'Sorting by end turns the compatible projects into a prefix, so one lookup replaces a scan.',
      },
    ],
    edgeCases: ['A project ending on day d and one starting on day d overlap, so use end < start.', 'Rewards sum past 2^31: use long.', 'Equal end days need no special tie rule.'],
    related: ['cses-1629', 'cses-1632', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1653',
    gist: 'n people (n up to 20) with known weights take an elevator with capacity x. Find the fewest rides.',
    example: 'x = 10, weights 4 8 6 1 → 2',
    intuition:
      'With n ≤ 20, think about the set of people already sent up. For each set, store the best state: fewest rides, and among those the least weight in the last ride. To build a set, pick the person who boarded last: if they fit in the last ride of the smaller set, add them to it; otherwise they start a new ride. Taking the best over all choices gives an exact answer, because any order of boarding is tried.',
    pattern: { name: 'Bitmask DP over subsets', signals: ['n ≤ 20', 'Order of items matters only through a small summary', 'State = (count, leftover) per subset'] },
    dryRun: {
      input: 'x = 10, weights 4 8 6 1',
      steps: [
        { note: 'Set {4, 6}: one ride, last load 10.', state: '(1, 10)' },
        { note: 'Set {4, 6, 8}: 8 does not fit beside 4 and 6, so the best is 2 rides with 8 in the last one.', state: '(2, 8)' },
        { note: 'Full set: {4, 6} and {8, 1} → 2 rides.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every boarding order',
        idea: 'For each permutation, fill rides greedily in that order.',
        code: java`
int best = Integer.MAX_VALUE;
void perm(int[] w, int x, boolean[] used, int rides, long load, int placed) {
    if (placed == w.length) { best = Math.min(best, rides); return; }
    for (int i = 0; i < w.length; i++) if (!used[i]) {
        used[i] = true;
        if (load + w[i] <= x) perm(w, x, used, rides, load + w[i], placed + 1);
        else perm(w, x, used, rides + 1, w[i], placed + 1);
        used[i] = false;
    }
}
// start with perm(w, x, used, 1, 0, 0)`,
        tc: 'O(n!)',
        sc: 'O(n)',
        why: '20! orders is far too many.',
      },
      {
        level: 'optimal',
        name: 'DP over subsets with (rides, last load)',
        idea: 'best[mask] = min over the last person i in mask of extending best[mask without i].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long x = Long.parseLong(st.nextToken());
        long[] w = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) w[i] = Long.parseLong(st.nextToken());
        int full = 1 << n;
        int[] rides = new int[full];
        long[] last = new long[full];
        rides[0] = 1;
        last[0] = 0;
        for (int mask = 1; mask < full; mask++) {
            rides[mask] = n + 1;
            for (int i = 0; i < n; i++) {
                if ((mask >> i & 1) == 0) continue;
                int prev = mask ^ (1 << i);
                int r;
                long l;
                if (last[prev] + w[i] <= x) { r = rides[prev]; l = last[prev] + w[i]; }
                else { r = rides[prev] + 1; l = w[i]; }
                if (r < rides[mask] || (r == rides[mask] && l < last[mask])) { rides[mask] = r; last[mask] = l; }
            }
        }
        System.out.println(rides[full - 1]);
    }
}`,
        tc: 'O(2^n · n)',
        sc: 'O(2^n)',
        why: 'About 2 · 10^7 steps at n = 20.',
        gain: 'Orders that reach the same set are merged, keeping only the best summary.',
      },
    ],
    edgeCases: ['Every single person fits (w ≤ x), so a new ride is always possible.', 'Loads can reach 2 · 10^9 before the check: use long.', 'Fewer rides beats a lighter last ride, so compare rides first.'],
    related: ['cses-1090', 'cses-2181', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2181',
    gist: 'Count the ways to tile an n × m grid (n up to 10, m up to 1000) with 1×2 and 2×1 dominoes, modulo 10^9 + 7.',
    example: '4 × 7 → 781',
    intuition:
      'Fill the grid column by column. What matters when you move to the next column is which of its n cells are already covered by horizontal dominoes sticking out from the current column: an n-bit mask. For each mask, go down the current column cell by cell: a covered cell is skipped; an empty cell either gets a horizontal domino (marking that row in the next mask) or, if the cell below is also empty, a vertical domino covering both. The count of tilings is the number of ways to end with mask 0 after m columns.',
    pattern: { name: 'Broken-profile bitmask DP', signals: ['Tiling a narrow grid', 'One small dimension (≤ 10)', 'State = which cells of the next column are pre-filled'] },
    dryRun: {
      input: '2 × 2',
      steps: [
        { note: 'Column 1, mask 00: two horizontals → next 11; or one vertical → next 00.', state: '' },
        { note: 'Column 2 from 11: nothing to place → 00. From 00: horizontals would stick out of the grid, vertical → 00.', state: '' },
        { note: 'Ending in mask 00: 2 ways.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Place dominoes cell by cell',
        idea: 'Find the first empty cell, try horizontal and vertical, recurse.',
        code: java`
long count(boolean[][] used, int n, int m) {
    for (int c = 0; c < m; c++)
        for (int r = 0; r < n; r++)
            if (!used[r][c]) {
                long ways = 0;
                if (c + 1 < m && !used[r][c + 1]) {
                    used[r][c] = used[r][c + 1] = true;
                    ways += count(used, n, m);
                    used[r][c] = used[r][c + 1] = false;
                }
                if (r + 1 < n && !used[r + 1][c]) {
                    used[r][c] = used[r + 1][c] = true;
                    ways += count(used, n, m);
                    used[r][c] = used[r + 1][c] = false;
                }
                return ways;
            }
    return 1;
}`,
        tc: 'Exponential',
        sc: 'O(n · m)',
        why: 'It lists every tiling one by one.',
      },
      {
        level: 'optimal',
        name: 'Column DP over n-bit masks',
        idea: 'For each column and incoming mask, generate every outgoing mask by a small recursion.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final int MOD = 1_000_000_007;
    static int n;
    static int[] dp, ndp;

    static void fill(int r, int cur, int next, int ways) {
        if (r == n) { ndp[next] = (ndp[next] + ways) % MOD; return; }
        if ((cur >> r & 1) == 1) { fill(r + 1, cur, next, ways); return; }
        fill(r + 1, cur, next | (1 << r), ways);
        if (r + 1 < n && (cur >> (r + 1) & 1) == 0) fill(r + 2, cur, next, ways);
    }

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        n = Integer.parseInt(st.nextToken());
        int m = Integer.parseInt(st.nextToken());
        dp = new int[1 << n];
        dp[0] = 1;
        for (int c = 0; c < m; c++) {
            ndp = new int[1 << n];
            for (int mask = 0; mask < (1 << n); mask++) if (dp[mask] != 0) fill(0, mask, 0, dp[mask]);
            dp = ndp;
        }
        System.out.println(dp[0]);
    }
}`,
        tc: 'O(m · 2^n · F) where F is the number of fills per mask',
        sc: 'O(2^n)',
        why: 'At most 1024 masks per column, each with a few dozen fillings.',
        gain: 'Tilings that agree on the boundary are counted together, so the work no longer grows with the number of tilings.',
      },
    ],
    edgeCases: ['n · m odd: no tiling exists, and the DP returns 0 by itself.', 'The final mask must be 0, so nothing sticks out past the last column.', 'Keep n as the small side; here n ≤ 10 already.'],
    related: ['cses-2413', 'cses-1653', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2220',
    gist: 'Count the integers between a and b (up to 10^18) in which no two neighbouring digits are equal.',
    example: '123 to 321 → 171',
    intuition:
      'Count f(x) = how many valid numbers lie in [0, x]; the answer is f(b) − f(a − 1). For numbers shorter than x: one digit gives 10 (0 to 9), and a length-L number gives 9 choices for the first digit (not 0) and 9 for each next one (anything but the previous digit). For numbers with the same length as x, walk x’s digits left to right. At each position, every smaller digit that differs from the previous digit lets the rest be free: 9 choices each. If x itself repeats a digit, stop there; if you reach the end, x itself counts.',
    pattern: { name: 'Digit DP by prefix', signals: ['Count numbers up to 10^18 with a digit rule', 'Answer = f(b) − f(a − 1)', 'Fix a prefix equal to x, then one smaller digit, then the rest free'] },
    dryRun: {
      input: 'f(321)',
      steps: [
        { note: 'Shorter numbers: 10 + 81 = 91.', state: '91' },
        { note: 'First digit 1 or 2: 2 · 81 = 162. Then 3 fixed, second digit 0, 1: 2 · 9 = 18. Then 32 fixed, last digit 0: 1.', state: '91 + 162 + 18 + 1 = 272' },
        { note: '321 itself is valid: f(321) = 273. Similarly f(122) = 102, so 273 − 102 = 171.', state: '171' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every number',
        idea: 'Loop from a to b and test the digits.',
        code: java`
long count(long a, long b) {
    long c = 0;
    for (long v = a; v <= b; v++) {
        String s = Long.toString(v);
        boolean ok = true;
        for (int i = 1; i < s.length(); i++) if (s.charAt(i) == s.charAt(i - 1)) ok = false;
        if (ok) c++;
    }
    return c;
}`,
        tc: 'O((b − a) · 18)',
        sc: 'O(1)',
        why: 'Hopeless for ranges near 10^18.',
      },
      {
        level: 'optimal',
        name: 'Count up to x digit by digit',
        idea: 'Add full blocks of 9^(remaining) for each smaller digit choice.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static long[] pow9 = new long[20];

    static long upTo(long x) {
        if (x < 0) return 0;
        char[] s = Long.toString(x).toCharArray();
        int len = s.length;
        if (len == 1) return x + 1;
        long total = 10;
        for (int l = 2; l < len; l++) total += pow9[l];
        int prev = -1;
        for (int i = 0; i < len; i++) {
            int digit = s[i] - '0';
            for (int d = (i == 0 ? 1 : 0); d < digit; d++)
                if (d != prev) total += pow9[len - 1 - i];
            if (digit == prev) return total;
            prev = digit;
        }
        return total + 1;
    }

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        long a = Long.parseLong(st.nextToken()), b = Long.parseLong(st.nextToken());
        pow9[0] = 1;
        for (int i = 1; i < 20; i++) pow9[i] = pow9[i - 1] * 9;
        System.out.println(upTo(b) - upTo(a - 1));
    }
}`,
        tc: 'O(18 · 10)',
        sc: 'O(1)',
        why: 'A constant amount of work per digit.',
        gain: 'Whole blocks of numbers are counted at once instead of one at a time.',
      },
    ],
    edgeCases: ['a = 0: f(−1) = 0, and 0 itself is valid.', 'The first digit of a longer number can’t be 0, so it has 9 choices, not 10.', 'Once the prefix of x repeats a digit, no number with that prefix is valid, so stop.'],
    related: ['cses-1633', 'cses-2413', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1748',
    gist: 'Count the strictly increasing subsequences of an array (n up to 2 · 10^5), modulo 10^9 + 7.',
    example: '2 1 3 → 5',
    intuition:
      'Let ways(i) be the number of increasing subsequences ending at position i. It is 1 (just a[i]) plus the sum of ways(j) over earlier j with a[j] < a[i]. That sum is a prefix sum over values smaller than a[i], so compress the values and keep a Fenwick tree indexed by value: query the prefix below a[i], then add ways(i) at a[i]. The answer is the sum of all ways(i).',
    pattern: { name: 'Counting DP with a Fenwick tree over values', signals: ['Count, not just find, increasing subsequences', 'Sum over earlier smaller values', 'Compress values, prefix-sum by value'] },
    dryRun: {
      input: '2 1 3',
      steps: [
        { note: '2: nothing smaller before → 1.', state: 'total 1' },
        { note: '1: nothing smaller before → 1.', state: 'total 2' },
        { note: '3: smaller values 2 and 1 give 1 + 1, plus itself → 3.', state: 'total 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Quadratic DP',
        idea: 'For each i, sum ways(j) over j < i with a[j] < a[i].',
        code: java`
long count(int[] a) {
    final long MOD = 1_000_000_007L;
    int n = a.length;
    long[] ways = new long[n];
    long total = 0;
    for (int i = 0; i < n; i++) {
        ways[i] = 1;
        for (int j = 0; j < i; j++) if (a[j] < a[i]) ways[i] = (ways[i] + ways[j]) % MOD;
        total = (total + ways[i]) % MOD;
    }
    return total;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '4 · 10^10 steps at the limit.',
      },
      {
        level: 'optimal',
        name: 'Fenwick tree over compressed values',
        idea: 'ways = 1 + prefix(rank − 1); add ways at rank.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;
    static int m;
    static long[] bit;

    static void add(int i, long v) { for (; i <= m; i += i & -i) bit[i] = (bit[i] + v) % MOD; }
    static long sum(int i) { long s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s % MOD; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] a = new int[n];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        int[] vals = Arrays.stream(a).sorted().distinct().toArray();
        m = vals.length;
        bit = new long[m + 1];
        long total = 0;
        for (int x : a) {
            int r = Arrays.binarySearch(vals, x) + 1;
            long ways = (1 + sum(r - 1)) % MOD;
            add(r, ways);
            total = (total + ways) % MOD;
        }
        System.out.println(total);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Two Fenwick operations per element.',
        gain: 'The sum over smaller earlier values becomes one prefix query.',
      },
    ],
    edgeCases: ['Equal values are not increasing, so query strictly below the rank.', 'Fenwick cells hold values below MOD, so a prefix sum of up to 18 of them fits in long before the final mod.', 'A strictly decreasing array gives exactly n.'],
    related: ['cses-1145', 'cses-1144', '/t/dynamic-programming'],
  },
];
