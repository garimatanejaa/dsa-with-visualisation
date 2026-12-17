import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

// reads "n k" then n values into a[]
const READ_NK = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const MONO = 'The check is monotone: if a value works, every larger value works too, so binary search for the first value that works.';

export const A2Z_BS_D: Lesson[] = [
  {
    id: 'a2z-sqrt',
    gist: 'Find ⌊√n⌋ without a library square root. Here the program reads n (0 ≤ n < 2^63).',
    example: '28 → 5; 36 → 6.',
    intuition: 'The answer is the largest r with r·r ≤ n. The test “r·r ≤ n” is true for small r and false after some point, so binary search for the last true. Guard the square against overflow: compare r with n / r instead of squaring.',
    pattern: { name: 'Binary search on the answer (last true)', signals: ['Largest value satisfying a monotone test', 'Integer root'] },
    dryRun: {
      input: '28',
      steps: [
        { note: 'Range [0, 28]. mid 14: 196 > 28 → hi 13.', state: '' },
        { note: 'mid 6: 36 > 28 → hi 5. mid 2: 4 ≤ 28 → lo 3.', state: '[3, 5]' },
        { note: 'mid 4: 16 ≤ 28 → lo 5. mid 5: 25 ≤ 28 → lo 6.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count up', idea: 'Increase r while (r + 1)² ≤ n.', code: java`
long r = 0; while ((r + 1) * (r + 1) <= n) r++;`, tc: 'O(√n)', sc: 'O(1)', why: '10^9 steps for n = 10^18.' },
      { level: 'optimal', name: 'Binary search for the last r with r² ≤ n', idea: 'Check r ≤ n / r to avoid overflow.', code: prog(HEAD, java`
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        long lo = 0, hi = Math.min(n, 3_037_000_499L), ans = 0;
        while (lo <= hi) {
            long mid = (lo + hi) >>> 1;
            if (mid == 0 || mid <= n / mid) { ans = mid; lo = mid + 1; }   // mid*mid <= n
            else hi = mid - 1;
        }
        System.out.println(ans);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'About 31 steps.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['n = 0 and n = 1.', 'mid·mid overflows a long near 10^18 without the division check.', 'Math.sqrt on doubles can be off by one for large n.'],
    related: ['a2z-nth-root', 'a2z-koko-bananas', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-nth-root',
    gist: 'Given m and n, find the integer r with r^m = n, or −1 if there is none. Here the program reads m and n (1 ≤ m ≤ 30, 1 ≤ n ≤ 10^9).',
    example: 'm = 3, n = 27 → 3; m = 4, n = 69 → −1.',
    intuition: 'r^m grows with r, so binary search r in [1, n]. Compute r^m with an early stop: as soon as the running product passes n, report “too big”. That avoids overflow and wasted work.',
    pattern: { name: 'Binary search with a capped power', signals: ['Exact integer root', 'Power can overflow'] },
    dryRun: {
      input: '3 27',
      steps: [
        { note: 'mid 14: 14³ > 27 → hi 13. mid 7: too big → hi 6.', state: '' },
        { note: 'mid 3: 27 = 27 → found.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every r', idea: 'r = 1, 2, … while r^m ≤ n.', code: java`
for (long r = 1; pow(r, m) <= n; r++) if (pow(r, m) == n) return r;`, tc: 'O(n^(1/m) · m)', sc: 'O(1)', why: 'Slow for m = 1 or 2.' },
      { level: 'optimal', name: 'Binary search, power with an early stop', idea: 'Compare a capped r^m with n.', code: prog(HEAD, java`
    // 1 if r^m > n, 0 if equal, -1 if smaller
    static int cmp(long r, int m, long n) {
        long p = 1;
        for (int i = 0; i < m; i++) { p *= r; if (p > n) return 1; }
        return p == n ? 0 : -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt();
        long n = sc.nextLong();
        long lo = 1, hi = n, ans = -1;
        while (lo <= hi) {
            long mid = (lo + hi) >>> 1;
            int c = cmp(mid, m, n);
            if (c == 0) { ans = mid; break; }
            if (c > 0) hi = mid - 1; else lo = mid + 1;
        }
        System.out.println(ans);
    }
}`), tc: 'O(m log n)', sc: 'O(1)', why: 'log n rounds, each at most m multiplications.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['n = 1 → 1 for every m.', 'm = 1 → n.', 'The early stop keeps the product below n·r, which fits a long.'],
    related: ['a2z-sqrt', 'cses-1095', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-koko-bananas',
    gist: 'Piles of bananas, and h hours. Each hour Koko picks one pile and eats up to s bananas from it. Find the smallest whole speed s that finishes all piles within h hours. Here the program reads n and h, then the piles.',
    example: 'Piles 3 6 7 11, h = 8 → 4.',
    intuition: `At speed s a pile p takes ⌈p / s⌉ hours. The total hours fall as s grows. ${MONO} The range is 1 to the largest pile (any faster changes nothing).`,
    pattern: { name: 'Binary search on the answer (first true)', signals: ['Minimise a rate or capacity', 'A greedy check for one candidate is easy'] },
    dryRun: {
      input: '4 8\n3 6 7 11',
      steps: [
        { note: 'Range [1, 11]. s = 6: 1+1+2+2 = 6 ≤ 8 → hi 6.', state: '' },
        { note: 's = 3: 1+2+3+4 = 10 > 8 → lo 4.', state: '[4, 6]' },
        { note: 's = 5: 1+2+2+3 = 8 → hi 5. s = 4: 1+2+2+3 = 8 → hi 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try each speed upward', idea: 's = 1, 2, … until it fits.', code: java`
for (int s = 1; ; s++) if (hours(a, s) <= h) return s;`, tc: 'O(max · n)', sc: 'O(1)', why: 'Up to 10^9 speeds.' },
      { level: 'optimal', name: 'Binary search the speed', idea: 'First s with hours(s) ≤ h.', code: prog(HEAD, java`
    static long hours(int[] a, long s) {
        long t = 0;
        for (int p : a) t += (p + s - 1) / s;      // ceiling division
        return t;
    }

    public static void main(String[] args) throws IOException {`, READ_NK, java`
        long lo = 1, hi = 0;
        for (int p : a) hi = Math.max(hi, p);
        while (lo < hi) {
            long mid = (lo + hi) >>> 1;
            if (hours(a, mid) <= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log max)', sc: 'O(1)', why: 'About 30 checks of O(n).', gain: 'Logarithmic in the speed range.' },
    ],
    edgeCases: ['h = n means s must be the largest pile.', 'Total hours can exceed an int: use a long.', 'Ceiling division without doubles: (p + s − 1) / s.'],
    related: ['a2z-smallest-divisor', 'a2z-ship-capacity', 'cses-1620'],
    viz: 'binary',
  },
  {
    id: 'a2z-bouquets',
    gist: 'Flower i blooms on day b[i]. A bouquet takes k adjacent bloomed flowers. Find the first day on which m bouquets can be made, or −1. Here the program reads n, m and k, then the bloom days.',
    example: 'Days 7 7 7 7 12 7 7, m = 2, k = 3 → 12.',
    intuition: `For a given day d, walk the garden counting runs of bloomed flowers (b[i] ≤ d); each full run of k makes a bouquet. More days never hurt. ${MONO} If m·k > n it is impossible.`,
    pattern: { name: 'Binary search on the day with a greedy count', signals: ['Earliest time something becomes possible'] },
    dryRun: {
      input: '7 2 3\n7 7 7 7 12 7 7',
      steps: [
        { note: 'Day 7: run of 4 → 1 bouquet, then run of 2 → 0. Total 1 < 2.', state: 'too early' },
        { note: 'Day 12: run of 7 → 2 bouquets.', state: '12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every day from the smallest bloom', idea: 'Check each candidate day in order.', code: java`
for (int d = min; d <= max; d++) if (count(b, d, k) >= m) return d;`, tc: 'O((max − min) · n)', sc: 'O(1)', why: 'Days go up to 10^9.' },
      { level: 'optimal', name: 'Binary search the day', idea: 'First day with count ≥ m.', code: prog(HEAD, java`
    static long count(int[] b, int d, int k) {
        long made = 0; int run = 0;
        for (int v : b) {
            if (v <= d) { if (++run == k) { made++; run = 0; } }
            else run = 0;                          // a gap breaks adjacency
        }
        return made;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long m = Long.parseLong(st.nextToken());
        int k = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] b = new int[n];
        int lo = Integer.MAX_VALUE, hi = 0;
        for (int i = 0; i < n; i++) { b[i] = Integer.parseInt(st.nextToken()); lo = Math.min(lo, b[i]); hi = Math.max(hi, b[i]); }
        if (m * k > n) { System.out.println(-1); return; }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (count(b, mid, k) >= m) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log max)', sc: 'O(1)', why: 'About 30 linear checks.', gain: 'Logarithmic in days.' },
    ],
    edgeCases: ['m·k can overflow an int: multiply in long.', 'Impossible case first, otherwise the search has no true value.'],
    related: ['a2z-koko-bananas', 'a2z-ship-capacity', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-smallest-divisor',
    gist: 'Find the smallest positive divisor d such that the sum of ⌈a[i] / d⌉ is at most a threshold t. Here the program reads n and t, then the values (t ≥ n, so an answer exists).',
    example: '1 2 5 9 with t = 6 → 5.',
    intuition: `The sum of rounded-up quotients falls as d grows. ${MONO} d = max(a) always gives n, which fits because t ≥ n.`,
    pattern: { name: 'Binary search on the answer (first true)', signals: ['Smallest parameter meeting a limit'] },
    dryRun: {
      input: '4 6\n1 2 5 9',
      steps: [
        { note: 'd = 5: 1+1+1+2 = 5 ≤ 6.', state: 'works' },
        { note: 'd = 4: 1+1+2+3 = 7 > 6.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try d = 1, 2, …', idea: 'Stop at the first that fits.', code: java`
for (int d = 1; ; d++) if (sum(a, d) <= t) return d;`, tc: 'O(max · n)', sc: 'O(1)', why: 'Too many candidates.' },
      { level: 'optimal', name: 'Binary search d', idea: 'First d with sum ≤ t.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        long lo = 1, hi = 0;
        for (int v : a) hi = Math.max(hi, v);
        while (lo < hi) {
            long mid = (lo + hi) >>> 1, s = 0;
            for (int v : a) s += (v + mid - 1) / mid;
            if (s <= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log max)', sc: 'O(1)', why: 'About 30 linear checks.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['t = n forces d = max(a).', 'Sums can pass 2^31: use a long.'],
    related: ['a2z-koko-bananas', 'a2z-ship-capacity', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-ship-capacity',
    gist: 'Packages must ship in the given order, filling one day’s load until the next package would exceed the capacity. Find the smallest capacity that ships everything within d days. Here the program reads n and d, then the weights.',
    example: 'Weights 1..10, d = 5 → 15.',
    intuition: `For a capacity c, a greedy pass counts the days: keep adding to today until the next package does not fit. Larger c never needs more days. ${MONO} The range is from the heaviest package (it must fit alone) to the total weight (one day).`,
    pattern: { name: 'Binary search on capacity with a greedy day count', signals: ['Split an ordered list into at most k groups', 'Minimise the largest group'] },
    dryRun: {
      input: '10 5\n1 2 3 4 5 6 7 8 9 10',
      steps: [
        { note: 'c = 15: [1..5] [6 7] [8] [9] [10] → 5 days.', state: 'works' },
        { note: 'c = 14: [1..4] [5 6] [7] [8] [9] [10] → 6 days.', state: '15' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try capacities upward from the heaviest', idea: 'First capacity whose day count fits.', code: java`
for (long c = max; c <= sum; c++) if (days(w, c) <= d) return c;`, tc: 'O((sum − max) · n)', sc: 'O(1)', why: 'The range can be huge.' },
      { level: 'optimal', name: 'Binary search the capacity', idea: 'Range [max, sum], greedy check.', code: prog(HEAD, java`
    static long days(int[] w, long cap) {
        long d = 1, load = 0;
        for (int x : w) {
            if (load + x > cap) { d++; load = 0; }   // start a new day
            load += x;
        }
        return d;
    }

    public static void main(String[] args) throws IOException {`, READ_NK, java`
        long lo = 0, hi = 0;
        for (int x : a) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            long mid = (lo + hi) >>> 1;
            if (days(a, mid) <= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log(sum))', sc: 'O(1)', why: 'About 40 greedy passes.', gain: 'Logarithmic in the range.' },
    ],
    edgeCases: ['Start lo at the heaviest package, or the greedy check breaks.', 'd ≥ n gives the heaviest package.', 'Total weight needs a long.'],
    related: ['a2z-book-allocation', 'a2z-split-array-largest-sum', 'cses-1085'],
    viz: 'binary',
  },
  {
    id: 'a2z-kth-missing-positive',
    gist: 'A strictly increasing array of positive integers is given. Find the k-th positive integer that is not in it. Here the program reads n and k, then the values.',
    example: '2 3 4 7 11 with k = 5 → 9.',
    intuition: 'Before index i, the number of missing positives is a[i] − (i + 1), and that count never decreases. Binary search for the number of array values that come before the answer: the first index where the missing count reaches k. If that index is p, the answer is k + p (k missing numbers plus p present ones below it).',
    pattern: { name: 'Binary search on a derived monotone count', signals: ['k-th missing value', 'Sorted distinct values'] },
    dryRun: {
      input: '5 5\n2 3 4 7 11',
      steps: [
        { note: 'Missing before each index: 1 1 1 3 6.', state: '' },
        { note: 'First index with missing ≥ 5 is 4.', state: 'p = 4' },
        { note: 'Answer k + p = 9.', state: '9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk the numbers', idea: 'Each array value ≤ k pushes the answer up by one.', code: java`
for (int v : a) { if (v <= k) k++; else break; } return k;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear, but neat.', gain: 'One pass.' },
      { level: 'optimal', name: 'Binary search on missing counts', idea: 'First p with a[p] − (p + 1) ≥ k; answer k + p.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        int lo = 0, hi = n;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] - (mid + 1) >= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(k + lo);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'One binary search.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['Answer beyond the last value: p = n, answer k + n.', 'Answer before the first value: p = 0, answer k.'],
    related: ['a2z-missing-number', 'a2z-lower-bound', '/t/binary-search'],
    viz: 'binary',
  },
];
