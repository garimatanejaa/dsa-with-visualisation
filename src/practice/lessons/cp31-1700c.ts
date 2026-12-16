import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }`;

/** CP-31, rating 1700, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1700_C: Lesson[] = [
  {
    id: 'cf-1931F',
    gist: 'Each participant sees a hidden global order with themselves moved to the top. Given k such screenshots, decide whether one global order explains them all.',
    example: 'Screenshots 1 3 2 / 2 1 3 / 3 2 1 → NO.',
    intuition:
      'The first entry of a screenshot is just its author. Everything after it is the global order with the author removed, so it tells us the true relative order of those n − 1 people. Each consecutive pair "x then y" is a rule: x comes before y. Put all those rules into one directed graph. A global order exists exactly when the rules have no contradiction, which is exactly when the graph has no cycle. Kahn\u2019s algorithm checks that: if it can output all n vertices, the answer is YES.',
    pattern: { name: 'Order constraints → topological sort', signals: ['Several partial views of one hidden order', '"Is there an order consistent with all of these?"', 'A cycle means a contradiction'] },
    dryRun: {
      input: 'n = 3: 1 3 2 / 2 1 3 / 3 2 1',
      steps: [
        { note: 'Drop authors: rules 3 → 2, 1 → 3, 2 → 1.', state: 'edges 3→2, 1→3, 2→1' },
        { note: 'In-degrees are 1, 1, 1: no vertex can go first.', state: 'queue empty' },
        { note: 'Kahn outputs 0 of 3 vertices: there is a cycle 1 → 3 → 2 → 1.', state: 'cycle' },
        { note: 'Answer NO.', state: 'NO' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'Try every global order',
        idea: 'Build each person\u2019s view from each permutation and compare.',
        code: java`
// for each permutation o: check view(o, author) == screenshot for all k`,
        tc: 'O(n! · n · k)',
        sc: 'O(n)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'All pairwise rules',
        idea: 'Add an edge for every pair (x before y) in each screenshot, then check for a cycle.',
        gain: 'Polynomial.',
        code: java`
for (int i = 1; i < n; i++) for (int j = i + 1; j < n; j++) addEdge(s[i], s[j]);`,
        tc: 'O(k · n²)',
        sc: 'O(k · n²)',
        why: 'Neighbouring pairs already imply all the others.',
      },
      {
        level: 'optimal',
        name: 'Neighbour rules + Kahn',
        idea: 'Only consecutive pairs after the author become edges; run Kahn and count output vertices.',
        gain: 'O(n · k) edges at most.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), k = nextInt();
            int edges = Math.max(1, k * Math.max(0, n - 2));
            int[] head = new int[n + 1], nxt = new int[edges], to = new int[edges], ind = new int[n + 1];
            Arrays.fill(head, -1);
            int e = 0;
            for (int s = 0; s < k; s++) {
                nextInt();
                int prev = -1;
                for (int i = 1; i < n; i++) {
                    int x = nextInt();
                    if (prev != -1) { to[e] = x; nxt[e] = head[prev]; head[prev] = e++; ind[x]++; }
                    prev = x;
                }
            }
            int[] queue = new int[n];
            int qh = 0, qt = 0;
            for (int v = 1; v <= n; v++) if (ind[v] == 0) queue[qt++] = v;
            while (qh < qt) {
                int x = queue[qh++];
                for (int ed = head[x]; ed != -1; ed = nxt[ed]) if (--ind[to[ed]] == 0) queue[qt++] = to[ed];
            }
            out.append(qt == n ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n · k)',
        sc: 'O(n · k)',
        why: 'n · k ≤ 2 · 10⁵.',
      },
    ],
    edgeCases: ['k = 1: one screenshot is always consistent.', 'n = 1 or 2: no rules at all, YES.', 'The same rule from two screenshots just adds a duplicate edge, which is harmless.'],
    related: ['cses-1679', 'cses-1678', '/t/graphs'],
  },
  {
    id: 'cf-1893B',
    gist: 'Insert all of b into a (keeping a\u2019s order) so that the longest strictly increasing subsequence of the result is as short as possible. Print any best result.',
    example: 'a = 6 4, b = 5 → 6 5 4.',
    intuition:
      'The LIS can never be shorter than the LIS of a, because a is still inside. The trick is to add b without ever helping an increasing run. Sort b in decreasing order, so b by itself adds at most 1 to anything. Then merge like merge sort, but always output the larger of the two front elements. Each b element is placed right before the first a element that is not bigger than it, so it sits after everything in a that could have led into it from below. A run that uses a b value could have used the a value right after it instead, so the LIS stays equal to LIS(a).',
    pattern: { name: 'Sort the free elements, then merge greedily', signals: ['Insert extra elements anywhere', 'Minimise an increasing subsequence', 'Any valid answer is accepted'] },
    dryRun: {
      input: 'a = 1 3 5, b = 2 4',
      steps: [
        { note: 'Sort b decreasing: 4 2.', state: 'b = 4 2' },
        { note: 'Fronts 1 vs 4: 4 is larger, output 4. Then 1 vs 2: output 2.', state: '4 2' },
        { note: 'b is empty, so copy the rest of a: 1 3 5.', state: '4 2 1 3 5' },
        { note: 'LIS of the result is 3, equal to LIS(a) = 3.', state: 'optimal' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every insertion',
        idea: 'Try every way to interleave b into a and compute each LIS.',
        code: java`
// choose positions and order for b's elements, compute LIS, keep the best`,
        tc: 'Exponential',
        sc: 'O(n + m)',
        why: 'n and m reach 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Put all of b in front, decreasing',
        idea: 'b sorted decreasing at the very start adds at most 1.',
        gain: 'Within 1 of optimal and simple.',
        code: java`
// output b sorted descending, then a`,
        tc: 'O(m log m)',
        sc: 'O(m)',
        why: 'A small b value in front can still extend the LIS of a by one.',
      },
      {
        level: 'optimal',
        name: 'Merge, larger first',
        idea: 'Sort b decreasing and merge with a, taking a[i] when a[i] ≥ b[j], else b[j].',
        gain: 'The LIS stays exactly LIS(a).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt();
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            int[] b = new int[m];
            for (int i = 0; i < m; i++) b[i] = nextInt();
            Arrays.sort(b);
            int i = 0, j = m - 1;
            boolean first = true;
            while (i < n || j >= 0) {
                int x;
                if (j < 0 || (i < n && a[i] >= b[j])) x = a[i++];
                else x = b[j--];
                if (!first) out.append(' ');
                out.append(x);
                first = false;
            }
            out.append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O((n + m) log m)',
        sc: 'O(n + m)',
        why: 'One sort and one merge.',
      },
    ],
    edgeCases: ['a already decreasing: the result is one decreasing sequence, so the LIS is 1.', 'Strict increase means equal values never extend a run.', 'Any order with the minimum LIS is accepted.'],
    related: ['cses-1145', '/t/greedy'],
  },
  {
    id: 'cf-1879D',
    gist: 'Sum, over every subarray, its XOR times its length, modulo 998244353.',
    example: 'a = 1 3 2 → 12.',
    intuition:
      'Handle one bit at a time: the total is Σ over bits of 2ᵇ times the sum of lengths of subarrays whose XOR has that bit set. With prefix XORs p₀ … pₙ, subarray (i, j] has the bit set exactly when pᵢ and pⱼ differ in it, and its length is j − i. So, for each bit, walk j from 1 to n and add Σ (j − i) over earlier i with the opposite bit. Keep, for each bit value, the count of earlier prefixes and the sum of their indices: that sum is count · j − sum.',
    pattern: { name: 'Bits are independent; pairs of prefixes', signals: ['Sum over all subarrays of a XOR', 'Weights like length that split into j − i', 'Values below 2³⁰'] },
    dryRun: {
      input: 'a = 1 3 2, bit 0',
      steps: [
        { note: 'Bit 0 of prefixes p₀..p₃: 0, 1, 0, 0.', state: '0 1 0 0' },
        { note: 'j = 1 (bit 1): earlier zeros {0}: add 1 − 0 = 1.', state: 'sum 1' },
        { note: 'j = 2 (bit 0): earlier ones {1}: add 2 − 1 = 1. j = 3 (bit 0): add 3 − 1 = 2.', state: 'sum 4' },
        { note: 'Bit 0 gives 4 · 1. Bit 1 gives 4 · 2 the same way. Total 4 + 8 = 12.', state: 'answer 12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray',
        idea: 'Fix l, extend r, keep a running XOR.',
        code: java`
for (int l = 0; l < n; l++) { long x = 0; for (int r = l; r < n; r++) { x ^= a[r]; sum += x * (r - l + 1); } }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '9 · 10¹⁰ for n = 3 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Per bit, pairs of prefixes',
        idea: 'For each bit, count pairs of prefixes with different bits and add their distances.',
        gain: 'Splits the problem by bit.',
        code: java`
for (int b = 0; b < 30; b++) for (int i = 0; i <= n; i++) for (int j = i + 1; j <= n; j++) if (bit(p[i], b) != bit(p[j], b)) s += (j - i) << b;`,
        tc: 'O(30 · n²)',
        sc: 'O(n)',
        why: 'Still quadratic.',
      },
      {
        level: 'optimal',
        name: 'Running count and index sum',
        idea: 'For each bit keep cnt[0..1] and sum[0..1] of earlier prefixes; add cnt · j − sum for the opposite bit.',
        gain: 'Each prefix is handled in O(1) per bit.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        final long MOD = 998244353L;
        int n = nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        long total = 0;
        for (int b = 0; b < 30; b++) {
            long[] cnt = {1, 0}, sum = {0, 0};
            int p = 0;
            for (int j = 1; j <= n; j++) {
                p ^= (a[j - 1] >> b) & 1;
                int o = p ^ 1;
                long lengths = (cnt[o] * j - sum[o]) % MOD;
                total = (total + lengths * ((1L << b) % MOD)) % MOD;
                cnt[p]++;
                sum[p] += j;
            }
        }
        System.out.println(total);
    }
}`,
        tc: 'O(30 · n)',
        sc: 'O(n)',
        why: '9 · 10⁶ steps.',
      },
    ],
    edgeCases: ['All zeros: answer 0.', 'cnt · j − sum can reach about 4.5 · 10¹⁰, so keep it in long before the modulo.', 'Remember the empty prefix p₀ = 0 at index 0.'],
    related: ['cses-1650', 'cf-2050F', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1833F',
    gist: 'Count ways to pick exactly m students with all-different levels where any two levels differ by less than m. Students with equal levels are different people.',
    example: 'Levels 8 10 10 9 6 11 7 with m = 4 → 5.',
    intuition:
      'm different integers that all lie within a span of less than m must be m consecutive integers. So sort the distinct levels with their counts, and slide a window of m distinct values. The window is valid when its largest minus its smallest is m − 1. For a valid window, each level can be filled by any of its students, so it contributes the product of the counts. Keep the product of the window with prefix products and modular inverses.',
    pattern: { name: 'Sliding window of distinct values, product of counts', signals: ['"All different" plus "range smaller than m"', 'Count choices among duplicates', 'Answer mod a prime'] },
    dryRun: {
      input: 'Levels 8 10 10 9 6 11 7, m = 4',
      steps: [
        { note: 'Distinct sorted levels with counts: 6×1, 7×1, 8×1, 9×1, 10×2, 11×1.', state: '6 7 8 9 10 11' },
        { note: 'Window 6..9: span 3 = m − 1, product 1.', state: '+1' },
        { note: 'Window 7..10: product 1 · 1 · 1 · 2 = 2. Window 8..11: 1 · 1 · 2 · 1 = 2.', state: '+2 +2' },
        { note: 'Total 1 + 2 + 2 = 5.', state: 'answer 5' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Every set of m students',
        idea: 'Check distinctness and the span for each combination.',
        code: java`
// for each m-subset: all levels distinct && max - min < m`,
        tc: 'O(C(n, m) · m)',
        sc: 'O(m)',
        why: 'Exponential.',
      },
      {
        level: 'better',
        name: 'Windows, product recomputed',
        idea: 'Slide over distinct levels and multiply the m counts each time.',
        gain: 'Uses the "consecutive integers" insight.',
        code: java`
for (int i = 0; i + m <= d; i++) if (v[i + m - 1] - v[i] == m - 1) { long p = 1; for (int j = i; j < i + m; j++) p = p * c[j] % MOD; ans += p; }`,
        tc: 'O(d · m)',
        sc: 'O(d)',
        why: 'd and m can both be about 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Prefix products with inverses',
        idea: 'pre[i] = c₀ · … · cᵢ₋₁; the window product is pre[i + m] · inverse(pre[i]).',
        gain: 'O(1) per window after one modular inverse each.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static final long MOD = 1_000_000_007L;

    static long power(long b, long e) {
        long r = 1;
        b %= MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt();
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            Arrays.sort(a);
            int[] v = new int[n];
            long[] c = new long[n];
            int d = 0;
            for (int i = 0; i < n; i++) {
                if (d > 0 && v[d - 1] == a[i]) c[d - 1]++;
                else { v[d] = a[i]; c[d] = 1; d++; }
            }
            long[] pre = new long[d + 1];
            pre[0] = 1;
            for (int i = 0; i < d; i++) pre[i + 1] = pre[i] * c[i] % MOD;
            long ans = 0;
            for (int i = 0; i + m <= d; i++)
                if (v[i + m - 1] - v[i] == m - 1)
                    ans = (ans + pre[i + m] * power(pre[i], MOD - 2)) % MOD;
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting plus one inverse per window.',
      },
    ],
    edgeCases: ['m = 1: every student alone is valid, answer n.', 'Fewer than m distinct levels: answer 0.', 'Counts are below the prime, so every prefix product has an inverse.'],
    related: ['cses-1141', '/t/sliding-window'],
  },
];
