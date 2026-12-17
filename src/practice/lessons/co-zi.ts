import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZI. */
export const CO_ZI: Lesson[] = [
  {
    id: 'lc-find-the-closest-palindrome',
    gist: 'Given a number n as a string, print the closest palindrome that is not n itself. On a tie, print the smaller one. Here n has 1 to 18 digits and has no leading zeros.',
    example: '123 → 121. 1 → 0. 99 → 101. 10 → 9.',
    intuition: 'The closest palindrome almost always keeps the left half of n and mirrors it. The left half might also need to go up or down by one. The only other cases are when the length changes: 999…9 (one digit shorter) and 100…001 (one digit longer). That is just five candidates to compare.',
    pattern: { name: 'A few smart candidates', signals: ['Nearest number with a structure', 'Huge value, so no searching'] },
    dryRun: {
      input: '12932',
      steps: [
        { note: 'Left half with the middle: 129.', state: '' },
        { note: 'Mirror 128, 129, 130: 12821, 12921, 13031.', state: '' },
        { note: 'Length change: 9999 and 100001.', state: '' },
        { note: '12921 is 11 away, the closest.', state: '12921' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk outward', idea: 'Check n − 1, n + 1, n − 2, n + 2, … until a palindrome shows up.', code: java`
// for d = 1..: if isPal(n - d) return n - d; if isPal(n + d) return n + d`, tc: 'O(10^(L/2) · L)', sc: 'O(L)', why: 'The gap can be around 10⁹ for 18 digits.' },
      { level: 'optimal', name: 'Five candidates', idea: 'Mirror prefix − 1, prefix, prefix + 1, plus 10^(L−1) − 1 and 10^L + 1. Pick the closest one that differs from n.', code: prog(HEAD, java`
    static long mirror(long prefix, int len) {
        StringBuilder sb = new StringBuilder(Long.toString(prefix));
        String left = sb.toString();
        StringBuilder right = new StringBuilder(left.substring(0, len / 2)).reverse();
        return Long.parseLong(left + right);
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long n = Long.parseLong(s);
        int L = s.length();
        List<Long> cand = new ArrayList<>();
        cand.add((long) Math.pow(10, L - 1) - 1);
        cand.add((long) Math.pow(10, L) + 1);
        long prefix = Long.parseLong(s.substring(0, (L + 1) / 2));
        for (long p = prefix - 1; p <= prefix + 1; p++)
            if (Long.toString(p).length() == (L + 1) / 2) cand.add(mirror(p, L));
        long best = -1;
        for (long c : cand) {
            if (c == n || c < 0) continue;
            long dc = Math.abs(c - n), db = Math.abs(best - n);
            if (best == -1 || dc < db || (dc == db && c < best)) best = c;
        }
        System.out.println(best);
    }
}`), tc: 'O(L)', sc: 'O(L)', why: 'Five candidates, each built in O(L).', gain: 'No search at all.' },
    ],
    edgeCases: ['Single digit: n − 1 (1 → 0).', '10, 100, 1000: answer is all 9s.', '99: answer is 101.', 'Already a palindrome: it must not be returned.'],
    related: ['a2z-palindrome-number', 'a2z-valid-palindrome', 'a2z-shortest-palindrome'],
  },
  {
    id: 'lc-maximum-number-of-integers-to-choose-from-a-range-ii',
    gist: 'Choose as many distinct integers from 1 to n as you can, skipping the banned ones, with a total of at most maxSum. Print how many. The first line holds the number of banned values (1 to 10⁵), the second those values (up to 10⁹), the third n (up to 10⁹) and maxSum (up to 10¹⁵).',
    example: 'banned 1 4 6, n 6, maxSum 4 → 1. banned 4 3 5 6, n 7, maxSum 18 → 3.',
    intuition: 'To pick many numbers on a budget, always take the smallest allowed ones. The banned values cut 1..n into gaps of free numbers. Walk the gaps in order. If a whole gap fits the budget, take it with one formula. Otherwise binary-search how many from its start still fit, and stop.',
    pattern: { name: 'Greedy smallest, with range sums', signals: ['Maximise a count under a sum', 'n too big to loop'] },
    dryRun: {
      input: 'banned 4 3 5 6, n 7, maxSum 18',
      steps: [
        { note: 'Gap 1..2: sum 3 fits.', state: 'taken 2, left 15' },
        { note: 'Gap 7..7: 7 fits.', state: 'taken 3, left 8' },
        { note: 'No more gaps.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Take numbers one by one', idea: 'Loop i from 1 to n, skip banned, stop when the sum would go over.', code: java`
// for i in 1..n: if !banned(i): if sum + i > maxSum break; sum += i; cnt++`, tc: 'O(n)', sc: 'O(m)', why: 'n is up to 10⁹.' },
      { level: 'optimal', name: 'Whole gaps at a time', idea: 'Sort the banned values, sum each gap with the arithmetic formula, and binary-search inside the last gap that partly fits.', code: prog(HEAD, READ, java`
    static long nl() throws IOException {
        long r = 0; int b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    static long sum(long a, long k) { return k * (2 * a + k - 1) / 2; }

    public static void main(String[] args) throws IOException {
        int m = ni();
        long[] b = new long[m];
        for (int i = 0; i < m; i++) b[i] = ni();
        long n = ni(), budget = nl();
        Arrays.sort(b);
        long cnt = 0, start = 1;
        int i = 0;
        while (start <= n) {
            while (i < m && b[i] < start) i++;
            long end = i < m ? Math.min(n, b[i] - 1) : n;
            if (end >= start) {
                long len = end - start + 1;
                if (sum(start, len) <= budget) { budget -= sum(start, len); cnt += len; }
                else {
                    long lo = 0, hi = len;
                    while (lo < hi) {
                        long mid = (lo + hi + 1) / 2;
                        if (sum(start, mid) <= budget) lo = mid; else hi = mid - 1;
                    }
                    cnt += lo;
                    break;
                }
            }
            if (i >= m) break;
            start = b[i] + 1;
        }
        System.out.println(cnt);
    }
}`), tc: 'O(m log m + log n)', sc: 'O(m)', why: 'Sorting dominates. Each gap is O(1), and only one binary search runs.', gain: 'Independent of n.' },
    ],
    edgeCases: ['Duplicate banned values.', 'Banned values above n.', 'The sums go past 2³¹, so use long. k·(2a + k − 1) stays under 2⁶³ because the search stops near the budget.'],
    related: ['a2z-koko-bananas', 'a2z-min-coins-greedy', 'a2z-assign-cookies'],
  },
  {
    id: 'lc-number-of-adjacent-elements-with-the-same-color',
    gist: 'An array of n cells starts uncoloured. Each query paints one cell a colour. After each query, print how many neighbouring pairs share the same non-zero colour. The first line holds n and the number of queries (up to 10⁵ each), then one line per query with the index and the colour (1 to 10⁵). Print the answers on one line.',
    example: 'n 4, queries (0,2) (1,2) (3,1) (1,1) (2,1) → 0 1 1 0 2.',
    intuition: 'A query only changes the two pairs that touch the painted cell. Before painting, remove those pairs from the count if they matched. After painting, add them back if they match now.',
    pattern: { name: 'Update only the local effect', signals: ['Point updates', 'Count of a pairwise property'] },
    dryRun: {
      input: 'n 4, queries (0,2) (1,2) (3,1) (1,1) (2,1)',
      steps: [
        { note: 'Paint 0 with 2: no neighbour matches.', state: '0' },
        { note: 'Paint 1 with 2: matches cell 0.', state: '1' },
        { note: 'Paint 3 with 1: nothing.', state: '1' },
        { note: 'Paint 1 with 1: lose the pair with 0.', state: '0' },
        { note: 'Paint 2 with 1: pairs with 1 and 3.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recount every time', idea: 'After each query, scan all neighbouring pairs.', code: java`
// for each query: paint; count = 0; for i: if a[i] != 0 && a[i] == a[i+1] count++`, tc: 'O(n · q)', sc: 'O(n)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Fix two pairs per query', idea: 'Subtract the old matches around the cell, paint, add the new matches.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] a = new int[n + 2];
        int same = 0;
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            int i = ni() + 1, c = ni();
            if (a[i] != 0) {
                if (a[i] == a[i - 1]) same--;
                if (a[i] == a[i + 1]) same--;
            }
            a[i] = c;
            if (a[i] == a[i - 1]) same++;
            if (a[i] == a[i + 1]) same++;
            sb.append(same).append(k + 1 < q ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n + q)', sc: 'O(n)', why: 'Constant work per query. Padding the array avoids edge checks.', gain: 'From O(n · q) to O(q).' },
    ],
    edgeCases: ['Repainting with the same colour changes nothing.', 'Uncoloured neighbours (0) never match a colour.', 'n = 1: always 0.'],
    related: ['a2z-count-frequencies', 'a2z-max-consecutive-ones', 'a2z-set-matrix-zeroes'],
  },
  {
    id: 'lc-minimum-number-of-operations-to-make-arrays-similar',
    gist: 'In one move, add 2 to one element of nums and subtract 2 from another. Print the fewest moves to make nums contain the same values as target (in any order). It is guaranteed to be possible. The first line holds n (1 to 10⁵), then nums and target on their own lines (1 to 10⁶).',
    example: 'nums 8 12 6, target 2 14 10 → 2.',
    intuition: 'Adding or taking 2 never changes whether a number is odd or even. So odd numbers must turn into odd targets and even into even. Within each group, matching sorted to sorted gives the smallest gaps. Each move closes 2 of the "too low" side and 2 of the "too high" side, so the answer is the sum of all gaps over 4.',
    pattern: { name: 'Split by an invariant, then sort and match', signals: ['Moves keep parity', 'Arrays equal as multisets'] },
    dryRun: {
      input: 'nums 8 12 6, target 2 14 10',
      steps: [
        { note: 'All even. Sorted: 6 8 12 and 2 10 14.', state: '' },
        { note: 'Gaps: 4, 2, 2. Sum 8.', state: '' },
        { note: '8 / 4.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Match without splitting', idea: 'Sort both and match in order.', code: java`
// sort both; sum |nums[i] - target[i]| / 4`, tc: 'O(n log n)', sc: 'O(1)', why: 'Wrong: it may pair an odd with an even, which no move can fix.' },
      { level: 'optimal', name: 'Sort odds and evens apart', idea: 'Sort each array, then pair odds with odds and evens with evens in order.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++) b[i] = ni();
        Arrays.sort(a);
        Arrays.sort(b);
        long total = 0;
        for (int p = 0; p < 2; p++) {
            int j = 0;
            for (int x : a) {
                if ((x & 1) != p) continue;
                while ((b[j] & 1) != p) j++;
                total += Math.abs(x - b[j++]);
            }
        }
        System.out.println(total / 4);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting dominates. Pairing in order inside each group is optimal.', gain: 'Correct, unlike plain sorting.' },
    ],
    edgeCases: ['Already similar: 0.', 'All odd or all even.', 'The sum can reach about 10¹¹, so use a long.'],
    related: ['a2z-assign-cookies', 'a2z-merge-sorted-arrays', 'a2z-min-coins-greedy'],
  },
  {
    id: 'lc-maximum-number-of-tasks-you-can-assign',
    gist: 'Each task needs some strength and each worker has some. A worker does at most one task, and you have pills that add a fixed amount of strength to a worker (one pill each). Print the most tasks you can finish. The first line holds the number of tasks, workers, pills and the pill strength (up to 5·10⁴ and 10⁹), then the tasks and workers on their own lines.',
    example: 'tasks 3 2 1, workers 0 3 3, 1 pill of 1 → 3. tasks 5 4, workers 0 0 0, 1 pill of 5 → 1.',
    intuition: 'If you can do k tasks, you can do fewer, so binary-search k. For a fixed k, use the k easiest tasks and the k strongest workers. Go through those workers from weakest. Each one takes the easiest open task if it can. If not, it takes a pill and does the hardest task the pill puts in reach, since stronger workers come later and can handle the easier ones. If there are no pills left, k is too many.',
    pattern: { name: 'Binary search the answer plus greedy check', signals: ['Can we do k?', 'Matching with a limited boost'] },
    dryRun: {
      input: 'tasks 1 2 3, workers 0 3 3, 1 pill of 1, try k = 3',
      steps: [
        { note: 'Worker 0: no task without a pill. With the pill, 1 is in reach. Do 1.', state: 'pills 0' },
        { note: 'Worker 3: easiest open is 2. Do it.', state: '' },
        { note: 'Worker 3: do 3.', state: 'all 3 done' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every assignment', idea: 'Search every way to match workers, tasks and pills.', code: java`
// backtracking over workers and pill choices`, tc: 'exponential', sc: 'O(n)', why: 'Only works for tiny inputs.' },
      { level: 'optimal', name: 'Binary search with a deque', idea: 'For a candidate k, keep the tasks the current worker could reach with a pill in a deque. Take the front if free, else spend a pill on the back.', code: prog(HEAD, READ, java`
    static int[] t, w;
    static int pills, str;

    static boolean can(int k) {
        int m = w.length, p = pills, j = 0;
        ArrayDeque<Integer> dq = new ArrayDeque<>();
        for (int i = m - k; i < m; i++) {
            while (j < k && t[j] <= w[i] + str) dq.addLast(t[j++]);
            if (dq.isEmpty()) return false;
            if (dq.peekFirst() <= w[i]) dq.pollFirst();
            else if (p > 0) { dq.pollLast(); p--; }
            else return false;
        }
        return true;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        pills = ni(); str = ni();
        t = new int[n]; w = new int[m];
        for (int i = 0; i < n; i++) t[i] = ni();
        for (int i = 0; i < m; i++) w[i] = ni();
        Arrays.sort(t);
        Arrays.sort(w);
        int lo = 0, hi = Math.min(n, m);
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            if (can(mid)) lo = mid; else hi = mid - 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log n + m log m + (n + m) log min(n, m))', sc: 'O(n)', why: 'Each check is linear, and the search needs a log number of checks.', gain: 'Turns a matching problem into a yes or no test.' },
    ],
    edgeCases: ['No pills.', 'Pill strength 0: same as no pills.', 'More workers than tasks or the other way round.'],
    related: ['a2z-aggressive-cows', 'a2z-assign-cookies', 'a2z-ship-capacity'],
  },
  {
    id: 'lc-number-of-increasing-paths-in-a-grid',
    gist: 'Count the paths in a grid where every step goes to a neighbouring cell (up, down, left, right) with a strictly larger value. Single cells count as paths. Print the count mod 10⁹ + 7. The first line holds m and n (m · n up to 10⁵), then the grid (values 1 to 10⁵).',
    example: '[[1,1],[3,4]] → 8. [[1],[2]] → 3.',
    intuition: 'Let ways[c] be the number of increasing paths that end at cell c. It is 1 (the cell alone) plus ways of every smaller neighbour. Strictly increasing means no cycles, so if you handle cells from smallest value up, every neighbour you need is already done.',
    pattern: { name: 'DP over a DAG in sorted order', signals: ['Strictly increasing moves', 'Count paths'] },
    dryRun: {
      input: '1 1 / 3 4',
      steps: [
        { note: 'Both 1s: 1 each.', state: '1 1 / . .' },
        { note: '3: itself plus the 1 above.', state: '1 1 / 2 .' },
        { note: '4: itself plus the 1 above and the 3 on the left.', state: '1 1 / 2 4' },
        { note: 'Sum: 1 + 1 + 2 + 4.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Start a DFS at every cell', idea: 'Count all paths from each cell without saving anything.', code: java`
// count(c) = 1 + sum count(d) for bigger neighbours d; call for every c`, tc: 'exponential', sc: 'O(m · n)', why: 'The same tails are walked again and again.' },
      { level: 'optimal', name: 'Sort cells and sum', idea: 'Process cells by value. Each adds 1 plus its smaller neighbours.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni(), N = m * n;
        final long MOD = 1_000_000_007L;
        int[] g = new int[N];
        for (int i = 0; i < N; i++) g[i] = ni();
        Integer[] ord = new Integer[N];
        for (int i = 0; i < N; i++) ord[i] = i;
        Arrays.sort(ord, (x, y) -> g[x] - g[y]);
        long[] ways = new long[N];
        long total = 0;
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        for (int id : ord) {
            int r = id / n, c = id % n;
            long w = 1;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;
                int o = nr * n + nc;
                if (g[o] < g[id]) w += ways[o];
            }
            ways[id] = w % MOD;
            total = (total + ways[id]) % MOD;
        }
        System.out.println(total);
    }
}`), tc: 'O(m · n log(m · n))', sc: 'O(m · n)', why: 'Each cell looks at 4 neighbours once.', gain: 'Every path tail is counted once. A memoised DFS gives the same result without sorting.' },
    ],
    edgeCases: ['Equal neighbours don’t connect.', 'All equal: the count is m · n.', 'Take the mod as you go.'],
    related: ['a2z-lis', 'a2z-unique-paths', 'a2z-number-of-lis'],
  },
  {
    id: 'lc-minimum-time-to-visit-a-cell-in-a-grid',
    gist: 'You start at the top-left cell at time 0. Each second you must move to a neighbour, and you can enter cell (r, c) only at a time of at least grid[r][c]. Print the earliest time to reach the bottom-right cell, or −1. The first line holds m and n (2 or more, m · n up to 10⁵), then the grid (grid[0][0] is 0).',
    example: '[[0,1,3,2],[5,1,2,5],[4,3,8,6]] → 7. [[0,2,4],[3,2,1],[1,0,4]] → −1.',
    intuition: 'This is Dijkstra on time. Waiting in place isn’t allowed, but stepping back and forth wastes exactly 2 seconds, so once you can move at all, you can arrive at any later time with the right parity. If you are early for a cell, you arrive at its limit, or one more if the parity is off. The only dead end is the start, when both first neighbours need more than 1.',
    pattern: { name: 'Dijkstra with a waiting rule', signals: ['Earliest arrival with time gates', 'Moves cost 1 second'] },
    viz: 'graph',
    dryRun: {
      input: '0 1 3 2 / 5 1 2 5 / 4 3 8 6',
      steps: [
        { note: 'From (0,0) at 0, reach (0,1) at 1, (1,1) at 2.', state: '' },
        { note: '(1,2) at 3, (0,2) at 4 since its gate is 3 and parity works.', state: '' },
        { note: '(0,3) at 5, (1,3) at 6, (2,3) at 7.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS over (cell, time)', idea: 'Treat each second as a layer and simulate.', code: java`
// BFS on states (r, c, t) up to the largest gate`, tc: 'O(m · n · max gate)', sc: 'O(m · n · max gate)', why: 'Gates go up to 10⁵.' },
      { level: 'optimal', name: 'Dijkstra with the parity fix', idea: 'Arrival = max(t + 1, gate), bumped by 1 if (gate − (t + 1)) is odd.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        int[][] g = new int[m][n];
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) g[i][j] = ni();
        if (g[0][1] > 1 && g[1][0] > 1) { System.out.println(-1); return; }
        int[][] dist = new int[m][n];
        for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
        dist[0][0] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
        pq.add(new int[]{0, 0, 0});
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int t = cur[0], r = cur[1], c = cur[2];
            if (t > dist[r][c]) continue;
            if (r == m - 1 && c == n - 1) { System.out.println(t); return; }
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;
                int nt = t + 1;
                if (nt < g[nr][nc]) nt = g[nr][nc] + ((g[nr][nc] - nt) % 2);
                if (nt < dist[nr][nc]) { dist[nr][nc] = nt; pq.add(new int[]{nt, nr, nc}); }
            }
        }
        System.out.println(-1);
    }
}`), tc: 'O(m · n log(m · n))', sc: 'O(m · n)', why: 'Each cell is settled once, like plain Dijkstra.', gain: 'Waiting is folded into the edge cost.' },
    ],
    edgeCases: ['Stuck at the start: −1.', 'After the first move, the goal is always reachable.', 'Arriving early by an odd gap costs one extra second.'],
    related: ['a2z-dijkstra', 'a2z-min-effort-path', 'a2z-shortest-path-binary-matrix'],
  },
  {
    id: 'lc-sell-diminishing-valued-colored-balls',
    gist: 'You have balls of several colours. Selling a ball of a colour earns how many balls of that colour you still hold, then that count drops by one. Sell exactly orders balls and print the most money mod 10⁹ + 7. The first line holds the number of colours (up to 10⁵) and orders (up to 10⁹), the second the counts (1 to 10⁹).',
    example: 'inventory 2 5, orders 4 → 14 (5 + 4 + 3 + 2). inventory 3 5, orders 6 → 19.',
    intuition: 'Always sell from the colour you hold most of. Done ball by ball, that is too slow. Instead, find the level T where selling everything above T across all colours uses at most orders balls. Sell all of those with an arithmetic sum, then sell the leftover orders at price T.',
    pattern: { name: 'Binary search a level, then sum ranges', signals: ['Repeatedly take the max', 'Counts up to 10⁹'] },
    dryRun: {
      input: 'inventory 3 5, orders 6',
      steps: [
        { note: 'Level T = 3: above it, 5 → 3 gives 5 + 4 = 9, using 2 balls.', state: '4 left' },
        { note: 'T = 2: above it, 3 → 2 and 5 → 2 use 1 + 3 = 4 balls. That fits.', state: '' },
        { note: 'Sell 3 + 5 + 4 + 3 = 15 with 4 balls. 2 more at price 2.', state: '19' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Max-heap one ball at a time', idea: 'Pop the largest count, earn it, push it back minus one.', code: java`
// repeat orders times: x = pq.poll(); money += x; pq.add(x - 1)`, tc: 'O(orders log n)', sc: 'O(n)', why: 'orders is up to 10⁹.' },
      { level: 'optimal', name: 'Binary search the level', idea: 'Find the smallest T where the balls above T fit in orders. Sum ranges, then fill with T.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long orders = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long lo = 0, hi = 1_000_000_000L;
        while (lo < hi) {
            long mid = (lo + hi) / 2, used = 0;
            for (long x : a) if (x > mid) used += x - mid;
            if (used <= orders) hi = mid; else lo = mid + 1;
        }
        long T = lo, money = 0, sold = 0;
        final long MOD = 1_000_000_007L;
        for (long x : a) {
            if (x <= T) continue;
            long k = x - T;
            sold += k;
            money = (money + ((x + T + 1) * k / 2) % MOD) % MOD;
        }
        money = (money + (orders - sold) % MOD * (T % MOD)) % MOD;
        System.out.println(money);
    }
}`), tc: 'O(n log max)', sc: 'O(n)', why: 'About 30 rounds of the search, each linear.', gain: 'No per-ball work.' },
    ],
    edgeCases: ['orders equal to all balls: T = 0.', '(x + T + 1) · k is at most 2·10⁹ · 10⁹, so it fits a long before the mod.', 'Ties at the level: the extra balls are all sold at T.'],
    related: ['a2z-koko-bananas', 'a2z-ship-capacity', 'a2z-min-coins-greedy'],
  },
];
