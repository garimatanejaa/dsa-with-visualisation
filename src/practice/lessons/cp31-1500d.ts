import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1500, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1500_D: Lesson[] = [
  {
    id: 'cf-1323B',
    gist: 'Grid cell (i, j) is aᵢ·bⱼ for two 0/1 arrays. Count all-ones subrectangles whose area is exactly k.',
    example: 'a = 1 0 1, b = 1 1 1, k = 2 → 4.',
    intuition:
      'A rectangle is all ones exactly when its rows are a block of consecutive 1s in a and its columns are a block of consecutive 1s in b. The two choices are independent. So for every height h, count how many runs of 1s in a can hold h consecutive rows: a run of length r gives r − h + 1 places. Do the same for widths in b. Then walk the divisors h of k: each pair (h, k / h) adds countA[h] × countB[k / h].',
    pattern: { name: 'Split a 2D count into two 1D counts', signals: ['Grid built as an outer product', 'Exact area k', 'Rows and columns chosen independently'] },
    dryRun: {
      input: 'a = 1 1 1, b = 1 1 1 1 1, k = 4',
      steps: [
        { note: 'a has one run of 3: heights 1, 2, 3 fit 3, 2, 1 ways.', state: 'A = [3, 2, 1]' },
        { note: 'b has one run of 5: widths 1 … 5 fit 5, 4, 3, 2, 1 ways.', state: 'B = [5, 4, 3, 2, 1]' },
        { note: 'Divisors of 4 with h ≤ 3: h = 1 (w = 4) and h = 2 (w = 2).', state: '3·2 + 2·4' },
        { note: 'h = 4 is taller than the grid.', state: 'answer 14' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Try every rectangle',
        idea: 'Pick top, bottom, left and right, check the area and the cells.',
        code: java`
for (int r1 = 0; r1 < n; r1++) for (int r2 = r1; r2 < n; r2++)
    for (int c1 = 0; c1 < m; c1++) for (int c2 = c1; c2 < m; c2++)
        if ((r2 - r1 + 1) * (c2 - c1 + 1) == k && allOnes(r1, r2, c1, c2)) count++;`,
        tc: 'O(n² m²) and more',
        sc: 'O(1)',
        why: 'n and m reach 40 000.',
      },
      {
        level: 'better',
        name: 'Loop over heights, count in O(n) each',
        idea: 'For each divisor h, scan a and b to count fitting positions.',
        gain: 'Only divisors of k matter.',
        code: java`
for (int h = 1; h <= n; h++) if (k % h == 0 && k / h <= m)
    ans += fits(a, h) * fits(b, k / h);   // fits scans the array once`,
        tc: 'O(d(k) · (n + m))',
        sc: 'O(1)',
        why: 'Fast enough, but the counts can be built once for all h.',
      },
      {
        level: 'optimal',
        name: 'Precount every height and width',
        idea: 'Each run of length r adds r − h + 1 to count[h] for h = 1 … r; total work is the array length.',
        gain: 'Linear, then one pass over h.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static long nextLong() throws IOException {
        long r = 0;
        int b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    static long[] fits(int len) throws IOException {
        long[] cnt = new long[len + 1];
        int run = 0;
        for (int i = 0; i <= len; i++) {
            int x = i < len ? (int) nextLong() : 0;
            if (x == 1) { run++; continue; }
            for (int h = 1; h <= run; h++) cnt[h] += run - h + 1;
            run = 0;
        }
        return cnt;
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong(), m = (int) nextLong();
        long k = nextLong();
        long[] A = fits(n), B = fits(m);
        long ans = 0;
        for (int h = 1; h <= n; h++) {
            if (k % h != 0) continue;
            long w = k / h;
            if (w <= m) ans += A[h] * B[(int) w];
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'k can be up to 1.6·10⁹, so read it as long; the answer also needs long.',
      },
    ],
    edgeCases: ['k larger than any possible block: answer 0.', 'All zeros in a or b: answer 0.', 'k = 1: number of ones in a times number of ones in b.'],
    related: ['/t/arrays-hashing', '/t/sliding-window'],
  },
  {
    id: 'cf-1201B',
    gist: 'Each move subtracts 1 from two different elements. Can the whole array reach zero?',
    example: '1 1 2 2 → YES; 1 2 3 4 5 6 → NO.',
    intuition:
      'Each move removes 2 from the total, so the sum must be even. And every unit of the largest element must be paired with a unit from some other element, so the largest must not exceed the sum of the rest. Both conditions together are enough: always pair the current largest with the second largest, and neither condition ever breaks.',
    pattern: { name: 'Pairing argument: parity plus the largest-element bound', signals: ['Remove one from two different items at once', 'Can everything reach zero', 'Large values, so no simulation'] },
    dryRun: {
      input: 'a = 1 2 3 4 5 6',
      steps: [
        { note: 'Sum is 21.', state: 'odd' },
        { note: 'Every move removes exactly 2.', state: 'NO' },
        { note: 'Compare 1 1 2 2: sum 6 even, largest 2 ≤ 4.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate largest with second largest',
        idea: 'Repeatedly take the two biggest values from a heap and subtract 1.',
        code: java`
PriorityQueue<Long> pq = new PriorityQueue<>(Collections.reverseOrder());
while (pq.size() >= 2) {
    long x = pq.poll(), y = pq.poll();
    if (x > 1) pq.add(x - 1);
    if (y > 1) pq.add(y - 1);
}
// YES when the heap ends empty`,
        tc: 'O(S log n), S = sum',
        sc: 'O(n)',
        why: 'The sum can be 10¹⁴, far too many moves.',
      },
      {
        level: 'optimal',
        name: 'Two checks',
        idea: 'YES when the sum is even and max ≤ sum − max.',
        gain: 'O(n), no moves at all.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long sum = 0, max = 0;
        for (int i = 0; i < n; i++) {
            long x = Long.parseLong(st.nextToken());
            sum += x;
            max = Math.max(max, x);
        }
        System.out.println(sum % 2 == 0 && max <= sum - max ? "YES" : "NO");
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Pairing the two largest never makes either check fail, so the checks are also sufficient.',
      },
    ],
    edgeCases: ['n = 2: the two values must be equal.', 'One giant value: fails the max check.', 'Sum up to 10¹⁴: use long.'],
    related: ['/t/greedy', '/t/heaps'],
  },
  {
    id: 'cf-1139C',
    gist: 'Tree edges are red or black. Count sequences of k vertices whose walk crosses at least one black edge, modulo 10⁹ + 7.',
    example: 'A path of three black edges with n = 4, k = 4 → 4⁴ − 4 = 252.',
    intuition:
      'Count the opposite: walks that use only red edges. A walk from a₁ to a₂ stays on red edges only when both lie in the same red component, the pieces left after deleting black edges. So a bad sequence keeps all k vertices inside one red component. A component of size s gives sᵏ bad sequences. The answer is nᵏ minus the sum of sᵏ over components.',
    pattern: { name: 'Complement count over components', signals: ['At least one special edge', 'Counting sequences', 'Removing those edges splits the tree'] },
    dryRun: {
      input: 'n = 3, k = 5, edges 1–2 black, 2–3 red',
      steps: [
        { note: 'Keep only red edges: components {1} and {2, 3}.', state: 'sizes 1, 2' },
        { note: 'All sequences: 3⁵ = 243.', state: '243' },
        { note: 'Bad: 1⁵ + 2⁵ = 33.', state: '243 − 33 = 210' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'Walk every sequence',
        idea: 'Enumerate all nᵏ sequences and check each path for a black edge.',
        code: java`
// for each of n^k sequences, check k - 1 tree paths for a black edge`,
        tc: 'O(nᵏ · k · n)',
        sc: 'O(n)',
        why: 'nᵏ is astronomical.',
      },
      {
        level: 'optimal',
        name: 'DSU on red edges, subtract sᵏ',
        idea: 'Union the endpoints of every red edge, count component sizes, answer nᵏ − Σ sᵏ.',
        gain: 'Near-linear.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;
    static int[] parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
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

    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        parent = new int[n + 1];
        for (int i = 1; i <= n; i++) parent[i] = i;
        for (int i = 0; i < n - 1; i++) {
            int u = nextInt(), v = nextInt(), x = nextInt();
            if (x == 0) parent[find(u)] = find(v);
        }
        int[] size = new int[n + 1];
        for (int i = 1; i <= n; i++) size[find(i)]++;
        long ans = power(n, k);
        for (int i = 1; i <= n; i++)
            if (size[i] > 0) ans = (ans - power(size[i], k) + MOD) % MOD;
        System.out.println(ans);
    }
}`,
        tc: 'O(n log k)',
        sc: 'O(n)',
        why: 'Add MOD before taking the remainder so the result never goes negative.',
      },
    ],
    edgeCases: ['All edges red: one component of size n, answer 0.', 'All edges black: every component has size 1, answer nᵏ − n.', 'Subtraction under a modulus can go negative.'],
    related: ['cses-1666', '/t/graphs'],
  },
  {
    id: 'cf-1133D',
    viz: 'hash-count',
    gist: 'Pick a real d to make as many of cᵢ = d·aᵢ + bᵢ zero as possible.',
    example: 'a = 1 2 −1, b = −6 −12 6 → 3, using d = 6.',
    intuition:
      'For aᵢ ≠ 0, cᵢ is zero for exactly one d: d = −bᵢ / aᵢ. So every such index votes for one fraction, and the best d is the most popular fraction. Store each fraction in lowest terms with a positive denominator so equal values match. An index with aᵢ = 0 ignores d: if bᵢ = 0 it is always zero and adds 1 for free; otherwise it can never be zero.',
    pattern: { name: 'Normalise fractions, then count the most frequent', signals: ['Each item is satisfied by exactly one value', 'Pick the value satisfying most items', 'Ratios that must compare exactly'] },
    dryRun: {
      input: 'a = 1 2 3 4 5, b = 2 4 7 11 3',
      steps: [
        { note: 'Votes −2/1, −4/2, −7/3, −11/4, −3/5.', state: 'raw' },
        { note: 'Reduce: −2/1, −2/1, −7/3, −11/4, −3/5.', state: '−2 twice' },
        { note: 'No index has aᵢ = 0.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try each candidate d',
        idea: 'For each index, take its d and count how many indices it zeroes.',
        code: java`
for (int i = 0; i < n; i++) if (a[i] != 0) {
    int cnt = 0;
    for (int j = 0; j < n; j++)
        if ((long) -b[i] * a[j] + (long) b[j] * a[i] == 0) cnt++;  // exact, no division
    best = Math.max(best, cnt);
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵ makes this 4·10¹⁰.',
      },
      {
        level: 'optimal',
        name: 'Hash reduced fractions',
        idea: 'Reduce −bᵢ/aᵢ by the gcd, fix the sign, count in a map, add the free zeros.',
        gain: 'O(n log V).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static long gcd(long x, long y) { return y == 0 ? x : gcd(y, x % y); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        long[] a = new long[n], b = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        for (int i = 0; i < n; i++) { in.nextToken(); b[i] = (long) in.nval; }
        Map<Long, Integer> votes = new HashMap<>();
        int free = 0, best = 0;
        for (int i = 0; i < n; i++) {
            if (a[i] == 0) { if (b[i] == 0) free++; continue; }
            long p = -b[i], q = a[i];
            long g = gcd(Math.abs(p), Math.abs(q));
            p /= g; q /= g;
            if (q < 0) { p = -p; q = -q; }
            long key = p * 2_000_000_001L + q;
            best = Math.max(best, votes.merge(key, 1, Integer::sum));
        }
        System.out.println(free + best);
    }
}`,
        tc: 'O(n log V)',
        sc: 'O(n)',
        why: 'The denominator is below 2·10⁹ + 1, so packing p and q into one long never collides.',
      },
    ],
    edgeCases: ['aᵢ = 0 and bᵢ = 0: always zero.', 'aᵢ = 0 and bᵢ ≠ 0: never zero.', 'Negative denominators must be flipped, or 1/−2 and −1/2 look different.', 'Never compare with floating-point division.'],
    related: ['/t/arrays-hashing'],
  },
];
