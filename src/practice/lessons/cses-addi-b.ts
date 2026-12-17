import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        int r = 0;
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }`;

// nearest reserved campsite for every free one, four sweeps with a Fenwick tree for prefix maximum
const CAMPS = java`
    static final int C = 1_000_000;
    static int[] tree = new int[C + 1];

    static void update(int i, int v) { for (; i <= C; i += i & -i) if (tree[i] < v) tree[i] = v; }

    static int query(int i) { int r = Integer.MIN_VALUE; for (; i > 0; i -= i & -i) if (tree[i] > r) r = tree[i]; return r; }

    // best[j] = min over reserved (rx, ry) of |x - rx| + |y - ry|
    static int[] nearest(int n, int[] rx, int[] ry, int m, int[] fx, int[] fy) {
        int[] best = new int[m];
        Arrays.fill(best, Integer.MAX_VALUE);
        long[] ev = new long[n + m];
        int[] X = new int[n + m], Y = new int[n + m];
        for (int dir = 0; dir < 4; dir++) {
            boolean flipX = (dir & 1) == 1, flipY = (dir & 2) == 2;
            for (int i = 0; i < n + m; i++) {
                int x = i < n ? rx[i] : fx[i - n], y = i < n ? ry[i] : fy[i - n];
                X[i] = flipX ? C + 1 - x : x;
                Y[i] = flipY ? C + 1 - y : y;
                ev[i] = ((long) X[i] << 21 | (i < n ? 0 : 1L) << 20) << 20 | i;   // by x, reserved before free
            }
            Arrays.sort(ev);
            Arrays.fill(tree, Integer.MIN_VALUE);
            for (long e : ev) {
                int i = (int) (e & ((1 << 20) - 1));
                if (i < n) update(Y[i], X[i] + Y[i]);           // reserved: remember x + y
                else {
                    int got = query(Y[i]);                       // reserved below-left in this reflection
                    if (got != Integer.MIN_VALUE) best[i - n] = Math.min(best[i - n], X[i] + Y[i] - got);
                }
            }
        }
        return best;
    }`;

export const ADDI_B: Lesson[] = [
  {
    id: 'cses-3151',
    gist: 'Count how many passes of bubble sort an array needs before it is sorted.',
    example: '3 2 4 1 4 needs 3 passes: the 1 must travel three places to the left.',
    intuition:
      'In one pass a big value can travel far to the right, but a small value moves at most one place to the left (it is swapped only with the single larger value carried past it). So the passes needed equal the longest distance any value must travel to the left. Sort the positions stably by value to find where each value ends up; the answer is the largest (start index − final index).',
    pattern: { name: 'Track the slowest-moving element', signals: ['Number of bubble sort passes', 'Small values move left one step per pass', 'Stable sort gives final positions'] },
    dryRun: {
      input: '3 2 4 1 4',
      steps: [
        { note: 'Stable sorted order of indexes: 3 (value 1), 1, 0, 2, 4.', state: '' },
        { note: 'Left moves: index 3 → 0 is 3 places; others move 0 or right.', state: '' },
        { note: 'Largest left move.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate passes',
        idea: 'Run bubble sort and count passes until nothing swaps.',
        code: java`
int rounds = 0; boolean swapped = true;
while (swapped) { swapped = onePass(a); if (swapped) rounds++; }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '4·10^10 for 2·10^5 values.',
      },
      {
        level: 'better',
        name: 'Count bigger values before each one',
        idea: 'A value needs as many passes as there are larger values before it; take the maximum with a Fenwick tree.',
        code: java`
for (int i = 0; i < n; i++) { rounds = Math.max(rounds, i - countAtMost(a[i])); add(a[i]); }`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Correct, but needs coordinate compression and a tree.',
        gain: 'From quadratic to n log n.',
      },
      {
        level: 'optimal',
        name: 'Stable sort of indexes',
        idea: 'Answer = max over values of (start − final position).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] key = new long[n];
        for (int i = 0; i < n; i++) key[i] = (long) nextInt() << 20 | i;   // value, then index: stable
        Arrays.sort(key);
        int rounds = 0;
        for (int p = 0; p < n; p++) {
            int start = (int) (key[p] & ((1 << 20) - 1));
            rounds = Math.max(rounds, start - p);
        }
        System.out.println(rounds);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One sort and one pass.',
        gain: 'No tree, no compression.',
      },
    ],
    edgeCases: [
      'Equal values never swap, so the sort must be stable.',
      'Already sorted: 0 passes.',
      'Values reach 10^9: pack value and index into a long.',
    ],
    related: ['cses-3152', 'cses-2229', '/t/sorting'],
  },
  {
    id: 'cses-3152',
    gist: 'Show the array after exactly k passes of bubble sort, where k can be up to 10^9.',
    example: 'After 2 passes, 3 2 4 1 4 becomes 2 1 3 4 4.',
    intuition:
      'One pass carries the largest value seen so far to the right and drops the smaller one at each step: output[i] = min(carry, a[i + 1]). So one pass is a sliding “hold one, give back the smaller” machine. Running k passes is the same as holding k values at once: keep a min-heap of the first k elements; for each next element, push it and write out the smallest. The k values left at the end go to the last k places in sorted order. If k ≥ n the array is fully sorted.',
    pattern: { name: 'k passes as a heap of size k + 1', signals: ['State after k rounds of a local sorting process', 'k can be huge: cap at n', 'Each pass carries one value'] },
    dryRun: {
      input: '3 2 4 1 4, k = 2',
      steps: [
        { note: 'Heap holds 3, 2. Push 4, write 2. Push 1, write 1.', state: '2 1' },
        { note: 'Push 4, write 3.', state: '2 1 3' },
        { note: 'Left in the heap: 4, 4, written in order.', state: '2 1 3 4 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate k passes',
        idea: 'Stop early if a pass swaps nothing.',
        code: java`
for (int r = 0; r < k && onePass(a); r++);`,
        tc: 'O(min(k, n)·n)',
        sc: 'O(1)',
        why: '4·10^10 when k is large.',
      },
      {
        level: 'better',
        name: 'Simulate one pass with the carry rule',
        idea: 'Same simulation written as carry = max, output = min.',
        code: java`
int carry = a[0]; for (int i = 1; i < n; i++) { b[i - 1] = Math.min(carry, a[i]); carry = Math.max(carry, a[i]); } b[n - 1] = carry;`,
        tc: 'O(min(k, n)·n)',
        sc: 'O(n)',
        why: 'Still one full pass per round.',
        gain: 'Reveals the “hold one” structure.',
      },
      {
        level: 'optimal',
        name: 'Min-heap of size k + 1',
        idea: 'Holding k values at once replays k passes in one sweep.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long kk = nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        int k = (int) Math.min(kk, n);
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            heap.add(a[i]);
            if (heap.size() > k) sb.append(heap.poll()).append(' ');
        }
        while (!heap.isEmpty()) sb.append(heap.poll()).append(' ');
        System.out.println(sb.toString().trim());
    }
}`,
        tc: 'O(n log k)',
        sc: 'O(k)',
        why: 'One push and at most one pop per element.',
        gain: 'Independent of k beyond n.',
      },
    ],
    edgeCases: [
      'k = 0: print the array unchanged (the heap of size 1 pops each value straight away).',
      'k ≥ n: the result is fully sorted.',
      'Equal values are interchangeable, so printing values is enough.',
    ],
    related: ['cses-3151', 'cses-1645', '/t/heaps'],
  },
  {
    id: 'cses-3306',
    gist: 'Among the free campsites, find the largest distance (Manhattan) from a free site to its nearest reserved site.',
    example: 'In the sample, the free site at (7, 5) is 5 steps from its nearest reserved site, the most of any free site.',
    intuition:
      'Compute, for every free site, the distance to its nearest reserved site, then take the maximum. Manhattan distance splits by direction: if a reserved site is below and to the left, the distance is (x + y) − (rx + ry), so the nearest such site is the one with the largest rx + ry among sites with rx ≤ x and ry ≤ y. Sweep the points by x and keep a Fenwick tree over y that answers “largest rx + ry with ry ≤ y”. Mirror the grid in x, in y and in both to cover the other three directions.',
    pattern: { name: 'Manhattan nearest neighbour with four sweeps', signals: ['Nearest point under |dx| + |dy|', 'Split into quadrants', 'Sweep plus prefix maximum'] },
    dryRun: {
      input: 'reserved (1,1), (5,2), (2,6), (4,7); free (1,3), (7,5)',
      steps: [
        { note: 'Free (1,3): nearest is (1,1), distance 2.', state: '' },
        { note: 'Free (7,5): (5,2) is below-left, distance 12 − 7 = 5; others are farther.', state: '' },
        { note: 'Largest nearest distance.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every pair',
        idea: 'For each free site, scan all reserved sites.',
        code: java`
for (int j = 0; j < m; j++) { int b = INF; for (int i = 0; i < n; i++) b = Math.min(b, dist(i, j)); ans = Math.max(ans, b); }`,
        tc: 'O(n·m)',
        sc: 'O(1)',
        why: '10^10 pairs.',
      },
      {
        level: 'better',
        name: 'Binary search with a rotated window',
        idea: 'Rotate (x, y) to (x + y, x − y) so Manhattan balls become squares; test a distance with 2D counting.',
        code: java`
// is there a free site whose square of radius d − 1 holds no reserved site?`,
        tc: 'O((n + m) log² C)',
        sc: 'O(n + m)',
        why: 'Works for the maximum only, and the square counts are fiddly.',
        gain: 'Avoids pairs.',
      },
      {
        level: 'optimal',
        name: 'Four quadrant sweeps',
        idea: 'Each sweep answers one direction with a prefix-max Fenwick tree.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${CAMPS}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] rx = new int[n], ry = new int[n], fx = new int[m], fy = new int[m];
        for (int i = 0; i < n; i++) { rx[i] = nextInt(); ry[i] = nextInt(); }
        for (int j = 0; j < m; j++) { fx[j] = nextInt(); fy[j] = nextInt(); }
        int[] best = nearest(n, rx, ry, m, fx, fy);
        int ans = 0;
        for (int b : best) ans = Math.max(ans, b);
        System.out.println(ans);
    }
}`,
        tc: 'O((n + m) log(n + m + C))',
        sc: 'O(n + m + C)',
        why: 'Four sorts and four Fenwick sweeps.',
        gain: 'Exact nearest distance for every free site.',
      },
    ],
    edgeCases: [
      'Sweep reserved before free at the same x so rx ≤ x includes equal x.',
      'Mirror with C + 1 − x so coordinates stay in 1..C.',
      'Distances fit in int (at most 2·10^6).',
    ],
    related: ['cses-3307', 'cses-1144', '/t/sorting'],
  },
  {
    id: 'cses-3307',
    gist: 'For every free campsite, print the Manhattan distance to its nearest reserved campsite.',
    example: 'In the sample the two free sites are 2 and 5 steps from their nearest reserved sites.',
    intuition:
      'This is the full version of Nearest Campsites I: same four sweeps, but print each free site’s value instead of the maximum. In one sweep, a reserved site below and to the left of (x, y) is at distance (x + y) − (rx + ry), so the nearest one has the largest rx + ry; a Fenwick tree over y keeps that maximum for all reserved sites already passed. Reflecting the coordinates covers the other three quadrants, and the answer is the smallest of the four.',
    pattern: { name: 'Manhattan nearest neighbour with four sweeps', signals: ['Nearest point for every query point', '|dx| + |dy| splits by quadrant', 'Offline sweep, prefix maximum'] },
    dryRun: {
      input: 'reserved (1,1), (5,2), (2,6), (4,7); free (1,3), (7,5)',
      steps: [
        { note: 'Sweep 1 (below-left): (1,3) sees (1,1) → 4 − 2 = 2; (7,5) sees (5,2) → 12 − 7 = 5.', state: '2, 5' },
        { note: 'Other sweeps: (1,3) to (2,6) is 4; (7,5) to (4,7) is 5.', state: '' },
        { note: 'Smallest per free site.', state: '2 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Scan every reserved site for each free site.',
        code: java`
for (int j = 0; j < m; j++) for (int i = 0; i < n; i++) best[j] = Math.min(best[j], dist(i, j));`,
        tc: 'O(n·m)',
        sc: 'O(m)',
        why: '10^10 pairs.',
      },
      {
        level: 'better',
        name: 'k-d tree',
        idea: 'Build a k-d tree on reserved sites and search it per free site.',
        code: java`
// prune a branch when its box is farther than the best found so far`,
        tc: 'Usually fast, O(n) per query in the worst case',
        sc: 'O(n)',
        why: 'No worst-case guarantee.',
        gain: 'Simple to reason about geometrically.',
      },
      {
        level: 'optimal',
        name: 'Four quadrant sweeps',
        idea: 'Prefix-max Fenwick tree in each reflection, keep the minimum.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${CAMPS}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] rx = new int[n], ry = new int[n], fx = new int[m], fy = new int[m];
        for (int i = 0; i < n; i++) { rx[i] = nextInt(); ry[i] = nextInt(); }
        for (int j = 0; j < m; j++) { fx[j] = nextInt(); fy[j] = nextInt(); }
        int[] best = nearest(n, rx, ry, m, fx, fy);
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < m; j++) sb.append(best[j]).append(j + 1 < m ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log(n + m + C))',
        sc: 'O(n + m + C)',
        why: 'Guaranteed bound, four linear-log sweeps.',
        gain: 'Every answer exact with no pruning luck.',
      },
    ],
    edgeCases: [
      'A free site on the same row or column as a reserved one is found by two sweeps; both give the same value.',
      'Print in the input order of free sites.',
      'Reset the Fenwick tree to “empty” before each sweep.',
    ],
    related: ['cses-3306', 'cses-2169', '/t/sorting'],
  },
  {
    id: 'cses-1142',
    gist: 'A fence has boards of different heights. Find the largest rectangle that fits against the boards.',
    example: 'For heights 4 1 5 3 3 2 4 1 the best rectangle is height 2 across five boards (5 3 3 2 4): area 10.',
    intuition:
      'The best rectangle’s height equals some board’s height, the lowest board it covers. For board i used as that lowest board, the rectangle stretches left and right until a shorter board stops it. A monotonic stack finds, in one pass, the nearest shorter board on each side: keep indexes of increasing heights; when a shorter board arrives, every taller board popped now knows its right limit, and the board below it on the stack is its left limit.',
    pattern: { name: 'Monotonic stack for nearest smaller on both sides', signals: ['Largest rectangle in a histogram', 'Each bar as the minimum of its range', 'Pop when a smaller value arrives'] },
    viz: 'nge',
    dryRun: {
      input: '4 1 5 3 3 2 4 1',
      steps: [
        { note: 'At 1 (index 1), pop 4: width 1, area 4.', state: 'best 4' },
        { note: 'At 2 (index 5), pop 3, 3, 5: the first 3 spans indexes 2..4, area 9.', state: 'best 9' },
        { note: 'At the final 1, pop 4 then 2: the 2 spans indexes 2..6, area 10.', state: 'best 10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every range',
        idea: 'For each start, extend right while tracking the minimum.',
        code: java`
for (int l = 0; l < n; l++) { long mn = h[l]; for (int r = l; r < n; r++) { mn = Math.min(mn, h[r]); best = Math.max(best, mn * (r - l + 1)); } }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '4·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Divide and conquer on the minimum',
        idea: 'The best rectangle either spans the lowest board at full width or lies on one side of it.',
        code: java`
long solve(int l, int r) { int m = argMin(l, r); return max(h[m] * (r - l + 1), solve(l, m - 1), solve(m + 1, r)); }`,
        tc: 'O(n log n) with a sparse table, O(n²) on sorted input without one',
        sc: 'O(n log n)',
        why: 'Deep recursion on sorted input and extra tables.',
        gain: 'Shows why each board as the minimum is the key.',
      },
      {
        level: 'optimal',
        name: 'One monotonic stack',
        idea: 'Each board is pushed and popped once; area is computed when it is popped.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] h = new int[n + 1];                                // h[n] = 0 flushes the stack
        for (int i = 0; i < n; i++) h[i] = nextInt();
        int[] stack = new int[n + 1];
        int sp = 0;
        long best = 0;
        for (int i = 0; i <= n; i++) {
            while (sp > 0 && h[stack[sp - 1]] >= h[i]) {
                int top = stack[--sp];
                int left = sp > 0 ? stack[sp - 1] + 1 : 0;       // first board after the shorter one
                best = Math.max(best, (long) h[top] * (i - left));
            }
            stack[sp++] = i;
        }
        System.out.println(best);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Every index enters and leaves the stack once.',
        gain: 'Linear and short.',
      },
    ],
    edgeCases: [
      'Heights up to 10^9 times width 2·10^5: use long.',
      'A sentinel height 0 at the end empties the stack.',
      'Popping on ≥ handles equal heights: the last equal board computes the full width.',
    ],
    related: ['cses-1645', 'cses-1147', '/t/stacks-queues'],
  },
  {
    id: 'cses-2186',
    gist: 'Count the substrings in which every letter of the whole string appears the same number of times.',
    example: 'In abccabab the special substrings are abc, cab, abccab, bccaba and ccabab: 5 in total.',
    intuition:
      'A substring is special when, for every letter of the alphabet used by the string, its count rises by the same amount between the two prefix ends. Describe each prefix by the differences cnt[c] − cnt[first letter]. Two prefixes with the same difference vector bound a special substring, so count equal pairs. Store a 64-bit hash of the vector in a hash map. The hash updates in O(1): adding letter c ≠ first adds w[c]; adding the first letter lowers every difference by one, so subtract the sum of all weights.',
    pattern: { name: 'Prefix signature + count equal pairs', signals: ['Substrings where counts are balanced', 'Difference vectors of prefix counts', 'Hash the vector, count matches'] },
    dryRun: {
      input: 'abccabab, letters a b c',
      steps: [
        { note: 'Differences (b − a, c − a) after each prefix: (0,0), (−1,−1), (0,−1), (0,0), (0,1), (−1,0), (0,0), (−1,−1), (0,−1).', state: '' },
        { note: 'Equal pairs: (0,0) three times → 3; (−1,−1) twice → 1; (0,−1) twice → 1.', state: '' },
        { note: 'Total.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count letters in every substring',
        idea: 'Extend each start, keeping 26 counters.',
        code: java`
for (int l = 0; l < n; l++) { reset(); for (int r = l; r < n; r++) { add(s[r]); if (balanced()) ans++; } }`,
        tc: 'O(n²·26)',
        sc: 'O(26)',
        why: 'About 10^12 steps.',
      },
      {
        level: 'better',
        name: 'Map of difference vectors as strings',
        idea: 'Same idea, but key the map by the whole vector.',
        code: java`
String key = Arrays.toString(diff); ans += map.merge(key, 1, Integer::sum) - 1;`,
        tc: 'O(n·26)',
        sc: 'O(n·26)',
        why: 'Building a 26-number key per prefix is slow and memory-heavy.',
        gain: 'Linear in the number of prefixes.',
      },
      {
        level: 'optimal',
        name: 'Rolling 64-bit hash of the vector',
        idea: 'O(1) update per letter, then count equal hashes.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in), 1 << 16).readLine().trim();
        int n = s.length();
        boolean[] used = new boolean[26];
        for (int i = 0; i < n; i++) used[s.charAt(i) - 'a'] = true;
        int first = 0;
        while (!used[first]) first++;
        long[] w = new long[26];
        long sum = 0;
        SplittableRandom rnd = new SplittableRandom(2186);
        for (int c = 0; c < 26; c++) if (used[c] && c != first) { w[c] = rnd.nextLong(); sum += w[c]; }
        long[] keys = new long[n + 1];
        long h = 0;
        keys[0] = 0;
        for (int i = 0; i < n; i++) {
            int c = s.charAt(i) - 'a';
            if (c == first) h -= sum; else h += w[c];
            keys[i + 1] = h;
        }
        Arrays.sort(keys);
        long ans = 0;
        for (int i = 0, j; i <= n; i = j) {
            j = i;
            while (j <= n && keys[j] == keys[i]) j++;
            long k = j - i;
            ans += k * (k - 1) / 2;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One pass to hash, one sort to count equal keys.',
        gain: 'Constant-size keys.',
      },
    ],
    edgeCases: [
      'A string with one letter: every substring is special, n·(n + 1) / 2.',
      'Only letters that appear in the string count, not all 26.',
      'Random 64-bit weights make a false match astronomically unlikely.',
    ],
    related: ['cses-1660', 'cses-1753', '/t/arrays-hashing'],
  },
];
