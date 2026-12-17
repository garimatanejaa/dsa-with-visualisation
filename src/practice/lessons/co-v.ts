import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch V. */
export const CO_V: Lesson[] = [
  {
    id: 'lc-minimum-time-visiting-all-points',
    gist: 'Visit points on a grid in the given order. Each second you can move one step horizontally, vertically or diagonally. Print the least total time. Here the first line holds n (up to 10⁵), then one “x y” per line (coordinates up to 10⁶ in size).',
    example: '(1,1) (3,4) (−1,0) → 7.',
    intuition: 'Between two points with gaps dx and dy, diagonal steps cover both at once, so you use min(dx, dy) diagonals and then |dx − dy| straight steps. That totals max(dx, dy). Add this for every consecutive pair.',
    pattern: { name: 'Chebyshev distance', signals: ['King-like moves on a grid', 'Diagonal costs the same as straight'] },
    dryRun: {
      input: '(1,1) (3,4) (−1,0)',
      steps: [
        { note: '(1,1)→(3,4): dx 2, dy 3 → 3.', state: '3' },
        { note: '(3,4)→(−1,0): dx 4, dy 4 → 4.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk step by step', idea: 'Move diagonally toward the target while both gaps remain, then straight.', code: java`
while (x != tx || y != ty) { x += Integer.signum(tx - x); y += Integer.signum(ty - y); t++; }`, tc: 'O(total distance)', sc: 'O(1)', why: 'Slow for far points.' },
      { level: 'optimal', name: 'Sum of max(dx, dy)', idea: 'Closed form per segment.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long t = 0;
        int px = ni(), py = ni();
        for (int i = 1; i < n; i++) {
            int x = ni(), y = ni();
            t += Math.max(Math.abs(x - px), Math.abs(y - py));
            px = x; py = y;
        }
        System.out.println(t);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Constant work per pair.', gain: 'Independent of distances.' },
    ],
    edgeCases: ['One point: 0.', 'Repeated points: 0 for that segment.', 'Totals can pass int range, so use long.'],
    related: ['lc-check-if-point-is-reachable', 'a2z-unique-paths', 'lc-sliding-puzzle'],
  },
  {
    id: 'lc-rectangle-area',
    gist: 'Two axis-aligned rectangles are given by their bottom-left and top-right corners. Print the total area they cover together. Here the input is ax1 ay1 ax2 ay2 bx1 by1 bx2 by2 (each between −10⁴ and 10⁴).',
    example: '−3 0 3 4 0 −1 9 2 → 45. −2 −2 2 2 −2 −2 2 2 → 16.',
    intuition: 'Union area = area A + area B − overlap. The overlap is a rectangle whose width is min(right edges) − max(left edges) and whose height is found the same way; if either is negative there is no overlap.',
    pattern: { name: 'Inclusion and exclusion with interval overlap', signals: ['Union of two shapes', 'Axis-aligned boxes'] },
    dryRun: {
      input: 'the first example',
      steps: [
        { note: 'A = 6 × 4 = 24, B = 9 × 3 = 27.', state: '' },
        { note: 'Overlap width min(3,9) − max(−3,0) = 3, height min(4,2) − max(0,−1) = 2 → 6.', state: '45' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count unit cells', idea: 'Mark every unit square covered by either.', code: java`
for (int x = minX; x < maxX; x++) for (int y = minY; y < maxY; y++) if (inA || inB) area++;`, tc: 'O(width · height)', sc: 'O(1)', why: 'Up to 4·10⁸ cells.' },
      { level: 'optimal', name: 'A + B − overlap', idea: 'Clamp overlap sides at zero.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long ax1 = ni(), ay1 = ni(), ax2 = ni(), ay2 = ni(), bx1 = ni(), by1 = ni(), bx2 = ni(), by2 = ni();
        long a = (ax2 - ax1) * (ay2 - ay1), b = (bx2 - bx1) * (by2 - by1);
        long w = Math.max(0, Math.min(ax2, bx2) - Math.max(ax1, bx1));
        long h = Math.max(0, Math.min(ay2, by2) - Math.max(ay1, by1));
        System.out.println(a + b - w * h);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'A few arithmetic steps.', gain: 'Constant time.' },
    ],
    edgeCases: ['No overlap: plain sum.', 'One inside the other: the bigger area.', 'Touching edges give zero overlap.'],
    related: ['lc-maximize-area-of-square-hole-in-grid', 'a2z-merge-intervals', 'lc-find-the-largest-area-of-square-inside-two-rectangles'],
  },
  {
    id: 'lc-count-days-without-meetings',
    gist: 'An employee works days 1 to days. Meetings cover inclusive day ranges [start, end] and may overlap. Print how many working days have no meeting. Here the first line holds days and m (days up to 10⁹, m up to 10⁵), then one “start end” per line.',
    example: 'days 10, meetings [5,7] [1,3] [9,10] → 2. days 5, [2,4] [1,3] → 1.',
    intuition: 'Sort meetings by start and merge overlapping ones as you go, adding the length of each merged block. Free days are days minus the busy total.',
    pattern: { name: 'Sort and merge intervals', signals: ['Overlapping ranges', 'Count covered or uncovered points'] },
    viz: 'intervals',
    dryRun: {
      input: 'days 10, [5,7] [1,3] [9,10]',
      steps: [
        { note: 'Sorted: [1,3] [5,7] [9,10], none overlap.', state: '' },
        { note: 'Busy 3 + 3 + 2 = 8, free 10 − 8.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Mark each day', idea: 'A boolean per day.', code: java`
boolean[] busy = new boolean[days + 1]; for (int[] m : ms) for (int d = m[0]; d <= m[1]; d++) busy[d] = true;`, tc: 'O(days + total length)', sc: 'O(days)', why: '10⁹ days do not fit.' },
      { level: 'optimal', name: 'Sort and merge', idea: 'Track the furthest end covered so far.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long days = ni();
        int m = ni();
        long[] s = new long[m];
        for (int i = 0; i < m; i++) { long a = ni(), b = ni(); s[i] = a << 31 | b; }   // pack start and end
        Arrays.sort(s);
        long busy = 0, reach = 0;
        for (long v : s) {
            long a = v >>> 31, b = v & ((1L << 31) - 1);
            if (b <= reach) continue;
            busy += b - Math.max(a - 1, reach);
            reach = b;
        }
        System.out.println(days - busy);
    }
}`), tc: 'O(m log m)', sc: 'O(m)', why: 'Sorting dominates.', gain: 'Independent of the number of days.' },
    ],
    edgeCases: ['Nested meetings add nothing new.', 'Back-to-back meetings like [1,3] [4,5] cover 5 days.', 'No free days: 0.'],
    related: ['a2z-merge-intervals', 'a2z-insert-interval', 'lc-meeting-scheduler'],
  },
  {
    id: 'lc-matchsticks-to-square',
    gist: 'Use every matchstick exactly once, without breaking any, to form a square. Print true if possible, else false. Here the first line holds n (1 to 15) and the second the stick lengths (up to 10⁸).',
    example: '1 1 2 2 2 → true. 3 3 3 3 4 → false.',
    intuition: 'Each side must be total / 4, so the total must divide by 4 and no stick may be longer than a side. Then fill sides one at a time. With bitmasks, dp[mask] tells how far the current side is filled after using the sticks in mask; a stick can be added if it fits in what is left of the side.',
    pattern: { name: 'Bitmask DP for partitioning into equal groups', signals: ['n ≤ 15 or 16', 'Split into k equal sums'] },
    dryRun: {
      input: '1 1 2 2 2, side 2',
      steps: [
        { note: 'Sides: 2, 2, 2, then 1 + 1.', state: '' },
        { note: 'Full mask reached with remainder 0.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Assign each stick to one of four sides', idea: 'Try all 4ⁿ assignments.', code: java`
// 4^15 ≈ 10^9 assignments`, tc: 'O(4ⁿ)', sc: 'O(n)', why: 'Too slow without pruning.' },
      { level: 'better', name: 'DFS with pruning', idea: 'Sort descending, skip a side that has the same fill as one already tried.', code: java`
// place stick i on side j if sides[j] + a[i] <= side; skip equal sides`, tc: 'O(4ⁿ) worst', sc: 'O(n)', why: 'Fast in practice but no guarantee.', gain: 'Pruning cuts symmetric branches.' },
      { level: 'optimal', name: 'Bitmask DP', idea: 'dp[mask] = fill of the current side, −1 if unreachable.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        if (total % 4 != 0) { System.out.println(false); return; }
        long side = total / 4;
        for (long x : a) if (x > side) { System.out.println(false); return; }
        long[] dp = new long[1 << n];
        Arrays.fill(dp, -1);
        dp[0] = 0;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (dp[mask] < 0) continue;
            for (int i = 0; i < n; i++) {
                if ((mask >> i & 1) != 0 || dp[mask] + a[i] > side) continue;
                dp[mask | 1 << i] = (dp[mask] + a[i]) % side;      // a full side resets to 0
            }
        }
        System.out.println(dp[(1 << n) - 1] == 0);
    }
}`), tc: 'O(2ⁿ · n)', sc: 'O(2ⁿ)', why: 'Each mask handled once.', gain: 'A firm bound of about 5·10⁵ steps.' },
    ],
    edgeCases: ['Fewer than 4 sticks with total divisible by 4 can still fail.', 'A stick longer than a side: false at once.', 'Sum up to 1.5·10⁹, so use long.'],
    related: ['a2z-subset-sum', 'a2z-count-subsets-sum-k', 'a2z-min-subset-diff'],
  },
  {
    id: 'lc-sum-of-distances-in-tree',
    gist: 'A tree has n nodes 0..n−1. For every node print the sum of its distances to all other nodes, space-separated. Here the first line holds n (up to 3·10⁴), then n − 1 lines “a b”.',
    example: 'n 6, edges 0-1 0-2 2-3 2-4 2-5 → 8 12 6 10 10 10.',
    intuition: 'Root the tree at 0. One pass computes subtree sizes and the answer for the root. Moving the root from a parent p to its child c brings the size[c] nodes in c’s subtree one step closer and the other n − size[c] one step further, so ans[c] = ans[p] − size[c] + (n − size[c]).',
    pattern: { name: 'Rerooting DP', signals: ['An answer for every node as root', 'Tree sums over all nodes'] },
    viz: 'traversal',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Root 0: sizes 1→1, 2→4. ans[0] = 1 + 1 + 3·2 = 8.', state: '' },
        { note: 'ans[2] = 8 − 4 + 2 = 6, ans[1] = 8 − 1 + 5 = 12.', state: '8 12 6 …' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS from every node', idea: 'n BFS runs.', code: java`
for (int s = 0; s < n; s++) ans[s] = sumOfBfsDistances(s);`, tc: 'O(n²)', sc: 'O(n)', why: '9·10⁸ steps.' },
      { level: 'optimal', name: 'Two passes with rerooting', idea: 'Post-order for sizes, pre-order to push answers down.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] head = new int[n], nxt = new int[2 * n], to = new int[2 * n];
        Arrays.fill(head, -1);
        for (int i = 0, e = 0; i < n - 1; i++) {
            int a = ni(), b = ni();
            to[e] = b; nxt[e] = head[a]; head[a] = e++;
            to[e] = a; nxt[e] = head[b]; head[b] = e++;
        }
        int[] order = new int[n], par = new int[n];
        long[] size = new long[n], ans = new long[n], depth = new long[n];
        Arrays.fill(par, -1);
        boolean[] seen = new boolean[n];
        int cnt = 0;
        order[cnt++] = 0; seen[0] = true;
        for (int h = 0; h < cnt; h++) {                       // BFS order: parents before children
            int u = order[h];
            for (int e = head[u]; e >= 0; e = nxt[e]) {
                int v = to[e];
                if (!seen[v]) { seen[v] = true; par[v] = u; depth[v] = depth[u] + 1; order[cnt++] = v; }
            }
        }
        for (int i = n - 1; i >= 0; i--) {                    // sizes bottom-up
            int u = order[i];
            size[u] += 1;
            if (par[u] >= 0) size[par[u]] += size[u];
            ans[0] += depth[u];
        }
        for (int i = 1; i < n; i++) {                         // reroot top-down
            int u = order[i];
            ans[u] = ans[par[u]] - size[u] + (n - size[u]);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(i > 0 ? " " : "").append(ans[i]);
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each edge used a constant number of times.', gain: 'From quadratic to linear, with no recursion.' },
    ],
    edgeCases: ['n = 1: 0.', 'A path: answers grow towards both ends.', 'A star: centre n − 1, leaves 2n − 3.'],
    related: ['a2z-diameter', 'lc-collect-coins-in-a-tree', 'lc-most-profitable-path-in-a-tree'],
  },
  {
    id: 'lc-largest-1-bordered-square',
    gist: 'In a 0/1 grid, find the largest square whose border cells are all 1 (the inside can be anything). Print its area, or 0 if there is none. Here the first line holds r and c (up to 100), then the rows.',
    example: '111 / 101 / 111 → 9. 1100 → 1.',
    intuition: 'Precompute, for every cell, how many 1s run to its left (left[i][j]) and upward (up[i][j]), including itself. A square of side k with bottom-right corner (i, j) has a full border when the bottom and right edges have runs ≥ k from that corner, the top edge has a left run ≥ k from (i−k+1, j), and the left edge has an up run ≥ k from (i, j−k+1).',
    pattern: { name: 'Prefix run lengths in a grid', signals: ['Check a square’s edges quickly', 'Only borders matter'] },
    dryRun: {
      input: '3 × 3 ring of 1s',
      steps: [
        { note: 'Corner (2,2): left 3, up 3. Top row from (0,2): left 3. Left column from (2,0): up 3.', state: '' },
        { note: 'Side 3 works.', state: '9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every square’s border cell by cell', idea: 'Each square costs 4k checks.', code: java`
// for each corner and each side k, walk the four edges`, tc: 'O(r · c · min(r,c)²)', sc: 'O(1)', why: 'Around 10⁸ steps at 100 × 100.' },
      { level: 'optimal', name: 'Left and up runs', idea: 'Each square checked in O(1).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        int[][] left = new int[r + 1][c + 1], up = new int[r + 1][c + 1];
        for (int i = 1; i <= r; i++) {
            String row = br.readLine().trim();
            for (int j = 1; j <= c; j++) if (row.charAt(j - 1) == '1') {
                left[i][j] = left[i][j - 1] + 1;
                up[i][j] = up[i - 1][j] + 1;
            }
        }
        int best = 0;
        for (int i = 1; i <= r; i++)
            for (int j = 1; j <= c; j++)
                for (int k = Math.min(left[i][j], up[i][j]); k > best; k--)
                    if (left[i - k + 1][j] >= k && up[i][j - k + 1] >= k) { best = k; break; }
        System.out.println(best * best);
    }
}`), tc: 'O(r · c · min(r,c))', sc: 'O(r · c)', why: 'Constant check per candidate side.', gain: 'One factor of k removed.' },
    ],
    edgeCases: ['All zeros: 0.', 'A single 1: area 1.', 'A filled square counts too.'],
    related: ['a2z-largest-rectangle-histogram', 'lc-maximize-area-of-square-hole-in-grid', 'a2z-largest-island'],
  },
  {
    id: 'lc-minimum-cost-to-make-array-equal',
    gist: 'Changing nums[i] by 1 (up or down) costs cost[i]. Make all numbers equal at the least total cost and print it. Here the first line holds n (up to 10⁵), then nums (up to 10⁶), then cost (up to 10⁶).',
    example: 'nums 1 3 5 2, cost 2 3 1 14 → 8. nums 2 2 2 2 2, cost 4 2 8 1 3 → 0.',
    intuition: 'Think of each number as cost[i] copies of itself. Moving everyone to a point x costs the sum of weighted distances, which is smallest at the weighted median: the value where the running total of costs (in sorted order) first reaches half of the total.',
    pattern: { name: 'Weighted median', signals: ['Minimise a sum of weighted absolute differences', 'One target for everyone'] },
    dryRun: {
      input: 'the first example',
      steps: [
        { note: 'Sorted (value, cost): (1,2) (2,14) (3,3) (5,1). Total 20, half 10.', state: '' },
        { note: 'Running: 2, 16 ≥ 10 → target 2. Cost 2·1 + 0 + 3·1 + 1·3.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every value as the target', idea: 'Cost for each distinct number.', code: java`
for (int t : nums) { long c = 0; for (int i = 0; i < n; i++) c += (long) Math.abs(nums[i] - t) * cost[i]; best = Math.min(best, c); }`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'better', name: 'Ternary or binary search on the target', idea: 'The cost is convex in x.', code: java`
// compare cost(mid) and cost(mid + 1)`, tc: 'O(n log V)', sc: 'O(1)', why: 'Fast but needs the convexity argument.', gain: 'Near linear.' },
      { level: 'optimal', name: 'Weighted median', idea: 'Sort pairs, walk until half the weight.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] v = new long[n], c = new long[n];
        for (int i = 0; i < n; i++) v[i] = ni();
        for (int i = 0; i < n; i++) c[i] = ni();
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> Long.compare(v[a], v[b]));
        long total = 0;
        for (long x : c) total += x;
        long run = 0, target = 0;
        for (int i : idx) { run += c[i]; if (2 * run >= total) { target = v[i]; break; } }
        long ans = 0;
        for (int i = 0; i < n; i++) ans += Math.abs(v[i] - target) * c[i];
        System.out.println(ans);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sort plus two scans.', gain: 'Direct answer.' },
    ],
    edgeCases: ['All equal: 0.', 'One huge cost pulls the target onto that number.', 'Answers reach 10¹⁷, so use long.'],
    related: ['lc-minimum-cost-to-move-chips-to-the-same-position', 'a2z-median-two-sorted', 'lc-removing-minimum-number-of-magic-beans'],
  },
  {
    id: 'lc-maximum-product-of-two-elements-in-an-array',
    gist: 'Choose two different positions i and j and print the largest value of (nums[i] − 1) × (nums[j] − 1). Here the first line holds n (2 to 500) and the second the numbers (1 to 1000).',
    example: '3 4 5 2 → 12. 1 5 4 5 → 16.',
    intuition: 'All terms are at least 0, so the product is largest with the two largest numbers. Track the biggest and second biggest in one pass.',
    pattern: { name: 'Top two in one pass', signals: ['Best pair under a monotone formula', 'Values are non-negative'] },
    dryRun: {
      input: '3 4 5 2',
      steps: [
        { note: 'Largest 5, second 4.', state: '' },
        { note: '(5 − 1) × (4 − 1).', state: '12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair', idea: 'Two loops.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) best = Math.max(best, (a[i] - 1) * (a[j] - 1));`, tc: 'O(n²)', sc: 'O(1)', why: 'Fine here, but wasteful.' },
      { level: 'better', name: 'Sort', idea: 'Use the last two.', code: java`
Arrays.sort(a); return (a[n - 1] - 1) * (a[n - 2] - 1);`, tc: 'O(n log n)', sc: 'O(1)', why: 'Sorting more than needed.', gain: 'Simpler.' },
      { level: 'optimal', name: 'Track the top two', idea: 'One pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int m1 = 0, m2 = 0;
        for (int i = 0; i < n; i++) {
            int x = ni();
            if (x > m1) { m2 = m1; m1 = x; } else if (x > m2) m2 = x;
        }
        System.out.println((m1 - 1) * (m2 - 1));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each number compared twice at most.', gain: 'Linear.' },
    ],
    edgeCases: ['The top value repeated: use it twice.', 'Two ones: 0.', 'Update the second largest when equal to the largest.'],
    related: ['a2z-second-largest', 'a2z-largest-element', 'lc-maximum-value-of-an-ordered-triplet-i'],
  },
];
