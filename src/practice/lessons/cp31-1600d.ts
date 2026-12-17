import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1600, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1600_D: Lesson[] = [
  {
    id: 'cf-1528A',
    gist: 'Each tree vertex picks a value in its range [l, r]. Maximise the sum of |difference| over all edges.',
    example: 'Ranges [1, 3], [4, 6], [7, 9] on a path → 8.',
    intuition:
      'For a fixed choice of neighbours, |aᵥ − x| summed over them is a convex function of aᵥ, so its maximum on [lᵥ, rᵥ] is at an end. So every vertex only ever needs lᵥ or rᵥ. That turns the problem into a two-state tree DP: dp[v][0] is the best total in v\u2019s subtree when v takes lᵥ, dp[v][1] when it takes rᵥ. Each child adds the better of its own two states plus the edge difference.',
    pattern: { name: 'Extremes are enough, then a two-state tree DP', signals: ['Maximise a sum of absolute differences', 'Each vertex has an allowed range', 'Tree structure'] },
    dryRun: {
      input: 'Path 1–2–3 with ranges [1, 3], [4, 6], [7, 9]; root 1',
      steps: [
        { note: 'Leaf 3: dp = (0, 0).', state: '3: 0 0' },
        { note: 'Vertex 2 with 4: max(|4 − 7|, |4 − 9|) = 5. With 6: 3.', state: '2: 5 3' },
        { note: 'Vertex 1 with 1: max(5 + 3, 3 + 5) = 8. With 3: max(5 + 1, 3 + 3) = 6.', state: '1: 8 6' },
        { note: 'Best at the root.', state: '8' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Try every assignment',
        idea: 'Enumerate every value in every range.',
        code: java`
// product of (r - l + 1) over vertices`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Ranges are up to 10⁹ wide.',
      },
      {
        level: 'better',
        name: 'Only ends, still brute',
        idea: 'Try 2ⁿ choices of l or r.',
        gain: 'Removes the range width.',
        code: java`
for (int mask = 0; mask < (1 << n); mask++) // value of v = (mask >> v & 1) == 1 ? r[v] : l[v]`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'Still exponential in n.',
      },
      {
        level: 'optimal',
        name: 'Tree DP over l and r',
        idea: 'Process vertices children first; dp[v][s] += max over child state of dp[c][s\u2032] + |val(v, s) − val(c, s\u2032)|.',
        gain: 'O(n).',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            long[][] val = new long[n + 1][2];
            for (int i = 1; i <= n; i++) { val[i][0] = nextInt(); val[i][1] = nextInt(); }
            int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n];
            java.util.Arrays.fill(head, -1);
            for (int e = 0; e < 2 * (n - 1); e += 2) {
                int u = nextInt(), v = nextInt();
                to[e] = v; nxt[e] = head[u]; head[u] = e;
                to[e + 1] = u; nxt[e + 1] = head[v]; head[v] = e + 1;
            }
            int[] order = new int[n], parent = new int[n + 1];
            order[0] = 1;
            for (int h = 0, tl = 1; h < tl; h++) {
                int x = order[h];
                for (int e = head[x]; e >= 0; e = nxt[e])
                    if (to[e] != parent[x]) { parent[to[e]] = x; order[tl++] = to[e]; }
            }
            long[][] dp = new long[n + 1][2];
            for (int k = n - 1; k > 0; k--) {
                int c = order[k], p = parent[c];
                for (int s = 0; s < 2; s++)
                    dp[p][s] += Math.max(dp[c][0] + Math.abs(val[p][s] - val[c][0]),
                                         dp[c][1] + Math.abs(val[p][s] - val[c][1]));
            }
            out.append(Math.max(dp[1][0], dp[1][1])).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Reverse BFS order handles each child before its parent, with no deep recursion.',
      },
    ],
    edgeCases: ['l = r: both states are equal.', 'Sums reach 2·10¹⁴: use long.', 'A long path would overflow a recursive DFS.'],
    related: ['cf-982C', '/t/trees'],
  },
  {
    id: 'cf-1475E',
    gist: 'Pick k bloggers with the most total followers. How many different sets achieve that maximum, mod 10⁹ + 7?',
    example: 'a = 1 3 1 2, k = 3 → 2.',
    intuition:
      'Sort in decreasing order. Any best set takes everything strictly larger than the k-th value x, and then some copies of x. Only the choice of which copies of x varies. If x appears c times overall and m times in the top k, the answer is C(c, m).',
    pattern: { name: 'Only the boundary value creates choice', signals: ['Count optimal selections', 'Top k by value', 'Ties at the cut-off'] },
    dryRun: {
      input: 'a = 1 3 1 2, k = 3',
      steps: [
        { note: 'Sorted: 3 2 1 1. k-th value x = 1.', state: 'x = 1' },
        { note: '1 appears 2 times; the top 3 use 1 of them.', state: 'c = 2, m = 1' },
        { note: 'C(2, 1).', state: '2' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate all k-subsets',
        idea: 'Compute every subset sum and count the maximum.',
        code: java`
// C(n, k) subsets`,
        tc: 'O(C(n, k) · k)',
        sc: 'O(k)',
        why: 'Exponential.',
      },
      {
        level: 'optimal',
        name: 'Sort and one binomial',
        idea: 'Count x overall and inside the top k; answer from Pascal\u2019s triangle.',
        gain: 'O(n log n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        long[][] C = new long[1001][1001];
        for (int i = 0; i <= 1000; i++) {
            C[i][0] = 1;
            for (int j = 1; j <= i; j++) C[i][j] = (C[i - 1][j - 1] + C[i - 1][j]) % MOD;
        }
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
            int[] a = new int[n];
            st = new StringTokenizer(br.readLine());
            for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
            Arrays.sort(a);
            int x = a[n - k], total = 0, inTop = 0;
            for (int i = 0; i < n; i++) if (a[i] == x) { total++; if (i >= n - k) inTop++; }
            out.append(C[total][inTop]).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n) per test',
        sc: 'O(1000²)',
        why: 'n ≤ 1000, so the whole triangle fits and is built once.',
      },
    ],
    edgeCases: ['All values equal: C(n, k).', 'k = n: exactly one set.', 'Distinct values: one set.'],
    related: ['cf-1795D', '/t/sorting'],
  },
  {
    id: 'cf-1458A',
    gist: 'For each bⱼ, report gcd(a₁ + bⱼ, a₂ + bⱼ, …, aₙ + bⱼ).',
    example: 'a = 1 25 121 169, b = 1 2 7 23 → 2 3 8 24.',
    intuition:
      'gcd(x, y) = gcd(x, y − x). Apply that to every term against the first: gcd(a₁ + b, aᵢ + b) = gcd(a₁ + b, aᵢ − a₁). The differences aᵢ − a₁ do not depend on b at all. So compute G = gcd of all |aᵢ − a₁| once, and each answer is gcd(a₁ + bⱼ, G).',
    pattern: { name: 'gcd is unchanged by subtracting', signals: ['Same offset added to every element', 'gcd per query', 'Huge values'] },
    dryRun: {
      input: 'a = 1 25 121 169',
      steps: [
        { note: 'Differences from 1: 24, 120, 168.', state: 'G = 24' },
        { note: 'b = 2: gcd(3, 24).', state: '3' },
        { note: 'b = 23: gcd(24, 24).', state: '24' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'gcd of n sums per query',
        idea: 'For each b, fold gcd over all aᵢ + b.',
        code: java`
for (long bj : b) {
    long g = 0;
    for (long ai : a) g = gcd(g, ai + bj);
}`,
        tc: 'O(n · m · log V)',
        sc: 'O(1)',
        why: '4·10¹⁰ gcd calls.',
      },
      {
        level: 'optimal',
        name: 'Precompute the gcd of differences',
        idea: 'G = gcd |aᵢ − a₁|; answer gcd(a₁ + bⱼ, G).',
        gain: 'O((n + m) log V).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static long gcd(long x, long y) { while (y != 0) { long r = x % y; x = y; y = r; } return x; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        long first = Long.parseLong(st.nextToken()), g = 0;
        for (int i = 1; i < n; i++) g = gcd(g, Math.abs(Long.parseLong(st.nextToken()) - first));
        st = new StringTokenizer(br.readLine());
        StringBuilder out = new StringBuilder();
        for (int j = 0; j < m; j++) {
            long b = Long.parseLong(st.nextToken());
            out.append(gcd(first + b, g)).append(j + 1 < m ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O((n + m) log V)',
        sc: 'O(1)',
        why: 'a₁ + bⱼ is at most 2·10¹⁸, still inside a signed long.',
      },
    ],
    edgeCases: ['n = 1: G = 0 and the answer is a₁ + bⱼ.', 'All aᵢ equal: same as n = 1.', 'Take absolute differences.'],
    related: ['cf-1920C', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1398C',
    gist: 'Digits 0 to 9. Count subarrays whose sum equals their length.',
    example: '11011 → 6.',
    intuition:
      'Subtract 1 from every digit. Now a subarray is good exactly when its new sum is 0. A subarray from l to r has sum P[r] − P[l − 1] in prefix sums, so it is good when two prefix sums are equal. Walk the array, and for each prefix value add how many times it has appeared before.',
    pattern: { name: 'Shift values, then count equal prefix sums', signals: ['Sum equals length', 'Count subarrays', 'Turn into sum equals zero'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '120 → shifted 0, 1, −1',
      steps: [
        { note: 'Prefix sums: 0, 0, 1, 0.', state: 'seen {0: 1}' },
        { note: 'Second 0: +1.', state: 'count 1' },
        { note: '1: new. Then 0 again: +2.', state: 'count 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every subarray',
        idea: 'Sum each subarray and compare with its length.',
        code: java`
for (int l = 0; l < n; l++) {
    int sum = 0;
    for (int r = l; r < n; r++) { sum += d[r]; if (sum == r - l + 1) count++; }
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '10¹⁰ at n = 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Hash prefix sums',
        idea: 'count += seen[P]; seen[P]++ with P the shifted prefix sum.',
        gain: 'O(n).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            String s = br.readLine().trim();
            int[] seen = new int[9 * n + 2];
            int offset = n, p = 0;
            seen[offset] = 1;
            long count = 0;
            for (int i = 0; i < n; i++) {
                p += s.charAt(i) - '0' - 1;
                count += seen[p + offset];
                seen[p + offset]++;
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Shifted prefix sums stay between −n and 8n, so an array with an offset replaces a hash map.',
      },
    ],
    edgeCases: ['Seed the empty prefix (value 0) before the loop.', 'Counts reach about 5·10⁹: use long.', 'All ones: every subarray is good.'],
    related: ['cses-1661', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1389B',
    gist: 'Start at index 1, make exactly k moves, at most z of them left and never two lefts in a row. Each step adds the value you land on. Maximise the score.',
    example: 'a = 1 5 4 3 2, k = 4, z = 1 → 19.',
    intuition:
      'Fix the number of left moves t. Each left move must be paired with a right move back, so the walk reaches index k − 2t and collects the prefix sum up to there. The t back-and-forth pairs are best spent on one adjacent pair with the largest sum, anywhere within reach, since bouncing there t times adds t times that pair sum. Try t from 0 to z and keep the best.',
    pattern: { name: 'Fix the small parameter, greedy for the rest', signals: ['A tiny limit like z ≤ 5', 'Back-and-forth moves', 'Exact number of steps'] },
    dryRun: {
      input: 'a = 1 5 4 3 2, k = 4, z = 1',
      steps: [
        { note: 't = 0: reach index 5, sum 15.', state: '15' },
        { note: 't = 1: reach index 3, prefix 1 + 5 + 4 = 10.', state: '10' },
        { note: 'Best pair within reach: 5 + 4 = 9, once.', state: '19' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Explore every walk',
        idea: 'Branch right or left at each step.',
        code: java`
// up to 2^k walks`,
        tc: 'O(2ᵏ)',
        sc: 'O(k)',
        why: 'k up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Try each t with a running best pair',
        idea: 'For t = 0..z: p = k − 2t; score = prefix(p) + t · best pair among indices up to p.',
        gain: 'O(n · z).',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), k = nextInt(), z = nextInt();
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            long best = 0;
            for (int lefts = 0; lefts <= z; lefts++) {
                int p = k - 2 * lefts;
                if (p < 0) break;
                long sum = 0, pair = 0;
                for (int i = 0; i <= p; i++) {
                    sum += a[i];
                    if (i + 1 < n) pair = Math.max(pair, a[i] + a[i + 1]);
                }
                best = Math.max(best, sum + lefts * pair);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n · z)',
        sc: 'O(n)',
        why: 'The pair may reach one past p, because the walk can step right to it and then come back left.',
      },
    ],
    edgeCases: ['z = 0: just walk right k steps.', 'k − 2t can go negative: stop.', 'Large z is capped at 5, so the outer loop is tiny.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1349A',
    gist: 'Find the gcd of lcm(aᵢ, aⱼ) over all pairs i < j.',
    example: 'a = 10 24 40 80 → 40.',
    intuition:
      'Group the pairs by their first element i. The gcd of lcm(aᵢ, aⱼ) over all j ≠ i equals lcm(aᵢ, gcd of all the other aⱼ), because lcm with a fixed number distributes over gcd. So for each i, compute the gcd of everyone else with prefix and suffix gcds, take its lcm with aᵢ, and fold all those together with gcd.',
    pattern: { name: 'Prefix and suffix gcd for "all except one"', signals: ['Aggregate over all pairs', 'gcd and lcm together', 'Exclude one element at a time'] },
    dryRun: {
      input: 'a = 10 24 40 80',
      steps: [
        { note: 'Others of 10: gcd(24, 40, 80) = 8 → lcm 40.', state: '40' },
        { note: 'Others of 24: gcd 10 → lcm 120.', state: 'gcd 40' },
        { note: 'Others of 40: gcd 2 → 40. Others of 80: gcd 2 → 80.', state: '40' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair',
        idea: 'Fold gcd over lcm of every pair.',
        code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) g = gcd(g, lcm(a[i], a[j]));`,
        tc: 'O(n² log V)',
        sc: 'O(1)',
        why: '5·10⁹ pairs at n = 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Prefix and suffix gcd',
        idea: 'others(i) = gcd(prefix[i], suffix[i + 1]); answer = gcd over i of lcm(aᵢ, others(i)).',
        gain: 'O(n log V).',
        code: java`
import java.io.*;

public class Main {
    static long gcd(long x, long y) { while (y != 0) { long r = x % y; x = y; y = r; } return x; }

    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] a = new long[n], pre = new long[n + 1], suf = new long[n + 2];
        for (int i = 0; i < n; i++) { a[i] = nextInt(); pre[i + 1] = gcd(pre[i], a[i]); }
        for (int i = n - 1; i >= 0; i--) suf[i] = gcd(suf[i + 1], a[i]);
        long ans = 0;
        for (int i = 0; i < n; i++) {
            long others = gcd(pre[i], suf[i + 1]);
            long lcm = a[i] / gcd(a[i], others) * others;
            ans = gcd(ans, lcm);
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n log V)',
        sc: 'O(n)',
        why: 'Divide before multiplying in the lcm; values stay below 4·10¹⁰.',
      },
    ],
    edgeCases: ['n = 2: just lcm(a₁, a₂).', 'Duplicates are fine.', 'gcd(0, x) = x seeds the folds.'],
    related: ['cf-1458A', '/t/arrays-hashing'],
  },
];
