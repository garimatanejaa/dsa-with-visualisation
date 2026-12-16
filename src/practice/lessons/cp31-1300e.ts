import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1300, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1300_E: Lesson[] = [
  {
    id: 'cf-1372B',
    gist: 'Split n into a + b (both positive) so that lcm(a, b) is as small as possible.',
    example: 'n = 9 → 3 6.',
    intuition:
      'If a divides n, then a also divides b = n − a, so lcm(a, b) = b. To make b small we want a as large as possible, and the largest proper divisor of n is n / p where p is the smallest prime factor. If neither part divides the other, their lcm is a common multiple bigger than both, so it is at least 2 · max(a, b) ≥ n, which is never better. When n is prime, the only choice that stays small is 1 and n − 1.',
    pattern: { name: 'Largest proper divisor via the smallest prime factor', signals: ['a + b = n with a gcd or lcm condition', 'n up to 10⁹', 'Trial division to √n'] },
    dryRun: {
      input: 'n = 9',
      steps: [
        { note: 'Smallest prime factor of 9 is 3.', state: 'a = 9 / 3 = 3' },
        { note: 'b = 9 − 3.', state: '6, lcm = 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every a',
        idea: 'For a = 1 … n − 1 compute lcm(a, n − a) and keep the smallest.',
        code: java`
long best = Long.MAX_VALUE, bestA = 1;
for (long a = 1; a < n; a++) {
    long b = n - a, l = a / gcd(a, b) * b;
    if (l < best) { best = l; bestA = a; }
}`,
        tc: 'O(n log n)',
        sc: 'O(1)',
        why: 'n up to 10⁹.',
      },
      {
        level: 'optimal',
        name: 'Smallest prime factor',
        idea: 'Find the smallest p ≥ 2 dividing n (up to √n); print n / p and n − n / p, or 1 and n − 1 if none.',
        gain: '√n steps instead of n.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int t = sc.nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = sc.nextLong();
            long a = 1;
            for (long p = 2; p * p <= n; p++)
                if (n % p == 0) { a = n / p; break; }
            out.append(a).append(' ').append(n - a).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(√n)',
        sc: 'O(1)',
        why: 'At most about 31,623 divisions per test.',
      },
    ],
    edgeCases: ['Even n: n/2 and n/2.', 'Prime n: 1 and n − 1.', 'n = 2: 1 1.'],
    related: ['cf-1294C', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1366B',
    gist: 'A 1 starts at position x. Each operation may swap any two positions inside its segment. Count the positions the 1 can end at.',
    example: 'n = 6, x = 4, segments [1, 6], [2, 3], [5, 5] → 6.',
    intuition:
      'The positions the 1 can reach always form one interval [L, R]. A segment that touches this interval lets the 1 jump anywhere in the segment, so the interval grows to cover both. A segment that misses it changes nothing. Keep L and R and update them as segments arrive.',
    pattern: { name: 'Grow a reachable interval', signals: ['Operations act on ranges', 'Track where one item can be', 'n up to 10⁹ but few operations'] },
    dryRun: {
      input: 'x = 1, segments [2, 4], [1, 2]',
      steps: [
        { note: 'Start.', state: '[1, 1]' },
        { note: '[2, 4] does not touch [1, 1].', state: '[1, 1]' },
        { note: '[1, 2] touches it.', state: '[1, 2] → 2 positions' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Set of reachable positions',
        idea: 'Keep a set; for each segment, if any reachable position lies inside, add the whole segment.',
        code: java`
Set<Integer> can = new HashSet<>(List.of(x));
for (int[] s : segs) {
    boolean hit = false;
    for (int p : can) if (s[0] <= p && p <= s[1]) hit = true;
    if (hit) for (int p = s[0]; p <= s[1]; p++) can.add(p);
}`,
        tc: 'O(m · n)',
        sc: 'O(n)',
        why: 'n up to 10⁹.',
      },
      {
        level: 'optimal',
        name: 'Two numbers L and R',
        idea: 'If l ≤ R and r ≥ L, set L = min(L, l), R = max(R, r). Answer R − L + 1.',
        gain: 'O(1) per operation.',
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
            st.nextToken();
            long x = Long.parseLong(st.nextToken());
            int m = Integer.parseInt(st.nextToken());
            long lo = x, hi = x;
            for (int i = 0; i < m; i++) {
                st = new StringTokenizer(br.readLine());
                long l = Long.parseLong(st.nextToken()), r = Long.parseLong(st.nextToken());
                if (l <= hi && r >= lo) { lo = Math.min(lo, l); hi = Math.max(hi, r); }
            }
            out.append(hi - lo + 1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(m)',
        sc: 'O(1)',
        why: 'The order of segments matters, so process them as given.',
      },
    ],
    edgeCases: ['A segment that only touches one end still merges.', 'No segment touches x: answer 1.', 'Order matters: a later segment cannot help an earlier one.'],
    related: ['/t/greedy'],
  },
  {
    id: 'cf-1364B',
    gist: 'Pick a subsequence of a permutation with the largest sum of |neighbour differences|, and among those the shortest.',
    example: 'p = 1 3 4 2 → 1 4 2.',
    intuition:
      'Along a run that only goes up (or only down), the middle values add nothing: |a − b| + |b − c| = |a − c| when b is between them. So we can drop every element that is not a turning point. Keeping the first, the last and every local peak or valley gives the full total with no wasted elements.',
    pattern: { name: 'Keep only the turning points', signals: ['Sum of absolute differences', 'Choose a subsequence', 'Shortest among the best'] },
    dryRun: {
      input: 'p = 1 3 4 2',
      steps: [
        { note: '3: between 1 and 4, still going up.', state: 'drop' },
        { note: '4: up then down, a peak.', state: 'keep' },
        { note: 'Keep the ends.', state: '1 4 2, total 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All subsequences',
        idea: 'Evaluate every subsequence of length ≥ 2; keep the best total, then the shortest.',
        code: java`
// for each subset of size >= 2 (order kept): v = sum of |s[i] - s[i+1]|
// keep the largest v, then the smallest size`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'optimal',
        name: 'Endpoints plus local extremes',
        idea: 'Keep p₁ and pₙ, and each pᵢ where the direction changes: (pᵢ₋₁ < pᵢ) ≠ (pᵢ < pᵢ₊₁).',
        gain: 'One pass.',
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
            int[] p = new int[n];
            for (int i = 0; i < n; i++) { in.nextToken(); p[i] = (int) in.nval; }
            StringBuilder line = new StringBuilder().append(p[0]);
            int k = 1;
            for (int i = 1; i < n - 1; i++)
                if ((p[i - 1] < p[i]) != (p[i] < p[i + 1])) { line.append(' ').append(p[i]); k++; }
            line.append(' ').append(p[n - 1]);
            k++;
            out.append(k).append('\n').append(line).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Values are distinct, so the direction test never sees a tie.',
      },
    ],
    edgeCases: ['n = 2: both elements.', 'Fully sorted: just the two ends.', 'Any shortest best answer is accepted.'],
    related: ['cf-1582C', '/t/greedy'],
  },
  {
    id: 'cf-1294C',
    gist: 'Write n as a · b · c with three different integers, each at least 2, or say it is impossible.',
    example: 'n = 64 → 2 4 8; n = 32 → NO.',
    intuition:
      'Take a as the smallest divisor of n (≥ 2). Then look for b as the smallest divisor of n / a that is bigger than a. Whatever remains is c, and the triple works if c is bigger than b. Choosing the smallest a and b leaves c as large as possible, so if this greedy choice fails, every choice fails.',
    pattern: { name: 'Greedy smallest factors', signals: ['Split a number into distinct factors', 'n up to 10⁹', 'Trial division'] },
    dryRun: {
      input: 'n = 12345',
      steps: [
        { note: 'Smallest divisor: 3.', state: 'a = 3, rest 4115' },
        { note: 'Smallest divisor of 4115 above 3: 5.', state: 'b = 5, rest 823' },
        { note: '823 > 5.', state: 'YES 3 5 823' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every a and b',
        idea: 'Loop a and b over divisors; check the rest.',
        code: java`
for (long a = 2; a * a * a <= n; a++) if (n % a == 0)
    for (long b = a + 1; a * b * b <= n; b++)
        if ((n / a) % b == 0 && n / a / b > b) return a + " " + b + " " + n / a / b;`,
        tc: 'O(d(n) · √n)',
        sc: 'O(1)',
        why: 'Runs a full b scan for every divisor a, where one is enough.',
      },
      {
        level: 'optimal',
        name: 'Smallest a, then smallest b',
        idea: 'Find a by trial division; find b > a dividing n / a by trial division up to √(n / a); check c > b.',
        gain: 'Two short scans and one check.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int t = sc.nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = sc.nextLong();
            long a = -1, b = -1;
            for (long d = 2; d * d <= n; d++) if (n % d == 0) { a = d; break; }
            if (a > 0) {
                long m = n / a;
                for (long d = a + 1; d * d <= m; d++) if (m % d == 0) { b = d; break; }
                if (b > 0 && m / b > b) {
                    out.append("YES").append('\n').append(a).append(' ').append(b).append(' ').append(m / b).append('\n');
                    continue;
                }
            }
            out.append("NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(√n)',
        sc: 'O(1)',
        why: 'b must satisfy b < c, so b² < n / a, which bounds the second scan.',
      },
    ],
    edgeCases: ['Prime n: NO.', 'p³ like 8 or 27: NO (factors repeat).', 'Any valid triple is accepted.'],
    related: ['cf-1372B', 'cf-1881D', '/t/arrays-hashing'],
  },
];
