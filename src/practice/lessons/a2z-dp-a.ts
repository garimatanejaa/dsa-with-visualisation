import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

export const A2Z_DP_A: Lesson[] = [
  {
    id: 'a2z-climbing-stairs',
    gist: 'You climb a staircase of n steps, taking 1 or 2 steps at a time. Count the different ways to reach the top. The input is n (1 to 90).',
    example: 'n 2 → 2. n 3 → 3. n 5 → 8.',
    intuition: 'The last move onto step n came from step n − 1 or from step n − 2, and those two groups of routes do not overlap. So ways(n) = ways(n − 1) + ways(n − 2), the Fibonacci rule. This is the smallest example of the DP recipe: describe the answer by the last choice, then reuse answers to smaller cases.',
    pattern: { name: '1D DP on the last step', signals: ['Count ways', 'Each step depends on the previous one or two'] },
    viz: 'lcs',
    dryRun: {
      input: 'n 5',
      steps: [
        { note: 'ways: 1 → 1, 2 → 2.', state: '1 2' },
        { note: '3 → 3, 4 → 5, 5 → 8.', state: '1 2 3 5 8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Plain recursion', idea: 'f(n) = f(n − 1) + f(n − 2).', code: java`
static long f(int n) { return n <= 2 ? n : f(n - 1) + f(n - 2); }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Recomputes the same values exponentially often.' },
      { level: 'better', name: 'Memo or table', idea: 'Store each f(i) once.', code: java`
long[] dp = new long[n + 1]; dp[1] = 1; if (n > 1) dp[2] = 2;
for (int i = 3; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but keeps the whole table.' },
      { level: 'optimal', name: 'Two variables', idea: 'Only the last two values are needed.', code: prog(HEAD, java`
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long prev2 = 1, prev1 = 1;                        // ways(0), ways(1)
        for (int i = 2; i <= n; i++) {
            long cur = prev1 + prev2;
            prev2 = prev1;
            prev1 = cur;
        }
        System.out.println(prev1);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Space optimisation of the table.', gain: 'The standard move from tabulation to O(1) space.' },
    ],
    edgeCases: ['n = 1: 1.', 'n = 90 needs long.'],
    related: ['a2z-frog-jump', 'a2z-max-non-adjacent', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-frog-jump',
    gist: 'A frog starts on stone 0 of n stones with given heights and wants to reach the last stone. From stone i it can jump to i + 1 or i + 2, paying the absolute height difference. Find the least total cost. The first line holds n (up to 10⁵), the second the heights (up to 10⁴).',
    example: 'Heights 10 20 30 10 → 20 (0 → 1 → 3: 10 + 10).',
    intuition: 'The frog arrives at stone i either from i − 1 or from i − 2. The cheapest way to reach i is the cheaper of those two options, each being the best cost to the earlier stone plus that jump. Fill the costs left to right.',
    pattern: { name: '1D DP, minimum over the last move', signals: ['Minimum cost to reach the end', 'Fixed set of moves'] },
    viz: 'lcs',
    dryRun: {
      input: '10 20 30 10',
      steps: [
        { note: 'dp0 = 0, dp1 = 10, dp2 = min(10 + 10, 0 + 20) = 20.', state: '0 10 20' },
        { note: 'dp3 = min(20 + 20, 10 + 10) = 20.', state: '0 10 20 20' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over both jumps', idea: 'Try 1 and 2 from every stone.', code: java`
static int f(int i) { if (i == 0) return 0; int a = f(i - 1) + Math.abs(h[i] - h[i - 1]);
  int b = i > 1 ? f(i - 2) + Math.abs(h[i] - h[i - 2]) : Integer.MAX_VALUE; return Math.min(a, b); }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Overlapping subproblems.' },
      { level: 'better', name: 'Table', idea: 'dp[i] from dp[i − 1] and dp[i − 2].', code: java`
int[] dp = new int[n]; for (int i = 1; i < n; i++) { ... }`, tc: 'O(n)', sc: 'O(n)', why: 'Linear time.' },
      { level: 'optimal', name: 'Two variables', idea: 'Keep only the last two costs.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = ni();
        int prev2 = 0, prev1 = 0;                         // best costs to stones i - 2 and i - 1
        for (int i = 1; i < n; i++) {
            int one = prev1 + Math.abs(h[i] - h[i - 1]);
            int two = i > 1 ? prev2 + Math.abs(h[i] - h[i - 2]) : Integer.MAX_VALUE;
            prev2 = prev1;
            prev1 = Math.min(one, two);
        }
        System.out.println(prev1);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'Same shape as climbing stairs.' },
    ],
    edgeCases: ['One stone: 0.', 'Stone 1 can only be reached by a jump of 1.'],
    related: ['a2z-climbing-stairs', 'a2z-frog-jump-k', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-frog-jump-k',
    gist: 'Same frog, but from stone i it may jump to any of i + 1 … i + k, paying the absolute height difference. Find the least total cost to reach the last stone. The first line holds n and k (n up to 10⁵, k up to 100), the second the heights (up to 10⁴).',
    example: 'k 3, heights 10 30 40 50 20 → 30 (0 → 1 → 4: 20 + 10).',
    intuition: 'Now stone i can be reached from any of the k stones before it, so take the minimum over all of them. Nothing else changes from the two-jump version.',
    pattern: { name: '1D DP with a window of k choices', signals: ['Up to k moves back'] },
    viz: 'lcs',
    dryRun: {
      input: 'k 3',
      steps: [
        { note: 'dp = 0, 20, 30, 40.', state: '0 20 30 40' },
        { note: 'dp4 = min(40 + 30, 30 + 20, 20 + 10) = 30.', state: '0 20 30 40 30' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over k jumps', idea: 'k branches per stone.', code: java`
// f(i) = min over j in 1..k of f(i - j) + |h[i] - h[i - j]|`, tc: 'O(kⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Table, k look-backs', idea: 'dp[i] = min over the last k stones.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = ni();
        int[] dp = new int[n];
        for (int i = 1; i < n; i++) {
            int best = Integer.MAX_VALUE;
            for (int j = 1; j <= k && j <= i; j++) best = Math.min(best, dp[i - j] + Math.abs(h[i] - h[i - j]));
            dp[i] = best;
        }
        System.out.println(dp[n - 1]);
    }
}`), tc: 'O(n · k)', sc: 'O(n)', why: '10⁷ steps at the limits.', gain: 'A k-length ring buffer brings space to O(k).' },
    ],
    edgeCases: ['k ≥ n: jump straight to any stone.', 'k = 1: the frog walks every stone.'],
    related: ['a2z-frog-jump', 'a2z-climbing-stairs', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-max-non-adjacent',
    gist: 'Pick numbers from an array so that no two picked numbers are next to each other, making the sum as large as possible. This is the House Robber problem. The first line holds n (up to 10⁵), the second the values (0 to 10⁴).',
    example: '2 7 9 3 1 → 12 (2 + 9 + 1).',
    intuition: 'For element i there are two choices: skip it and keep the best answer up to i − 1, or take it and add it to the best answer up to i − 2. The larger of the two is the best up to i.',
    pattern: { name: 'Take or skip', signals: ['No two adjacent', 'Maximise a sum'] },
    viz: 'lcs',
    dryRun: {
      input: '2 7 9 3 1',
      steps: [
        { note: 'best: 2, 7, max(7, 2 + 9) = 11.', state: '2 7 11' },
        { note: 'max(11, 7 + 3) = 11, max(11, 11 + 1) = 12.', state: '2 7 11 11 12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets with no neighbours', idea: 'Recursion take/skip.', code: java`
static long f(int i) { if (i < 0) return 0; return Math.max(f(i - 1), a[i] + f(i - 2)); }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Same calls again and again.' },
      { level: 'better', name: 'Memo table', idea: 'dp[i] = max(dp[i − 1], a[i] + dp[i − 2]).', code: java`
long[] dp = new long[n];`, tc: 'O(n)', sc: 'O(n)', why: 'Linear.' },
      { level: 'optimal', name: 'Two variables', idea: 'Rolling best values.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long prev2 = 0, prev1 = 0;                        // best up to i - 2 and i - 1
        for (int i = 0; i < n; i++) {
            long cur = Math.max(prev1, ni() + prev2);       // skip or take
            prev2 = prev1;
            prev1 = cur;
        }
        System.out.println(prev1);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'Reads and solves in the same loop.' },
    ],
    edgeCases: ['One element: itself.', 'Sum reaches 5·10⁸: fits int, long is safe.'],
    related: ['a2z-house-robber-ii', 'a2z-climbing-stairs', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-house-robber-ii',
    gist: 'Same as picking non-adjacent numbers, but the array is a circle: the first and last elements also count as neighbours. Find the largest sum. The first line holds n (up to 10⁵), the second the values (0 to 10⁴).',
    example: '2 3 2 → 3. 1 2 3 1 → 4.',
    intuition: 'The first and last cannot both be picked. So either the first is left out or the last is left out. Solve the straight-line version on elements 1..n − 1 and on 0..n − 2, and take the larger answer.',
    pattern: { name: 'Break a circle into two lines', signals: ['Circular adjacency'] },
    viz: 'lcs',
    dryRun: {
      input: '1 2 3 1',
      steps: [
        { note: 'Without the last: 1 2 3 → 4.', state: '' },
        { note: 'Without the first: 2 3 1 → 3. Answer max.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Subsets on the circle', idea: 'Try all valid picks.', code: java`
// recursion with a flag for whether index 0 was taken`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Two straight-line runs', idea: 'Skip the first or skip the last.', code: prog(HEAD, READ, java`
    static long line(int[] a, int from, int to) {
        long prev2 = 0, prev1 = 0;
        for (int i = from; i <= to; i++) {
            long cur = Math.max(prev1, a[i] + prev2);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        if (n == 1) { System.out.println(a[0]); return; }   // the only house is its own neighbour only once
        System.out.println(Math.max(line(a, 0, n - 2), line(a, 1, n - 1)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two linear passes.', gain: 'Reuses the straight-line solution unchanged.' },
    ],
    edgeCases: ['n = 1: take it.', 'n = 2: the larger one.'],
    related: ['a2z-max-non-adjacent', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-ninja-training',
    gist: 'For n days you do one of three activities each day and earn the points given for that day and activity, but you may not do the same activity on two days in a row. Find the most points. The first line holds n (up to 10⁵), then n lines of three points (0 to 100).',
    example: '10 40 70 / 20 50 80 / 30 60 90 → 210 (70 + 50 + 90).',
    intuition: 'Greedily taking the best activity each day fails because it may block the next day’s best. Instead let dp[i][a] be the best total for days 0..i when day i is activity a. It comes from the best of the other two activities on day i − 1.',
    pattern: { name: 'DP with the last choice in the state', signals: ['Choices that depend on the previous choice'] },
    viz: 'lcs',
    dryRun: {
      input: 'three days',
      steps: [
        { note: 'Day 0: 10 40 70.', state: '10 40 70' },
        { note: 'Day 1: 20 + 70, 50 + 70, 80 + 40 → 90 120 120.', state: '90 120 120' },
        { note: 'Day 2: 30 + 120, 60 + 120, 90 + 120 → 150 180 210.', state: '210' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over choices', idea: 'f(day, last) tries the two allowed activities.', code: java`
// 3 * 2^(n-1) paths`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Table n × 3', idea: 'dp[i][a] = p[i][a] + max over b ≠ a of dp[i − 1][b].', code: java`
int[][] dp = new int[n][3];`, tc: 'O(n · 9)', sc: 'O(n)', why: 'Keeps every day.' },
      { level: 'optimal', name: 'Rolling three values', idea: 'Only the previous day matters.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] prev = new long[3];
        for (int i = 0; i < n; i++) {
            int[] p = { ni(), ni(), ni() };
            long[] cur = new long[3];
            for (int a = 0; a < 3; a++) {
                long best = 0;
                for (int b = 0; b < 3; b++) if (b != a) best = Math.max(best, prev[b]);   // a different activity yesterday
                cur[a] = p[a] + best;
            }
            prev = cur;
        }
        System.out.println(Math.max(prev[0], Math.max(prev[1], prev[2])));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Nine steps a day.', gain: 'Space drops to three numbers.' },
    ],
    edgeCases: ['One day: its best activity.', 'Ties between activities are fine.'],
    related: ['a2z-max-non-adjacent', 'a2z-stock-cooldown', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-unique-paths',
    gist: 'A robot starts at the top-left of an m × n grid and moves only right or down. Count the paths to the bottom-right corner, modulo 1 000 000 007. The input is m and n (each up to 1000).',
    example: '3 7 → 28. 3 2 → 3.',
    intuition: 'Every path into a cell arrives from above or from the left, so paths(r, c) = paths(r − 1, c) + paths(r, c − 1). The first row and first column have exactly one path each. A row of the table is enough, updated in place.',
    pattern: { name: 'Grid DP', signals: ['Right and down moves', 'Count paths'] },
    viz: 'lcs',
    dryRun: {
      input: '3 × 3',
      steps: [
        { note: 'Row 0: 1 1 1.', state: '1 1 1' },
        { note: 'Row 1: 1 2 3. Row 2: 1 3 6.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'f(r, c) = f(r − 1, c) + f(r, c − 1).', code: java`
static long f(int r, int c) { return r == 0 || c == 0 ? 1 : f(r - 1, c) + f(r, c - 1); }`, tc: 'O(2^(m+n))', sc: 'O(m + n)', why: 'Exponential.' },
      { level: 'better', name: 'Full table', idea: 'm × n DP.', code: java`
long[][] dp = new long[m][n];`, tc: 'O(m · n)', sc: 'O(m · n)', why: 'A whole grid in memory.' },
      { level: 'optimal', name: 'One row', idea: 'dp[c] += dp[c − 1] row by row.', code: prog(HEAD, java`
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt(), n = sc.nextInt();
        final long MOD = 1_000_000_007L;
        long[] dp = new long[n];
        Arrays.fill(dp, 1);                              // first row
        for (int r = 1; r < m; r++)
            for (int c = 1; c < n; c++) dp[c] = (dp[c] + dp[c - 1]) % MOD;   // from above + from the left
        System.out.println(dp[n - 1]);
    }
}`), tc: 'O(m · n)', sc: 'O(n)', why: 'One row at a time.', gain: 'Without a modulus, C(m + n − 2, m − 1) gives the count directly.' },
    ],
    edgeCases: ['1 × 1: 1 path.', 'A single row or column: 1.'],
    related: ['a2z-unique-paths-ii', 'a2z-minimum-path-sum', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-unique-paths-ii',
    gist: 'Same robot moving right or down, but some cells are blocked (1) and others open (0). Count the paths from the top-left to the bottom-right cell, modulo 1 000 000 007. The first line holds the rows and columns (up to 500 each), then the grid with values separated by spaces.',
    example: '0 0 0 / 0 1 0 / 0 0 0 → 2.',
    intuition: 'Exactly the same rule as before, except that a blocked cell has zero paths into it, which also stops paths from flowing past it. The start cell has one path unless it is blocked.',
    pattern: { name: 'Grid DP with blocked cells', signals: ['Obstacles', 'Count paths'] },
    viz: 'lcs',
    dryRun: {
      input: '0 0 0 / 0 1 0 / 0 0 0',
      steps: [
        { note: 'Row 0: 1 1 1. Row 1: 1 0 1.', state: '1 0 1' },
        { note: 'Row 2: 1 1 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion avoiding blocks', idea: 'Return 0 on a blocked cell.', code: java`
// f(r, c) = blocked ? 0 : f(r - 1, c) + f(r, c - 1)`, tc: 'O(2^(m+n))', sc: 'O(m + n)', why: 'Exponential.' },
      { level: 'optimal', name: 'One row', idea: 'Reset to 0 on blocked cells.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        final long MOD = 1_000_000_007L;
        long[] dp = new long[n];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                int blocked = ni();
                if (blocked == 1) dp[c] = 0;
                else if (r == 0 && c == 0) dp[c] = 1;
                else if (c > 0) dp[c] = (dp[c] + dp[c - 1]) % MOD;   // dp[c] still holds the row above
            }
        System.out.println(dp[n - 1]);
    }
}`), tc: 'O(m · n)', sc: 'O(n)', why: 'One pass while reading.', gain: 'No grid stored at all.' },
    ],
    edgeCases: ['Blocked start or end: 0.', 'A blocked cell in the first row cuts off the rest of that row.'],
    related: ['a2z-unique-paths', 'a2z-minimum-path-sum', '/t/dynamic-programming'],
  },
];
