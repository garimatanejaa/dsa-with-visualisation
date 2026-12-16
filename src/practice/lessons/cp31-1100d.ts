import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1100, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1100_D: Lesson[] = [
  {
    id: 'cf-1791E',
    gist: 'You may flip the signs of any two neighbours, as often as you like. Maximise the sum.',
    example: 'a = −1 −1 −1 → 1.',
    intuition:
      'Flipping (i, i+1) then (i+1, i+2) flips i and i+2 and leaves i+1 alone, so by chaining you can flip any two elements, however far apart. Every move flips two signs, so the count of negatives keeps its parity. If that count is even, make everything non-negative. If it is odd, one value has to stay negative, so choose the smallest absolute value. A zero absorbs the leftover sign for free, and the formula handles that because its absolute value is 0.',
    pattern: { name: 'Find what an operation can really reach (invariant: parity)', signals: ['Operation on adjacent pairs', 'Any number of moves', 'Signs or parity change together'] },
    dryRun: {
      input: 'a = 1 5 −5 0 2',
      steps: [
        { note: 'Sum of absolute values.', state: '13' },
        { note: 'Negatives: 1 (odd).', state: 'one value stays negative' },
        { note: 'Smallest absolute value is 0.', state: '13 − 2·0 = 13' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every set of pairs to flip',
        idea: 'Each of the n − 1 pairs is flipped or not (twice is the same as never). Try all 2ⁿ⁻¹ choices.',
        code: java`
long best(long[] a) {
    int n = a.length;
    long ans = Long.MIN_VALUE;
    for (int mask = 0; mask < (1 << (n - 1)); mask++) {
        long[] b = a.clone();
        for (int i = 0; i < n - 1; i++)
            if ((mask >> i & 1) == 1) { b[i] = -b[i]; b[i + 1] = -b[i + 1]; }
        long s = 0;
        for (long v : b) s += v;
        ans = Math.max(ans, s);
    }
    return ans;
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'Exponential; fine only for n around 20.',
      },
      {
        level: 'optimal',
        name: 'Parity of negatives',
        idea: 'Add |aᵢ|, count negatives, track the smallest |aᵢ|. If the count is odd, subtract twice that smallest value.',
        gain: 'Knowing any two signs can be flipped turns a search into a formula.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            StringTokenizer st = new StringTokenizer(br.readLine());
            long sum = 0, smallest = Long.MAX_VALUE;
            int negatives = 0;
            for (int i = 0; i < n; i++) {
                long v = Long.parseLong(st.nextToken());
                if (v < 0) negatives++;
                long abs = Math.abs(v);
                sum += abs;
                smallest = Math.min(smallest, abs);
            }
            if (negatives % 2 == 1) sum -= 2 * smallest;
            out.append(sum).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'The sum reaches 2·10¹⁴, so it needs long.',
      },
    ],
    edgeCases: ['A zero in the array: the odd case costs nothing.', 'All negative with even count: everything becomes positive.', 'n = 2: the only move flips both.'],
    related: ['cf-1899C', '/t/greedy'],
  },
  {
    id: 'cf-1780B',
    gist: 'Cut the array into at least two contiguous pieces. The score is the gcd of the piece sums. Maximise it.',
    example: 'a = 2 2 1 3 → 4 (pieces 2 2 | 1 3).',
    intuition:
      'Merging two neighbouring pieces never lowers the gcd: if g divides both sums, it divides their total too. So any split with more pieces can be merged down to two pieces with a score at least as good. With two pieces, the score is gcd(prefix, total − prefix), so try every cut point.',
    pattern: { name: 'Show that fewer pieces is never worse, then try all cuts', signals: ['Split into k ≥ 2 parts', 'Score is a gcd of sums', 'Merging keeps divisibility'] },
    dryRun: {
      input: 'a = 2 2 1 3 (total 8)',
      steps: [
        { note: 'Cut after 2: gcd(2, 6).', state: '2' },
        { note: 'Cut after 2 2: gcd(4, 4).', state: '4' },
        { note: 'Cut after 2 2 1: gcd(5, 3).', state: '1' },
        { note: 'Best.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every way to split',
        idea: 'Each of the n − 1 gaps is a cut or not. For every choice with at least one cut, take the gcd of the piece sums.',
        code: java`
long best(long[] a) {
    int n = a.length;
    long ans = 0;
    for (int mask = 1; mask < (1 << (n - 1)); mask++) {
        long g = 0, cur = 0;
        for (int i = 0; i < n; i++) {
            cur += a[i];
            if (i == n - 1 || (mask >> i & 1) == 1) { g = gcd(g, cur); cur = 0; }
        }
        ans = Math.max(ans, g);
    }
    return ans;
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(1)',
        why: 'Exponential in n.',
      },
      {
        level: 'optimal',
        name: 'Two pieces, every cut',
        idea: 'Walk a prefix sum p and take the best gcd(p, total − p).',
        gain: 'The merging argument shrinks 2ⁿ⁻¹ splits to n − 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            StringTokenizer st = new StringTokenizer(br.readLine());
            long[] a = new long[n];
            long total = 0;
            for (int i = 0; i < n; i++) { a[i] = Long.parseLong(st.nextToken()); total += a[i]; }
            long prefix = 0, best = 0;
            for (int i = 0; i < n - 1; i++) {
                prefix += a[i];
                best = Math.max(best, gcd(prefix, total - prefix));
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }

    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
}`,
        tc: 'O(n log S)',
        sc: 'O(n)',
        why: 'Sums reach 2·10¹⁴, so long is needed.',
      },
    ],
    edgeCases: ['n = 2: only one cut.', 'All equal values v: cut in the middle for v · ⌊n/2⌋ when n is even.', 'Do not cut after the last element; that piece would be empty.'],
    related: ['cf-1826B', 'cf-1899B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1742D',
    gist: 'Values are at most 1000. Find the largest i + j (i may equal j) with gcd(aᵢ, aⱼ) = 1, or −1.',
    example: 'a = 3 2 1 → 6 (both indices 3, since gcd(1, 1) = 1).',
    intuition:
      'n is large, but values are small. For a fixed value, only its last position can give the largest index sum. So keep the last index of each of the 1000 values and try all pairs of values: about 10⁶ gcd checks, no matter how long the array is.',
    pattern: { name: 'Small value range: loop over values, not indices', signals: ['Values ≤ 1000 but n up to 2·10⁵', 'Pairwise condition on values', 'Maximise something about indices'] },
    dryRun: {
      input: 'a = 1 3 5 2 4 7 7',
      steps: [
        { note: 'Last index of each value.', state: '1→1, 3→2, 5→3, 2→4, 4→5, 7→7' },
        { note: 'Pair 7 with 5 (coprime).', state: '7 + 3 = 10' },
        { note: 'Pair 7 with 4 (coprime).', state: '7 + 5 = 12' },
        { note: '7 with 7 is gcd 7; best stays 12.', state: 'answer 12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair of indices',
        idea: 'Check gcd for every (i, j) and keep the best i + j.',
        code: java`
int best(int[] a) {
    int ans = -1;
    for (int i = 0; i < a.length; i++)
        for (int j = 0; j < a.length; j++)
            if (gcd(a[i], a[j]) == 1) ans = Math.max(ans, i + j + 2);
    return ans;
}`,
        tc: 'O(n² log V)',
        sc: 'O(1)',
        why: '4·10¹⁰ pairs at the limit.',
      },
      {
        level: 'optimal',
        name: 'Last index per value, pairs of values',
        idea: 'Store last[v] for v in 1…1000. For every pair of values both present with gcd 1, try last[x] + last[y].',
        gain: 'The loop depends on the value range (10⁶) instead of n².',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        int[][] g = new int[1001][1001];
        for (int x = 1; x <= 1000; x++) for (int y = 1; y <= 1000; y++) g[x][y] = gcd(x, y);
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            StringTokenizer st = new StringTokenizer(br.readLine());
            int[] last = new int[1001];
            for (int i = 1; i <= n; i++) last[Integer.parseInt(st.nextToken())] = i;
            int best = -1;
            for (int x = 1; x <= 1000; x++) {
                if (last[x] == 0) continue;
                for (int y = x; y <= 1000; y++)
                    if (last[y] > 0 && g[x][y] == 1) best = Math.max(best, last[x] + last[y]);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }

    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
}`,
        tc: 'O(n + V²) per test, V = 1000',
        sc: 'O(V²) for the gcd table',
        why: 'With at most 10 tests, a shared gcd table keeps each test to about 5·10⁵ lookups.',
      },
    ],
    edgeCases: ['A 1 pairs with itself: 2 · its last index.', 'All values even: −1.', 'Only the last occurrence of a value matters.'],
    related: ['cf-1826B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1731B',
    gist: 'Cell (i, j) of an n × n grid holds i · j. Walking right or down from (1, 1) to (n, n), collect the most. Print 2022 · best mod 10⁹ + 7, with n up to 10⁹.',
    example: 'n = 2 → 14154 (best path collects 1 + 2 + 4 = 7).',
    intuition:
      'i · j is larger when i and j are close, so the best path stays on the diagonal: (1,1), (1,2), (2,2), (2,3), (3,3), … It collects every k² for k = 1…n and every k(k + 1) for k = 1…n − 1. Those sums have closed forms, and together they equal n(n + 1)(4n − 1) / 6. With n up to 10⁹, compute that modulo 10⁹ + 7 and divide by 6 using its modular inverse.',
    pattern: { name: 'Small DP to spot the path, then a closed-form sum', signals: ['n up to 10⁹, so no grid', 'Grid values follow a formula', 'Answer modulo a prime'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'Diagonal cells 1, 4, 9.', state: '14' },
        { note: 'Steps between them: 1·2, 2·3.', state: '8' },
        { note: 'Formula: 3·4·11 / 6.', state: '22 = 14 + 8' },
        { note: 'Times 2022 mod 10⁹ + 7.', state: '44484' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Grid DP',
        idea: 'best[i][j] = i·j + max(best[i − 1][j], best[i][j − 1]).',
        code: java`
long bestPath(int n) {
    long[][] dp = new long[n + 1][n + 1];
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++) {
            long from = (i == 1 && j == 1) ? 0 : Math.max(i > 1 ? dp[i - 1][j] : 0, j > 1 ? dp[i][j - 1] : 0);
            dp[i][j] = from + (long) i * j;
        }
    return dp[n][n];
}`,
        tc: 'O(n²)',
        sc: 'O(n²)',
        why: 'Good for spotting the diagonal pattern on small n; impossible for n = 10⁹.',
      },
      {
        level: 'better',
        name: 'Walk the diagonal',
        idea: 'Add k² and k(k + 1) for k up to n, taking the modulus as you go.',
        gain: 'O(n) instead of O(n²), with no table.',
        code: java`
// long s = 0;
// for (long k = 1; k <= n; k++) { s = (s + k % MOD * (k % MOD)) % MOD; if (k < n) s = (s + k % MOD * ((k + 1) % MOD)) % MOD; }`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Still 10⁹ steps for each of 10⁴ tests.',
      },
      {
        level: 'optimal',
        name: 'Closed form with a modular inverse',
        idea: 'Answer = n(n + 1)(4n − 1) · inv(6) · 2022 mod p, where inv(6) = 6^(p − 2) mod p.',
        gain: 'O(1) per test once inv(6) is known.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        long inv6 = power(6, MOD - 2);
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            long r = n % MOD * ((n + 1) % MOD) % MOD;
            r = r * ((4 * n - 1) % MOD) % MOD;
            r = r * inv6 % MOD * 2022 % MOD;
            out.append(r).append('\n');
        }
        System.out.print(out);
    }

    static long power(long b, long e) {
        long r = 1;
        b %= MOD;
        while (e > 0) {
            if ((e & 1) == 1) r = r * b % MOD;
            b = b * b % MOD;
            e >>= 1;
        }
        return r;
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'Reduce each factor below p before multiplying, so no product passes about 10¹⁸.',
      },
    ],
    edgeCases: ['Never divide by 6 after taking the modulus with plain /: use the inverse.', 'Multiply by 2022 before printing, as asked.', 'n = 2: 7 · 2022 = 14154.'],
    related: ['cses-1638', '/t/dynamic-programming'],
  },
];
