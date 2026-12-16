import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1000, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1000_D: Lesson[] = [
  {
    id: 'cf-1474B',
    gist: 'Smallest number with at least 4 divisors where every two divisors differ by at least d.',
    example: 'd = 2 → 15 (divisors 1 3 5 15).',
    intuition:
      'The smallest numbers with 4 divisors look like p · q for two primes (or p³, but p³ has p and p² too close together relative to size). Divisors are 1, p, q, pq. Gaps: p − 1 ≥ d, q − p ≥ d, and pq − q is then large enough. So take the smallest prime p ≥ 1 + d, then the smallest prime q ≥ p + d. Using primes matters: a composite would add more divisors in between.',
    pattern: { name: 'Build from the smallest primes', signals: ['Count or space out divisors', 'Smallest number with a property', 'Small d, so searching primes is cheap'] },
    dryRun: {
      input: 'd = 2',
      steps: [
        { note: 'Smallest prime ≥ 3.', state: 'p = 3' },
        { note: 'Smallest prime ≥ 5.', state: 'q = 5' },
        { note: 'Answer.', state: '15' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every number',
        idea: 'For a = 1, 2, …, list its divisors and test the two conditions.',
        code: java`
long smallest(int d) {
    for (long a = 1; ; a++) {
        List<Long> div = new ArrayList<>();
        for (long x = 1; x <= a; x++) if (a % x == 0) div.add(x);
        boolean ok = div.size() >= 4;
        for (int i = 0; ok && i + 1 < div.size(); i++) if (div.get(i + 1) - div.get(i) < d) ok = false;
        if (ok) return a;
    }
}`,
        tc: 'O(answer²)',
        sc: 'O(divisors)',
        why: 'For d = 10⁴ the answer is about 2 · 10⁸.',
      },
      {
        level: 'optimal',
        name: 'Two primes spaced by d',
        idea: 'p = next prime ≥ 1 + d, q = next prime ≥ p + d, answer p · q.',
        gain: 'Only a few trial-division prime checks.',
        code: java`
import java.io.*;

public class Main {
    static boolean isPrime(long n) {
        if (n < 2) return false;
        for (long i = 2; i * i <= n; i++) if (n % i == 0) return false;
        return true;
    }

    static long nextPrime(long n) {
        while (!isPrime(n)) n++;
        return n;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long d = Long.parseLong(br.readLine().trim());
            long p = nextPrime(1 + d), q = nextPrime(p + d);
            out.append(p * q).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(gap · √d) per test',
        sc: 'O(1)',
        why: 'Prime gaps near 10⁴ are small, so only a few numbers are tested.',
      },
    ],
    edgeCases: ['d = 1: p = 2, q = 3, answer 6.', 'The product fits in long but not always in int.'],
    related: ['cf-1475A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1447B',
    gist: 'Flip the signs of two neighbouring cells as often as you like. What is the largest possible sum of the grid?',
    example: '[[-1, 1], [1, 1]] → 2.',
    intuition:
      'By chaining flips along a path you can move a minus sign anywhere, and two minus signs that meet cancel. So the only thing you cannot change is whether the number of negatives is odd or even. If it is even, every value can be made non-negative: the sum of absolute values. If it is odd, one value must stay negative, so pick the one with the smallest absolute value.',
    pattern: { name: 'Find what the operation cannot change (parity)', signals: ['Flip pairs of signs', 'Maximise a sum', 'Grid where any cell connects to any other'] },
    dryRun: {
      input: '3 × 4 grid, 11 negatives, one 0',
      steps: [
        { note: 'Sum of absolute values.', state: '30' },
        { note: 'Negatives odd, but a 0 exists.', state: 'smallest |a| = 0' },
        { note: 'Answer.', state: '30 − 0 = 30' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of flips',
        idea: 'Each neighbouring pair is flipped 0 or 1 times (twice is the same as none). Try every subset of pairs.',
        code: java`
long best(int[][] g) {
    int n = g.length, m = g[0].length;
    List<int[]> pairs = new ArrayList<>();
    for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) {
        if (i + 1 < n) pairs.add(new int[]{i, j, i + 1, j});
        if (j + 1 < m) pairs.add(new int[]{i, j, i, j + 1});
    }
    long best = Long.MIN_VALUE;
    for (long mask = 0; mask < 1L << pairs.size(); mask++) {
        int[][] s = new int[n][m];
        for (int[] row : s) Arrays.fill(row, 1);
        for (int e = 0; e < pairs.size(); e++) if ((mask >> e & 1) == 1) {
            int[] p = pairs.get(e); s[p[0]][p[1]] *= -1; s[p[2]][p[3]] *= -1;
        }
        long sum = 0;
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) sum += (long) s[i][j] * g[i][j];
        best = Math.max(best, sum);
    }
    return best;
}`,
        tc: 'O(2^edges · nm)',
        sc: 'O(nm)',
        why: 'A 10 × 10 grid has 180 pairs.',
      },
      {
        level: 'optimal',
        name: 'Sum of absolute values, minus twice the smallest if negatives are odd',
        idea: 'Count negatives, add |aᵢⱼ|, track the smallest |aᵢⱼ|. If the count is odd, subtract 2 · smallest.',
        gain: 'The parity argument replaces the whole search.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int m = (int) st.nval;
            int neg = 0, sum = 0, minAbs = Integer.MAX_VALUE;
            for (int i = 0; i < n * m; i++) {
                st.nextToken(); int v = (int) st.nval;
                if (v < 0) neg++;
                sum += Math.abs(v);
                minAbs = Math.min(minAbs, Math.abs(v));
            }
            out.append(neg % 2 == 0 ? sum : sum - 2 * minAbs).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(nm)',
        sc: 'O(1)',
        why: 'One pass.',
      },
    ],
    edgeCases: ['A zero anywhere absorbs the last minus sign, so the answer is the full sum of absolute values.', 'All positive: no flips needed.'],
    related: ['cf-1373B', '/t/greedy'],
  },
  {
    id: 'cf-1438B',
    gist: 'aᵢ = 2^bᵢ. Are there two non-overlapping subarrays with the same sum?',
    example: 'b = 4 3 0 1 2 0 → YES.',
    intuition:
      'If some value of b repeats, the two single elements with that value are two equal subarrays: YES. If all bᵢ are different, every subarray sum is a sum of distinct powers of two, which is a unique binary number. Two non-overlapping subarrays use different sets of powers, so their sums differ: NO. The whole problem reduces to "is there a duplicate?".',
    pattern: { name: 'Binary representation is unique', signals: ['Powers of two', 'Compare sums of disjoint groups', 'Huge exponents you cannot compute'] },
    dryRun: {
      input: 'b = 4 3 0 1 2 0',
      steps: [
        { note: 'Scan into a set.', state: '4, 3, 0, 1, 2' },
        { note: '0 is already in the set.', state: 'duplicate' },
        { note: 'Answer.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare all pairs of subarrays',
        idea: 'For every l1 ≤ r1 < l2 ≤ r2, compare sums with BigInteger.',
        code: java`
boolean equalSums(int[] b) {
    int n = b.length;
    BigInteger[] pre = new BigInteger[n + 1]; pre[0] = BigInteger.ZERO;
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i].add(BigInteger.ONE.shiftLeft(b[i]));
    for (int l1 = 0; l1 < n; l1++) for (int r1 = l1; r1 < n; r1++)
        for (int l2 = r1 + 1; l2 < n; l2++) for (int r2 = l2; r2 < n; r2++)
            if (pre[r1 + 1].subtract(pre[l1]).equals(pre[r2 + 1].subtract(pre[l2]))) return true;
    return false;
}`,
        tc: 'O(n⁴) big-number comparisons',
        sc: 'O(n · max b) bits',
        why: 'bᵢ reaches 10⁹, so 2^bᵢ cannot even be stored.',
      },
      {
        level: 'optimal',
        name: 'Look for a repeated value',
        idea: 'YES if any bᵢ appears twice, otherwise NO.',
        gain: 'No sums at all.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            Set<Long> seen = new HashSet<>();
            boolean dup = false;
            for (int i = 0; i < n; i++) { st.nextToken(); if (!seen.add((long) st.nval)) dup = true; }
            out.append(dup ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One hash set.',
      },
    ],
    edgeCases: ['n = 2 with equal values: YES.', 'Values up to 10⁹ still fit in a double exactly, so StreamTokenizer is safe here.'],
    related: ['cses-1621', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1418A',
    gist: 'Start with one stick. Trade 1 stick for x sticks, or y sticks for 1 coal. A torch needs a stick and a coal. Fewest trades for k torches?',
    example: 'x = 2, y = 1, k = 5 → 14.',
    intuition:
      'You need k coal trades no matter what. Those use k · y sticks, and the torches use k more, so you need k · y + k sticks in total. You start with 1, and each stick trade gives a net gain of x − 1. So stick trades = ceil((k · y + k − 1) / (x − 1)). Add the k coal trades.',
    pattern: { name: 'Count what you need, divide by net gain', signals: ['Trades with a net gain per trade', 'A target amount', 'Answer up to 10¹⁸'] },
    dryRun: {
      input: 'x = 42, y = 13, k = 24',
      steps: [
        { note: 'Sticks needed.', state: '24 · 13 + 24 = 336' },
        { note: 'Net gain per trade.', state: '41' },
        { note: 'ceil(335 / 41).', state: '9' },
        { note: 'Plus 24 coal trades.', state: '33' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate stick trades',
        idea: 'Keep trading 1 stick for x until you have k · y + k sticks, counting trades.',
        code: java`
long trades(long x, long y, long k) {
    long sticks = 1, count = 0, need = k * y + k;
    while (sticks < need) { sticks += x - 1; count++; }
    return count + k;
}`,
        tc: 'O(answer)',
        sc: 'O(1)',
        why: 'The answer can be 10¹⁸.',
      },
      {
        level: 'optimal',
        name: 'Ceiling division',
        idea: 'Answer = ceil((k·y + k − 1) / (x − 1)) + k.',
        gain: 'One division.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            long x = Long.parseLong(tk.nextToken());
            long y = Long.parseLong(tk.nextToken());
            long k = Long.parseLong(tk.nextToken());
            long need = k * y + k - 1;
            out.append((need + x - 2) / (x - 1) + k).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1)',
        sc: 'O(1)',
        why: 'k · y ≤ 10¹⁸ fits in a long.',
      },
    ],
    edgeCases: ['Ceiling of p / q with integers: (p + q − 1) / q, here q = x − 1.', 'Large values: k · y + k can reach about 10¹⁸, still inside long.'],
    related: ['cf-1471A', '/t/greedy'],
  },
];
