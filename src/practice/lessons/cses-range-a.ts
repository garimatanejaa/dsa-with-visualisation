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

export const RANGE_A: Lesson[] = [
  {
    id: 'cses-1646',
    gist: 'You get a fixed array and many questions of the form "what is the sum from position a to position b?". Answer each one.',
    example: '3 2 4 5 1 1 5 3, query 2..4 → 2 + 4 + 5 = 11',
    intuition:
      'Adding the range again for every question repeats the same work. Instead store pre[i] = sum of the first i values once. The sum from a to b is everything up to b minus everything before a: pre[b] − pre[a−1]. Each question then costs one subtraction.',
    pattern: { name: 'Prefix sums', signals: ['Array never changes', 'Many range-sum questions', 'Sum is "reversible": you can subtract a prefix away'] },
    viz: 'prefix-sum',
    dryRun: {
      input: 'x = 3 2 4 5 1 1 5 3, queries (2,4), (5,6)',
      steps: [
        { note: 'Build the prefix array with pre[0] = 0.', state: 'pre = 0 3 5 9 14 15 16 21 24' },
        { note: 'Query (2,4): pre[4] − pre[1].', state: '14 − 3 = 11' },
        { note: 'Query (5,6): pre[6] − pre[4].', state: '16 − 14 = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Loop over the range each time',
        idea: 'For every query, add x[a..b] directly.',
        code: java`
long rangeSum(long[] x, int a, int b) {
    long s = 0;
    for (int i = a; i <= b; i++) s += x[i];
    return s;
}`,
        tc: 'O(n) per query, O(n·q) total',
        sc: 'O(1)',
        why: 'With n and q at 2·10^5 that is 4·10^10 additions.',
      },
      {
        level: 'optimal',
        name: 'Prefix sums',
        idea: 'Build pre[] once, then each answer is pre[b] − pre[a−1].',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] pre = new long[n + 1];
        for (int i = 1; i <= n; i++) pre[i] = pre[i - 1] + nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt();
            sb.append(pre[b] - pre[a - 1]).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q)',
        sc: 'O(n)',
        why: 'One pass to build, then constant work per query.',
        gain: 'The shared work (summing prefixes) is done once and reused by every query.',
      },
    ],
    edgeCases: ['Sums reach 2·10^5 · 10^9 = 2·10^14, so use long.', 'pre[0] = 0 makes a = 1 work without a special case.', 'a = b returns the single value.'],
    related: ['cses-1650', 'cses-1652', 'cses-1648', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1647',
    gist: 'You get a fixed array and many questions "what is the smallest value between positions a and b?". Answer each one.',
    example: '3 2 4 5 1 1 5 3, query 2..4 → min(2, 4, 5) = 2',
    intuition:
      'Minimum cannot be "subtracted away" like a sum, so prefix arrays do not work. But min has another useful property: overlapping is harmless, because min(x, x) = x. So precompute the minimum of every block whose length is a power of two. Any range [a, b] is covered by two such blocks of the same length 2^k (one starting at a, one ending at b) that may overlap, and the answer is the smaller of the two.',
    pattern: { name: 'Sparse table (idempotent range query)', signals: ['Array never changes', 'Query is min, max or gcd', 'Overlap does not change the answer', 'Need O(1) per query'] },
    dryRun: {
      input: 'x = 3 2 4 5 1 1 5 3, query (2,4)',
      steps: [
        { note: 'Level 0 is the array itself.', state: 'sp[0] = 3 2 4 5 1 1 5 3' },
        { note: 'Level 1: min of each pair starting at i.', state: 'sp[1] = 2 2 4 1 1 1 3' },
        { note: 'Level 2: min of each 4-block, built from two level-1 blocks.', state: 'sp[2] = 2 1 1 1 1' },
        { note: 'Range 2..4 has length 3, so k = 1 (block length 2).', state: 'blocks [2,3] and [3,4]' },
        { note: 'min(sp[1][2], sp[1][3]) = min(2, 4).', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan the range',
        idea: 'For each query, loop from a to b and keep the smallest value.',
        code: java`
int rangeMin(int[] x, int a, int b) {
    int m = Integer.MAX_VALUE;
    for (int i = a; i <= b; i++) m = Math.min(m, x[i]);
    return m;
}`,
        tc: 'O(n) per query, O(n·q) total',
        sc: 'O(1)',
        why: 'Too slow for 2·10^5 long queries.',
      },
      {
        level: 'better',
        name: 'Square-root blocks',
        idea: 'Split the array into blocks of about √n and store each block\'s minimum. A query scans at most two partial blocks and the whole blocks between them.',
        code: java`
// block[j] = min of x[j*B .. j*B+B-1]
int rangeMin(int[] x, int[] block, int B, int a, int b) {
    int m = Integer.MAX_VALUE;
    while (a <= b && a % B != 0) m = Math.min(m, x[a++]);
    while (a + B - 1 <= b) { m = Math.min(m, block[a / B]); a += B; }
    while (a <= b) m = Math.min(m, x[a++]);
    return m;
}`,
        tc: 'O(n) build, O(√n) per query',
        sc: 'O(√n)',
        why: 'About 450 steps per query is fine, but we can do better.',
        gain: 'Whole blocks are answered in one step each.',
      },
      {
        level: 'optimal',
        name: 'Sparse table',
        idea: 'sp[k][i] = min of x[i .. i + 2^k − 1]. A query of length L uses k = floor(log2 L) and two overlapping blocks.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] lg = new int[n + 1];
        for (int i = 2; i <= n; i++) lg[i] = lg[i / 2] + 1;
        int K = lg[n] + 1;
        int[][] sp = new int[K][];
        sp[0] = new int[n];
        for (int i = 0; i < n; i++) sp[0][i] = nextInt();
        for (int k = 1; k < K; k++) {
            int len = n - (1 << k) + 1;
            sp[k] = new int[len];
            for (int i = 0; i < len; i++)
                sp[k][i] = Math.min(sp[k - 1][i], sp[k - 1][i + (1 << (k - 1))]);
        }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt() - 1, b = nextInt() - 1;
            int k = lg[b - a + 1];
            sb.append(Math.min(sp[k][a], sp[k][b - (1 << k) + 1])).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n) build, O(1) per query',
        sc: 'O(n log n)',
        why: 'About 18 levels for n = 2·10^5, and each query reads two cells.',
        gain: 'Two overlapping power-of-two blocks always cover the range, and overlap is harmless for min.',
      },
    ],
    edgeCases: ['A single-element range uses k = 0.', 'Precompute logs in an array instead of calling Math.log, which can round wrongly.', 'This trick fails for sums, because overlap would count values twice.'],
    related: ['cses-1649', 'cses-1646', 'cf-2050F', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1648',
    gist: 'An array changes over time. Handle two kinds of operations: set position k to a new value, and report the sum from a to b.',
    example: '3 2 4 5 1 1 5 3: sum 1..4 = 14; set x3 = 1; sum 1..4 = 11',
    intuition:
      'A prefix array answers sums fast but one update forces you to rebuild up to n prefixes. A Fenwick tree (binary indexed tree) is the middle ground: node i stores the sum of a block that ends at i and whose length is the lowest set bit of i. Any prefix is the sum of at most log n blocks, and changing one value touches at most log n blocks. To set a value, add the difference between the new and old value.',
    pattern: { name: 'Fenwick tree (point update, range sum)', signals: ['Array changes between questions', 'Questions are sums (subtractable)', 'n and q both up to 2·10^5'] },
    dryRun: {
      input: 'x = 3 2 4 5 1 1 5 3; queries: sum 1..4, set x3 = 1, sum 1..4',
      steps: [
        { note: 'bit[4] covers x1..x4 because the lowest set bit of 4 is 4.', state: 'bit[4] = 14' },
        { note: 'Sum 1..4 = prefix(4) = bit[4].', state: '14' },
        { note: 'Set x3 from 4 to 1: add −3 at 3, 4, 8.', state: 'bit[3] = 1, bit[4] = 11, bit[8] = 21' },
        { note: 'Sum 1..4 again.', state: '11' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain array',
        idea: 'Update in O(1), and sum the range with a loop.',
        code: java`
// update: x[k] = u;
long sum(long[] x, int a, int b) {
    long s = 0;
    for (int i = a; i <= b; i++) s += x[i];
    return s;
}`,
        tc: 'O(1) update, O(n) query',
        sc: 'O(1)',
        why: 'Long queries make it O(n·q).',
      },
      {
        level: 'better',
        name: 'Prefix array, rebuilt on update',
        idea: 'Queries are O(1), but an update shifts every prefix after k.',
        code: java`
void update(long[] pre, long[] x, int k, long u) {
    long d = u - x[k];
    x[k] = u;
    for (int i = k; i < pre.length; i++) pre[i] += d;
}`,
        tc: 'O(n) update, O(1) query',
        sc: 'O(n)',
        why: 'Now updates are the slow part.',
        gain: 'Fast queries, which shows the cost has only moved.',
      },
      {
        level: 'optimal',
        name: 'Fenwick tree',
        idea: 'Both operations walk about log n nodes: i += i & −i to update, i −= i & −i to read a prefix.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long[] bit;
    static int n;

    static void add(int i, long d) {
        for (; i <= n; i += i & -i) bit[i] += d;
    }

    static long prefix(int i) {
        long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        bit = new long[n + 1];
        long[] x = new long[n + 1];
        for (int i = 1; i <= n; i++) { x[i] = nextInt(); add(i, x[i]); }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt(), a = nextInt(), b = nextInt();
            if (t == 1) { add(a, b - x[a]); x[a] = b; }
            else sb.append(prefix(b) - prefix(a - 1)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n)',
        why: 'About 18 steps per operation.',
        gain: 'Each value lives in only log n blocks, so both updates and queries touch log n cells.',
      },
    ],
    edgeCases: ['The update sets a value, not adds to it, so keep the old array to compute the difference.', 'Sums can reach 2·10^14: use long.', 'Fenwick indexes start at 1; index 0 would loop forever.'],
    related: ['cses-1646', 'cses-1649', 'cses-1651', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1649',
    gist: 'An array changes over time. Handle two kinds of operations: set position k to a new value, and report the minimum from a to b.',
    example: '3 2 4 5 1 1 5 3: min 1..4 = 2; set x2 = 3; min 1..4 = 3',
    intuition:
      'The sparse table from the static version would need a full rebuild after each change. A segment tree keeps the minimum of each half, quarter and so on in a binary tree. Changing one value only changes the nodes on its path to the root, and any range splits into at most about 2 log n stored nodes. Min is not subtractable, so a Fenwick tree does not work here, but a segment tree does.',
    pattern: { name: 'Segment tree (point update, range query)', signals: ['Array changes between questions', 'Query is min, max or another combine that is not subtractable', 'log n per operation is fast enough'] },
    dryRun: {
      input: 'x = 3 2 4 5 1 1 5 3; min 1..4, set x2 = 3, min 1..4',
      steps: [
        { note: 'Leaves hold the array; each parent stores the min of its two children.', state: 'root = 1, left half (1..4) = 2, right half (5..8) = 1' },
        { note: 'min 1..4 is exactly the left-half node.', state: '2' },
        { note: 'Set x2 = 3: fix the leaf, then its parent (min(3,3) = 3), then the left half (min(3,4) = 3).', state: 'left half = 3' },
        { note: 'min 1..4 again.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain array',
        idea: 'Update in O(1), scan the range to answer.',
        code: java`
int rangeMin(int[] x, int a, int b) {
    int m = Integer.MAX_VALUE;
    for (int i = a; i <= b; i++) m = Math.min(m, x[i]);
    return m;
}`,
        tc: 'O(1) update, O(n) query',
        sc: 'O(1)',
        why: 'O(n·q) for long ranges.',
      },
      {
        level: 'better',
        name: 'Square-root blocks',
        idea: 'Keep each block\'s minimum. After an update, recompute that one block in O(√n). Queries scan at most two partial blocks.',
        code: java`
void update(int[] x, int[] block, int B, int k, int u) {
    x[k] = u;
    int j = k / B, m = Integer.MAX_VALUE;
    for (int i = j * B; i < Math.min(x.length, j * B + B); i++) m = Math.min(m, x[i]);
    block[j] = m;
}`,
        tc: 'O(√n) per operation',
        sc: 'O(√n)',
        why: 'Passes, but the segment tree is both faster and the standard tool.',
        gain: 'Both operations become sublinear.',
      },
      {
        level: 'optimal',
        name: 'Iterative segment tree',
        idea: 'Leaves at positions size..2·size−1. Update walks up from the leaf; a query walks both ends up toward each other, collecting nodes that lie fully inside.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int size = 1;
        while (size < n) size <<= 1;
        int[] t = new int[2 * size];
        java.util.Arrays.fill(t, Integer.MAX_VALUE);
        for (int i = 0; i < n; i++) t[size + i] = nextInt();
        for (int i = size - 1; i > 0; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int type = nextInt(), a = nextInt(), b = nextInt();
            if (type == 1) {
                int i = size + a - 1;
                t[i] = b;
                for (i >>= 1; i > 0; i >>= 1) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
            } else {
                int l = size + a - 1, r = size + b - 1, m = Integer.MAX_VALUE;
                while (l <= r) {
                    if ((l & 1) == 1) m = Math.min(m, t[l++]);
                    if ((r & 1) == 0) m = Math.min(m, t[r--]);
                    l >>= 1; r >>= 1;
                }
                sb.append(m).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'Each operation climbs about 18 levels.',
        gain: 'Each value sits in only log n nodes, and any range is covered by about 2 log n nodes.',
      },
    ],
    edgeCases: ['Fill unused leaves with a very large value so they never win a min.', 'Values go up to 10^9, which still fits in int.', 'An update can make a value larger, so recompute parents rather than just taking min with the new value.'],
    related: ['cses-1647', 'cses-1648', 'cses-1143', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1650',
    gist: 'You get a fixed array and many questions "what is the XOR of all values from position a to b?". Answer each one.',
    example: '3 2 4 5 1 1 5 3, query 2..4 → 2 ^ 4 ^ 5 = 3',
    intuition:
      'XOR undoes itself: v ^ v = 0. So, exactly like prefix sums, store px[i] = x1 ^ … ^ xi. Then px[b] ^ px[a−1] cancels everything before a and leaves only the range.',
    pattern: { name: 'Prefix XOR', signals: ['Array never changes', 'Range XOR questions', 'The operation has an inverse (XOR is its own inverse)'] },
    viz: 'prefix-sum',
    dryRun: {
      input: 'x = 3 2 4 5 1 1 5 3, queries (2,4), (5,6)',
      steps: [
        { note: 'Build px with px[0] = 0.', state: 'px = 0 3 1 5 0 1 0 5 6' },
        { note: 'Query (2,4): px[4] ^ px[1].', state: '0 ^ 3 = 3' },
        { note: 'Query (5,6): px[6] ^ px[4].', state: '0 ^ 0 = 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'XOR the range each time',
        idea: 'Loop from a to b for every query.',
        code: java`
int rangeXor(int[] x, int a, int b) {
    int r = 0;
    for (int i = a; i <= b; i++) r ^= x[i];
    return r;
}`,
        tc: 'O(n·q)',
        sc: 'O(1)',
        why: 'Same problem as summing each range by hand.',
      },
      {
        level: 'optimal',
        name: 'Prefix XOR',
        idea: 'Build px once; each answer is px[b] ^ px[a−1].',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] px = new int[n + 1];
        for (int i = 1; i <= n; i++) px[i] = px[i - 1] ^ nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt();
            sb.append(px[b] ^ px[a - 1]).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q)',
        sc: 'O(n)',
        why: 'Constant work per query.',
        gain: 'The prefix trick works for any operation that can be undone, not only sums.',
      },
    ],
    edgeCases: ['XOR of values up to 10^9 stays below 2^30, so int is enough.', 'A range can XOR to 0, as in the sample query (5,6).'],
    related: ['cses-1646', 'cf-1879D', 'cf-1731C', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1651',
    gist: 'Handle two kinds of operations: add u to every value from a to b, and report the current value at position k.',
    example: '3 2 4 5 1 1 5 3: x4 = 5; add 1 to 2..5; x4 = 6',
    intuition:
      'Flip the roles of update and query. Keep a difference array d where adding u to [a, b] means d[a] += u and d[b+1] −= u. The total added to position k is then d[1] + … + d[k], a prefix sum. So a range update becomes two point updates, and a point read becomes a prefix sum, which is exactly what a Fenwick tree does fast.',
    pattern: { name: 'Difference array + Fenwick (range add, point read)', signals: ['Updates cover a range', 'Questions ask for one position', 'Operations are interleaved, so a one-time difference array is not enough'] },
    dryRun: {
      input: 'x = 3 2 4 5 1 1 5 3; read 4; add 1 on 2..5; read 4',
      steps: [
        { note: 'Nothing added yet.', state: 'x4 = 5 + 0 = 5' },
        { note: 'Add 1 on 2..5: d[2] += 1, d[6] −= 1.', state: 'd = 0 1 0 0 0 −1 0 0' },
        { note: 'Read 4: original 5 plus d[1..4] = 1.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Update every position',
        idea: 'Loop from a to b and add u; reading is O(1).',
        code: java`
void rangeAdd(long[] x, int a, int b, long u) {
    for (int i = a; i <= b; i++) x[i] += u;
}`,
        tc: 'O(n) update, O(1) read',
        sc: 'O(1)',
        why: 'Wide updates make it O(n·q).',
      },
      {
        level: 'better',
        name: 'Difference array, summed on each read',
        idea: 'Updates are O(1) in d, but a read sums d[1..k] with a loop.',
        code: java`
void rangeAdd(long[] d, int a, int b, long u) { d[a] += u; d[b + 1] -= u; }

long read(long[] x, long[] d, int k) {
    long s = x[k];
    for (int i = 1; i <= k; i++) s += d[i];
    return s;
}`,
        tc: 'O(1) update, O(n) read',
        sc: 'O(n)',
        why: 'Now the read is slow.',
        gain: 'Turns a range update into two point updates.',
      },
      {
        level: 'optimal',
        name: 'Fenwick tree over the difference array',
        idea: 'Store d in a Fenwick tree: update = two point adds, read = original value + prefix(k).',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long[] bit;
    static int n;

    static void add(int i, long d) {
        for (; i <= n; i += i & -i) bit[i] += d;
    }

    static long prefix(int i) {
        long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        long[] x = new long[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        bit = new long[n + 2];
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt();
            if (t == 1) {
                int a = nextInt(), b = nextInt(), u = nextInt();
                add(a, u);
                if (b + 1 <= n) add(b + 1, -u);
            } else {
                int k = nextInt();
                sb.append(x[k] + prefix(k)).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'About 2 log n steps per update and log n per read.',
        gain: 'Both operations are logarithmic because a range add is just two point adds in the difference array.',
      },
    ],
    edgeCases: ['Values can reach 10^9 + 2·10^5 · 10^9, so use long.', 'When b = n there is no b+1 to subtract from.', 'Reading a position that was never updated returns its original value.'],
    related: ['cses-1648', 'cses-1646', 'cf-2018C', '/t/arrays-hashing'],
  },
];
