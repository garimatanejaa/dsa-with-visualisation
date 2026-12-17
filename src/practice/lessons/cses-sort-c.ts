import { java } from '../../content/util';
import type { Lesson } from './types';

export const SORT_C: Lesson[] = [
  {
    id: 'cses-2217',
    gist: 'A permutation of 1..n is collected in rounds: each left-to-right pass picks up the next numbers in order. After each of m swaps of two positions, print how many rounds are needed.',
    example: '4 2 1 5 3, swaps (2,3), (1,5), (2,3) → 2, 3, 4',
    intuition:
      'From Collecting Numbers you know the answer: 1 plus the number of values v where v + 1 sits to the left of v. Call each such pair (v, v + 1) a break. A swap only moves two values x and y, so only the pairs touching them can change: (x − 1, x), (x, x + 1), (y − 1, y), (y, y + 1). Remove those breaks from the count, do the swap, then add them back with the new positions. Each swap costs O(1).',
    pattern: { name: 'Maintain a count under point updates', signals: ['Answer is a sum of local terms', 'An update touches only a few terms', 'Subtract old terms, update, add new terms'] },
    dryRun: {
      input: '4 2 1 5 3, first swap (2, 3)',
      steps: [
        { note: 'Positions: 1 at 3, 2 at 2, 3 at 5, 4 at 1, 5 at 4. Breaks: (1,2), (3,4). Rounds = 3.', state: 'rounds 3' },
        { note: 'Swap values 2 and 1. Affected pairs: (1,2), (2,3). Remove (1,2): 2 breaks become 1.', state: '' },
        { note: 'Now 1 at 2 and 2 at 3: (1,2) is fine, (2,3) fine. Rounds = 2.', state: 'rounds 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recount after every swap',
        idea: 'Swap, rebuild positions, count breaks in O(n).',
        code: java`
int rounds(int[] a) {
    int n = a.length;
    int[] pos = new int[n + 1];
    for (int i = 0; i < n; i++) pos[a[i]] = i;
    int r = 1;
    for (int v = 1; v < n; v++) if (pos[v + 1] < pos[v]) r++;
    return r;
}`,
        tc: 'O(n · m)',
        sc: 'O(n)',
        why: '4 · 10^10 steps at the limits.',
      },
      {
        level: 'optimal',
        name: 'Update only the pairs that touch the swapped values',
        idea: 'Keep pos[] and the break count; fix at most four pairs per swap.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int n;
    static int[] a, pos;

    static int bad(int v) {
        return v >= 1 && v < n && pos[v + 1] < pos[v] ? 1 : 0;
    }

    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        n = nextInt(in);
        int m = nextInt(in);
        a = new int[n + 1];
        pos = new int[n + 2];
        for (int i = 1; i <= n; i++) { a[i] = nextInt(in); pos[a[i]] = i; }
        int breaks = 0;
        for (int v = 1; v < n; v++) breaks += bad(v);
        StringBuilder sb = new StringBuilder();
        while (m-- > 0) {
            int p = nextInt(in), q = nextInt(in);
            int x = a[p], y = a[q];
            TreeSet<Integer> touched = new TreeSet<>(List.of(x - 1, x, y - 1, y));
            for (int v : touched) breaks -= bad(v);
            a[p] = y; a[q] = x;
            pos[x] = q; pos[y] = p;
            for (int v : touched) breaks += bad(v);
            sb.append(breaks + 1).append('\n');
        }
        System.out.print(sb);
    }

    static int nextInt(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n)',
        why: 'At most four pairs change per swap.',
        gain: 'Only the neighbours of the two swapped values can gain or lose a break.',
      },
    ],
    edgeCases: ['When x and y are consecutive values, the pair (x, x + 1) and (y − 1, y) are the same: count it once (the set does this).', 'Swapping a position with itself changes nothing.', 'Pairs with v = 0 or v = n do not exist.'],
    related: ['cses-2216', 'cses-1141', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3420',
    gist: 'Count the subarrays of an array (n up to 2 · 10^5) in which every value appears at most once.',
    example: '1 2 1 3 → 8',
    intuition:
      'Fix the right end r. If [l, r] has all distinct values, so does every shorter window ending at r. So the valid left ends form a range [L(r), r], and L only moves right as r grows. Keep a window with two pointers: when a[r] already appears inside it, move L just past that earlier copy. Add r − L + 1 for each r.',
    pattern: { name: 'Two pointers: count windows per right end', signals: ['Count subarrays with a property that shrinking keeps', 'Left boundary never moves back', 'Answer = Σ (window length)'] },
    viz: 'window',
    dryRun: {
      input: '1 2 1 3',
      steps: [
        { note: 'r = 0: window [1], add 1.', state: 'total 1' },
        { note: 'r = 1: window [1 2], add 2.', state: 'total 3' },
        { note: 'r = 2: 1 repeats, L moves to 1, window [2 1], add 2.', state: 'total 5' },
        { note: 'r = 3: window [2 1 3], add 3.', state: 'total 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Extend from every left end',
        idea: 'For each l, grow r with a set until a repeat appears.',
        code: java`
long count(int[] a) {
    long total = 0;
    for (int l = 0; l < a.length; l++) {
        java.util.Set<Integer> seen = new java.util.HashSet<>();
        for (int r = l; r < a.length && seen.add(a[r]); r++) total++;
    }
    return total;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Too slow when all values are distinct.',
      },
      {
        level: 'optimal',
        name: 'Sliding window with last positions',
        idea: 'L = max(L, last[a[r]] + 1); add r − L + 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        HashMap<Integer, Integer> last = new HashMap<>();
        long total = 0;
        int left = 0;
        for (int r = 0; r < n; r++) {
            int x = Integer.parseInt(st.nextToken());
            Integer p = last.get(x);
            if (p != null && p >= left) left = p + 1;
            last.put(x, r);
            total += r - left + 1;
        }
        System.out.println(total);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each step does O(1) map work.',
        gain: 'Every window ending at r is counted at once instead of one by one.',
      },
    ],
    edgeCases: ['The answer reaches about 2 · 10^10: use long.', 'An old position left of the window must not pull L backwards.', 'All values equal gives exactly n.'],
    related: ['cses-1141', 'cses-2428', '/t/sliding-window'],
  },
  {
    id: 'cses-3421',
    gist: 'Count the non-empty subsequences of an array in which no value repeats, modulo 10^9 + 7.',
    example: '1 2 1 3 → 11',
    intuition:
      'A subsequence with distinct values picks, for each distinct value, either nothing or exactly one of its copies. The choices for different values are independent, and the order is fixed by the array. A value with c copies gives c + 1 options. Multiply over all values and subtract 1 for the empty choice.',
    pattern: { name: 'Independent choices per group', signals: ['At most one item from each group', 'Groups do not interact', 'Product of (size + 1), minus the empty pick'] },
    dryRun: {
      input: '1 2 1 3',
      steps: [
        { note: 'Counts: 1 → 2, 2 → 1, 3 → 1.', state: '' },
        { note: 'Options: 3 · 2 · 2 = 12.', state: '12' },
        { note: 'Remove the empty subsequence.', state: '11' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try all subsets',
        idea: 'For each bitmask, check that the chosen values are distinct.',
        code: java`
long count(int[] a) {
    int n = a.length;
    long total = 0;
    for (int mask = 1; mask < (1 << n); mask++) {
        java.util.Set<Integer> s = new java.util.HashSet<>();
        boolean ok = true;
        for (int i = 0; i < n && ok; i++) if ((mask >> i & 1) == 1) ok = s.add(a[i]);
        if (ok) total++;
    }
    return total;
}`,
        tc: 'O(2^n · n)',
        sc: 'O(n)',
        why: 'Only for about 20 elements.',
      },
      {
        level: 'optimal',
        name: 'Product of (count + 1)',
        idea: 'Count each value, multiply count + 1 mod p, subtract 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        HashMap<Integer, Integer> cnt = new HashMap<>();
        for (int i = 0; i < n; i++) cnt.merge(Integer.parseInt(st.nextToken()), 1, Integer::sum);
        final long MOD = 1_000_000_007L;
        long ways = 1;
        for (int c : cnt.values()) ways = ways * (c + 1) % MOD;
        System.out.println((ways - 1 + MOD) % MOD);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One counting pass and one product.',
        gain: 'Counting replaces listing: the choices never need to be built.',
      },
    ],
    edgeCases: ['Add MOD before taking −1 so the result stays non-negative.', 'All values distinct gives 2^n − 1.', 'All values equal gives n.'],
    related: ['cses-3420', 'cses-1149', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2162',
    gist: 'Children 1..n stand in a circle; going around, every second child is removed. Print the removal order.',
    example: 'n = 7 → 2 4 6 1 5 3 7',
    intuition:
      'Simulate the circle with a queue. The front child is the next one to be passed over: move it to the back, then the new front is the one removed. Each child moves to the back at most a few times per lap, and every lap halves the circle, so the total work is linear.',
    pattern: { name: 'Circle simulation with a queue', signals: ['Skip one, remove one, around a circle', 'Fixed small step', 'Rotate by moving front to back'] },
    dryRun: {
      input: 'n = 7',
      steps: [
        { note: 'Queue 1..7. Pass 1, remove 2; pass 3, remove 4; pass 5, remove 6.', state: '2 4 6' },
        { note: 'Queue 7 1 3 5. Pass 7, remove 1; pass 3, remove 5.', state: '2 4 6 1 5' },
        { note: 'Queue 7 3. Pass 7, remove 3; then 7.', state: '2 4 6 1 5 3 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Remove from a list',
        idea: 'Keep an ArrayList and an index; remove at index (index + 1) % size.',
        code: java`
java.util.List<Integer> order(int n) {
    java.util.List<Integer> c = new java.util.ArrayList<>(), out = new java.util.ArrayList<>();
    for (int i = 1; i <= n; i++) c.add(i);
    int idx = 0;
    while (!c.isEmpty()) {
        idx = (idx + 1) % c.size();
        out.add(c.remove(idx));
        if (!c.isEmpty()) idx %= c.size();
    }
    return out;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Each removal shifts the list.',
      },
      {
        level: 'optimal',
        name: 'Queue: move one to the back, remove the next',
        idea: 'ArrayDeque; repeat poll-and-add, then poll-and-print.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 1; i <= n; i++) q.add(i);
        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) {
            q.add(q.poll());
            sb.append(q.poll());
            sb.append(q.isEmpty() ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each step is two O(1) queue moves.',
        gain: 'Rotating instead of shifting removes the O(n) cost per removal.',
      },
    ],
    edgeCases: ['n = 1: the single child is moved to the back of an empty queue and removed.', 'The last child left is always printed last.', 'For a general skip count see Josephus Problem II.'],
    related: ['cses-2163', 'cses-2164', '/t/stacks-queues'],
  },
  {
    id: 'cses-2163',
    gist: 'Children 1..n stand in a circle; repeatedly skip k children and remove the next one (k up to 10^9). Print the removal order.',
    example: 'n = 7, k = 2 → 3 6 2 7 5 1 4',
    intuition:
      'Think of the remaining children as a sorted list and keep the index of the next child to count from. Skipping k children and removing the next one means index = (index + k) mod size. The hard part is finding the child at a given index after many removals. A Fenwick tree over “still present” flags answers “which child is the j-th present one” in O(log n), and removal is a −1 update.',
    pattern: { name: 'Order statistics with a Fenwick tree', signals: ['Remove items and ask for the j-th remaining one', 'Index jumps by k mod size', 'Binary lifting on prefix sums'] },
    dryRun: {
      input: 'n = 7, k = 2',
      steps: [
        { note: 'Index 0, size 7: (0 + 2) mod 7 = 2 → 3rd present child = 3.', state: '3' },
        { note: 'Size 6: (2 + 2) mod 6 = 4 → 5th of 1 2 4 5 6 7 = 6.', state: '3 6' },
        { note: 'Size 5: (4 + 2) mod 5 = 1 → 2nd of 1 2 4 5 7 = 2.', state: '3 6 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'List removals',
        idea: 'ArrayList, idx = (idx + k) % size, remove(idx).',
        code: java`
java.util.List<Integer> order(int n, long k) {
    java.util.List<Integer> c = new java.util.ArrayList<>(), out = new java.util.ArrayList<>();
    for (int i = 1; i <= n; i++) c.add(i);
    int idx = 0;
    while (!c.isEmpty()) {
        idx = (int) ((idx + k) % c.size());
        out.add(c.remove(idx));
    }
    return out;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Shifting the list costs O(n) per removal.',
      },
      {
        level: 'optimal',
        name: 'Fenwick tree with binary lifting',
        idea: 'Find the (idx + 1)-th present child by descending powers of two.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int n, LOG;
    static int[] bit;

    static void add(int i, int v) {
        for (; i <= n; i += i & -i) bit[i] += v;
    }

    static int kth(int k) {
        int p = 0;
        for (int step = LOG; step > 0; step >>= 1) {
            if (p + step <= n && bit[p + step] < k) {
                p += step;
                k -= bit[p];
            }
        }
        return p + 1;
    }

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        bit = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            bit[i]++;
            int j = i + (i & -i);
            if (j <= n) bit[j] += bit[i];
        }
        LOG = Integer.highestOneBit(n);
        StringBuilder sb = new StringBuilder();
        int idx = 0;
        for (int size = n; size > 0; size--) {
            idx = (int) ((idx + k) % size);
            int child = kth(idx + 1);
            add(child, -1);
            sb.append(child).append(size == 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Each removal is one search and one update.',
        gain: 'Finding the j-th remaining child drops from O(n) to O(log n).',
      },
    ],
    edgeCases: ['k = 0 removes the children in order 1, 2, …, n.', 'k is up to 10^9, so take it mod the current size with long arithmetic.', 'After a removal the index already points at the next child, so do not add 1.'],
    related: ['cses-2162', 'cses-1144', '/t/trees'],
  },
  {
    id: 'cses-2168',
    gist: 'Given n distinct ranges, print for each one whether it contains another range, and whether another range contains it.',
    example: '[1,6] [2,4] [4,8] [3,6] → 1 0 0 0 / 0 1 0 1',
    intuition:
      'Sort by left end ascending, and for equal left ends by right end descending. Now any range that can contain range i comes before it, and any range it can contain comes after it. So range i is contained in something if some earlier range reaches at least as far right: track the maximum right end seen so far. Range i contains something if some later range ends no further right: track the minimum right end from the back.',
    pattern: { name: 'Sort, then prefix max and suffix min', signals: ['Containment of intervals', 'Two-key sort makes containers come first', 'One scan each way'] },
    dryRun: {
      input: '[1,6] [2,4] [4,8] [3,6]',
      steps: [
        { note: 'Sorted: [1,6] [2,4] [3,6] [4,8].', state: '' },
        { note: 'Left to right, max right so far: [2,4] and [3,6] have an earlier max of 6 ≥ their end → contained.', state: 'contained: 0 1 0 1' },
        { note: 'Right to left, min right after: [1,6] sees min 4 ≤ 6 → contains.', state: 'contains: 1 0 0 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every pair',
        idea: 'For each i and j ≠ i, test a_i ≤ a_j and b_j ≤ b_i.',
        code: java`
boolean[][] check(int[] x, int[] y) {
    int n = x.length;
    boolean[] contains = new boolean[n], inside = new boolean[n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (i != j && x[i] <= x[j] && y[j] <= y[i]) { contains[i] = true; inside[j] = true; }
    return new boolean[][] { contains, inside };
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '4 · 10^10 pairs at the limit.',
      },
      {
        level: 'optimal',
        name: 'Two-key sort with running extremes',
        idea: 'Sort (x asc, y desc); prefix max of y for “contained”, suffix min for “contains”.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] x = new int[n], y = new int[n];
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            x[i] = Integer.parseInt(st.nextToken());
            y[i] = Integer.parseInt(st.nextToken());
            idx[i] = i;
        }
        Arrays.sort(idx, (a, b) -> x[a] != x[b] ? Integer.compare(x[a], x[b]) : Integer.compare(y[b], y[a]));
        int[] contains = new int[n], inside = new int[n];
        int maxY = 0;
        for (int i : idx) {
            if (maxY >= y[i]) inside[i] = 1;
            maxY = Math.max(maxY, y[i]);
        }
        int minY = Integer.MAX_VALUE;
        for (int t = n - 1; t >= 0; t--) {
            int i = idx[t];
            if (minY <= y[i]) contains[i] = 1;
            minY = Math.min(minY, y[i]);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(contains[i]).append(i == n - 1 ? '\n' : ' ');
        for (int i = 0; i < n; i++) sb.append(inside[i]).append(i == n - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'The sort dominates.',
        gain: 'After the sort, one number per direction replaces comparing against every range.',
      },
    ],
    edgeCases: ['Equal left ends: the longer range must come first, which the descending second key ensures.', 'Ranges are distinct, so a range never matches itself in the scans.', 'Answers are printed in input order, not sorted order.'],
    related: ['cses-2169', 'cses-1619', '/t/sorting'],
  },
];
