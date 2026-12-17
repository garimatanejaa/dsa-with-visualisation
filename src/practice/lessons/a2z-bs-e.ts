import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_NK = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int k = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const READ_TWO = (extra: string) => java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());${extra}
        int[] a = new int[n], b = new int[m];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < m; i++) b[i] = Integer.parseInt(st.nextToken());`;

const PARTS = java`
    // how many contiguous parts are needed if no part may exceed cap
    static int parts(int[] a, long cap) {
        int p = 1; long cur = 0;
        for (int x : a) {
            if (cur + x > cap) { p++; cur = 0; }
            cur += x;
        }
        return p;
    }`;

const SPLIT_MAIN = (guard: string) => java`
        long lo = 0, hi = 0;
        for (int x : a) { lo = Math.max(lo, x); hi += x; }${guard}
        while (lo < hi) {
            long mid = (lo + hi) >>> 1;
            if (parts(a, mid) <= k) hi = mid; else lo = mid + 1;   // mid is enough
        }
        System.out.println(lo);
    }
}`;

export const A2Z_BS_E: Lesson[] = [
  {
    id: 'a2z-aggressive-cows',
    gist: 'Place k cows in k of the n stalls (given by position) so that the smallest distance between any two cows is as large as possible. Print that distance. Here the program reads n and k, then the stall positions.',
    example: 'Stalls 0 3 4 7 10 9, k = 4 → 3.',
    intuition: 'Turn “maximise the minimum” into a yes/no question: can the cows be at least d apart? Sort the stalls and place greedily: the first cow in the first stall, each next cow in the first stall at least d after the previous one. If that places k cows, d works, and every smaller d works too. So binary search for the largest d that works.',
    pattern: { name: 'Maximise the minimum: binary search + greedy', signals: ['Largest possible minimum gap', 'A greedy placement checks one candidate'] },
    dryRun: {
      input: '6 4\n0 3 4 7 10 9',
      steps: [
        { note: 'Sorted: 0 3 4 7 9 10.', state: '' },
        { note: 'd = 3: cows at 0, 3, 7, 10 → 4 cows.', state: 'works' },
        { note: 'd = 4: cows at 0, 4, 9 → 3 cows.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every distance upward', idea: 'd = 1, 2, … until the greedy fails.', code: java`
int d = 1; while (canPlace(s, d + 1, k)) d++; return d;`, tc: 'O(n · range)', sc: 'O(1)', why: 'The range can be 10^9.' },
      { level: 'optimal', name: 'Binary search the distance', idea: 'Last d for which the greedy places k cows.', code: prog(HEAD, java`
    static boolean canPlace(int[] s, int d, int k) {
        int placed = 1, last = s[0];
        for (int i = 1; i < s.length && placed < k; i++)
            if (s[i] - last >= d) { placed++; last = s[i]; }   // earliest possible stall
        return placed >= k;
    }

    public static void main(String[] args) throws IOException {`, READ_NK, java`
        Arrays.sort(a);
        int lo = 1, hi = a[n - 1] - a[0];
        while (lo < hi) {
            int mid = lo + (hi - lo + 1) / 2;    // round up when looking for the last true
            if (canPlace(a, mid, k)) lo = mid; else hi = mid - 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log n + n log range)', sc: 'O(1) besides sorting', why: 'Sorting once, then about 30 greedy passes.', gain: 'Logarithmic in the range.' },
    ],
    edgeCases: ['Round the midpoint up in a “last true” search, or lo = mid loops forever.', 'k = 2: the answer is the full span.', 'Stalls arrive unsorted.'],
    related: ['a2z-book-allocation', 'a2z-ship-capacity', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-book-allocation',
    gist: 'Give each of m students a contiguous run of books, in order, every book to someone and every student at least one book. Minimise the most pages any student gets. Print −1 if there are more students than books. Here the program reads n and m, then the page counts.',
    example: 'Pages 12 34 67 90, m = 2 → 113 (12 + 34 + 67 and 90).',
    intuition: 'Ask: can every student stay within a limit of c pages? Greedily fill each student until the next book would pass c, and count students. A larger c never needs more students. Binary search the smallest c, between the biggest book and the total. Fewer students than m is fine, because a student’s run can always be split to hand someone a book.',
    pattern: { name: 'Minimise the maximum: binary search + greedy count', signals: ['Contiguous split into k groups', 'Smallest possible largest group'] },
    dryRun: {
      input: '4 2\n12 34 67 90',
      steps: [
        { note: 'Range [90, 203].', state: '' },
        { note: 'c = 113: [12 34 67] [90] → 2 students.', state: 'works' },
        { note: 'c = 112: [12 34] [67] [90] → 3 students.', state: '113' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try limits upward', idea: 'From the biggest book until the count fits.', code: java`
for (long c = max; c <= sum; c++) if (parts(a, c) <= m) return c;`, tc: 'O(n · (sum − max))', sc: 'O(1)', why: 'The range is huge.' },
      { level: 'optimal', name: 'Binary search the limit', idea: 'First c with parts(c) ≤ m.', code: prog(HEAD, PARTS, java`
    public static void main(String[] args) throws IOException {`, READ_NK, SPLIT_MAIN('\n        if (k > n) { System.out.println(-1); return; }')), tc: 'O(n log(sum))', sc: 'O(1)', why: 'About 40 greedy passes.', gain: 'Logarithmic in the range.' },
    ],
    edgeCases: ['More students than books: −1.', 'Start the range at the largest book.', 'The total needs a long.'],
    related: ['a2z-split-array-largest-sum', 'a2z-ship-capacity', 'cses-1085'],
    viz: 'binary',
  },
  {
    id: 'a2z-split-array-largest-sum',
    gist: 'Split the array into k non-empty contiguous parts so that the largest part sum is as small as possible. Here the program reads n and k (k ≤ n), then the non-negative values.',
    example: '7 2 5 10 8 with k = 2 → 18.',
    intuition: 'This is book allocation under another name (and the same as painters’ partition): binary search the largest allowed part sum, and count parts greedily.',
    pattern: { name: 'Minimise the maximum: binary search + greedy count', signals: ['Split into k contiguous parts', 'Painter’s partition, book allocation'] },
    dryRun: {
      input: '5 2\n7 2 5 10 8',
      steps: [
        { note: 'Range [10, 32].', state: '' },
        { note: 'Limit 18: [7 2 5] [10 8] → 2 parts.', state: 'works' },
        { note: 'Limit 17: [7 2 5] [10] [8] → 3 parts.', state: '18' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Dynamic programming over cuts', idea: 'dp[i][j] = best for the first i values in j parts.', code: java`
for (int i = 1; i <= n; i++) for (int j = 1; j <= k; j++) for (int p = j - 1; p < i; p++) dp[i][j] = Math.min(dp[i][j], Math.max(dp[p][j - 1], pre[i] - pre[p]));`, tc: 'O(n² k)', sc: 'O(n k)', why: 'Correct but slow.' },
      { level: 'optimal', name: 'Binary search the limit', idea: 'First limit with parts ≤ k.', code: prog(HEAD, PARTS, java`
    public static void main(String[] args) throws IOException {`, READ_NK, SPLIT_MAIN('')), tc: 'O(n log(sum))', sc: 'O(1)', why: 'Greedy check per candidate.', gain: 'From polynomial DP to near-linear.' },
    ],
    edgeCases: ['k = n: the answer is the largest value.', 'k = 1: the total.', 'Zeros are fine with this greedy.'],
    related: ['a2z-book-allocation', 'a2z-ship-capacity', 'cses-1085'],
    viz: 'binary',
  },
  {
    id: 'a2z-gas-station',
    gist: 'Stations stand at sorted positions on a line. Add k new stations anywhere so that the largest gap between neighbouring stations is as small as possible. Print that gap with six decimals. Here the program reads n and k, then the positions.',
    example: 'Positions 1 2 … 10, k = 9 → 0.500000.',
    intuition: 'For a limit D, a gap g needs ⌈g / D⌉ − 1 new stations. The total needed falls as D grows, so binary search D over real numbers. When the search ends, recompute the exact answer: with those station counts c, the largest piece is max g / (c + 1), which removes rounding from the search.',
    pattern: { name: 'Binary search on a real-valued answer', signals: ['Minimise the largest gap', 'Answer is a fraction'] },
    dryRun: {
      input: '10 9\n1 2 3 4 5 6 7 8 9 10',
      steps: [
        { note: 'Nine gaps of 1. D = 0.5 needs one station per gap = 9.', state: 'works' },
        { note: 'Any D below 0.5 needs two per gap = 18 > 9.', state: '0.500000' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Add stations one by one to the worst gap', idea: 'Each time, find the gap whose current piece is largest by scanning.', code: java`
int[] cnt = new int[n - 1]; for (int s = 0; s < k; s++) { int best = 0; for (int i = 1; i < n - 1; i++) if (gap(i) / (cnt[i] + 1.0) > gap(best) / (cnt[best] + 1.0)) best = i; cnt[best]++; }`, tc: 'O(k · n)', sc: 'O(n)', why: 'Slow when both are large.' },
      { level: 'better', name: 'Same greedy with a max-heap', idea: 'Keep gaps keyed by their current piece length.', code: java`
PriorityQueue<double[]> pq = new PriorityQueue<>((x, y) -> Double.compare(y[0], x[0])); /* push g/1 for each gap */ for (int s = 0; s < k; s++) { double[] t = pq.poll(); t[2]++; t[0] = t[1] / (t[2] + 1); pq.add(t); }`, tc: 'O(n + k log n)', sc: 'O(n)', why: 'Still grows with k.', gain: 'Logarithmic per station.' },
      { level: 'optimal', name: 'Binary search on the gap, then an exact recompute', idea: 'Count stations needed for D; 100 halvings; answer = max g / (c + 1).', code: prog(HEAD, java`
    static long need(int[] g, double d) {
        long s = 0;
        for (int x : g) if (x > 0) s += (long) Math.ceil(x / d) - 1;   // stations inside this gap
        return s;
    }

    public static void main(String[] args) throws IOException {`, READ_NK, java`
        int[] g = new int[n - 1];
        double lo = 0, hi = 0;
        for (int i = 0; i + 1 < n; i++) { g[i] = a[i + 1] - a[i]; hi = Math.max(hi, g[i]); }
        if (hi == 0) { System.out.println("0.000000"); return; }
        for (int it = 0; it < 100; it++) {
            double mid = (lo + hi) / 2;
            if (mid > 0 && need(g, mid) <= k) hi = mid; else lo = mid;
        }
        double ans = 0;
        for (int x : g) {
            long c = x == 0 ? 0 : (long) Math.ceil(x / hi) - 1;
            ans = Math.max(ans, x / (double) (c + 1));      // exact largest piece
        }
        System.out.println(String.format(Locale.ROOT, "%.6f", ans));
    }
}`), tc: 'O(n · 100)', sc: 'O(n)', why: 'A fixed number of rounds, independent of k.', gain: 'Does not grow with k.' },
    ],
    edgeCases: ['Equal neighbouring positions give a gap of 0, which needs no station.', 'Use a fixed number of iterations rather than comparing doubles for equality.', 'Print with Locale.ROOT so the decimal point is a dot everywhere.'],
    related: ['a2z-aggressive-cows', 'a2z-book-allocation', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-median-two-sorted',
    gist: 'Find the median of two sorted arrays together in O(log(min(n, m))). Here the program reads n and m, then each array on its own line (one may be empty), and prints the median with one decimal.',
    example: '1 3 and 2 → 2.0; 1 2 and 3 4 → 2.5.',
    intuition: 'Cut both arrays so that the left parts together hold half of all values. The cut is right when the largest value on the left of each cut is no bigger than the smallest value on the right of the other cut. Choosing i values from the smaller array fixes j = half − i from the other, so binary search i. Then the median comes from the four values around the cuts.',
    pattern: { name: 'Binary search on a partition', signals: ['Median or k-th of two sorted arrays', 'Log time on the smaller array'] },
    dryRun: {
      input: '2 2\n1 2\n3 4',
      steps: [
        { note: 'half = 2. Try i = 1, j = 1: left {1, 3}, right {2, 4}. 3 > 2: take fewer from b, so more from a.', state: 'lo 2' },
        { note: 'i = 2, j = 0: left {1, 2}, right {3, 4}. Valid.', state: '' },
        { note: 'Even total: (max(2) + min(3)) / 2.', state: '2.5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Merge fully', idea: 'Merge into one array and take the middle.', code: java`
int[] c = merge(a, b); int t = c.length; return t % 2 == 1 ? c[t / 2] : (c[t / 2 - 1] + c[t / 2]) / 2.0;`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Extra memory.' },
      { level: 'better', name: 'Merge only up to the middle', idea: 'Two pointers, remembering the two middle values.', code: java`
int i = 0, j = 0, prev = 0, cur = 0; for (int c = 0; c <= (n + m) / 2; c++) { prev = cur; cur = (j >= m || (i < n && a[i] <= b[j])) ? a[i++] : b[j++]; }`, tc: 'O(n + m)', sc: 'O(1)', why: 'Still linear.', gain: 'No extra array.' },
      { level: 'optimal', name: 'Binary search the cut in the smaller array', idea: 'Find i with a[i − 1] ≤ b[j] and b[j − 1] ≤ a[i].', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_TWO(''), java`
        if (n > m) { int[] t = a; a = b; b = t; int s = n; n = m; m = s; }   // search the smaller one
        int half = (n + m + 1) / 2, lo = 0, hi = n;
        while (lo <= hi) {
            int i = (lo + hi) >>> 1, j = half - i;
            int aL = i > 0 ? a[i - 1] : Integer.MIN_VALUE, aR = i < n ? a[i] : Integer.MAX_VALUE;
            int bL = j > 0 ? b[j - 1] : Integer.MIN_VALUE, bR = j < m ? b[j] : Integer.MAX_VALUE;
            if (aL <= bR && bL <= aR) {
                double med = (n + m) % 2 == 1 ? Math.max(aL, bL)
                        : (Math.max(aL, bL) + (double) Math.min(aR, bR)) / 2.0;
                System.out.println(String.format(Locale.ROOT, "%.1f", med));
                return;
            }
            if (aL > bR) hi = i - 1; else lo = i + 1;
        }
    }
}`), tc: 'O(log(min(n, m)))', sc: 'O(1)', why: 'Binary search over the smaller array only.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['One array empty.', 'Use sentinels for cuts at the ends.', 'Add in double to avoid int overflow in the even case.', 'Always search the smaller array, so j stays in range.'],
    related: ['a2z-kth-two-sorted', 'a2z-merge-sorted-arrays', 'a2z-matrix-median'],
    viz: 'binary',
  },
  {
    id: 'a2z-kth-two-sorted',
    gist: 'Find the k-th smallest value of two sorted arrays taken together. Here the program reads n, m and k, then each array on its own line (one may be empty).',
    example: '2 3 6 7 9 and 1 4 8 10 with k = 5 → 6.',
    intuition: 'The same cut as for the median, with the left side holding exactly k values instead of half. Take i from a and k − i from b; i can only range over max(0, k − m) … min(k, n). The answer is the larger of the two values just left of the cuts.',
    pattern: { name: 'Binary search on a partition of size k', signals: ['k-th smallest of two sorted arrays'] },
    dryRun: {
      input: '5 4 5\n2 3 6 7 9\n1 4 8 10',
      steps: [
        { note: 'i in [1, 4]. i = 2, j = 3: left {2, 3} and {1, 4, 8}; 8 > a[2] = 6 → more from a.', state: 'lo 3' },
        { note: 'i = 3, j = 2: left {2, 3, 6} and {1, 4}; 6 ≤ 8 and 4 ≤ 7. Valid.', state: '' },
        { note: 'Answer max(6, 4).', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Merge and index', idea: 'Merge everything, take position k − 1.', code: java`
return merge(a, b)[k - 1];`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Extra memory.' },
      { level: 'better', name: 'Merge k steps', idea: 'Two pointers, stop at the k-th value.', code: java`
int i = 0, j = 0, v = 0; for (int c = 0; c < k; c++) v = (j >= m || (i < n && a[i] <= b[j])) ? a[i++] : b[j++];`, tc: 'O(k)', sc: 'O(1)', why: 'Linear in k.', gain: 'No extra array.' },
      { level: 'optimal', name: 'Binary search the cut', idea: 'i in [max(0, k − m), min(k, n)].', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_TWO('\n        int k = Integer.parseInt(st.nextToken());'), java`
        if (n > m) { int[] t = a; a = b; b = t; int s = n; n = m; m = s; }
        int lo = Math.max(0, k - m), hi = Math.min(k, n);
        while (lo <= hi) {
            int i = (lo + hi) >>> 1, j = k - i;
            int aL = i > 0 ? a[i - 1] : Integer.MIN_VALUE, aR = i < n ? a[i] : Integer.MAX_VALUE;
            int bL = j > 0 ? b[j - 1] : Integer.MIN_VALUE, bR = j < m ? b[j] : Integer.MAX_VALUE;
            if (aL <= bR && bL <= aR) { System.out.println(Math.max(aL, bL)); return; }
            if (aL > bR) hi = i - 1; else lo = i + 1;
        }
    }
}`), tc: 'O(log(min(n, m)))', sc: 'O(1)', why: 'One binary search on the smaller array.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['k = 1 and k = n + m.', 'Clamp the range of i so j stays valid.', 'Read k before the second line of numbers; the arrays come after.'],
    related: ['a2z-median-two-sorted', 'a2z-merge-sorted-arrays', '/t/binary-search'],
    viz: 'binary',
  },
];
