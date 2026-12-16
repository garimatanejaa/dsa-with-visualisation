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

const SIGNED = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + b - '0'; b = in.read(); }
        return neg ? -r : r;
    }`;

export const RANGE_B: Lesson[] = [
  {
    id: 'cses-1652',
    gist: 'An n × n grid has trees (*) and empty squares (.). Answer many questions "how many trees are inside this rectangle?".',
    example: 'rows .*.. / *.** / **.. / ****, rectangle rows 2..3, cols 2..4 → 3 trees',
    intuition:
      'This is prefix sums in two dimensions. Let pre[y][x] count the trees in the rectangle from (1,1) to (y,x). A query rectangle is the big rectangle up to its bottom-right corner, minus the strip above it, minus the strip to its left. The top-left corner was removed twice, so add it back once. That is inclusion-exclusion with four lookups.',
    pattern: { name: '2D prefix sums (inclusion-exclusion)', signals: ['Fixed grid', 'Many rectangle-count or rectangle-sum questions', 'Grid small enough to store (n ≤ 1000)'] },
    dryRun: {
      input: 'grid .*.. / *.** / **.. / ****, query y1=2, x1=2, y2=3, x2=4',
      steps: [
        { note: 'Build pre row by row: cell + above + left − above-left.', state: 'pre rows: 0 1 1 1 / 1 2 3 4 / 2 4 5 6 / 3 6 8 10' },
        { note: 'Whole rectangle to (3,4).', state: 'pre[3][4] = 6' },
        { note: 'Remove rows above (row 1) and columns to the left (col 1).', state: '6 − pre[1][4] − pre[3][1] = 6 − 1 − 2 = 3' },
        { note: 'Add back the corner removed twice.', state: '3 + pre[1][1] = 3 + 0 = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count every cell',
        idea: 'Loop over all cells of the rectangle for each query.',
        code: java`
int count(char[][] g, int y1, int x1, int y2, int x2) {
    int c = 0;
    for (int y = y1; y <= y2; y++)
        for (int x = x1; x <= x2; x++) if (g[y][x] == '*') c++;
    return c;
}`,
        tc: 'O(n²) per query',
        sc: 'O(1)',
        why: 'A full-grid query is 10^6 cells, times 2·10^5 queries.',
      },
      {
        level: 'better',
        name: 'Prefix sums per row',
        idea: 'Store a 1D prefix for each row, then each query adds one subtraction per row.',
        code: java`
int count(int[][] row, int y1, int x1, int y2, int x2) {
    int c = 0;
    for (int y = y1; y <= y2; y++) c += row[y][x2] - row[y][x1 - 1];
    return c;
}`,
        tc: 'O(n) per query',
        sc: 'O(n²)',
        why: 'Still 2·10^8 steps in the worst case.',
        gain: 'Each row is answered in O(1) instead of O(n).',
      },
      {
        level: 'optimal',
        name: '2D prefix sums',
        idea: 'pre[y][x] = tree(y,x) + pre[y−1][x] + pre[y][x−1] − pre[y−1][x−1]; answer with four lookups.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static int nextCell() throws IOException {
        int b = in.read();
        while (b != '.' && b != '*') b = in.read();
        return b == '*' ? 1 : 0;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[][] pre = new int[n + 1][n + 1];
        for (int y = 1; y <= n; y++)
            for (int x = 1; x <= n; x++)
                pre[y][x] = nextCell() + pre[y - 1][x] + pre[y][x - 1] - pre[y - 1][x - 1];
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int y1 = nextInt(), x1 = nextInt(), y2 = nextInt(), x2 = nextInt();
            sb.append(pre[y2][x2] - pre[y1 - 1][x2] - pre[y2][x1 - 1] + pre[y1 - 1][x1 - 1]).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n² + q)',
        sc: 'O(n²)',
        why: 'One pass over the grid, then four lookups per query.',
        gain: 'Inclusion-exclusion turns any rectangle into four prefix rectangles.',
      },
    ],
    edgeCases: ['A 1 × 1 rectangle reads a single cell.', 'Row 0 and column 0 of pre stay 0, so queries touching the border need no special case.', 'Reading the grid as characters avoids building n strings.'],
    related: ['cses-1646', 'cses-1739', 'cf-1982D', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1143',
    gist: 'n hotels each have some free rooms. Groups arrive one by one and need r rooms in one hotel. Give each group the first hotel (lowest number) with enough rooms, or 0 if none has enough.',
    example: 'rooms 3 2 4 1 5 5 2 6, groups 4 4 7 1 1 → 3 5 0 1 1',
    intuition:
      '"The first position with value ≥ r" is a search, and values change after every group. Build a segment tree of maximums. If the root\'s max is below r, no hotel fits. Otherwise walk down: go left whenever the left child\'s max is at least r (that keeps the lowest index), else go right. At the leaf, subtract r and fix the maxima on the way back up.',
    pattern: { name: 'Segment tree descent (first index satisfying a condition)', signals: ['"First position with value ≥ x" questions', 'Values change after each question', 'n up to 2·10^5'] },
    dryRun: {
      input: 'rooms 3 2 4 1 5 5 2 6, groups 4, 4, 7',
      steps: [
        { note: 'Group 4: left half max = 4 ≥ 4, go left; then right quarter (4, 1) has max 4.', state: 'hotel 3, rooms become 3 2 0 1 5 5 2 6' },
        { note: 'Group 4: left half max is now 3, go right; first quarter there (5, 5).', state: 'hotel 5, rooms become 3 2 0 1 1 5 2 6' },
        { note: 'Group 7: root max is 6 < 7.', state: 'print 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan from hotel 1',
        idea: 'For each group, walk hotels in order until one fits.',
        code: java`
int place(long[] h, long r) {
    for (int i = 0; i < h.length; i++)
        if (h[i] >= r) { h[i] -= r; return i + 1; }
    return 0;
}`,
        tc: 'O(n·m)',
        sc: 'O(1)',
        why: 'Large groups that fit only at the end scan everything.',
      },
      {
        level: 'better',
        name: 'Square-root blocks of maximums',
        idea: 'Skip whole blocks whose max is below r, then scan inside the first block that fits and recompute its max.',
        code: java`
int place(long[] h, long[] blockMax, int B, long r) {
    for (int j = 0; j < blockMax.length; j++) {
        if (blockMax[j] < r) continue;
        for (int i = j * B; ; i++) if (h[i] >= r) {
            h[i] -= r;
            long m = 0;
            for (int t = j * B; t < Math.min(h.length, j * B + B); t++) m = Math.max(m, h[t]);
            blockMax[j] = m;
            return i + 1;
        }
    }
    return 0;
}`,
        tc: 'O(m·√n)',
        sc: 'O(√n)',
        why: 'About 9·10^7 steps, workable but heavy.',
        gain: 'Whole blocks are rejected in one comparison.',
      },
      {
        level: 'optimal',
        name: 'Max segment tree with descent',
        idea: 'Go left whenever the left child can fit the group; update the leaf and recompute ancestors.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int size = 1;
        while (size < n) size <<= 1;
        int[] t = new int[2 * size];
        for (int i = 0; i < n; i++) t[size + i] = nextInt();
        for (int i = size - 1; i > 0; i--) t[i] = Math.max(t[2 * i], t[2 * i + 1]);
        StringBuilder sb = new StringBuilder();
        for (int g = 0; g < m; g++) {
            int r = nextInt();
            if (t[1] < r) { sb.append(0); }
            else {
                int i = 1;
                while (i < size) i = t[2 * i] >= r ? 2 * i : 2 * i + 1;
                sb.append(i - size + 1);
                t[i] -= r;
                for (i >>= 1; i > 0; i >>= 1) t[i] = Math.max(t[2 * i], t[2 * i + 1]);
            }
            sb.append(g + 1 < m ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m log n)',
        sc: 'O(n)',
        why: 'One walk down and one walk up per group.',
        gain: 'The stored maximums tell you which half contains the first fit, so the search never backtracks.',
      },
    ],
    edgeCases: ['A group larger than every hotel prints 0 and changes nothing.', 'Several hotels can fit: always take the lowest number, so check the left child first.', 'Padding leaves hold 0 and never fit a group of size ≥ 1.'],
    related: ['cses-1649', 'cses-1749', 'cses-1640', '/t/binary-search'],
  },
  {
    id: 'cses-1749',
    gist: 'A list of n values. n times, remove the element at position p (counted in the list as it is now) and print it.',
    example: '2 6 1 4 2, positions 3 1 3 1 1 → 1 2 2 6 4',
    intuition:
      'Removing from the middle of an array shifts everything after it. Instead never move anything: mark each original slot as alive (1) or removed (0). "Position p in the current list" becomes "the p-th alive slot", which is the first index where the prefix count of 1s reaches p. A Fenwick tree keeps those counts and can find that index by walking down powers of two.',
    pattern: { name: 'Order statistics with a Fenwick tree (k-th alive element)', signals: ['Delete by current position', 'Positions shift after each removal', 'n up to 2·10^5'] },
    dryRun: {
      input: 'values 2 6 1 4 2, positions 3 1 3 1 1',
      steps: [
        { note: 'Alive = 1 1 1 1 1. Third alive slot is 3.', state: 'print 1, alive = 1 1 0 1 1' },
        { note: 'First alive slot is 1.', state: 'print 2, alive = 0 1 0 1 1' },
        { note: 'Third alive slot: slots 2, 4, 5 → slot 5.', state: 'print 2, alive = 0 1 0 1 0' },
        { note: 'First alive is 2, then 4.', state: 'print 6, then 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Remove from an ArrayList',
        idea: 'list.remove(p − 1) shifts the tail left each time.',
        code: java`
StringBuilder removeAll(java.util.ArrayList<Integer> list, int[] p) {
    StringBuilder sb = new StringBuilder();
    for (int pos : p) sb.append(list.remove(pos - 1)).append(' ');
    return sb;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Removing from the front each time moves about n²/2 elements.',
      },
      {
        level: 'better',
        name: 'Square-root buckets',
        idea: 'Keep about √n small lists. Skip whole buckets by their sizes, then remove inside one bucket.',
        code: java`
int removeAt(java.util.List<java.util.ArrayList<Integer>> buckets, int p) {
    for (java.util.ArrayList<Integer> b : buckets) {
        if (p <= b.size()) return b.remove(p - 1);
        p -= b.size();
    }
    throw new IllegalStateException();
}`,
        tc: 'O(n·√n)',
        sc: 'O(n)',
        why: 'Each removal skips at most √n buckets and shifts at most √n items.',
        gain: 'No removal touches the whole list.',
      },
      {
        level: 'optimal',
        name: 'Fenwick tree of alive slots',
        idea: 'Find the p-th 1 with a binary-lifting walk, print that value, then add −1 there.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] x = new int[n + 1], bit = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            x[i] = nextInt();
            bit[i] += 1;
            int j = i + (i & -i);
            if (j <= n) bit[j] += bit[i];
        }
        int log = Integer.highestOneBit(n);
        StringBuilder sb = new StringBuilder();
        for (int s = 0; s < n; s++) {
            int k = nextInt(), pos = 0;
            for (int step = log; step > 0; step >>= 1)
                if (pos + step <= n && bit[pos + step] < k) { pos += step; k -= bit[pos]; }
            pos++;
            sb.append(x[pos]).append(s + 1 < n ? ' ' : '\n');
            for (int i = pos; i <= n; i += i & -i) bit[i]--;
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Finding and removing each cost about 18 steps.',
        gain: 'Slots never move; only the counts change, and counts live in log n nodes.',
      },
    ],
    edgeCases: ['Equal values are fine because slots, not values, are removed.', 'The last removal always has p = 1.', 'Build the Fenwick tree in O(n) by pushing each node into its parent.'],
    related: ['cses-1648', 'cses-1143', 'cses-1144', '/t/binary-search'],
  },
  {
    id: 'cses-1144',
    gist: 'n employees have salaries. Handle two operations: change one employee\'s salary, and count employees whose salary is between a and b.',
    example: 'salaries 3 7 2 2 5: count in [2,3] = 3; set employee 3 to 6; count in [2,3] = 2',
    intuition:
      'Think of a frequency array indexed by salary: "how many have salary in [a, b]" is a range sum over it, and a salary change is −1 at the old value and +1 at the new. Salaries go up to 10^9, so the array would be too big. But only values that ever appear matter. Read all operations first, collect every salary that will ever exist, sort and number them (coordinate compression). Then a Fenwick tree over those numbers answers each count with two binary searches and two prefix sums.',
    pattern: { name: 'Offline coordinate compression + Fenwick', signals: ['Values up to 10^9 but at most a few hundred thousand distinct ones', 'Count elements in a value range', 'Point changes, and all operations can be read up front'] },
    dryRun: {
      input: 'salaries 3 7 2 2 5; ? 2 3; ! 3 6; ? 2 3',
      steps: [
        { note: 'All salaries that ever appear, sorted.', state: '2 3 5 6 7 → indices 1..5' },
        { note: 'Counts by index.', state: '2:2, 3:1, 5:1, 7:1' },
        { note: '? 2 3: salaries ≤ 3 minus salaries ≤ 1.', state: '3 − 0 = 3' },
        { note: '! 3 6: employee 3 had 2, now 6.', state: '2:1, 6:1' },
        { note: '? 2 3 again.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every employee',
        idea: 'Update in O(1), count by scanning all salaries.',
        code: java`
int count(int[] p, int a, int b) {
    int c = 0;
    for (int s : p) if (a <= s && s <= b) c++;
    return c;
}`,
        tc: 'O(n·q)',
        sc: 'O(1)',
        why: '4·10^10 steps in the worst case.',
      },
      {
        level: 'better',
        name: 'Sorted list with binary search',
        idea: 'Keep salaries sorted. A count is two binary searches, but a change removes and inserts in the middle.',
        code: java`
// sorted is an ArrayList<Integer> kept in order
int count(java.util.ArrayList<Integer> sorted, int a, int b) {
    return lowerBound(sorted, b + 1) - lowerBound(sorted, a);
}`,
        tc: 'O(log n) count, O(n) change',
        sc: 'O(n)',
        why: 'Many changes still cost O(n) each.',
        gain: 'Counting becomes fast.',
      },
      {
        level: 'optimal',
        name: 'Compress values, Fenwick over counts',
        idea: 'Read all operations, compress every salary, then −1/+1 on changes and two prefix sums per count.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int nextOp() throws IOException {
        int b = in.read();
        while (b != '?' && b != '!') b = in.read();
        return b;
    }

    static int[] bit;
    static int m;

    static void add(int i, int d) { for (; i <= m; i += i & -i) bit[i] += d; }

    static int prefix(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }

    // number of compressed values <= v
    static int upTo(int[] vals, int v) {
        int lo = 0, hi = vals.length;
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (vals[mid] <= v) lo = mid + 1; else hi = mid; }
        return lo;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] p = new int[n + 1];
        int[] all = new int[n + q];
        int c = 0;
        for (int i = 1; i <= n; i++) all[c++] = p[i] = nextInt();
        int[] type = new int[q], A = new int[q], B = new int[q];
        for (int i = 0; i < q; i++) {
            type[i] = nextOp(); A[i] = nextInt(); B[i] = nextInt();
            if (type[i] == '!') all[c++] = B[i];
        }
        int[] vals = Arrays.stream(all, 0, c).sorted().distinct().toArray();
        m = vals.length;
        bit = new int[m + 1];
        for (int i = 1; i <= n; i++) add(upTo(vals, p[i]), 1);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            if (type[i] == '!') {
                add(upTo(vals, p[A[i]]), -1);
                p[A[i]] = B[i];
                add(upTo(vals, B[i]), 1);
            } else {
                sb.append(prefix(upTo(vals, B[i])) - prefix(upTo(vals, A[i] - 1))).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log (n + q))',
        sc: 'O(n + q)',
        why: 'Sorting once, then a few log steps per operation.',
        gain: 'Compression shrinks a 10^9-wide value line to at most 4·10^5 slots, small enough for a Fenwick tree.',
      },
    ],
    edgeCases: ['Query bounds a and b need not be salaries; count values ≤ b minus values ≤ a − 1 using binary search.', 'A change to the same salary is a −1 and +1 on the same slot.', 'Operation letters ! and ? must be read as characters, not numbers.'],
    related: ['cses-1648', 'cses-1749', 'cses-1734', '/t/binary-search'],
  },
  {
    id: 'cses-2166',
    gist: 'An array with negative values changes over time. Handle two operations: set one value, and report the largest prefix sum of the segment a..b (taking nothing, sum 0, is allowed).',
    example: 'segment 2 −1 3 1 −5 has prefix sums 2, 1, 4, 5, 0, so the answer is 5',
    intuition:
      'A segment tree works whenever you can combine the answers of two halves. For a block, keep its total sum and its best prefix. The best prefix of left + right is either the left\'s best prefix, or the whole left plus the right\'s best prefix: best = max(L.best, L.sum + R.best). With that combine, updates and range queries are standard. Order matters here, so combine left parts and right parts in the right order.',
    pattern: { name: 'Segment tree with a custom merge (sum + best prefix)', signals: ['Range question whose answer is not a plain sum or min', 'The answer for two halves can be built from a few numbers per half', 'Point updates'] },
    dryRun: {
      input: 'x = 1 2 −1 3 1 −5 1 4, query 2..6',
      steps: [
        { note: 'Node for 2 alone: (sum 2, best 2). Node for −1: (−1, 0).', state: 'merge → (1, max(2, 2 + 0)) = (1, 2)' },
        { note: 'Node for 3, 1: (4, 4).', state: 'merge with (1, 2) → (5, max(2, 1 + 4)) = (5, 5)' },
        { note: 'Node for −5: (−5, 0).', state: 'merge → (0, max(5, 5 + 0)) = (0, 5)' },
        { note: 'Answer is the best prefix.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk the segment',
        idea: 'Keep a running sum from a to b and its maximum, starting at 0.',
        code: java`
long bestPrefix(long[] x, int a, int b) {
    long s = 0, best = 0;
    for (int i = a; i <= b; i++) { s += x[i]; best = Math.max(best, s); }
    return best;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'O(n·q) overall.',
      },
      {
        level: 'optimal',
        name: 'Segment tree storing (sum, best prefix)',
        idea: 'Leaves are (v, max(0, v)). Merge with best = max(L.best, L.sum + R.best). Queries combine left pieces from the left and right pieces from the right.',
        code: java`
import java.io.*;

public class Main {
${SIGNED}

    static long[] sum, best;

    static void pull(int i) {
        sum[i] = sum[2 * i] + sum[2 * i + 1];
        best[i] = Math.max(best[2 * i], sum[2 * i] + best[2 * i + 1]);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int size = 1;
        while (size < n) size <<= 1;
        sum = new long[2 * size];
        best = new long[2 * size];
        for (int i = 0; i < n; i++) { long v = nextInt(); sum[size + i] = v; best[size + i] = Math.max(0, v); }
        for (int i = size - 1; i > 0; i--) pull(i);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt(), a = nextInt(), b = nextInt();
            if (t == 1) {
                int i = size + a - 1;
                sum[i] = b; best[i] = Math.max(0, b);
                for (i >>= 1; i > 0; i >>= 1) pull(i);
            } else {
                long ls = 0, lb = 0, rs = 0, rb = 0;
                int l = size + a - 1, r = size + b;
                while (l < r) {
                    if ((l & 1) == 1) { lb = Math.max(lb, ls + best[l]); ls += sum[l]; l++; }
                    if ((r & 1) == 1) { r--; rb = Math.max(best[r], sum[r] + rb); rs += sum[r]; }
                    l >>= 1; r >>= 1;
                }
                sb.append(Math.max(lb, ls + rb)).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'Each operation touches about 2 log n nodes.',
        gain: 'Two numbers per node are enough to merge halves, so the whole segment is never scanned.',
      },
    ],
    edgeCases: ['All-negative segments answer 0 (the empty prefix).', 'Sums reach 2·10^14 in size, so use long.', 'Left and right pieces must be merged in order; best prefix is not symmetric.'],
    related: ['cses-1190', 'cses-1649', 'cses-1643', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1190',
    gist: 'An array with negative values gets m point changes. After each change, print the maximum subarray sum (the empty subarray, sum 0, counts).',
    example: '1 2 −3 5 −1, set x2 = 6 → 1 6 −3 5 −1, best is 1 + 6 − 3 + 5 = 9',
    intuition:
      'Kadane gives the answer in O(n), but redoing it after every change is too slow. Split the array in a segment tree. For a block keep four numbers: total sum, best prefix, best suffix, best subarray. The best subarray of left + right is inside the left, inside the right, or crosses the middle as left suffix + right prefix. Prefix and suffix combine the same way as in the prefix-sum problem. After a change, only the log n nodes above it are recomputed, and the root holds the answer.',
    pattern: { name: 'Segment tree with a 4-value merge (dynamic Kadane)', signals: ['Maximum subarray sum', 'Point updates between questions', 'Need the whole-array answer quickly each time'] },
    dryRun: {
      input: '1 2 −3 5 −1, update x2 = 6',
      steps: [
        { note: 'Left block 1, 6: (sum 7, pre 7, suf 7, best 7).', state: '' },
        { note: 'Right block −3, 5, −1: (sum 1, pre 2, suf 5, best 5).', state: '' },
        { note: 'Crossing the middle: left suffix + right prefix.', state: '7 + 2 = 9' },
        { note: 'best = max(7, 5, 9).', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Kadane after every update',
        idea: 'Change the value, then run Kadane over the whole array.',
        code: java`
long kadane(long[] x) {
    long cur = 0, best = 0;
    for (long v : x) { cur = Math.max(0, cur + v); best = Math.max(best, cur); }
    return best;
}`,
        tc: 'O(n·m)',
        sc: 'O(1)',
        why: '4·10^10 steps in the worst case.',
      },
      {
        level: 'optimal',
        name: 'Segment tree with (sum, prefix, suffix, best)',
        idea: 'pre = max(L.pre, L.sum + R.pre), suf = max(R.suf, R.sum + L.suf), best = max(L.best, R.best, L.suf + R.pre).',
        code: java`
import java.io.*;

public class Main {
${SIGNED}

    static long[] sum, pre, suf, best;

    static void leaf(int i, long v) {
        sum[i] = v;
        pre[i] = suf[i] = best[i] = Math.max(0, v);
    }

    static void pull(int i) {
        int l = 2 * i, r = 2 * i + 1;
        sum[i] = sum[l] + sum[r];
        pre[i] = Math.max(pre[l], sum[l] + pre[r]);
        suf[i] = Math.max(suf[r], sum[r] + suf[l]);
        best[i] = Math.max(Math.max(best[l], best[r]), suf[l] + pre[r]);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int size = 1;
        while (size < n) size <<= 1;
        sum = new long[2 * size]; pre = new long[2 * size];
        suf = new long[2 * size]; best = new long[2 * size];
        for (int i = 0; i < n; i++) leaf(size + i, nextInt());
        for (int i = size - 1; i > 0; i--) pull(i);
        StringBuilder sb = new StringBuilder();
        while (m-- > 0) {
            int k = nextInt(), v = nextInt();
            int i = size + k - 1;
            leaf(i, v);
            for (i >>= 1; i > 0; i >>= 1) pull(i);
            sb.append(best[1]).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m log n)',
        sc: 'O(n)',
        why: 'Each update recomputes about 18 nodes.',
        gain: 'Kadane\'s answer is rebuilt from cached halves, so only the changed path is redone.',
      },
    ],
    edgeCases: ['If every value is negative the answer is 0.', 'Padding leaves are all zeros, which do not change any of the four values.', 'Use long: a subarray can sum to 2·10^14.'],
    related: ['cses-2166', 'cses-1643', 'cses-1649', '/t/dynamic-programming'],
  },
];
