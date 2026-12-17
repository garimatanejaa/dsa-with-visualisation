import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZM. */
export const CO_ZM: Lesson[] = [
  {
    id: 'lc-rectangle-area-ii',
    gist: 'Print the total area covered by some axis-aligned rectangles, counting overlaps once, mod 10⁹ + 7. The first line holds n (1 to 200), then n lines with x1 y1 x2 y2 (0 to 10⁹).',
    example: '[0,0,2,2] [1,0,2,3] [1,0,3,1] → 6.',
    intuition: 'Only the rectangles’ own x and y values matter. Sort them, and they cut the plane into at most 400 × 400 cells. Mark every cell that some rectangle covers, then add up the real areas of the marked cells.',
    pattern: { name: 'Coordinate compression', signals: ['Huge coordinates, few shapes', 'Union area'] },
    dryRun: {
      input: '[0,0,2,2] [1,0,2,3] [1,0,3,1]',
      steps: [
        { note: 'xs 0 1 2 3, ys 0 1 2 3.', state: '3 × 3 cells' },
        { note: 'Covered: (0..2)×(0..2) is 4, plus (1..2)×(2..3) is 1, plus (2..3)×(0..1) is 1.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Unit squares', idea: 'Mark every unit square inside any rectangle.', code: java`
// for each rectangle: for x in x1..x2-1, y in y1..y2-1: mark (x, y)`, tc: 'O(area)', sc: 'O(area)', why: 'Coordinates go to 10⁹.' },
      { level: 'optimal', name: 'Compressed grid', idea: 'Map coordinates to indices, mark compressed cells, sum (dx · dy) of marked ones.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] r = new int[n][4];
        TreeSet<Integer> xs = new TreeSet<>(), ys = new TreeSet<>();
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < 4; j++) r[i][j] = ni();
            xs.add(r[i][0]); xs.add(r[i][2]); ys.add(r[i][1]); ys.add(r[i][3]);
        }
        Integer[] X = xs.toArray(new Integer[0]), Y = ys.toArray(new Integer[0]);
        HashMap<Integer, Integer> xi = new HashMap<>(), yi = new HashMap<>();
        for (int i = 0; i < X.length; i++) xi.put(X[i], i);
        for (int i = 0; i < Y.length; i++) yi.put(Y[i], i);
        boolean[][] cov = new boolean[X.length][Y.length];
        for (int[] q : r)
            for (int a = xi.get(q[0]); a < xi.get(q[2]); a++)
                for (int b = yi.get(q[1]); b < yi.get(q[3]); b++) cov[a][b] = true;
        long area = 0;
        for (int a = 0; a + 1 < X.length; a++)
            for (int b = 0; b + 1 < Y.length; b++)
                if (cov[a][b]) area += (long) (X[a + 1] - X[a]) * (Y[b + 1] - Y[b]);
        System.out.println(area % 1_000_000_007L);
    }
}`), tc: 'O(n³)', sc: 'O(n²)', why: 'At most 200 rectangles over a 400 × 400 grid.', gain: 'A sweep line with a segment tree gets O(n log n) for large n.' },
    ],
    edgeCases: ['Rectangles with zero width add nothing.', 'One rectangle inside another.', 'The area is at most 10¹⁸, which fits a long, so take the mod at the end.'],
    related: ['a2z-merge-intervals', 'a2z-set-matrix-zeroes', 'a2z-largest-rectangle-histogram'],
  },
  {
    id: 'lc-count-the-number-of-inversions',
    gist: 'Count permutations of 0 to n − 1 where, for each requirement (end, cnt), the prefix up to index end has exactly cnt inversions. Print the count mod 10⁹ + 7. The first line holds n (2 to 300) and m, then m lines with end and cnt (cnt up to 400). One requirement has end = n − 1.',
    example: 'n 3, (2,2) (0,0) → 2. n 3, (2,2) (1,1) (0,0) → 1. n 2, (0,0) (1,0) → 1.',
    intuition: 'Build the permutation left to right by relative order. The i-th element can land in any of i + 1 spots among the earlier ones, adding 0 to i new inversions. So dp[i][j] = number of prefixes of length i + 1 with j inversions, and a requirement at i keeps only dp[i][cnt].',
    pattern: { name: 'Insertion DP on inversion count', signals: ['Count permutations by inversions', 'Constraints on prefixes'] },
    dryRun: {
      input: 'n 3, (2,2) (0,0)',
      steps: [
        { note: 'i = 0: one way, 0 inversions.', state: '[1]' },
        { note: 'i = 1: add 0 or 1.', state: '[1, 1]' },
        { note: 'i = 2: add 0, 1 or 2. Keep only 2 inversions.', state: 'dp[2][2] = 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All permutations', idea: 'Count inversions of every prefix of every permutation.', code: java`
// for each permutation: check all requirements`, tc: 'O(n! · n²)', sc: 'O(n)', why: 'Only works for tiny n.' },
      { level: 'optimal', name: 'Sliding-sum DP', idea: 'dp[i][j] = sum of dp[i − 1][j − t] for t in 0..i, kept with a running window sum.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        final long MOD = 1_000_000_007L;
        int[] req = new int[n];
        Arrays.fill(req, -1);
        int maxC = 0;
        for (int i = 0; i < m; i++) { int e = ni(), c = ni(); req[e] = c; maxC = Math.max(maxC, c); }
        long[] dp = new long[maxC + 1];
        dp[0] = 1;
        if (req[0] > 0) dp[0] = 0;
        for (int i = 1; i < n; i++) {
            long[] nd = new long[maxC + 1];
            long win = 0;
            for (int j = 0; j <= maxC; j++) {
                win = (win + dp[j]) % MOD;
                if (j - i - 1 >= 0) win = (win - dp[j - i - 1] + MOD) % MOD;
                nd[j] = win;
            }
            if (req[i] >= 0) for (int j = 0; j <= maxC; j++) if (j != req[i]) nd[j] = 0;
            dp = nd;
        }
        System.out.println(dp[req[n - 1]]);
    }
}`), tc: 'O(n · C)', sc: 'O(C)', why: 'Each cell is one window update, C = largest cnt.', gain: 'Without the window it would be O(n² · C).' },
    ],
    edgeCases: ['A requirement at index 0 must be 0, or the answer is 0.', 'Counts above the largest requirement never matter, so cap at it.', 'Several requirements can force 0 ways.'],
    related: ['a2z-count-inversions', 'a2z-count-subsets-sum-k', 'a2z-unique-paths'],
  },
  {
    id: 'lc-number-of-possible-sets-of-closing-branches',
    gist: 'A company has n branches joined by roads. You may close some branches. Count the sets of closures where every pair of open branches is still within maxDistance using only open branches. The first line holds n (1 to 10), maxDistance and m, then m roads (u, v, length). Closing all is allowed.',
    example: 'n 3, max 5, roads 0-1 2, 1-2 10, 0-2 10 → 5. n 3, max 5, roads 0-1 20, 0-1 10, 1-2 2, 0-2 2 → 7.',
    intuition: 'With 10 branches there are only 1024 sets of open branches. For each one, run Floyd–Warshall on just the open nodes and check every pair. 1024 · 1000 steps is tiny.',
    pattern: { name: 'Bitmask over nodes plus Floyd', signals: ['n at most 10', 'All-pairs check'] },
    viz: 'graph',
    dryRun: {
      input: 'n 3, max 5, roads 0-1 2, 1-2 10, 0-2 10',
      steps: [
        { note: 'Empty set and each single branch: 4 sets.', state: '4' },
        { note: '{0, 1}: distance 2. Fine.', state: '5' },
        { note: 'Any set with 2 and another branch: distance 10 or more.', state: '5' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Floyd per subset', idea: 'For each mask, copy the edges between open nodes, run Floyd, check the max.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), maxD = ni(), m = ni();
        long INF = Long.MAX_VALUE / 4;
        long[][] w = new long[n][n];
        for (long[] row : w) Arrays.fill(row, INF);
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni(), c = ni();
            w[u][v] = Math.min(w[u][v], c);
            w[v][u] = Math.min(w[v][u], c);
        }
        int count = 0;
        for (int mask = 0; mask < (1 << n); mask++) {
            long[][] d = new long[n][n];
            for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = i == j ? 0 : w[i][j];
            for (int k = 0; k < n; k++) {
                if ((mask >> k & 1) == 0) continue;
                for (int i = 0; i < n; i++)
                    for (int j = 0; j < n; j++)
                        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
            }
            boolean ok = true;
            for (int i = 0; i < n && ok; i++)
                for (int j = 0; j < n && ok; j++)
                    if ((mask >> i & 1) == 1 && (mask >> j & 1) == 1 && d[i][j] > maxD) ok = false;
            if (ok) count++;
        }
        System.out.println(count);
    }
}`), tc: 'O(2^n · n³)', sc: 'O(n²)', why: 'Only open nodes are used as stopovers, so paths through closed branches are never formed.', gain: 'Simple and well inside the limits.' },
    ],
    edgeCases: ['Parallel roads: keep the shortest.', 'Disconnected open branches: infinite distance fails.', 'The empty set always counts.'],
    related: ['a2z-floyd-warshall', 'a2z-subsets', 'a2z-city-fewest-neighbours'],
  },
  {
    id: 'lc-minimum-total-space-wasted-with-k-resizing-operations',
    gist: 'nums[t] is how many items you hold at time t. You pick an array size at time 0 and may resize at most k times. At each time the size must be at least nums[t], and the waste is size − nums[t]. Print the least total waste. The first line holds n (1 to 200) and k (0 to n − 1), the second the numbers (1 to 10⁶).',
    example: '10 20, k 0 → 10. 10 20 30, k 1 → 10. 10 20 15 30 20, k 2 → 15.',
    intuition: 'k resizes split time into at most k + 1 blocks. In a block, the best size is the block’s maximum, so its waste is max · length − sum. Then it is a classic partition DP: dp[i][j] = least waste for the first i times using j blocks.',
    pattern: { name: 'Partition into k + 1 blocks', signals: ['Split an array into at most k parts', 'Cost of a part is easy to compute'] },
    dryRun: {
      input: '10 20 15 30 20, k 2',
      steps: [
        { note: 'Blocks [10] [20 15] [30 20].', state: '' },
        { note: 'Waste 0 + 5 + 10.', state: '15' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every set of cuts', idea: 'Choose up to k cut points.', code: java`
// for each choice of cut positions: add block wastes`, tc: 'O(C(n, k) · n)', sc: 'O(k)', why: 'Too many ways to cut.' },
      { level: 'optimal', name: 'Partition DP', idea: 'dp[j][i] = min over l of dp[j − 1][l] + waste(l..i − 1). Grow blocks backwards to keep max and sum.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long INF = Long.MAX_VALUE / 4;
        long[][] dp = new long[k + 2][n + 1];
        for (long[] row : dp) Arrays.fill(row, INF);
        dp[0][0] = 0;
        for (int j = 1; j <= k + 1; j++)
            for (int i = 1; i <= n; i++) {
                long mx = 0, sum = 0;
                for (int l = i - 1; l >= 0; l--) {
                    mx = Math.max(mx, a[l]);
                    sum += a[l];
                    if (dp[j - 1][l] < INF) dp[j][i] = Math.min(dp[j][i], dp[j - 1][l] + mx * (i - l) - sum);
                }
            }
        long best = INF;
        for (int j = 1; j <= k + 1; j++) best = Math.min(best, dp[j][n]);
        System.out.println(best);
    }
}`), tc: 'O(k · n²)', sc: 'O(k · n)', why: 'About 8 million steps at the top end.', gain: 'Polynomial instead of choosing cuts.' },
    ],
    edgeCases: ['k = 0: one block, max · n − sum.', 'k ≥ n − 1: every time its own block, waste 0.', 'Using fewer than k resizes is allowed.'],
    related: ['a2z-partition-max-sum', 'a2z-mcm', 'a2z-palindrome-partitioning-ii'],
  },
  {
    id: 'lc-find-the-number-of-subsequences-with-equal-gcd',
    gist: 'Count pairs of non-empty subsequences that use different indices and have the same GCD. The pair (A, B) counts separately from (B, A). Print the count mod 10⁹ + 7. The first line holds n (1 to 200), the second the numbers (1 to 200).',
    example: '1 2 3 4 → 10. 10 20 30 → 2. 1 1 1 1 → 50.',
    intuition: 'Each number goes to the first subsequence, the second, or neither. Track the two GCDs so far as a pair (g1, g2), with 0 meaning empty. Values stay at most 200, so there are about 40 thousand states, updated once per number.',
    pattern: { name: 'DP on a pair of GCDs', signals: ['Split items three ways', 'GCD has few values'] },
    dryRun: {
      input: '10 20 30',
      steps: [
        { note: 'GCD 10 needs 10 itself, or 20 and 30 together. {10} and {20, 30} match.', state: '' },
        { note: 'GCD 20 or 30 would need two copies. Count both orders.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All three-way splits', idea: 'Assign each index to A, B or neither.', code: java`
// 3^n assignments`, tc: 'O(3^n · n)', sc: 'O(n)', why: 'n is up to 200.' },
      { level: 'optimal', name: 'dp[g1][g2]', idea: 'For each number, each state can skip it, add it to the first, or add it to the second.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        final long MOD = 1_000_000_007L;
        int M = 200;
        int[][] g = new int[M + 1][M + 1];
        for (int x = 0; x <= M; x++)
            for (int y = 0; y <= M; y++) { int a = x, b = y; while (b != 0) { int t = a % b; a = b; b = t; } g[x][y] = a; }
        long[][] dp = new long[M + 1][M + 1];
        dp[0][0] = 1;
        for (int t = 0; t < n; t++) {
            int v = ni();
            long[][] nd = new long[M + 1][M + 1];
            for (int a = 0; a <= M; a++)
                for (int b = 0; b <= M; b++) {
                    long c = dp[a][b];
                    if (c == 0) continue;
                    nd[a][b] = (nd[a][b] + c) % MOD;
                    int na = g[a][v], nb = g[b][v];
                    nd[na][b] = (nd[na][b] + c) % MOD;
                    nd[a][nb] = (nd[a][nb] + c) % MOD;
                }
            dp = nd;
        }
        long ans = 0;
        for (int x = 1; x <= M; x++) ans = (ans + dp[x][x]) % MOD;
        System.out.println(ans);
    }
}`), tc: 'O(n · 200²)', sc: 'O(200²)', why: 'Eight million state updates.', gain: 'gcd(0, v) = v handles the empty start, and a table of GCDs keeps each step O(1).' },
    ],
    edgeCases: ['n = 1: no pair, 0.', 'All equal numbers: many pairs.', 'Exclude empty subsequences by skipping g = 0.'],
    related: ['a2z-gcd', 'a2z-count-subsets-sum-k', 'a2z-subsets'],
  },
  {
    id: 'lc-maximum-number-of-ones',
    gist: 'A width × height grid holds 0s and 1s, and every sideLength × sideLength square in it may hold at most maxOnes ones. Print the most ones the grid can hold. The input holds width, height (1 to 100), sideLength and maxOnes.',
    example: '3 3 2 1 → 4. 3 3 2 2 → 6.',
    intuition: 'Cells whose row and column agree mod sideLength always fall into the same spot of every square. So every square holds exactly one cell of each “spot class”. If you set a spot to 1, set all of its cells to 1. Pick the maxOnes spots that appear most often in the grid.',
    pattern: { name: 'Classes by position mod side', signals: ['Every window has the same limit', 'Tiling repeats'] },
    dryRun: {
      input: '3 3 2 1',
      steps: [
        { note: 'Spot (0,0) appears at rows 0, 2 and cols 0, 2: 4 times.', state: '' },
        { note: 'Other spots appear 2 or 1 times.', state: '' },
        { note: 'Take the best one.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all grids', idea: 'Search every 0/1 grid and check each square.', code: java`
// 2^(width · height) grids`, tc: 'exponential', sc: 'O(w · h)', why: 'Hopeless beyond a few cells.' },
      { level: 'optimal', name: 'Count each spot, take the top', idea: 'count(i, j) = ((width − 1 − i) / side + 1) · ((height − 1 − j) / side + 1).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int w = ni(), h = ni(), s = ni(), k = ni();
        List<Integer> cnt = new ArrayList<>();
        for (int i = 0; i < s; i++)
            for (int j = 0; j < s; j++)
                cnt.add(((w - 1 - i) / s + 1) * ((h - 1 - j) / s + 1));
        cnt.sort(Collections.reverseOrder());
        int ans = 0;
        for (int i = 0; i < k; i++) ans += cnt.get(i);
        System.out.println(ans);
    }
}`), tc: 'O(s² log s)', sc: 'O(s²)', why: 'One count per spot.', gain: 'No search.' },
    ],
    edgeCases: ['sideLength larger than the grid: some spots appear 0 times.', 'maxOnes = side²: every cell can be 1.', 'maxOnes = 0: 0.'],
    related: ['a2z-set-matrix-zeroes', 'a2z-spiral-matrix', 'a2z-min-coins-greedy'],
  },
  {
    id: 'lc-number-of-ways-to-separate-numbers',
    gist: 'A digit string was made by writing a non-decreasing list of positive numbers without separators or leading zeros. Print how many lists could have produced it, mod 10⁹ + 7. The input holds the string (1 to 3500 digits).',
    example: '327 → 2 (3,27 and 327). 094 → 0. 9999999999999 → 101.',
    intuition: 'Let ways(i, l) count splits of the first i digits whose last number has length l. The previous number ends at i − l and must be shorter, or the same length and not bigger. Shorter ones are a prefix sum. Equal length needs a fast comparison, which a longest-common-prefix table gives in O(1).',
    pattern: { name: 'DP with LCP comparisons', signals: ['Split a string into increasing numbers', 'Compare equal-length substrings fast'] },
    dryRun: {
      input: '327',
      steps: [
        { note: 'Last number 327: one way.', state: '1' },
        { note: 'Last number 27, before it 3 (shorter): one way.', state: '2' },
        { note: 'Last number 7: before it 32 is bigger, and 3 then 2 decreases.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare strings directly', idea: 'Same DP, but compare equal-length numbers digit by digit.', code: java`
// dp[i][l] += dp[i-l][l] if s.substring(i-2l, i-l) <= s.substring(i-l, i)`, tc: 'O(n³)', sc: 'O(n²)', why: '4·10¹⁰ steps for 3500 digits.' },
      { level: 'optimal', name: 'Prefix sums plus LCP', idea: 'lcp[a][b] is built from the back. pre[i][l] sums ways(i, 1..l).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        final int MOD = 1_000_000_007;
        short[][] lcp = new short[n + 1][];
        lcp[n] = new short[1];
        for (int a = n - 1; a >= 0; a--) {
            lcp[a] = new short[n - a];
            for (int d = 1; a + d < n; d++)
                if (s.charAt(a) == s.charAt(a + d))
                    lcp[a][d] = (short) (1 + (a + 1 + d < n ? lcp[a + 1][d] : 0));
        }
        int[][] pre = new int[n + 1][];
        pre[0] = new int[1];
        for (int i = 1; i <= n; i++) {
            pre[i] = new int[i + 1];
            for (int l = 1; l <= i; l++) {
                long ways = 0;
                int st = i - l;
                if (s.charAt(st) != '0') {
                    if (st == 0) ways = 1;
                    else {
                        ways = pre[st][Math.min(l - 1, st)];
                        if (l <= st) {
                            int a = st - l, common = lcp[a][l];
                            if (common >= l || s.charAt(a + common) < s.charAt(st + common))
                                ways += pre[st][l] - pre[st][l - 1];
                        }
                    }
                }
                pre[i][l] = (int) (((pre[i][l - 1] + ways) % MOD + MOD) % MOD);
            }
        }
        System.out.println(pre[n][n]);
    }
}`), tc: 'O(n²)', sc: 'O(n²) in small arrays', why: 'Each (i, l) is O(1). Jagged arrays and shorts keep memory near 40 MB.', gain: 'From cubic to quadratic.' },
    ],
    edgeCases: ['A leading 0 anywhere a number starts: that split is invalid.', 'The whole string is always one option if it starts with 1 to 9.', 'Equal neighbours are allowed (non-decreasing).'],
    related: ['a2z-partition-max-sum', 'a2z-palindrome-partitioning-ii', 'a2z-longest-common-prefix'],
  },
  {
    id: 'lc-make-the-xor-of-all-segments-equal-to-zero',
    gist: 'Change as few elements as possible so that every window of length k has XOR 0. Print that number. The first line holds n (1 to 2000) and k, the second the numbers (below 2¹⁰).',
    example: '1 2 0 3 0, k 1 → 3. 3 4 5 2 1 7 3 4 7, k 3 → 3. 1 2 4 1 2 5 1 2 6, k 3 → 3.',
    intuition: 'If every window of length k has XOR 0, then nums[i] = nums[i + k] for all i. So the array is fixed by its first k values, one per group of positions with the same index mod k, and those k values must XOR to 0. Go group by group: dp[x] = fewest changes so the groups so far XOR to x. A group either takes a value already in it (keeping those copies) or any value at all (changing the whole group).',
    pattern: { name: 'Group by index mod k, XOR DP', signals: ['Every window of size k has the same property', 'Small value range'] },
    dryRun: {
      input: '1 2 4 1 2 5 1 2 6, k 3',
      steps: [
        { note: 'Groups: {1,1,1} {2,2,2} {4,5,6}.', state: '' },
        { note: 'Keep 1 and 2 free. The third group must be 1 ^ 2 = 3.', state: '' },
        { note: 'No 3 in it: change all three.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every first window', idea: 'Choose k values with XOR 0 and count mismatches.', code: java`
// 1024^(k-1) choices`, tc: 'exponential in k', sc: 'O(k)', why: 'Far too many.' },
      { level: 'optimal', name: 'DP over groups and XOR', idea: 'new[x] = min(min(old) + size, min over v in group of old[x ^ v] + size − freq[v]).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int X = 1024, INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[X];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int g = 0; g < k; g++) {
            int[] freq = new int[X];
            int size = 0;
            List<Integer> vals = new ArrayList<>();
            for (int i = g; i < n; i += k) { if (freq[a[i]]++ == 0) vals.add(a[i]); size++; }
            int best = INF;
            for (int v : dp) best = Math.min(best, v);
            int[] nd = new int[X];
            Arrays.fill(nd, best + size);
            for (int x = 0; x < X; x++)
                for (int v : vals)
                    if (dp[x ^ v] < INF) nd[x] = Math.min(nd[x], dp[x ^ v] + size - freq[v]);
            dp = nd;
        }
        System.out.println(dp[0]);
    }
}`), tc: 'O(1024 · n)', sc: 'O(1024)', why: 'Each group pays 1024 times its number of distinct values, which add up to at most n.', gain: 'The “change everything” option is one minimum per group.' },
    ],
    edgeCases: ['k = 1: every element must be 0.', 'k = n: one window, change at most one element.', 'Groups can have different sizes.'],
    related: ['a2z-subarray-xor-k', 'a2z-count-subsets-sum-k', 'a2z-ninja-training'],
  },
];
