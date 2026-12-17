import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1600, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1600_C: Lesson[] = [
  {
    id: 'cf-1741E',
    gist: 'A sequence was cut into segments, and each segment\u2019s length was written just before or just after it. Could b have been made this way?',
    example: '12 1 2 7 5 → YES: the 5 at the end is the length of the segment before it.',
    intuition:
      'Let ok[i] mean the first i numbers can be fully explained. Each number bᵢ can play the role of a length in two ways. If it is a length written before its segment, then from a good prefix ending just before it, the segment covers the next bᵢ numbers, so ok[i + bᵢ] becomes true. If it is written after its segment, the segment is the bᵢ numbers just before it, so ok[i] is true when ok[i − bᵢ − 1] is. Fill ok from left to right and read ok[n].',
    pattern: { name: 'Prefix reachability DP', signals: ['Split a sequence into consecutive pieces', 'Each piece carries a marker at one end', 'Yes or no'] },
    dryRun: {
      input: 'b = 3 1',
      steps: [
        { note: 'ok[0] = true.', state: 'ok: 0' },
        { note: 'b₁ = 3 as a leading length needs 3 more numbers: too long.', state: 'no change' },
        { note: 'b₂ = 1 as a trailing length: ok[2 − 1 − 1] = ok[0].', state: 'ok[2] = true' },
        { note: 'ok[n].', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every segmentation',
        idea: 'Recursively choose where each segment ends and which side its length sits on.',
        code: java`
// exponential branching over cut points`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Forward and backward jumps',
        idea: 'ok[0] = true; for each i, push ok forward by bᵢ + 1 and pull ok from bᵢ + 1 back.',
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
            boolean[] ok = new boolean[n + 1];
            ok[0] = true;
            for (int i = 1; i <= n; i++) {
                int v = nextInt();
                if (ok[i - 1] && (long) i + v <= n) ok[i + v] = true;
                if (i - v - 1 >= 0 && ok[i - v - 1]) ok[i] = true;
            }
            out.append(ok[n] ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Forward jumps land on later cells, so they are set before the loop reaches them.',
      },
    ],
    edgeCases: ['n = 1: the one number has no room for its segment, so NO.', 'bᵢ up to 10⁹: guard i + bᵢ against overflow.', 'The same number may work either way; both are tried.'],
    related: ['/t/dynamic-programming'],
  },
  {
    id: 'cf-1730B',
    gist: 'Person i at xᵢ needs tᵢ minutes to dress and then walks to x₀. Pick x₀ to minimise when the last person arrives.',
    example: 'x = 1 2 3, t = 4 1 2 → 1.',
    intuition:
      'Dressing for tᵢ minutes is the same as living tᵢ further away. Replace each person by two points, xᵢ − tᵢ and xᵢ + tᵢ: their arrival time is the distance from x₀ to the farther of those. The worst arrival is the distance to the leftmost or rightmost of all these points. That is smallest at the midpoint of min(xᵢ − tᵢ) and max(xᵢ + tᵢ).',
    pattern: { name: 'Minimise the maximum distance: take the midpoint of the extremes', signals: ['Meeting point on a line', 'Minimise the latest arrival', 'Extra fixed delay per person'] },
    dryRun: {
      input: 'x = 1 2 3, t = 4 1 2',
      steps: [
        { note: 'x − t: −3, 1, 1.', state: 'min −3' },
        { note: 'x + t: 5, 3, 5.', state: 'max 5' },
        { note: 'Midpoint.', state: '1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Ternary search on x₀',
        idea: 'The worst arrival is convex in x₀, so ternary search finds the minimum.',
        code: java`
double lo = 0, hi = 2e8;
for (int it = 0; it < 100; it++) {
    double m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
    if (worst(m1) < worst(m2)) hi = m2; else lo = m1;
}`,
        tc: 'O(n · 100)',
        sc: 'O(1)',
        why: 'Works, but floating point and a fixed loop are unnecessary.',
      },
      {
        level: 'optimal',
        name: 'Closed form',
        idea: 'x₀ = (max(xᵢ + tᵢ) + min(xᵢ − tᵢ)) / 2, printed exactly as a half-integer.',
        gain: 'O(n), exact.',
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
            long[] x = new long[n];
            for (int i = 0; i < n; i++) x[i] = nextInt();
            long hi = Long.MIN_VALUE, lo = Long.MAX_VALUE;
            for (int i = 0; i < n; i++) {
                long d = nextInt();
                hi = Math.max(hi, x[i] + d);
                lo = Math.min(lo, x[i] - d);
            }
            long s = hi + lo;
            out.append(s / 2).append(s % 2 != 0 ? ".5" : "").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The sum is never negative, so integer division and the .5 suffix print it exactly.',
      },
    ],
    edgeCases: ['n = 1: answer is that person\u2019s position.', 'Half-integer answers.', 'All tᵢ = 0: midpoint of the leftmost and rightmost homes.'],
    related: ['/t/greedy', '/t/binary-search'],
  },
  {
    id: 'cf-1660D',
    gist: 'Values are between −2 and 2. Trim from both ends to maximise the product of what remains. The empty product is 1.',
    example: '1 2 −1 2 → trim 3 from the front to keep [2], product 2.',
    intuition:
      'A zero kills any product, so the answer lies inside a zero-free stretch, or is empty. Inside a stretch, the size of the product is 2 to the number of ±2 values, and only the sign matters otherwise. If a stretch has an even number of negatives, keep it whole. If odd, drop either everything up to and including the first negative, or everything from the last negative on, and keep whichever has more ±2 values. Compare all stretches with the empty answer.',
    pattern: { name: 'Split at zeros, fix the sign by trimming one end', signals: ['Maximum product subarray', 'Small values like ±1, ±2', 'Zeros reset the product'] },
    dryRun: {
      input: '2 0 −2 2 −1',
      steps: [
        { note: 'Stretches: [2] and [−2, 2, −1].', state: 'split at 0' },
        { note: '[2]: no negatives, one 2.', state: 'count 1' },
        { note: '[−2, 2, −1]: two negatives, keep all: two ±2.', state: 'count 2' },
        { note: 'Best is the second stretch: trim 2 from the front.', state: '2 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every trim',
        idea: 'For all x, y compute the product.',
        code: java`
for (int x = 0; x <= n; x++) for (int y = 0; x + y <= n; y++)
    // product of a[x .. n - y - 1], kept as sign and power of two`,
        tc: 'O(n³) or O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Per stretch, two candidates',
        idea: 'Prefix counts of ±2 make each candidate O(1); keep the one with the most twos.',
        gain: 'O(n).',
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
            int[] a = new int[n], twos = new int[n + 1];
            for (int i = 0; i < n; i++) {
                in.nextToken();
                a[i] = (int) in.nval;
                twos[i + 1] = twos[i] + (Math.abs(a[i]) == 2 ? 1 : 0);
            }
            int best = 0, bx = n, by = 0;
            int i = 0;
            while (i < n) {
                if (a[i] == 0) { i++; continue; }
                int j = i, first = -1, last = -1, negs = 0;
                while (j < n && a[j] != 0) {
                    if (a[j] < 0) { negs++; if (first < 0) first = j; last = j; }
                    j++;
                }
                int[][] cand = negs % 2 == 0 ? new int[][] {{i, j}} : new int[][] {{first + 1, j}, {i, last}};
                for (int[] c : cand) {
                    int cnt = twos[c[1]] - twos[c[0]];
                    if (cnt > best) { best = cnt; bx = c[0]; by = n - c[1]; }
                }
                i = j;
            }
            out.append(bx).append(' ').append(by).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Starting from the empty answer covers arrays where every option is negative or zero.',
      },
    ],
    edgeCases: ['All zeros: delete everything.', 'A single negative: deleting it all gives 1.', 'Never multiply directly: 2²⁰⁰⁰⁰⁰ overflows.'],
    related: ['/t/arrays-hashing', '/t/greedy'],
  },
  {
    id: 'cf-1633D',
    gist: 'Every value starts at 1. One move turns v into v + ⌊v / x⌋ for any x ≥ 1. With at most k moves, earn cᵢ for each i that ends exactly at bᵢ. Maximise the coins.',
    example: 'b = 1 7 5 2, c = 2 6 5 2, k = 4 → 9.',
    intuition:
      'Two separate problems hide here. First, the cheapest number of moves to reach each target value from 1: a shortest-path DP over values up to 1000, where from v you can reach v + ⌊v / x⌋. This never needs more than 12 moves. Second, choosing which indices to fix is a 0/1 knapsack: weight = moves needed, value = coins. Since the total weight is at most 12n, cap k at that sum to keep the knapsack small.',
    pattern: { name: 'Precompute costs, then 0/1 knapsack', signals: ['Each item has a cost to finish and a reward', 'Shared move budget', 'Small target values'] },
    viz: 'dp-table',
    dryRun: {
      input: 'b = 1 7 5 2, c = 2 6 5 2, k = 4',
      steps: [
        { note: 'Moves: 1 → 0, 2 → 1, 5 → 3, 7 → 4.', state: 'weights 0 4 3 1' },
        { note: 'Index 1 is free: +2.', state: '2' },
        { note: 'Budget 4: either 7 (6 coins) or 5 + 2 (5 + 2 = 7 coins).', state: '2 + 7' },
        { note: 'Best total.', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset',
        idea: 'Pick a set of indices, sum their costs, keep the best under k.',
        code: java`
// 2^n subsets`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'n up to 1000.',
      },
      {
        level: 'better',
        name: 'Knapsack with capacity k',
        idea: 'Standard 0/1 knapsack over k.',
        gain: 'Polynomial.',
        code: java`
for (int i = 0; i < n; i++)
    for (int cap = k; cap >= cost[b[i]]; cap--)
        dp[cap] = Math.max(dp[cap], dp[cap - cost[b[i]]] + c[i]);`,
        tc: 'O(n · k)',
        sc: 'O(k)',
        why: 'k up to 10⁶ makes 10⁹ steps.',
      },
      {
        level: 'optimal',
        name: 'Cap the budget at the total cost',
        idea: 'Capacity = min(k, Σ cost); at most 12 · 1000 = 12 000.',
        gain: 'About 1.2·10⁷ steps.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int[] cost = new int[1001];
        Arrays.fill(cost, Integer.MAX_VALUE);
        cost[1] = 0;
        for (int v = 1; v <= 1000; v++)
            for (int x = 1; x <= v; x++) {
                int w = v + v / x;
                if (w <= 1000) cost[w] = Math.min(cost[w], cost[v] + 1);
            }
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
            int[] b = new int[n], c = new int[n];
            st = new StringTokenizer(br.readLine());
            int total = 0;
            for (int i = 0; i < n; i++) { b[i] = Integer.parseInt(st.nextToken()); total += cost[b[i]]; }
            st = new StringTokenizer(br.readLine());
            for (int i = 0; i < n; i++) c[i] = Integer.parseInt(st.nextToken());
            int cap = Math.min(k, total);
            long[] dp = new long[cap + 1];
            for (int i = 0; i < n; i++) {
                int w = cost[b[i]];
                for (int j = cap; j >= w; j--) dp[j] = Math.max(dp[j], dp[j - w] + c[i]);
            }
            out.append(dp[cap]).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1000² + n · 12n)',
        sc: 'O(12n)',
        why: 'Values only grow, so processing v in increasing order finalises cost[v] before it is used.',
      },
    ],
    edgeCases: ['k = 0: only bᵢ = 1 earns.', 'k larger than the total cost: take everything.', 'Coin totals reach 10⁹, so use long.'],
    related: ['cses-1636', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1610C',
    gist: 'Friend i has i dollars and is happy if at most aᵢ invited people are richer and at most bᵢ are poorer. Invite as many as possible with everyone happy.',
    example: '(1, 2), (2, 1), (1, 1) → 2.',
    intuition:
      'If you can invite m people, you can also invite m − 1, so binary search on m. To test a fixed m, go from the poorest friend upward and greedily take friend i when it fits: the c people already taken are all poorer, so you need bᵢ ≥ c, and the m − 1 − c still to come are all richer, so you need aᵢ ≥ m − 1 − c. Taking a friend as early as possible never hurts the later ones, so the greedy finds m people whenever any choice does.',
    pattern: { name: 'Binary search the answer with a greedy check', signals: ['Maximise a group size', 'Each member limits how many are above and below', 'Order is fixed'] },
    dryRun: {
      input: '(1, 2), (2, 1), (1, 1); test m = 2',
      steps: [
        { note: 'Friend 1: poorer 0 ≤ 2, richer 1 ≤ 1.', state: 'take, c = 1' },
        { note: 'Friend 2: poorer 1 ≤ 1, richer 0 ≤ 2.', state: 'take, c = 2' },
        { note: 'm = 3 fails at friend 2.', state: 'answer 2' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset',
        idea: 'Check each subset\u2019s happiness.',
        code: java`
// 2^n subsets, O(n) check each`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Binary search plus greedy',
        idea: 'lo = 1, hi = n; check(m) greedily counts friends that fit.',
        gain: 'O(n log n).',
        code: java`
import java.io.*;

public class Main {
    static int n;
    static int[] a, b;

    static boolean check(int m) {
        int c = 0;
        for (int i = 0; i < n && c < m; i++)
            if (b[i] >= c && a[i] >= m - 1 - c) c++;
        return c >= m;
    }

    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, ch = in.read();
        while (ch < '0') ch = in.read();
        while (ch >= '0') { r = r * 10 + ch - '0'; ch = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            n = nextInt();
            a = new int[n];
            b = new int[n];
            for (int i = 0; i < n; i++) { a[i] = nextInt(); b[i] = nextInt(); }
            int lo = 1, hi = n;
            while (lo < hi) {
                int mid = (lo + hi + 1) / 2;
                if (check(mid)) lo = mid; else hi = mid - 1;
            }
            out.append(lo).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One person alone is always happy, so the answer is at least 1.',
      },
    ],
    edgeCases: ['All limits 0: answer 1.', 'Stop the scan once m are taken.', 'aᵢ and bᵢ refer to invited people only.'],
    related: ['cf-1856C', '/t/binary-search'],
  },
  {
    id: 'cf-1555D',
    gist: 'Over the letters a, b and c, answer range queries: the fewest changes that leave the substring with no palindrome of length 2 or more.',
    example: 's = baacb, query [1, 5] → 2.',
    intuition:
      'No palindrome of length 2 means neighbours differ; none of length 3 means sᵢ ≠ sᵢ₊₂. With only three letters, every three in a row must be all different, which forces the string to repeat one of the 6 orderings of abc. So the answer to a query is the smallest number of mismatches against those 6 repeating patterns over the range. Prefix sums of mismatches per pattern answer each query in O(1).',
    pattern: { name: 'Few possible targets, prefix sums of mismatches', signals: ['Only a handful of valid final strings', 'Range queries', 'Count positions to change'] },
    dryRun: {
      input: 's = baacb, pattern bca repeated: b c a b c',
      steps: [
        { note: 'Compare b a a c b with b c a b c.', state: 'mismatch at 2, 4, 5' },
        { note: 'Pattern cba repeated: c b a c b → mismatches at 1, 2.', state: '2' },
        { note: 'Best over the 6 patterns.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check each pattern per query',
        idea: 'For each query, count mismatches against 6 patterns directly.',
        code: java`
for (int[] q : queries)
    for (String p : patterns)
        // count mismatches in s[l..r]`,
        tc: 'O(6 · n · m)',
        sc: 'O(1)',
        why: '2.4·10¹¹ steps at the limits.',
      },
      {
        level: 'optimal',
        name: 'Six prefix-sum arrays',
        idea: 'pre[p][i] = mismatches of s[0..i) against pattern p; answer = min over p of pre[p][r] − pre[p][l − 1].',
        gain: 'O(n) build, O(1) per query.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        String s = br.readLine().trim();
        String[] pats = {"abc", "acb", "bac", "bca", "cab", "cba"};
        int[][] pre = new int[6][n + 1];
        for (int p = 0; p < 6; p++)
            for (int i = 0; i < n; i++)
                pre[p][i + 1] = pre[p][i] + (s.charAt(i) != pats[p].charAt(i % 3) ? 1 : 0);
        StringBuilder out = new StringBuilder();
        while (m-- > 0) {
            st = new StringTokenizer(br.readLine());
            int l = Integer.parseInt(st.nextToken()), r = Integer.parseInt(st.nextToken());
            int best = Integer.MAX_VALUE;
            for (int p = 0; p < 6; p++) best = Math.min(best, pre[p][r] - pre[p][l - 1]);
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(6n + 6m)',
        sc: 'O(6n)',
        why: 'Patterns are aligned to the whole string, but shifting a pattern gives another of the six, so every alignment is covered.',
      },
    ],
    edgeCases: ['Length-1 substring: always 0.', 'Length-2 substring: 1 if the two letters match.', 'Queries are 1-indexed.'],
    related: ['/t/arrays-hashing', '/t/sliding-window'],
  },
];
