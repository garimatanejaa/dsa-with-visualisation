import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZE. */
export const CO_ZE: Lesson[] = [
  {
    id: 'lc-minimum-number-of-work-sessions-to-finish-the-tasks',
    gist: 'Tasks take whole hours, a work session lasts at most sessionTime hours, and a task can’t be split across sessions. Print the fewest sessions to finish all tasks. Here the first line holds n (up to 14) and sessionTime (up to 15, at least the longest task), and the second the task times.',
    example: '1 2 3, session 3 → 2. 3 1 3 1 1, session 8 → 2. 1 2 3 4 5, session 15 → 1.',
    intuition: 'With only 14 tasks, a bitmask can say which tasks are done. For each set of done tasks, keep the best pair (sessions used, hours used in the current session), compared first by sessions and then by hours. Adding a task either fits in the current session or opens a new one.',
    pattern: { name: 'Bitmask DP with a (count, load) state', signals: ['n at most about 15', 'Pack items into bins of fixed size'] },
    dryRun: {
      input: '1 2 3, session 3',
      steps: [
        { note: 'Take 3 alone: (1 session, 3 hours).', state: '' },
        { note: 'Then 1 needs a new session (2, 1); then 2 fits: (2, 3).', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every assignment', idea: 'Put each task into each possible session and backtrack.', code: java`
// assign task i to one of the open sessions or a new one; prune by the best found`, tc: 'O(nⁿ) worst', sc: 'O(n)', why: 'Pruning helps, but the worst case explodes.' },
      { level: 'optimal', name: 'DP over task subsets', idea: 'best[mask] = least (sessions, last load).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), T = ni();
        int[] t = new int[n];
        for (int i = 0; i < n; i++) t[i] = ni();
        int full = 1 << n;
        int[] ses = new int[full], load = new int[full];
        Arrays.fill(ses, Integer.MAX_VALUE);
        ses[0] = 1; load[0] = 0;
        for (int mask = 0; mask < full; mask++) {
            if (ses[mask] == Integer.MAX_VALUE) continue;
            for (int i = 0; i < n; i++) {
                if ((mask >> i & 1) == 1) continue;
                int nm = mask | 1 << i, s, l;
                if (load[mask] + t[i] <= T) { s = ses[mask]; l = load[mask] + t[i]; }
                else { s = ses[mask] + 1; l = t[i]; }
                if (s < ses[nm] || (s == ses[nm] && l < load[nm])) { ses[nm] = s; load[nm] = l; }
            }
        }
        System.out.println(ses[full - 1]);
    }
}`), tc: 'O(2ⁿ · n)', sc: 'O(2ⁿ)', why: 'About 230,000 steps at n = 14.', gain: 'Exponential in n, but with a small base and no backtracking.' },
    ],
    edgeCases: ['One task: 1 session.', 'Everything fits in one session.', 'Compare by sessions first, then by load.'],
    related: ['lc-matchsticks-to-square', 'lc-partition-to-k-equal-sum-subsets', 'a2z-exists-subseq-sum-k'],
  },
  {
    id: 'lc-earliest-possible-day-of-full-bloom',
    gist: 'Each seed needs some days of planting (one seed at a time, in any order) and then grows by itself for some days. Print the earliest day when every seed has bloomed. Here the first line holds n (up to 10⁵), the second the planting times and the third the growing times (each up to 10⁴).',
    example: 'plant 1 4 3, grow 2 3 1 → 9. plant 1 2 3 2, grow 2 1 2 1 → 9.',
    intuition: 'Planting time is spent no matter what order you choose; only when each seed starts growing changes. Seeds that grow longest should be planted first, so their long growth overlaps with later planting. Sort by growing time from longest to shortest, plant in that order, and the answer is the latest (plant finish + grow).',
    pattern: { name: 'Exchange-argument greedy', signals: ['One shared resource then parallel work', 'Order decides overlap'] },
    dryRun: {
      input: 'plant 1 4 3, grow 2 3 1',
      steps: [
        { note: 'Order by grow: seed 1 (3), seed 0 (2), seed 2 (1).', state: '' },
        { note: 'Plant ends 4, 5, 8; bloom 7, 7, 9.', state: '9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every order', idea: 'Permutations of the seeds.', code: java`
// n! orders, compute max(finish + grow) for each`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Impossible beyond 10 seeds.' },
      { level: 'optimal', name: 'Longest growth first', idea: 'Swapping two neighbours out of that order never helps.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] plant = new int[n];
        long[] key = new long[n];
        for (int i = 0; i < n; i++) plant[i] = ni();
        for (int i = 0; i < n; i++) key[i] = (long) (20000 - ni()) * 200000L + i;   // grow descending
        Arrays.sort(key);
        long time = 0, ans = 0;
        for (long k : key) {
            int i = (int) (k % 200000L);
            int grow = 20000 - (int) (k / 200000L);
            time += plant[i];
            ans = Math.max(ans, time + grow);
        }
        System.out.println(ans);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort.', gain: 'An exchange proof makes the order clear.' },
    ],
    edgeCases: ['One seed: plant + grow.', 'Ties in growing time can go in any order.', 'Totals can reach 10⁹: use long.'],
    related: ['lc-two-city-scheduling', 'a2z-job-sequencing', 'a2z-n-meetings'],
  },
  {
    id: 'lc-maximum-sum-obtained-of-any-permutation',
    gist: 'Each request asks for the sum of nums over a range of positions. You may reorder nums first. Print the largest possible total of all request sums, mod 10⁹ + 7. Here the first line holds n and nums (n up to 10⁵), the next line the request count m (up to 10⁵), then each request as start and end.',
    example: 'nums 1 2 3 4 5, requests (1,3), (0,1) → 19.',
    intuition: 'The total is the sum over positions of value × (how many requests cover that position). Count coverage with a difference array. Then pair the biggest values with the most-covered positions: sort both lists and multiply in order.',
    pattern: { name: 'Coverage counts plus rearrangement', signals: ['Many range sums', 'You choose where values go'] },
    dryRun: {
      input: '1 2 3 4 5, (1,3), (0,1)',
      steps: [
        { note: 'Coverage: 1 2 1 1 0.', state: '' },
        { note: 'Sorted coverage 2 1 1 1 0 with values 5 4 3 2 1: 10 + 4 + 3 + 2.', state: '19' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every order', idea: 'Permute nums and add up the requests.', code: java`
// n! permutations, each costing O(m · n)`, tc: 'O(n! · m · n)', sc: 'O(n)', why: 'Hopeless.' },
      { level: 'optimal', name: 'Difference array and two sorts', idea: 'Rearrangement inequality: big with big.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int m = ni();
        long[] cov = new long[n + 1];
        for (int k = 0; k < m; k++) { cov[ni()]++; cov[ni() + 1]--; }
        for (int i = 1; i < n; i++) cov[i] += cov[i - 1];
        long[] c = Arrays.copyOf(cov, n);
        Arrays.sort(a);
        Arrays.sort(c);
        long MOD = 1_000_000_007L, total = 0;
        for (int i = 0; i < n; i++) total = (total + a[i] % MOD * (c[i] % MOD)) % MOD;
        System.out.println(total);
    }
}`), tc: 'O(n log n + m)', sc: 'O(n)', why: 'Two sorts after one pass of requests.', gain: 'A formula instead of a search.' },
    ],
    edgeCases: ['Uncovered positions add nothing, so the smallest values go there.', 'Take the mod while multiplying.', 'One request covering everything.'],
    related: ['lc-car-pooling', 'lc-plates-between-candles', 'a2z-assign-cookies'],
  },
  {
    id: 'lc-number-of-ways-to-paint-n-3-grid',
    gist: 'Paint an n×3 grid with three colours so that no two cells sharing an edge match. Print the number of ways mod 10⁹ + 7. Here the input is n (1 to 5000).',
    example: '1 → 12. 2 → 54. 5000 → 30228214.',
    intuition: 'A valid row looks either like ABA (two colours, ends equal) or ABC (three colours). There are 6 of each. Counting which rows can sit under which gives: an ABA row can be followed by 3 ABA and 2 ABC rows, an ABC row by 2 ABA and 2 ABC rows. Carry the two counts down the grid.',
    pattern: { name: 'DP over row types', signals: ['Grid with a tiny width', 'Rows fall into a few shapes'] },
    dryRun: {
      input: 'n 2',
      steps: [
        { note: 'Row 1: ABA 6, ABC 6.', state: '6, 6' },
        { note: 'Row 2: ABA 6·3 + 6·2 = 30, ABC 6·2 + 6·2 = 24. Total 54.', state: '54' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DP over all 12 row patterns', idea: 'Count transitions between every pair of valid rows.', code: java`
// dp[i][p] = sum over q compatible with p of dp[i-1][q]`, tc: 'O(n · 144)', sc: 'O(12)', why: 'Already fine, but it hides the two-type idea.' },
      { level: 'optimal', name: 'Two counts', idea: 'aba’ = 3·aba + 2·abc, abc’ = 2·aba + 2·abc.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long MOD = 1_000_000_007L, aba = 6, abc = 6;
        for (int i = 1; i < n; i++) {
            long na = (3 * aba + 2 * abc) % MOD, nb = (2 * aba + 2 * abc) % MOD;
            aba = na; abc = nb;
        }
        System.out.println((aba + abc) % MOD);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two multiplies per row.', gain: 'Symmetry shrinks 12 states to 2.' },
    ],
    edgeCases: ['n = 1: 12.', 'Mod every step.', 'Matrix power would make it O(log n), but n is small.'],
    related: ['lc-paint-house', 'a2z-ninja-training', 'a2z-unique-paths'],
  },
  {
    id: 'lc-query-kth-smallest-trimmed-number',
    gist: 'You have n digit strings of the same length. Each query keeps only the last trim digits of every string and asks for the index of the k-th smallest; ties go to the smaller index. Print one answer per query. Here the first line holds n, then each string, then the query count q, then each query as k and trim (n, length and q up to 100).',
    example: 'strings 102 473 251 814, queries (1,1) (2,3) (4,2) (1,2) → 2 2 1 0.',
    intuition: 'Sorting the pairs (trimmed string, index) answers a query directly, and comparing equal-length digit strings as text is the same as comparing as numbers. A neater way is radix sort: sort by the last digit, then stably by the second-last, and so on. After t passes you have the order for trim t, so you can answer all queries for every trim in one sweep.',
    pattern: { name: 'Radix sort, one digit at a time', signals: ['Equal-length keys', 'Queries on suffixes of the keys'] },
    dryRun: {
      input: 'query (1, 1) on 102 473 251 814',
      steps: [
        { note: 'Last digits 2 3 1 4. Stable order by last digit: index 2, 0, 1, 3.', state: '' },
        { note: 'First is index 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort per query', idea: 'Trim, sort pairs, pick the k-th.', code: java`
// for each query: sort (s.substring(L - trim), index), take k-1`, tc: 'O(q · n log n · L)', sc: 'O(n · L)', why: 'Fine at these limits, but repeats work.' },
      { level: 'optimal', name: 'Radix sort once', idea: 'After pass t, order[t] answers every query with trim t.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] s = new String[n];
        for (int i = 0; i < n; i++) s[i] = br.readLine().trim();
        int L = s[0].length();
        int[][] order = new int[L + 1][];
        int[] cur = new int[n];
        for (int i = 0; i < n; i++) cur[i] = i;
        for (int t = 1; t <= L; t++) {
            int pos = L - t;
            int[] cnt = new int[11], next = new int[n];
            for (int i : cur) cnt[s[i].charAt(pos) - '0' + 1]++;
            for (int d = 0; d < 10; d++) cnt[d + 1] += cnt[d];
            for (int i : cur) next[cnt[s[i].charAt(pos) - '0']++] = i;
            cur = next;
            order[t] = cur;
        }
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int kth = Integer.parseInt(st.nextToken()), trim = Integer.parseInt(st.nextToken());
            sb.append(order[trim][kth - 1]).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(L · n + q)', sc: 'O(L · n)', why: 'One counting pass per digit.', gain: 'Each query becomes a lookup.' },
    ],
    edgeCases: ['Ties keep index order, which a stable sort gives for free.', 'Leading zeros are fine: compare as digits.', 'trim equal to the full length.'],
    related: ['a2z-merge-sort', 'lc-relative-sort-array', 'a2z-kth-smallest-array'],
  },
  {
    id: 'lc-the-time-when-the-network-becomes-idle',
    gist: 'Server 0 is the master; every other server sends a message to it at second 0 and gets a reply along shortest paths, each hop taking 1 second. Until its reply arrives, server i resends every patience[i] seconds. Print the first second when no messages are moving. Here the first line holds n and m (up to 10⁵ each), then m edges, then the n patience values (patience[0] is 0).',
    example: 'n 3, edges 0-1 1-2, patience 0 2 1 → 8.',
    intuition: 'Find each server’s distance d to the master with BFS; its round trip is 2d. It keeps resending until 2d, so its last send is at the largest multiple of patience below 2d, which is ((2d − 1) / p) · p. That last message returns 2d later, and the network is idle one second after the latest such return.',
    pattern: { name: 'BFS distances plus a per-node formula', signals: ['Unweighted shortest paths', 'Periodic events until a deadline'] },
    viz: 'graph',
    dryRun: {
      input: 'n 3, edges 0-1 1-2, patience 0 2 1',
      steps: [
        { note: 'Distances: 1 → 1, 2 → 2. Round trips 2 and 4.', state: '' },
        { note: 'Server 1: last send 0, back at 2. Server 2: last send 3, back at 7.', state: '' },
        { note: 'Idle at 7 + 1.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate every second', idea: 'Move every message hop by hop.', code: java`
// a queue of messages per second until none are left`, tc: 'Huge', sc: 'Huge', why: 'Messages multiply with small patience.' },
      { level: 'optimal', name: 'BFS and a formula', idea: 'Only the last resend matters.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] eu = new int[m], ev = new int[m], deg = new int[n + 1];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); deg[eu[i] + 1]++; deg[ev[i] + 1]++; }
        for (int i = 0; i < n; i++) deg[i + 1] += deg[i];
        int[] adj = new int[2 * m], pos = deg.clone();
        for (int i = 0; i < m; i++) { adj[pos[eu[i]]++] = ev[i]; adj[pos[ev[i]]++] = eu[i]; }
        int[] dist = new int[n], q = new int[n];
        Arrays.fill(dist, -1);
        dist[0] = 0;
        int h = 0, t = 0;
        q[t++] = 0;
        while (h < t) {
            int u = q[h++];
            for (int k = deg[u]; k < deg[u + 1]; k++) if (dist[adj[k]] < 0) { dist[adj[k]] = dist[u] + 1; q[t++] = adj[k]; }
        }
        long ans = 0;
        ni();                                    // patience[0] is unused
        for (int i = 1; i < n; i++) {
            long p = ni(), rt = 2L * dist[i];
            long last = (rt - 1) / p * p;
            ans = Math.max(ans, last + rt + 1);
        }
        System.out.println(ans);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'One BFS and one pass.', gain: 'No simulation.' },
    ],
    edgeCases: ['Patience at least the round trip: no resends.', 'Read patience[0] before the others.', 'The graph is connected.'],
    related: ['a2z-network-delay', 'a2z-shortest-path-unit', 'lc-time-needed-to-inform-all-employees'],
  },
  {
    id: 'lc-sort-transformed-array',
    gist: 'Given a sorted array and a, b, c, apply f(x) = ax² + bx + c to each element and print the results in ascending order. Here the first line holds n (up to 200) and a b c, and the second the sorted numbers (−100 to 100).',
    example: '−4 −2 2 4 with 1 3 5 → 3 9 15 33. Same with −1 3 5 → −23 −5 1 7.',
    intuition: 'A parabola opening upward has its largest values at the ends of any range, and one opening downward has its smallest values there. So two pointers from both ends always find the next extreme value. For a ≥ 0 fill the answer from the back with the bigger end; for a < 0 fill from the front with the smaller end.',
    pattern: { name: 'Two pointers on a parabola', signals: ['Sorted input', 'Transformed values peak or dip in the middle'] },
    dryRun: {
      input: '−4 −2 2 4 with 1 3 5',
      steps: [
        { note: 'Ends: f(−4) = 9, f(4) = 33. Place 33 last.', state: '_ _ _ 33' },
        { note: 'f(−4) = 9 vs f(2) = 15: place 15. Then 9, then 3.', state: '3 9 15 33' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Transform and sort', idea: 'Apply f and sort.', code: java`
for (int i = 0; i < n; i++) r[i] = f(a[i]); Arrays.sort(r);`, tc: 'O(n log n)', sc: 'O(n)', why: 'Ignores that the input is sorted.' },
      { level: 'optimal', name: 'Two pointers', idea: 'Fill from the end that holds the extremes.', code: prog(HEAD, READ, java`
    static long A, B, C;
    static long f(long x) { return A * x * x + B * x + C; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        A = ni(); B = ni(); C = ni();
        long[] x = new long[n], r = new long[n];
        for (int i = 0; i < n; i++) x[i] = ni();
        int i = 0, j = n - 1;
        if (A >= 0) {
            for (int k = n - 1; k >= 0; k--) r[k] = f(x[i]) >= f(x[j]) ? f(x[i++]) : f(x[j--]);
        } else {
            for (int k = 0; k < n; k++) r[k] = f(x[i]) <= f(x[j]) ? f(x[i++]) : f(x[j--]);
        }
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < n; k++) sb.append(r[k]).append(k + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each element is placed once.', gain: 'Linear by using the sorted input.' },
    ],
    edgeCases: ['a = 0: a straight line, and the a ≥ 0 branch still works.', 'Negative a fills from the front.', 'One element.'],
    related: ['a2z-two-sum', 'a2z-merge-sorted-arrays', 'lc-final-prices-with-a-special-discount-in-a-shop'],
  },
  {
    id: 'lc-median-of-a-row-wise-sorted-matrix',
    gist: 'Every row of an r × c matrix is sorted and r·c is odd. Print the median of all values. Here the first line holds r and c (up to 500), then the rows (values 1 to 10⁶).',
    example: '[[1 1 2], [2 3 3], [1 3 4]] → 2. [[1 1 3 3 4]] → 3.',
    intuition: 'Binary search on the value, not the position. For a guess v, count how many entries are at most v; each row answers with its own binary search. The median is the smallest v whose count is more than half of r·c.',
    pattern: { name: 'Binary search on the answer with a counting check', signals: ['Sorted rows but no global order', 'Find the k-th value'] },
    viz: 'binary',
    dryRun: {
      input: '[[1 1 2], [2 3 3], [1 3 4]]',
      steps: [
        { note: 'Need count > 4. Try v = 2: rows give 3, 1, 1 = 5.', state: '5 > 4' },
        { note: 'Try v = 1: rows give 2, 0, 1 = 3. Not enough, so 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Flatten and sort', idea: 'Put everything in one array and sort.', code: java`
// copy all r·c values, sort, take the middle`, tc: 'O(rc log rc)', sc: 'O(rc)', why: 'Fine but ignores the sorted rows, and uses extra memory.' },
      { level: 'optimal', name: 'Value binary search', idea: 'Count entries ≤ v with upper bounds in each row.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni();
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) g[i][j] = ni();
        int need = r * c / 2 + 1, lo = 1, hi = 1_000_000;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            long cnt = 0;
            for (int[] row : g) {
                int a = 0, b = c;
                while (a < b) { int m = (a + b) >>> 1; if (row[m] <= mid) a = m + 1; else b = m; }
                cnt += a;
            }
            if (cnt >= need) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(r · log c · log V)', sc: 'O(1) extra', why: 'About 20 rounds of r binary searches.', gain: 'No sorting of the whole matrix.' },
    ],
    edgeCases: ['One row: its middle.', 'Many duplicates.', 'Need is half plus one, since r·c is odd.'],
    related: ['a2z-matrix-median', 'a2z-search-2d-matrix', 'a2z-kth-two-sorted'],
  },
];
