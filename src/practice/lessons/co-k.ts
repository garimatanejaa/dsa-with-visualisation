import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch K. */
export const CO_K: Lesson[] = [
  {
    id: 'lc-maximum-segment-sum-after-removals',
    gist: 'An array of positive numbers loses one position at each query, in the given order. After each removal, the array splits into segments of remaining positions; print the largest segment sum. Here the first line holds n (up to 10⁵), the second nums (up to 10⁹), the third the removal order (a permutation of 0..n−1).',
    example: 'nums 1 2 5 6 1, remove 0 3 2 4 1 → 14 7 2 2 0.',
    intuition: 'Splitting is hard; joining is easy. Run time backwards: start with everything removed and add positions back in reverse order. Each addition joins the new position with its neighbours’ segments using union-find, which keeps each segment’s sum. The best sum only grows when going backwards, so a running maximum works. The answer after query i is the best before adding back position i.',
    pattern: { name: 'Reverse the deletions, union-find on add', signals: ['Deletions that split structure', 'Offline queries'] },
    dryRun: {
      input: '1 2 5 6 1, remove 0 3 2 4 1',
      steps: [
        { note: 'Start with all removed (best 0). Add back position 1 (2): best 2.', state: 'ans[4] = 0' },
        { note: 'Add 4 (1): best 2. Add 2 (5), which joins position 1: 7.', state: 'ans[3] = 2, ans[2] = 2' },
        { note: 'Add 3 (6), joining {1, 2} and {4}: 2 + 5 + 6 + 1 = 14.', state: '14 7 2 2 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recompute after each removal', idea: 'Scan the array for segments every time.', code: java`
for each query: removed[p] = true; scan the array for maximal runs and their sums;`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Backwards with DSU sums', idea: 'Answers come out in reverse.', code: prog(HEAD, READ, java`
    static int[] parent;
    static long[] sum;
    static int find(int x) { while (parent[x] != x) x = parent[x] = parent[parent[x]]; return x; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int[] rem = new int[n];
        for (int i = 0; i < n; i++) rem[i] = ni();
        parent = new int[n]; sum = new long[n];
        boolean[] on = new boolean[n];
        long[] ans = new long[n];
        long best = 0;
        for (int i = n - 1; i >= 0; i--) {
            ans[i] = best;                                   // state after query i
            int p = rem[i];
            on[p] = true; parent[p] = p; sum[p] = a[p];
            for (int nb = p - 1; nb <= p + 1; nb += 2)
                if (nb >= 0 && nb < n && on[nb]) {
                    int r1 = find(p), r2 = find(nb);
                    parent[r2] = r1; sum[r1] += sum[r2];
                }
            best = Math.max(best, sum[find(p)]);
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(n α(n))', sc: 'O(n)', why: 'Each addition does at most two unions.', gain: 'Linear.' },
    ],
    edgeCases: ['The last answer is always 0.', 'Sums reach 10¹⁴, so use long.', 'Taking the max only on growth is safe because sums only increase backwards.'],
    related: ['a2z-disjoint-set', 'lc-power-grid-maintenance', 'a2z-islands-ii'],
  },
  {
    id: 'lc-count-the-number-of-fair-pairs',
    gist: 'Count pairs i < j with lower ≤ nums[i] + nums[j] ≤ upper. Here the first line holds n, lower and upper (n up to 10⁵, values ±10⁹) and the second the numbers.',
    example: '0 1 7 4 4 5, lower 3, upper 6 → 6.',
    intuition: 'The pair count does not depend on order, so sort. Then “pairs with sum ≤ X” is a two-pointer count: with l at the start and r at the end, if a[l] + a[r] ≤ X every element between pairs with a[l], so add r − l and move l; otherwise move r. The answer is count(upper) − count(lower − 1).',
    pattern: { name: 'Sort, then count pairs below a bound', signals: ['Pairs with sums in a range', 'Order irrelevant'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'sorted 0 1 4 4 5 7',
      steps: [
        { note: 'Pairs with sum ≤ 6: 0 pairs with 1 4 4 5 (4), 1 with 4 4 5 (3), 4 with nothing ≤ 2.', state: '7' },
        { note: 'Pairs with sum ≤ 2: 1. Answer 7 − 1.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All pairs', idea: 'Two loops.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) { long s = (long) a[i] + a[j]; if (lower <= s && s <= upper) cnt++; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Too slow.' },
      { level: 'better', name: 'Sort and binary search per element', idea: 'For each i, find the range of j by lower and upper bound.', code: java`
// for i: count j > i with lower - a[i] <= a[j] <= upper - a[i]`, tc: 'O(n log n)', sc: 'O(1)', why: 'Good; the two-pointer count is simpler.' },
      { level: 'optimal', name: 'Two-pointer count twice', idea: 'count(≤ upper) − count(≤ lower − 1).', code: prog(HEAD, READ, java`
    static long atMost(int[] a, long x) {
        long cnt = 0;
        for (int l = 0, r = a.length - 1; l < r; ) {
            if ((long) a[l] + a[r] <= x) { cnt += r - l; l++; }
            else r--;
        }
        return cnt;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), lower = ni(), upper = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        System.out.println(atMost(a, upper) - atMost(a, (long) lower - 1));
    }
}`), tc: 'O(n log n)', sc: 'O(1) extra', why: 'Sorting dominates; each count is linear.', gain: 'No binary searches.' },
    ],
    edgeCases: ['Sums can exceed int; compare in long.', 'lower > any sum: 0.', 'Duplicates are fine since pairs are by index.'],
    related: ['a2z-two-sum', 'a2z-three-sum', 'lc-count-array-pairs-divisible-by-k'],
  },
  {
    id: 'lc-k-closest-points-to-origin',
    gist: 'Return the k points closest to (0, 0). Here the first line holds n and k (n up to 10⁴), then n lines “x y” (±10⁴). To make the output fixed, print the k points ordered by distance, then by x, then by y.',
    example: '(1,3) (−2,2), k 1 → −2 2. (3,3) (5,−1) (−2,4), k 2 → 3 3, then −2 4.',
    intuition: 'Compare squared distances (no square root needed). To keep only the best k, use a max-heap of size k: push each point and drop the worst when the heap grows past k. What remains is the k closest; sort them for printing.',
    pattern: { name: 'Bounded max-heap for top k', signals: ['k smallest by a key', 'n much larger than k'] },
    viz: 'heap',
    dryRun: {
      input: '(3,3) (5,−1) (−2,4), k 2',
      steps: [
        { note: 'Distances² 18, 26, 20.', state: '' },
        { note: 'Heap keeps 18 and 20, drops 26.', state: '3 3 / −2 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort all points', idea: 'Sort by distance and take k.', code: java`
Arrays.sort(p, cmp); /* first k */`, tc: 'O(n log n)', sc: 'O(n)', why: 'Sorts more than needed.' },
      { level: 'better', name: 'Quickselect', idea: 'Partition around a pivot until the k closest are in front.', code: java`
// average O(n), worst O(n²)`, tc: 'O(n) average', sc: 'O(1)', why: 'Fast on average, but the order inside still needs a sort for printing.' },
      { level: 'optimal', name: 'Max-heap of size k', idea: 'O(n log k).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        Comparator<int[]> close = (a, b) -> {
            long da = (long) a[0] * a[0] + (long) a[1] * a[1], db = (long) b[0] * b[0] + (long) b[1] * b[1];
            if (da != db) return Long.compare(da, db);
            if (a[0] != b[0]) return Integer.compare(a[0], b[0]);
            return Integer.compare(a[1], b[1]);
        };
        PriorityQueue<int[]> heap = new PriorityQueue<>(close.reversed());   // worst on top
        for (int i = 0; i < n; i++) {
            heap.add(new int[]{ni(), ni()});
            if (heap.size() > k) heap.poll();
        }
        List<int[]> res = new ArrayList<>(heap);
        res.sort(close);
        StringBuilder out = new StringBuilder();
        for (int[] p : res) out.append(p[0]).append(' ').append(p[1]).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(n log k)', sc: 'O(k)', why: 'The heap never exceeds k.', gain: 'Better than sorting when k is small.' },
    ],
    edgeCases: ['k = n: all points.', 'Equal distances: the tie-break decides which ones stay.', 'Use long for squared distances to be safe.'],
    related: ['a2z-kth-largest-array', 'lc-last-stone-weight', 'a2z-top-k-frequent'],
  },
  {
    id: 'lc-kth-smallest-number-in-multiplication-table',
    gist: 'An m × n multiplication table has entry i × j in row i, column j (1-indexed). Find its k-th smallest entry. Here the input is m, n and k (m, n up to 3·10⁴, k up to m·n).',
    example: 'm 3, n 3, k 5 → 3. m 2, n 3, k 6 → 6.',
    intuition: 'You cannot build 9·10⁸ entries, but you can count how many are ≤ x: row i has min(x / i, n) of them. That count grows with x, so binary search for the smallest x whose count reaches k. That x is always in the table.',
    pattern: { name: 'Binary search on value with a counting function', signals: ['k-th smallest in an implicit sorted structure', 'Counting ≤ x is easy'] },
    viz: 'binary',
    dryRun: {
      input: 'm 3, n 3, k 5',
      steps: [
        { note: 'count(3) = 3 + 1 + 1 = 5 ≥ 5.', state: '' },
        { note: 'count(2) = 2 + 1 + 0 = 3 < 5.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Build and sort', idea: 'List all m·n entries.', code: java`
int[] all = new int[m * n]; /* fill, sort, take k-1 */`, tc: 'O(mn log mn)', sc: 'O(mn)', why: 'Far too much memory.' },
      { level: 'better', name: 'Heap over rows', idea: 'Pop the smallest k times, like merging sorted rows.', code: java`
// k pops, each O(log m)`, tc: 'O(k log m)', sc: 'O(m)', why: 'k can be 9·10⁸.' },
      { level: 'optimal', name: 'Binary search with row counts', idea: 'O(m) per check.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        long k = ni();
        long lo = 1, hi = (long) m * n;
        while (lo < hi) {
            long x = (lo + hi) / 2, cnt = 0;
            for (int i = 1; i <= m; i++) cnt += Math.min(x / i, n);
            if (cnt >= k) hi = x; else lo = x + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(m log mn)', sc: 'O(1)', why: 'About 30 counts of m rows.', gain: 'No table at all.' },
    ],
    edgeCases: ['k = 1: 1. k = m·n: m·n.', 'Swap m and n so the loop runs over the smaller side, if you want it faster.', 'The search converges to a value that appears in the table.'],
    related: ['a2z-matrix-median', 'a2z-kth-two-sorted', 'lc-minimum-limit-of-balls-in-a-bag'],
  },
  {
    id: 'lc-longest-valid-parentheses',
    gist: 'Find the length of the longest well-formed substring of brackets. Here the input is a string of “(” and “)” of length up to 3·10⁴ (possibly empty; an empty line means 0).',
    example: '(() → 2. )()()) → 4.',
    intuition: 'Keep a stack of indices, starting with −1 as a base marking “just before the current valid run”. Push each “(”. For “)”, pop: if the stack becomes empty, this “)” is unmatched and becomes the new base; otherwise the valid run ends here and starts right after the index now on top.',
    pattern: { name: 'Stack of indices with a base', signals: ['Longest balanced substring', 'Matching brackets by position'] },
    viz: 'stack',
    dryRun: {
      input: ')()())',
      steps: [
        { note: 'Index 0 “)”: pop −1, empty, push 0 as base.', state: '[0]' },
        { note: 'Indices 1–4 form ()(): at index 4, length 4 − 0 = 4.', state: 'best 4' },
        { note: 'Index 5 “)”: pop 0, empty, push 5.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every even-length substring', idea: 'Validate with a counter.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 2; j <= n; j += 2) if (valid(s, i, j)) best = Math.max(best, j - i);`, tc: 'O(n³)', sc: 'O(1)', why: 'Far too slow.' },
      { level: 'better', name: 'DP on ending positions', idea: 'dp[i] = longest valid ending at i, built from dp[i − 1] and the matching “(”.', code: java`
if (s[i] == ')') { if (s[i-1] == '(') dp[i] = (i >= 2 ? dp[i-2] : 0) + 2; else if (i - dp[i-1] - 1 >= 0 && s[i - dp[i-1] - 1] == '(') dp[i] = dp[i-1] + 2 + (i - dp[i-1] >= 2 ? dp[i - dp[i-1] - 2] : 0); }`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but the indices are fiddly.' },
      { level: 'optimal', name: 'Stack with a base index', idea: 'Linear and easy to reason about.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        String s = line == null ? "" : line.trim();
        int[] st = new int[s.length() + 1];
        int top = 0, best = 0;
        st[top++] = -1;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') st[top++] = i;
            else {
                top--;
                if (top == 0) st[top++] = i;                 // unmatched: new base
                else best = Math.max(best, i - st[top - 1]);
            }
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each index is pushed and popped once.', gain: 'A two-counter scan from both ends gets O(1) space.' },
    ],
    edgeCases: ['Empty string: 0.', 'All “(”: 0.', 'Two valid runs separated by one “)” are not joined.'],
    related: ['a2z-valid-parentheses', 'a2z-valid-parenthesis-string', 'lc-minimum-remove-to-make-valid-parentheses'],
  },
  {
    id: 'lc-design-authentication-manager',
    gist: 'Tokens live for timeToLive seconds. “generate id t” creates a token expiring at t + timeToLive. “renew id t” extends an unexpired token (expiry > t) to t + timeToLive, and does nothing otherwise. “count t” prints how many tokens are unexpired at t. Expiry happens before any action at the same time. Here the first line holds timeToLive and q (up to 2000 calls), then the calls, with times strictly increasing.',
    example: 'ttl 5: renew aaa 1, generate aaa 2, count 6 → 1, generate bbb 7, renew aaa 8, renew bbb 10, count 15 → 0.',
    intuition: 'Store each token’s expiry in a map. Renew checks expiry > t before updating. Count can scan the map, which is fine at this size; for more calls, keep a sorted structure of expiries or clean expired tokens lazily from the front of an insertion-ordered map, since times only increase.',
    pattern: { name: 'Map of expiry times', signals: ['Time-to-live', 'Increasing timestamps'] },
    dryRun: {
      input: 'ttl 5',
      steps: [
        { note: 'generate aaa at 2: expires 7. count 6 → 1.', state: '1' },
        { note: 'renew aaa at 8: 7 ≤ 8, so it has expired; nothing happens.', state: '' },
        { note: 'bbb renewed at 10 to 15; at 15 it has expired.', state: '0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan on count', idea: 'Count entries with expiry > t.', code: java`
int c = 0; for (int e : exp.values()) if (e > t) c++;`, tc: 'O(n) per count', sc: 'O(n)', why: 'Fine for 2000 calls.' },
      { level: 'optimal', name: 'Insertion-ordered map with lazy removal', idea: 'Re-insert on renew so the earliest expiry is always first.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int ttl = Integer.parseInt(st.nextToken()), q = Integer.parseInt(st.nextToken());
        LinkedHashMap<String, Integer> exp = new LinkedHashMap<>();   // in order of expiry
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            String id = op.equals("count") ? null : st.nextToken();
            int t = Integer.parseInt(st.nextToken());
            Iterator<Map.Entry<String, Integer>> it = exp.entrySet().iterator();
            while (it.hasNext() && it.next().getValue() <= t) it.remove();   // drop expired from the front
            if (op.equals("generate")) exp.put(id, t + ttl);
            else if (op.equals("renew")) { if (exp.remove(id) != null) exp.put(id, t + ttl); }
            else out.append(exp.size()).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(1) amortised per call', sc: 'O(tokens)', why: 'Each token is removed at most once per insertion.', gain: 'count is just size().' },
    ],
    edgeCases: ['A token that expires exactly at t is already gone.', 'Renew of an unknown token does nothing.', 'Removing then putting moves a renewed token to the back, keeping expiry order.'],
    related: ['lc-design-hit-counter', 'lc-logger-rate-limiter', 'lc-time-based-key-value-store'],
  },
  {
    id: 'lc-find-the-safest-path-in-a-grid',
    gist: 'An n × n grid has thieves (1) and empty cells (0). The safeness of a path from the top-left to the bottom-right is the smallest Manhattan distance from any cell on it to any thief. Print the largest possible safeness. Here the first line holds n (up to 400), then n rows.',
    example: '1 0 0 / 0 0 0 / 0 0 1 → 0. 0 0 1 / 0 0 0 / 0 0 0 → 2.',
    intuition: 'First compute every cell’s distance to the nearest thief with one multi-source BFS from all thieves. Then you want the path whose smallest distance is as large as possible. A max-heap search (Dijkstra with “min along the path” instead of “sum”) finds it: always extend the cell with the best safeness so far.',
    pattern: { name: 'Multi-source BFS, then a bottleneck path search', signals: ['Maximise the minimum along a path', 'Distance to the nearest of many sources'] },
    viz: 'traversal',
    dryRun: {
      input: '0 0 1 / 0 0 0 / 0 0 0',
      steps: [
        { note: 'Distances: 2 1 0 / 3 2 1 / 4 3 2.', state: '' },
        { note: 'Path down the left and along the bottom: min(2, 3, 4, 3, 2) = 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every threshold with a BFS', idea: 'For d from high to low, is there a path using cells with distance ≥ d?', code: java`
for (int d = maxD; d >= 0; d--) if (reachable(d)) return d;`, tc: 'O(n² · n)', sc: 'O(n²)', why: 'Up to 800 BFS runs.' },
      { level: 'better', name: 'Binary search on the threshold', idea: 'Reachability is monotone in d.', code: java`
// O(n² log n)`, tc: 'O(n² log n)', sc: 'O(n²)', why: 'Good; the heap search is one pass.' },
      { level: 'optimal', name: 'BFS distances + max-heap', idea: 'Bottleneck Dijkstra.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] dist = new int[n][n];
        ArrayDeque<int[]> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                if (ni() == 1) { dist[i][j] = 0; q.add(new int[]{i, j}); }
                else dist[i][j] = -1;
            }
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (!q.isEmpty()) {                                // distance to the nearest thief
            int[] c = q.poll();
            for (int d = 0; d < 4; d++) {
                int r = c[0] + dr[d], cc = c[1] + dc[d];
                if (r >= 0 && r < n && cc >= 0 && cc < n && dist[r][cc] == -1) { dist[r][cc] = dist[c[0]][c[1]] + 1; q.add(new int[]{r, cc}); }
            }
        }
        boolean[][] done = new boolean[n][n];
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> b[0] - a[0]);
        pq.add(new int[]{dist[0][0], 0, 0});
        while (true) {
            int[] c = pq.poll();
            int safe = c[0], r = c[1], cc = c[2];
            if (done[r][cc]) continue;
            done[r][cc] = true;
            if (r == n - 1 && cc == n - 1) { System.out.println(safe); return; }
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = cc + dc[d];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && !done[nr][nc])
                    pq.add(new int[]{Math.min(safe, dist[nr][nc]), nr, nc});
            }
        }
    }
}`), tc: 'O(n² log n)', sc: 'O(n²)', why: 'Each cell is finalised once.', gain: 'One search instead of many BFS runs.' },
    ],
    edgeCases: ['A thief on the start or end cell: 0.', 'The grid always has at least one thief.', 'n = 1.'],
    related: ['a2z-zero-one-matrix', 'a2z-min-effort-path', 'lc-shortest-bridge'],
  },
  {
    id: 'lc-queue-reconstruction-by-height',
    gist: 'Each person is (h, k): height h and k people in front who are at least as tall. The list is shuffled; rebuild the queue. Here the first line holds n (up to 2000), then n lines “h k”. Print the queue, one person per line.',
    example: '(7,0) (4,4) (7,1) (5,0) (6,1) (5,2) → (5,0) (7,0) (5,2) (6,1) (4,4) (7,1).',
    intuition: 'Shorter people are invisible to taller ones’ counts. So place the tallest first: sort by height descending (and k ascending for equal heights), then insert each person at index k. Everyone already placed is at least as tall, so index k is exactly right, and later (shorter) insertions do not change anyone’s count.',
    pattern: { name: 'Greedy by sorting, then insert at position', signals: ['Counts that only depend on taller items', 'Rebuild an order'] },
    dryRun: {
      input: 'sorted (7,0) (7,1) (6,1) (5,0) (5,2) (4,4)',
      steps: [
        { note: 'Insert 7s: [(7,0) (7,1)]. (6,1) at 1: [(7,0) (6,1) (7,1)].', state: '' },
        { note: '(5,0) at 0, (5,2) at 2, (4,4) at 4.', state: '(5,0) (7,0) (5,2) (6,1) (4,4) (7,1)' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try permutations', idea: 'Check each order.', code: java`
// n! orders`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Impossible.' },
      { level: 'better', name: 'Shortest first into empty slots', idea: 'Sort ascending; place each person in the (k+1)-th slot that is empty or will hold someone as tall.', code: java`
// O(n²) slot counting`, tc: 'O(n²)', sc: 'O(n)', why: 'Works, but trickier to get right.' },
      { level: 'optimal', name: 'Tallest first, insert at k', idea: 'List insertion is O(n), fine for n = 2000.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] p = new int[n][];
        for (int i = 0; i < n; i++) p[i] = new int[]{ni(), ni()};
        Arrays.sort(p, (a, b) -> a[0] != b[0] ? b[0] - a[0] : a[1] - b[1]);
        List<int[]> queue = new ArrayList<>();
        for (int[] x : p) queue.add(x[1], x);
        StringBuilder out = new StringBuilder();
        for (int[] x : queue) out.append(x[0]).append(' ').append(x[1]).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Each insertion shifts at most n items.', gain: 'A Fenwick tree makes it O(n log² n) if needed.' },
    ],
    edgeCases: ['Equal heights must be inserted with smaller k first.', 'Everyone with k = 0.', 'n = 1.'],
    related: ['a2z-n-meetings', 'a2z-merge-intervals', 'lc-reorganize-string'],
  },
];
