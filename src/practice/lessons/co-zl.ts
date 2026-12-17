import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZL. */
export const CO_ZL: Lesson[] = [
  {
    id: 'lc-count-the-number-of-ideal-arrays',
    gist: 'An ideal array has length n, values from 1 to maxValue, and each value divides the next. Print how many there are, mod 10⁹ + 7. The input holds n and maxValue (2 to 10⁴).',
    example: 'n 2, maxValue 5 → 10. n 5, maxValue 3 → 11.',
    intuition: 'Group arrays by their last value v. Along the array, each prime’s exponent can only go up, from 0 to its exponent e in v. Placing e increases among n − 1 gaps is stars and bars: C(n − 1 + e, e). Different primes are independent, so multiply, then sum over every v.',
    pattern: { name: 'Factor, then stars and bars', signals: ['Divisibility chains', 'Count long sequences'] },
    dryRun: {
      input: 'n 2, maxValue 5',
      steps: [
        { note: 'v = 1: one way. v = 2, 3, 5 (one prime, e = 1): C(2, 1) = 2 each.', state: '7' },
        { note: 'v = 4 = 2²: C(3, 2) = 3.', state: '10' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DP over values', idea: 'dp[len][v] = arrays of that length ending at v, adding over multiples.', code: java`
// for len in 2..n: for v: for multiple w of v: dp[len][w] += dp[len-1][v]`, tc: 'O(n · M log M)', sc: 'O(M)', why: 'Up to 10⁴ · 10⁵ steps.' },
      { level: 'optimal', name: 'Per-value product of binomials', idea: 'Smallest-prime sieve to factor each v, then multiply C(n − 1 + e, e).', code: prog(HEAD, READ, java`
    static final long MOD = 1_000_000_007L;

    static long pw(long b, long e) {
        long r = 1; b %= MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), M = ni();
        int F = n + 20;
        long[] fact = new long[F + 1], inv = new long[F + 1];
        fact[0] = 1;
        for (int i = 1; i <= F; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[F] = pw(fact[F], MOD - 2);
        for (int i = F; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        int[] spf = new int[M + 1];
        for (int i = 2; i <= M; i++) if (spf[i] == 0) for (int j = i; j <= M; j += i) if (spf[j] == 0) spf[j] = i;
        long ans = 0;
        for (int v = 1; v <= M; v++) {
            long ways = 1;
            int x = v;
            while (x > 1) {
                int p = spf[x], e = 0;
                while (x % p == 0) { x /= p; e++; }
                ways = ways * fact[n - 1 + e] % MOD * inv[e] % MOD * inv[n - 1] % MOD;
            }
            ans = (ans + ways) % MOD;
        }
        System.out.println(ans);
    }
}`), tc: 'O(M log M + n)', sc: 'O(M + n)', why: 'Each value has at most 13 prime factors.', gain: 'n no longer multiplies the work.' },
    ],
    edgeCases: ['maxValue = 1 is not allowed here, but v = 1 still adds 1.', 'Exponents are at most 13 because 2¹⁴ > 10⁴.', 'Factorials need n + 13.'],
    related: ['a2z-prime-factors', 'a2z-pascals-triangle', 'a2z-count-primes'],
  },
  {
    id: 'lc-find-the-longest-valid-obstacle-course-at-each-position',
    gist: 'For each position i, print the length of the longest non-decreasing subsequence that ends exactly at i. The first line holds n (1 to 10⁵), the second the heights (1 to 10⁷).',
    example: '1 2 3 2 → 1 2 3 3. 2 2 1 → 1 2 1. 3 1 5 6 4 2 → 1 1 2 3 2 2.',
    intuition: 'This is the patience-sorting form of LIS. tails[len] holds the smallest possible last height of a course of that length. For a new height, find the first tail strictly greater than it: that slot is its length, and it replaces that tail. Using “strictly greater” allows equal heights to extend.',
    pattern: { name: 'LIS with binary search', signals: ['Longest non-decreasing', 'Answer for every prefix end'] },
    viz: 'binary',
    dryRun: {
      input: '3 1 5 6 4 2',
      steps: [
        { note: '3 → [3], len 1. 1 → [1], len 1.', state: '' },
        { note: '5 → [1 5], len 2. 6 → [1 5 6], len 3.', state: '' },
        { note: '4 replaces 5: len 2. 2 replaces 4: len 2.', state: '1 1 2 3 2 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Quadratic DP', idea: 'dp[i] = 1 + max dp[j] for j < i with h[j] ≤ h[i].', code: java`
// for i: for j < i: if h[j] <= h[i]: dp[i] = max(dp[i], dp[j] + 1)`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Tails with upper bound', idea: 'Binary-search the first tail > h, write h there, report its position + 1.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] tails = new int[n];
        int len = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            int h = ni(), lo = 0, hi = len;
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (tails[mid] <= h) lo = mid + 1; else hi = mid; }
            tails[lo] = h;
            if (lo == len) len++;
            sb.append(lo + 1).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One binary search per height.', gain: 'From quadratic to n log n.' },
    ],
    edgeCases: ['All equal: 1 2 3 … n.', 'Strictly decreasing: all 1.', 'Using lower bound would treat equal heights as blocking, which is wrong here.'],
    related: ['a2z-lis', 'a2z-print-lis', 'a2z-number-of-lis'],
  },
  {
    id: 'lc-minimum-non-zero-product-of-the-array-elements',
    gist: 'The array holds 1 to 2^p − 1. You may swap a bit between two numbers at the same position any number of times. Print the smallest non-zero product, mod 10⁹ + 7. The input holds p (1 to 60).',
    example: 'p 1 → 1. p 2 → 6. p 3 → 1512.',
    intuition: 'Swapping keeps the total number of 1 bits at each position. A product is smallest when the numbers are as uneven as possible without hitting 0. Pair x with 2^p − 1 − x: turn one into 1 and the other into 2^p − 2. That leaves 2^(p−1) − 1 copies of 2^p − 2, plus 2^p − 1 itself, plus some 1s.',
    pattern: { name: 'Exchange argument, then fast power', signals: ['Bits can be moved around', 'Huge exponent'] },
    dryRun: {
      input: 'p 3',
      steps: [
        { note: 'Numbers 1 to 7. Pairs (1,6) (2,5) (3,4) become (1,6) each.', state: '' },
        { note: 'Product 7 · 6³.', state: '1512' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Multiply step by step', idea: 'Multiply 2^p − 2 into the answer 2^(p−1) − 1 times.', code: java`
// for i < 2^(p-1) - 1: ans = ans * (2^p - 2) % MOD`, tc: 'O(2^p)', sc: 'O(1)', why: 'p is up to 60.' },
      { level: 'optimal', name: 'Fast exponentiation', idea: '(2^p − 1) · (2^p − 2)^(2^(p−1) − 1), all mod 10⁹ + 7.', code: prog(HEAD, java`
    static final long MOD = 1_000_000_007L;

    static long pw(long b, long e) {
        long r = 1; b %= MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int p = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long top = (1L << p) - 1;
        long ans = (top % MOD) * pw(top - 1, (1L << (p - 1)) - 1) % MOD;
        System.out.println(ans);
    }
}`), tc: 'O(p)', sc: 'O(1)', why: 'Squaring halves the exponent each step.', gain: 'From 2^p to p steps.' },
    ],
    edgeCases: ['p = 1: only the number 1.', 'Reduce the base mod first: 2^60 − 2 overflows when squared.', 'The exponent is kept exact, never reduced mod 10⁹ + 7.'],
    related: ['a2z-pow-x-n', 'a2z-count-set-bits', 'a2z-power-of-two'],
  },
  {
    id: 'lc-triples-with-bitwise-and-equal-to-zero',
    gist: 'Count ordered triples (i, j, k) with nums[i] & nums[j] & nums[k] = 0. Indices may repeat. The first line holds n (1 to 1000), the second the numbers (below 2¹⁶).',
    example: '2 1 3 → 12. 0 0 0 → 27.',
    intuition: 'There are a million pairs but only 65536 possible pair ANDs. Count how often each pair AND appears. Then for each number x and each AND value v with v & x = 0, add the count of v.',
    pattern: { name: 'Count by value, not by index', signals: ['Small value range', 'Triples of a bitwise op'] },
    dryRun: {
      input: '2 1 3',
      steps: [
        { note: 'Pair ANDs: 2&2=2, 2&1=0, 2&3=2, 1&1=1, 1&3=1, 3&3=3, both orders.', state: 'cnt[0]=2, cnt[1]=3, cnt[2]=3, cnt[3]=1' },
        { note: 'x = 2: v with v&2 = 0 are 0 and 1, 5 pairs.', state: '5' },
        { note: 'x = 1: v = 0 or 2, 5 pairs. x = 3: v = 0, 2 pairs.', state: '12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Three loops', idea: 'Check every triple.', code: java`
// for i, j, k: if (a[i] & a[j] & a[k]) == 0: cnt++`, tc: 'O(n³)', sc: 'O(1)', why: 'A billion steps.' },
      { level: 'optimal', name: 'Pair AND counts', idea: 'cnt[a[i] & a[j]] for all ordered pairs, then match each x with every v.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long[] cnt = new long[1 << 16];
        for (int x : a) for (int y : a) cnt[x & y]++;
        long ans = 0;
        for (int x : a)
            for (int v = 0; v < (1 << 16); v++)
                if ((v & x) == 0) ans += cnt[v];
        System.out.println(ans);
    }
}`), tc: 'O(n² + n · 2¹⁶)', sc: 'O(2¹⁶)', why: 'About 66 million cheap checks.', gain: 'Walking only the submasks of ~x would make the second part faster still.' },
    ],
    edgeCases: ['All zeros: n³.', 'One number: 1 if it is 0, else 0.', 'The count can reach 10⁹, so use a long.'],
    related: ['a2z-count-set-bits', 'a2z-subsets', 'a2z-ith-bit'],
  },
  {
    id: 'lc-minimize-malware-spread',
    gist: 'Nodes in a network infect every node they’re connected to. Some nodes start infected. You may remove one of them from the infected list (it stays in the network). Print which one to remove to end with the fewest infected nodes, choosing the smallest index on a tie. The first line holds n (2 to 300), then the n × n adjacency matrix, then the count and the list of starting infected nodes.',
    example: 'matrix [[1,1,0],[1,1,0],[0,0,1]], initial 0 1 → 0.',
    intuition: 'Infection fills whole connected components. Removing a node only helps if it is the only infected node in its component: then that whole component is saved. So among such nodes, pick the one in the largest component. If none exists, removal helps nobody, so pick the smallest index.',
    pattern: { name: 'Components with a unique source', signals: ['Spread fills components', 'Remove one source'] },
    viz: 'graph',
    dryRun: {
      input: 'components {0, 1} and {2}, initial 0 1',
      steps: [
        { note: '{0, 1} has two infected nodes. Removing either saves nothing.', state: '' },
        { note: 'No component has a single infected node.', state: 'smallest index: 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate each removal', idea: 'For each candidate, BFS from the rest and count infected.', code: java`
// for each r in initial: count = bfs(initial minus r); keep the best`, tc: 'O(k · n²)', sc: 'O(n)', why: 'Repeats the same spread for every candidate.' },
      { level: 'optimal', name: 'Union-find on components', idea: 'Label components, count infected per component, then choose.', code: prog(HEAD, READ, java`
    static int[] par;

    static int find(int x) { while (par[x] != x) x = par[x] = par[par[x]]; return x; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        par = new int[n];
        for (int i = 0; i < n; i++) par[i] = i;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (ni() == 1) par[find(i)] = find(j);
        int k = ni();
        int[] init = new int[k];
        for (int i = 0; i < k; i++) init[i] = ni();
        int[] size = new int[n], inf = new int[n];
        for (int i = 0; i < n; i++) size[find(i)]++;
        for (int x : init) inf[find(x)]++;
        int best = -1, bestSize = -1;
        for (int x : init) {
            int r = find(x);
            int gain = inf[r] == 1 ? size[r] : 0;
            if (gain > bestSize || (gain == bestSize && x < best)) { bestSize = gain; best = x; }
        }
        System.out.println(best);
    }
}`), tc: 'O(n² α(n))', sc: 'O(n)', why: 'Reading the matrix dominates.', gain: 'One labelling serves every candidate.' },
    ],
    edgeCases: ['All candidates share components: the smallest index.', 'The initial list may not be sorted.', 'A component of size 1 with one infected node still counts as a gain of 1.'],
    related: ['a2z-number-of-provinces', 'a2z-connected-components', 'a2z-disjoint-set'],
  },
  {
    id: 'lc-sum-of-k-mirror-numbers',
    gist: 'A k-mirror number is a positive number that reads the same forwards and backwards in base 10 and in base k. Print the sum of the n smallest ones. The input holds k (2 to 9) and n (1 to 30).',
    example: 'k 2, n 5 → 25 (1 3 5 7 9). k 3, n 7 → 499.',
    intuition: 'Base-10 palindromes are rare and easy to build in increasing order from their left half. Build them by length, shortest first, and for each check the base-k digits. Stop after n hits.',
    pattern: { name: 'Generate the rare side, test the other', signals: ['Two palindrome conditions', 'Need the first few'] },
    dryRun: {
      input: 'k 3, n 7',
      steps: [
        { note: '1, 2 in base 3: 1, 2. Both palindromes.', state: '1 2' },
        { note: '4 = 11₃, 8 = 22₃. Both work. 3, 5, 6, 7 fail.', state: '1 2 4 8' },
        { note: '121 = 11111₃, 151 = 12121₃, 212 = 21212₃.', state: 'sum 499' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every number', idea: 'x = 1, 2, 3, …, test both bases.', code: java`
// for x = 1..: if isPal10(x) && isPalK(x): add`, tc: 'O(answer)', sc: 'O(1)', why: 'The 30th number can be in the tens of billions.' },
      { level: 'optimal', name: 'Build base-10 palindromes', idea: 'For each length, mirror every left half in increasing order.', code: prog(HEAD, READ, java`
    static boolean palK(long x, int k) {
        int[] d = new int[64];
        int len = 0;
        while (x > 0) { d[len++] = (int) (x % k); x /= k; }
        for (int i = 0, j = len - 1; i < j; i++, j--) if (d[i] != d[j]) return false;
        return true;
    }

    public static void main(String[] args) throws IOException {
        int k = ni(), n = ni();
        long sum = 0;
        int found = 0;
        for (int len = 1; found < n; len++) {
            int half = (len + 1) / 2;
            long lo = 1;
            for (int i = 1; i < half; i++) lo *= 10;
            for (long h = lo; h < lo * 10 && found < n; h++) {
                long x = h, t = len % 2 == 1 ? h / 10 : h;
                while (t > 0) { x = x * 10 + t % 10; t /= 10; }
                if (palK(x, k)) { sum += x; found++; }
            }
        }
        System.out.println(sum);
    }
}`), tc: 'O(√answer · log answer)', sc: 'O(1)', why: 'Only about √x base-10 palindromes lie below x.', gain: 'Skips everything that isn’t a palindrome.' },
    ],
    edgeCases: ['Single digits are always base-10 palindromes.', 'Odd lengths drop the middle digit when mirroring.', 'Sums fit in a long.'],
    related: ['a2z-palindrome-number', 'a2z-reverse-integer', 'a2z-count-digits'],
  },
  {
    id: 'lc-minimum-number-of-operations-to-make-string-sorted',
    gist: 'A fixed operation turns a string into the next smaller arrangement of its letters, one step at a time, until it is sorted. Print how many operations it takes, mod 10⁹ + 7. The input holds the string (lowercase, 1 to 3000 letters).',
    example: 'cba → 5. aabaa → 2.',
    intuition: 'Each operation steps to the previous permutation, so the count is the number of distinct arrangements smaller than the string: its rank. At position i, every smaller letter you could place there starts a block of arrangements of the remaining letters, counted with a multinomial.',
    pattern: { name: 'Rank of a permutation with repeats', signals: ['Previous permutation repeated', 'Count smaller arrangements'] },
    dryRun: {
      input: 'cba',
      steps: [
        { note: 'Position 0: a or b first, 2 arrangements each.', state: '4' },
        { note: 'Position 1 (left b, a): a first gives 1.', state: '5' },
        { note: 'Last letter: nothing smaller left.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Apply the steps', idea: 'Run previous-permutation until sorted.', code: java`
// while (!sorted(s)) { prevPermutation(s); ops++; }`, tc: 'O(n! · n)', sc: 'O(n)', why: 'The count can be astronomically large.' },
      { level: 'optimal', name: 'Multinomial counting', idea: 'For each i, add sum over smaller letters c of (rest)! / prod counts!, with counts after using c.', code: prog(HEAD, java`
    static final long MOD = 1_000_000_007L;

    static long pw(long b, long e) {
        long r = 1; b %= MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        long[] fact = new long[n + 1], inv = new long[n + 1];
        fact[0] = 1;
        for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[n] = pw(fact[n], MOD - 2);
        for (int i = n; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        int[] cnt = new int[26];
        for (char c : s.toCharArray()) cnt[c - 'a']++;
        long ans = 0;
        for (int i = 0; i < n; i++) {
            int cur = s.charAt(i) - 'a';
            long denom = 1;
            for (int c = 0; c < 26; c++) denom = denom * inv[cnt[c]] % MOD;
            long smaller = 0;
            for (int c = 0; c < cur; c++) smaller += cnt[c];
            ans = (ans + fact[n - i - 1] * (smaller % MOD) % MOD * denom) % MOD;
            cnt[cur]--;
        }
        System.out.println(ans);
    }
}`), tc: 'O(26 · n)', sc: 'O(n)', why: 'Using letter c divides by (cnt[c] − 1)! instead of cnt[c]!, which is the same as multiplying by cnt[c]. So all smaller letters share one formula.', gain: 'No factorial ratios per letter.' },
    ],
    edgeCases: ['Already sorted: 0.', 'Repeated letters: identical arrangements count once.', 'Use modular inverses of factorials.'],
    related: ['a2z-next-permutation', 'a2z-factorial', 'a2z-pascals-triangle'],
  },
  {
    id: 'lc-create-maximum-number',
    gist: 'Two arrays hold digits. Build the largest number of length k by picking digits from both, keeping each array’s order. Print its digits. The first line holds the two lengths (up to 500) and k, then the two arrays.',
    example: '3 4 6 5 and 9 1 2 5 8 3, k 5 → 9 8 6 5 3.',
    intuition: 'Split k into i digits from the first array and k − i from the second. The best i digits from one array come from a monotonic stack (like removing digits to get the largest number). Merge the two picks greedily, always taking from the side whose remaining sequence is larger. Try every split and keep the best.',
    pattern: { name: 'Split, monotonic stack, greedy merge', signals: ['Largest number from digits', 'Keep relative order'] },
    dryRun: {
      input: '3 4 6 5 and 9 1 2 5 8 3, k 5',
      steps: [
        { note: 'i = 2: best of first is 6 5. Best 3 of second is 9 8 3.', state: '' },
        { note: 'Merge: 9, then compare 6 5 vs 8 3: take 8, then 6 5, then 3.', state: '9 8 6 5 3' },
        { note: 'No other split beats it.', state: '9 8 6 5 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every choice of digits', idea: 'Try all ways to pick k positions from both arrays.', code: java`
// enumerate subsets and orders`, tc: 'exponential', sc: 'O(k)', why: 'Far too many combinations.' },
      { level: 'optimal', name: 'Best pick per side, then merge', idea: 'For each split, keep the larger merged result.', code: prog(HEAD, READ, java`
    static int[] pick(int[] a, int t) {
        int[] st = new int[t];
        int top = 0, drop = a.length - t;
        for (int x : a) {
            while (top > 0 && drop > 0 && st[top - 1] < x) { top--; drop--; }
            if (top < t) st[top++] = x; else drop--;
        }
        return st;
    }

    static boolean greater(int[] a, int i, int[] b, int j) {
        while (i < a.length && j < b.length && a[i] == b[j]) { i++; j++; }
        return j == b.length || (i < a.length && a[i] > b[j]);
    }

    static int[] merge(int[] a, int[] b) {
        int[] r = new int[a.length + b.length];
        int i = 0, j = 0;
        for (int p = 0; p < r.length; p++) r[p] = greater(a, i, b, j) ? a[i++] : b[j++];
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni(), k = ni();
        int[] a = new int[n], b = new int[m];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < m; i++) b[i] = ni();
        int[] best = new int[k];
        for (int i = Math.max(0, k - m); i <= Math.min(k, n); i++) {
            int[] c = merge(pick(a, i), pick(b, k - i));
            if (greater(c, 0, best, 0)) best = c;
        }
        StringBuilder sb = new StringBuilder();
        for (int p = 0; p < k; p++) sb.append(best[p]).append(p + 1 < k ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(k · (n + m)²)', sc: 'O(n + m)', why: 'Up to k splits, each merge compares tails.', gain: 'Each piece is a known easy pattern.' },
    ],
    edgeCases: ['When the fronts tie, compare the rest of both sequences, not just one digit.', 'k equal to n + m: use every digit.', 'One array empty for a split.'],
    related: ['a2z-remove-k-digits', 'a2z-merge-sorted-arrays', 'a2z-next-greater-element'],
  },
];
