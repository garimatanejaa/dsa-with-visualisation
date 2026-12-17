import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch R. */
export const CO_R: Lesson[] = [
  {
    id: 'lc-squares-of-a-sorted-array',
    gist: 'Given a sorted array (it may contain negatives), print the squares of its numbers in sorted order. Here the first line holds n (up to 10⁴) and the second the numbers (up to 10⁴ in size).',
    example: '−4 −1 0 3 10 → 0 1 9 16 100.',
    intuition: 'The largest square is at one of the two ends, because the biggest absolute values sit there. Use two pointers from the ends and fill the result from the back with whichever end has the larger square.',
    pattern: { name: 'Two pointers from both ends, fill from the back', signals: ['Sorted input with negatives', 'Order changes only by absolute value'] },
    viz: 'two-pointers',
    dryRun: {
      input: '−4 −1 0 3 10',
      steps: [
        { note: '100 vs 16: place 100, then 16 vs 9: place 16.', state: '_ _ _ 16 100' },
        { note: 'Then 9, 1, 0.', state: '0 1 9 16 100' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Square and sort', idea: 'Ignore the given order.', code: java`
for (int i = 0; i < n; i++) a[i] *= a[i]; Arrays.sort(a);`, tc: 'O(n log n)', sc: 'O(1)', why: 'Wastes the fact that the input is sorted.' },
      { level: 'optimal', name: 'Two pointers', idea: 'The larger end square goes last.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], res = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int l = 0, r = n - 1;
        for (int k = n - 1; k >= 0; k--) {
            if (Math.abs(a[l]) > Math.abs(a[r])) res[k] = a[l] * a[l++];
            else res[k] = a[r] * a[r--];
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(res[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(n) for the output', why: 'One pass.', gain: 'No sort.' },
    ],
    edgeCases: ['All negative: the output is the input reversed and squared.', 'All non-negative: just square.', 'Equal absolute values on both ends.'],
    related: ['a2z-merge-sorted-arrays', 'a2z-move-zeroes', 'a2z-two-sum'],
  },
  {
    id: 'lc-the-skyline-problem',
    gist: 'Buildings are rectangles (left, right, height) on flat ground. Print the skyline as key points “x height”: each point is where the outline’s height changes, ordered by x, and the last one has height 0. Consecutive points never share a height. Here the first line holds n (up to 10⁴), then n lines “left right height” (left < right, values up to 2³¹ − 1).',
    example: '(2,9,10) (3,7,15) (5,12,12) (15,20,10) (19,24,8) → 2 10, 3 15, 7 12, 12 0, 15 10, 20 8, 24 0.',
    intuition: 'Sweep x from left to right. At each distinct x, first add every building that starts there and remove every building that has ended, then read the tallest active height (0 if none). If it differs from the last printed height, emit a key point. A max-structure with removal gives the tallest quickly: a TreeMap of height → count.',
    pattern: { name: 'Sweep line with a multiset of active heights', signals: ['Union of intervals with heights', 'Output changes only at edges'] },
    viz: 'heap',
    dryRun: {
      input: 'the first three buildings',
      steps: [
        { note: 'x 2: add 10 → max 10. x 3: add 15 → 15.', state: '2 10, 3 15' },
        { note: 'x 5: add 12, max still 15. x 7: remove 15 → 12.', state: '7 12' },
        { note: 'x 9: remove 10, still 12. x 12: remove 12 → 0.', state: '12 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Height at every edge by scanning all buildings', idea: 'For each edge x, the max height among buildings covering x.', code: java`
for (int x : edges) { int h = 0; for (int[] b : bld) if (b[0] <= x && x < b[1]) h = Math.max(h, b[2]); }`, tc: 'O(n²)', sc: 'O(n)', why: '10⁸ for 10⁴ buildings.' },
      { level: 'better', name: 'Divide and conquer merge', idea: 'Merge two skylines like merge sort.', code: java`
// skyline(l, r) = merge(skyline(l, mid), skyline(mid + 1, r))`, tc: 'O(n log n)', sc: 'O(n)', why: 'Correct, with a fiddly merge.' },
      { level: 'optimal', name: 'Sweep with a TreeMap of heights', idea: 'Process all events at one x together.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[][] ev = new long[2 * n][];                    // x, height, +1 start or -1 end
        for (int i = 0; i < n; i++) {
            long l = ni() & 0xffffffffL, r = ni() & 0xffffffffL, h = ni();
            ev[2 * i] = new long[]{l, h, 1};
            ev[2 * i + 1] = new long[]{r, h, -1};
        }
        Arrays.sort(ev, (p, q) -> Long.compare(p[0], q[0]));
        TreeMap<Long, Integer> active = new TreeMap<>();
        long last = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < ev.length; ) {
            long x = ev[i][0];
            for (; i < ev.length && ev[i][0] == x; i++) {
                if (ev[i][2] == 1) active.merge(ev[i][1], 1, Integer::sum);
                else if (active.merge(ev[i][1], -1, Integer::sum) == 0) active.remove(ev[i][1]);
            }
            long h = active.isEmpty() ? 0 : active.lastKey();
            if (h != last) { out.append(x).append(' ').append(h).append('\n'); last = h; }
        }
        System.out.print(out);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Each event is one tree update.', gain: 'Simple, no merge logic.' },
    ],
    edgeCases: ['Buildings touching end to start at the same height: no point there.', 'Several buildings starting at one x: only the tallest matters.', 'Coordinates up to 2³¹ − 1.'],
    related: ['a2z-merge-intervals', 'a2z-min-platforms', 'lc-divide-intervals-into-minimum-number-of-groups'],
  },
  {
    id: 'lc-compare-version-numbers',
    gist: 'Compare two version strings made of numbers separated by dots. Compare revision by revision as integers (leading zeros ignored); a missing revision counts as 0. Print −1 if the first is smaller, 1 if larger, 0 if equal. Here the two lines hold the versions (up to 500 characters).',
    example: '1.2 and 1.10 → −1. 1.01 and 1.001 → 0. 1.0 and 1.0.0.0 → 0.',
    intuition: 'Walk both strings with one pointer each. Read the next revision of each as a number (digits until a dot), treating the end of a string as 0. The first unequal pair decides.',
    pattern: { name: 'Parse in step, compare part by part', signals: ['Dotted version strings', 'Leading zeros and missing parts'] },
    dryRun: {
      input: '1.2 vs 1.10',
      steps: [
        { note: '1 = 1.', state: '' },
        { note: '2 < 10.', state: '−1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Split and parse', idea: 'split("\\\\.") and Integer.parseInt.', code: java`
String[] a = v1.split("\\."), b = v2.split("\\.");`, tc: 'O(n)', sc: 'O(n)', why: 'Fine, but makes arrays and can overflow on long revisions.' },
      { level: 'optimal', name: 'Two pointers, no splitting', idea: 'Skip leading zeros and compare digit strings by length then value.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int i = 0, j = 0, res = 0;
        while (res == 0 && (i < a.length() || j < b.length())) {
            i = Math.min(i, a.length()); j = Math.min(j, b.length());   // a finished version reads as 0
            int si = i, sj = j;
            while (i < a.length() && a.charAt(i) != '.') i++;
            while (j < b.length() && b.charAt(j) != '.') j++;
            String x = strip(a.substring(si, i)), y = strip(b.substring(sj, j));
            if (x.length() != y.length()) res = x.length() < y.length() ? -1 : 1;   // more digits means bigger
            else res = Integer.signum(x.compareTo(y));
            i++; j++;                                         // skip the dot
        }
        System.out.println(res);
    }

    static String strip(String s) {
        int k = 0;
        while (k < s.length() && s.charAt(k) == '0') k++;
        return s.substring(k);
    }
}`), tc: 'O(n + m)', sc: 'O(revision length)', why: 'Each character once.', gain: 'Never overflows.' },
    ],
    edgeCases: ['1.0 equals 1.', 'Revisions like 0001.', 'Very long revisions still compare correctly.'],
    related: ['lc-valid-word-abbreviation', 'a2z-count-digits', 'lc-restore-ip-addresses'],
  },
  {
    id: 'lc-sliding-puzzle',
    gist: 'A 2 × 3 board holds tiles 1 to 5 and an empty square 0. A move swaps 0 with a tile next to it (up, down, left or right). Print the fewest moves to reach 1 2 3 / 4 5 0, or −1 if impossible. Here the input is the board as two lines of three numbers.',
    example: '1 2 3 / 4 0 5 → 1. 1 2 3 / 5 4 0 → −1. 4 1 2 / 5 0 3 → 5.',
    intuition: 'There are only 6! = 720 boards, so BFS over boards as strings finds the shortest path. For each position of 0, precompute which positions are next to it.',
    pattern: { name: 'BFS over a small state space', signals: ['Fewest moves', 'Few possible states'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 / 4 0 5',
      steps: [
        { note: 'State "123405". Swap 0 with 5.', state: '"123450"' },
        { note: 'Goal reached in 1 move.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS with a depth limit', idea: 'Try all move sequences up to some length.', code: java`
// iterative deepening`, tc: 'Exponential in the depth', sc: 'O(depth)', why: 'Revisits states many times.' },
      { level: 'optimal', name: 'BFS on 720 states', idea: 'Strings as states, a fixed neighbour table.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) sb.append(ni());
        int[][] nb = {{1, 3}, {0, 2, 4}, {1, 5}, {0, 4}, {1, 3, 5}, {2, 4}};
        String start = sb.toString(), goal = "123450";
        HashMap<String, Integer> dist = new HashMap<>();
        ArrayDeque<String> q = new ArrayDeque<>();
        dist.put(start, 0); q.add(start);
        int ans = -1;
        while (!q.isEmpty()) {
            String s = q.poll();
            if (s.equals(goal)) { ans = dist.get(s); break; }
            int z = s.indexOf('0');
            for (int k : nb[z]) {
                char[] c = s.toCharArray();
                c[z] = c[k]; c[k] = '0';
                String t = new String(c);
                if (!dist.containsKey(t)) { dist.put(t, dist.get(s) + 1); q.add(t); }
            }
        }
        System.out.println(ans);
    }
}`), tc: 'O(720)', sc: 'O(720)', why: 'Each board once.', gain: 'Guaranteed shortest.' },
    ],
    edgeCases: ['Already solved: 0.', 'Half the boards are unreachable (parity): −1.', 'Same code works for any small board with a new neighbour table.'],
    related: ['a2z-word-ladder', 'a2z-rotting-oranges', 'a2z-shortest-path-binary-matrix'],
  },
  {
    id: 'lc-the-employee-that-worked-on-the-longest-task',
    gist: 'Tasks are done one after another. Log i says employee id finished a task at time leave; the task started when the previous one ended (time 0 for the first). Print the id of the employee with the longest single task, the smallest id on a tie. Here the first line holds n and the number of logs (up to 500), then lines “id leave” in increasing leave order.',
    example: 'n 10, logs (0,3) (2,5) (0,9) (1,15) → 1.',
    intuition: 'Each task’s length is its leave time minus the previous leave time. Track the best length and its id in one pass, preferring the smaller id when lengths tie.',
    pattern: { name: 'Differences of consecutive times', signals: ['Back-to-back tasks', 'Longest gap with a tie-break'] },
    dryRun: {
      input: '(0,3) (2,5) (0,9) (1,15)',
      steps: [
        { note: 'Lengths 3, 2, 4, 6.', state: '' },
        { note: 'Longest 6 by employee 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Store all lengths, then search', idea: 'Two passes.', code: java`
// compute every length, then find the max and the smallest id with it`, tc: 'O(m)', sc: 'O(m)', why: 'An extra array.' },
      { level: 'optimal', name: 'One pass with a tie-break', idea: 'Keep best length and id.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        ni();                                              // n is not needed
        int m = ni(), prev = 0, bestLen = -1, bestId = -1;
        for (int i = 0; i < m; i++) {
            int id = ni(), leave = ni(), len = leave - prev;
            if (len > bestLen || (len == bestLen && id < bestId)) { bestLen = len; bestId = id; }
            prev = leave;
        }
        System.out.println(bestId);
    }
}`), tc: 'O(m)', sc: 'O(1)', why: 'One pass.', gain: 'No array.' },
    ],
    edgeCases: ['A tie between ids: the smaller wins.', 'The first task starts at 0.', 'One employee can appear many times.'],
    related: ['lc-exclusive-time-of-functions', 'lc-high-access-employees', 'a2z-max-consecutive-ones'],
  },
  {
    id: 'lc-lucky-numbers-in-a-matrix',
    gist: 'In an m × n matrix of distinct numbers, a lucky number is the smallest in its row and the largest in its column. Print the lucky numbers in increasing order (an empty line if none). Here the first line holds m and n (up to 50), then the matrix (values up to 10⁵).',
    example: '[[3,7,8],[9,11,13],[15,16,17]] → 15. [[7,8],[1,2]] → 7.',
    intuition: 'Compute every row minimum and every column maximum, then a cell is lucky when it equals both. With distinct values there is at most one: the largest row minimum can only be lucky if it equals the smallest column maximum.',
    pattern: { name: 'Row and column extremes', signals: ['Saddle point', 'Min of row, max of column'] },
    dryRun: {
      input: '[[3,7,8],[9,11,13],[15,16,17]]',
      steps: [
        { note: 'Row minima 3, 9, 15. Column maxima 15, 16, 17.', state: '' },
        { note: '15 is in both.', state: '15' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check each cell', idea: 'Scan its row and column.', code: java`
for each cell: isMinInRow && isMaxInColumn`, tc: 'O(mn(m + n))', sc: 'O(1)', why: 'Rescans rows and columns.' },
      { level: 'optimal', name: 'Precompute extremes', idea: 'Two arrays.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        int[][] a = new int[m][n];
        int[] rowMin = new int[m], colMax = new int[n];
        Arrays.fill(rowMin, Integer.MAX_VALUE);
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                a[i][j] = ni();
                rowMin[i] = Math.min(rowMin[i], a[i][j]);
                colMax[j] = Math.max(colMax[j], a[i][j]);
            }
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (a[i][j] == rowMin[i] && a[i][j] == colMax[j]) res.add(a[i][j]);
        Collections.sort(res);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < res.size(); i++) out.append(i > 0 ? " " : "").append(res.get(i));
        System.out.println(out);
    }
}`), tc: 'O(mn)', sc: 'O(m + n)', why: 'Two passes.', gain: 'No rescanning.' },
    ],
    edgeCases: ['No lucky number: empty output.', 'A single row: its minimum is lucky.', 'A single column: its maximum is lucky.'],
    related: ['a2z-matrix-median', 'a2z-set-matrix-zeroes', 'lc-minimum-operations-to-write-the-letter-y-on-a-grid'],
  },
  {
    id: 'lc-maximum-value-of-an-ordered-triplet-ii',
    gist: 'For indices i < j < k, the value of the triplet is (nums[i] − nums[j]) × nums[k]. Print the largest value, or 0 if every triplet is negative. Here the first line holds n (3 to 10⁵) and the second the numbers (1 to 10⁶).',
    example: '12 6 1 2 7 → 77. 1 10 3 4 19 → 133. 1 2 3 → 0.',
    intuition: 'Sweep k from left to right. Before it, keep the best nums[i] seen so far and the best difference nums[i] − nums[j] seen so far. Then the best triplet ending at k is bestDiff × nums[k] (nums[k] is positive). Update in the order: answer, then bestDiff, then bestI.',
    pattern: { name: 'Prefix maxima chained across a sweep', signals: ['i < j < k', 'Combine the best left part with the current element'] },
    dryRun: {
      input: '12 6 1 2 7',
      steps: [
        { note: 'bestI 12; diffs 6, then 11 at j = 2.', state: '' },
        { note: 'k = 4: 11 × 7 = 77.', state: '77' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every triple', idea: 'Three loops.', code: java`
for i < j < k: best = Math.max(best, (long)(a[i] - a[j]) * a[k]);`, tc: 'O(n³)', sc: 'O(1)', why: 'Hopeless at 10⁵.' },
      { level: 'better', name: 'Prefix max and suffix max', idea: 'For each j: (prefixMax − a[j]) × suffixMax.', code: java`
// pre[j] = max a[0..j-1], suf[j] = max a[j+1..n-1]`, tc: 'O(n)', sc: 'O(n)', why: 'Linear with two arrays.' },
      { level: 'optimal', name: 'One sweep, three variables', idea: 'bestI, bestDiff, answer.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long bestI = 0, bestDiff = 0, ans = 0;
        for (int t = 0; t < n; t++) {
            long v = ni();
            ans = Math.max(ans, bestDiff * v);              // v as nums[k]
            bestDiff = Math.max(bestDiff, bestI - v);       // v as nums[j]
            bestI = Math.max(bestI, v);                     // v as nums[i]
        }
        System.out.println(ans);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No arrays.' },
    ],
    edgeCases: ['Increasing array: 0.', 'Values up to 10⁶ make products up to 10¹², so use long.', 'The update order keeps i < j < k.'],
    related: ['a2z-stock-buy-sell', 'lc-maximum-difference-score-in-a-grid', 'lc-maximum-product-of-three-numbers'],
  },
  {
    id: 'lc-minimize-deviation-in-array',
    gist: 'You may divide any even number by 2 and multiply any odd number by 2, as often as you like. The deviation is max − min. Print the smallest deviation you can reach. Here the first line holds n (up to 5·10⁴) and the second the numbers (1 to 10⁹).',
    example: '1 2 3 4 → 1. 4 1 5 20 3 → 3. 2 10 8 → 3.',
    intuition: 'First double every odd number once: now every number is at its largest possible value, and the only moves left are halving even numbers. Repeatedly halve the current maximum (that is the only move that can lower the deviation), tracking the minimum, until the maximum is odd.',
    pattern: { name: 'Normalise, then greedily shrink the maximum with a heap', signals: ['Max − min to minimise', 'Moves only shrink one side'] },
    viz: 'heap',
    dryRun: {
      input: '1 2 3 4',
      steps: [
        { note: 'Double odds: 2 2 6 4, deviation 4.', state: '' },
        { note: 'Halve 6 → 3: 2 2 3 4, deviation 2. Halve 4 → 2: 2 2 3 2, deviation 1. Max 3 is odd: stop.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every value for every number', idea: 'Each number has about 30 reachable values; search the combinations.', code: java`
// product of choice counts`, tc: 'Exponential', sc: 'O(n)', why: 'Far too many combinations.' },
      { level: 'better', name: 'Sort all reachable values and slide a window', idea: 'Smallest window that contains a value of every index.', code: java`
// (value, index) pairs; minimum window covering all n indices`, tc: 'O(n log V · log(n log V))', sc: 'O(n log V)', why: 'Works, more memory.' },
      { level: 'optimal', name: 'Max-heap after doubling odds', idea: 'Halve the max while it is even.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        PriorityQueue<Long> pq = new PriorityQueue<>(Collections.reverseOrder());
        long min = Long.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            long v = ni();
            if ((v & 1) == 1) v *= 2;
            pq.add(v);
            min = Math.min(min, v);
        }
        long best = Long.MAX_VALUE;
        while (true) {
            long top = pq.poll();
            best = Math.min(best, top - min);
            if ((top & 1) == 1) break;                    // the max cannot shrink any more
            top /= 2;
            min = Math.min(min, top);
            pq.add(top);
        }
        System.out.println(best);
    }
}`), tc: 'O(n log V · log n)', sc: 'O(n)', why: 'Each number is halved at most about 30 times.', gain: 'No combinations.' },
    ],
    edgeCases: ['All equal: 0.', 'Doubled odd numbers can exceed int, so use long.', 'Stop as soon as the maximum is odd.'],
    related: ['a2z-kth-largest-array', 'lc-last-stone-weight', 'lc-minimum-limit-of-balls-in-a-bag'],
  },
];
