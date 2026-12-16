import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1200, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1200_A: Lesson[] = [
  {
    id: 'cf-1914D',
    gist: 'Three arrays a, b, c over n days. Pick three different days x, y, z to maximise aₓ + b_y + c_z.',
    example: 'a = 1 10 1, b = 10 1 1, c = 1 1 10 → 30.',
    intuition:
      'Only three choices compete with each other for days. If the best day for a is taken by b, a falls back to its second best; if both b and c take a\'s top two, a falls back to its third best. It never needs to go further down. So keep the top 3 days of each array and try all 27 combinations with distinct days.',
    pattern: { name: 'Keep the top k candidates when k picks must be distinct', signals: ['Choose one index per array', 'Indices must differ', 'Few arrays, large n'] },
    dryRun: {
      input: 'a = 30 20 10 1, b = 30 5 15 20, c = 30 25 10 10',
      steps: [
        { note: 'Top-3 days: a → 1,2,3; b → 1,4,3; c → 1,2,3.', state: '27 combinations' },
        { note: 'Try a day 2, b day 4, c day 1.', state: '20 + 20 + 30 = 70' },
        { note: 'Try a day 1, b day 4, c day 2.', state: '30 + 20 + 25 = 75' },
        { note: 'Best of all distinct triples.', state: '75' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every triple of days',
        idea: 'Try all ordered triples of distinct days.',
        code: java`
long best(int[] a, int[] b, int[] c) {
    int n = a.length;
    long ans = 0;
    for (int x = 0; x < n; x++)
        for (int y = 0; y < n; y++)
            for (int z = 0; z < n; z++)
                if (x != y && y != z && x != z) ans = Math.max(ans, (long) a[x] + b[y] + c[z]);
    return ans;
}`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: '10¹⁵ triples for n = 10⁵.',
      },
      {
        level: 'better',
        name: 'Sort indices per array',
        idea: 'Sort each array\'s indices by value and take the first three, then try 27 triples.',
        gain: 'Reduces to 27 checks, with sorting as the cost.',
        code: java`
// Integer[] ia = indices of a sorted by a descending; same for b, c
// try ia[0..2] × ib[0..2] × ic[0..2] with distinct days`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting is more than we need for just three values.',
      },
      {
        level: 'optimal',
        name: 'Top 3 in one pass',
        idea: 'Track the three largest values of each array while reading, then check the 27 combinations.',
        gain: 'Linear time with three slots per array.',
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
            int[][] top = new int[3][];
            int[][] v = new int[3][n];
            for (int k = 0; k < 3; k++) {
                for (int i = 0; i < n; i++) { in.nextToken(); v[k][i] = (int) in.nval; }
                top[k] = top3(v[k]);
            }
            long best = 0;
            for (int x : top[0])
                for (int y : top[1])
                    for (int z : top[2])
                        if (x != y && y != z && x != z)
                            best = Math.max(best, (long) v[0][x] + v[1][y] + v[2][z]);
            out.append(best).append('\n');
        }
        System.out.print(out);
    }

    static int[] top3(int[] a) {
        int[] idx = {-1, -1, -1};
        for (int i = 0; i < a.length; i++) {
            if (idx[0] < 0 || a[i] > a[idx[0]]) { idx[2] = idx[1]; idx[1] = idx[0]; idx[0] = i; }
            else if (idx[1] < 0 || a[i] > a[idx[1]]) { idx[2] = idx[1]; idx[1] = i; }
            else if (idx[2] < 0 || a[i] > a[idx[2]]) idx[2] = i;
        }
        return idx;
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'n ≥ 3, so all three slots get filled.',
      },
    ],
    edgeCases: ['n = 3: every permutation of days is tried.', 'Ties: any of the tied days is fine.', 'Sums reach 3·10⁸, inside int, but long is safe.'],
    related: ['cf-1859B', '/t/greedy'],
  },
  {
    id: 'cf-1909B',
    gist: 'Distinct numbers a. Pick k so that a mod k has exactly two distinct values.',
    example: 'a = 8 15 22 30 → k = 2 gives 0 1 0 0.',
    intuition:
      'Try k = 2, 4, 8, …. Because the numbers are distinct, they cannot agree on every binary bit, so at some power the remainders stop all being equal. Look at the first such power 2ʲ: one step earlier, every number had the same remainder r modulo 2ʲ⁻¹. Modulo 2ʲ each number is then r or r + 2ʲ⁻¹, depending on one bit. That is exactly two values.',
    pattern: { name: 'Powers of two split numbers by one bit', signals: ['Need exactly two remainders', 'Distinct numbers', 'Any valid k'] },
    dryRun: {
      input: 'a = 1000 2000 7000 11000 16000',
      steps: [
        { note: 'k = 2, 4, 8: all remainders 0.', state: 'keep going' },
        { note: 'k = 16: 8, 0, 8, 8, 0.', state: 'two values → answer 16' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every k',
        idea: 'Test k = 2, 3, 4, … until the remainders take exactly two values.',
        code: java`
long find(long[] a) {
    for (long k = 2; ; k++) {
        Set<Long> r = new HashSet<>();
        for (long v : a) r.add(v % k);
        if (r.size() == 2) return k;
    }
}`,
        tc: 'Unbounded in theory',
        sc: 'O(n)',
        why: 'It usually stops early, but nothing guarantees a small k.',
      },
      {
        level: 'optimal',
        name: 'Double k until remainders split',
        idea: 'Start at k = 2 and double while all values have the same remainder. The first k that splits them gives exactly two values.',
        gain: 'At most about 57 tries, since values are below 2⁵⁷.',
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
            for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
            long k = 2;
            while (allSame(a, k)) k *= 2;
            out.append(k).append('\n');
        }
        System.out.print(out);
    }

    static boolean allSame(long[] a, long k) {
        for (long v : a) if (v % k != a[0] % k) return false;
        return true;
    }
}`,
        tc: 'O(n log max a)',
        sc: 'O(n)',
        why: 'Values up to 10¹⁷ need Long.parseLong.',
      },
    ],
    edgeCases: ['One odd and one even value: k = 2 at once.', 'Distinctness guarantees the loop ends.', 'k stays below 2⁵⁸, well inside the 10¹⁸ limit.'],
    related: ['cf-1618C', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1872D',
    gist: 'Score of a permutation of 1…n: sum at positions divisible by x minus sum at positions divisible by y. Maximise it, with n up to 10⁹.',
    example: 'n = 7, x = 2, y = 3 → 12.',
    intuition:
      'Positions divisible by both x and y add and subtract the same value, so they cancel. That leaves n/x − n/lcm "plus" positions and n/y − n/lcm "minus" positions, and they never overlap. Put the largest numbers on the plus positions and the smallest on the minus positions. Both are sums of consecutive integers, which have closed forms.',
    pattern: { name: 'Inclusion–exclusion on counts, then greedy with arithmetic series', signals: ['Positions divisible by x or y', 'Assign values to maximise a signed sum', 'n up to 10⁹'] },
    dryRun: {
      input: 'n = 7, x = 2, y = 3',
      steps: [
        { note: 'Multiples of 2: 3; of 3: 2; of 6: 1.', state: 'plus 2, minus 1' },
        { note: 'Plus gets the two largest: 7 + 6.', state: '13' },
        { note: 'Minus gets the smallest: 1.', state: '13 − 1 = 12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every permutation',
        idea: 'Score each permutation and keep the best.',
        code: java`
// for each permutation p of 1..n:
//   score = Σ p[i] over i % x == 0  −  Σ p[i] over i % y == 0`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only for n ≤ 8 or so.',
      },
      {
        level: 'better',
        name: 'Count positions, fill greedily with a loop',
        idea: 'Compute the plus and minus counts, then add n, n − 1, … and subtract 1, 2, … one by one.',
        gain: 'No permutations: the greedy assignment is forced.',
        code: java`
// for (long v = n; v > n - plus; v--) score += v;
// for (long v = 1; v <= minus; v++) score -= v;`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Still 10⁹ steps per test.',
      },
      {
        level: 'optimal',
        name: 'Arithmetic-series formulas',
        idea: 'plus = n/x − n/l, minus = n/y − n/l with l = lcm(x, y). Score = plus·(2n − plus + 1)/2 − minus·(minus + 1)/2.',
        gain: 'O(1) per test.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long n = Long.parseLong(st.nextToken());
            long x = Long.parseLong(st.nextToken());
            long y = Long.parseLong(st.nextToken());
            long l = x / gcd(x, y) * y;
            long both = n / l;
            long plus = n / x - both, minus = n / y - both;
            long score = plus * (2 * n - plus + 1) / 2 - minus * (minus + 1) / 2;
            out.append(score).append('\n');
        }
        System.out.print(out);
    }

    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
}`,
        tc: 'O(log n) per test',
        sc: 'O(1)',
        why: 'Divide before multiplying in the lcm; the series products stay under about 2·10¹⁸.',
      },
    ],
    edgeCases: ['x = y: everything cancels, answer 0.', 'x divides y or the reverse: one side may be empty.', 'The answer can be negative.'],
    related: ['cf-1731B', '/t/greedy'],
  },
  {
    id: 'cf-1857C',
    gist: 'b lists min(aᵢ, aⱼ) for every pair, shuffled. Rebuild any array a that fits.',
    example: 'n = 4, b = 7 5 3 5 3 3 → 3 5 7 7.',
    intuition:
      'Sort a. Its smallest element is the minimum of every pair it is in, so it appears n − 1 times in b. The second smallest appears n − 2 more times, and so on. So sort b, take its first value as a₁, skip n − 1 entries, take the next as a₂, skip n − 2, and so on. The largest element of a never appears as a minimum, so any value at least the previous one works; the largest value in b is a safe choice.',
    pattern: { name: 'Sort and read off counts', signals: ['Shuffled list of pairwise mins or maxes', 'Rebuild the original', 'Any valid answer'] },
    dryRun: {
      input: 'b sorted = 3 3 3 5 5 7, n = 4',
      steps: [
        { note: 'Take b[0] = 3, skip 3.', state: 'a = 3' },
        { note: 'Take b[3] = 5, skip 2.', state: 'a = 3 5' },
        { note: 'Take b[5] = 7, skip 1.', state: 'a = 3 5 7' },
        { note: 'Last element: the largest b.', state: 'a = 3 5 7 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Guess arrays and compare',
        idea: 'Try candidate arrays from the values in b and check whether their pairwise minimums match.',
        code: java`
// for each multiset of n values drawn from b's values (plus one extra large value):
//   if sorted(pairwise mins) == sorted(b) return it`,
        tc: 'Exponential',
        sc: 'O(n²)',
        why: 'Far too many candidates.',
      },
      {
        level: 'optimal',
        name: 'Sorted b, skip n − 1, n − 2, …',
        idea: 'Sort b. For i from 0 to n − 2, take b[idx] and advance idx by n − 1 − i. Finish with the largest b.',
        gain: 'Counting how often each element is the minimum gives the answer directly.',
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
            in.nextToken();
            int n = (int) in.nval;
            int m = n * (n - 1) / 2;
            int[] b = new int[m];
            for (int i = 0; i < m; i++) { in.nextToken(); b[i] = (int) in.nval; }
            Arrays.sort(b);
            int idx = 0;
            for (int i = 0; i < n - 1; i++) {
                out.append(b[idx]).append(' ');
                idx += n - 1 - i;
            }
            out.append(b[m - 1]).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n² log n)',
        sc: 'O(n²)',
        why: 'b itself has about n²/2 values, so sorting it dominates.',
      },
    ],
    edgeCases: ['n = 2: b has one value, so a is that value twice.', 'Negative values: StreamTokenizer reads them fine (they are small).', 'All equal: every a is that value.'],
    related: ['cf-1821B', '/t/sorting'],
  },
];
