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

export const RANGE_D: Lesson[] = [
  {
    id: 'cses-1664',
    gist: 'A festival shows n movies with start and end times. For each visit window [a, b], find the most movies you can watch back to back without leaving the window.',
    example: 'movies (2,5), (6,10), (4,7), (9,10); window 2..10 → watch (2,5) then (6,10) = 2',
    intuition:
      'For one window, the classic greedy works: from the current time, always take the movie that ends earliest among those starting at or after now. Write next[t] = the earliest end time of any movie starting at or after t. One greedy step is a jump t → next[t], and the answer is how many jumps fit before passing b. With many windows, precompute 2^k jumps (binary lifting) so each window is answered in about log n big jumps.',
    pattern: { name: 'Greedy activity selection + binary lifting over jumps', signals: ['Greedy "earliest finish" choice', 'Many windows asking the same greedy question', 'The greedy step depends only on the current time'] },
    dryRun: {
      input: 'movies (2,5), (6,10), (4,7), (9,10); window (2,10)',
      steps: [
        { note: 'next[2] = earliest end among starts ≥ 2.', state: '5 (movie 2..5)' },
        { note: 'next[5] = earliest end among starts ≥ 5.', state: '10 (movies 6..10 and 9..10)' },
        { note: 'Both jumps end at or before 10.', state: 'count 2' },
        { note: 'Window (5,9): next[5] = 10 > 9.', state: 'count 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Run the greedy per window',
        idea: 'Sort movies by end time, then for each window pick greedily from scratch.',
        code: java`
int watch(int[][] byEnd, int a, int b) {
    int now = a, cnt = 0;
    for (int[] m : byEnd)
        if (m[0] >= now && m[1] <= b) { cnt++; now = m[1]; }
    return cnt;
}`,
        tc: 'O(n) per window',
        sc: 'O(1)',
        why: 'O(n·q) overall.',
      },
      {
        level: 'better',
        name: 'Precomputed next[], jump one at a time',
        idea: 'Each greedy step becomes O(1), but a window may need up to n steps.',
        code: java`
int watch(int[] next, int a, int b) {
    int cnt = 0;
    for (int t = a; next[t] <= b; t = next[t]) cnt++;
    return cnt;
}`,
        tc: 'O(answer) per window',
        sc: 'O(T)',
        why: 'Windows that fit many movies still walk them all.',
        gain: 'No search per step.',
      },
      {
        level: 'optimal',
        name: 'Binary lifting on next[]',
        idea: 'up[k][t] is 2^k greedy steps from time t. Take the largest jumps that stay within b.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] ms = new int[n], me = new int[n], qa = new int[q], qb = new int[q];
        int T = 2;
        for (int i = 0; i < n; i++) { ms[i] = nextInt(); me[i] = nextInt(); T = Math.max(T, me[i] + 2); }
        for (int i = 0; i < q; i++) { qa[i] = nextInt(); qb[i] = nextInt(); T = Math.max(T, qb[i] + 2); }
        int LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        int[][] up = new int[LOG][T + 1];
        java.util.Arrays.fill(up[0], T);
        for (int i = 0; i < n; i++) up[0][ms[i]] = Math.min(up[0][ms[i]], me[i]);
        for (int t = T - 1; t >= 0; t--) up[0][t] = Math.min(up[0][t], up[0][t + 1]);
        for (int k = 1; k < LOG; k++)
            for (int t = 0; t <= T; t++) up[k][t] = up[k - 1][up[k - 1][t]];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int cur = qa[i], cnt = 0;
            for (int k = LOG - 1; k >= 0; k--)
                if (up[k][cur] <= qb[i]) { cnt += 1 << k; cur = up[k][cur]; }
            sb.append(cnt).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((T + n) log n + q log n)',
        sc: 'O(T log n)',
        why: 'T is at most about 10^6 time points, with 18 levels.',
        gain: 'Each window costs log n big jumps instead of one jump per movie.',
      },
    ],
    edgeCases: ['A movie may start exactly when the previous one ends.', 'The sentinel time T must jump to itself so long jumps never leave the array.', 'Size the table by the largest time actually used to keep memory low.'],
    related: ['cses-1629', 'cses-2416', 'cses-3304', '/t/greedy'],
    viz: 'activity',
  },
  {
    id: 'cses-1737',
    gist: 'Start with one array. Handle: set a value in array k, report a range sum of array k, and append a copy of array k to the list of arrays.',
    example: 'copy array 1 to make array 2, change array 2 only; array 1\'s sums stay the same',
    intuition:
      'Copying n values for every copy query is too slow. A persistent segment tree never edits nodes; an update creates new nodes only along the path from the root to the changed leaf (about log n of them) and reuses every untouched subtree. Then a copy is just remembering the same root again, which costs O(1). Each array is a root pointer; versions share most of their nodes safely because nothing is ever changed in place.',
    pattern: { name: 'Persistent segment tree (path copying)', signals: ['Many versions of the same array', 'Copies or rollbacks', 'Each change is small compared to the array'] },
    dryRun: {
      input: '2 3 1 2 5; copy array 1; set array 2, pos 2 = 5; sums of 1..5',
      steps: [
        { note: 'Array 1 is root R1.', state: 'sum = 13' },
        { note: 'Copy: array 2 gets root R1 too, no new nodes.', state: 'both arrays point to R1' },
        { note: 'Set pos 2 in array 2: new leaf, new parents up to a new root R2.', state: 'about 4 new nodes; the rest are shared' },
        { note: 'Sum array 1 from R1, array 2 from R2.', state: '13 and 15' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Copy the whole array',
        idea: 'Store each array separately and clone on copy.',
        code: java`
java.util.List<long[]> arrays = new java.util.ArrayList<>();
// copy: arrays.add(arrays.get(k).clone());
// sum: loop from a to b`,
        tc: 'O(n) per copy and per sum',
        sc: 'O(n·q)',
        why: '2·10^5 copies of 2·10^5 values does not fit in memory or time.',
      },
      {
        level: 'optimal',
        name: 'Persistent segment tree',
        idea: 'Nodes live in arrays (left, right, sum). Updates return a new root; copies reuse an old root.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static int[] L, R;
    static long[] S;
    static int cnt = 0;

    static int build(int l, int r, long[] x) {
        int v = ++cnt;
        if (l == r) { S[v] = x[l]; return v; }
        int m = (l + r) / 2;
        L[v] = build(l, m, x);
        R[v] = build(m + 1, r, x);
        S[v] = S[L[v]] + S[R[v]];
        return v;
    }

    static int update(int prev, int l, int r, int pos, long val) {
        int v = ++cnt;
        if (l == r) { S[v] = val; return v; }
        int m = (l + r) / 2;
        L[v] = L[prev]; R[v] = R[prev];
        if (pos <= m) L[v] = update(L[prev], l, m, pos, val);
        else R[v] = update(R[prev], m + 1, r, pos, val);
        S[v] = S[L[v]] + S[R[v]];
        return v;
    }

    static long query(int v, int l, int r, int a, int b) {
        if (b < l || r < a) return 0;
        if (a <= l && r <= b) return S[v];
        int m = (l + r) / 2;
        return query(L[v], l, m, a, b) + query(R[v], m + 1, r, a, b);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        long[] x = new long[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        int max = 2 * n + q * 20 + 5;
        L = new int[max]; R = new int[max]; S = new long[max];
        int[] root = new int[q + 2];
        int arrays = 1;
        root[1] = build(1, n, x);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int t = nextInt(), k = nextInt();
            if (t == 1) {
                int a = nextInt(), v = nextInt();
                root[k] = update(root[k], 1, n, a, v);
            } else if (t == 2) {
                int a = nextInt(), b = nextInt();
                sb.append(query(root[k], 1, n, a, b)).append('\n');
            } else {
                root[++arrays] = root[k];
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n + q log n)',
        why: 'Each update adds about log n nodes; copies add none.',
        gain: 'Unchanged subtrees are shared between versions instead of being copied.',
      },
    ],
    edgeCases: ['An update to one array must not change any other; path copying guarantees it.', 'Copies of copies are fine: they all just share roots.', 'Size the node pool for 2n build nodes plus about log n per update.'],
    related: ['cses-1648', 'cses-1735', '/t/trees'],
  },
  {
    id: 'cses-2184',
    gist: 'For each range of coins [a, b], find the smallest positive sum you cannot make using each coin in that range at most once.',
    example: 'coins 9, 1, 2 → you can make 1, 2, 3 but not 4 → 4',
    intuition:
      'For one set of coins, sort them and keep reach = every sum 1..reach is makeable. A coin c extends reach to reach + c only if c ≤ reach + 1; the first coin that fails gives the answer reach + 1. Now group coins by size bucket [2^j, 2^(j+1)). If the smallest coin of a bucket fits (≤ reach + 1), then every coin of that bucket fits too, because each is less than twice the smallest. So per query, only about 31 checks are needed: for each j, S = sum of coins smaller than 2^j in the range, m = smallest coin of at least 2^j in the range; if m > S + 1 the answer is S + 1. Do the 31 rounds offline: per round build one prefix sum and one min segment tree for the whole array, then advance every query.',
    pattern: { name: 'Missing coin greedy + power-of-two buckets', signals: ['Smallest unreachable subset sum', 'Range queries over the coins', 'Values up to 10^9, so only about 30 size classes'] },
    dryRun: {
      input: 'coins 2 9 1 2 7, query (2,4) = coins 9, 1, 2',
      steps: [
        { note: 'j = 0: S = sum of coins < 1 = 0, smallest coin ≥ 1 is 1.', state: '1 ≤ 1, fits' },
        { note: 'j = 1: S = sum of coins < 2 = 1, smallest coin ≥ 2 is 2.', state: '2 ≤ 2, fits' },
        { note: 'j = 2: S = sum of coins < 4 = 3, smallest coin ≥ 4 is 9.', state: '9 > 4, stop' },
        { note: 'Answer S + 1.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Sort the range each time',
        idea: 'Copy the range, sort it, and run the reach greedy.',
        code: java`
long missing(long[] x, int a, int b) {
    long[] c = java.util.Arrays.copyOfRange(x, a, b + 1);
    java.util.Arrays.sort(c);
    long reach = 0;
    for (long v : c) { if (v > reach + 1) break; reach += v; }
    return reach + 1;
}`,
        tc: 'O(n log n) per query',
        sc: 'O(n)',
        why: 'Far too slow for 2·10^5 queries.',
      },
      {
        level: 'optimal',
        name: 'Offline rounds over 31 buckets',
        idea: 'Round j: prefix sums of coins < 2^j, and a min segment tree of coins ≥ 2^j. Each unfinished query checks m ≤ S + 1.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] x = new int[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        int[] qa = new int[q], qb = new int[q];
        for (int i = 0; i < q; i++) { qa[i] = nextInt(); qb[i] = nextInt(); }
        long[] ans = new long[q];
        long[] pre = new long[n + 1];
        int size = 1;
        while (size < n) size <<= 1;
        int[] t = new int[2 * size];
        final int INF = Integer.MAX_VALUE;
        for (int j = 0; j <= 30; j++) {
            int lim = 1 << j;
            java.util.Arrays.fill(t, INF);
            for (int i = 1; i <= n; i++) {
                pre[i] = pre[i - 1] + (x[i] < lim ? x[i] : 0);
                if (x[i] >= lim) t[size + i - 1] = x[i];
            }
            for (int i = size - 1; i > 0; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
            for (int k = 0; k < q; k++) {
                if (ans[k] != 0) continue;
                long s = pre[qb[k]] - pre[qa[k] - 1];
                int m = INF;
                for (int l = qa[k] - 1 + size, r = qb[k] + size; l < r; l >>= 1, r >>= 1) {
                    if ((l & 1) == 1) m = Math.min(m, t[l++]);
                    if ((r & 1) == 1) m = Math.min(m, t[--r]);
                }
                if (m != INF && m > s + 1) ans[k] = s + 1;
            }
        }
        long[] all = new long[n + 1];
        for (int i = 1; i <= n; i++) all[i] = all[i - 1] + x[i];
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            if (ans[k] == 0) ans[k] = all[qb[k]] - all[qa[k] - 1] + 1;
            sb.append(ans[k]).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(31 · (n + q log n))',
        sc: 'O(n + q)',
        why: 'About 10^8 simple steps, which runs in time in Java.',
        gain: 'Inside one bucket the greedy never fails after the smallest coin fits, so each bucket needs only one check.',
      },
    ],
    edgeCases: ['If no coin of value 1 is in the range, the answer is 1 (round j = 0 catches it).', 'If every bucket fits, the answer is the total sum + 1.', 'Sums reach 2·10^14: use long.'],
    related: ['cses-2183', 'cses-1646', '/t/greedy'],
  },
  {
    id: 'cses-3304',
    gist: 'Buildings stand in a row, and you look from the left. A building is visible if it is taller than all buildings before it. For a range [a, b], keep only those buildings and count how many are visible.',
    example: 'heights 4 1 2 2 3, range 2..5 → 1, 2, 3 are visible (the second 2 is hidden) → 3',
    intuition:
      'The first building a is always visible. The next visible one is the first building to its right that is strictly taller, and so on. So visible buildings form the chain a → nxt[a] → nxt[nxt[a]] → …, where nxt is the next strictly greater element. The answer is 1 plus the number of jumps that stay within b. Build nxt with a monotonic stack and count jumps with binary lifting.',
    pattern: { name: 'Next greater element chain + binary lifting', signals: ['"Taller than everything before" (prefix maxima) counted from a start point', 'Many ranges, no updates', 'Next greater element defines a jump'] },
    dryRun: {
      input: 'h = 4 1 2 2 3, query (2,5)',
      steps: [
        { note: 'Next strictly taller: nxt = 6, 3, 5, 5, 6 (6 = none).', state: '' },
        { note: 'Start at 2 (height 1): visible.', state: 'count 1' },
        { note: 'Jump to 3 (height 2), then to 5 (height 3).', state: 'count 3' },
        { note: 'nxt[5] = 6 > 5, stop.', state: 'answer 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan with a running maximum',
        idea: 'Walk a..b and count heights above the running maximum.',
        code: java`
int visible(int[] h, int a, int b) {
    int mx = 0, c = 0;
    for (int i = a; i <= b; i++) if (h[i] > mx) { mx = h[i]; c++; }
    return c;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'O(n·q).',
      },
      {
        level: 'optimal',
        name: 'Binary lifting on next greater',
        idea: 'up[k][i] = 2^k jumps along nxt. Count the jumps that stay ≤ b.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] h = new int[n + 1];
        for (int i = 1; i <= n; i++) h[i] = nextInt();
        int LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        int[][] up = new int[LOG][n + 2];
        int[] stack = new int[n];
        int top = 0;
        up[0][n + 1] = n + 1;
        for (int i = n; i >= 1; i--) {
            while (top > 0 && h[stack[top - 1]] <= h[i]) top--;
            up[0][i] = top == 0 ? n + 1 : stack[top - 1];
            stack[top++] = i;
        }
        for (int k = 1; k < LOG; k++)
            for (int i = 1; i <= n + 1; i++) up[k][i] = up[k - 1][up[k - 1][i]];
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt(), cur = a, cnt = 1;
            for (int k = LOG - 1; k >= 0; k--)
                if (up[k][cur] <= b) { cnt += 1 << k; cur = up[k][cur]; }
            sb.append(cnt).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: 'About 17 jumps per query.',
        gain: 'Visible buildings form one chain, so counting them is counting jumps.',
      },
    ],
    edgeCases: ['Equal heights hide each other, so pop equal values from the stack (strictly greater).', 'A single building is always 1 visible.', 'The sentinel n + 1 jumps to itself.'],
    related: ['cses-2416', 'cses-1645', 'cses-1664', '/t/stacks-queues'],
    viz: 'nge',
  },
  {
    id: 'cses-3163',
    gist: 'For many questions (a, b, c, d), count positions i between a and b whose value x_i is between c and d.',
    example: '3 2 4 5 1 1 5 3, positions 2..4 with values in [2, 4] → 2 and 4 → 2',
    intuition:
      'Two ranges at once: one on positions, one on values. Remove one of them with prefix counts: answer = count(first b positions, value in [c, d]) − count(first a−1 positions, value in [c, d]). Now sweep positions from left to right, adding each value to a Fenwick tree over (compressed) values. When the sweep reaches position p, answer every half-question that asked about the first p positions with a value-range count.',
    pattern: { name: 'Offline sweep on one dimension, Fenwick on the other', signals: ['Count points in a rectangle (position range × value range)', 'No updates', 'Values large, so compress'] },
    dryRun: {
      input: 'x = 3 2 4 5 1 1 5 3, query (2, 4, 2, 4)',
      steps: [
        { note: 'Split: count up to position 4 minus count up to position 1.', state: 'two half-questions' },
        { note: 'After adding x1: values {3}. Values in [2, 4]: 1.', state: 'minus part = 1' },
        { note: 'After adding x2..x4: values {3, 2, 4, 5}. In [2, 4]: 3.', state: 'plus part = 3' },
        { note: 'Answer 3 − 1.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every position',
        idea: 'For each question, loop from a to b and test the value.',
        code: java`
int count(int[] x, int a, int b, int c, int d) {
    int k = 0;
    for (int i = a; i <= b; i++) if (c <= x[i] && x[i] <= d) k++;
    return k;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'O(n·q).',
      },
      {
        level: 'optimal',
        name: 'Sweep positions, Fenwick over values',
        idea: 'Each query becomes +count at b and −count at a − 1; answer them while sweeping.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int m;
    static int[] bit;

    static void add(int i) { for (; i <= m; i += i & -i) bit[i]++; }

    static int prefix(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }

    // number of values in vals that are <= v
    static int upTo(int[] vals, long v) {
        int lo = 0, hi = vals.length;
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (vals[mid] <= v) lo = mid + 1; else hi = mid; }
        return lo;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int[] x = new int[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        int[] vals = Arrays.stream(x, 1, n + 1).sorted().distinct().toArray();
        m = vals.length;
        bit = new int[m + 1];
        int[] lo = new int[q], hi = new int[q];
        int[] head = new int[n + 1], next = new int[2 * q], owner = new int[2 * q];
        Arrays.fill(head, -1);
        for (int i = 0; i < q; i++) {
            int a = nextInt(), b = nextInt(), c = nextInt(), d = nextInt();
            lo[i] = upTo(vals, c - 1L);
            hi[i] = upTo(vals, d);
            owner[2 * i] = i; next[2 * i] = head[b]; head[b] = 2 * i;
            owner[2 * i + 1] = i; next[2 * i + 1] = head[a - 1]; head[a - 1] = 2 * i + 1;
        }
        long[] ans = new long[q];
        for (int p = 0; p <= n; p++) {
            if (p > 0) add(upTo(vals, x[p]));
            for (int e = head[p]; e != -1; e = next[e]) {
                int i = owner[e];
                int c = prefix(hi[i]) - prefix(lo[i]);
                ans[i] += (e % 2 == 0) ? c : -c;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (long v : ans) sb.append(v).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n + q)',
        why: 'One Fenwick add per position and two queries per question.',
        gain: 'Sweeping turns the position range into "prefix so far", leaving a single value-range count.',
      },
    ],
    edgeCases: ['c and d need not be in the array; count values ≤ d minus values ≤ c − 1 by binary search.', 'a = 1 asks about the first 0 positions, which counts nothing.', 'Answers come out of the sweep in a different order, so store them by query index.'],
    related: ['cses-1144', 'cses-1734', 'cses-1652', '/t/binary-search'],
  },
  {
    id: 'cses-3226',
    gist: 'For many ranges [a, b] of a fixed array, report the maximum sum of a contiguous piece inside the range (the empty piece, sum 0, counts).',
    example: '2 5 1 −2 3 −1 −7 1, range 2..5 → 5 + 1 − 2 + 3 = 7',
    intuition:
      'This is the query version of Kadane. Store in each segment tree node four numbers: total sum, best prefix, best suffix and best subarray. The best subarray of two neighbouring blocks is the best inside the left, inside the right, or the left\'s best suffix plus the right\'s best prefix. A range splits into O(log n) nodes, and you merge them left to right in order.',
    pattern: { name: 'Segment tree with a 4-value merge, range query', signals: ['Maximum subarray sum inside many ranges', 'Merge of two halves needs prefix and suffix info', 'Order of merging matters'] },
    dryRun: {
      input: 'x = 2 5 1 −2 3 −1 −7 1, query (2,5)',
      steps: [
        { note: 'Block 5, 1: (sum 6, pre 6, suf 6, best 6).', state: '' },
        { note: 'Block −2, 3: (sum 1, pre 1, suf 3, best 3).', state: '' },
        { note: 'Merge: best = max(6, 3, 6 + 1).', state: '7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Kadane per query',
        idea: 'Run Kadane on x[a..b].',
        code: java`
long best(long[] x, int a, int b) {
    long cur = 0, best = 0;
    for (int i = a; i <= b; i++) { cur = Math.max(0, cur + x[i]); best = Math.max(best, cur); }
    return best;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'O(n·q).',
      },
      {
        level: 'optimal',
        name: 'Segment tree with (sum, prefix, suffix, best)',
        idea: 'Build once; for a query, fold the left-side nodes into a left accumulator and right-side nodes into a right accumulator, then merge the two.',
        code: java`
import java.io.*;

public class Main {
${SIGNED}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), q = nextInt();
        int size = 1;
        while (size < n) size <<= 1;
        long[] sum = new long[2 * size], pre = new long[2 * size], suf = new long[2 * size], best = new long[2 * size];
        for (int i = 0; i < n; i++) {
            long v = nextInt();
            sum[size + i] = v;
            pre[size + i] = suf[size + i] = best[size + i] = Math.max(0, v);
        }
        for (int i = size - 1; i > 0; i--) {
            int l = 2 * i, r = 2 * i + 1;
            sum[i] = sum[l] + sum[r];
            pre[i] = Math.max(pre[l], sum[l] + pre[r]);
            suf[i] = Math.max(suf[r], sum[r] + suf[l]);
            best[i] = Math.max(Math.max(best[l], best[r]), suf[l] + pre[r]);
        }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int a = nextInt(), b = nextInt();
            long ls = 0, lp = 0, lx = 0, lb = 0, rs = 0, rp = 0, rx = 0, rb = 0;
            for (int l = a - 1 + size, r = b + size; l < r; l >>= 1, r >>= 1) {
                if ((l & 1) == 1) {
                    lb = Math.max(Math.max(lb, best[l]), lx + pre[l]);
                    lp = Math.max(lp, ls + pre[l]);
                    lx = Math.max(suf[l], sum[l] + lx);
                    ls += sum[l];
                    l++;
                }
                if ((r & 1) == 1) {
                    r--;
                    rb = Math.max(Math.max(best[r], rb), suf[r] + rp);
                    rx = Math.max(rx, rs + suf[r]);
                    rp = Math.max(pre[r], sum[r] + rp);
                    rs += sum[r];
                }
            }
            sb.append(Math.max(Math.max(lb, rb), lx + rp)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'About 2 log n nodes per query.',
        gain: 'Four cached numbers per node let any range be merged without scanning it.',
      },
    ],
    edgeCases: ['An all-negative range answers 0.', 'Merge the right accumulator in the correct order: a new node goes to its left.', 'Sums reach 2·10^14: use long.'],
    related: ['cses-1190', 'cses-2166', 'cses-1643', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3356',
    gist: 'Handle two operations on an array: change one value, and check whether all values in [a, b] are different (print YES or NO).',
    example: '3 2 7 2 8: range 2..5 has 2 twice → NO; set x2 = 9 → YES',
    intuition:
      'A range has a repeat exactly when some position i in it has its next equal value also inside it. So store nxt[i] = the next position with the same value (or n + 1). The range [a, b] is all distinct when min(nxt[a..b]) > b. That is a range minimum with point updates. A value change only affects three nxt entries: the previous occurrence of the old value, the previous occurrence of the new value, and position k itself. Keep a sorted set of positions for each value to find those neighbours.',
    pattern: { name: '"Next occurrence" array + range min', signals: ['Ask whether a range has duplicates', 'Point updates', 'A duplicate means the next equal position falls inside the range'] },
    dryRun: {
      input: 'x = 3 2 7 2 8; check (3,5), check (2,5), set x2 = 9, check (2,5)',
      steps: [
        { note: 'nxt = 6 4 6 6 6 (6 means none).', state: '' },
        { note: 'Check (3,5): min nxt[3..5] = 6 > 5.', state: 'YES' },
        { note: 'Check (2,5): nxt[2] = 4 ≤ 5.', state: 'NO' },
        { note: 'Set x2 = 9: the 2s lose position 2, the 9s gain it.', state: 'nxt[2] = 6' },
        { note: 'Check (2,5): min = 6 > 5.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Hash set per check',
        idea: 'Insert values of [a, b] into a set and stop at the first repeat.',
        code: java`
boolean distinct(int[] x, int a, int b) {
    java.util.HashSet<Integer> s = new java.util.HashSet<>();
    for (int i = a; i <= b; i++) if (!s.add(x[i])) return false;
    return true;
}`,
        tc: 'O(n) per check',
        sc: 'O(n)',
        why: 'O(n·q).',
      },
      {
        level: 'optimal',
        name: 'Segment tree over nxt[] + sorted positions per value',
        idea: 'Check: min(nxt[a..b]) > b. Update: fix nxt at the neighbours in the old and new value\'s position sets.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int size, n;
    static int[] t;

    static void setNxt(int i, int v) {
        int p = size + i - 1;
        t[p] = v;
        for (p >>= 1; p > 0; p >>= 1) t[p] = Math.min(t[2 * p], t[2 * p + 1]);
    }

    static int min(int a, int b) {
        int m = Integer.MAX_VALUE;
        for (int l = a - 1 + size, r = b + size; l < r; l >>= 1, r >>= 1) {
            if ((l & 1) == 1) m = Math.min(m, t[l++]);
            if ((r & 1) == 1) m = Math.min(m, t[--r]);
        }
        return m;
    }

    public static void main(String[] args) throws IOException {
        n = nextInt();
        int q = nextInt();
        int[] x = new int[n + 1];
        for (int i = 1; i <= n; i++) x[i] = nextInt();
        int[] type = new int[q], A = new int[q], B = new int[q];
        int[] all = new int[n + q];
        int c = 0;
        for (int i = 1; i <= n; i++) all[c++] = x[i];
        for (int i = 0; i < q; i++) {
            type[i] = nextInt(); A[i] = nextInt(); B[i] = nextInt();
            if (type[i] == 1) all[c++] = B[i];
        }
        int[] vals = Arrays.stream(all, 0, c).sorted().distinct().toArray();
        @SuppressWarnings("unchecked")
        TreeSet<Integer>[] pos = new TreeSet[vals.length];
        int[] id = new int[n + 1];
        size = 1;
        while (size < n) size <<= 1;
        t = new int[2 * size];
        Arrays.fill(t, Integer.MAX_VALUE);
        for (int i = n; i >= 1; i--) {
            id[i] = Arrays.binarySearch(vals, x[i]);
            if (pos[id[i]] == null) pos[id[i]] = new TreeSet<>();
            Integer s = pos[id[i]].isEmpty() ? null : pos[id[i]].first();
            t[size + i - 1] = s == null ? n + 1 : s;
            pos[id[i]].add(i);
        }
        for (int i = size - 1; i > 0; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            if (type[i] == 1) {
                int k = A[i], nid = Arrays.binarySearch(vals, B[i]), old = id[k];
                if (nid == old) continue;
                TreeSet<Integer> o = pos[old];
                Integer p = o.lower(k), s = o.higher(k);
                o.remove(k);
                if (p != null) setNxt(p, s == null ? n + 1 : s);
                if (pos[nid] == null) pos[nid] = new TreeSet<>();
                TreeSet<Integer> w = pos[nid];
                p = w.lower(k); s = w.higher(k);
                w.add(k);
                if (p != null) setNxt(p, k);
                setNxt(k, s == null ? n + 1 : s);
                id[k] = nid;
            } else {
                sb.append(min(A[i], B[i]) > B[i] ? "YES" : "NO").append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n + q)',
        why: 'An update changes at most three nxt entries, each a log n segment tree write.',
        gain: '"Any duplicate in the range" becomes one range minimum.',
      },
    ],
    edgeCases: ['Setting a position to its current value changes nothing.', 'Compress values from both the array and the updates before building the position sets.', 'A range of length 1 is always YES.'],
    related: ['cses-1734', 'cses-1649', 'cses-1141', '/t/arrays-hashing'],
  },
];
