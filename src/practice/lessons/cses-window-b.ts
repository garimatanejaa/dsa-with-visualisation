import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }`;

const RANKS = java`
    // rank[i] = 1-based place of (x[i], i) in sorted order, so equal values get different ranks
    static int[] valueAt;

    static int[] ranks(int[] x) {
        int n = x.length;
        long[] key = new long[n];
        for (int i = 0; i < n; i++) key[i] = (long) x[i] << 18 | i;
        Arrays.sort(key);
        int[] rank = new int[n];
        valueAt = new int[n + 1];
        for (int r = 0; r < n; r++) {
            int i = (int) (key[r] & ((1 << 18) - 1));
            rank[i] = r + 1;
            valueAt[r + 1] = x[i];
        }
        return rank;
    }`;

const KTH = java`
    static int N, LOG;
    static int[] cnt;

    static void addCnt(int i, int d) { for (; i <= N; i += i & -i) cnt[i] += d; }

    // smallest rank r whose prefix count reaches t
    static int kth(int t) {
        int pos = 0;
        for (int pw = LOG; pw > 0; pw >>= 1)
            if (pos + pw <= N && cnt[pos + pw] < t) { pos += pw; t -= cnt[pos]; }
        return pos + 1;
    }

    static void initKth(int n) {
        N = n;
        cnt = new int[n + 1];
        LOG = Integer.highestOneBit(n);
    }`;

export const WINDOW_B: Lesson[] = [
  {
    id: 'cses-3219',
    gist: 'For every window of k consecutive values, find the mex: the smallest non-negative integer that does not appear in the window.',
    example: '1 2 1 0 5 1 1 0, k = 3 → 0 3 2 2 0 2',
    intuition:
      'A window of k values can cover at most 0, 1, …, k − 1, so its mex is never above k. That means values bigger than k can be ignored completely. Keep counts for 0..k and a sorted set of the values whose count is 0. A count rising from 0 removes the value from the set, a count falling to 0 adds it back, and the mex is the smallest value in the set.',
    pattern: { name: 'Bounded answer plus a set of missing values', signals: ['Mex or first missing number', 'Answer bounded by the window size', 'Counts change by ±1'] },
    dryRun: {
      input: '1 2 1 0 5 1 1 0, k = 3',
      steps: [
        { note: 'Window 1 2 1: 0 is missing.', state: 'mex 0' },
        { note: '1 leaves (count 1 left), 0 enters.', state: 'missing {3} → mex 3' },
        { note: '2 leaves (count 0, missing again), 5 enters (above k, ignored).', state: 'mex 2' },
        { note: 'Continue: 0 5 1 → 2, 5 1 1 → 0, 1 1 0 → 2.', state: '0 3 2 2 0 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Mark and scan per window',
        idea: 'Mark every value of the window, then look for the first unmarked one.',
        code: java`
boolean[] seen = new boolean[k + 1];
for (int j = i; j < i + k; j++) if (x[j] <= k) seen[x[j]] = true;
int mex = 0;
while (seen[mex]) mex++;`,
        tc: 'O(n·k)',
        sc: 'O(k)',
        why: 'Quadratic for large k.',
      },
      {
        level: 'better',
        name: 'Sliding counts, then scan from 0',
        idea: 'Keep counts while sliding, but still scan upward for the first zero.',
        code: java`
int mex = 0;
while (cnt[mex] > 0) mex++;`,
        tc: 'O(n·k) worst case',
        sc: 'O(k)',
        why: 'Counting is cheap now, but the scan can still be long.',
        gain: 'Each window no longer rebuilds its counts.',
      },
      {
        level: 'optimal',
        name: 'Counts plus a TreeSet of missing values',
        idea: 'Only values 0..k matter; the smallest missing one is the first element of the set.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] x = new int[n];
        for (int i = 0; i < n; i++) x[i] = nextInt();
        int[] cnt = new int[k + 1];
        TreeSet<Integer> missing = new TreeSet<>();
        for (int v = 0; v <= k; v++) missing.add(v);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            int v = x[i];
            if (v <= k && cnt[v]++ == 0) missing.remove(v);
            if (i >= k) {
                int u = x[i - k];
                if (u <= k && --cnt[u] == 0) missing.add(u);
            }
            if (i >= k - 1) sb.append(missing.first()).append(i == n - 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log k)',
        sc: 'O(k)',
        why: 'Each step changes at most two counts and does at most two set operations.',
        gain: 'The mex is read in O(log k) instead of scanned.',
      },
    ],
    edgeCases: ['Values above k never change the mex, so skip them', 'Values can be 0', 'The mex of a window holding 0..k − 1 is k'],
    related: ['cses-3222', 'cses-3224', 'cses-1076', '/t/arrays-hashing'],
    viz: 'window',
  },
  {
    id: 'cses-1076',
    gist: 'For every window of k consecutive values, find the median; when k is even, take the lower of the two middle values.',
    example: '2 4 3 5 8 1 2 1, k = 3 → 3 4 5 5 2 1',
    intuition:
      'The median is the ((k + 1) / 2)-th smallest value of the window. So the question is “k-th smallest in a set that gains one value and loses one value each step.” Give every position its own rank in sorted order (ties broken by position), and keep a Fenwick tree that marks which ranks are in the window. Walking down the Fenwick tree finds the rank where the prefix count first reaches (k + 1) / 2.',
    pattern: { name: 'Order statistics with a Fenwick tree', signals: ['k-th smallest, median or percentile', 'Elements inserted and deleted one at a time', 'Values large: rank them first'] },
    dryRun: {
      input: '2 4 3 5 8 1 2 1, k = 3',
      steps: [
        { note: 'Window 2 4 3, the 2nd smallest.', state: '3' },
        { note: '2 leaves, 5 enters: 3 4 5.', state: '4' },
        { note: '4 leaves, 8 enters: 3 5 8 → 5; then 5 8 1 → 5.', state: '5 5' },
        { note: '8 1 2 → 2; 1 2 1 → 1.', state: '3 4 5 5 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Sort every window',
        idea: 'Copy the window, sort it, take the middle.',
        code: java`
int[] w = Arrays.copyOfRange(x, i, i + k);
Arrays.sort(w);
sb.append(w[(k - 1) / 2]).append(' ');`,
        tc: 'O(n·k log k)',
        sc: 'O(k)',
        why: 'Hopeless when k is large.',
      },
      {
        level: 'better',
        name: 'Two balanced multisets',
        idea: 'A low half and a high half (TreeMaps with counts); rebalance so low holds (k + 1) / 2 values. The median is the largest in low.',
        code: java`
// insert into low or high by comparing with low.lastKey()
// remove from whichever half holds the value
// move one value across until size(low) == (k + 1) / 2
sb.append(low.lastKey()).append(' ');`,
        tc: 'O(n log k)',
        sc: 'O(k)',
        why: 'Fast enough, but the duplicate handling in TreeMaps is fiddly and slow.',
        gain: 'Each step is O(log k).',
      },
      {
        level: 'optimal',
        name: 'Unique ranks and a Fenwick k-th search',
        idea: 'Mark ranks in a Fenwick tree; binary lifting finds the ((k + 1) / 2)-th mark.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${RANKS}
${KTH}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] x = new int[n];
        for (int i = 0; i < n; i++) x[i] = nextInt();
        int[] rank = ranks(x);
        initKth(n);
        int mid = (k + 1) / 2;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            addCnt(rank[i], 1);
            if (i >= k) addCnt(rank[i - k], -1);
            if (i >= k - 1) sb.append(valueAt[kth(mid)]).append(i == n - 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One sort, then two updates and one descent per step.',
        gain: 'No duplicates to handle: every position has its own rank.',
      },
    ],
    edgeCases: ['Even k takes the lower middle: (k + 1) / 2 does that', 'Equal values are fine because ranks are unique', 'k = 1: every value is its own median'],
    related: ['cses-1077', 'cses-3223', 'cses-1144', '/t/heaps'],
    viz: 'window',
  },
  {
    id: 'cses-1077',
    gist: 'For every window of k consecutive values, find the cheapest total cost to make all values equal, where changing a value by d costs d.',
    example: '2 4 3 5 8 1 2 1, k = 3 → 2 2 5 7 7 1',
    intuition:
      'The sum of distances |v − t| is smallest when t is a median of the window: moving t away from the median moves it closer to fewer values than it moves away from. So the cost is (median × number of values below it − their sum) + (sum of values above it − median × their count). Find the median as in Sliding Window Median, and keep a second Fenwick tree of sums so the sum of the lower half is one prefix query.',
    pattern: { name: 'Median minimises absolute deviation', signals: ['Make values equal with cost |change|', 'Minimise a sum of absolute differences', 'Needs median plus prefix sums'] },
    dryRun: {
      input: '2 4 3 5 8 1 2 1, k = 3',
      steps: [
        { note: '2 4 3: median 3, lower half {2, 3}, upper {4}.', state: '(3·2 − 5) + (4 − 3) = 2' },
        { note: '4 3 5: median 4.', state: '1 + 1 = 2' },
        { note: '3 5 8: median 5.', state: '2 + 3 = 5' },
        { note: '5 8 1, 8 1 2, 1 2 1.', state: '7 7 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Sort and sum per window',
        idea: 'Sort each window and add |v − median|.',
        code: java`
int[] w = Arrays.copyOfRange(x, i, i + k);
Arrays.sort(w);
long m = w[(k - 1) / 2], cost = 0;
for (int v : w) cost += Math.abs(v - m);`,
        tc: 'O(n·k log k)',
        sc: 'O(k)',
        why: 'Too slow for large k.',
      },
      {
        level: 'better',
        name: 'Two multisets with running sums',
        idea: 'The median structure from Sliding Window Median, plus the sum of each half updated on every move.',
        code: java`
long cost = med * sizeLow - sumLow + sumHigh - med * sizeHigh;`,
        tc: 'O(n log k)',
        sc: 'O(k)',
        why: 'Right complexity; heavy bookkeeping.',
        gain: 'The cost comes straight from two sums.',
      },
      {
        level: 'optimal',
        name: 'Fenwick counts plus Fenwick sums',
        idea: 'Find the median rank with the count tree, then the lower-half sum is a prefix of the sum tree.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${RANKS}
${KTH}

    static long[] sum;

    static void addSum(int i, long d) { for (; i <= N; i += i & -i) sum[i] += d; }
    static long prefixSum(int i) { long s = 0; for (; i > 0; i -= i & -i) s += sum[i]; return s; }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] x = new int[n];
        for (int i = 0; i < n; i++) x[i] = nextInt();
        int[] rank = ranks(x);
        initKth(n);
        sum = new long[n + 1];
        int low = (k + 1) / 2;
        long total = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            addCnt(rank[i], 1); addSum(rank[i], x[i]); total += x[i];
            if (i >= k) { addCnt(rank[i - k], -1); addSum(rank[i - k], -x[i - k]); total -= x[i - k]; }
            if (i >= k - 1) {
                int r = kth(low);
                long m = valueAt[r];
                long sLow = prefixSum(r);
                long cost = m * low - sLow + (total - sLow) - m * (k - low);
                sb.append(cost).append(i == n - 1 ? '\n' : ' ');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'A few Fenwick operations per step.',
        gain: 'The lower half is simply “ranks up to the median”, so no second structure is needed.',
      },
    ],
    edgeCases: ['Costs reach about 2·10^14: long', 'For even k either middle value gives the same cost', 'All equal: cost 0'],
    related: ['cses-1076', 'cses-1074', 'cses-1648', '/t/heaps'],
    viz: 'window',
  },
  {
    id: 'cses-3223',
    gist: 'For every window of k consecutive values, count the inversions: pairs where an earlier value is bigger than a later one.',
    example: '1 2 3 2 5 2 4 4, k = 3 → 0 1 1 1 2 0',
    intuition:
      'Count the first window’s inversions once. When the window slides, only pairs involving the two changing values are affected. The leftmost value is in front of everything, so removing it loses one inversion for every window value smaller than it. The new value is behind everything, so adding it gains one for every window value bigger than it. A Fenwick tree over compressed values answers both counts.',
    pattern: { name: 'Incremental inversion count', signals: ['Inversions or “bigger before smaller” pairs', 'Window slides by one', 'Only the boundary elements change'] },
    dryRun: {
      input: '1 2 3 2 5 2 4 4, k = 3',
      steps: [
        { note: 'Window 1 2 3 is sorted.', state: '0' },
        { note: 'Remove 1 (nothing smaller), add 2 (3 is bigger).', state: '1' },
        { note: 'Remove 2 (nothing smaller among 3 2), add 5.', state: '1' },
        { note: 'Then remove 3 (2 smaller) and add 2 (5 bigger); and so on.', state: '0 1 1 1 2 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs per window',
        idea: 'Check every pair inside every window.',
        code: java`
long inv = 0;
for (int p = i; p < i + k; p++)
    for (int q = p + 1; q < i + k; q++) if (x[p] > x[q]) inv++;`,
        tc: 'O(n·k²)',
        sc: 'O(1)',
        why: 'Cubic in the worst case.',
      },
      {
        level: 'better',
        name: 'Merge sort count per window',
        idea: 'Count each window’s inversions with merge sort.',
        code: java`
sb.append(mergeCount(Arrays.copyOfRange(x, i, i + k))).append(' ');`,
        tc: 'O(n·k log k)',
        sc: 'O(k)',
        why: 'Still rebuilds every window from nothing.',
        gain: 'Each window costs k log k instead of k².',
      },
      {
        level: 'optimal',
        name: 'Fenwick tree, fix only the ends',
        idea: 'Subtract smaller values when the front leaves; add bigger values when the back enters.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int M;
    static int[] bit;

    static void add(int i, int d) { for (; i <= M; i += i & -i) bit[i] += d; }
    static int count(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] x = new int[n];
        for (int i = 0; i < n; i++) x[i] = nextInt();
        int[] s = x.clone();
        Arrays.sort(s);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i];
        int[] id = new int[n];
        for (int i = 0; i < n; i++) id[i] = Arrays.binarySearch(s, 0, m, x[i]) + 1;
        M = m;
        bit = new int[m + 1];
        long inv = 0;
        for (int i = 0; i < k; i++) {
            inv += i - count(id[i]); // earlier values bigger than this one
            add(id[i], 1);
        }
        StringBuilder sb = new StringBuilder();
        sb.append(inv);
        for (int i = k; i < n; i++) {
            int out = id[i - k];
            inv -= count(out - 1); // values after it that are smaller
            add(out, -1);
            inv += (k - 1) - count(id[i]); // values before it that are bigger
            add(id[i], 1);
            sb.append(' ').append(inv);
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Two Fenwick queries and two updates per step.',
        gain: 'Only the two moving values are looked at.',
      },
    ],
    edgeCases: ['Equal values are not inversions: count strictly smaller and strictly bigger', 'Counts reach about k²/2 = 2·10^10: long', 'Remove before you add so the window has k − 1 values when counting'],
    related: ['cses-1076', 'cses-1144', 'cses-1648', '/t/sorting'],
    viz: 'window',
  },
  {
    id: 'cses-3227',
    gist: 'Boards of different heights stand in a row. For every window of k consecutive boards, find the largest rectangle that fits inside them.',
    example: 'heights 4 1 5 3 3 2 4 1, k = 3 → 5 6 9 6 6 4',
    intuition:
      'In any histogram the best rectangle is decided by its lowest board i: it spans the whole stretch around i where boards are at least as tall. With nearest smaller boards on both sides you know that stretch, [L, R]. Inside a window starting at l the width is min(R, l + k − 1) − max(L, l) + 1. As l moves right this width first grows by 1 per step, then stays flat, then shrinks, so board i contributes at most three straight-line pieces over l. The answer for each l is the highest line at that point: a Li Chao tree that stores line segments gives it in O(log² n) per piece.',
    pattern: { name: 'Each candidate is a piecewise-linear function of the window start', signals: ['Answer is a max over items of something that changes linearly as the window slides', 'Nearest smaller elements give each item its range', 'Max of many line segments at many points: Li Chao tree'] },
    dryRun: {
      input: 'heights 4 1 5 3 3 2 4 1, k = 3',
      steps: [
        { note: 'Board 5 (index 2) can only use itself: height 5 × width 1.', state: 'windows 0..2 get 5' },
        { note: 'Boards 3, 3 (indices 3, 4) span indices 2..4.', state: 'window at 2 (5 3 3) gets 3 × 3 = 9' },
        { note: 'Board 2 (index 5) spans 2..6.', state: 'windows 3, 4 get 2 × 3 = 6' },
        { note: 'The highest line at each start.', state: '5 6 9 6 6 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair of ends in every window',
        idea: 'For each window, try every sub-range with its minimum.',
        code: java`
for (int p = l; p < l + k; p++) {
    long mn = Long.MAX_VALUE;
    for (int q = p; q < l + k; q++) { mn = Math.min(mn, h[q]); best = Math.max(best, mn * (q - p + 1)); }
}`,
        tc: 'O(n·k²)',
        sc: 'O(1)',
        why: 'Cubic.',
      },
      {
        level: 'better',
        name: 'Largest rectangle with a stack, per window',
        idea: 'Run the classic monotonic-stack histogram algorithm on each window.',
        code: java`
// for each window: push indices with increasing heights,
// when a lower board arrives, pop and score height × (i - left - 1)
`,
        tc: 'O(n·k)',
        sc: 'O(k)',
        why: '4·10^10 steps when k is near n/2.',
        gain: 'Each window costs O(k) instead of O(k²).',
      },
      {
        level: 'optimal',
        name: 'Nearest smaller ranges plus a Li Chao tree of segments',
        idea: 'Each board gives up to three line pieces over the window start; query the highest line at each start.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static long[] la, lb;
    static boolean[] has;

    static void place(int node, int lo, int hi, long a, long b) {
        while (true) {
            if (!has[node]) { has[node] = true; la[node] = a; lb[node] = b; return; }
            int mid = (lo + hi) >> 1;
            boolean leftBetter = a * lo + b > la[node] * lo + lb[node];
            boolean midBetter = a * mid + b > la[node] * mid + lb[node];
            if (midBetter) {
                long ta = la[node], tb = lb[node];
                la[node] = a; lb[node] = b; a = ta; b = tb;
            }
            if (lo == hi) return;
            if (leftBetter != midBetter) { node = 2 * node; hi = mid; }
            else { node = 2 * node + 1; lo = mid + 1; }
        }
    }

    static void insert(int node, int lo, int hi, int ql, int qr, long a, long b) {
        if (qr < lo || hi < ql) return;
        if (ql <= lo && hi <= qr) { place(node, lo, hi, a, b); return; }
        int mid = (lo + hi) >> 1;
        insert(2 * node, lo, mid, ql, qr, a, b);
        insert(2 * node + 1, mid + 1, hi, ql, qr, a, b);
    }

    static long query(int x, int lo, int hi) {
        long best = 0;
        int node = 1;
        while (true) {
            if (has[node]) best = Math.max(best, la[node] * x + lb[node]);
            if (lo == hi) return best;
            int mid = (lo + hi) >> 1;
            if (x <= mid) { node = 2 * node; hi = mid; } else { node = 2 * node + 1; lo = mid + 1; }
        }
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long[] h = new long[n];
        for (int i = 0; i < n; i++) h[i] = nextInt();
        int[] L = new int[n], R = new int[n], st = new int[n];
        int sp = 0;
        for (int i = 0; i < n; i++) {
            while (sp > 0 && h[st[sp - 1]] >= h[i]) sp--;
            L[i] = sp == 0 ? 0 : st[sp - 1] + 1;
            st[sp++] = i;
        }
        sp = 0;
        for (int i = n - 1; i >= 0; i--) {
            while (sp > 0 && h[st[sp - 1]] >= h[i]) sp--;
            R[i] = sp == 0 ? n - 1 : st[sp - 1] - 1;
            st[sp++] = i;
        }
        int M = n - k + 1;
        la = new long[4 * M]; lb = new long[4 * M]; has = new boolean[4 * M];
        for (int i = 0; i < n; i++) {
            int lo = Math.max(0, i - k + 1), hi = Math.min(i, M - 1);
            int b1 = L[i] + 1, b2 = R[i] - k + 2; // where the left and right clamps switch
            int p = lo;
            while (p <= hi) {
                int q = hi;
                if (b1 > p && b1 - 1 < q) q = b1 - 1;
                if (b2 > p && b2 - 1 < q) q = b2 - 1;
                int slope = (p + k - 1 <= R[i] ? 1 : 0) - (p > L[i] ? 1 : 0);
                long w = Math.min(R[i], p + k - 1) - Math.max(L[i], p) + 1;
                insert(1, 0, M - 1, p, q, h[i] * slope, h[i] * (w - (long) slope * p));
                p = q + 1;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int l = 0; l < M; l++) sb.append(query(l, 0, M - 1)).append(l == M - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n log² n)',
        sc: 'O(n)',
        why: 'At most 3n segments, each inserted into O(log n) nodes with O(log n) work per node.',
        gain: 'The window size no longer appears in the running time.',
      },
    ],
    edgeCases: ['Areas reach 2·10^14: long', 'Pop on ≥ in both stacks so L and R are the full stretch of boards at least as tall', 'k = n: one window, the classic largest rectangle', 'k = 1: each board alone'],
    related: ['cses-1142', 'cses-1645', 'cses-3221', '/t/stacks-queues'],
    viz: 'window',
  },
];
