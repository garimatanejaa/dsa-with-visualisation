import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1100, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1100_B: Lesson[] = [
  {
    id: 'cf-1873E',
    gist: 'Columns of coral have heights aᵢ. Pick a tank height h, fill every column up to h with water, and use at most x units. Find the largest h.',
    example: 'a = 3 1 2 4 6 2 5, x = 9 → 4.',
    intuition:
      'Water needed is Σ max(0, h − aᵢ). Raising h never reduces that sum, so the heights that work form a prefix 1, 2, …, H. Whenever "works / does not work" flips exactly once as you move a number up, binary search on the answer finds the flip point in about 31 checks.',
    pattern: { name: 'Binary search on the answer (monotone check)', signals: ['Maximise a value under a budget', 'Cost grows as the value grows', 'Answer range up to about 2·10⁹'] },
    dryRun: {
      input: 'a = 3 1 2 4 6 2 5, x = 9',
      steps: [
        { note: 'Range [1, 6 + 9]. Try h = 8: water 5+7+6+4+2+6+3 = 33.', state: '33 > 9, too high → hi = 7' },
        { note: 'Try h = 4: water 1+3+2+0+0+2+0 = 8.', state: '8 ≤ 9 → lo = 4' },
        { note: 'Try h = 5: water 2+4+3+1+0+3+0 = 13.', state: '13 > 9 → hi = 4' },
        { note: 'lo = hi.', state: 'answer 4' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Raise h one step at a time',
        idea: 'Start at h = 1 and keep going while h + 1 still fits in x.',
        code: java`
long maxHeight(long[] a, long x) {
    long h = 1;
    while (water(a, h + 1) <= x) h++;
    return h;
}
long water(long[] a, long h) {
    long s = 0;
    for (long v : a) s += Math.max(0, h - v);
    return s;
}`,
        tc: 'O(n · answer), answer up to 2·10⁹',
        sc: 'O(1)',
        why: 'Each step re-adds n terms, and h can climb billions of times.',
      },
      {
        level: 'optimal',
        name: 'Binary search on h',
        idea: 'Search h in [1, max(a) + x]. The upper end is safe because even the tallest column needs no water there and one column alone could use all x.',
        gain: 'From billions of checks to about 31, each O(n).',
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
            int n = Integer.parseInt(st.nextToken());
            long x = Long.parseLong(st.nextToken());
            long[] a = new long[n];
            st = new StringTokenizer(br.readLine());
            long mx = 0;
            for (int i = 0; i < n; i++) { a[i] = Long.parseLong(st.nextToken()); mx = Math.max(mx, a[i]); }
            long lo = 1, hi = mx + x;
            while (lo < hi) {
                long mid = (lo + hi + 1) / 2;
                long need = 0;
                for (long v : a) {
                    if (mid > v) need += mid - v;
                    if (need > x) break;
                }
                if (need <= x) lo = mid; else hi = mid - 1;
            }
            out.append(lo).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log(max a + x))',
        sc: 'O(n)',
        why: 'Breaking early once need passes x also keeps the sum inside long.',
      },
    ],
    edgeCases: ['One column: the answer is a₁ + x.', 'Use long: h can pass 2·10⁹ and the water sum can be huge before the early break.', 'Use mid = (lo + hi + 1) / 2 when moving lo up, or the loop never ends.'],
    related: ['cf-1850E', 'cses-1620', '/t/binary-search'],
  },
  {
    id: 'cf-1869B',
    gist: 'Cities on a grid; flying between two "major" cities is free, any other flight costs the Manhattan distance. Find the cheapest way from city a to city b.',
    example: 'From a city far from everything, the answer is min(direct, walk to nearest major + walk from nearest major to b).',
    intuition:
      'Manhattan distance obeys the triangle inequality, so stopping at an ordinary city never helps. A route either goes straight from a to b, or uses the free network: pay to reach the closest major city to a, jump for free, then pay from the closest major city to b. If a or b is itself major, its part costs 0 automatically.',
    pattern: { name: 'Shortcut through a free hub', signals: ['A group of nodes connected at zero cost', 'Distances obey the triangle inequality', 'Full shortest path would be O(n²) edges'] },
    dryRun: {
      input: 'majors (0,0), (1,−2); a = (−2,1), b = (2,−2)',
      steps: [
        { note: 'Direct a → b.', state: '|−2−2| + |1+2| = 7' },
        { note: 'Nearest major to a: (0,0) at 3.', state: 'da = 3' },
        { note: 'Nearest major to b: (1,−2) at 1.', state: 'db = 1' },
        { note: 'Take the smaller.', state: 'min(7, 3 + 1) = 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Dijkstra on the complete graph',
        idea: 'Every pair of cities is an edge with cost 0 or Manhattan distance. Run O(n²) Dijkstra from a.',
        code: java`
long shortest(long[][] p, int k, int a, int b) {
    int n = p.length;
    long[] d = new long[n];
    Arrays.fill(d, Long.MAX_VALUE);
    boolean[] done = new boolean[n];
    d[a] = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i;
        done[u] = true;
        for (int v = 0; v < n; v++) {
            long c = (u < k && v < k) ? 0 : Math.abs(p[u][0] - p[v][0]) + Math.abs(p[u][1] - p[v][1]);
            d[v] = Math.min(d[v], d[u] + c);
        }
    }
    return d[b];
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'With n = 2·10⁵ that is 4·10¹⁰ edge checks.',
      },
      {
        level: 'optimal',
        name: 'Direct vs. via the nearest majors',
        idea: 'Compute the direct cost, and if k > 0, the cheapest major for a plus the cheapest major for b. Print the smaller.',
        gain: 'The triangle inequality removes every route except two, so one scan is enough.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int t = (int) next(in);
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = (int) next(in), k = (int) next(in), a = (int) next(in) - 1, b = (int) next(in) - 1;
            long[] x = new long[n], y = new long[n];
            for (int i = 0; i < n; i++) { x[i] = next(in); y[i] = next(in); }
            long best = Math.abs(x[a] - x[b]) + Math.abs(y[a] - y[b]);
            if (k > 0) {
                long da = Long.MAX_VALUE, db = Long.MAX_VALUE;
                for (int i = 0; i < k; i++) {
                    da = Math.min(da, Math.abs(x[a] - x[i]) + Math.abs(y[a] - y[i]));
                    db = Math.min(db, Math.abs(x[b] - x[i]) + Math.abs(y[b] - y[i]));
                }
                best = Math.min(best, da + db);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }

    static long next(DataInputStream in) throws IOException {
        int c = in.read();
        while (c != '-' && (c < '0' || c > '9')) c = in.read();
        boolean neg = c == '-';
        if (neg) c = in.read();
        long r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return neg ? -r : r;
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Coordinates reach ±10⁹, so distances reach 4·10⁹: use long.',
      },
    ],
    edgeCases: ['k = 0: only the direct flight exists.', 'a or b is major: its nearest-major distance is 0.', 'Negative coordinates: the reader has to handle a minus sign.'],
    related: ['cses-1671', '/t/graphs', '/t/greedy'],
  },
  {
    id: 'cf-1850E',
    gist: 'Each square picture of side sᵢ gets a cardboard border of width w on every side. The total cardboard area is exactly c. Find w.',
    example: 's = 3 2 1, c = 50 → w = 1 (5² + 4² + 3² = 50).',
    intuition:
      'Total area Σ (sᵢ + 2w)² grows strictly as w grows, so exactly one w hits c and binary search finds it. The real trap is overflow: with c up to 10¹⁸, adding squares for a too-large w blows past long. Stop adding as soon as the running total passes c.',
    pattern: { name: 'Binary search on the answer with overflow guard', signals: ['Strictly increasing function of the unknown', 'Target up to 10¹⁸', 'A sum of squares'] },
    dryRun: {
      input: 's = 3 2 1, c = 50',
      steps: [
        { note: 'w = 2: 7² + 6² + 5² = 110.', state: '110 > 50 → go lower' },
        { note: 'w = 1: 5² + 4² + 3² = 50.', state: '50 = c → answer 1' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Try w = 1, 2, 3, …',
        idea: 'Compute the total for each w until it equals c.',
        code: java`
long findW(long[] s, long c) {
    for (long w = 1; ; w++) {
        long total = 0;
        for (long v : s) total += (v + 2 * w) * (v + 2 * w);
        if (total == c) return w;
    }
}`,
        tc: 'O(n · w), w up to about 5·10⁸',
        sc: 'O(1)',
        why: 'Far too many steps for large c.',
      },
      {
        level: 'optimal',
        name: 'Binary search with early stop',
        idea: 'Search w in [1, 10⁹]. For each mid, add squares and stop once the total passes c, then move lo or hi.',
        gain: 'About 30 checks, and the early stop keeps every partial sum under about 2·10¹⁸, which fits in long.',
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
            int n = Integer.parseInt(st.nextToken());
            long c = Long.parseLong(st.nextToken());
            long[] s = new long[n];
            st = new StringTokenizer(br.readLine());
            for (int i = 0; i < n; i++) s[i] = Long.parseLong(st.nextToken());
            long lo = 1, hi = 1_000_000_000L;
            while (lo < hi) {
                long mid = (lo + hi + 1) / 2;
                if (fits(s, mid, c)) lo = mid; else hi = mid - 1;
            }
            out.append(lo).append('\n');
        }
        System.out.print(out);
    }

    static boolean fits(long[] s, long w, long c) {
        long total = 0;
        for (long v : s) {
            long side = v + 2 * w;
            if (side > 1_100_000_000L) return false;
            total += side * side;
            if (total > c) return false;
        }
        return true;
    }
}`,
        tc: 'O(n log 10⁹)',
        sc: 'O(n)',
        why: 'A side above about 1.1·10⁹ already has a square above 10¹⁸, so it is rejected before multiplying.',
      },
    ],
    edgeCases: ['One picture: w = (√c − s) / 2.', 'Overflow: check before adding, not after.', 'The answer is guaranteed to exist, so the largest w with total ≤ c is the exact one.'],
    related: ['cf-1873E', 'cses-1620', '/t/binary-search'],
  },
  {
    id: 'cf-1842B',
    gist: 'Three stacks of books. Reading the top book ORs its rating into your knowledge (starting at 0). Can you stop with knowledge exactly x?',
    example: 'x = 7 and the first books of the stacks give bits 1, 4 and 2 → Yes.',
    intuition:
      'OR only ever adds bits. A book with any bit outside x would ruin the result forever, so you can never read it, and that also blocks every book under it in that stack. Every other book is harmless: it adds only bits that x has. So from each stack, read greedily from the top until the first "bad" book. Reading more good books only helps, so the greedy collection is the best possible. Check whether it equals x.',
    pattern: { name: 'Bitmask: keep only submasks of the target', signals: ['Bitwise OR that only grows', 'Must reach a value exactly', 'Items taken in order from the top'] },
    dryRun: {
      input: 'x = 2; stacks 3 2 3 4 5 / 5 4 3 2 1 / 3 3 5 7 9',
      steps: [
        { note: 'Stack 1: 3 has bit 1, which x lacks.', state: 'stop at once' },
        { note: 'Stack 2: 5 has bit 4.', state: 'stop at once' },
        { note: 'Stack 3: 3 has bit 1.', state: 'stop at once' },
        { note: 'Knowledge stays 0.', state: '0 ≠ 2 → No' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every prefix of each stack',
        idea: 'For every (i, j, l) of books read from the three stacks, OR the prefixes and compare with x.',
        code: java`
boolean can(int[][] st, int x) {
    int n = st[0].length;
    for (int i = 0; i <= n; i++)
        for (int j = 0; j <= n; j++)
            for (int l = 0; l <= n; l++) {
                int cur = 0;
                for (int p = 0; p < i; p++) cur |= st[0][p];
                for (int p = 0; p < j; p++) cur |= st[1][p];
                for (int p = 0; p < l; p++) cur |= st[2][p];
                if (cur == x) return true;
            }
    return false;
}`,
        tc: 'O(n⁴)',
        sc: 'O(1)',
        why: 'Correct, but n = 10⁵ makes it hopeless.',
      },
      {
        level: 'better',
        name: 'Prefix ORs, still all triples',
        idea: 'Precompute the prefix OR of each stack, so each triple costs O(1).',
        gain: 'O(n³): the inner loops vanish, but triples remain.',
        code: java`
// pre[s][i] = OR of the first i books of stack s
// for every (i, j, l): if ((pre[0][i] | pre[1][j] | pre[2][l]) == x) return true;`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'The number of triples is still the problem.',
      },
      {
        level: 'optimal',
        name: 'Greedy: read every safe book',
        idea: 'For each stack, OR books from the top while (book | x) == x; stop at the first book that is not a submask of x. Answer Yes if the result is x.',
        gain: 'Reading a safe book never hurts, so the one greedy choice dominates every triple.',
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
            int n = Integer.parseInt(st.nextToken());
            int x = Integer.parseInt(st.nextToken());
            int cur = 0;
            for (int s = 0; s < 3; s++) {
                st = new StringTokenizer(br.readLine());
                boolean blocked = false;
                for (int i = 0; i < n; i++) {
                    int v = Integer.parseInt(st.nextToken());
                    if (blocked) continue;
                    if ((v | x) != x) blocked = true;
                    else cur |= v;
                }
            }
            out.append(cur == x ? "Yes" : "No").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Each book is looked at once.',
      },
    ],
    edgeCases: ['x = 0: reading nothing works, so always Yes.', 'Keep reading tokens after a stack is blocked, or the next line is misread.', 'A bad book at the very top blocks that whole stack.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1827A',
    gist: 'Count the rearrangements of a (distinct values) where every aᵢ is strictly greater than bᵢ, modulo 10⁹ + 7.',
    example: 'a = 9 6 8 4 5 2, b = 4 1 5 6 3 1 → 32.',
    intuition:
      'Fill positions in order of b from largest to smallest. For the largest b, the choices are the values of a above it. For the next b, every value above the first b is also above this one, and exactly one has been used, so the choices are (count above it) − 1. In general the i-th position in this order has (count of a above bᵢ) − i choices, independent of which values were picked earlier. Multiply them; if any factor is ≤ 0, the answer is 0.',
    pattern: { name: 'Count choices in a smart order (multiplication rule)', signals: ['Count permutations with per-position limits', 'Limits are nested: "greater than" thresholds', 'Answer modulo 10⁹ + 7'] },
    dryRun: {
      input: 'a = 9 6 8 4 5 2, b sorted down = 6 5 4 3 1 1',
      steps: [
        { note: 'b = 6: values above are 8, 9.', state: '2 − 0 = 2' },
        { note: 'b = 5: above are 6, 8, 9.', state: '3 − 1 = 2' },
        { note: 'b = 4: above are 5, 6, 8, 9.', state: '4 − 2 = 2' },
        { note: 'b = 3: above are 4, 5, 6, 8, 9.', state: '5 − 3 = 2' },
        { note: 'b = 1 twice: 6 above each.', state: '6 − 4 = 2, 6 − 5 = 1' },
        { note: 'Multiply.', state: '2·2·2·2·2·1 = 32' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every permutation',
        idea: 'Generate all n! orders of a and count those that beat b everywhere.',
        code: java`
long count(int[] a, int[] b, int pos, boolean[] used) {
    if (pos == a.length) return 1;
    long ways = 0;
    for (int i = 0; i < a.length; i++)
        if (!used[i] && a[i] > b[pos]) {
            used[i] = true;
            ways += count(a, b, pos + 1, used);
            used[i] = false;
        }
    return ways;
}`,
        tc: 'O(n!)',
        sc: 'O(n)',
        why: 'Only works for n up to about 10.',
      },
      {
        level: 'optimal',
        name: 'Sort both, two pointers, multiply',
        idea: 'Sort a ascending and b descending. A pointer on a moves left as b shrinks, counting values above the current b. Multiply (count − i) for each i.',
        gain: 'Choosing in descending b order makes each step\'s choice count independent of earlier picks.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            int[] a = read(br, n), b = read(br, n);
            Arrays.sort(a);
            Arrays.sort(b);
            long ans = 1;
            int p = n;
            for (int i = 0; i < n; i++) {
                int v = b[n - 1 - i];
                while (p > 0 && a[p - 1] > v) p--;
                long choices = (n - p) - i;
                if (choices <= 0) { ans = 0; break; }
                ans = ans * choices % MOD;
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }

    static int[] read(BufferedReader br, int n) throws IOException {
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] r = new int[n];
        for (int i = 0; i < n; i++) r[i] = Integer.parseInt(st.nextToken());
        return r;
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates; the pointer only moves one way.',
      },
    ],
    edgeCases: ['Some b is at least every a: answer 0.', 'Equal values in b: each still loses one choice to the earlier pick.', 'Take the product modulo 10⁹ + 7 at every step.'],
    related: ['cf-1859B', 'cses-1090', '/t/sorting'],
  },
];
