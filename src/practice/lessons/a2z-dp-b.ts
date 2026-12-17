import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

export const A2Z_DP_B: Lesson[] = [
  {
    id: 'a2z-minimum-path-sum',
    gist: 'In a grid of non-negative numbers, move from the top-left to the bottom-right cell using only right and down moves. Find the smallest possible sum of the cells on the route. The first line holds the rows and columns (up to 500 each), then the grid (values 0 to 1000).',
    example: '1 3 1 / 1 5 1 / 4 2 1 → 7 (1 → 3 → 1 → 1 → 1).',
    intuition: 'Like counting paths, every route into a cell comes from above or from the left. So the cheapest route to a cell is its own value plus the cheaper of those two neighbours’ best sums.',
    pattern: { name: 'Grid DP, minimum', signals: ['Right and down moves', 'Cheapest route'] },
    viz: 'lcs',
    dryRun: {
      input: '1 3 1 / 1 5 1 / 4 2 1',
      steps: [
        { note: 'Row 0: 1 4 5. Row 1: 2 7 6.', state: '2 7 6' },
        { note: 'Row 2: 6, min(7, 6) + 2 = 8, min(6, 8) + 1 = 7.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over routes', idea: 'f(r, c) = g[r][c] + min(f(r − 1, c), f(r, c − 1)).', code: java`
// exponential without memo`, tc: 'O(2^(m+n))', sc: 'O(m + n)', why: 'Recomputes cells.' },
      { level: 'better', name: 'Full table', idea: 'm × n DP.', code: java`
int[][] dp = new int[m][n];`, tc: 'O(m · n)', sc: 'O(m · n)', why: 'Stores every row.' },
      { level: 'optimal', name: 'One row', idea: 'dp[c] = g + min(dp[c], dp[c − 1]).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        long[] dp = new long[n];
        Arrays.fill(dp, Long.MAX_VALUE);
        dp[0] = 0;                                          // a virtual cell above the start
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                long best = dp[c];                          // from above
                if (c > 0) best = Math.min(best, dp[c - 1]);   // from the left
                dp[c] = best + ni();
            }
        System.out.println(dp[n - 1]);
    }
}`), tc: 'O(m · n)', sc: 'O(n)', why: 'One pass while reading.', gain: 'No grid kept.' },
    ],
    edgeCases: ['1 × 1: the value itself.', 'Zeros are allowed.'],
    related: ['a2z-unique-paths', 'a2z-triangle', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-triangle',
    gist: 'A triangle of numbers has 1 number in its first row, 2 in its second, and so on. Starting at the top, each step goes to one of the two numbers directly below (same index or index + 1). Find the smallest sum from top to bottom. The first line holds n (up to 1000), then the n rows; values are −10⁴ to 10⁴.',
    example: '2 / 3 4 / 6 5 7 / 4 1 8 3 → 11 (2 + 3 + 5 + 1).',
    intuition: 'Going top-down leaves many possible end cells. Going bottom-up is cleaner: the best sum from a cell is its value plus the better of the two cells below it. After processing all rows, the top cell holds the answer.',
    pattern: { name: 'Bottom-up DP', signals: ['Fixed start, many possible ends'] },
    viz: 'lcs',
    dryRun: {
      input: 'four rows',
      steps: [
        { note: 'Start with the last row: 4 1 8 3.', state: '4 1 8 3' },
        { note: 'Row 3: 6 + 1, 5 + 1, 7 + 3 = 7 6 10.', state: '7 6 10' },
        { note: 'Row 2: 3 + 6, 4 + 6 = 9 10. Top: 2 + 9.', state: '11' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All 2ⁿ⁻¹ routes', idea: 'Recursion down both children.', code: java`
static int f(int r, int i) { return r == n - 1 ? t[r][i] : t[r][i] + Math.min(f(r + 1, i), f(r + 1, i + 1)); }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Bottom-up in one array', idea: 'dp[i] = t[r][i] + min(dp[i], dp[i + 1]).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] t = new int[n][];
        for (int r = 0; r < n; r++) {
            t[r] = new int[r + 1];
            for (int i = 0; i <= r; i++) t[r][i] = ni();
        }
        long[] dp = new long[n + 1];                        // starts as zeros below the last row
        for (int r = n - 1; r >= 0; r--)
            for (int i = 0; i <= r; i++) dp[i] = t[r][i] + Math.min(dp[i], dp[i + 1]);
        System.out.println(dp[0]);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Each number once.', gain: 'No special case for the last row.' },
    ],
    edgeCases: ['One row: that number.', 'Negative numbers are fine.'],
    related: ['a2z-minimum-path-sum', 'a2z-min-falling-path', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-min-falling-path',
    gist: 'In an n × n matrix, a falling path starts at any cell of the first row and moves each step to the cell below, below-left or below-right. Find the smallest sum of a falling path. The first line holds n (up to 500), then the matrix; values are −100 to 100.',
    example: '2 1 3 / 6 5 4 / 7 8 9 → 13 (1 + 5 + 7 or 1 + 4 + 8).',
    intuition: 'The best path ending at cell (r, c) is its value plus the best of the three cells above it that could lead there. Fill row by row and take the smallest value in the last row.',
    pattern: { name: 'Row-by-row DP with three parents', signals: ['Any start, any end', 'Diagonal moves'] },
    viz: 'lcs',
    dryRun: {
      input: '2 1 3 / 6 5 4 / 7 8 9',
      steps: [
        { note: 'Row 1: 6 + 1, 5 + 1, 4 + 1 = 7 6 5.', state: '7 6 5' },
        { note: 'Row 2: 7 + 6, 8 + 5, 9 + 5 = 13 13 14.', state: '13' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every start, every route', idea: 'Recursion with three branches.', code: java`
// n * 3^(n-1) paths`, tc: 'O(n · 3ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Two rows', idea: 'cur[c] = a[r][c] + min(prev[c − 1], prev[c], prev[c + 1]).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] prev = new long[n];
        for (int c = 0; c < n; c++) prev[c] = ni();
        for (int r = 1; r < n; r++) {
            long[] cur = new long[n];
            for (int c = 0; c < n; c++) {
                long best = prev[c];
                if (c > 0) best = Math.min(best, prev[c - 1]);
                if (c < n - 1) best = Math.min(best, prev[c + 1]);
                cur[c] = best + ni();
            }
            prev = cur;
        }
        long ans = Long.MAX_VALUE;
        for (long v : prev) ans = Math.min(ans, v);
        System.out.println(ans);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Three checks per cell.', gain: 'Two rows instead of the matrix.' },
    ],
    edgeCases: ['n = 1: the only value.', 'Edges have two parents, not three.'],
    related: ['a2z-triangle', 'a2z-cherry-pickup-ii', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-cherry-pickup-ii',
    gist: 'A grid holds cherries. Two robots start in the top row, one in the left corner and one in the right corner. Each step both move down one row, each to the column left, the same column or right. They collect the cherries of the cells they visit; a cell visited by both counts once. Find the most cherries collected by the time both reach the bottom row. The first line holds rows and columns (up to 70 each), then the grid (values 0 to 100).',
    example: '3 1 1 / 2 5 1 / 1 5 5 / 2 1 1 → 24.',
    intuition: 'Both robots are always on the same row, so the state is (row, column of robot 1, column of robot 2). From one state there are 3 × 3 = 9 next states. dp[c1][c2] is the best total for the current row; move row by row.',
    pattern: { name: 'DP with two walkers in the state', signals: ['Two agents moving together', 'Shared cells counted once'] },
    viz: 'lcs',
    dryRun: {
      input: '4 × 3 grid',
      steps: [
        { note: 'Robot 1 path: 3 → 2 → 5 → 2 = 12.', state: '' },
        { note: 'Robot 2 path: 1 → 5 → 5 → 1 = 12. Total 24.', state: '24' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair of routes', idea: '9 choices per row.', code: java`
// 9^rows combinations`, tc: 'O(9^rows)', sc: 'O(rows)', why: 'Exponential.' },
      { level: 'better', name: '3D table', idea: 'dp[r][c1][c2].', code: java`
int[][][] dp = new int[rows][cols][cols];`, tc: 'O(rows · cols² · 9)', sc: 'O(rows · cols²)', why: 'Keeps every row.' },
      { level: 'optimal', name: 'Rolling 2D table', idea: 'Only the previous row of states.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int R = ni(), C = ni();
        int[][] g = new int[R][C];
        for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) g[r][c] = ni();
        final int NEG = Integer.MIN_VALUE / 2;
        int[][] dp = new int[C][C];
        for (int[] row : dp) Arrays.fill(row, NEG);
        dp[0][C - 1] = C == 1 ? g[0][0] : g[0][0] + g[0][C - 1];
        for (int r = 1; r < R; r++) {
            int[][] nd = new int[C][C];
            for (int[] row : nd) Arrays.fill(row, NEG);
            for (int a = 0; a < C; a++)
                for (int b = 0; b < C; b++) {
                    if (dp[a][b] == NEG) continue;              // not reachable
                    for (int da = -1; da <= 1; da++)
                        for (int db = -1; db <= 1; db++) {
                            int x = a + da, y = b + db;
                            if (x < 0 || y < 0 || x >= C || y >= C) continue;
                            int gain = x == y ? g[r][x] : g[r][x] + g[r][y];   // shared cell counts once
                            nd[x][y] = Math.max(nd[x][y], dp[a][b] + gain);
                        }
                }
            dp = nd;
        }
        int best = 0;
        for (int[] row : dp) for (int v : row) best = Math.max(best, v);
        System.out.println(best);
    }
}`), tc: 'O(rows · cols² · 9)', sc: 'O(cols²)', why: '70 · 4900 · 9 ≈ 3·10⁶.', gain: 'Memory falls from rows · cols² to cols².' },
    ],
    edgeCases: ['One column: both robots share every cell.', 'Unreachable states must not be used.'],
    related: ['a2z-min-falling-path', 'a2z-ninja-training', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-subset-sum',
    gist: 'Given n positive numbers and a target k, decide whether some subset adds up to exactly k. Print YES or NO. The first line holds n and k (n up to 1000, k up to 10⁴), the second the numbers (1 to 1000).',
    example: '3 34 4 12 5 2, k 9 → YES (4 + 5). Same numbers, k 30 → NO.',
    intuition: 'Process numbers one at a time while keeping the set of sums you can already make. A new number x adds every old reachable sum plus x. Store this as a boolean array of size k + 1, and update it from high sums to low so that x is used at most once.',
    pattern: { name: '0/1 subset DP over sums', signals: ['Pick some elements to hit a total', 'Each used once'] },
    viz: 'dp-table',
    dryRun: {
      input: 'k 9',
      steps: [
        { note: 'After 3: {0, 3}. After 34: same. After 4: {0, 3, 4, 7}.', state: '' },
        { note: 'After 12: same. After 5: adds 5, 8, 9 → 9 is reachable.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All 2ⁿ subsets', idea: 'Take or skip each number.', code: java`
static boolean f(int i, int k) { if (k == 0) return true; if (i < 0 || k < 0) return false;
  return f(i - 1, k) || f(i - 1, k - a[i]); }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Table n × k', idea: 'dp[i][s] = dp[i − 1][s] or dp[i − 1][s − a[i]].', code: java`
boolean[][] dp = new boolean[n + 1][k + 1];`, tc: 'O(n · k)', sc: 'O(n · k)', why: 'Stores every row.' },
      { level: 'optimal', name: 'One array, sums from high to low', idea: 'Going downwards stops a number being used twice.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        boolean[] can = new boolean[k + 1];
        can[0] = true;                                      // the empty subset
        for (int i = 0; i < n; i++) {
            int x = ni();
            for (int s = k; s >= x; s--) if (can[s - x]) can[s] = true;
        }
        System.out.println(can[k] ? "YES" : "NO");
    }
}`), tc: 'O(n · k)', sc: 'O(k)', why: '10⁷ steps at the limits.', gain: 'A BitSet with shift-and-or is about 64 times faster.' },
    ],
    edgeCases: ['Numbers larger than k are skipped by the loop.', 'Going upwards would reuse a number: unbounded knapsack.'],
    related: ['a2z-partition-equal', 'a2z-count-subsets-sum-k', 'a2z-knapsack-01'],
  },
  {
    id: 'a2z-partition-equal',
    gist: 'Decide whether an array of positive numbers can be split into two groups with equal sums. Print YES or NO. The first line holds n (up to 200), the second the numbers (1 to 100).',
    example: '1 5 11 5 → YES (11 = 1 + 5 + 5). 1 2 3 5 → NO.',
    intuition: 'Two equal groups each sum to half the total. So an odd total is impossible, and otherwise the question becomes: is there a subset adding to total / 2? That is subset sum.',
    pattern: { name: 'Reduce to subset sum', signals: ['Split into two equal parts'] },
    viz: 'dp-table',
    dryRun: {
      input: '1 5 11 5',
      steps: [
        { note: 'Total 22, target 11.', state: '' },
        { note: 'Reachable sums include 11.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every split', idea: '2ⁿ assignments.', code: java`
// recursion: each number to group A or B`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Subset sum to half', idea: 'Odd total → NO.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        if (total % 2 == 1) { System.out.println("NO"); return; }
        int half = total / 2;
        boolean[] can = new boolean[half + 1];
        can[0] = true;
        for (int x : a)
            for (int s = half; s >= x; s--) if (can[s - x]) can[s] = true;
        System.out.println(can[half] ? "YES" : "NO");
    }
}`), tc: 'O(n · total)', sc: 'O(total)', why: '200 · 10⁴ steps.', gain: 'One subset-sum run.' },
    ],
    edgeCases: ['One element: NO.', 'Odd total: NO without any DP.'],
    related: ['a2z-subset-sum', 'a2z-min-subset-diff', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-min-subset-diff',
    gist: 'Split an array of positive numbers into two groups so that the absolute difference of their sums is as small as possible, and print that difference. Every number goes in exactly one group (a group may be empty). The first line holds n (up to 200), the second the numbers (1 to 1000).',
    example: '1 6 11 5 → 1 (12 and 11). 3 1 4 2 2 1 → 1.',
    intuition: 'If one group sums to s, the other is total − s and the difference is |total − 2s|. So find every reachable subset sum with the subset-sum table, and pick the s closest to total / 2.',
    pattern: { name: 'Subset sum, then scan the reachable sums', signals: ['Balance two groups'] },
    viz: 'lcs',
    dryRun: {
      input: '1 6 11 5',
      steps: [
        { note: 'Total 23. Reachable sums up to 11 include 11.', state: '' },
        { note: '|23 − 22| = 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All splits', idea: '2ⁿ assignments.', code: java`
// recursion tracking one group's sum`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Subset-sum table up to total / 2', idea: 'The best s is the largest reachable s ≤ total / 2.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        int half = total / 2;
        boolean[] can = new boolean[half + 1];
        can[0] = true;
        for (int x : a)
            for (int s = half; s >= x; s--) if (can[s - x]) can[s] = true;
        int s = half;
        while (!can[s]) s--;                                // closest reachable sum below the middle
        System.out.println(total - 2 * s);
    }
}`), tc: 'O(n · total)', sc: 'O(total)', why: '200 · 10⁵ steps at most.', gain: 'Only sums up to half are needed.' },
    ],
    edgeCases: ['One element: the element itself.', 'With negative numbers this table does not apply; meet in the middle is used instead.'],
    related: ['a2z-partition-equal', 'a2z-subset-sum', 'a2z-count-partitions-diff'],
  },
  {
    id: 'a2z-count-subsets-sum-k',
    gist: 'Count the subsets of an array whose sum is exactly k, modulo 1 000 000 007. Subsets are told apart by positions, so equal values at different positions give different subsets. The first line holds n and k (n up to 1000, k up to 10⁴), the second the numbers (0 to 1000).',
    example: '1 2 2 3, k 3 → 3 ({1, 2}, {1, 2}, {3}). 0 0 1, k 1 → 4.',
    intuition: 'Same table as subset sum, but count instead of yes/no: ways[s] += ways[s − x]. Zeros need no special case: for x = 0 the update doubles every count, because each subset can include the zero or not.',
    pattern: { name: 'Counting 0/1 subset DP', signals: ['Number of subsets with a sum', 'Zeros in the input'] },
    viz: 'dp-table',
    dryRun: {
      input: '1 2 2 3, k 3',
      steps: [
        { note: 'After 1: ways[0] = 1, ways[1] = 1. After 2: ways[2] = 1, ways[3] = 1.', state: '' },
        { note: 'After 2: ways[3] = 2. After 3: ways[3] = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets', idea: 'Count those with sum k.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Table n × k', idea: 'ways[i][s] = ways[i − 1][s] + ways[i − 1][s − a[i]].', code: java`
long[][] dp = new long[n + 1][k + 1];`, tc: 'O(n · k)', sc: 'O(n · k)', why: 'Every row stored.' },
      { level: 'optimal', name: 'One array from high to low', idea: 'Counts with a modulus.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        final long MOD = 1_000_000_007L;
        long[] ways = new long[k + 1];
        ways[0] = 1;
        for (int i = 0; i < n; i++) {
            int x = ni();
            for (int s = k; s >= x; s--) ways[s] = (ways[s] + ways[s - x]) % MOD;   // x = 0 doubles every count
        }
        System.out.println(ways[k]);
    }
}`), tc: 'O(n · k)', sc: 'O(k)', why: '10⁷ steps.', gain: 'Handles zeros for free when the base is ways[0] = 1.' },
    ],
    edgeCases: ['k = 0: the empty subset counts, times 2 for each zero.', 'Base cases that start from index 0 often miscount zeros.'],
    related: ['a2z-subset-sum', 'a2z-count-partitions-diff', 'a2z-target-sum'],
  },
];
