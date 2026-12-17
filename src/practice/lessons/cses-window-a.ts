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

const COMPRESS = java`
    static int[] uniq;

    // replaces each value by its index among the sorted distinct values
    static int compress(int[] x) {
        int[] s = x.clone();
        Arrays.sort(s);
        int m = 0;
        for (int i = 0; i < s.length; i++) if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i];
        uniq = Arrays.copyOf(s, m);
        for (int i = 0; i < x.length; i++) x[i] = Arrays.binarySearch(uniq, x[i]);
        return m;
    }`;

const GEN_NOTE =
  'The array is not given directly: x1 = x and every next value is (a·previous + b) mod c. With n up to 10^7, you never want to store more than you must, and the answer is the XOR of all n − k + 1 window results.';

export const WINDOW_A: Lesson[] = [
  {
    id: 'cses-3220',
    gist: 'A huge array is produced by a formula. Add up every window of k consecutive values and report the XOR of all those window sums.',
    example: 'n = 8, k = 5, values 3 0 1 8 2 4 7 6 → sums 14 15 22 27 → XOR 12',
    intuition:
      GEN_NOTE +
      ' Neighbouring windows share k − 1 values, so each new sum is the old sum plus the value that enters minus the value that leaves. The neat trick: the value that leaves is just the generator k steps behind, so run a second copy of the generator that starts k steps later and you need no array at all.',
    pattern: { name: 'Fixed-size sliding window with a running total', signals: ['Every window of the same length k', 'The window result can be undone (sum: subtract)', 'n so large that only O(1) per step fits'] },
    dryRun: {
      input: 'values 3 0 1 8 2 4 7 6, k = 5',
      steps: [
        { note: 'First window 3 0 1 8 2.', state: 'sum 14, xor 14' },
        { note: 'Add 4, remove 3.', state: 'sum 15, xor 14 ^ 15 = 1' },
        { note: 'Add 7, remove 0.', state: 'sum 22, xor 1 ^ 22 = 23' },
        { note: 'Add 6, remove 1.', state: 'sum 27, xor 23 ^ 27 = 12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Re-add every window',
        idea: 'Store the array and sum k values for each window.',
        code: java`
for (int i = 0; i + k <= n; i++) {
    long s = 0;
    for (int j = i; j < i + k; j++) s += v[j];
    ans ^= s;
}`,
        tc: 'O(n·k)',
        sc: 'O(n)',
        why: 'With n = 10^7 and k = 5·10^6 that is over 10^13 additions.',
      },
      {
        level: 'better',
        name: 'Stored array with a running sum',
        idea: 'Keep one sum; add v[i] and subtract v[i − k] as the window moves.',
        code: java`
long s = 0;
for (int i = 0; i < n; i++) {
    s += v[i];
    if (i >= k) s -= v[i - k];
    if (i >= k - 1) ans ^= s;
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Fast, but the array of 10^7 values costs 40 MB you do not need.',
        gain: 'Each step is O(1) instead of O(k).',
      },
      {
        level: 'optimal',
        name: 'Two generators, one k steps behind',
        idea: 'head produces the value that enters; tail replays the same sequence and produces the value that leaves.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long x = nextInt(), a = nextInt(), b = nextInt(), c = nextInt();
        long head = x, tail = x; // tail is the oldest value still in the window
        long sum = 0, ans = 0;
        for (int i = 0; i < n; i++) {
            if (i > 0) head = (a * head + b) % c;
            sum += head;
            if (i >= k) {
                sum -= tail;
                tail = (a * tail + b) % c;
            }
            if (i >= k - 1) ans ^= sum;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Two generator steps and two additions per value.',
        gain: 'No array: memory no longer grows with n.',
      },
    ],
    edgeCases: ['a·x reaches 10^18: do the multiply in long', 'Window sums reach 10^16: long', 'k = n gives exactly one window', 'x itself can be larger than c; only later values are reduced'],
    related: ['cses-3426', 'cses-3405', 'cses-3221', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'cses-3221',
    gist: 'For every window of k consecutive generated values, take the minimum, and report the XOR of all the window minimums.',
    example: 'values 3 0 1 8 2 4 7 6, k = 5 → minimums 0 0 1 2 → XOR 3',
    intuition:
      'A minimum cannot be undone like a sum: when the smallest value leaves, you need the next smallest. Keep a deque of positions whose values increase from front to back. A new value pops every value behind it that is not smaller, because those can never be a minimum again while the new one is in the window. The front is always the current minimum; drop it once it slides out.',
    pattern: { name: 'Monotonic deque', signals: ['Minimum or maximum of every window', 'Each element enters and leaves once', 'Need O(1) amortised per step'] },
    dryRun: {
      input: 'values 3 0 1 8 2 4 7 6, k = 5',
      steps: [
        { note: '3, then 0 pops 3. 1, 8 join. 2 pops 8.', state: 'deque values 0 1 2 → min 0' },
        { note: '4 joins.', state: '0 1 2 4 → min 0' },
        { note: '7 joins; position of 0 has left the window.', state: '1 2 4 7 → min 1' },
        { note: '6 pops 7; 1 has left.', state: '2 4 6 → min 2; XOR 0 ^ 0 ^ 1 ^ 2 = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan every window',
        idea: 'Take the minimum of k values for every window.',
        code: java`
for (int i = 0; i + k <= n; i++) {
    int m = Integer.MAX_VALUE;
    for (int j = i; j < i + k; j++) m = Math.min(m, v[j]);
    ans ^= m;
}`,
        tc: 'O(n·k)',
        sc: 'O(n)',
        why: 'Far too slow for n = 10^7.',
      },
      {
        level: 'better',
        name: 'Sparse table',
        idea: 'Precompute minimums of power-of-two blocks; each window is two overlapping blocks.',
        code: java`
// sp[j][i] = min of v[i .. i + 2^j - 1]
int j = 31 - Integer.numberOfLeadingZeros(k);
ans ^= Math.min(sp[j][i], sp[j][i + k - (1 << j)]);`,
        tc: 'O(n log n)',
        sc: 'O(n log n)',
        why: '24 levels of 10^7 ints is close to a gigabyte.',
        gain: 'Each window is answered in O(1).',
      },
      {
        level: 'optimal',
        name: 'Monotonic deque of positions',
        idea: 'Pop worse values from the back, expired positions from the front; the front is the minimum.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long x = nextInt(), a = nextInt(), b = nextInt(), c = nextInt();
        int[] val = new int[n], dq = new int[n];
        int head = 0, tail = 0, ans = 0;
        long cur = x;
        for (int i = 0; i < n; i++) {
            if (i > 0) cur = (a * cur + b) % c;
            val[i] = (int) cur;
            while (tail > head && val[dq[tail - 1]] >= val[i]) tail--;
            dq[tail++] = i;
            if (dq[head] <= i - k) head++;
            if (i >= k - 1) ans ^= val[dq[head]];
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each position is pushed once and popped at most once.',
        gain: 'Linear time with two plain int arrays.',
      },
    ],
    edgeCases: ['Equal values: popping on ≥ keeps the newest copy, which lives longest', 'Only one position can expire per step, so one front check is enough', 'k = 1: every value is its own minimum'],
    related: ['cses-3220', 'cses-3405', 'cses-1645', '/t/stacks-queues'],
    viz: 'window',
  },
  {
    id: 'cses-3426',
    gist: 'XOR together every window of k consecutive generated values, then XOR all of those window results.',
    example: 'values 3 0 1 8 2 4 7 6, k = 5 → window XORs 8 15 8 15 → total 0',
    intuition:
      'XOR is its own inverse: x ^ y ^ y = x. So the window XOR updates exactly like a sum: XOR in the value that enters and XOR in the value that leaves to cancel it. As with the sum, the leaving value comes from a second generator that runs k steps behind.',
    pattern: { name: 'Invertible running aggregate', signals: ['Fixed window size', 'Operation with an inverse (sum, XOR, product mod p)', 'Huge n, O(1) memory wanted'] },
    dryRun: {
      input: 'values 3 0 1 8 2 4 7 6, k = 5',
      steps: [
        { note: '3 ^ 0 ^ 1 ^ 8 ^ 2', state: '8' },
        { note: 'XOR in 4 (enters) and 3 (leaves).', state: '15' },
        { note: 'XOR in 7 and 0.', state: '8' },
        { note: 'XOR in 6 and 1.', state: '15; total 8 ^ 15 ^ 8 ^ 15 = 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'XOR every window from scratch',
        idea: 'Loop over k values for each window.',
        code: java`
for (int i = 0; i + k <= n; i++) {
    int w = 0;
    for (int j = i; j < i + k; j++) w ^= v[j];
    ans ^= w;
}`,
        tc: 'O(n·k)',
        sc: 'O(n)',
        why: 'Quadratic in the worst case.',
      },
      {
        level: 'better',
        name: 'Prefix XOR array',
        idea: 'px[i] = v[0] ^ … ^ v[i − 1]; a window is px[i + k] ^ px[i].',
        code: java`
for (int i = 0; i + k <= n; i++) ans ^= px[i + k] ^ px[i];`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Linear, but stores n + 1 ints.',
        gain: 'Any window in O(1).',
      },
      {
        level: 'optimal',
        name: 'Running XOR with a lagging generator',
        idea: 'XOR in the entering value and the leaving value; no storage.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long x = nextInt(), a = nextInt(), b = nextInt(), c = nextInt();
        long head = x, tail = x;
        long w = 0, ans = 0;
        for (int i = 0; i < n; i++) {
            if (i > 0) head = (a * head + b) % c;
            w ^= head;
            if (i >= k) {
                w ^= tail;
                tail = (a * tail + b) % c;
            }
            if (i >= k - 1) ans ^= w;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Constant work per value.',
        gain: 'No arrays at all.',
      },
    ],
    edgeCases: ['Use long for the generator step', 'When k is even and the window results repeat, the total can be 0, as in the sample', 'k = 1: the answer is the XOR of all values'],
    related: ['cses-3220', 'cses-3405', 'cses-1650', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'cses-3405',
    gist: 'For every window of k consecutive generated values, take the bitwise OR, and report the XOR of all those window ORs.',
    example: 'values 3 0 1 8 2 4 7 6, k = 5 → ORs 11 15 15 15 → XOR 4',
    intuition:
      'OR has no inverse: once a bit is set you cannot tell which value set it. One way around it is to count, for each of the 30 bits, how many values in the window have it. A cleaner O(n) way cuts the array into blocks of length k. Any window is a suffix of one block followed by a prefix of the next block. Precompute suffix ORs inside each block, keep a running prefix OR, and every window is one OR of two numbers.',
    pattern: { name: 'Block split for non-invertible window operations', signals: ['OR, AND, gcd, min: operations you cannot undo', 'Fixed window length k', 'Need O(1) per window'] },
    dryRun: {
      input: 'values 3 0 1 8 2 | 4 7 6, k = 5 (blocks split at 5)',
      steps: [
        { note: 'Suffix ORs of block 1: 3→11, 0→11, 1→11, 8→10, 2→2.', state: 'suf = 11 11 11 10 2' },
        { note: 'Window at 0 is a whole block.', state: 'suf[0] = 11' },
        { note: 'Window at 1: suf[1] | prefix(4).', state: '11 | 4 = 15' },
        { note: 'Windows at 2 and 3: 11 | (4|7), 10 | (4|7|6).', state: '15, 15 → XOR 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'OR every window',
        idea: 'Loop over k values per window.',
        code: java`
for (int i = 0; i + k <= n; i++) {
    int w = 0;
    for (int j = i; j < i + k; j++) w |= v[j];
    ans ^= w;
}`,
        tc: 'O(n·k)',
        sc: 'O(n)',
        why: 'Quadratic.',
      },
      {
        level: 'better',
        name: 'Count each bit in the window',
        idea: 'cnt[b] = how many window values have bit b; the OR has bit b when cnt[b] > 0.',
        code: java`
for (int bit = 0; bit < 30; bit++) {
    if ((head >> bit & 1) == 1) cnt[bit]++;
    if (i >= k && (tail >> bit & 1) == 1) cnt[bit]--;
}`,
        tc: 'O(30·n)',
        sc: 'O(1)',
        why: '3·10^8 bit checks is risky for one second.',
        gain: 'Turns OR into something you can undo.',
      },
      {
        level: 'optimal',
        name: 'Block suffix OR plus running prefix OR',
        idea: 'Cut into blocks of size k; each window = suffix of one block | prefix of the next.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long x = nextInt(), a = nextInt(), b = nextInt(), c = nextInt();
        int[] v = new int[n];
        long cur = x;
        for (int i = 0; i < n; i++) {
            if (i > 0) cur = (a * cur + b) % c;
            v[i] = (int) cur;
        }
        int[] suf = new int[n];
        for (int i = n - 1; i >= 0; i--)
            suf[i] = (i % k == k - 1 || i == n - 1) ? v[i] : v[i] | suf[i + 1];
        int ans = 0, pre = 0;
        for (int j = 0; j < n; j++) {
            pre = (j % k == 0) ? v[j] : pre | v[j];
            if (j >= k - 1) {
                int i = j - k + 1;
                ans ^= (i % k == 0) ? suf[i] : (suf[i] | pre);
            }
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Two linear passes and one OR per window.',
        gain: 'Works for any associative operation, even ones without an inverse.',
      },
    ],
    edgeCases: ['A window starting on a block boundary is exactly one block', 'Values stay below 2^30, so int is enough', 'The last block can be shorter than k'],
    related: ['cses-3220', 'cses-3426', 'cses-3221', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'cses-3222',
    gist: 'For every window of k consecutive values, count how many different values it holds.',
    example: '1 2 3 2 5 2 2 2, k = 3 → 3 2 3 2 2 1',
    intuition:
      'Keep a count for each value inside the window. When a value enters and its count goes from 0 to 1, the number of distinct values grows; when a value leaves and its count drops to 0, it shrinks. Values go up to 10^9, so first replace them by small ids (coordinate compression) so a plain array can hold the counts.',
    pattern: { name: 'Sliding window with a frequency table', signals: ['Distinct values, duplicates or frequencies in a window', 'Values large but few: compress them', 'Fixed k'] },
    dryRun: {
      input: '1 2 3 2 5 2 2 2, k = 3',
      steps: [
        { note: 'Window 1 2 3', state: 'distinct 3' },
        { note: '1 leaves (count 0), 2 enters (count 2)', state: 'distinct 2' },
        { note: '2 leaves (count 1), 5 enters (new)', state: 'distinct 3' },
        { note: 'Then 2, 2, 1 as the 3 and 5 leave.', state: '3 2 3 2 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Set per window',
        idea: 'Put the k values into a fresh HashSet.',
        code: java`
for (int i = 0; i + k <= n; i++) {
    Set<Integer> s = new HashSet<>();
    for (int j = i; j < i + k; j++) s.add(x[j]);
    sb.append(s.size()).append(' ');
}`,
        tc: 'O(n·k)',
        sc: 'O(k)',
        why: 'Quadratic when k is about n/2.',
      },
      {
        level: 'better',
        name: 'HashMap counts',
        idea: 'Slide with a map value → count; its size is the answer.',
        code: java`
map.merge(x[i], 1, Integer::sum);
if (i >= k && map.merge(x[i - k], -1, Integer::sum) == 0) map.remove(x[i - k]);
if (i >= k - 1) sb.append(map.size()).append(' ');`,
        tc: 'O(n) expected',
        sc: 'O(k)',
        why: 'Correct, with boxing and hashing overhead.',
        gain: 'Each step is O(1).',
      },
      {
        level: 'optimal',
        name: 'Compressed ids and a count array',
        idea: 'Same sliding counts, but on an int array indexed by compressed id.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${COMPRESS}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] x = new int[n];
        for (int i = 0; i < n; i++) x[i] = nextInt();
        int[] cnt = new int[compress(x)];
        int distinct = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (cnt[x[i]]++ == 0) distinct++;
            if (i >= k && --cnt[x[i - k]] == 0) distinct--;
            if (i >= k - 1) sb.append(distinct).append(i == n - 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting for compression dominates; the slide is linear.',
        gain: 'No hashing, no boxing.',
      },
    ],
    edgeCases: ['Add the new value before removing the old one, or a value that is both leaving and entering gets miscounted', 'All values equal: every answer is 1', 'k = 1: every answer is 1'],
    related: ['cses-3224', 'cses-2428', 'cses-3219', '/t/arrays-hashing'],
    viz: 'window',
  },
  {
    id: 'cses-3224',
    gist: 'For every window of k consecutive values, find the most frequent value; if several tie, take the smallest.',
    example: '1 2 3 2 5 2 4 4, k = 3 → 1 2 2 2 2 4',
    intuition:
      'Counting each value is the easy part. The hard part is asking “which value has the biggest count, and the smallest among ties?” after every change. A segment tree over the compressed values answers that: each node stores the best value in its range, comparing by count first and by value second. A count change updates one leaf and its log m ancestors, and the root holds the answer.',
    pattern: { name: 'Frequency table plus a segment tree for the arg-max', signals: ['Mode or most frequent element under changes', 'Tie-break by smallest value', 'Counts change by ±1'] },
    dryRun: {
      input: '1 2 3 2 5 2 4 4, k = 3',
      steps: [
        { note: '1 2 3: all counts 1, smallest wins.', state: 'mode 1' },
        { note: '1 leaves, 2 enters: count(2) = 2.', state: 'mode 2' },
        { note: 'Windows 3 2 5, 2 5 2, 5 2 4 keep 2 as best or smallest.', state: '2 2 2' },
        { note: '2 4 4: count(4) = 2.', state: 'mode 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count every window',
        idea: 'Build a fresh count map for each window and scan it.',
        code: java`
Map<Integer, Integer> m = new TreeMap<>();
for (int j = i; j < i + k; j++) m.merge(x[j], 1, Integer::sum);
int best = -1, bc = 0;
for (var e : m.entrySet()) if (e.getValue() > bc) { bc = e.getValue(); best = e.getKey(); }`,
        tc: 'O(n·k log k)',
        sc: 'O(k)',
        why: 'Far too slow for large k.',
      },
      {
        level: 'better',
        name: 'Buckets of values by count',
        idea: 'For each count f keep a TreeSet of values with that count, plus the current maximum f.',
        code: java`
bucket[cnt[v]].remove(v); cnt[v]++; bucket[cnt[v]].add(v);
if (cnt[v] > maxF) maxF = cnt[v];
// on removal: if bucket[maxF] becomes empty, maxF--
answer = bucket[maxF].first();`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Works, but many TreeSets of boxed Integers are slow and heavy.',
        gain: 'Each change is O(log n).',
      },
      {
        level: 'optimal',
        name: 'Segment tree storing the best id',
        idea: 'Leaves are compressed values; a node keeps the id with the larger count, or the smaller id on a tie.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${COMPRESS}

    static int size;
    static int[] cnt, seg;

    static int better(int p, int q) {
        if (cnt[p] != cnt[q]) return cnt[p] > cnt[q] ? p : q;
        return Math.min(p, q);
    }

    static void change(int id, int d) {
        cnt[id] += d;
        for (int p = (id + size) >> 1; p >= 1; p >>= 1) seg[p] = better(seg[2 * p], seg[2 * p + 1]);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] x = new int[n];
        for (int i = 0; i < n; i++) x[i] = nextInt();
        int m = compress(x);
        size = 1;
        while (size < m) size <<= 1;
        cnt = new int[size];
        seg = new int[2 * size];
        for (int i = 0; i < size; i++) seg[size + i] = i;
        for (int p = size - 1; p >= 1; p--) seg[p] = better(seg[2 * p], seg[2 * p + 1]);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            change(x[i], 1);
            if (i >= k) change(x[i - k], -1);
            if (i >= k - 1) sb.append(uniq[seg[1]]).append(i == n - 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Two leaf updates per step, each walking log m levels.',
        gain: 'Plain int arrays; the answer is always at the root.',
      },
    ],
    edgeCases: ['Ties go to the smallest value: compressed ids keep value order, so the smaller id wins', 'Unused padding leaves have count 0 and never win', 'k = 1: the value itself'],
    related: ['cses-3222', 'cses-1076', 'cses-1648', '/t/arrays-hashing'],
    viz: 'window',
  },
];
