import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static long nextLong() throws IOException {
        int b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        long r = 0;
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return neg ? -r : r;
    }`;

const LICHAO = java`
    // Li Chao tree over x = 0..N. Each node keeps the one line that wins at its middle x.
    static int N;
    static long[] K, Bv;
    static boolean[] has;

    static long f(long k, long b, long x) { return k * x + b; }

    // Put line (k, b) into the node covering [l, r].
    static void push(int node, int l, int r, long k, long b) {
        while (true) {
            if (!has[node]) { has[node] = true; K[node] = k; Bv[node] = b; return; }
            int mid = (l + r) >> 1;
            boolean leftBetter = f(k, b, l) > f(K[node], Bv[node], l);
            boolean midBetter = f(k, b, mid) > f(K[node], Bv[node], mid);
            if (midBetter) {                        // the new line takes the node, the old one moves down
                long t = K[node]; K[node] = k; k = t;
                t = Bv[node]; Bv[node] = b; b = t;
            }
            if (l == r) return;
            // the loser can only still win on one side: the side where the winner changes
            if (leftBetter != midBetter) { node = 2 * node; r = mid; }
            else { node = 2 * node + 1; l = mid + 1; }
        }
    }

    // Put the line only on x in [ql, qr]: split into O(log N) whole nodes.
    static void insert(int node, int l, int r, int ql, int qr, long k, long b) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) { push(node, l, r, k, b); return; }
        int mid = (l + r) >> 1;
        insert(2 * node, l, mid, ql, qr, k, b);
        insert(2 * node + 1, mid + 1, r, ql, qr, k, b);
    }

    // Best value at x: check every node on the root-to-leaf path.
    static long query(int x) {
        int node = 1, l = 0, r = N;
        long best = Long.MIN_VALUE;
        while (true) {
            if (has[node]) best = Math.max(best, f(K[node], Bv[node], x));
            if (l == r) return best;
            int mid = (l + r) >> 1;
            if (x <= mid) { node = 2 * node; r = mid; } else { node = 2 * node + 1; l = mid + 1; }
        }
    }

    static void init(int maxX) {
        N = maxX;
        K = new long[4 * (N + 1)];
        Bv = new long[4 * (N + 1)];
        has = new boolean[4 * (N + 1)];
    }`;

export const GEOM_B: Lesson[] = [
  {
    id: 'cses-3410',
    gist: 'Points arrive one at a time. After each one, print the largest Manhattan distance between any two points seen so far.',
    example: 'After (1,1) and (3,2) the answer is 2 + 1 = 3. Adding (2,4) makes it 4, the distance from (1,1) to (2,4).',
    intuition:
      '|x1 − x2| + |y1 − y2| looks like it needs a case split, but rotate the plane 45°: with u = x + y and v = x − y, the Manhattan distance equals max(|u1 − u2|, |v1 − v2|). So the farthest pair is just the biggest spread of u or the biggest spread of v. Spreads only need the running minimum and maximum, which update in O(1) per new point.',
    pattern: { name: 'Rotate 45°: Manhattan becomes Chebyshev', signals: ['Maximum or minimum Manhattan distance', 'Absolute values of x and y added together', 'Points arriving online with a running answer'] },
    dryRun: {
      input: '(1,1) (3,2) (2,4) (2,1) (4,5)',
      steps: [
        { note: '(1,1): u = 2, v = 0. One point, answer 0.', state: 'u 2..2, v 0..0 → 0' },
        { note: '(3,2): u = 5, v = 1. Spreads 3 and 1.', state: 'u 2..5, v 0..1 → 3' },
        { note: '(2,4): u = 6, v = −2. Spreads 4 and 3.', state: 'u 2..6, v −2..1 → 4' },
        { note: '(2,1): u = 3, v = 1. Nothing moves.', state: '→ 4' },
        { note: '(4,5): u = 9, v = −1. u spread is 9 − 2.', state: 'u 2..9 → 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare each new point with all old ones',
        idea: 'Keep the best distance so far and update it against every earlier point.',
        code: java`
for (int i = 0; i < n; i++) {
    for (int j = 0; j < i; j++)
        best = Math.max(best, Math.abs(x[i] - x[j]) + Math.abs(y[i] - y[j]));
    sb.append(best).append('\n');
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '2·10^10 steps for n = 2·10^5.',
      },
      {
        level: 'better',
        name: 'Four sign patterns',
        idea: 'Manhattan distance is the max over (±x ±y) differences. Track max and min of x + y and x − y separately for each of the four signs.',
        code: java`
// |dx| + |dy| = max(sx·dx + sy·dy) over signs sx, sy in {−1, +1}
for (int s = 0; s < 4; s++) { long val = sx[s] * x + sy[s] * y; mx[s] = Math.max(mx[s], val); }
best = max over s of (mx[s] + mx[3 - s]);`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Correct and fast, but four patterns hide the simple picture.',
        gain: 'From O(n²) to O(n) by removing the absolute values.',
      },
      {
        level: 'optimal',
        name: 'Running min and max of u = x + y and v = x − y',
        idea: 'Answer = max(maxU − minU, maxV − minV) after each point.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long minU = Long.MAX_VALUE, maxU = Long.MIN_VALUE, minV = Long.MAX_VALUE, maxV = Long.MIN_VALUE;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            long x = nextLong(), y = nextLong();
            long u = x + y, v = x - y;
            minU = Math.min(minU, u); maxU = Math.max(maxU, u);
            minV = Math.min(minV, v); maxV = Math.max(maxV, v);
            sb.append(Math.max(maxU - minU, maxV - minV)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1) besides the output',
        why: 'Each point updates four numbers.',
        gain: 'Same speed as the four-sign version, with two numbers to think about instead of four patterns.',
      },
    ],
    edgeCases: [
      'One point: the answer is 0, and the min and max are the same value.',
      'Coordinates up to 10^9 make u up to 2·10^9, so use long.',
      'The farthest pair may switch from the u spread to the v spread as points arrive; take the max every time.',
    ],
    related: ['cses-3411', 'cses-2194', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3411',
    gist: 'Add up the Manhattan distance over every pair of points.',
    example: 'For (1,1), (3,2), (2,4), (2,1), (4,5) the total over all 10 pairs is 36.',
    intuition:
      'The x part and the y part add up separately, so solve one dimension and do it twice. In one dimension, sort the values. The i-th smallest value is the bigger one in i pairs and the smaller one in n − 1 − i pairs, so it contributes value · (2i − n + 1). One sort and one pass give the sum.',
    pattern: { name: 'Sum over pairs by contribution', signals: ['Sum of |a_i − a_j| over all pairs', 'Separable distance (Manhattan)', 'Sort, then count how often each value is added and subtracted'] },
    dryRun: {
      input: 'xs = 1 3 2 2 4, ys = 1 2 4 1 5',
      steps: [
        { note: 'Sorted xs 1 2 2 3 4, weights 2i − n + 1 = −4 −2 0 2 4.', state: '−4 − 4 + 0 + 6 + 16 = 14' },
        { note: 'Sorted ys 1 1 2 4 5, same weights.', state: '−4 − 2 + 0 + 8 + 20 = 22' },
        { note: 'Add the two dimensions.', state: '36' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair',
        idea: 'Two loops.',
        code: java`
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
        sum += Math.abs(x[i] - x[j]) + Math.abs(y[i] - y[j]);`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Too slow for 2·10^5 points, and the total can overflow long.',
      },
      {
        level: 'better',
        name: 'Sort and prefix sums',
        idea: 'After sorting, a[i] minus each smaller value is a[i]·i − prefix(i).',
        code: java`
long pre = 0;
for (int i = 0; i < n; i++) { sum += a[i] * i - pre; pre += a[i]; }`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Right idea, but the sum overflows long for spread-out points.',
        gain: 'Pairs collapse into one pass after sorting.',
      },
      {
        level: 'optimal',
        name: 'Contribution weights with an overflow-safe total',
        idea: 'Add a[i]·(2i − n + 1) into a long, and move the long into a BigInteger before it can overflow.',
        code: java`
import java.io.*;
import java.math.BigInteger;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long[] xs = new long[n], ys = new long[n];
        for (int i = 0; i < n; i++) { xs[i] = nextLong(); ys[i] = nextLong(); }
        Arrays.sort(xs);
        Arrays.sort(ys);
        BigInteger total = BigInteger.ZERO;
        long acc = 0;
        final long LIMIT = 4_000_000_000_000_000_000L;
        for (long[] a : new long[][] { xs, ys }) {
            for (int i = 0; i < n; i++) {
                acc += a[i] * (2L * i - n + 1);          // one term is at most 2·10^14
                if (acc > LIMIT || acc < -LIMIT) { total = total.add(BigInteger.valueOf(acc)); acc = 0; }
            }
        }
        total = total.add(BigInteger.valueOf(acc));
        System.out.println(total);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates; the BigInteger is touched only a few times.',
        gain: 'Exact even when the answer is near 4·10^19, past the long range.',
      },
    ],
    edgeCases: [
      'Half the points at x = −10^9 and half at 10^9 give about 2·10^19 from x alone, more than a long holds.',
      'A single point gives 0.',
      'Equal values: their weights cancel correctly, no special case needed.',
    ],
    related: ['cses-3410', 'cses-2191', '/t/sorting'],
    viz: 'sort',
  },
  {
    id: 'cses-1740',
    gist: 'Given horizontal and vertical segments, count how many times a horizontal one crosses a vertical one.',
    example: 'A horizontal segment at y = 3 from x = 2 to 7 crosses the vertical segments at x = 3 and x = 6, so 2.',
    intuition:
      'Sweep a vertical line from left to right. A horizontal segment is "active" while the sweep is between its two ends, and we only care about its y. When the sweep reaches a vertical segment at x from y1 to y2, its crossings are exactly the active horizontals with y between y1 and y2. A Fenwick tree over y counts that range in O(log). Process starts before verticals before ends at the same x so touching counts.',
    pattern: { name: 'Sweep line with a Fenwick tree', signals: ['Axis-parallel segments or rectangles', 'Count pairs that overlap', 'Turn 2D into 1D by sweeping one axis'] },
    dryRun: {
      input: 'horizontal y=3 on x 2..7, vertical x=3 on y 1..5, vertical x=6 on y 2..6',
      steps: [
        { note: 'x = 2: the horizontal starts, add y = 3.', state: 'active {3}' },
        { note: 'x = 3: count active y in [1, 5].', state: '+1 → 1' },
        { note: 'x = 6: count active y in [2, 6].', state: '+1 → 2' },
        { note: 'x = 7: the horizontal ends, remove y = 3.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every horizontal against every vertical',
        idea: 'They cross when the vertical x is inside the horizontal x range and the horizontal y is inside the vertical y range.',
        code: java`
for (int h : horizontals) for (int v : verticals)
    if (x1[h] <= x1[v] && x1[v] <= x2[h] && y1[v] <= y1[h] && y1[h] <= y2[v]) cnt++;`,
        tc: 'O(H·V)',
        sc: 'O(n)',
        why: 'Up to 2.5·10^9 checks.',
      },
      {
        level: 'better',
        name: 'Sweep with a sorted list',
        idea: 'Keep active y values in a TreeMap of counts and sum the range for each vertical.',
        code: java`
// range count on a TreeMap needs walking the sub-map
for (int c : active.subMap(y1, true, y2, true).values()) cnt += c;`,
        tc: 'O(n log n + answer)',
        sc: 'O(n)',
        why: 'Walking the range costs as much as the answer, which can be 2.5·10^9.',
        gain: 'Only active segments are considered.',
      },
      {
        level: 'optimal',
        name: 'Sweep with a Fenwick tree over y',
        idea: 'Events sorted by x (start, then vertical, then end). Range count in O(log).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static final int OFF = 1_000_000;
    static int[] bit = new int[2 * OFF + 3];

    static void add(int i, int v) { for (; i < bit.length; i += i & -i) bit[i] += v; }
    static int sum(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        int[] x1 = new int[n], y1 = new int[n], x2 = new int[n], y2 = new int[n];
        long[] ev = new long[2 * n];
        int m = 0;
        for (int i = 0; i < n; i++) {
            x1[i] = (int) nextLong(); y1[i] = (int) nextLong(); x2[i] = (int) nextLong(); y2[i] = (int) nextLong();
            if (y1[i] == y2[i]) {                       // horizontal: start (type 0) and end (type 2)
                ev[m++] = (((long) (x1[i] + OFF) * 4 + 0) << 17) | i;
                ev[m++] = (((long) (x2[i] + OFF) * 4 + 2) << 17) | i;
            } else {                                     // vertical (type 1)
                ev[m++] = (((long) (x1[i] + OFF) * 4 + 1) << 17) | i;
            }
        }
        Arrays.sort(ev, 0, m);
        long cnt = 0;
        for (int e = 0; e < m; e++) {
            int i = (int) (ev[e] & ((1 << 17) - 1));
            int type = (int) ((ev[e] >> 17) & 3);
            if (type == 0) add(y1[i] + OFF + 1, 1);
            else if (type == 2) add(y1[i] + OFF + 1, -1);
            else cnt += sum(y2[i] + OFF + 1) - sum(y1[i] + OFF);
        }
        System.out.println(cnt);
    }
}`,
        tc: 'O(n log C), C = 2·10^6',
        sc: 'O(C)',
        why: 'Every event is one Fenwick update or two prefix sums.',
        gain: 'The answer can be in the billions without being counted one by one.',
      },
    ],
    edgeCases: [
      'The answer can reach 2.5·10^9, so count in long.',
      'Negative coordinates: shift y by 10^6 before using it as an index.',
      'Packing x, type and index into one long lets one primitive sort order all events.',
    ],
    related: ['cses-1741', 'cses-1648', '/t/sorting'],
  },
  {
    id: 'cses-3427',
    gist: 'Every segment goes from x = 0 to x = m with a whole-number slope. For each x from 0 to m, print the highest segment there.',
    example: 'With m = 5 and segments (1→6), (7→2), (5→5), (10→0), the heights are 10 8 6 5 5 6.',
    intuition:
      'Each segment is a full line y = k·x + b on [0, m], with k = (y2 − y1)/m and b = y1. The top of many lines is their upper envelope, which is convex: as x grows, the winning line only ever has a larger slope. Sort lines by slope, drop the ones that are never on top (the convex hull trick), then walk x from 0 to m with a pointer that only moves forward.',
    pattern: { name: 'Convex hull trick (upper envelope)', signals: ['Max of many lines at many points', 'Lines all known in advance', 'Queries in increasing x'] },
    dryRun: {
      input: 'm = 5, lines (k, b): (1,1) (−1,7) (0,5) (−2,10)',
      steps: [
        { note: 'Sort by slope: (−2,10) (−1,7) (0,5) (1,1).', state: '' },
        { note: '(−1,7) is never above both neighbours: at x = 2 it gives 5 while (−2,10) gives 6, and from x = 3 (0,5) is higher. Remove it.', state: 'hull (−2,10) (0,5)' },
        { note: 'Add (1,1); (0,5) stays because it wins at x = 3 and 4.', state: 'hull (−2,10) (0,5) (1,1)' },
        { note: 'Walk x = 0..5 with a pointer that moves when the next line is at least as high.', state: '10 8 6 5 5 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every line at every x',
        idea: 'Take the max over all n lines for each x.',
        code: java`
for (int x = 0; x <= m; x++) {
    long best = Long.MIN_VALUE;
    for (int i = 0; i < n; i++) best = Math.max(best, k[i] * x + b[i]);
    sb.append(best).append(' ');
}`,
        tc: 'O(n·m)',
        sc: 'O(n)',
        why: '10^10 steps at the limits.',
      },
      {
        level: 'better',
        name: 'Li Chao tree',
        idea: 'Insert every line into a Li Chao tree over x = 0..m and query each x.',
        code: java`
for (int i = 0; i < n; i++) push(1, 0, m, k[i], b[i]);
for (int x = 0; x <= m; x++) sb.append(query(x)).append(' ');`,
        tc: 'O((n + m) log m)',
        sc: 'O(m)',
        why: 'Fast enough, and it is the tool for the next problems, but here everything is known up front.',
        gain: 'No more per-x scan of all lines.',
      },
      {
        level: 'optimal',
        name: 'Sort by slope, build the upper hull, sweep x',
        idea: 'Line l2 is useless between l1 and l3 when l1 and l3 meet at or above it.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static final long OFF = 1_000_000_000L, S = 1_000_000_001L;

    // true when (k2, b2) is never strictly the top line between (k1, b1) and (k3, b3), with k1 < k2 < k3
    static boolean bad(long k1, long b1, long k2, long b2, long k3, long b3) {
        return (b3 - b1) * (k2 - k1) >= (b2 - b1) * (k3 - k1);
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong(), m = (int) nextLong();
        long[] key = new long[n];
        for (int i = 0; i < n; i++) {
            long y1 = nextLong(), y2 = nextLong();
            long k = (y2 - y1) / m;
            key[i] = (k + OFF) * S + y1;            // sort by slope, then by height at x = 0
        }
        Arrays.sort(key);
        long[] K = new long[n], B = new long[n];
        int h = 0;
        for (long kk : key) {
            long k = kk / S - OFF, b = kk % S;
            if (h > 0 && K[h - 1] == k) h--;         // same slope: the later one is higher
            while (h >= 2 && bad(K[h - 2], B[h - 2], K[h - 1], B[h - 1], k, b)) h--;
            K[h] = k; B[h] = b; h++;
        }
        StringBuilder sb = new StringBuilder();
        int p = 0;
        for (int x = 0; x <= m; x++) {
            while (p + 1 < h && K[p + 1] * x + B[p + 1] >= K[p] * x + B[p]) p++;
            if (x > 0) sb.append(' ');
            sb.append(K[p] * x + B[p]);
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(n log n + m)',
        sc: 'O(n)',
        why: 'One sort; each line is pushed and popped once; the pointer moves at most h times.',
        gain: 'No log factor per x.',
      },
    ],
    edgeCases: [
      'Several lines with the same slope: keep only the highest.',
      'm = 1: every segment is just its two endpoints.',
      'In the hull test, (b3 − b1)·(k2 − k1) can reach 2·10^18; it still fits in long.',
    ],
    related: ['cses-3428', 'cses-3429', '/t/sorting'],
  },
  {
    id: 'cses-3428',
    gist: 'Segments now cover only part of the x range, each with a whole-number slope. For each x from 0 to m, print the highest segment above it, or −1 if none covers it.',
    example: 'With segments (1,1)–(3,3), (1,2)–(4,2), (2,4)–(5,7), (2,8)–(5,2) on m = 5 the answer is −1 2 8 6 6 7.',
    intuition:
      'A segment is still a line y = k·x + b, but only on [x1, x2]. A Li Chao tree handles that: split [x1, x2] into the O(log m) tree nodes that cover it exactly, like a segment tree range update, and push the line into each. Inside a node, the node keeps the line that wins at its middle, and the losing line can only still win on one half, so it moves down one side. A point query checks each node on the path from the root to x.',
    pattern: { name: 'Li Chao segment tree with range insert', signals: ['Max of lines that live only on intervals', 'Online or mixed inserts and queries', 'Hull trick can’t handle ranges'] },
    dryRun: {
      input: 'k=1,b=0 on [1,3]; k=0,b=2 on [1,4]; k=1,b=2 on [2,5]; k=−2,b=12 on [2,5]',
      steps: [
        { note: 'x = 0: no segment covers it.', state: '−1' },
        { note: 'x = 1: values 1 and 2.', state: '2' },
        { note: 'x = 2: values 2, 2, 4 and 8.', state: '8' },
        { note: 'x = 3: values 3, 2, 5 and 6.', state: '6' },
        { note: 'x = 4: 2, 6, 4. x = 5: 7, 2.', state: '6 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Paint each segment',
        idea: 'For every segment, walk its x range and update the max.',
        code: java`
for (int i = 0; i < n; i++)
    for (int x = x1[i]; x <= x2[i]; x++)
        best[x] = Math.max(best[x], y1[i] + k[i] * (x - x1[i]));`,
        tc: 'O(n·m)',
        sc: 'O(m)',
        why: '10^10 steps when segments are long.',
      },
      {
        level: 'better',
        name: 'Segment tree of line lists',
        idea: 'Store each segment in O(log m) nodes, then at query time scan every line on the root-to-leaf path.',
        code: java`
for (int node : pathTo(x)) for (int line : lines[node]) best = Math.max(best, eval(line, x));`,
        tc: 'O(n log m) to insert, up to O(n) per query',
        sc: 'O(n log m)',
        why: 'A node can hold many lines, so queries can still be slow.',
        gain: 'Ranges become a few nodes.',
      },
      {
        level: 'optimal',
        name: 'Li Chao tree: one line per node',
        idea: 'Range insert into O(log m) nodes, each push goes down O(log m) levels; each query reads one line per level.',
        code: java`
import java.io.*;

public class Main {
${READER}
${LICHAO}

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong(), m = (int) nextLong();
        init(m);
        for (int i = 0; i < n; i++) {
            long x1 = nextLong(), y1 = nextLong(), x2 = nextLong(), y2 = nextLong();
            long k = (y2 - y1) / (x2 - x1);
            insert(1, 0, N, (int) x1, (int) x2, k, y1 - k * x1);
        }
        StringBuilder sb = new StringBuilder();
        for (int x = 0; x <= m; x++) {
            long v = query(x);
            if (x > 0) sb.append(' ');
            sb.append(v == Long.MIN_VALUE ? -1 : v);
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(n log² m + m log m)',
        sc: 'O(m)',
        why: 'Each segment touches O(log m) nodes and each push walks O(log m) levels.',
        gain: 'One line per node keeps queries at O(log m).',
      },
    ],
    edgeCases: [
      'x with no segment prints −1; heights are never negative, so −1 can’t be confused with a real value.',
      'b = y1 − k·x1 can be about 10^14, which needs long.',
      'A segment of length 1 covers just two x values.',
    ],
    related: ['cses-3427', 'cses-3430', 'cses-1648'],
  },
  {
    id: 'cses-3429',
    gist: 'Two kinds of queries: add the line y = a·x + b, or print the largest value of any added line at a given x.',
    example: 'Add y = x + 2; at x = 1 it is 3, at x = 3 it is 5. Add y = 4; now x = 1 gives 4 and x = 3 still gives 5.',
    intuition:
      'Lines and queries are mixed, so the hull can’t be built once in advance. A Li Chao tree over x = 0..10^5 accepts a new line in O(log) and answers a point in O(log). Each node keeps the line that is best at its middle x; the other line can only beat it on one side, so it is pushed down that side.',
    pattern: { name: 'Li Chao tree (online max of lines)', signals: ['Insert lines and query max at a point, interleaved', 'Small integer x range', 'DP optimisations of the form min over j of (a_j·x + b_j)'] },
    dryRun: {
      input: 'add (1,2); ask 1; ask 3; add (0,4); ask 1; ask 3',
      steps: [
        { note: 'Add y = x + 2: the root is empty, so it takes the line.', state: 'root: x+2' },
        { note: 'x = 1 → 3, x = 3 → 5.', state: '3 5' },
        { note: 'Add y = 4. At the root’s middle (50000) x + 2 wins, so y = 4 moves down. At x = 0 it wins, so it goes left.', state: 'left child: 4' },
        { note: 'x = 1: path sees x + 2 = 3 and 4.', state: '4' },
        { note: 'x = 3: sees 5 and 4.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan every line',
        idea: 'Keep a list of lines; each query checks all of them.',
        code: java`
long best = Long.MIN_VALUE;
for (int i = 0; i < cnt; i++) best = Math.max(best, a[i] * x + b[i]);`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '10^10 steps if half the queries are inserts.',
      },
      {
        level: 'better',
        name: 'Rebuild the hull in blocks',
        idea: 'Keep a static hull and a small buffer of new lines; rebuild every √n inserts.',
        code: java`
if (buffer.size() > BLOCK) { rebuildHull(); buffer.clear(); }
best = Math.max(hullQuery(x), scan(buffer, x));`,
        tc: 'O(n√n log n)',
        sc: 'O(n)',
        why: 'Works, but clumsy and slower.',
        gain: 'Most lines are answered by the hull.',
      },
      {
        level: 'optimal',
        name: 'Li Chao tree',
        idea: 'Insert pushes one line down one path; query reads one path.',
        code: java`
import java.io.*;

public class Main {
${READER}
${LICHAO}

    public static void main(String[] args) throws IOException {
        int q = (int) nextLong();
        init(100000);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            if (nextLong() == 1) {
                long a = nextLong(), b = nextLong();
                push(1, 0, N, a, b);
            } else {
                sb.append(query((int) nextLong())).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(q log X), X = 10^5',
        sc: 'O(X)',
        why: 'Both operations walk one root-to-leaf path.',
        gain: 'Simple and online.',
      },
    ],
    edgeCases: [
      'a·x + b reaches about 10^14 in size, so evaluate in long.',
      'Lines with equal values at the middle: either may stay, both answers are the same there.',
      'Read a and b as long: each can be 10^9 in size.',
    ],
    related: ['cses-3427', 'cses-3430', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3430',
    gist: 'Like the previous problem, but each line only exists for x between l and r. Print the best value at x, or NO when no line covers x.',
    example: 'Add y = x + 2 on [1,3]: x = 3 gives 5, x = 4 gives NO. Add y = 4 on [1,5]: now x = 3 gives 5 and x = 4 gives 4.',
    intuition:
      'Combine the two ideas: split [l, r] into the O(log) whole nodes that a segment tree would use, and inside each node do the normal Li Chao push. A query reads every node on its path, so it sees exactly the lines whose ranges contain x. If no node on the path has a line, nothing covers x.',
    pattern: { name: 'Li Chao segment tree with range insert', signals: ['Lines active on intervals', 'Online inserts and point queries', 'Need a “nothing here” answer'] },
    dryRun: {
      input: 'add (1,2) on [1,3]; ask 3; ask 4; add (0,4) on [1,5]; ask 3; ask 4',
      steps: [
        { note: '[1,3] splits into a few nodes; each receives y = x + 2.', state: '' },
        { note: 'x = 3: one of those nodes is on the path.', state: '5' },
        { note: 'x = 4: no node on the path has a line.', state: 'NO' },
        { note: 'Add y = 4 on [1,5].', state: '' },
        { note: 'x = 3: max(5, 4). x = 4: only y = 4.', state: '5, 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan active lines',
        idea: 'For each query, check every line whose range contains x.',
        code: java`
for (int i = 0; i < cnt; i++) if (l[i] <= x && x <= r[i]) best = Math.max(best, a[i] * x + b[i]);`,
        tc: 'O(q²)',
        sc: 'O(q)',
        why: 'Too slow for 2·10^5 queries.',
      },
      {
        level: 'better',
        name: 'Segment tree of line lists',
        idea: 'Store each line in its O(log) nodes and scan each node’s list on the query path.',
        code: java`
for (int node : pathTo(x)) for (int id : lines[node]) best = Math.max(best, a[id] * x + b[id]);`,
        tc: 'O(q log X) insert, O(q) worst per query',
        sc: 'O(q log X)',
        why: 'A popular node can hold many lines.',
        gain: 'Range handling is solved.',
      },
      {
        level: 'optimal',
        name: 'Li Chao tree with range insert',
        idea: 'One line per node; range insert then push.',
        code: java`
import java.io.*;

public class Main {
${READER}
${LICHAO}

    public static void main(String[] args) throws IOException {
        int q = (int) nextLong();
        init(100000);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            if (nextLong() == 1) {
                long a = nextLong(), b = nextLong();
                int l = (int) nextLong(), r = (int) nextLong();
                insert(1, 0, N, l, r, a, b);
            } else {
                long v = query((int) nextLong());
                sb.append(v == Long.MIN_VALUE ? "NO" : String.valueOf(v)).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(q log² X)',
        sc: 'O(X)',
        why: 'Each insert touches O(log X) nodes, each push O(log X) levels.',
        gain: 'Queries stay O(log X) no matter how many lines overlap.',
      },
    ],
    edgeCases: [
      'Values can be negative, so use Long.MIN_VALUE as “no line”, not −1.',
      'l = r: the line covers one x only.',
      'A line covering all of 0..10^5 is one push at the root.',
    ],
    related: ['cses-3429', 'cses-3428', 'cses-1651'],
  },
  {
    id: 'cses-1741',
    gist: 'Find the total area covered by a set of axis-parallel rectangles, counting overlaps once.',
    example: 'Rectangles (1,3)–(4,5), (3,1)–(7,4), (5,3)–(8,6) have areas 6 + 12 + 9 = 27 with 3 units of overlap, so 24.',
    intuition:
      'Sweep a vertical line across x. Between two consecutive rectangle edges, the covered part of the sweep line does not change, so that slice adds (covered y length) × (width). Each left edge adds +1 cover to a y interval and each right edge −1. A segment tree over the compressed y values keeps, per node, how many rectangles fully cover it and the covered length below it, so the total covered length is always at the root.',
    pattern: { name: 'Sweep line + segment tree of covered length', signals: ['Union area or perimeter of rectangles', 'Add and remove intervals, ask total covered length', 'Coordinates too big for a grid'] },
    dryRun: {
      input: '(1,3,4,5), (3,1,7,4), (5,3,8,6)',
      steps: [
        { note: 'x 1..3: covered y = [3,5], length 2.', state: '2·2 = 4' },
        { note: 'x 3..4: [1,5], length 4.', state: '+4 = 8' },
        { note: 'x 4..5: [1,4], length 3.', state: '+3 = 11' },
        { note: 'x 5..7: [1,6], length 5.', state: '+10 = 21' },
        { note: 'x 7..8: [3,6], length 3.', state: '+3 = 24' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Fill a grid',
        idea: 'Mark every unit square of every rectangle.',
        code: java`
for (Rect r : rects) for (int x = r.x1; x < r.x2; x++) for (int y = r.y1; y < r.y2; y++) seen.add(key(x, y));`,
        tc: 'O(total area)',
        sc: 'O(area)',
        why: 'Area can be 4·10^12.',
      },
      {
        level: 'better',
        name: 'Compressed grid',
        idea: 'Only edges matter: compress x and y and use a 2D difference array over cells.',
        code: java`
// O(n²) cells after compression
area += covered[i][j] ? (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]) : 0;`,
        tc: 'O(n²)',
        sc: 'O(n²)',
        why: '4·10^10 cells for n = 10^5.',
        gain: 'Coordinates no longer matter, only how many distinct ones there are.',
      },
      {
        level: 'optimal',
        name: 'Sweep over x, segment tree over y',
        idea: 'Before each event add len[root] × (x − prevX), then apply the +1 or −1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static long[] ys;
    static int[] cover;
    static long[] len;

    // Add v to the cover count of elementary intervals [ql, qr]; interval i is ys[i]..ys[i+1].
    static void update(int node, int l, int r, int ql, int qr, int v) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) cover[node] += v;
        else {
            int mid = (l + r) >> 1;
            update(2 * node, l, mid, ql, qr, v);
            update(2 * node + 1, mid + 1, r, ql, qr, v);
        }
        if (cover[node] > 0) len[node] = ys[r + 1] - ys[l];      // fully covered
        else if (l == r) len[node] = 0;
        else len[node] = len[2 * node] + len[2 * node + 1];
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long[] x1 = new long[n], y1 = new long[n], x2 = new long[n], y2 = new long[n];
        long[] all = new long[2 * n];
        for (int i = 0; i < n; i++) {
            x1[i] = nextLong(); y1[i] = nextLong(); x2[i] = nextLong(); y2[i] = nextLong();
            all[2 * i] = y1[i]; all[2 * i + 1] = y2[i];
        }
        Arrays.sort(all);
        int u = 0;
        for (int i = 0; i < 2 * n; i++) if (i == 0 || all[i] != all[i - 1]) all[u++] = all[i];
        ys = Arrays.copyOf(all, u);
        int segs = Math.max(1, u - 1);
        cover = new int[4 * segs];
        len = new long[4 * segs];

        final long OFF = 1_000_000;
        long[] ev = new long[2 * n];                       // x, then rectangle index and open/close
        for (int i = 0; i < n; i++) {
            ev[2 * i] = ((x1[i] + OFF) << 18) | (2L * i);
            ev[2 * i + 1] = ((x2[i] + OFF) << 18) | (2L * i + 1);
        }
        Arrays.sort(ev);
        long area = 0, prevX = 0;
        for (int e = 0; e < 2 * n; e++) {
            long x = (ev[e] >> 18) - OFF;
            int id = (int) (ev[e] & ((1 << 18) - 1));
            int i = id >> 1;
            if (e > 0) area += len[1] * (x - prevX);
            prevX = x;
            int lo = Arrays.binarySearch(ys, y1[i]), hi = Arrays.binarySearch(ys, y2[i]) - 1;
            if (lo <= hi) update(1, 0, segs - 1, lo, hi, (id & 1) == 0 ? 1 : -1);
        }
        System.out.println(area);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Each of the 2n events is one range update; the covered length is read from the root.',
        gain: 'No need to ever list the covered cells.',
      },
    ],
    edgeCases: [
      'The answer can be 4·10^12, so use long for lengths and area.',
      'Many identical rectangles: the cover count just goes higher; nothing is double counted.',
      'A node’s cover count never needs pushing down, because every −1 matches an earlier +1 on the same nodes.',
    ],
    related: ['cses-1740', 'cses-2191', 'cses-1651'],
  },
  {
    id: 'cses-1742',
    gist: 'A robot starts at (0,0) and follows n moves like "U 2" or "L 5". It stops the moment it reaches a point it has already visited. Print how far it moved in total.',
    example: 'U 2, R 3, D 1, L 5, U 2: on the L 5 move it reaches (0,1), which the first move passed, after 3 steps. Total 2 + 3 + 1 + 3 = 9.',
    intuition:
      'Steps can number 10^11, so walking cell by cell is impossible; think in segments. "The path so far never touches itself" is monotone: once a prefix of moves collides, every longer prefix does too. So binary search the longest prefix that is still a simple path. Checking a prefix is a sweep-line count: every pair of consecutive perpendicular moves touches exactly once at their corner, so the path is simple exactly when the number of touching horizontal–vertical pairs equals the number of such corners, and no two parallel moves on the same line overlap except end to end as neighbours. Then the first bad move is checked against all earlier moves to find the exact step where it hits.',
    pattern: { name: 'Binary search on a monotone property + sweep-line check', signals: ['Find the first time something goes wrong', 'Each check is easy on a fixed set but hard incrementally', 'Huge lengths: work with segments, not cells'] },
    dryRun: {
      input: 'U 2, R 3, D 1, L 5, U 2',
      steps: [
        { note: 'Segments: (0,0)–(0,2), (0,2)–(3,2), (3,2)–(3,1), (3,1)–(−2,1), (−2,1)–(−2,3).', state: '' },
        { note: 'Prefix of 3 moves: corners 2, touching perpendicular pairs 2, no parallel overlap. Simple.', state: 'k = 3 ok' },
        { note: 'Prefix of 4: the L 5 move also touches the first move at (0,1). Pairs 4 vs corners 3. Not simple.', state: 'k = 4 bad' },
        { note: 'So move 4 is the first to hit. Against move 1 it meets x = 0, which is 3 steps from (3,1).', state: 'first hit at step 3' },
        { note: 'Answer: 2 + 3 + 1 for the first three moves, plus 3.', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk every step with a visited set',
        idea: 'Move one unit at a time and stop when the new cell is already in the set.',
        code: java`
Set<Long> seen = new HashSet<>(); seen.add(key(0, 0));
for (Move mv : moves) for (int s = 0; s < mv.len; s++) {
    x += mv.dx; y += mv.dy; dist++;
    if (!seen.add(key(x, y))) { System.out.println(dist); return; }
}`,
        tc: 'O(total length)',
        sc: 'O(total length)',
        why: 'The path can be 10^11 steps long.',
      },
      {
        level: 'better',
        name: 'Each new segment against all earlier ones',
        idea: 'For move i, find the first point on it that lies on any earlier segment.',
        code: java`
for (int i = 0; i < n; i++) {
    long best = INF;
    for (int j = 0; j < i; j++) best = Math.min(best, firstHit(i, j));
    if (best < INF) { System.out.println(total + best); return; }
    total += len[i];
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'A long spiral never collides, so this does 5·10^9 checks.',
        gain: 'Independent of lengths; only the number of moves matters.',
      },
      {
        level: 'optimal',
        name: 'Binary search the longest simple prefix, check with a sweep',
        idea: 'O(n log n) check, O(log n) checks, then one O(n) scan for the exact hit.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextChar() throws IOException {
        int b = in.read();
        while (b <= ' ') b = in.read();
        return b;
    }

    static long nextLong() throws IOException {
        int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        long r = 0;
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }

    static final long OFF = 1L << 37;                 // shifts coordinates (|c| ≤ 10^11) to non-negative
    static final long MASK = (1 << 17) - 1;
    static long[] px, py, lox, hix, loy, hiy, len;
    static int[] dx, dy;
    static boolean[] hor;

    static int lowerBound(long[] a, int n, long v) { int l = 0, r = n; while (l < r) { int m = (l + r) >>> 1; if (a[m] < v) l = m + 1; else r = m; } return l; }
    static int upperBound(long[] a, int n, long v) { int l = 0, r = n; while (l < r) { int m = (l + r) >>> 1; if (a[m] <= v) l = m + 1; else r = m; } return l; }

    static int unique(long[] a, int n) { Arrays.sort(a, 0, n); int u = 0; for (int i = 0; i < n; i++) if (u == 0 || a[i] != a[u - 1]) a[u++] = a[i]; return u; }

    // Parallel segments on the same line may only meet end to end, and only if they are consecutive moves.
    static boolean parallelOk(int[] ids, int c, boolean horiz) {
        if (c < 2) return true;
        long[] fixed = new long[c];
        for (int t = 0; t < c; t++) fixed[t] = horiz ? loy[ids[t]] : lox[ids[t]];
        int u = unique(fixed, c);
        long[] keys = new long[c];
        for (int t = 0; t < c; t++) { int i = ids[t]; keys[t] = (((horiz ? lox[i] : loy[i]) + OFF) << 17) | i; }
        Arrays.sort(keys);                              // by start along the line
        int[] start = new int[u + 1], rank = new int[c];
        for (int t = 0; t < c; t++) { int i = (int) (keys[t] & MASK); rank[t] = lowerBound(fixed, u, horiz ? loy[i] : lox[i]); start[rank[t] + 1]++; }
        for (int r = 0; r < u; r++) start[r + 1] += start[r];
        int[] order = new int[c];
        for (int t = 0; t < c; t++) order[start[rank[t]]++] = (int) (keys[t] & MASK);   // stable: grouped by line
        for (int t = 1; t < c; t++) {
            int i = order[t], p = order[t - 1];
            long fi = horiz ? loy[i] : lox[i], fp = horiz ? loy[p] : lox[p];
            if (fi != fp) continue;
            long lo = horiz ? lox[i] : loy[i], prevHi = horiz ? hix[p] : hiy[p];
            if (lo < prevHi) return false;
            if (lo == prevHi && Math.abs(i - p) != 1) return false;
        }
        return true;
    }

    // Do the first k moves form a path that never touches itself?
    static boolean check(int k) {
        long corners = 0;
        for (int i = 1; i < k; i++) if (hor[i] != hor[i - 1]) corners++;
        int[] hs = new int[k], vs = new int[k];
        int hc = 0, vc = 0;
        for (int i = 0; i < k; i++) if (hor[i]) hs[hc++] = i; else vs[vc++] = i;
        if (!parallelOk(hs, hc, true) || !parallelOk(vs, vc, false)) return false;

        long[] ys = new long[hc];
        for (int t = 0; t < hc; t++) ys[t] = loy[hs[t]];
        int u = unique(ys, hc);
        long[] ev = new long[2 * hc + vc];
        int m = 0;
        for (int t = 0; t < hc; t++) {
            int i = hs[t];
            ev[m++] = (((lox[i] + OFF) * 4 + 0) << 17) | i;    // horizontal starts
            ev[m++] = (((hix[i] + OFF) * 4 + 2) << 17) | i;    // horizontal ends
        }
        for (int t = 0; t < vc; t++) { int i = vs[t]; ev[m++] = (((lox[i] + OFF) * 4 + 1) << 17) | i; }
        Arrays.sort(ev, 0, m);
        int[] bit = new int[u + 1];
        long touching = 0;
        for (int e = 0; e < m; e++) {
            int i = (int) (ev[e] & MASK), type = (int) ((ev[e] >> 17) & 3);
            if (type != 1) {
                int v = type == 0 ? 1 : -1;
                for (int p = lowerBound(ys, u, loy[i]) + 1; p <= u; p += p & -p) bit[p] += v;
            } else {
                int a = lowerBound(ys, u, loy[i]), b = upperBound(ys, u, hiy[i]);
                for (int p = b; p > 0; p -= p & -p) touching += bit[p];
                for (int p = a; p > 0; p -= p & -p) touching -= bit[p];
                if (touching > corners) return false;
            }
        }
        return true;                                    // touching ≥ corners always, so it equals
    }

    // Smallest step t ≥ 1 on move k that lands on segment j, or MAX if none.
    static long firstHit(int k, int j) {
        long lo = 0, hi = len[k];
        long[][] box = { { lox[j], hix[j] }, { loy[j], hiy[j] } };
        long[] s = { px[k], py[k] };
        int[] d = { dx[k], dy[k] };
        for (int a = 0; a < 2; a++) {
            if (d[a] == 0) { if (s[a] < box[a][0] || s[a] > box[a][1]) return Long.MAX_VALUE; }
            else {
                long t1 = (box[a][0] - s[a]) * d[a], t2 = (box[a][1] - s[a]) * d[a];
                lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2));
            }
        }
        lo = Math.max(lo, 1);                           // step 0 is where we already stand
        return lo <= hi ? lo : Long.MAX_VALUE;
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        px = new long[n + 1]; py = new long[n + 1];
        lox = new long[n]; hix = new long[n]; loy = new long[n]; hiy = new long[n]; len = new long[n];
        dx = new int[n]; dy = new int[n]; hor = new boolean[n];
        for (int i = 0; i < n; i++) {
            int c = nextChar();
            len[i] = nextLong();
            dx[i] = c == 'R' ? 1 : c == 'L' ? -1 : 0;
            dy[i] = c == 'U' ? 1 : c == 'D' ? -1 : 0;
            hor[i] = dy[i] == 0;
            px[i + 1] = px[i] + dx[i] * len[i];
            py[i + 1] = py[i] + dy[i] * len[i];
            lox[i] = Math.min(px[i], px[i + 1]); hix[i] = Math.max(px[i], px[i + 1]);
            loy[i] = Math.min(py[i], py[i + 1]); hiy[i] = Math.max(py[i], py[i + 1]);
        }
        int lo = 1, hi = n;                             // the longest prefix that stays simple
        while (lo < hi) {
            int mid = (lo + hi + 1) >>> 1;
            if (check(mid)) lo = mid; else hi = mid - 1;
        }
        long total = 0;
        for (int i = 0; i < lo; i++) total += len[i];
        if (lo < n) {
            long best = Long.MAX_VALUE;
            for (int j = 0; j < lo; j++) best = Math.min(best, firstHit(lo, j));
            total += best;
        }
        System.out.println(total);
    }
}`,
        tc: 'O(n log² n)',
        sc: 'O(n)',
        why: 'About 17 checks, each a sort plus a Fenwick sweep.',
        gain: 'A spiral of 10^5 moves that never collides is handled in well under a second.',
      },
    ],
    edgeCases: [
      'Turning straight back (U 5 then D 3) collides after 1 step.',
      'Two moves in the same direction in a row meet only at their shared end, which is allowed.',
      'The step that lands on the visited point counts in the total.',
      'Coordinates reach 10^11, so all positions are long.',
    ],
    related: ['cses-1740', 'cses-2192', '/t/binary-search'],
  },
];
