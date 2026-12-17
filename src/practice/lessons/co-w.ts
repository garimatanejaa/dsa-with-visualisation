import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch W. */
export const CO_W: Lesson[] = [
  {
    id: 'lc-decode-ways',
    gist: 'Letters are coded A = 1, B = 2, …, Z = 26. Given a string of digits, count the ways to split it into codes 1–26 (a code never starts with 0). Print the count, which fits in 32 bits. Here the input is the digit string (up to 100 characters).',
    example: '12 → 2 (AB, L). 226 → 3. 06 → 0.',
    intuition: 'Let ways(i) be the number of decodings of the first i digits. The last code is either one digit (allowed when it is not 0) or two digits (allowed when they form 10–26). So ways(i) = ways(i−1) if s[i−1] ≠ 0, plus ways(i−2) if s[i−2..i−1] is between 10 and 26. It is the stairs problem with gates.',
    pattern: { name: '1D DP with one- and two-step moves', signals: ['Count ways to split a string', 'Each piece has one or two characters'] },
    dryRun: {
      input: '226',
      steps: [
        { note: 'ways(0) = 1, ways(1) = 1 (“2”).', state: '' },
        { note: 'ways(2) = 1 + 1 (“22”), ways(3) = 2 + 1 (“26”).', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over the first code', idea: 'Try one digit, then two.', code: java`
static long go(int i) { if (i == n) return 1; if (s[i] == '0') return 0; long r = go(i + 1); if (i + 1 < n && two(i) <= 26) r += go(i + 2); return r; }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Same suffixes recomputed.' },
      { level: 'better', name: 'Memo or table', idea: 'Store ways(i).', code: java`
long[] w = new long[n + 1]; w[0] = 1; // fill left to right`, tc: 'O(n)', sc: 'O(n)', why: 'Only the last two entries are ever read.', gain: 'Linear.' },
      { level: 'optimal', name: 'Two rolling values', idea: 'Keep ways(i−2) and ways(i−1).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long prev2 = 1, prev1 = s.charAt(0) == '0' ? 0 : 1;
        for (int i = 2; i <= s.length(); i++) {
            long cur = 0;
            if (s.charAt(i - 1) != '0') cur += prev1;
            int two = (s.charAt(i - 2) - '0') * 10 + (s.charAt(i - 1) - '0');
            if (two >= 10 && two <= 26) cur += prev2;
            prev2 = prev1; prev1 = cur;
        }
        System.out.println(prev1);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, two numbers.', gain: 'No table.' },
    ],
    edgeCases: ['Leading 0: 0.', '“30” or “00” in the middle: 0.', '“10” and “20” have exactly one way each.'],
    related: ['a2z-climbing-stairs', 'a2z-frog-jump', 'a2z-palindrome-partitioning-ii'],
  },
  {
    id: 'lc-sqrtx',
    gist: 'Print the square root of a non-negative integer x rounded down, without using a built-in power or square root. Here the input is x (0 to 2³¹ − 1).',
    example: '4 → 2. 8 → 2.',
    intuition: 'The answer is the largest m with m × m ≤ x, and m × m grows with m. So binary search on m between 0 and x, comparing with long arithmetic so the square does not overflow.',
    pattern: { name: 'Binary search on the answer', signals: ['Largest value meeting a monotone condition', 'Integer root'] },
    viz: 'binary',
    dryRun: {
      input: '8',
      steps: [
        { note: 'lo 0, hi 8: mid 4 → 16 > 8, hi 3. mid 1 → 1 ≤ 8, lo 2.', state: '' },
        { note: 'mid 2 → 4 ≤ 8, lo 3. mid 3 → 9 > 8, hi 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count up', idea: 'Increase m while (m+1)² ≤ x.', code: java`
long m = 0; while ((m + 1) * (m + 1) <= x) m++;`, tc: 'O(√x)', sc: 'O(1)', why: 'About 46,000 steps at most; fine but not the point.' },
      { level: 'optimal', name: 'Binary search', idea: 'Keep the last m with m² ≤ x.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        long x = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long lo = 0, hi = x, ans = 0;
        while (lo <= hi) {
            long mid = (lo + hi) >>> 1;
            if (mid * mid <= x) { ans = mid; lo = mid + 1; } else hi = mid - 1;
        }
        System.out.println(ans);
    }
}`), tc: 'O(log x)', sc: 'O(1)', why: 'About 31 steps.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['0 and 1 return themselves.', 'Use long for mid × mid.', 'Perfect squares return exactly.'],
    related: ['a2z-sqrt', 'a2z-nth-root', 'a2z-smallest-divisor'],
  },
  {
    id: 'lc-summary-ranges',
    gist: 'Given a sorted list of distinct integers, print the smallest list of ranges that covers exactly those numbers: “a->b” for a run, or “a” for a single number, separated by spaces (an empty line for an empty list). Here the first line holds n (0 to 20) and the second the numbers (any 32-bit int).',
    example: '0 1 2 4 5 7 → 0->2 4->5 7. 0 2 3 4 6 8 9 → 0 2->4 6 8->9.',
    intuition: 'Walk through the list and extend the current run while the next number is exactly one more. When the run breaks, write it out and start a new one.',
    pattern: { name: 'Group consecutive runs', signals: ['Sorted distinct values', 'Collapse runs into ranges'] },
    dryRun: {
      input: '0 1 2 4 5 7',
      steps: [
        { note: 'Run 0..2 breaks at 4: “0->2”.', state: '' },
        { note: 'Run 4..5 breaks at 7: “4->5”, then “7”.', state: '0->2 4->5 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Mark a range of values', idea: 'Mark each value in a boolean array and scan.', code: java`
// fails for huge or negative ranges`, tc: 'O(range)', sc: 'O(range)', why: 'Values span 2³² numbers.' },
      { level: 'optimal', name: 'One pass', idea: 'Start index of the run and a lookahead.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; ) {
            int j = i;
            while (j + 1 < n && a[j + 1] == a[j] + 1) j++;
            if (sb.length() > 0) sb.append(' ');
            sb.append(a[i]);
            if (j > i) sb.append("->").append(a[j]);
            i = j + 1;
        }
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'Each number read once.', gain: 'Independent of the value range.' },
    ],
    edgeCases: ['Empty list: empty line.', 'Use long so a[j] + 1 does not overflow at the top int.', 'Negative runs like −3->−1.'],
    related: ['a2z-longest-consecutive', 'a2z-max-consecutive-ones', 'a2z-merge-intervals'],
  },
  {
    id: 'lc-search-a-2d-matrix-ii',
    gist: 'Every row and every column of a matrix is sorted in increasing order. Print true if target is in it, else false. Here the first line holds r, c and target (r and c up to 300, values up to 10⁹ in size), then the rows.',
    example: 'The 5 × 5 matrix 1 4 7 11 15 / 2 5 8 12 19 / 3 6 9 16 22 / 10 13 14 17 24 / 18 21 23 26 30 with target 5 → true, with 20 → false.',
    intuition: 'Start at the top-right corner. Everything to its left is smaller and everything below is larger. If the value is too big, the whole column below is too big, so step left; if too small, the whole row to the left is too small, so step down. Each step discards a row or a column.',
    pattern: { name: 'Staircase search', signals: ['Rows and columns both sorted', 'Find one value'] },
    dryRun: {
      input: 'target 5',
      steps: [
        { note: '15 > 5 left, 11 left, 7 left, 4 < 5 down.', state: '' },
        { note: '5 found.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan every cell', idea: 'Compare each value.', code: java`
for (int[] row : m) for (int v : row) if (v == t) return true;`, tc: 'O(r · c)', sc: 'O(1)', why: 'Ignores the order.' },
      { level: 'better', name: 'Binary search each row', idea: 'Rows are sorted.', code: java`
for (int[] row : m) if (Arrays.binarySearch(row, t) >= 0) return true;`, tc: 'O(r log c)', sc: 'O(1)', why: 'Uses only the row order.', gain: 'Faster than scanning.' },
      { level: 'optimal', name: 'Start top-right', idea: 'Left when too big, down when too small.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni();
        long t = ni();
        long[][] m = new long[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) m[i][j] = ni();
        int i = 0, j = c - 1;
        boolean found = false;
        while (i < r && j >= 0) {
            if (m[i][j] == t) { found = true; break; }
            if (m[i][j] > t) j--; else i++;
        }
        System.out.println(found);
    }
}`), tc: 'O(r + c)', sc: 'O(1)', why: 'Each step removes a row or a column.', gain: 'Linear in the sides.' },
    ],
    edgeCases: ['Target smaller than the top-left or larger than the bottom-right: false.', 'One row or one column.', 'Duplicates are allowed.'],
    related: ['a2z-search-2d-matrix', 'a2z-row-max-ones', 'a2z-matrix-median'],
  },
  {
    id: 'lc-maximum-length-of-repeated-subarray',
    gist: 'Print the length of the longest contiguous block that appears in both arrays. Here the first line holds n and m (up to 1000), then the first array, then the second (values 0 to 100).',
    example: '1 2 3 2 1 and 3 2 1 4 7 → 3 (3 2 1). 0 0 0 0 0 and 0 0 0 0 0 → 5.',
    intuition: 'Let dp[i][j] be the length of the common block that ends exactly at a[i−1] and b[j−1]. If those two values are equal it is dp[i−1][j−1] + 1, otherwise 0. The answer is the largest entry. This is longest common substring for arrays.',
    pattern: { name: 'Longest common substring DP', signals: ['Contiguous match in two sequences', 'Ends at positions i and j'] },
    viz: 'lcs',
    dryRun: {
      input: '1 2 3 2 1 vs 3 2 1 4 7',
      steps: [
        { note: '3 matches 3: 1. Then 2 with 2: 2. Then 1 with 1: 3.', state: '' },
        { note: 'Nothing longer.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair of starts', idea: 'Extend while equal.', code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) { int k = 0; while (i + k < n && j + k < m && a[i + k] == b[j + k]) k++; best = Math.max(best, k); }`, tc: 'O(n · m · min(n, m))', sc: 'O(1)', why: 'Up to 10⁹ steps.' },
      { level: 'better', name: 'Full DP table', idea: 'dp[i][j] from dp[i−1][j−1].', code: java`
int[][] dp = new int[n + 1][m + 1];`, tc: 'O(n · m)', sc: 'O(n · m)', why: 'Only the previous row is read.', gain: 'Quadratic.' },
      { level: 'optimal', name: 'One rolling row', idea: 'Loop j backwards so dp[j−1] still holds the previous row.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] a = new int[n], b = new int[m];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int j = 0; j < m; j++) b[j] = ni();
        int[] dp = new int[m + 1];
        int best = 0;
        for (int i = 1; i <= n; i++)
            for (int j = m; j >= 1; j--) {
                dp[j] = a[i - 1] == b[j - 1] ? dp[j - 1] + 1 : 0;
                best = Math.max(best, dp[j]);
            }
        System.out.println(best);
    }
}`), tc: 'O(n · m)', sc: 'O(m)', why: 'Same work, one row of memory.', gain: 'Memory drops to linear.' },
    ],
    edgeCases: ['No common value: 0.', 'Identical arrays: n.', 'Reset to 0 on mismatch, unlike subsequence LCS.'],
    related: ['a2z-longest-common-substring', 'a2z-lcs', 'a2z-print-lcs'],
  },
  {
    id: 'lc-partition-to-k-equal-sum-subsets',
    gist: 'Can the numbers be split into k non-empty groups with equal sums? Print true or false. Here the first line holds n and k (1 ≤ k ≤ n ≤ 16), then the numbers (1 to 10⁴).',
    example: '4 3 2 3 5 2 1, k 4 → true (5, 1+4, 2+3, 2+3). 1 2 3 4, k 3 → false.',
    intuition: 'Each group must sum to total / k. Fill groups one after another: dp[mask] is how much of the current group is filled after using the numbers in mask, or −1 if mask cannot be reached. Adding a number is allowed only if it fits in the rest of the current group.',
    pattern: { name: 'Bitmask DP for k equal groups', signals: ['n ≤ 16', 'Split into equal sums'] },
    dryRun: {
      input: '4 3 2 3 5 2 1, k 4, target 5',
      steps: [
        { note: 'Total 20, target 5. Group 5; 4+1; 3+2; 3+2.', state: '' },
        { note: 'Full mask has remainder 0.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Assign each number to a group', idea: 'kⁿ assignments.', code: java`
// k^n assignments`, tc: 'O(kⁿ)', sc: 'O(n)', why: 'Too many without pruning.' },
      { level: 'better', name: 'Backtracking with pruning', idea: 'Sort descending, skip groups with the same fill.', code: java`
// place a[i] in group g if fill[g] + a[i] <= target; skip equal fills`, tc: 'O(kⁿ) worst', sc: 'O(n)', why: 'Usually fast, no guarantee.', gain: 'Cuts symmetric branches.' },
      { level: 'optimal', name: 'Bitmask DP', idea: 'Fill of the current group per mask.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        if (total % k != 0) { System.out.println(false); return; }
        int t = total / k;
        int[] dp = new int[1 << n];
        Arrays.fill(dp, -1);
        dp[0] = 0;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] < 0) continue;
            for (int i = 0; i < n; i++) {
                if ((mask >> i & 1) != 0 || dp[mask] + a[i] > t) continue;
                dp[mask | 1 << i] = (dp[mask] + a[i]) % t;
            }
        }
        System.out.println(dp[(1 << n) - 1] == 0);
    }
}`), tc: 'O(2ⁿ · n)', sc: 'O(2ⁿ)', why: 'About 10⁶ steps for n = 16.', gain: 'A firm bound.' },
    ],
    edgeCases: ['k = 1: always true.', 'A number larger than the target: false.', 'Total not divisible by k: false.'],
    related: ['lc-matchsticks-to-square', 'a2z-partition-equal', 'a2z-subset-sum'],
  },
  {
    id: 'lc-maximum-frequency-stack',
    gist: 'Build a stack where “pop” removes and prints the most frequent value, breaking ties by taking the one pushed most recently. “push v” adds v. Here the first line holds q (up to 2·10⁴), then the operations; pops only happen when the stack is not empty.',
    example: 'push 5 7 5 7 4 5, then pop ×4 → 5, 7, 5, 4.',
    intuition: 'Keep a count for each value and a stack for each frequency level. Pushing v raises its count to f and puts v on stack f. The top of the highest non-empty stack is always the answer: it has the top frequency and was pushed last at that level.',
    pattern: { name: 'Stack of stacks by frequency', signals: ['Pop by frequency, then recency', 'Both push and pop in O(1)'] },
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Level 1: 5 7 4. Level 2: 5 7. Level 3: 5.', state: '' },
        { note: 'Pop level 3 → 5. Then level 2 → 7, 5. Then level 1 → 4.', state: '5 7 5 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan the list on every pop', idea: 'Find the max count, latest index.', code: java`
// O(n) per pop with counts recomputed`, tc: 'O(n) per pop', sc: 'O(n)', why: 'Slow over many pops.' },
      { level: 'better', name: 'Priority queue', idea: 'Order by (frequency, push time).', code: java`
PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[1] != y[1] ? y[1] - x[1] : y[2] - x[2]);`, tc: 'O(log n) per op', sc: 'O(n)', why: 'Works, but a log factor.', gain: 'Logarithmic.' },
      { level: 'optimal', name: 'Counts plus a stack per frequency', idea: 'O(1) per operation.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<Integer, Integer> cnt = new HashMap<>();
        List<ArrayDeque<Integer>> levels = new ArrayList<>();
        levels.add(new ArrayDeque<>());                  // level 0 unused
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            if (st.nextToken().equals("push")) {
                int v = Integer.parseInt(st.nextToken());
                int f = cnt.merge(v, 1, Integer::sum);
                if (f == levels.size()) levels.add(new ArrayDeque<>());
                levels.get(f).push(v);
            } else {
                int top = levels.size() - 1;
                int v = levels.get(top).pop();
                if (levels.get(top).isEmpty()) levels.remove(top);
                cnt.merge(v, -1, Integer::sum);
                out.append(v).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per operation', sc: 'O(n)', why: 'Each value sits once in each level it reached.', gain: 'No ordering structure needed.' },
    ],
    edgeCases: ['Ties go to the most recent push.', 'After popping, the value stays in lower levels.', 'Drop an empty top level so the next pop sees the right one.'],
    related: ['a2z-min-stack', 'a2z-top-k-frequent', 'lc-first-unique-number'],
  },
  {
    id: 'lc-greatest-sum-divisible-by-three',
    gist: 'Choose some of the numbers (possibly none) so that their sum is divisible by 3 and as large as possible. Print that sum. Here the first line holds n (up to 4·10⁴) and the second the numbers (1 to 10⁴).',
    example: '3 6 5 1 8 → 18. 4 → 0. 1 2 3 4 4 → 12.',
    intuition: 'Track best[r], the largest sum seen so far with remainder r mod 3. For each number x, every best[r] can either skip x or take it to become remainder (r + x) mod 3. At the end best[0] is the answer.',
    pattern: { name: 'DP over remainders', signals: ['Largest subset sum with a modulo condition', 'Small modulus'] },
    dryRun: {
      input: '3 6 5 1 8',
      steps: [
        { note: 'After 3, 6: best = [9, −, −]. After 5: [9, −, 14].', state: '' },
        { note: 'After 1: [15, 10, 14]. After 8: [18, 22, 23].', state: '18' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subset', idea: 'Try all 2ⁿ.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(1)', why: 'Exponential.' },
      { level: 'better', name: 'Greedy removal', idea: 'Take everything; if the remainder is r, drop the smallest one or two numbers that fix it.', code: java`
// keep the two smallest of remainder 1 and of remainder 2`, tc: 'O(n)', sc: 'O(1)', why: 'Correct but fiddly to get every case right.', gain: 'Linear.' },
      { level: 'optimal', name: 'Three-state DP', idea: 'Update from a copy of the old states.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] best = {0, Long.MIN_VALUE, Long.MIN_VALUE};
        for (int i = 0; i < n; i++) {
            int x = ni();
            long[] next = best.clone();
            for (int r = 0; r < 3; r++)
                if (best[r] != Long.MIN_VALUE) {
                    int nr = (int) ((r + x) % 3);
                    next[nr] = Math.max(next[nr], best[r] + x);
                }
            best = next;
        }
        System.out.println(best[0]);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Three states per number.', gain: 'Clean and easy to extend to any modulus.' },
    ],
    edgeCases: ['No valid non-empty subset: 0.', 'Update from a copy, or a number gets used twice.', 'All multiples of 3: the whole sum.'],
    related: ['a2z-subset-sum', 'a2z-house-robber-ii', 'lc-partition-to-k-equal-sum-subsets'],
  },
];
