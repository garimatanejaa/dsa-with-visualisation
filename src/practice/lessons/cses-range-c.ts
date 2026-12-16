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

export const RANGE_C: Lesson[] = [
  {
    id: 'cses-2206',
    gist: 'Buildings 1..n each have a pizzeria with price p. Ordering from building a to building k costs p_a + |a − k|. Handle price changes, and for a building k report the cheapest delivered pizza.',
    example: 'prices 8 6 4 5 7 5, building 2 → min over a of p_a + |a − 2| = 5',
    intuition:
      'The absolute value is what makes this hard, so split on its sign. Pizzerias to the left (a ≤ k) cost p_a − a + k, and those to the right (a ≥ k) cost p_a + a − k. Now k is just a constant added at the end. So keep two arrays, L[a] = p_a − a and R[a] = p_a + a, and the answer is min( min L[1..k] + k, min R[k..n] − k ). Both are range minimums with point updates: two segment trees.',
    pattern: { name: 'Split |a − k| into two cases, then range min', signals: ['Cost has |i − j|', 'Removing the absolute value leaves a term that depends only on i', 'Point updates and range minimums'] },
    dryRun: {
      input: 'p = 8 6 4 5 7 5, query k = 2, then set p5 = 1, query k = 2',
      steps: [
        { note: 'L = p − a.', state: 'L = 7 4 1 1 2 −1' },
        { note: 'R = p + a.', state: 'R = 9 8 7 9 12 11' },
        { note: 'k = 2: min L[1..2] + 2 = 6, min R[2..6] − 2 = 5.', state: 'answer 5' },
        { note: 'Set p5 = 1: L5 = −4, R5 = 6.', state: 'min R[2..6] − 2 = 4' },
        { note: 'Left side still 6.', state: 'answer 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every pizzeria',
        idea: 'For a query, compute p_a + |a − k| for all a.',
        code: java`
long cheapest(long[] p, int k) {
    long best = Long.MAX_VALUE;
    for (int a = 1; a < p.length; a++) best = Math.min(best, p[a] + Math.abs(a - k));
    return best;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'O(n·q) overall.',
      },
      {
        level: 'optimal',
        name: 'Two min segment trees on p − a and p + a',
        idea: 'Prefix min of L plus k, suffix min of R minus k; an update changes one leaf in each tree.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static int size;

    static void set(long[] t, int i, long v) {
        i += size;
        t[i] = v;
        for (i >>= 1; i > 0; i >>= 1) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
    }

    static long min(long[] t, int l, int r) { // inclusive, 0-based
        long m = Long.MAX_VALUE;
        for (l += size, r += size + 1; l < r; l >>= 1, r >>= 1) {
            if ((l & 1) == 1) m = Math.min(m, t[l++]);
            if ((r & 1) == 1) m = Math.min(m, t[--r]);
        }
        return m;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        size = 1;
        while (size < n) size <<= 1;
        long[] L = new long[2 * size], R = new long[2 * size];
        java.util.Arrays.fill(L, Long.MAX_VALUE);
        java.util.Arrays.fill(R, Long.MAX_VALUE);
        for (int a = 1; a <= n; a++) {
            long p = nextInt();
            L[size + a - 1] = p - a;
            R[size + a - 1] = p + a;
        }
        for (int i = size - 1; i > 0; i--) {
            L[i] = Math.min(L[2 * i], L[2 * i + 1]);
            R[i] = Math.min(R[2 * i], R[2 * i + 1]);
        }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            if (nextInt() == 1) {
                int k = nextInt();
                long x = nextInt();
                set(L, k - 1, x - k);
                set(R, k - 1, x + k);
            } else {
                int k = nextInt();
                long best = Math.min(min(L, 0, k - 1) + k, min(R, k - 1, n - 1) - k);
                sb.append(best).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'Each operation is two segment tree walks.',
        gain: 'Removing the absolute value turns a cost that depends on both a and k into a stored value plus a constant.',
      },
    ],
    edgeCases: ['The pizzeria in building k itself counts on both sides; that is fine because both formulas give p_k there.', 'p − a can be negative, so do not fill unused leaves with 0; use a very large value.', 'Use long to be safe with the ± k terms.'],
    related: ['cses-1649', 'cses-1647', 'cf-1826D', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1734',
    gist: 'For many ranges [a, b] of a fixed array, report how many different values appear in the range.',
    example: '3 2 3 1 2: range 1..3 has {3, 2} → 2; range 2..4 has {2, 3, 1} → 3',
    intuition:
      'Count each value only at its last occurrence inside the range. If you sweep the right end b from left to right and keep a 1 only at the latest position seen for every value, then "distinct values in [a, b]" is just the number of 1s at positions a..b. When a value appears again, move its 1 from the old position to the new one. So sort the queries by b, sweep, and answer each with a Fenwick range sum.',
    pattern: { name: 'Offline sweep by right end + "last occurrence" Fenwick', signals: ['Count distinct values in a range', 'No updates, so queries can be answered in any order', 'n and q up to 2·10^5'] },
    dryRun: {
      input: 'x = 3 2 3 1 2, queries (1,3), (2,4), (1,5)',
      steps: [
        { note: 'b = 1, 2: marks at 1 (value 3) and 2 (value 2).', state: 'marks 1 1 0 0 0' },
        { note: 'b = 3: value 3 seen at 1 before, move its mark to 3.', state: 'marks 0 1 1 0 0' },
        { note: 'Query (1,3): marks in 1..3.', state: '2' },
        { note: 'b = 4: value 1 is new.', state: 'marks 0 1 1 1 0; query (2,4) = 3' },
        { note: 'b = 5: value 2 moves from 2 to 5.', state: 'marks 0 0 1 1 1; query (1,5) = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Hash set per query',
        idea: 'Put every value of the range into a set and report its size.',
        code: java`
int distinct(int[] x, int a, int b) {
    java.util.HashSet<Integer> s = new java.util.HashSet<>();
    for (int i = a; i <= b; i++) s.add(x[i]);
    return s.size();
}`,
        tc: 'O(n) per query',
        sc: 'O(n)',
        why: 'O(n·q) with heavy hashing.',
      },
      {
        level: 'better',
        name: 'Mo\'s algorithm',
        idea: 'Sort queries into √n blocks by a, then by b, and move the two ends step by step while keeping a count per value.',
        code: java`
// add(i): if (cnt[c[i]]++ == 0) distinct++;
// remove(i): if (--cnt[c[i]] == 0) distinct--;
// queries sorted by (a / B, b); slide curL and curR to each query`,
        tc: 'O((n + q)·√n)',
        sc: 'O(n)',
        why: 'About 9·10^7 moves: works, but tight in Java.',
        gain: 'Neighbouring queries share most of their range.',
      },
      {
        level: 'optimal',
        name: 'Sweep b, Fenwick of last occurrences',
        idea: 'Compress values, sort queries by b, move each value\'s mark to its newest position, then sum marks on [a, b].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int n;
    static int[] bit;

    static void add(int i, int d) { for (; i <= n; i += i & -i) bit[i] += d; }

    static int prefix(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        int[] x = new int[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        int[] sorted = Arrays.copyOfRange(x, 1, n + 1);
        Arrays.sort(sorted);
        int[] c = new int[n + 1];
        for (int i = 1; i <= n; i++) c[i] = Arrays.binarySearch(sorted, x[i]);
        int[] qa = new int[q], qb = new int[q];
        // bucket queries by right end
        int[] head = new int[n + 1], next = new int[q];
        Arrays.fill(head, -1);
        for (int i = 0; i < q; i++) {
            qa[i] = nextInt(); qb[i] = nextInt();
            next[i] = head[qb[i]]; head[qb[i]] = i;
        }
        bit = new int[n + 1];
        int[] last = new int[n];
        int[] ans = new int[q];
        for (int b = 1; b <= n; b++) {
            if (last[c[b]] != 0) add(last[c[b]], -1);
            last[c[b]] = b;
            add(b, 1);
            for (int i = head[b]; i != -1; i = next[i]) ans[i] = prefix(b) - prefix(qa[i] - 1);
        }
        StringBuilder sb = new StringBuilder();
        for (int v : ans) sb.append(v).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n + q)',
        why: 'Each position is marked and unmarked once, each query is two prefix sums.',
        gain: 'Keeping only the last occurrence makes "distinct" a plain range sum.',
      },
    ],
    edgeCases: ['Values up to 10^9: compress them so the "last" array stays small.', 'Answers must be printed in input order, not sorted order.', 'A range of length 1 always answers 1.'],
    related: ['cses-1144', 'cses-1648', 'cses-1640', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1739',
    gist: 'An n × n forest grid changes: a query can flip one cell between tree and empty. Other queries count trees in a rectangle.',
    example: 'after flipping (3,3) from . to *, rectangle rows 2..3, cols 2..4 goes from 3 trees to 4',
    intuition:
      'Static 2D prefix sums break as soon as one cell changes, since up to n² prefixes shift. A 2D Fenwick tree is a Fenwick tree of Fenwick trees: the outer index walks rows with i += i & −i, and for each of those rows the inner index walks columns the same way. A flip touches log² n cells, a prefix rectangle sums log² n cells, and inclusion-exclusion with four prefixes gives any rectangle.',
    pattern: { name: '2D Fenwick tree', signals: ['Grid with point changes', 'Rectangle sum or count questions', 'n up to about 1000, so n² memory is fine'] },
    dryRun: {
      input: 'grid .*.. / *.** / **.. / ****, rect (2,2)-(3,4), flip (3,3), same rect',
      steps: [
        { note: 'Rectangle (2,2)-(3,4) by four prefixes.', state: '3' },
        { note: 'Flip (3,3): it was empty, so add +1 along rows 3, 4 and columns 3, 4.', state: 'cell (3,3) is now a tree' },
        { note: 'Same rectangle again.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count cells per query',
        idea: 'Flip in O(1); count by looping over the rectangle.',
        code: java`
int count(boolean[][] tree, int y1, int x1, int y2, int x2) {
    int c = 0;
    for (int y = y1; y <= y2; y++)
        for (int x = x1; x <= x2; x++) if (tree[y][x]) c++;
    return c;
}`,
        tc: 'O(n²) per query',
        sc: 'O(1)',
        why: 'Up to 10^6 cells per query.',
      },
      {
        level: 'better',
        name: 'One Fenwick tree per row',
        idea: 'A flip updates one row\'s Fenwick in O(log n); a query adds up each row in the rectangle.',
        code: java`
int count(int[][] rowBit, int y1, int x1, int y2, int x2) {
    int c = 0;
    for (int y = y1; y <= y2; y++) c += prefix(rowBit[y], x2) - prefix(rowBit[y], x1 - 1);
    return c;
}`,
        tc: 'O(log n) flip, O(n log n) query',
        sc: 'O(n²)',
        why: 'Tall rectangles still cost n rows each.',
        gain: 'Each row is answered in log n.',
      },
      {
        level: 'optimal',
        name: '2D Fenwick tree',
        idea: 'Nest the Fenwick walk in both dimensions; answer rectangles with inclusion-exclusion.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static int n;
    static int[][] bit;
    static boolean[][] tree;

    static void add(int y, int x, int d) {
        for (int i = y; i <= n; i += i & -i)
            for (int j = x; j <= n; j += j & -j) bit[i][j] += d;
    }

    static int prefix(int y, int x) {
        int s = 0;
        for (int i = y; i > 0; i -= i & -i)
            for (int j = x; j > 0; j -= j & -j) s += bit[i][j];
        return s;
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        bit = new int[n + 1][n + 1];
        tree = new boolean[n + 1][n + 1];
        for (int y = 1; y <= n; y++)
            for (int x = 1; x <= n; x++) {
                int b = in.read();
                while (b != '.' && b != '*') b = in.read();
                if (b == '*') { tree[y][x] = true; add(y, x, 1); }
            }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            if (nextInt() == 1) {
                int y = nextInt(), x = nextInt();
                add(y, x, tree[y][x] ? -1 : 1);
                tree[y][x] = !tree[y][x];
            } else {
                int y1 = nextInt(), x1 = nextInt(), y2 = nextInt(), x2 = nextInt();
                sb.append(prefix(y2, x2) - prefix(y1 - 1, x2) - prefix(y2, x1 - 1) + prefix(y1 - 1, x1 - 1)).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n² log² n + q log² n)',
        sc: 'O(n²)',
        why: 'About 100 cells per flip or prefix.',
        gain: 'Both dimensions use the same log-sized blocks, so no full row or column is walked.',
      },
    ],
    edgeCases: ['A flip goes both ways, so keep the grid to know whether to add +1 or −1.', 'Inclusion-exclusion needs row 0 and column 0 to read as 0, which the Fenwick loops already give.', 'Building by n² single adds is fine for n = 1000.'],
    related: ['cses-1652', 'cses-1648', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1735',
    gist: 'Handle three range operations on an array: add x to every value in [a, b], set every value in [a, b] to x, and report the sum of [a, b].',
    example: '2 3 1 1 5 3: sum 3..5 = 7; add 2 on 2..4 → sum 11; set 2..4 to 5 → sum 15',
    intuition:
      'Range updates on a segment tree are made fast with lazy propagation: when an update fully covers a node, change that node\'s sum and leave a note ("pending") instead of visiting its children. The note is pushed down only when you later need to go below that node. With two kinds of updates, the note must describe their combination. Keep (set, add): a set wipes any older add, and an add on top of a set simply changes the set value. So each node holds at most one pending set and one pending add.',
    pattern: { name: 'Lazy segment tree with two composable updates', signals: ['Range updates and range sums interleaved', 'More than one kind of range update', 'Need to define how pending updates combine'] },
    dryRun: {
      input: '2 3 1 1 5 3; sum 3..5; add 2 on 2..4; sum 3..5; set 2..4 to 5; sum 3..5',
      steps: [
        { note: 'Sum 3..5.', state: '1 + 1 + 5 = 7' },
        { note: 'Add 2 on 2..4: covered nodes get sum += 2 · length and a pending add.', state: 'array is now 2 5 3 3 5 3' },
        { note: 'Sum 3..5.', state: '3 + 3 + 5 = 11' },
        { note: 'Set 2..4 to 5: covered nodes get sum = 5 · length, pending set 5, pending add cleared.', state: 'array is now 2 5 5 5 5 3' },
        { note: 'Sum 3..5.', state: '15' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Loop over the range for everything',
        idea: 'Each add, set or sum visits every index in [a, b].',
        code: java`
void add(long[] x, int a, int b, long v) { for (int i = a; i <= b; i++) x[i] += v; }
void set(long[] x, int a, int b, long v) { for (int i = a; i <= b; i++) x[i] = v; }`,
        tc: 'O(n) per operation',
        sc: 'O(1)',
        why: 'O(n·q).',
      },
      {
        level: 'optimal',
        name: 'Lazy segment tree with (set, add) tags',
        idea: 'apply(node, set, add): if set is present, sum = set · len, tag becomes (set, 0); then sum += add · len and add goes onto the set tag if there is one, else onto the add tag.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long[] sum, setTag, addTag;

    static void apply(int node, int len, long set, long add) {
        if (set != 0) { sum[node] = set * len; setTag[node] = set; addTag[node] = 0; }
        if (add != 0) {
            sum[node] += add * len;
            if (setTag[node] != 0) setTag[node] += add; else addTag[node] += add;
        }
    }

    static void push(int node, int l, int r) {
        int m = (l + r) / 2;
        apply(2 * node, m - l + 1, setTag[node], addTag[node]);
        apply(2 * node + 1, r - m, setTag[node], addTag[node]);
        setTag[node] = addTag[node] = 0;
    }

    static void build(int node, int l, int r, long[] x) {
        if (l == r) { sum[node] = x[l]; return; }
        int m = (l + r) / 2;
        build(2 * node, l, m, x);
        build(2 * node + 1, m + 1, r, x);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
    }

    static void update(int node, int l, int r, int a, int b, long set, long add) {
        if (b < l || r < a) return;
        if (a <= l && r <= b) { apply(node, r - l + 1, set, add); return; }
        push(node, l, r);
        int m = (l + r) / 2;
        update(2 * node, l, m, a, b, set, add);
        update(2 * node + 1, m + 1, r, a, b, set, add);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
    }

    static long query(int node, int l, int r, int a, int b) {
        if (b < l || r < a) return 0;
        if (a <= l && r <= b) return sum[node];
        push(node, l, r);
        int m = (l + r) / 2;
        return query(2 * node, l, m, a, b) + query(2 * node + 1, m + 1, r, a, b);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] x = new long[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        sum = new long[4 * n]; setTag = new long[4 * n]; addTag = new long[4 * n];
        build(1, 1, n, x);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt(), a = nextInt(), b = nextInt();
            if (t == 1) update(1, 1, n, a, b, 0, nextInt());
            else if (t == 2) update(1, 1, n, a, b, nextInt(), 0);
            else sb.append(query(1, 1, n, a, b)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'Each update or query visits O(log n) nodes and pushes tags only along its path.',
        gain: 'A covered node is updated in O(1) and its children are touched only when someone needs them.',
      },
    ],
    edgeCases: ['Set values are at least 1, so 0 can mean "no pending set".', 'Order matters: set then add is a set to (x + add); add then set is just the set.', 'Sums can reach about 4·10^16, which fits in long.'],
    related: ['cses-1736', 'cses-1651', 'cses-1648', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1736',
    gist: 'Handle two operations: add 1, 2, 3, … to the values from a to b (1 to the a-th, 2 to the next, and so on), and report the sum of [a, b].',
    example: '4 2 3 1 7: sum 1..5 = 17; add 1..5 on 1..5 → sum 17 + 15 = 32',
    intuition:
      'The added amounts form an arithmetic progression. Any part of a progression is still a progression, described by its first term and its step. So a lazy tag can be (first, step): the node\'s sum grows by first · len + step · len(len−1)/2. When the tag is pushed down, the left child gets the same (first, step), and the right child starts further along: (first + step · leftLength, step). Two progressions added together are again a progression, so tags simply add.',
    pattern: { name: 'Lazy segment tree with arithmetic-progression tags', signals: ['Range update adds a linear function of the position', 'Range sums', 'Tags can be added together'] },
    dryRun: {
      input: '4 2 3 1 7; sum 1..5; add on 1..5; sum 1..5',
      steps: [
        { note: 'Sum 1..5.', state: '17' },
        { note: 'Add on 1..5 covers the root: tag (first 1, step 1), length 5.', state: 'sum += 1·5 + 1·5·4/2 = 15' },
        { note: 'Sum 1..5.', state: '32' },
        { note: 'If we later go down, left child (1..3) gets (1, 1), right child (4..5) gets (1 + 3, 1) = (4, 1).', state: 'adds 1,2,3 and 4,5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Add term by term',
        idea: 'For an update, loop i from a to b and add i − a + 1.',
        code: java`
void addProgression(long[] x, int a, int b) {
    for (int i = a; i <= b; i++) x[i] += i - a + 1;
}`,
        tc: 'O(n) per operation',
        sc: 'O(1)',
        why: 'O(n·q).',
      },
      {
        level: 'optimal',
        name: 'Lazy segment tree with (first, step) tags',
        idea: 'When node [l, r] is fully covered by an update starting at a, it receives first = l − a + 1, step = 1.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long[] sum, first, step;

    static void apply(int node, long len, long f, long d) {
        sum[node] += f * len + d * len * (len - 1) / 2;
        first[node] += f;
        step[node] += d;
    }

    static void push(int node, int l, int r) {
        if (first[node] == 0 && step[node] == 0) return;
        int m = (l + r) / 2;
        long leftLen = m - l + 1;
        apply(2 * node, leftLen, first[node], step[node]);
        apply(2 * node + 1, r - m, first[node] + step[node] * leftLen, step[node]);
        first[node] = step[node] = 0;
    }

    static void build(int node, int l, int r, long[] x) {
        if (l == r) { sum[node] = x[l]; return; }
        int m = (l + r) / 2;
        build(2 * node, l, m, x);
        build(2 * node + 1, m + 1, r, x);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
    }

    static void update(int node, int l, int r, int a, int b) {
        if (b < l || r < a) return;
        if (a <= l && r <= b) { apply(node, r - l + 1, l - a + 1, 1); return; }
        push(node, l, r);
        int m = (l + r) / 2;
        update(2 * node, l, m, a, b);
        update(2 * node + 1, m + 1, r, a, b);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
    }

    static long query(int node, int l, int r, int a, int b) {
        if (b < l || r < a) return 0;
        if (a <= l && r <= b) return sum[node];
        push(node, l, r);
        int m = (l + r) / 2;
        return query(2 * node, l, m, a, b) + query(2 * node + 1, m + 1, r, a, b);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] x = new long[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        sum = new long[4 * n]; first = new long[4 * n]; step = new long[4 * n];
        build(1, 1, n, x);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt(), a = nextInt(), b = nextInt();
            if (t == 1) update(1, 1, n, a, b);
            else sb.append(query(1, 1, n, a, b)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'Each operation visits O(log n) nodes.',
        gain: 'A whole progression on a node is summarised by two numbers, so covered nodes are updated in O(1).',
      },
    ],
    edgeCases: ['The first term depends on where the node starts relative to a, not on 1.', 'len · (len − 1) / 2 must be computed in long.', 'Totals can reach about 2·10^5 · 2·10^5 · 2·10^5 / 2 = 4·10^15, still inside long.'],
    related: ['cses-1735', 'cses-1651', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2416',
    gist: 'For a range [a, b], each operation adds 1 to one element. Report the fewest operations to make the range non-decreasing.',
    example: '2 10 4 2 → raise 4 and 2 up to 10: 6 + 8 = 14',
    intuition:
      'Inside a range, the cheapest fix raises each element exactly to the maximum seen so far from a. So cost = Σ (prefix max) − Σ x over [a, b]. The second sum is a prefix-sum lookup. For the first, notice that the prefix max from a is constant until the next strictly larger element: it is x[a] until nxt[a] − 1, then x[nxt[a]] until nxt[nxt[a]] − 1, and so on. Following nxt is a jump chain, so binary lifting can sum whole stretches of that chain at once, as long as the jump lands no further than b + 1. The last partial stretch is x[i] · (b − i + 1).',
    pattern: { name: 'Next greater element + binary lifting with sums', signals: ['Answer depends on running maximum from a start point', 'Many range queries, no updates', 'Jumping to the next greater element forms a chain'] },
    dryRun: {
      input: 'x = 2 10 4 2 5, query (1,4)',
      steps: [
        { note: 'Next strictly greater: nxt = 2, 6, 5, 5, 6 (6 means none).', state: '' },
        { note: 'From 1: stretch 1..1 has max 2. nxt[1] = 2 ≤ 5, jump.', state: 'sum of maxima = 2' },
        { note: 'From 2: nxt[2] = 6 > 5, so take the partial stretch 2..4 at max 10.', state: '2 + 10·3 = 32' },
        { note: 'Subtract Σ x[1..4] = 18.', state: '32 − 18 = 14' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk with a running maximum',
        idea: 'For each query, scan a..b and add (max so far − x[i]).',
        code: java`
long cost(long[] x, int a, int b) {
    long mx = 0, c = 0;
    for (int i = a; i <= b; i++) { mx = Math.max(mx, x[i]); c += mx - x[i]; }
    return c;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'O(n·q).',
      },
      {
        level: 'optimal',
        name: 'Binary lifting on next-greater jumps',
        idea: 'up[k][i] is 2^k jumps along nxt; cost[k][i] is the sum of maxima over those stretches. Jump greedily while staying ≤ b + 1.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] x = new long[n + 2], pre = new long[n + 1];
        for (int i = 1; i <= n; i++) { x[i] = nextInt(); pre[i] = pre[i - 1] + x[i]; }
        int LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        int[][] up = new int[LOG][n + 2];
        long[][] cost = new long[LOG][n + 2];
        int[] stack = new int[n + 1];
        int top = 0;
        up[0][n + 1] = n + 1;
        for (int i = n; i >= 1; i--) {
            while (top > 0 && x[stack[top - 1]] <= x[i]) top--;
            up[0][i] = top == 0 ? n + 1 : stack[top - 1];
            cost[0][i] = x[i] * (up[0][i] - i);
            stack[top++] = i;
        }
        for (int k = 1; k < LOG; k++)
            for (int i = 1; i <= n + 1; i++) {
                int mid = up[k - 1][i];
                up[k][i] = up[k - 1][mid];
                cost[k][i] = cost[k - 1][i] + cost[k - 1][mid];
            }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt();
            int i = a;
            long total = 0;
            for (int k = LOG - 1; k >= 0; k--)
                if (up[k][i] <= b + 1) { total += cost[k][i]; i = up[k][i]; }
            if (i <= b) total += x[i] * (b - i + 1);
            sb.append(total - (pre[b] - pre[a - 1])).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'About 18 jumps per query.',
        gain: 'The running maximum only changes at next-greater positions, and binary lifting skips many of them at once.',
      },
    ],
    edgeCases: ['Use strictly greater for nxt; equal values keep the same maximum anyway.', 'The sentinel n + 1 must jump to itself with cost 0.', 'Costs reach about 2·10^5 · 10^9, so use long.'],
    related: ['cses-1645', 'cses-1664', '/t/stacks-queues'],
  },
];
