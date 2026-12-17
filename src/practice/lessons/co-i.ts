import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch I. */
export const CO_I: Lesson[] = [
  {
    id: 'lc-contains-duplicate',
    viz: 'hash-count',
    gist: 'Does any value appear at least twice? Here the first line holds n (up to 10⁵) and the second the numbers (−10⁹ to 10⁹). Print true or false.',
    example: '1 2 3 1 → true. 1 2 3 4 → false.',
    intuition: 'Remember what you have seen. A hash set answers “seen before?” in O(1), so one pass finds the first repeat.',
    pattern: { name: 'Hash set membership', signals: ['Any repeat?', 'Order does not matter'] },
    dryRun: {
      input: '1 2 3 1',
      steps: [{ note: 'Set {1, 2, 3}; the next 1 is already there.', state: 'true' }],
    },
    approaches: [
      { level: 'brute', name: 'Compare every pair', idea: 'Two loops.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (a[i] == a[j]) return true;`, tc: 'O(n²)', sc: 'O(1)', why: 'Too slow for 10⁵.' },
      { level: 'better', name: 'Sort and check neighbours', idea: 'Repeats sit next to each other after sorting.', code: java`
Arrays.sort(a); for (int i = 1; i < n; i++) if (a[i] == a[i - 1]) return true;`, tc: 'O(n log n)', sc: 'O(1)', why: 'No extra memory, but slower.' },
      { level: 'optimal', name: 'Hash set', idea: 'Stop at the first repeat.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        HashSet<Integer> seen = new HashSet<>(n * 2);
        boolean dup = false;
        for (int i = 0; i < n; i++) if (!seen.add(ni())) { dup = true; break; }
        System.out.println(dup);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass.', gain: 'Linear time.' },
    ],
    edgeCases: ['n = 1: false.', 'Negative numbers.', 'Stopping early is fine since the input is not needed after the answer.'],
    related: ['lc-contains-duplicate-ii', 'lc-contains-duplicate-iii', 'a2z-two-sum'],
  },
  {
    id: 'lc-contains-duplicate-ii',
    gist: 'Are there two equal values whose indices differ by at most k? Here the first line holds n and k (n up to 10⁵, k up to 10⁵) and the second the numbers. Print true or false.',
    example: '1 2 3 1, k 3 → true. 1 2 3 1 2 3, k 2 → false.',
    intuition: 'For each value only its most recent index matters, since a later match is closest to it. Keep a map from value to last index and check the gap as you go.',
    pattern: { name: 'Last-seen index map', signals: ['Repeat within a distance', 'Nearest previous occurrence'] },
    dryRun: {
      input: '1 2 3 1 2 3, k 2',
      steps: [
        { note: 'The second 1 is at 3, last at 0: gap 3.', state: '' },
        { note: 'All gaps are 3.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check the previous k values', idea: 'For each i, scan back k positions.', code: java`
for (int i = 0; i < n; i++) for (int j = Math.max(0, i - k); j < i; j++) if (a[i] == a[j]) return true;`, tc: 'O(n · k)', sc: 'O(1)', why: 'k can be n.' },
      { level: 'optimal', name: 'Map of last index', idea: 'One pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        HashMap<Integer, Integer> last = new HashMap<>();
        boolean found = false;
        for (int i = 0; i < n && !found; i++) {
            int x = ni();
            Integer p = last.put(x, i);
            if (p != null && i - p <= k) found = true;
        }
        System.out.println(found);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each value is looked up once.', gain: 'A sliding set of size k also works with O(k) memory.' },
    ],
    edgeCases: ['k = 0: never true.', 'Equal values far apart then close later.', 'Large k behaves like plain Contains Duplicate.'],
    related: ['lc-contains-duplicate', 'lc-contains-duplicate-iii', 'a2z-longest-substring-no-repeat'],
  },
  {
    id: 'lc-integer-to-roman',
    gist: 'Write a number from 1 to 3999 as a Roman numeral, using the subtractive forms IV, IX, XL, XC, CD and CM. Here the input is the number.',
    example: '3749 → MMMDCCXLIX. 58 → LVIII. 1994 → MCMXCIV.',
    intuition: 'Put all 13 symbols (including the six two-letter ones) in a table from largest to smallest. Then greedily take the largest symbol that still fits, like making change with coins.',
    pattern: { name: 'Greedy with a value table', signals: ['Number to symbols', 'Fixed denominations'] },
    dryRun: {
      input: '1994',
      steps: [
        { note: 'M (1000), left 994; CM (900), left 94.', state: 'MCM' },
        { note: 'XC (90), left 4; IV.', state: 'MCMXCIV' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Greedy table', idea: 'Subtract the largest symbol repeatedly.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int num = Integer.parseInt(br.readLine().trim());
        int[] val = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
        String[] sym = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < val.length; i++)
            while (num >= val[i]) { num -= val[i]; sb.append(sym[i]); }
        System.out.println(sb);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'At most 15 symbols are appended.', gain: 'A per-digit lookup table works too.' },
    ],
    edgeCases: ['4, 9, 40, 90, 400, 900 use the subtractive forms.', '3999 = MMMCMXCIX.', '1 = I.'],
    related: ['a2z-roman-to-integer', 'lc-zigzag-conversion', 'lc-string-compression'],
  },
  {
    id: 'lc-minimum-edge-reversals-so-every-node-is-reachable',
    gist: 'n nodes are joined by n − 1 directed edges that form a tree if you ignore direction. For every node i, find the fewest edges to reverse so that every node can be reached from i. Here the first line holds n (up to 10⁵), then n − 1 lines “u v” meaning u → v. Print n numbers.',
    example: 'n 4, edges 2→0, 2→1, 1→3 → 1 1 0 2.',
    intuition: 'From a root, an edge must point away from the root; an edge pointing towards it needs one reversal. Count that for root 0 with one DFS. Moving the root from u to its child v changes only the edge between them: if it was u → v it now points the wrong way (+1), if it was v → u it now points the right way (−1). So every answer comes from its parent’s in O(1).',
    pattern: { name: 'Rerooting DP', signals: ['An answer for every node as root', 'Only one edge changes between neighbours'] },
    viz: 'graph',
    dryRun: {
      input: '2→0, 2→1, 1→3',
      steps: [
        { note: 'Root 0: 2→0 points in (1), 2→1 and 1→3 point out.', state: 'ans[0] = 1' },
        { note: 'Child 2 via 2→0 (towards 0): ans[2] = 1 − 1 = 0.', state: '' },
        { note: 'Child 1 via 2→1: ans[1] = 0 + 1 = 1. Child 3 via 1→3: 2.', state: '1 1 0 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS from every node', idea: 'Count edges pointing in for each root.', code: java`
for (int r = 0; r < n; r++) ans[r] = countInwardEdges(r);`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ for n = 10⁵.' },
      { level: 'optimal', name: 'Two passes with rerooting', idea: 'One count, then adjust along each edge.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] head = new int[n], nxt = new int[2 * (n - 1)], to = new int[2 * (n - 1)], cost = new int[2 * (n - 1)];
        Arrays.fill(head, -1);
        for (int i = 0, e = 0; i < n - 1; i++) {
            int u = ni(), v = ni();
            to[e] = v; cost[e] = 0; nxt[e] = head[u]; head[u] = e++;   // walking u -> v follows the edge
            to[e] = u; cost[e] = 1; nxt[e] = head[v]; head[v] = e++;   // walking v -> u needs a reversal
        }
        int[] order = new int[n], parent = new int[n], parentCost = new int[n];
        boolean[] seen = new boolean[n];
        int sz = 0, base = 0;
        order[sz++] = 0; seen[0] = true; parent[0] = -1;
        for (int i = 0; i < sz; i++) {                                   // BFS order from root 0
            int u = order[i];
            for (int e = head[u]; e != -1; e = nxt[e]) {
                int v = to[e];
                if (seen[v]) continue;
                seen[v] = true; parent[v] = u; parentCost[v] = cost[e]; base += cost[e];
                order[sz++] = v;
            }
        }
        int[] ans = new int[n];
        ans[0] = base;
        for (int i = 1; i < n; i++) {
            int v = order[i];
            ans[v] = ans[parent[v]] + (parentCost[v] == 0 ? 1 : -1);
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two linear passes.', gain: 'From quadratic to linear.' },
    ],
    edgeCases: ['n = 2: answers 0 and 1.', 'All edges pointing out of node 0: ans[0] = 0.', 'Use iteration, not recursion, for a long chain.'],
    related: ['a2z-burn-tree', 'lc-collect-coins-in-a-tree', 'a2z-topo-sort'],
  },
  {
    id: 'lc-divide-intervals-into-minimum-number-of-groups',
    gist: 'Put closed intervals [l, r] into groups so that no two intervals in a group intersect (sharing an end point counts as intersecting). Find the fewest groups. Here the first line holds n (up to 10⁵), then n lines “l r” (1 to 10⁶).',
    example: '[5,10] [6,8] [1,5] [2,3] [1,10] → 3.',
    intuition: 'The answer is the largest number of intervals covering one point: you need at least that many groups, and sweeping by start time with a min-heap of group end times achieves it. Counting the maximum overlap is enough, with a difference array: +1 at l, −1 at r + 1 (closed ends).',
    pattern: { name: 'Maximum overlap by sweep', signals: ['Fewest rooms or groups', 'Intervals that cannot share'] },
    viz: 'intervals',
    dryRun: {
      input: '[5,10] [6,8] [1,5] [2,3] [1,10]',
      steps: [
        { note: 'At point 5: [5,10], [1,5], [1,10].', state: '3' },
        { note: 'At point 6: [5,10], [6,8], [1,10]. Never more than 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count at every point', idea: 'For each point, count intervals that cover it.', code: java`
for (int x = 1; x <= MAX; x++) { int c = 0; for (int[] iv : a) if (iv[0] <= x && x <= iv[1]) c++; best = Math.max(best, c); }`, tc: 'O(MAX · n)', sc: 'O(1)', why: 'Far too slow.' },
      { level: 'better', name: 'Sort and min-heap of end times', idea: 'Reuse a group whose last end is before the new start.', code: java`
Arrays.sort(a, (x, y) -> x[0] - y[0]); PriorityQueue<Integer> pq; for (int[] iv : a) { if (!pq.isEmpty() && pq.peek() < iv[0]) pq.poll(); pq.add(iv[1]); } return pq.size();`, tc: 'O(n log n)', sc: 'O(n)', why: 'Also builds the groups.' },
      { level: 'optimal', name: 'Difference array', idea: 'Prefix sums give coverage at each point.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] diff = new int[1_000_002];
        for (int i = 0; i < n; i++) { int l = ni(), r = ni(); diff[l]++; diff[r + 1]--; }
        int cur = 0, best = 0;
        for (int x = 0; x < diff.length; x++) { cur += diff[x]; best = Math.max(best, cur); }
        System.out.println(best);
    }
}`), tc: 'O(n + MAX)', sc: 'O(MAX)', why: 'Two linear passes.', gain: 'No sort and no heap.' },
    ],
    edgeCases: ['[1,5] and [5,8] touch at 5, so they need two groups.', 'All intervals disjoint: 1.', 'Nested intervals.'],
    related: ['lc-meeting-rooms-ii', 'a2z-min-platforms', 'a2z-merge-intervals'],
  },
  {
    id: 'lc-block-placement-queries',
    gist: 'On an infinite number line starting at 0, handle two queries. “1 x” puts an obstacle at x (no obstacle is there yet). “2 x sz” asks whether a block of length sz fits somewhere inside [0, x] without overlapping an obstacle (touching one is fine). Here the first line holds q (up to 1.5·10⁵), then the queries, with x up to 5·10⁴. Print true or false for each type-2 query.',
    example: 'queries 1 2, 2 3 3, 2 3 1, 2 2 2 → false, true, true.',
    intuition: 'Free space is the gaps between consecutive obstacles (with a virtual obstacle at 0). For a query at x, let p be the last obstacle at or before x. The space inside [0, x] is every gap that ends at or before p, plus the tail x − p. Store each gap at its right obstacle in a segment tree for prefix maxima. Adding an obstacle splits one gap into two: update the new point and the next obstacle.',
    pattern: { name: 'Ordered set plus segment tree of gaps', signals: ['Inserting points into a line', 'Largest free gap in a prefix'] },
    dryRun: {
      input: 'obstacle at 2, then queries',
      steps: [
        { note: 'Gaps: 2 at position 2 (0 to 2).', state: '' },
        { note: 'x 3, sz 3: max(2, 3 − 2) = 2 < 3.', state: 'false' },
        { note: 'x 3, sz 1: 2 ≥ 1. x 2, sz 2: max(2, 0) = 2.', state: 'true, true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan obstacles per query', idea: 'Walk the sorted obstacles up to x and track the largest gap.', code: java`
int prev = 0, best = 0; for (int o : obstacles) { if (o > x) break; best = Math.max(best, o - prev); prev = o; } best = Math.max(best, x - prev);`, tc: 'O(q · obstacles)', sc: 'O(q)', why: 'Each query can scan everything.' },
      { level: 'optimal', name: 'TreeSet + max segment tree', idea: 'Point updates and prefix maximum in O(log).', code: prog(HEAD, READ, java`
    static final int N = 50_001;
    static int[] seg = new int[4 * N];

    static void update(int node, int l, int r, int pos, int val) {
        if (l == r) { seg[node] = val; return; }
        int m = (l + r) / 2;
        if (pos <= m) update(2 * node, l, m, pos, val); else update(2 * node + 1, m + 1, r, pos, val);
        seg[node] = Math.max(seg[2 * node], seg[2 * node + 1]);
    }

    static int query(int node, int l, int r, int to) {            // max over [0, to]
        if (r <= to) return seg[node];
        int m = (l + r) / 2;
        int res = query(2 * node, l, m, to);
        if (to > m) res = Math.max(res, query(2 * node + 1, m + 1, r, to));
        return res;
    }

    public static void main(String[] args) throws IOException {
        int q = ni();
        TreeSet<Integer> obs = new TreeSet<>();
        obs.add(0);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            if (ni() == 1) {
                int x = ni();
                int prev = obs.lower(x);
                Integer next = obs.higher(x);
                obs.add(x);
                update(1, 0, N - 1, x, x - prev);                  // gap ending at x
                if (next != null) update(1, 0, N - 1, next, next - x);   // the old gap is split
            } else {
                int x = ni(), sz = ni();
                int p = obs.floor(x);
                int best = Math.max(query(1, 0, N - 1, p), x - p);
                out.append(best >= sz).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(q log N)', sc: 'O(N)', why: 'Each query is a few tree operations.', gain: 'No scanning of obstacles.' },
    ],
    edgeCases: ['No obstacles yet: the whole [0, x] is free.', 'A block can touch obstacles at both ends.', 'Obstacles after x do not limit the tail x − p.'],
    related: ['lc-snapshot-array', 'lc-power-grid-maintenance', 'a2z-merge-intervals'],
  },
  {
    id: 'lc-minimum-limit-of-balls-in-a-bag',
    gist: 'Bags hold nums[i] balls. In one operation you split a bag into two non-empty bags. With at most maxOperations splits, make the largest bag as small as possible and print that size. Here the first line holds n and maxOperations (each up to 10⁵, nums up to 10⁹), the second the bags.',
    example: '9, ops 2 → 3. 2 4 8 2, ops 4 → 2.',
    intuition: 'Asking “what is the best limit?” is hard, but “can every bag be cut to at most p?” is easy: a bag of x needs ⌈x / p⌉ − 1 = (x − 1) / p cuts. More allowed size never needs more cuts, so binary search for the smallest p whose total cuts fit.',
    pattern: { name: 'Binary search on the answer', signals: ['Minimise a maximum', 'A monotone yes/no check'] },
    viz: 'binary',
    dryRun: {
      input: '9, ops 2',
      steps: [
        { note: 'p = 3: (9 − 1) / 3 = 2 cuts. Fits.', state: '' },
        { note: 'p = 2: 4 cuts. Too many.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every limit', idea: 'p = 1, 2, … until it fits.', code: java`
for (int p = 1; ; p++) if (cuts(p) <= ops) return p;`, tc: 'O(max · n)', sc: 'O(1)', why: 'max is up to 10⁹.' },
      { level: 'better', name: 'Max-heap splitting', idea: 'Greedily split the biggest bag in half.', code: java`
// halving the largest is not always optimal: 9 with 2 cuts is best as 3+3+3`, tc: 'O(ops log n)', sc: 'O(n)', why: 'Wrong in general.' },
      { level: 'optimal', name: 'Binary search on p', idea: 'Check cuts in O(n).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long ops = ni();
        int[] a = new int[n];
        int hi = 1;
        for (int i = 0; i < n; i++) { a[i] = ni(); hi = Math.max(hi, a[i]); }
        int lo = 1;
        while (lo < hi) {
            int p = lo + (hi - lo) / 2;
            long cuts = 0;
            for (int x : a) cuts += (x - 1) / p;
            if (cuts <= ops) hi = p; else lo = p + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log max)', sc: 'O(n)', why: 'About 30 checks.', gain: 'Correct where halving fails.' },
    ],
    edgeCases: ['Enough operations to reach 1 everywhere: 1.', 'Zero useful operations: the largest bag.', 'Cut counts can exceed int, so sum in a long.'],
    related: ['a2z-koko-bananas', 'a2z-ship-capacity', 'a2z-split-array-largest-sum'],
  },
  {
    id: 'lc-make-lexicographically-smallest-array-by-swapping-elements',
    gist: 'You may swap a[i] and a[j] whenever |a[i] − a[j]| ≤ limit, as often as you like. Print the lexicographically smallest array you can reach. Here the first line holds n and limit (n up to 10⁵, values and limit up to 10⁹), the second the array.',
    example: '1 5 3 9 8, limit 2 → 1 3 5 8 9.',
    intuition: 'In sorted order, values whose neighbours differ by at most limit form chains, and any two values in a chain can be swapped through the ones between them. So sort the values, cut where a gap exceeds limit, and inside each group put its values, smallest first, into its positions, smallest index first.',
    pattern: { name: 'Group by sorted gaps, then sort inside', signals: ['Swaps allowed by a value rule', 'Connectivity through chains'] },
    dryRun: {
      input: '1 5 3 9 8, limit 2',
      steps: [
        { note: 'Sorted 1 3 5 8 9: gaps 2 2 3 1, so groups {1 3 5} and {8 9}.', state: '' },
        { note: 'Group 1 sits at indices 0 2 1 → sorted 0 1 2 gets 1 3 5.', state: '1 3 5 _ _' },
        { note: 'Indices 3 4 get 8 9.', state: '1 3 5 8 9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Union-find over all pairs', idea: 'Join every pair within limit, then sort each component.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (Math.abs(a[i] - a[j]) <= limit) union(i, j);`, tc: 'O(n²)', sc: 'O(n)', why: 'Too many pairs.' },
      { level: 'optimal', name: 'Sort indices by value and cut at big gaps', idea: 'Each group sorts its own indices.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), limit = ni();
        int[] a = new int[n];
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) { a[i] = ni(); idx[i] = i; }
        Arrays.sort(idx, (x, y) -> Integer.compare(a[x], a[y]));
        int[] res = new int[n];
        for (int s = 0; s < n; ) {
            int e = s + 1;
            while (e < n && a[idx[e]] - a[idx[e - 1]] <= limit) e++;   // group is idx[s..e-1]
            int[] pos = new int[e - s];
            for (int k = s; k < e; k++) pos[k - s] = idx[k];
            Arrays.sort(pos);
            for (int k = s; k < e; k++) res[pos[k - s]] = a[idx[k]];  // smallest value to smallest index
            s = e;
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(res[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting dominates.', gain: 'No pairwise checks.' },
    ],
    edgeCases: ['limit 0 still lets equal values swap, which changes nothing.', 'One big group: the sorted array.', 'Use subtraction safely: values are positive and at most 10⁹.'],
    related: ['lc-smallest-string-with-swaps', 'a2z-disjoint-set', 'a2z-merge-intervals'],
  },
];
