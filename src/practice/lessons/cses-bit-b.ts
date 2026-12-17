import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }`;

const PYRAMID =
  'Write the pyramid’s rows from the bottom as levels 0, 1, 2, … Each number on level r is the XOR of r + 1 neighbouring bottom numbers, where bottom number j is used C(r, j) times. XOR cancels pairs, so only the parity of C(r, j) matters, and by Lucas’ theorem C(r, j) is odd exactly when j’s bits are a subset of r’s bits, that is (j & r) == j.';

export const BIT_B: Lesson[] = [
  {
    id: 'cses-2419',
    gist: 'Each number in a pyramid is the XOR of the two numbers below it. Given the bottom row, find the number at the very top.',
    example: '2 10 5 12 9 5 1 5 → 9',
    intuition:
      PYRAMID +
      ' The top is level n − 1, so it is the XOR of every a[j] with (j & (n − 1)) == j. One pass, no pyramid built.',
    pattern: { name: 'Binomial coefficients mod 2 (Lucas)', signals: ['Repeated pairwise combining, like Pascal’s triangle', 'XOR or mod 2: only parity matters', 'Top of a pyramid of size up to 2·10^5'] },
    dryRun: {
      input: 'n = 8, so n − 1 = 7 = 111 in binary',
      steps: [
        { note: 'Every j from 0 to 7 is a subset of 111.', state: 'take all 8 numbers' },
        { note: '2 ^ 10 ^ 5 ^ 12', state: '1' },
        { note: '^ 9 ^ 5 ^ 1 ^ 5', state: '1 ^ 9 ^ 1 = 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build the pyramid',
        idea: 'Replace the row by pairwise XORs until one number is left.',
        code: java`
for (int len = n; len > 1; len--)
    for (int j = 0; j + 1 < len; j++) a[j] ^= a[j + 1];
System.out.println(a[0]);`,
        tc: 'O(n²)',
        sc: 'O(1) extra',
        why: '2·10^10 XORs.',
      },
      {
        level: 'better',
        name: 'Skip levels by powers of two',
        idea: 'Going up 2^t levels XORs a[j] with a[j + 2^t]; climb n − 1 levels by its binary digits.',
        code: java`
int len = n;
for (int t = 0; (1 << t) <= n - 1; t++)
    if (((n - 1) >> t & 1) == 1) {
        for (int j = 0; j + (1 << t) < len; j++) a[j] ^= a[j + (1 << t)];
        len -= 1 << t;
    }`,
        tc: 'O(n log n)',
        sc: 'O(1) extra',
        why: 'Fast, but the Lucas rule is a single loop.',
        gain: 'Jumps many levels at once.',
      },
      {
        level: 'optimal',
        name: 'XOR the a[j] with (j & (n − 1)) == j',
        idea: 'Only bottom numbers with an odd binomial coefficient survive.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int top = 0;
        for (int j = 0; j < n; j++) {
            int a = nextInt();
            if ((j & (n - 1)) == j) top ^= a;
        }
        System.out.println(top);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'One check per number.',
        gain: 'Not even the array is stored.',
      },
    ],
    edgeCases: ['n = 1: the only number is the top', 'Index from 0 for the subset test', 'n a power of two: only the two ends survive'],
    related: ['cses-3194', 'cses-3195', 'cses-1654', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3194',
    gist: 'Given the bottom row of an XOR pyramid, print the leftmost number of every row, from the bottom up.',
    example: '2 10 5 12 9 5 1 5 → 2 8 7 1 11 4 15 9',
    intuition:
      PYRAMID +
      ' The leftmost number of level r is then the XOR of a[j] over all j that are subsets of r. Doing that for every r is a “sum over subsets” (with XOR as the sum), which SOS dynamic programming computes for all masks at once in O(B · 2^B) with B = 18.',
    pattern: { name: 'Sum over subsets (SOS DP) with XOR', signals: ['For every mask, combine values at all its submasks', 'Lucas: subset relation on indices', 'n up to 2^18'] },
    dryRun: {
      input: '2 10 5 12 9 5 1 5',
      steps: [
        { note: 'Level 0: a[0].', state: '2' },
        { note: 'Level 1: submasks of 1 are 0, 1.', state: '2 ^ 10 = 8' },
        { note: 'Level 2: submasks 0, 2. Level 3: 0, 1, 2, 3.', state: '2 ^ 5 = 7; 2 ^ 10 ^ 5 ^ 12 = 1' },
        { note: 'Continue to level 7.', state: '2 8 7 1 11 4 15 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build every row',
        idea: 'Shrink the row level by level and record its first number.',
        code: java`
for (int len = n; len >= 1; len--) {
    sb.append(a[0]).append(' ');
    for (int j = 0; j + 1 < len; j++) a[j] ^= a[j + 1];
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Quadratic.',
      },
      {
        level: 'better',
        name: 'Enumerate submasks per level',
        idea: 'For each r, walk its submasks with s = (s − 1) & r.',
        code: java`
for (int r = 0; r < n; r++) {
    int x = 0;
    for (int s = r; ; s = (s - 1) & r) { x ^= a[s]; if (s == 0) break; }
    sb.append(x).append(' ');
}`,
        tc: 'O(3^B)',
        sc: 'O(n)',
        why: 'About 3^18 ≈ 3.9·10^8 steps.',
        gain: 'Touches only the surviving entries.',
      },
      {
        level: 'optimal',
        name: 'SOS DP over 18 bits',
        idea: 'For each bit, fold the value of mask without that bit into mask.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int B = 1;
        while ((1 << B) < n) B++;
        int[] d = new int[1 << B];
        for (int j = 0; j < n; j++) d[j] = nextInt();
        for (int bit = 0; bit < B; bit++)
            for (int mask = 0; mask < 1 << B; mask++)
                if ((mask >> bit & 1) == 1) d[mask] ^= d[mask ^ (1 << bit)];
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < n; r++) sb.append(d[r]).append(r == n - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(B · 2^B)',
        sc: 'O(2^B)',
        why: '18 passes over 2^18 entries.',
        gain: 'All n answers from one transform.',
      },
    ],
    edgeCases: ['Pad to a power of two with zeros; zeros change no XOR', 'n = 1: a single number', 'The last value printed is the pyramid’s top'],
    related: ['cses-2419', 'cses-3195', 'cses-1654', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3195',
    gist: 'Given the bottom row of an XOR pyramid, print the whole k-th row counted from the top.',
    example: '2 10 5 12 9 5 1 5, k = 5 → 1 10 5 1 8',
    intuition:
      'The k-th row from the top is r = n − k levels above the bottom. Climbing exactly 2^t levels has a very simple effect: C(2^t, i) is odd only for i = 0 and i = 2^t, so each number becomes a[j] ^ a[j + 2^t]. Write r in binary and climb by each of its powers of two in turn. That is at most 18 passes over the array.',
    pattern: { name: 'Binary lifting on a linear process', signals: ['Apply the same step r times', 'One step of size 2^t has a simple closed form', 'Mod 2 binomials'] },
    dryRun: {
      input: 'n = 8, k = 5, so climb r = 3 = 1 + 2 levels',
      steps: [
        { note: 'Climb 1: a[j] ^ a[j + 1].', state: '8 15 9 5 12 4 4' },
        { note: 'Climb 2: b[j] ^ b[j + 2].', state: '1 10 5 1 8' },
        { note: 'Row length 8 − 3 = 5 = k.', state: '1 10 5 1 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build r levels',
        idea: 'Do the pairwise XOR step r times.',
        code: java`
int len = n;
for (int s = 0; s < n - k; s++, len--)
    for (int j = 0; j + 1 < len; j++) a[j] ^= a[j + 1];`,
        tc: 'O(n · r)',
        sc: 'O(1) extra',
        why: 'Quadratic when k is about n/2.',
      },
      {
        level: 'better',
        name: 'Lucas per output number',
        idea: 'Output j is the XOR of a[j + i] over submasks i of r.',
        code: java`
for (int j = 0; j < k; j++) {
    int x = 0;
    for (int s = r; ; s = (s - 1) & r) { x ^= a[j + s]; if (s == 0) break; }
}`,
        tc: 'O(k · 2^popcount(r))',
        sc: 'O(1)',
        why: 'r = 2^17 − 1 gives 2^17 submasks per number.',
        gain: 'Fast when r has few one bits.',
      },
      {
        level: 'optimal',
        name: 'Climb by powers of two',
        idea: 'For each set bit t of r, replace a[j] by a[j] ^ a[j + 2^t].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        int r = n - k, len = n;
        for (int t = 0; (1 << t) <= r; t++) {
            if ((r >> t & 1) == 0) continue;
            int step = 1 << t;
            for (int j = 0; j + step < len; j++) a[j] ^= a[j + step];
            len -= step;
        }
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < k; j++) sb.append(a[j]).append(j == k - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'At most 18 linear passes.',
        gain: 'Independent of how many one bits r has.',
      },
    ],
    edgeCases: ['k = n: the bottom row itself', 'k = 1: the top, same as Xor Pyramid Peak', 'Updating left to right in place is safe because a[j + step] is still the old value'],
    related: ['cses-2419', 'cses-3194', 'cses-1654', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1654',
    gist: 'For each number x in a list, count the y in the list with x | y = x (y is inside x), with x & y = x (y contains x), and with x & y ≠ 0.',
    example: '3 7 2 9 2 → for 3: 3 2 5',
    intuition:
      'The first count is “how many list values are submasks of x”, the second is “how many are supermasks of x”. Both are sums over subsets or supersets, which SOS DP computes for every mask in 20 passes. The third is the complement: y & x = 0 means y is a submask of ~x, so it is n minus the subset count of the complement of x.',
    pattern: { name: 'SOS DP for subset and superset counts', signals: ['Count elements that are submasks or supermasks', 'Values up to 2^20', 'AND equals 0 ↔ submask of the complement'] },
    dryRun: {
      input: '3 7 2 9 2, look at x = 3 = 0011',
      steps: [
        { note: 'Submasks of 0011 in the list: 3, 2, 2.', state: '3' },
        { note: 'Supermasks of 0011: 3, 7.', state: '2' },
        { note: 'Values with no common bit: none (9 = 1001 shares bit 0).', state: '5 − 0 = 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair',
        idea: 'Compare x with every y.',
        code: java`
for (int x : a) {
    int c1 = 0, c2 = 0, c3 = 0;
    for (int y : a) { if ((x | y) == x) c1++; if ((x & y) == x) c2++; if ((x & y) != 0) c3++; }
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '4·10^10 comparisons.',
      },
      {
        level: 'better',
        name: 'Enumerate submasks of each distinct x',
        idea: 'Count values, then for each x walk its submasks.',
        code: java`
for (int s = x; ; s = (s - 1) & x) { c1 += cnt[s]; if (s == 0) break; }`,
        tc: 'O(n · 2^20) worst case',
        sc: 'O(2^20)',
        why: 'A value with many one bits has a million submasks.',
        gain: 'Works on counts, not pairs.',
      },
      {
        level: 'optimal',
        name: 'Two SOS passes',
        idea: 'sub[m] sums counts over submasks, sup[m] over supermasks; the third answer is n − sub[~x].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int B = 20, FULL = (1 << B) - 1;
        int[] a = new int[n];
        int[] sub = new int[1 << B], sup = new int[1 << B];
        for (int i = 0; i < n; i++) { a[i] = nextInt(); sub[a[i]]++; sup[a[i]]++; }
        for (int bit = 0; bit < B; bit++)
            for (int m = 0; m <= FULL; m++) {
                if ((m >> bit & 1) == 1) sub[m] += sub[m ^ (1 << bit)];
                else sup[m] += sup[m | (1 << bit)];
            }
        StringBuilder sb = new StringBuilder();
        for (int x : a)
            sb.append(sub[x]).append(' ').append(sup[x]).append(' ').append(n - sub[FULL ^ x]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(B · 2^B + n)',
        sc: 'O(2^B)',
        why: '20 passes over a million masks.',
        gain: 'Every query is then an array lookup.',
      },
    ],
    edgeCases: ['x itself counts in all three (x & x = x ≠ 0)', 'Values below 2^20 since x ≤ 10^6', 'Duplicates are counted separately'],
    related: ['cses-3141', 'cses-3194', 'cses-1146', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3141',
    gist: 'For every k from 0 to n, count the non-empty subsets whose AND is exactly k, modulo 10^9 + 7.',
    example: '3 1 3 4 → 7 4 0 3 1',
    intuition:
      '“AND is exactly k” is hard, but “AND contains all bits of k” is easy: the subset must be made only of numbers that are supermasks of k. If f[k] numbers are supermasks of k, there are 2^f[k] − 1 such non-empty subsets. That count over-includes subsets whose AND is a strict supermask of k, so subtract those with inclusion–exclusion over supermasks, which is the inverse SOS transform.',
    pattern: { name: 'Count “at least”, then invert with SOS', signals: ['Exact AND, OR or gcd of a subset', 'Counting supersets is easy, exact is hard', 'Values small enough for 2^B arrays'] },
    dryRun: {
      input: '3 1 3 4',
      steps: [
        { note: 'Supermask counts: f[0] = 4, f[1] = 3, f[3] = 2, f[4] = 1.', state: 'at least: 15, 7, …, 3, 1' },
        { note: 'Exact 4 = 1; exact 3 = 3 (no strict supermask present).', state: '' },
        { note: 'Exact 1 = 7 − exact 3 = 4 (and others that are 0).', state: '' },
        { note: 'Exact 0 = 15 − everything else = 15 − 4 − 3 − 1 = 7.', state: '7 4 0 3 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subset',
        idea: 'Enumerate subsets and tally their AND.',
        code: java`
for (int mask = 1; mask < 1 << n; mask++) {
    int and = -1;
    for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) and &= a[i];
    if (and <= n) cnt[and]++;
}`,
        tc: 'O(2^n · n)',
        sc: 'O(n)',
        why: 'Only for tiny n.',
      },
      {
        level: 'better',
        name: 'DP over the current AND',
        idea: 'ways[v] = subsets so far with AND v; each number updates every v.',
        code: java`
for (int x : a) {
    long[] nw = ways.clone();
    nw[x]++;
    for (int v = 0; v < S; v++) nw[v & x] += ways[v];
    ways = nw;
}`,
        tc: 'O(n · 2^B)',
        sc: 'O(2^B)',
        why: '2·10^5 × 2^18 is far too many.',
        gain: 'Polynomial instead of exponential in n.',
      },
      {
        level: 'optimal',
        name: 'Superset counts, powers of two, inverse SOS',
        idea: 'g[k] = 2^f[k] − 1 counts subsets with AND ⊇ k; subtract supersets bit by bit to get exact counts.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        int n = nextInt();
        int B = 1;
        while ((1 << B) <= n) B++;
        int S = 1 << B;
        int[] f = new int[S];
        for (int i = 0; i < n; i++) f[nextInt()]++;
        for (int bit = 0; bit < B; bit++)
            for (int m = 0; m < S; m++) if ((m >> bit & 1) == 0) f[m] += f[m | (1 << bit)];
        long[] pow = new long[n + 1];
        pow[0] = 1;
        for (int i = 1; i <= n; i++) pow[i] = pow[i - 1] * 2 % MOD;
        long[] g = new long[S];
        for (int m = 0; m < S; m++) g[m] = (pow[f[m]] - 1 + MOD) % MOD;
        for (int bit = 0; bit < B; bit++)
            for (int m = 0; m < S; m++)
                if ((m >> bit & 1) == 0) g[m] = (g[m] - g[m | (1 << bit)] + MOD) % MOD;
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k <= n; k++) sb.append(g[k]).append(k == n ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(B · 2^B + n)',
        sc: 'O(2^B)',
        why: 'Two SOS passes over 2^18 masks.',
        gain: 'Exact counts for every k at once.',
      },
    ],
    edgeCases: ['Only non-empty subsets: subtract 1 from each power of two', 'Values can be 0', 'Keep every subtraction non-negative before taking mod'],
    related: ['cses-1654', 'cses-3194', 'cses-1623', '/t/dynamic-programming'],
  },
];
