import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const KNAP_FORMAT = 'The first line holds n and the capacity W (n up to 1000, W up to 10⁴), the second the n values (1 to 10⁴), the third the n weights (1 to 10⁴).';

export const A2Z_DP_C: Lesson[] = [
  {
    id: 'a2z-count-partitions-diff',
    gist: 'Count the ways to split an array into two groups S1 and S2 (every element in exactly one) so that sum(S1) − sum(S2) = d with S1 the larger group, modulo 1 000 000 007. Splits are told apart by which positions go where. The first line holds n and d (n up to 500, d up to 5·10⁵), the second the numbers (0 to 1000).',
    example: '5 2 6 4, d 3 → 1 ({6, 4} and {5, 2}). 1 1 1 1, d 0 → 6.',
    intuition: 'With S1 + S2 = total and S1 − S2 = d, the smaller group must sum to (total − d) / 2. So if total − d is negative or odd, the answer is 0; otherwise count the subsets with that sum, exactly as in counting subsets with sum k.',
    pattern: { name: 'Turn a difference into a target sum', signals: ['Two groups with a given difference'] },
    viz: 'lcs',
    dryRun: {
      input: '5 2 6 4, d 3',
      steps: [
        { note: 'Total 17, smaller group sums to (17 − 3) / 2 = 7.', state: '' },
        { note: 'Subsets with sum 7: {5, 2} only.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All 2ⁿ splits', idea: 'Check each difference.', code: java`
// recursion: element to S1 or S2`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Count subsets with sum (total − d) / 2', idea: 'One counting array.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), d = ni();
        final long MOD = 1_000_000_007L;
        int[] a = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        if (total - d < 0 || (total - d) % 2 == 1) { System.out.println(0); return; }
        int target = (total - d) / 2;                       // sum of the smaller group
        long[] ways = new long[target + 1];
        ways[0] = 1;
        for (int x : a)
            for (int s = target; s >= x; s--) ways[s] = (ways[s] + ways[s - x]) % MOD;
        System.out.println(ways[target]);
    }
}`), tc: 'O(n · total)', sc: 'O(total)', why: '500 · 2.5·10⁵ at most.', gain: 'Same code as counting subsets with sum k.' },
    ],
    edgeCases: ['Odd total − d: 0.', 'Zeros double the count, which the loop handles.'],
    related: ['a2z-count-subsets-sum-k', 'a2z-target-sum', 'a2z-min-subset-diff'],
  },
  {
    id: 'a2z-knapsack-01',
    gist: `Each item has a value and a weight and can be taken at most once. Pick items with total weight at most W and the largest total value. ${KNAP_FORMAT}`,
    example: 'W 4, values 1 2 3, weights 4 5 1 → 3. W 50, values 60 100 120, weights 10 20 30 → 220.',
    intuition: 'Think about one item at a time: either leave it, or take it and use up its weight. best[c] is the most value within capacity c using the items seen so far. Updating c from high to low makes sure each item is used once.',
    pattern: { name: '0/1 knapsack', signals: ['Capacity limit', 'Each item once', 'Maximise value'] },
    viz: 'dp-table',
    dryRun: {
      input: 'W 50',
      steps: [
        { note: 'After item 1 (10, 60): best[10..50] = 60.', state: '' },
        { note: 'After item 2 (20, 100): best[30..50] = 160.', state: '' },
        { note: 'After item 3 (30, 120): best[50] = max(160, best[20] + 120 = 220).', state: '220' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets', idea: 'Take or skip each item.', code: java`
static long f(int i, int c) { if (i < 0) return 0; long skip = f(i - 1, c);
  return wt[i] <= c ? Math.max(skip, val[i] + f(i - 1, c - wt[i])) : skip; }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Table n × W', idea: 'dp[i][c] from row i − 1.', code: java`
long[][] dp = new long[n + 1][W + 1];`, tc: 'O(n · W)', sc: 'O(n · W)', why: 'Every row stored.' },
      { level: 'optimal', name: 'One array, capacity from high to low', idea: 'Each item used once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), W = ni();
        int[] val = new int[n], wt = new int[n];
        for (int i = 0; i < n; i++) val[i] = ni();
        for (int i = 0; i < n; i++) wt[i] = ni();
        long[] best = new long[W + 1];
        for (int i = 0; i < n; i++)
            for (int c = W; c >= wt[i]; c--) best[c] = Math.max(best[c], best[c - wt[i]] + val[i]);
        System.out.println(best[W]);
    }
}`), tc: 'O(n · W)', sc: 'O(W)', why: '10⁷ steps.', gain: 'One row of memory.' },
    ],
    edgeCases: ['An item heavier than W is never taken.', 'Looping capacity upwards turns it into the unbounded version.'],
    related: ['a2z-unbounded-knapsack', 'a2z-subset-sum', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-coin-change',
    gist: 'Using coins of the given values, each as many times as you like, make exactly an amount with as few coins as possible. Print the count, or -1 if it cannot be made. The first line holds n and the amount (n up to 100, amount up to 10⁴), the second the coin values (1 to 10⁹).',
    example: 'Coins 1 2 5, amount 11 → 3 (5 + 5 + 1). Coins 2, amount 3 → -1.',
    intuition: 'Greedy (largest coin first) fails, for example coins 1 3 4 and amount 6 give 4 + 1 + 1 instead of 3 + 3. Instead let best[x] be the fewest coins for amount x: the last coin used is some c, so best[x] = 1 + min over coins of best[x − c].',
    pattern: { name: 'Unbounded DP, minimum count', signals: ['Unlimited use of each item', 'Fewest items'] },
    viz: 'dp-table',
    dryRun: {
      input: 'coins 1 2 5, amount 11',
      steps: [
        { note: 'best[5] = 1, best[6] = 2, best[10] = 2.', state: '' },
        { note: 'best[11] = 1 + min(best[10], best[9], best[6]) = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over the last coin', idea: 'Try every coin at every amount.', code: java`
static int f(int x) { if (x == 0) return 0; int b = INF; for (int c : coins) if (c <= x) b = Math.min(b, 1 + f(x - c)); return b; }`, tc: 'O(nᵃ)', sc: 'O(a)', why: 'Exponential in the amount.' },
      { level: 'optimal', name: 'Table over amounts', idea: 'best[x] = 1 + min best[x − c].', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), amount = ni();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = ni();
        final int INF = Integer.MAX_VALUE;
        int[] best = new int[amount + 1];
        Arrays.fill(best, INF);
        best[0] = 0;
        for (int x = 1; x <= amount; x++)
            for (int c : coins)
                if (c <= x && best[x - c] != INF) best[x] = Math.min(best[x], best[x - c] + 1);
        System.out.println(best[amount] == INF ? -1 : best[amount]);
    }
}`), tc: 'O(n · amount)', sc: 'O(amount)', why: '10⁶ steps.', gain: 'BFS over amounts also works, since every coin costs 1.' },
    ],
    edgeCases: ['Amount 0: 0 coins.', 'Coins bigger than the amount are skipped.'],
    related: ['a2z-coin-change-ii', 'a2z-unbounded-knapsack', 'cses-1634'],
  },
  {
    id: 'a2z-target-sum',
    gist: 'Put a + or − sign in front of every number so that the total equals a target. Count the ways, modulo 1 000 000 007. The first line holds n and the target (n up to 500, target between −5·10⁴ and 5·10⁴), the second the numbers (0 to 100).',
    example: '1 1 1 1 1, target 3 → 5. 1, target 1 → 1.',
    intuition: 'Let P be the sum of the numbers with +. Then P − (total − P) = target, so P = (total + target) / 2. Counting sign choices is the same as counting subsets with sum P. If total + target is negative or odd, the answer is 0.',
    pattern: { name: 'Signs become a subset', signals: ['Assign + or − to each', 'Reach a target'] },
    viz: 'dp-table',
    dryRun: {
      input: 'five 1s, target 3',
      steps: [
        { note: 'Total 5, P = (5 + 3) / 2 = 4.', state: '' },
        { note: 'Choose which four 1s are positive: 5 ways.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all 2ⁿ sign patterns', idea: 'Recursion with the running sum.', code: java`
static long f(int i, int s) { return i == n ? (s == target ? 1 : 0) : f(i + 1, s + a[i]) + f(i + 1, s - a[i]); }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'DP over running sums', idea: 'Map from sum to count, shifted by total.', code: java`
long[] cnt = new long[2 * total + 1];   // index = sum + total`, tc: 'O(n · total)', sc: 'O(total)', why: 'Twice the range needed.' },
      { level: 'optimal', name: 'Count subsets with sum P', idea: 'P = (total + target) / 2.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), target = ni();
        final long MOD = 1_000_000_007L;
        int[] a = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        int twoP = total + target;
        if (twoP < 0 || twoP % 2 != 0 || Math.abs(target) > total) { System.out.println(0); return; }
        int p = twoP / 2;
        long[] ways = new long[p + 1];
        ways[0] = 1;
        for (int x : a)
            for (int s = p; s >= x; s--) ways[s] = (ways[s] + ways[s - x]) % MOD;
        System.out.println(ways[p]);
    }
}`), tc: 'O(n · total)', sc: 'O(total)', why: 'Half the range of the sum-based DP.', gain: 'Reuses the subset-count code.' },
    ],
    edgeCases: ['A 0 can take either sign: it doubles the count.', 'Target beyond the total: 0.'],
    related: ['a2z-count-partitions-diff', 'a2z-count-subsets-sum-k', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-coin-change-ii',
    gist: 'Count the ways to make an amount with unlimited coins of the given values, where the order of coins does not matter, modulo 1 000 000 007. The first line holds n and the amount (n up to 300, amount up to 10⁴), the second the distinct coin values (1 to 5000).',
    example: 'Coins 1 2 5, amount 5 → 4 (5, 2+2+1, 2+1+1+1, 1+1+1+1+1).',
    intuition: 'Loop over coins on the outside and amounts on the inside. Then every combination is built in coin order, so 1 + 2 and 2 + 1 are counted once. Going upwards over amounts lets each coin be reused.',
    pattern: { name: 'Unbounded counting DP, coins outside', signals: ['Combinations, not orders', 'Unlimited supply'] },
    viz: 'dp-table',
    dryRun: {
      input: 'coins 1 2 5, amount 5',
      steps: [
        { note: 'Only 1s: ways = 1 1 1 1 1 1.', state: '' },
        { note: 'Add 2s: 1 1 2 2 3 3. Add 5s: ways[5] = 3 + 1.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion by coin index', idea: 'Use coin i again or move to i + 1.', code: java`
static long f(int i, int x) { if (x == 0) return 1; if (i == n || x < 0) return 0; return f(i, x - c[i]) + f(i + 1, x); }`, tc: 'Exponential', sc: 'O(amount)', why: 'Repeats states.' },
      { level: 'optimal', name: 'One array, coins outside', idea: 'ways[x] += ways[x − c] for x upwards.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), amount = ni();
        final long MOD = 1_000_000_007L;
        long[] ways = new long[amount + 1];
        ways[0] = 1;
        for (int i = 0; i < n; i++) {
            int c = ni();
            for (int x = c; x <= amount; x++) ways[x] = (ways[x] + ways[x - c]) % MOD;   // upwards: reuse c
        }
        System.out.println(ways[amount]);
    }
}`), tc: 'O(n · amount)', sc: 'O(amount)', why: '3·10⁶ steps.', gain: 'Swapping the loops would count orders instead.' },
    ],
    edgeCases: ['Amount 0: one way (no coins).', 'Swapped loops count permutations, as in CSES Coin Combinations I.'],
    related: ['a2z-coin-change', 'a2z-unbounded-knapsack', 'cses-1636'],
  },
  {
    id: 'a2z-unbounded-knapsack',
    gist: `Each item has a value and a weight and can be taken any number of times. Pick items with total weight at most W and the largest total value. ${KNAP_FORMAT}`,
    example: 'W 8, values 10 40 50 70, weights 1 3 4 5 → 110 (weights 3 and 5: 40 + 70).',
    intuition: 'Same as 0/1 knapsack, but because an item may be reused, best[c − w] may already include this item. So go through capacities from low to high, which lets an item be added again.',
    pattern: { name: 'Unbounded knapsack', signals: ['Unlimited copies', 'Capacity limit'] },
    viz: 'dp-table',
    dryRun: {
      input: 'W 8',
      steps: [
        { note: 'best[3] = 40, best[5] = 70, best[6] = 80.', state: '' },
        { note: 'best[8] = max(best[5] + 40, best[3] + 70, …) = 110.', state: '110' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion, item stays available', idea: 'Take item i and stay at i, or move on.', code: java`
// f(i, c) = max(f(i - 1, c), val[i] + f(i, c - wt[i]))`, tc: 'Exponential', sc: 'O(W)', why: 'Repeats states.' },
      { level: 'optimal', name: 'One array, capacity from low to high', idea: 'Upward loop allows reuse.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), W = ni();
        int[] val = new int[n], wt = new int[n];
        for (int i = 0; i < n; i++) val[i] = ni();
        for (int i = 0; i < n; i++) wt[i] = ni();
        long[] best = new long[W + 1];
        for (int i = 0; i < n; i++)
            for (int c = wt[i]; c <= W; c++) best[c] = Math.max(best[c], best[c - wt[i]] + val[i]);
        System.out.println(best[W]);
    }
}`), tc: 'O(n · W)', sc: 'O(W)', why: '10⁷ steps.', gain: 'The only change from 0/1 is the loop direction.' },
    ],
    edgeCases: ['Nothing fits: 0.', 'Values can reach 10⁸: long is safe.'],
    related: ['a2z-knapsack-01', 'a2z-rod-cutting', 'a2z-coin-change-ii'],
  },
  {
    id: 'a2z-rod-cutting',
    gist: 'A rod of length n can be cut into pieces of whole lengths; a piece of length i sells for price[i]. Find the most money you can make. The first line holds n (up to 1000), the second the n prices for lengths 1 to n (1 to 10⁵).',
    example: 'n 8, prices 1 5 8 9 10 17 17 20 → 22 (2 + 6: 5 + 17).',
    intuition: 'Each piece length can be used many times, the lengths add up to at most n, and you maximise the price. That is exactly the unbounded knapsack, with length as weight and price as value. Filling the whole rod is never worse, since prices are positive.',
    pattern: { name: 'Unbounded knapsack in disguise', signals: ['Cut into pieces', 'Reusable sizes'] },
    viz: 'dp-table',
    dryRun: {
      input: 'n 8',
      steps: [
        { note: 'best[2] = 5, best[6] = 17.', state: '' },
        { note: 'best[8] = best[6] + price[2] = 22.', state: '22' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every first cut', idea: 'f(n) = max price[i] + f(n − i).', code: java`
static long f(int n) { long b = 0; for (int i = 1; i <= n; i++) b = Math.max(b, p[i] + f(n - i)); return b; }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Table over lengths', idea: 'best[L] = max over the first piece i.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] price = new int[n + 1];
        for (int i = 1; i <= n; i++) price[i] = ni();
        long[] best = new long[n + 1];
        for (int len = 1; len <= n; len++)
            for (int i = 1; i <= len; i++) best[len] = Math.max(best[len], price[i] + best[len - i]);
        System.out.println(best[n]);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: '10⁶ steps.', gain: 'No cut at all is the i = len case.' },
    ],
    edgeCases: ['n = 1: price[1].', 'Selling the rod whole may be best.'],
    related: ['a2z-unbounded-knapsack', 'a2z-knapsack-01', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-lcs',
    gist: 'Find the length of the longest common subsequence of two strings: the longest sequence of characters that appears in both in the same order, not necessarily next to each other. The two lines hold the strings (lowercase letters, up to 3000 each).',
    example: 'abcde and ace → 3 (ace). abc and def → 0.',
    intuition: 'Compare the last characters. If they match, they can end the common subsequence: 1 + LCS of both strings without them. If not, one of them is not used: take the better of dropping the last character from either string. dp[i][j] covers the first i and j characters.',
    pattern: { name: 'Two-string DP', signals: ['Two sequences', 'Order kept, gaps allowed'] },
    viz: 'lcs',
    dryRun: {
      input: 'abcde, ace',
      steps: [
        { note: 'a = a: dp[1][1] = 1.', state: '' },
        { note: 'c = c: dp[3][2] = 2. e = e: dp[5][3] = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion on the last characters', idea: 'Match, or drop one side.', code: java`
static int f(int i, int j) { if (i == 0 || j == 0) return 0; if (a[i - 1] == b[j - 1]) return 1 + f(i - 1, j - 1);
  return Math.max(f(i - 1, j), f(i, j - 1)); }`, tc: 'O(2^(n+m))', sc: 'O(n + m)', why: 'Exponential.' },
      { level: 'better', name: 'Full table', idea: '(n + 1) × (m + 1) cells.', code: java`
int[][] dp = new int[n + 1][m + 1];`, tc: 'O(n · m)', sc: 'O(n · m)', why: 'Needed only to print the sequence.' },
      { level: 'optimal', name: 'Two rows', idea: 'Row i needs only row i − 1.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] a = br.readLine().trim().toCharArray(), b = br.readLine().trim().toCharArray();
        int n = a.length, m = b.length;
        int[] prev = new int[m + 1], cur = new int[m + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++)
                cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
            int[] t = prev; prev = cur; cur = t;
        }
        System.out.println(prev[m]);
    }
}`), tc: 'O(n · m)', sc: 'O(m)', why: '9·10⁶ steps.', gain: 'Memory drops from n · m to two rows.' },
    ],
    edgeCases: ['An empty common part: 0.', 'Printing the sequence needs the full table.'],
    related: ['a2z-print-lcs', 'a2z-longest-common-substring', 'a2z-edit-distance'],
  },
];
