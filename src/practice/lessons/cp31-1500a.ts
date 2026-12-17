import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1500, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1500_A: Lesson[] = [
  {
    id: 'cf-1915F',
    gist: 'People walk right at the same speed from aᵢ to bᵢ and stop there. Count pairs who ever stand at the same point.',
    example: 'Trips (2→3) and (1→4) → 1 greeting: the second walker catches up after the first has stopped at 3.',
    intuition:
      'Everyone moves at the same speed, so two moving people keep their gap and never meet while both walk. A meeting happens only when someone behind reaches a person who has already stopped. That needs the one behind to start further left and stop further right, so one trip contains the other: aⱼ < aᵢ and bᵢ < bⱼ. If neither contains the other, the one in front also stops in front, so they never meet. So count nested pairs. Sort by start; going from the rightmost start to the leftmost, count how many already-seen trips end before the current end. A Fenwick tree over ranks of b does each count in O(log n).',
    pattern: { name: 'Count nested intervals with sorting and a Fenwick tree', signals: ['Pairs of intervals where one contains the other', 'Same speed, so only order matters', 'n up to 2·10⁵'] },
    dryRun: {
      input: 'Trips (−10,10) (−5,5) (−12,12) (−13,13)',
      steps: [
        { note: 'Sort by start: −13, −12, −10, −5.', state: 'ends 13 12 10 5' },
        { note: 'From the right: end 5, nothing seen yet.', state: '0' },
        { note: 'End 10: one earlier end (5) is smaller.', state: '1' },
        { note: 'End 12: two smaller (5, 10).', state: '3' },
        { note: 'End 13: three smaller.', state: '6' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Check every pair for nesting',
        idea: 'Two people meet exactly when one trip contains the other.',
        code: java`
long count = 0;
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        if (a[j] < a[i] && b[i] < b[j]) count++;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sort by start, Fenwick tree over end ranks',
        idea: 'Walk starts from right to left; for each trip, add how many seen trips have a smaller end, then insert its end.',
        gain: 'O(n log n).',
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
            long[] a = new long[n], b = new long[n];
            for (int i = 0; i < n; i++) {
                in.nextToken(); a[i] = (long) in.nval;
                in.nextToken(); b[i] = (long) in.nval;
            }
            long[] ends = b.clone();
            Arrays.sort(ends);
            long[] packed = new long[n];
            for (int i = 0; i < n; i++) {
                int rank = Arrays.binarySearch(ends, b[i]) + 1;
                packed[i] = ((a[i] + 1_000_000_000L) << 20) | rank;
            }
            Arrays.sort(packed);
            int[] tree = new int[n + 1];
            long count = 0;
            for (int i = n - 1; i >= 0; i--) {
                int r = (int) (packed[i] & ((1 << 20) - 1));
                for (int k = r; k > 0; k -= k & -k) count += tree[k];
                for (int k = r; k <= n; k += k & -k) tree[k]++;
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Packing the shifted start and the end rank into one long lets a plain sort order the trips without objects.',
      },
    ],
    edgeCases: ['All trips disjoint: 0.', 'All endpoints are distinct, so no ties to break.', 'The count can reach about 2·10¹⁰, so use long.'],
    related: ['cses-1084', '/t/sorting'],
  },
  {
    id: 'cf-1872E',
    gist: 'Keep an array and a binary string. Queries flip the bits in a range, or ask for the XOR of all aᵢ whose bit equals g.',
    example: 'a = 1 2 3 4 5, s = 01000: XOR over 0s is 1⊕3⊕4⊕5 = 3; over 1s it is 2.',
    intuition:
      'Keep just two numbers: X₀, the XOR of values marked 0, and X₁, the XOR of values marked 1. Flipping a range [l, r] moves every value in it to the other group. XOR is its own inverse, so moving value v from group 0 to group 1 means X₀ ^= v and X₁ ^= v. The same thing happens for values moving the other way. So a flip changes both X₀ and X₁ by the XOR of the whole range, whatever the current bits are. That range XOR comes from a prefix XOR array in O(1).',
    pattern: { name: 'Prefix XOR plus a self-inverse update', signals: ['Range flip between two groups', 'Queries ask for a group XOR', 'XOR cancels itself'] },
    dryRun: {
      input: 'a = 1 2 3 4 5, s = 01000, then flip [2, 4]',
      steps: [
        { note: 'Start: X₀ = 1⊕3⊕4⊕5 = 3, X₁ = 2.', state: 'X₀ 3, X₁ 2' },
        { note: 'Range XOR of [2,4]: 2⊕3⊕4 = 5.', state: 'd = 5' },
        { note: 'Apply to both: X₀ = 3⊕5 = 6, X₁ = 2⊕5 = 7.', state: 'X₀ 6, X₁ 7' },
        { note: 'Check: s is now 00110, 0s are 1⊕2⊕5 = 6.', state: 'matches' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Flip and recompute',
        idea: 'Flip each bit in the range, and recompute the XOR on each question.',
        code: java`
if (type == 1) for (int i = l; i <= r; i++) s[i] ^= 1;
else {
    int x = 0;
    for (int i = 0; i < n; i++) if (s[i] == g) x ^= a[i];
}`,
        tc: 'O(n) per query',
        sc: 'O(n)',
        why: '10⁵ queries on 10⁵ elements.',
      },
      {
        level: 'optimal',
        name: 'Two totals and prefix XOR',
        idea: 'A flip does X₀ ^= d and X₁ ^= d with d = px[r] ⊕ px[l − 1]; a question prints X_g.',
        gain: 'O(1) per query.',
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

    static String nextWord() throws IOException {
        StringBuilder sb = new StringBuilder();
        int b = in.read();
        while (b <= ' ') b = in.read();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] px = new int[n + 1];
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { a[i] = nextInt(); px[i + 1] = px[i] ^ a[i]; }
            String s = nextWord();
            int[] x = new int[2];
            for (int i = 0; i < n; i++) x[s.charAt(i) - '0'] ^= a[i];
            int q = nextInt();
            while (q-- > 0) {
                if (nextInt() == 1) {
                    int l = nextInt(), r = nextInt();
                    int d = px[r] ^ px[l - 1];
                    x[0] ^= d;
                    x[1] ^= d;
                } else {
                    out.append(x[nextInt()]).append('\n');
                }
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + q)',
        sc: 'O(n)',
        why: 'The bits themselves are never stored after the start, because a flip affects both totals the same way.',
      },
    ],
    edgeCases: ['Asking for a group that is empty gives 0, which the totals already hold.', 'Flipping the same range twice cancels out.', 'Values fit in int; XOR never grows past 2³⁰.'],
    related: ['cses-1646', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1795C',
    gist: 'Taster i drinks min(remaining, bᵢ) from sort i, then sort i − 1, and so on down to sort 1. How much does each taster drink in total?',
    example: 'a = 10 20 15, b = 9 8 6 → 9 9 12.',
    intuition:
      'Turn it around and follow one tea sort. Sort i is visited by tasters i, i + 1, i + 2, … in that order, each taking up to their b. With prefix sums of b, binary search finds the first taster j whose cumulative demand from i would exceed aᵢ. Tasters i … j − 1 each drink their full b from this sort, and taster j drinks whatever is left. Record "+1 full drink" for the range [i, j − 1] with a difference array, and add the leftover to taster j separately. At the end, taster k drinks (number of full drinks) · b_k plus their leftovers.',
    pattern: { name: 'Prefix sums, binary search and a difference array', signals: ['Each source serves a run of consumers in order', 'Consumers take up to a fixed amount', 'Total per consumer at the end'] },
    dryRun: {
      input: 'a = 13 8 5 4, b = 3 4 2 1',
      steps: [
        { note: 'Prefix of b: 0 3 7 9 10.', state: 'pre' },
        { note: 'Sort 1 (13): tasters 1–4 need 10 in total, all full.', state: 'full [1,4]' },
        { note: 'Sort 2 (8): tasters 2–4 need 7, all full; 1 left over unused.', state: 'full [2,4]' },
        { note: 'Sort 3 (5): tasters 3–4 need 3, full. Sort 4 (4): taster 4 full.', state: 'full drinks 1 2 3 4' },
        { note: 'Full drinks per taster: 1, 2, 3, 4. Totals 1·3, 2·4, 3·2, 4·1.', state: '3 8 6 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every step',
        idea: 'For each step, move every taster and pour.',
        code: java`
for (int step = 0; step < n; step++)
    for (int i = step; i < n; i++) {
        int j = i - step;
        long take = Math.min(a[j], b[i]);
        a[j] -= take;
        drank[i] += take;
    }`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Per sort: binary search the cut-off taster',
        idea: 'For sort i, find the last j with pre[j] − pre[i] ≤ aᵢ. Tasters i … j − 1 drink fully; taster j gets the remainder.',
        gain: 'O(n log n).',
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
            long[] a = new long[n], b = new long[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            for (int i = 0; i < n; i++) b[i] = nextInt();
            long[] pre = new long[n + 1];
            for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + b[i];
            long[] full = new long[n + 1], extra = new long[n + 1];
            for (int i = 0; i < n; i++) {
                int lo = i, hi = n;
                while (lo < hi) {
                    int mid = (lo + hi + 1) >>> 1;
                    if (pre[mid] - pre[i] <= a[i]) lo = mid; else hi = mid - 1;
                }
                full[i]++;
                full[lo]--;
                if (lo < n) extra[lo] += a[i] - (pre[lo] - pre[i]);
            }
            StringBuilder line = new StringBuilder();
            long run = 0;
            for (int i = 0; i < n; i++) {
                run += full[i];
                line.append(run * b[i] + extra[i]).append(' ');
            }
            out.append(line.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'pre[i] − pre[i] = 0 ≤ aᵢ, so lo never drops below i.',
      },
    ],
    edgeCases: ['A sort large enough for everyone: all later tasters drink fully.', 'A sort smaller than its own taster: that taster gets the whole sort as leftover.', 'Totals reach 2·10¹⁴; use long.'],
    related: ['cses-1646', '/t/binary-search', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1673C',
    gist: 'Count the ways to write n as an unordered sum of palindromic numbers, modulo 10⁹ + 7.',
    example: 'n = 5 → 7: every partition of 5, since 1 to 5 are all palindromes.',
    intuition:
      'Unordered sums of allowed parts are the classic coin change count. The coins are the palindromes up to 4·10⁴, and there are only 498 of them. Process coins one at a time: for each coin p, ways[v] += ways[v − p] for v from p upward. Handling coins in an outer loop means each multiset is counted once, in a fixed coin order. Since every test shares the same coins, build the table once and answer each n in O(1).',
    pattern: { name: 'Unbounded coin change, counting combinations', signals: ['Sum of parts from a fixed set', 'Order does not matter', 'Many queries with a shared limit'] },
    viz: 'dp-table',
    dryRun: {
      input: 'n = 5, coins 1 2 3 4 5',
      steps: [
        { note: 'Coin 1: ways = 1 1 1 1 1 1.', state: 'one way each' },
        { note: 'Coin 2: ways = 1 1 2 2 3 3.', state: 'after 2' },
        { note: 'Coin 3: ways = 1 1 2 3 4 5.', state: 'after 3' },
        { note: 'Coins 4 and 5 add 1 each at 5.', state: 'ways[5] = 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursive choice per coin',
        idea: 'For each coin decide how many copies to use, recursing on the rest.',
        code: java`
static long ways(int i, int left) {
    if (left == 0) return 1;
    if (i < 0) return 0;
    long c = ways(i - 1, left);
    if (pal[i] <= left) c += ways(i, left - pal[i]);
    return c % MOD;
}`,
        tc: 'Exponential without memoisation',
        sc: 'O(n)',
        why: 'Fine for tiny n; repeats work for every test.',
      },
      {
        level: 'optimal',
        name: 'One coin-change table for all tests',
        idea: 'List palindromes up to 40000, fill ways[] coin by coin, then answer each test by lookup.',
        gain: 'About 498 · 4·10⁴ ≈ 2·10⁷ steps, once.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final int MAX = 40000;
        final long MOD = 1_000_000_007L;
        long[] ways = new long[MAX + 1];
        ways[0] = 1;
        for (int p = 1; p <= MAX; p++) {
            String s = Integer.toString(p);
            if (!new StringBuilder(s).reverse().toString().equals(s)) continue;
            for (int v = p; v <= MAX; v++) ways[v] = (ways[v] + ways[v - p]) % MOD;
        }
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) out.append(ways[Integer.parseInt(br.readLine().trim())]).append('\n');
        System.out.print(out);
    }
}`,
        tc: 'O(P · MAX + t)',
        sc: 'O(MAX)',
        why: 'Looping v upward lets a coin be reused, which is what an unbounded count needs.',
      },
    ],
    edgeCases: ['n = 1: one way.', 'Order never matters: 3 + 1 + 1 equals 1 + 3 + 1.', 'Take the modulus at every addition.'],
    related: ['cses-1636', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1659C',
    gist: 'From a capital at 0, conquer kingdoms at x₁ < … < xₙ in order. Conquering costs b per unit of distance from the capital; moving the capital to a conquered kingdom costs a per unit. Minimise the total.',
    example: 'x = 10 15, a = 9, b = 3 → 75: conquer both from 0 (30 + 45).',
    intuition:
      'You always conquer left to right, and moving the capital only makes sense forward. Suppose the capital ends up at xₖ. Getting there by hopping kingdom by kingdom costs a·xₖ, and conquering x₁ … xₖ along the way costs b·xₖ, since each conquest spans one gap. Every kingdom after k is then conquered from xₖ, costing b·(xⱼ − xₖ). So the cost for a chosen k is (a + b)·xₖ + b·(sum of xⱼ for j > k − (n − k)·xₖ). Try every k from 0 to n with a suffix sum and take the minimum.',
    pattern: { name: 'Pick the final position, cost splits into prefix and suffix', signals: ['Move a base forward along a line', 'Costs are linear in distance', 'Choose where to stop moving'] },
    dryRun: {
      input: 'x = 3 5 12 13 21, a = 2, b = 7',
      steps: [
        { note: 'k = 0: b · (3 + 5 + 12 + 13 + 21) = 7 · 54.', state: '378' },
        { note: 'k = 1: 9·3 + 7·(51 − 4·3) = 27 + 273.', state: '300' },
        { note: 'k = 3: 9·12 + 7·(34 − 2·12) = 108 + 70.', state: '178' },
        { note: 'k = 4: 9·13 + 7·(21 − 13) = 117 + 56.', state: '173' },
        { note: 'k = 5: 9·21 = 189. Minimum is 173.', state: '173' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Shortest path over (capital, conquered) states',
        idea: 'Dijkstra on states (capital index, number conquered) with both moves as edges.',
        code: java`
// state (c, k): conquer next costs b * (x[k+1] - x[c]); move to c2 <= k costs a * |x[c] - x[c2]|.`,
        tc: 'O(n² log n)',
        sc: 'O(n²)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Try every final capital',
        idea: 'cost(k) = (a + b)·xₖ + b·(suffix[k + 1] − (n − k)·xₖ), with x₀ = 0.',
        gain: 'O(n) after a suffix sum.',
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
            long a = nextInt(), b = nextInt();
            long[] x = new long[n + 1];
            for (int i = 1; i <= n; i++) x[i] = nextInt();
            long[] suf = new long[n + 2];
            for (int i = n; i >= 1; i--) suf[i] = suf[i + 1] + x[i];
            long best = Long.MAX_VALUE;
            for (int k = 0; k <= n; k++) {
                long cost = (a + b) * x[k] + b * (suf[k + 1] - (n - k) * x[k]);
                best = Math.min(best, cost);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'b times the suffix sum can reach 2·10¹⁸, still inside a long.',
      },
    ],
    edgeCases: ['k = 0: never move, conquer all from 0.', 'Huge a: moving is never worth it.', 'Small a: move the capital along to the end.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
];
