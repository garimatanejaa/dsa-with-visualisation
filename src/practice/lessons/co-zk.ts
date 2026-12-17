import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZK. */
export const CO_ZK: Lesson[] = [
  {
    id: 'lc-painting-the-walls',
    gist: 'A paid painter paints wall i in time[i] units for cost[i]. A free painter paints any wall in 1 unit for free, but only while the paid painter is busy. Print the least total cost to paint all n walls. The first line holds n (1 to 500), then the costs (up to 10⁶) and the times (1 to 500).',
    example: 'cost 1 2 3 2, time 1 2 3 2 → 3. cost 2 3 4 2, time 1 1 1 1 → 4.',
    intuition: 'When the paid painter takes wall i, the free painter can do time[i] other walls in that window. So paying for wall i covers 1 + time[i] walls. You need to cover n walls for the least cost: a 0/1 knapsack where the “weight” is walls covered, capped at n.',
    pattern: { name: '0/1 knapsack on coverage', signals: ['Pick items to reach a target', 'Each item covers more than itself'] },
    viz: 'dp-table',
    dryRun: {
      input: 'cost 2 3 4 2, time 1 1 1 1',
      steps: [
        { note: 'Each paid wall covers 2 walls.', state: '' },
        { note: 'Two cheapest walls, cost 2 + 2, cover 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every paid set', idea: 'For each subset paid, check if 1 + time sums reach n.', code: java`
// for mask: if sum(1 + time[i]) >= n: best = min(best, sum(cost[i]))`, tc: 'O(2^n · n)', sc: 'O(1)', why: 'n is up to 500.' },
      { level: 'optimal', name: 'Knapsack, capped at n', idea: 'dp[j] = least cost to cover j walls. Go over walls, and j from n down.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] cost = new int[n], time = new int[n];
        for (int i = 0; i < n; i++) cost[i] = ni();
        for (int i = 0; i < n; i++) time[i] = ni();
        long INF = Long.MAX_VALUE / 2;
        long[] dp = new long[n + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int i = 0; i < n; i++)
            for (int j = n; j >= 0; j--) {
                if (dp[j] == INF) continue;
                int to = Math.min(n, j + 1 + time[i]);
                dp[to] = Math.min(dp[to], dp[j] + cost[i]);
            }
        System.out.println(dp[n]);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Each wall is offered once to each coverage level.', gain: 'Capping at n keeps the table small.' },
    ],
    edgeCases: ['One wall: pay for it.', 'Going from high j down keeps each wall used once.', 'Large times: one paid wall can cover everything.'],
    related: ['a2z-knapsack-01', 'a2z-subset-sum', 'a2z-min-coins-greedy'],
  },
  {
    id: 'lc-partition-array-into-two-arrays-to-minimize-sum-difference',
    gist: 'Split 2n numbers into two groups of n each so the difference of their sums is as small as possible. Print that difference. The first line holds 2n (2 to 30), the second the numbers (−10⁷ to 10⁷).',
    example: '3 9 7 3 → 2. −36 36 → 72. 2 −1 0 4 −2 −9 → 0.',
    intuition: 'Trying all splits of 30 numbers is too many, but 15 is fine. Split the array in half. In the left half, list every subset sum grouped by size k. If you take k from the left, you take n − k from the right. For each left sum, binary-search the right list for the sum that brings the group closest to half the total.',
    pattern: { name: 'Meet in the middle', signals: ['n up to about 30', 'Subset sums with a size rule'] },
    dryRun: {
      input: '3 9 7 3',
      steps: [
        { note: 'Total 22, target group sum 11. Left 3 9, right 7 3.', state: '' },
        { note: 'Take 1 from left: 3 or 9. Take 1 from right: 3 or 7.', state: '' },
        { note: '3 + 7 = 10 or 9 + 3 = 12. Group 10 vs 12.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All splits', idea: 'Every subset of size n.', code: java`
// for mask with popcount n: diff = |total - 2 * sum(mask)|`, tc: 'O(2^(2n))', sc: 'O(1)', why: '2³⁰ masks.' },
      { level: 'optimal', name: 'Half sums by size, then binary search', idea: 'Sort the right half’s sums for each size, and for each left sum look for the partner closest to total / 2.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int N = ni(), n = N / 2;
        long[] a = new long[N];
        long total = 0;
        for (int i = 0; i < N; i++) { a[i] = ni(); total += a[i]; }
        List<List<Long>> L = new ArrayList<>(), Rt = new ArrayList<>();
        for (int k = 0; k <= n; k++) { L.add(new ArrayList<>()); Rt.add(new ArrayList<>()); }
        for (int m = 0; m < (1 << n); m++) {
            long sl = 0, sr = 0;
            for (int i = 0; i < n; i++) if ((m >> i & 1) == 1) { sl += a[i]; sr += a[n + i]; }
            int k = Integer.bitCount(m);
            L.get(k).add(sl);
            Rt.get(k).add(sr);
        }
        long best = Long.MAX_VALUE;
        for (int k = 0; k <= n; k++) {
            long[] r = Rt.get(n - k).stream().mapToLong(Long::longValue).toArray();
            Arrays.sort(r);
            for (long s : L.get(k)) {
                long want = total - 2 * s;
                int lo = 0, hi = r.length;
                while (lo < hi) { int mid = (lo + hi) / 2; if (2 * r[mid] < want) lo = mid + 1; else hi = mid; }
                for (int idx = lo - 1; idx <= lo; idx++)
                    if (idx >= 0 && idx < r.length) best = Math.min(best, Math.abs(total - 2 * (s + r[idx])));
            }
        }
        System.out.println(best);
    }
}`), tc: 'O(2^n · n)', sc: 'O(2^n)', why: 'About 33 thousand sums per half, each searched once.', gain: 'From 2³⁰ to about 2¹⁵ · 15.' },
    ],
    edgeCases: ['Negative numbers: the search works on sums, signs don’t matter.', 'n = 1: the two numbers apart.', 'Check both neighbours of the search point.'],
    related: ['a2z-min-subset-diff', 'a2z-subset-sums', 'a2z-partition-equal'],
  },
  {
    id: 'lc-minimum-cost-to-convert-string-i',
    gist: 'You can change letter original[i] into changed[i] for cost[i], any number of times. Print the least cost to turn source into target, or −1. The first two lines hold source and target (same length, up to 10⁵), the third m (up to 2000), then m lines with original, changed and cost (up to 10⁶).',
    example: 'abcd → acbe with rules a→b 2, b→c 5, c→b 5, c→e 1, e→b 2, d→e 20 → 28.',
    intuition: 'Each letter position is its own problem: the cheapest way from one letter to another, possibly through others. That is shortest paths on a graph with 26 nodes, so run Floyd–Warshall once, then add up the costs per position.',
    pattern: { name: 'All-pairs shortest path on a tiny graph', signals: ['Chains of replacements', 'Only 26 states'] },
    viz: 'graph',
    dryRun: {
      input: 'abcd → acbe',
      steps: [
        { note: 'a stays a. b→c costs 5.', state: '5' },
        { note: 'c→b: direct 5, but c→e→b costs 1 + 2 = 3.', state: '8' },
        { note: 'd→e: only the direct rule, 20.', state: '28' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search per position', idea: 'Run Dijkstra from each source letter at each position.', code: java`
// for each i with s[i] != t[i]: dijkstra(s[i]) on 26 nodes`, tc: 'O(n · m log 26)', sc: 'O(m)', why: 'Repeats the same 26 searches many times.' },
      { level: 'optimal', name: 'Floyd–Warshall on letters', idea: 'dist[x][y] over 26 letters, then sum dist[s[i]][t[i]].', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int m = Integer.parseInt(br.readLine().trim());
        long INF = Long.MAX_VALUE / 4;
        long[][] d = new long[26][26];
        for (int i = 0; i < 26; i++) { Arrays.fill(d[i], INF); d[i][i] = 0; }
        for (int i = 0; i < m; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int x = st.nextToken().charAt(0) - 'a', y = st.nextToken().charAt(0) - 'a';
            d[x][y] = Math.min(d[x][y], Long.parseLong(st.nextToken()));
        }
        for (int k = 0; k < 26; k++)
            for (int i = 0; i < 26; i++)
                for (int j = 0; j < 26; j++)
                    if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
        long total = 0;
        for (int i = 0; i < s.length(); i++) {
            long c = d[s.charAt(i) - 'a'][t.charAt(i) - 'a'];
            if (c >= INF) { System.out.println(-1); return; }
            total += c;
        }
        System.out.println(total);
    }
}`), tc: 'O(26³ + m + n)', sc: 'O(26²)', why: 'The graph is tiny, so the cubic step is constant.', gain: 'Each position is O(1).' },
    ],
    edgeCases: ['Same letter: cost 0.', 'Several rules for the same pair: keep the cheapest.', 'One unreachable letter makes the answer −1.'],
    related: ['a2z-floyd-warshall', 'a2z-dijkstra', 'a2z-word-ladder'],
  },
  {
    id: 'lc-maximum-height-by-stacking-cuboids',
    gist: 'You can rotate each cuboid and stack one on another only if every dimension of the top one is at most the matching dimension below. Print the tallest stack. The first line holds n (1 to 100), then n lines with three dimensions (1 to 100).',
    example: '[50 45 20] [95 37 53] [45 23 12] → 190.',
    intuition: 'Sorting each cuboid’s own dimensions is always best: the largest side becomes the height and it is easiest to fit. Then sort all cuboids, and the stack is a chain where each fits on the next. That is longest increasing subsequence, but adding heights instead of counting.',
    pattern: { name: 'Sort, then weighted LIS', signals: ['Nesting in several dimensions', 'Free rotation'] },
    dryRun: {
      input: '[50 45 20] [95 37 53] [45 23 12]',
      steps: [
        { note: 'Sort each: 20 45 50, 37 53 95, 12 23 45.', state: '' },
        { note: 'Order: 12 23 45, 20 45 50, 37 53 95.', state: '' },
        { note: 'They chain: 45 + 50 + 95.', state: '190' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every order and rotation', idea: 'Search all stacks.', code: java`
// backtracking over cuboids and their 6 rotations`, tc: 'exponential', sc: 'O(n)', why: 'Far too many choices.' },
      { level: 'optimal', name: 'Sort twice, then DP', idea: 'dp[i] = tallest stack with cuboid i on top of the ones before it.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] c = new int[n][3];
        for (int i = 0; i < n; i++) { for (int j = 0; j < 3; j++) c[i][j] = ni(); Arrays.sort(c[i]); }
        Arrays.sort(c, (x, y) -> x[0] != y[0] ? x[0] - y[0] : x[1] != y[1] ? x[1] - y[1] : x[2] - y[2]);
        int[] dp = new int[n];
        int best = 0;
        for (int i = 0; i < n; i++) {
            dp[i] = c[i][2];
            for (int j = 0; j < i; j++)
                if (c[j][0] <= c[i][0] && c[j][1] <= c[i][1] && c[j][2] <= c[i][2])
                    dp[i] = Math.max(dp[i], dp[j] + c[i][2]);
            best = Math.max(best, dp[i]);
        }
        System.out.println(best);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Each pair is checked once.', gain: 'Rotations are settled by one sort per cuboid.' },
    ],
    edgeCases: ['Identical cuboids stack.', 'One cuboid: its largest side.', 'Sorting cuboids makes sure every possible support comes earlier.'],
    related: ['a2z-lis', 'a2z-largest-divisible-subset', 'a2z-longest-string-chain'],
  },
  {
    id: 'lc-stone-game-viii',
    gist: 'Alice and Bob take turns. While at least two stones remain, a player removes the leftmost x stones (x > 1), scores their sum, and puts one stone with that sum back on the left. Alice wants to maximise her score minus Bob’s, and Bob to minimise it. Print the result. The first line holds n (2 to 10⁵), the second the stones (−10⁴ to 10⁴).',
    example: '−1 2 −3 4 −5 → 5. 7 −6 5 10 5 −2 −6 → 13.',
    intuition: 'The new stone carries the sum of what was taken, so the leftmost stone is always a prefix sum. Taking up to index i scores pre[i], whoever does it. Let best(i) be the best score difference for the player to move when they must take at least up to i. Then best(i) = max(best(i + 1), pre[i] − best(i + 1)), filled from the right.',
    pattern: { name: 'Game DP with prefix sums', signals: ['Two players, optimal play', 'Merged stones keep a running sum'] },
    dryRun: {
      input: '−1 2 −3 4 −5',
      steps: [
        { note: 'Prefix sums: −1 1 −2 2 −3. Start with best = −3 (take all).', state: '−3' },
        { note: 'i = 3: max(−3, 2 − (−3)) = 5.', state: '5' },
        { note: 'i = 2: max(5, −2 − 5) = 5. i = 1: max(5, 1 − 5) = 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every move', idea: 'Recursion over how many stones to take each turn.', code: java`
// f(i) = max over j >= i of pre[j] - f(j + 1)`, tc: 'O(n²)', sc: 'O(n)', why: 'Each state looks at every later choice.' },
      { level: 'optimal', name: 'Suffix maximum', idea: 'best(i) = max(best(i + 1), pre[i] − best(i + 1)), from the right.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] pre = new long[n];
        for (int i = 0; i < n; i++) pre[i] = (i > 0 ? pre[i - 1] : 0) + ni();
        long best = pre[n - 1];
        for (int i = n - 2; i >= 1; i--) best = Math.max(best, pre[i] - best);
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'The max over later choices is carried along.', gain: 'From quadratic to linear.' },
    ],
    edgeCases: ['Two stones: Alice must take both.', 'All negative: still forced to take at least two.', 'The first move must take index 1 or later, so the loop stops at 1.'],
    related: ['a2z-subarray-sum-k', 'a2z-frog-jump', 'a2z-maximum-subarray'],
  },
  {
    id: 'lc-minimum-xor-sum-of-two-arrays',
    gist: 'Rearrange nums2 to make the sum of nums1[i] XOR nums2[i] as small as possible. Print that sum. The first line holds n (1 to 14), then each array on its own line (up to 10⁷).',
    example: '1 2 and 2 3 → 2. 1 0 3 and 5 3 4 → 8.',
    intuition: 'This is an assignment problem, but n is at most 14. Go through nums1 in order and remember which nums2 elements are used as a bitmask. dp[mask] is the least cost after matching the first popcount(mask) elements of nums1.',
    pattern: { name: 'Bitmask DP for assignment', signals: ['Match two small sets', 'n around 15'] },
    dryRun: {
      input: '1 0 3 and 5 3 4',
      steps: [
        { note: 'Matching in order: 1↔5 is 4, 0↔3 is 3, 3↔4 is 7. Total 14.', state: '14' },
        { note: 'Better: 1↔5 is 4, 0↔4 is 4, 3↔3 is 0.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All permutations', idea: 'Try every order of nums2.', code: java`
// for each permutation p: sum nums1[i] ^ nums2[p[i]]`, tc: 'O(n! · n)', sc: 'O(n)', why: '14! is about 87 billion.' },
      { level: 'optimal', name: 'dp over used masks', idea: 'dp[mask | 1 << j] = min(dp[mask] + (nums1[i] ^ nums2[j])) where i = popcount(mask).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++) b[i] = ni();
        long[] dp = new long[1 << n];
        Arrays.fill(dp, Long.MAX_VALUE);
        dp[0] = 0;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] == Long.MAX_VALUE) continue;
            int i = Integer.bitCount(mask);
            if (i == n) continue;
            for (int j = 0; j < n; j++)
                if ((mask >> j & 1) == 0)
                    dp[mask | 1 << j] = Math.min(dp[mask | 1 << j], dp[mask] + (a[i] ^ b[j]));
        }
        System.out.println(dp[(1 << n) - 1]);
    }
}`), tc: 'O(2^n · n)', sc: 'O(2^n)', why: 'About 230 thousand states for n = 14.', gain: 'Orders don’t matter, only which elements are used.' },
    ],
    edgeCases: ['n = 1.', 'Equal arrays: 0.', 'XOR of values up to 10⁷ fits an int, the sum fits a long.'],
    related: ['a2z-subsets', 'a2z-assign-cookies', 'a2z-ninja-training'],
  },
  {
    id: 'lc-number-of-subarrays-with-and-value-of-k',
    gist: 'Count the subarrays whose bitwise AND equals k. The first line holds n (1 to 10⁵) and k, the second the numbers (0 to 10⁹).',
    example: '1 1 1, k 1 → 6. 1 1 2, k 1 → 3. 1 2 3, k 2 → 2.',
    intuition: 'AND only turns bits off. So the ANDs of all subarrays ending at i take at most about 31 different values. Keep those values with their counts, extend them by nums[i] at each step, merge equal ones, and add the count stored for k.',
    pattern: { name: 'Few distinct ANDs per end', signals: ['Subarray AND or OR', 'Values only shrink or only grow'] },
    dryRun: {
      input: '1 2 3, k 2',
      steps: [
        { note: 'End at 0: {1: 1}.', state: '0' },
        { note: 'End at 1: 1 & 2 = 0, plus 2. {0: 1, 2: 1}.', state: '1' },
        { note: 'End at 2: 0, 2 & 3 = 2, plus 3. {0: 1, 2: 1, 3: 1}.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray', idea: 'Extend each start and keep a running AND.', code: java`
// for i: v = -1; for j >= i: v &= a[j]; if v == k: cnt++`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Carry the distinct ANDs', idea: 'A small list of (value, count) pairs for subarrays ending at i.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long ans = 0;
        int[] vals = new int[40], cnts = new int[40];
        int sz = 0;
        for (int i = 0; i < n; i++) {
            int x = ni();
            int[] nv = new int[40], nc = new int[40];
            int nsz = 0;
            for (int t = 0; t < sz; t++) {
                int v = vals[t] & x;
                if (nsz > 0 && nv[nsz - 1] == v) nc[nsz - 1] += cnts[t];
                else { nv[nsz] = v; nc[nsz++] = cnts[t]; }
            }
            if (nsz > 0 && nv[nsz - 1] == x) nc[nsz - 1]++;
            else { nv[nsz] = x; nc[nsz++] = 1; }
            vals = nv; cnts = nc; sz = nsz;
            for (int t = 0; t < sz; t++) if (vals[t] == k) ans += cnts[t];
        }
        System.out.println(ans);
    }
}`), tc: 'O(n · 31)', sc: 'O(31)', why: 'Each list has at most one value per bit-count drop.', gain: 'Linear in n.' },
    ],
    edgeCases: ['k = 0 with many zeros: the count can reach n²/2, so use a long.', 'Equal ANDs sit next to each other in the list, older ones first, so merging neighbours is enough.', 'k with a bit that no number has: 0.'],
    related: ['a2z-subarray-xor-k', 'a2z-count-set-bits', 'a2z-binary-subarrays-sum'],
  },
  {
    id: 'lc-painting-a-grid-with-three-different-colors',
    gist: 'Colour an m × n grid with red, green and blue so no two neighbouring cells match. Print the number of ways mod 10⁹ + 7. The input holds m (1 to 5) and n (1 to 1000).',
    example: 'm 1, n 1 → 3. m 1, n 2 → 6. m 5, n 5 → 580986.',
    intuition: 'A column has at most 5 cells, so there are at most 3⁵ = 243 colourings of a column, and fewer that are valid on their own (48 for m = 5). Two columns can sit side by side if no row repeats a colour. Count column by column: ways[next] = sum of ways[prev] over compatible pairs.',
    pattern: { name: 'DP over column states', signals: ['One short side', 'Neighbour rules'] },
    dryRun: {
      input: 'm 1, n 2',
      steps: [
        { note: 'Column states: R, G, B. One way each.', state: '3' },
        { note: 'Next column: each state follows the 2 others.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Colour cell by cell', idea: 'Backtracking over every cell.', code: java`
// try 3 colours per cell, check up and left`, tc: 'O(3^(m · n))', sc: 'O(m · n)', why: 'Hopeless for n = 1000.' },
      { level: 'optimal', name: 'Column states', idea: 'List valid columns, precompute compatible pairs, then run n − 1 steps.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        final long MOD = 1_000_000_007L;
        List<int[]> st = new ArrayList<>();
        int total = 1;
        for (int i = 0; i < m; i++) total *= 3;
        for (int code = 0; code < total; code++) {
            int[] col = new int[m];
            int c = code;
            boolean ok = true;
            for (int i = 0; i < m; i++) { col[i] = c % 3; c /= 3; if (i > 0 && col[i] == col[i - 1]) ok = false; }
            if (ok) st.add(col);
        }
        int S = st.size();
        List<List<Integer>> nxt = new ArrayList<>();
        for (int a = 0; a < S; a++) {
            nxt.add(new ArrayList<>());
            for (int b = 0; b < S; b++) {
                boolean ok = true;
                for (int i = 0; i < m && ok; i++) if (st.get(a)[i] == st.get(b)[i]) ok = false;
                if (ok) nxt.get(a).add(b);
            }
        }
        long[] dp = new long[S];
        Arrays.fill(dp, 1);
        for (int col = 1; col < n; col++) {
            long[] nd = new long[S];
            for (int a = 0; a < S; a++) for (int b : nxt.get(a)) nd[b] = (nd[b] + dp[a]) % MOD;
            dp = nd;
        }
        long ans = 0;
        for (long v : dp) ans = (ans + v) % MOD;
        System.out.println(ans);
    }
}`), tc: 'O(n · S²)', sc: 'O(S²)', why: 'S is 48 at most, so about 2.3 million steps.', gain: 'The long side only affects the number of steps.' },
    ],
    edgeCases: ['m = 1: 3 · 2^(n − 1).', 'n = 1: just the valid columns.', 'Take the mod at each step.'],
    related: ['a2z-ninja-training', 'a2z-unique-paths', 'a2z-count-good-numbers'],
  },
];
