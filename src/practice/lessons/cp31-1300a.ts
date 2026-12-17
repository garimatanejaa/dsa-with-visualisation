import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1300, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1300_A: Lesson[] = [
  {
    id: 'cf-1931D',
    viz: 'hash-complement',
    gist: 'Count pairs i < j where aᵢ + aⱼ is a multiple of x and aᵢ − aⱼ is a multiple of y.',
    example: 'x = 5, y = 2, a = 1 2 7 4 9 6 → 2.',
    intuition:
      'Both conditions only care about remainders. aᵢ + aⱼ ≡ 0 (mod x) means aᵢ mod x is the complement of aⱼ mod x. aᵢ − aⱼ ≡ 0 (mod y) means they have the same remainder mod y. So for each element j, the partner i must have key ((x − aⱼ mod x) mod x, aⱼ mod y). Walk left to right, look the partner key up in a map, then add j\'s own key.',
    pattern: { name: 'Count complements with a hash map', signals: ['Pair condition with sums or differences mod k', 'Count pairs i < j', 'Two-sum style lookup'] },
    dryRun: {
      input: 'x = 5, y = 2, a = 1 2 7 4 9 6',
      steps: [
        { note: '1 → key (1, 1). Needs (4, 1): none.', state: 'map {(1,1)}' },
        { note: '2, 7, 4 add keys (2,0) (2,1) (4,0); none find a partner.', state: '0 pairs' },
        { note: '9 → needs (1, 1): found once.', state: '1 pair' },
        { note: '6 → needs (4, 0): found once (from 4).', state: '2 pairs' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Test both conditions for every pair.',
        code: java`
long count = 0;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        if ((a[i] + a[j]) % x == 0 && (a[i] - a[j]) % y == 0) count++;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Map of remainder pairs',
        idea: 'For each element, add the count of its needed partner key, then record its own key.',
        gain: 'Each element costs one lookup.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken(); int n = (int) in.nval;
            in.nextToken(); long x = (long) in.nval;
            in.nextToken(); long y = (long) in.nval;
            HashMap<Long, Integer> seen = new HashMap<>();
            long count = 0;
            for (int i = 0; i < n; i++) {
                in.nextToken();
                long v = (long) in.nval;
                long rx = v % x, ry = v % y;
                long need = ((x - rx) % x) * 1_000_000_007L + ry;
                count += seen.getOrDefault(need, 0);
                seen.merge(rx * 1_000_000_007L + ry, 1, Integer::sum);
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) expected',
        sc: 'O(n)',
        why: 'Both remainders are below 10⁹, so packing them as rx · (10⁹ + 7) + ry gives a unique long key.',
      },
    ],
    edgeCases: ['rx = 0 pairs with rx = 0, hence the extra mod x.', 'x = y is allowed.', 'The count can exceed int, so use long.'],
    related: ['cf-1497B', 'cf-1520D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1927D',
    gist: 'For each query [l, r], print two positions inside it with different values, or −1 −1 if all values there are equal.',
    example: 'a = 1 1 2 1 1, query [1, 2] → −1 −1; query [1, 3] → 1 3.',
    intuition:
      'If the range has two different values, then position l differs from something in it, because otherwise every value would equal aₗ. So we only need the first position after l whose value differs from aₗ. Precompute it for every l from right to left: nxt[i] = i + 1 if aᵢ₊₁ ≠ aᵢ, else nxt[i + 1]. A query is then one comparison: nxt[l] ≤ r.',
    pattern: { name: 'Precompute the next different element', signals: ['Many range queries', 'Answer exists iff the range is not constant', 'Pointer jumps over equal runs'] },
    dryRun: {
      input: 'a = 30 20 20 10 10 20',
      steps: [
        { note: 'nxt from the right: 6 → 7, 5 → 6, 4 → 6, 3 → 4, 2 → 4, 1 → 2.', state: 'nxt = 2 4 4 6 6 7' },
        { note: 'Query [2, 3]: nxt[2] = 4 > 3.', state: '−1 −1' },
        { note: 'Query [3, 5]: nxt[3] = 4 ≤ 5.', state: '3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan each range',
        idea: 'For each query, walk from l until a value differs from aₗ.',
        code: java`
int j = l + 1;
while (j <= r && a[j] == a[l]) j++;
if (j <= r) print(l, j); else print(-1, -1);`,
        tc: 'O(n · q)',
        sc: 'O(1)',
        why: 'A long run of equal values makes every query walk it.',
      },
      {
        level: 'optimal',
        name: 'nxt array',
        idea: 'Build nxt once from right to left; answer each query in O(1).',
        gain: 'Run lengths are skipped in advance.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            int[] a = new int[n + 1];
            for (int i = 1; i <= n; i++) { in.nextToken(); a[i] = (int) in.nval; }
            int[] nxt = new int[n + 2];
            nxt[n] = n + 1;
            for (int i = n - 1; i >= 1; i--) nxt[i] = a[i + 1] != a[i] ? i + 1 : nxt[i + 1];
            in.nextToken();
            int q = (int) in.nval;
            while (q-- > 0) {
                in.nextToken(); int l = (int) in.nval;
                in.nextToken(); int r = (int) in.nval;
                if (nxt[l] <= r) out.append(l).append(' ').append(nxt[l]).append('\n');
                else out.append("-1 -1").append('\n');
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + q)',
        sc: 'O(n)',
        why: 'Collect output in one StringBuilder; up to 2·10⁵ lines.',
      },
    ],
    edgeCases: ['Any valid pair is accepted, so answers can differ from the sample.', 'A query covering only equal values: −1 −1.', 'nxt[n] points past the array.'],
    related: ['cses-1646', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1915E',
    gist: 'Is there a block of consecutive glasses where the odd-position total equals the even-position total?',
    example: 'a = 1 3 2 → YES: the whole row gives 1 + 2 = 3.',
    intuition:
      'Give odd positions a + sign and even positions a − sign. A block balances exactly when its signed sum is 0, and a block\'s signed sum is the difference of two prefix sums. So the answer is YES when two prefix sums (counting the empty prefix 0) are equal.',
    pattern: { name: 'Zero-sum subarray via repeated prefix sums', signals: ['Two interleaved totals must match', 'Any subarray', 'Flip signs to make one sum'] },
    viz: 'prefix-sum',
    dryRun: {
      input: 'a = 1 3 2',
      steps: [
        { note: 'Signed: +1 −3 +2.', state: 'prefix 0, 1, −2, 0' },
        { note: '0 repeats (empty prefix and the whole array).', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every block',
        idea: 'Compute the signed sum for every l and r.',
        code: java`
for (int l = 0; l < n; l++) {
    long s = 0;
    for (int r = l; r < n; r++) {
        s += (r % 2 == 0) ? a[r] : -a[r];
        if (s == 0) return true;
    }
}
return false;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sort the prefix sums and look for a repeat',
        idea: 'Compute all n + 1 signed prefix sums, sort them, and check neighbours for equality.',
        gain: 'One sort replaces checking all pairs of prefixes.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        Random rnd = new Random(12345);
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            long[] p = new long[n + 1];
            for (int i = 1; i <= n; i++) {
                in.nextToken();
                long v = (long) in.nval;
                p[i] = p[i - 1] + (i % 2 == 1 ? v : -v);
            }
            for (int i = n; i > 0; i--) { int j = rnd.nextInt(i + 1); long tmp = p[i]; p[i] = p[j]; p[j] = tmp; }
            Arrays.sort(p);
            boolean found = false;
            for (int i = 1; i <= n && !found; i++) if (p[i] == p[i - 1]) found = true;
            out.append(found ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Shuffling first protects Arrays.sort on primitives from crafted worst-case inputs; a HashSet<Long> can be attacked the same way.',
      },
    ],
    edgeCases: ['Include the empty prefix 0.', 'Sums reach about 2·10¹⁴, so use long.', 'n = 1: only one glass, so NO.'],
    related: ['cses-1661', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1881D',
    gist: 'Move any divisor from one element to another (divide one, multiply the other). Can all elements become equal?',
    example: 'a = 100 2 50 10 1 → YES.',
    intuition:
      'An operation moves prime factors from one element to another; the product of the whole array never changes, and any prime factor can be moved anywhere. So the question is whether the multiset of all prime factors can be split evenly into n identical parts. That works exactly when every prime\'s total exponent is divisible by n.',
    pattern: { name: 'Find the invariant: prime factor totals', signals: ['Divide one element, multiply another', 'Product stays the same', 'Make all elements equal'] },
    dryRun: {
      input: 'a = 100 2 50 10 1, n = 5',
      steps: [
        { note: '100 = 2²·5², 2 = 2, 50 = 2·5², 10 = 2·5.', state: 'count of 2: 5, count of 5: 5' },
        { note: 'Both divisible by 5.', state: 'YES, each becomes 10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try target values',
        idea: 'Let P be the product; check whether P is a perfect n-th power by trying every candidate root.',
        code: java`
// BigInteger P = product of all a[i]
// find integer r with r^n == P (binary search on r with BigInteger)`,
        tc: 'O(n² log)',
        sc: 'O(n)',
        why: 'The product has up to 6·10⁴ digits, which makes big-number arithmetic slow.',
      },
      {
        level: 'optimal',
        name: 'Sieve and count prime exponents',
        idea: 'Precompute the smallest prime factor up to 10⁶, factor every element, and check each prime\'s total mod n.',
        gain: 'Factorising with the sieve is O(log aᵢ) per number.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final int MAX = 1_000_000;
        int[] spf = new int[MAX + 1];
        for (int i = 2; i <= MAX; i++)
            if (spf[i] == 0)
                for (int j = i; j <= MAX; j += i) if (spf[j] == 0) spf[j] = i;
        int[] cnt = new int[MAX + 1];
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            ArrayList<Integer> touched = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                in.nextToken();
                int v = (int) in.nval;
                while (v > 1) {
                    int p = spf[v];
                    if (cnt[p] == 0) touched.add(p);
                    cnt[p]++;
                    v /= p;
                }
            }
            boolean ok = true;
            for (int p : touched) { if (cnt[p] % n != 0) ok = false; cnt[p] = 0; }
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(MAX log log MAX + Σ log aᵢ)',
        sc: 'O(MAX)',
        why: 'Reset only the primes this test touched, so many small tests stay fast.',
      },
    ],
    edgeCases: ['All ones: nothing to split, YES.', 'n = 1: always YES.', 'A prime like 3 appearing once with n = 2: NO.'],
    related: ['cf-1514B', '/t/arrays-hashing'],
  },
];
