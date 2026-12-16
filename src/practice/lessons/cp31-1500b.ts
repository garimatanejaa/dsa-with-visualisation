import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1500, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1500_B: Lesson[] = [
  {
    id: 'cf-1646C',
    gist: 'A number is powerful if it is a power of two or a factorial. Write n as a sum of the fewest distinct powerful numbers.',
    example: 'n = 11 → 3: 6 + 4 + 1.',
    intuition:
      'Every n is a sum of distinct powers of two: its binary form, using popcount(n) terms. Factorials can sometimes do better, but there are very few that matter. Up to 10¹² only 3! through 14! are new (1 and 2 are already powers of two), which is 12 numbers. So try every subset of those factorials, 2¹² = 4096 choices. For each subset whose sum s fits, the rest n − s is written in binary. The answer is the smallest (subset size + popcount(n − s)). Powers of two and factorials 3! and up never coincide, so the terms stay distinct.',
    pattern: { name: 'Brute force the small set, greedy for the rest', signals: ['Two families of numbers, one tiny', 'Fewest distinct terms', 'Binary representation is the natural fallback'] },
    dryRun: {
      input: 'n = 240',
      steps: [
        { note: 'No factorials: popcount(240) = 4.', state: 'best 4' },
        { note: 'Use 120: rest 120 = 1111000₂, popcount 4, total 5.', state: 'best 4' },
        { note: 'Use 24 + 120: rest 96, popcount 2, total 4.', state: 'best 4' },
        { note: 'No subset gives fewer than 4.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search all powerful numbers',
        idea: 'Try combinations of all powers of two and factorials up to n, smallest size first.',
        code: java`
// Combinations of about 52 candidates: far too many once n is large.`,
        tc: 'Exponential in ~52',
        sc: 'O(52)',
        why: 'Only usable for small n, to test the faster idea.',
      },
      {
        level: 'optimal',
        name: 'Subsets of 12 factorials plus popcount',
        idea: 'For each subset of 3! … 14! with sum ≤ n, take size + bitCount(n − sum).',
        gain: '4096 · 12 steps per test.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        long[] fact = new long[12];
        long f = 2;
        for (int d = 3; d <= 14; d++) { f *= d; fact[d - 3] = f; }
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            int best = Long.bitCount(n);
            for (int mask = 1; mask < (1 << 12); mask++) {
                long sum = 0;
                for (int i = 0; i < 12; i++) if ((mask >> i & 1) == 1) sum += fact[i];
                if (sum > n) continue;
                best = Math.min(best, Integer.bitCount(mask) + Long.bitCount(n - sum));
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(2¹² · 12) per test',
        sc: 'O(1)',
        why: 'An answer always exists, so −1 is never printed.',
      },
    ],
    edgeCases: ['n a power of two: 1.', 'n a factorial: 1.', '1 is both 0! and 2⁰ but can be used only once.'],
    related: ['/t/recursion-backtracking', '/t/greedy'],
  },
  {
    id: 'cf-1486B',
    gist: 'Count integer points that minimise the total Manhattan distance to n houses.',
    example: 'Houses (0,0) and (2,0) → 3 points: (0,0), (1,0), (2,0).',
    intuition:
      'Manhattan distance splits into an x part and a y part that do not affect each other, so the best points form a rectangle: (best x values) × (best y values). On one axis, the sum of |x − xᵢ| is smallest at a median. With an odd number of houses the median is a single value. With an even number, every x between the two middle values ties. So the count on one axis is (upper middle − lower middle + 1), and the answer is the product of both axes.',
    pattern: { name: 'Median on each axis separately', signals: ['Minimise a sum of absolute distances', 'Manhattan metric splits by axis', 'Count all optimal points'] },
    dryRun: {
      input: 'Houses (1,0) (0,2) (2,3) (3,1)',
      steps: [
        { note: 'x sorted: 0 1 2 3, middles 1 and 2.', state: '2 choices' },
        { note: 'y sorted: 0 1 2 3, middles 1 and 2.', state: '2 choices' },
        { note: 'Product.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every point in the bounding box',
        idea: 'Compute the total distance at each integer point and count the minimum.',
        code: java`
for (long x = minX; x <= maxX; x++)
    for (long y = minY; y <= maxY; y++) {
        long d = 0;
        for (int i = 0; i < n; i++) d += Math.abs(x - hx[i]) + Math.abs(y - hy[i]);
        // track the minimum and how often it appears
    }`,
        tc: 'O(range² · n)',
        sc: 'O(1)',
        why: 'Coordinates go up to 10⁹.',
      },
      {
        level: 'optimal',
        name: 'Count the median range on each axis',
        idea: 'Sort x and y; multiply (x[n/2] − x[(n−1)/2] + 1) by the same for y.',
        gain: 'O(n log n).',
        code: java`
import java.io.*;
import java.util.*;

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
            long[] x = new long[n], y = new long[n];
            for (int i = 0; i < n; i++) { x[i] = nextInt(); y[i] = nextInt(); }
            Arrays.sort(x);
            Arrays.sort(y);
            long cx = x[n / 2] - x[(n - 1) / 2] + 1;
            long cy = y[n / 2] - y[(n - 1) / 2] + 1;
            out.append(cx * cy).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'For odd n both indices are the same middle, giving 1; the product can reach 10¹⁸, so use long.',
      },
    ],
    edgeCases: ['One house: 1 point.', 'All houses on one spot: 1 point.', 'Two far-apart houses: the whole box between them ties.'],
    related: ['cf-1520E', '/t/sorting'],
  },
  {
    id: 'cf-1466D',
    gist: 'Colour the edges of a weighted tree with k colours; each colour scores its best connected piece. Find the best total for every k from 1 to n − 1.',
    example: 'Weights 3 5 4 6 on path 2–1–3–4 → 18 22 25.',
    intuition:
      'With one colour the whole tree is one piece, worth the sum of all weights. Adding a colour lets you split off a piece, and the vertex where two colours meet is counted in both pieces. A vertex with degree d can be shared by at most d pieces, so it can be counted up to d − 1 extra times. Every step from k to k + 1 adds one extra copy of some vertex weight, and you can always pick it greedily. So list each vertex weight (degree − 1) times, sort from largest, and add them one by one.',
    pattern: { name: 'Count reuse opportunities, add the largest first', signals: ['Answer for every k', 'Each extra colour gives one more bonus', 'Bonuses come from vertex degrees'] },
    dryRun: {
      input: 'Weights 10 6 6 6, edges 1–2, 2–3, 4–1',
      steps: [
        { note: 'k = 1: total 28.', state: '28' },
        { note: 'Degrees: 1→2, 2→2, 3→1, 4→1. Extras: 10 once, 6 once.', state: 'extras 10 6' },
        { note: 'k = 2: 28 + 10 = 38.', state: '38' },
        { note: 'k = 3: 38 + 6 = 44.', state: '28 38 44' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'Try every edge colouring',
        idea: 'For each k, assign colours to edges in every way and score each colour\u2019s best component.',
        code: java`
// k^(n-1) colourings per k; each needs a component pass per colour.`,
        tc: 'O(kⁿ · n)',
        sc: 'O(n)',
        why: 'Only for tiny trees; useful to check the greedy.',
      },
      {
        level: 'optimal',
        name: 'Sort the extra copies',
        idea: 'Start from the weight sum; append weight w(v) for each v, (deg(v) − 1) times; sort descending and take prefix sums.',
        gain: 'O(n log n).',
        code: java`
import java.io.*;
import java.util.*;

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
            long[] w = new long[n + 1];
            long total = 0;
            for (int i = 1; i <= n; i++) { w[i] = nextInt(); total += w[i]; }
            int[] deg = new int[n + 1];
            for (int i = 0; i < n - 1; i++) { deg[nextInt()]++; deg[nextInt()]++; }
            long[] extra = new long[n - 2 >= 0 ? n - 2 : 0];
            int m = 0;
            for (int v = 1; v <= n; v++)
                for (int c = 1; c < deg[v]; c++) extra[m++] = w[v];
            Arrays.sort(extra, 0, m);
            StringBuilder line = new StringBuilder();
            line.append(total);
            for (int i = m - 1; i >= 0; i--) {
                total += extra[i];
                line.append(' ').append(total);
            }
            out.append(line).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'The degrees sum to 2(n − 1), so the extra list has exactly n − 2 entries, one per k from 2 to n − 1.',
      },
    ],
    edgeCases: ['n = 2: only k = 1, the total.', 'A star: the centre is reused for every new colour.', 'Weights can be 0; they still fill a slot.'],
    related: ['cses-1674', '/t/trees', '/t/greedy'],
  },
  {
    id: 'cf-1418C',
    gist: 'You and a friend alternate, friend first, each killing one or two bosses in order. The friend pays one point per hard boss. Minimise the points.',
    example: 'Bosses 1 1 1 1 0 → 2.',
    intuition:
      'The choice at each moment depends only on where we are and whose turn it is, so this is a small DP. Let f[i] be the fewest points needed from boss i onward when it is the friend\u2019s turn, and m[i] the same on your turn. The friend can take one boss (paying aᵢ) or two (paying aᵢ + aᵢ₊₁), handing the turn to you. You take one or two for free, handing it back. Fill from the end, answer f[0].',
    pattern: { name: 'Two-state DP: position and whose turn', signals: ['Players alternate', 'Each move takes one or two items', 'Only one player pays'] },
    dryRun: {
      input: 'Bosses 1 1 1 1 0',
      steps: [
        { note: 'Friend takes boss 1 alone: pays 1.', state: '1' },
        { note: 'You take bosses 2 and 3.', state: '1' },
        { note: 'Friend takes boss 4: pays 1.', state: '2' },
        { note: 'You take boss 5.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every sequence of moves',
        idea: 'Recursively try taking one or two bosses on each turn.',
        code: java`
static int go(int i, int who) {
    if (i >= n) return 0;
    int one = (who == 0 ? a[i] : 0) + go(i + 1, 1 - who);
    int two = i + 1 < n ? (who == 0 ? a[i] + a[i + 1] : 0) + go(i + 2, 1 - who) : Integer.MAX_VALUE;
    return Math.min(one, two);
}`,
        tc: 'O(2ⁿ)',
        sc: 'O(n)',
        why: 'Without memoisation the same (i, who) is solved again and again.',
      },
      {
        level: 'optimal',
        name: 'Bottom-up DP',
        idea: 'f[i] = min(aᵢ + m[i+1], aᵢ + aᵢ₊₁ + m[i+2]); m[i] = min(f[i+1], f[i+2]).',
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
            int[] a = new int[n + 2];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            int[] f = new int[n + 2], m = new int[n + 2];
            for (int i = n - 1; i >= 0; i--) {
                f[i] = a[i] + m[i + 1];
                m[i] = f[i + 1];
                if (i + 1 < n) {
                    f[i] = Math.min(f[i], a[i] + a[i + 1] + m[i + 2]);
                    m[i] = Math.min(m[i], f[i + 2]);
                }
            }
            out.append(f[0]).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Padding the arrays by two removes most bounds checks at the end.',
      },
    ],
    edgeCases: ['One hard boss: the friend must take it, 1.', 'All easy: 0.', 'Each player must take at least one boss per turn.'],
    related: ['cses-1633', '/t/dynamic-programming'],
  },
];
