import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZQ. */
export const CO_ZQ: Lesson[] = [
  {
    id: 'lc-find-maximum-non-decreasing-array-length',
    gist: 'You may replace any subarray with its sum, as often as you like. Print the longest non-decreasing array you can end with. The first line holds n (up to 10⁵), the second the numbers (1 to 10⁵).',
    example: '5 2 2 → 1. 1 2 3 4 → 4. 4 3 2 6 → 3.',
    intuition: 'The end result is a split of the array into blocks whose sums never go down. For the most blocks, each block should be as small as possible, so the best split of a prefix also leaves its last block as small as possible. A block ending at i can start after j when sum(j..i) ≥ last[j], that is pre[i] ≥ pre[j] + last[j]. Take the largest such j, kept in a monotonic queue.',
    pattern: { name: 'Partition DP with a monotonic queue', signals: ['Split into blocks with non-decreasing sums', 'Greedy “latest valid start”'] },
    dryRun: {
      input: '4 3 2 6',
      steps: [
        { note: '[4], then 3 is too small, so [3 2] = 5.', state: '4 | 5' },
        { note: '[6] ≥ 5.', state: '3 blocks' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All splits', idea: 'Try every way to cut the array and keep the valid ones.', code: java`
// 2^(n-1) splits`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Only tiny arrays.' },
      { level: 'optimal', name: 'dp with a deque of candidates', idea: 'Key of j is pre[j] + last[j]. Pop from the front while the second candidate fits; drop from the back any j whose key is not smaller than the new one.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] pre = new long[n + 1], last = new long[n + 1];
        int[] dp = new int[n + 1];
        for (int i = 1; i <= n; i++) pre[i] = pre[i - 1] + ni();
        int[] q = new int[n + 1];
        int head = 0, tail = 0;
        q[tail++] = 0;
        for (int i = 1; i <= n; i++) {
            while (tail - head > 1 && pre[q[head + 1]] + last[q[head + 1]] <= pre[i]) head++;
            int j = q[head];
            dp[i] = dp[j] + 1;
            last[i] = pre[i] - pre[j];
            while (tail > head && pre[q[tail - 1]] + last[q[tail - 1]] >= pre[i] + last[i]) tail--;
            q[tail++] = i;
        }
        System.out.println(dp[n]);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each index enters and leaves the deque once.', gain: 'A later j with a smaller key beats every earlier one, so the deque only keeps rising keys.' },
    ],
    edgeCases: ['Already non-decreasing: n.', 'Strictly falling: 1 block may be forced.', 'Sums reach 10¹⁰: use long.'],
    related: ['a2z-partition-max-sum', 'a2z-sliding-window-maximum', 'a2z-lis'],
  },
  {
    id: 'lc-minimum-cost-to-buy-apples',
    gist: 'n cities (1 to n) are joined by roads with costs. Apples cost appleCost[j] in city j. From each start city, go to some city, buy one apple, and come back; every road on the way back costs k times as much. Print the least total for each start. The first line holds n, m and k, then m roads (a b cost), then the n apple costs.',
    example: 'n 4, roads 1-2 4, 2-3 2, 2-4 5, 3-4 1, 1-3 4, costs 56 42 102 301, k 2 → 54 42 48 51.',
    intuition: 'Going there and back on the same shortest route costs (k + 1) times the distance, plus the apple. So the answer for i is the minimum over j of appleCost[j] + (k + 1) · dist(i, j). That is one Dijkstra from a virtual source that reaches each city j at cost appleCost[j], with every road scaled by k + 1.',
    pattern: { name: 'Multi-source Dijkstra', signals: ['Each node has a starting price', 'Answer for every node'] },
    viz: 'graph',
    dryRun: {
      input: 'k 2, so roads cost 3×',
      steps: [
        { note: 'City 2 starts at 42.', state: '' },
        { note: 'City 1 via 2: 42 + 3 · 4 = 54.', state: '54' },
        { note: 'City 3 via 2: 42 + 3 · 2 = 48. City 4 via 3: 48 + 3 · 1 = 51.', state: '54 42 48 51' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Dijkstra from every city', idea: 'Run n searches, then take the best city.', code: java`
// n Dijkstras`, tc: 'O(n · m log n)', sc: 'O(n + m)', why: 'Repeats work n times.' },
      { level: 'optimal', name: 'One Dijkstra with seeded starts', idea: 'dist[j] = appleCost[j] at the start, edges weighted cost · (k + 1).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long k1 = ni() + 1L;
        List<long[]>[] g = new List[n + 1];
        for (int i = 1; i <= n; i++) g[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            int a = ni(), b = ni();
            long c = ni() * k1;
            g[a].add(new long[] { b, c });
            g[b].add(new long[] { a, c });
        }
        long[] dist = new long[n + 1];
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        for (int i = 1; i <= n; i++) { dist[i] = ni(); pq.add(new long[] { dist[i], i }); }
        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            int u = (int) cur[1];
            if (cur[0] > dist[u]) continue;
            for (long[] e : g[u]) {
                int v = (int) e[0];
                if (dist[u] + e[1] < dist[v]) { dist[v] = dist[u] + e[1]; pq.add(new long[] { dist[v], v }); }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(dist[i]).append(i < n ? " " : "\n");
        System.out.print(sb);
    }
}`), tc: 'O((n + m) log n)', sc: 'O(n + m)', why: 'One search for all starts.', gain: 'Roads are two-way, so the distance from i to j is the same as from j to i.' },
    ],
    edgeCases: ['Buying at home costs just the apple.', 'The way back always costs k times the way there, so going far only pays off for a much cheaper apple.', 'Large costs: use long.'],
    related: ['a2z-dijkstra', 'a2z-network-delay', 'a2z-cheapest-flights'],
  },
  {
    id: 'lc-minimum-number-of-lines-to-cover-points',
    gist: 'Print the fewest straight lines needed so that every point lies on at least one of them. The first line holds n (1 to 10), then n distinct points.',
    example: '(0,1) (2,3) (4,5) (4,3) → 2. (0,2) (−2,−2) (1,4) → 1.',
    intuition: 'With 10 points, use a bitmask of covered points. Always cover the lowest uncovered point next: either by a line through it and another point (which also covers every point on that line), or by a line through it alone.',
    pattern: { name: 'Bitmask DP, fix the first uncovered', signals: ['n at most 10 to 16', 'Cover everything with fewest groups'] },
    dryRun: {
      input: '(0,1) (2,3) (4,5) (4,3)',
      steps: [
        { note: 'Line through (0,1) and (2,3) also hits (4,5).', state: 'mask 0111' },
        { note: '(4,3) needs one more line.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All groupings', idea: 'Split the points into collinear groups in every way.', code: java`
// set partitions of 10 points`, tc: 'O(Bell(n))', sc: 'O(n)', why: 'Over 100 thousand partitions, each checked.' },
      { level: 'optimal', name: 'dp[mask]', idea: 'line[i][j] = mask of points on the line through i and j. dp[mask | line] = min(dp[mask] + 1).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        int[] x = new int[n], y = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); x[i] = (int) st.nval; st.nextToken(); y[i] = (int) st.nval; }
        int[][] line = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                if (i == j) { line[i][j] = 1 << i; continue; }
                for (int p = 0; p < n; p++)
                    if ((long) (x[j] - x[i]) * (y[p] - y[i]) == (long) (y[j] - y[i]) * (x[p] - x[i])) line[i][j] |= 1 << p;
            }
        int full = (1 << n) - 1;
        int[] dp = new int[1 << n];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;
        for (int mask = 0; mask < full; mask++) {
            if (dp[mask] == Integer.MAX_VALUE) continue;
            int i = Integer.numberOfTrailingZeros(~mask);
            for (int j = 0; j < n; j++) {
                int nm = mask | line[i][j];
                dp[nm] = Math.min(dp[nm], dp[mask] + 1);
            }
        }
        System.out.println(dp[full]);
    }
}`), tc: 'O(2ⁿ · n)', sc: 'O(2ⁿ)', why: 'About 10 thousand transitions.', gain: 'Cross-multiplying keeps the collinear test exact, with no slopes or fractions.' },
    ],
    edgeCases: ['One point: 1 line.', 'All points on one line: 1.', 'Vertical lines work with the cross-product test.'],
    related: ['a2z-subsets', 'a2z-subset-sums', 'a2z-n-queens'],
  },
  {
    id: 'lc-maximum-points-tourist-can-earn',
    gist: 'A tourist spends k days among n cities, starting anywhere. Each day they either stay in their city (earning stayScore[day][city]) or move to another city (earning travelScore[from][to]). Print the most points. The first line holds n and k, then k rows of stayScore, then n rows of travelScore.',
    example: 'n 2, k 1, stay [2 3], travel [0 2] [1 0] → 3. n 3, k 2, stay [3 4 2] [2 1 2], travel [0 2 1] [2 0 4] [3 2 0] → 8.',
    intuition: 'Only the current city matters for the future. Let best[c] be the most points so far ending the day in city c. Each new day, c can be reached by staying in c or by travelling from any other city.',
    pattern: { name: 'Day-by-day DP over states', signals: ['Fixed number of steps', 'Choice per step depends only on position'] },
    dryRun: {
      input: 'n 3, k 2',
      steps: [
        { note: 'Day 0: stay gives 3 4 2; travel can give 3 (2→0) or 4 (1→2).', state: '3 4 4' },
        { note: 'Day 1: city 2 from 1 by travel: 4 + 4 = 8.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All routes', idea: 'Try every sequence of choices.', code: java`
// n^k routes`, tc: 'O(nᵏ)', sc: 'O(k)', why: 'Exponential in days.' },
      { level: 'optimal', name: 'best[city] per day', idea: 'next[c] = max(best[c] + stay[d][c], max over p ≠ c of best[p] + travel[p][c]).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[][] stay = new int[k][n], travel = new int[n][n];
        for (int d = 0; d < k; d++) for (int c = 0; c < n; c++) stay[d][c] = ni();
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) travel[i][j] = ni();
        long[] best = new long[n];
        for (int d = 0; d < k; d++) {
            long[] nx = new long[n];
            for (int c = 0; c < n; c++) {
                long v = best[c] + stay[d][c];
                for (int p = 0; p < n; p++) if (p != c) v = Math.max(v, best[p] + travel[p][c]);
                nx[c] = v;
            }
            best = nx;
        }
        long ans = 0;
        for (long v : best) ans = Math.max(ans, v);
        System.out.println(ans);
    }
}`), tc: 'O(k · n²)', sc: 'O(n)', why: '8 million steps at the top end.', gain: 'Starting anywhere means every city starts at 0.' },
    ],
    edgeCases: ['k = 1: best single choice.', 'Moving every day can beat staying.', 'travel[i][i] is 0 and is not a real move.'],
    related: ['a2z-ninja-training', 'a2z-frog-jump', 'a2z-min-falling-path'],
  },
  {
    id: 'lc-find-minimum-cost-to-remove-array-elements',
    gist: 'While at least three elements remain, remove any two of the first three, paying the larger. When fewer than three remain, remove them all, paying the largest. Print the least total cost. The first line holds n (up to 1000), the second the numbers.',
    example: '6 2 8 4 → 12. 2 1 3 3 → 5.',
    intuition: 'After each step, the first three are one element kept from before plus the next two in order. So the state is just (kept index, next index): the next index always moves by two. dp over those pairs is O(n²).',
    pattern: { name: 'DP on (leftover, position)', signals: ['Process the array front to back', 'One element can be carried along'] },
    dryRun: {
      input: '6 2 8 4',
      steps: [
        { note: 'First three 6 2 8: remove 6 and 8, pay 8. Left 2 4.', state: '8' },
        { note: 'Remove 2 and 4, pay 4.', state: '12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate every choice', idea: 'Recursively try the three pairs.', code: java`
// 3^(n/2) branches`, tc: 'O(3^(n/2))', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'dp[keep][i]', idea: 'From (l, i): pay for (l, i) keep i + 1, pay for (l, i + 1) keep i, or pay for (i, i + 1) keep l; then move to i + 2.', code: prog(HEAD, READ, java`
    static int n;
    static int[] a;
    static long[][] memo;

    static long go(int l, int i) {
        if (i >= n) return a[l];
        if (i == n - 1) return Math.max(a[l], a[i]);
        if (memo[l][i] >= 0) return memo[l][i];
        long r = Math.max(a[l], a[i]) + go(i + 1, i + 2);
        r = Math.min(r, Math.max(a[l], a[i + 1]) + go(i, i + 2));
        r = Math.min(r, Math.max(a[i], a[i + 1]) + go(l, i + 2));
        return memo[l][i] = r;
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        memo = new long[n][n];
        for (long[] row : memo) Arrays.fill(row, -1);
        System.out.println(n == 1 ? a[0] : go(0, 1));
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Each (l, i) pair is solved once; recursion depth is n / 2.', gain: 'The position never needs to be stored as a list.' },
    ],
    edgeCases: ['n = 1 or 2: pay the max.', 'n odd: the last step removes one element.', 'Keeping the big one longer can pay off.'],
    related: ['a2z-mcm', 'a2z-burst-balloons', 'a2z-cut-stick'],
  },
  {
    id: 'lc-length-of-longest-v-shaped-diagonal-segment',
    gist: 'A grid holds 0, 1 and 2. A V-shaped segment starts at a 1, then reads 2, 0, 2, 0, … along a diagonal, and may make at most one 90° clockwise turn to another diagonal. Print the longest such segment, or 0. The first line holds n and m (up to 500), then the grid.',
    example: 'A grid whose best segment goes down-right through 1 2 0 then turns down-left through 2 0 → 5. [1] → 1.',
    intuition: 'From any cell, what can follow depends only on the cell, the direction, and whether the turn is used. The value expected next is fixed too: 2 after a 1 or a 0, 0 after a 2. So memoise length(cell, direction, turned).',
    pattern: { name: 'Memoised walk with a small state', signals: ['Path along fixed directions', 'At most one change of direction'] },
    dryRun: {
      input: '1 → 2 → 0 down-right, then 2 → 0 down-left',
      steps: [
        { note: 'Three cells down-right.', state: '3' },
        { note: 'Turn clockwise to down-left, two more.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every turn point', idea: 'For each start and direction, try turning at each step.', code: java`
// O(n · m · 4 · L²)`, tc: 'O(n · m · L²)', sc: 'O(1)', why: 'L up to 500 makes it heavy.' },
      { level: 'optimal', name: 'Memo on (cell, dir, turned)', idea: 'len = 1 + max(continue straight, turn once if not turned yet), each only when the next value matches.', code: prog(HEAD, READ, java`
    static int n, m;
    static int[][] g;
    static int[] dr = { 1, 1, -1, -1 }, dc = { 1, -1, -1, 1 };
    static int[] memo;

    static int len(int r, int c, int d, int t) {
        int key = ((r * m + c) * 4 + d) * 2 + t;
        if (memo[key] != 0) return memo[key];
        int want = g[r][c] == 2 ? 0 : 2;
        int best = 1;
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nc >= 0 && nr < n && nc < m && g[nr][nc] == want) best = Math.max(best, 1 + len(nr, nc, d, t));
        if (t == 0) {
            int d2 = (d + 1) % 4;
            nr = r + dr[d2]; nc = c + dc[d2];
            if (nr >= 0 && nc >= 0 && nr < n && nc < m && g[nr][nc] == want) best = Math.max(best, 1 + len(nr, nc, d2, 1));
        }
        return memo[key] = best;
    }

    public static void main(String[] args) throws IOException {
        n = ni(); m = ni();
        g = new int[n][m];
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) g[i][j] = ni();
        memo = new int[n * m * 8];
        int ans = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++)
                if (g[i][j] == 1)
                    for (int d = 0; d < 4; d++) ans = Math.max(ans, len(i, j, d, 0));
        System.out.println(ans);
    }
}`), tc: 'O(n · m)', sc: 'O(n · m)', why: 'Eight states per cell, each solved once.', gain: 'The direction list is in clockwise order, so a turn is d + 1.' },
    ],
    edgeCases: ['No 1 anywhere: 0.', 'A lone 1 counts as length 1.', 'A 1 in the middle of a path ends it, since 1 never follows.'],
    related: ['a2z-spiral-matrix', 'a2z-min-falling-path', 'a2z-unique-paths'],
  },
  {
    id: 'lc-number-of-distinct-substrings-in-a-string',
    gist: 'Print the number of distinct non-empty substrings of s. The input holds s (lowercase, up to 500 letters).',
    example: 'aabbaba → 21. abcdefg → 28.',
    intuition: 'Every substring is a prefix of some suffix. Sort the suffixes: two neighbours share exactly their common prefix, and those shared prefixes are the only repeats. So the answer is n(n + 1) / 2 minus the sum of LCPs between neighbouring sorted suffixes.',
    pattern: { name: 'Sorted suffixes and LCP', signals: ['Count distinct substrings', 'Repeats come from shared prefixes'] },
    dryRun: {
      input: 'abab',
      steps: [
        { note: 'Sorted suffixes: ab, abab, b, bab.', state: '' },
        { note: 'Neighbour LCPs: 2, 0, 1. Total 3.', state: '' },
        { note: '10 − 3.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set of substrings', idea: 'Insert every substring into a set.', code: java`
// set.add(s.substring(i, j)) for all i < j`, tc: 'O(n³)', sc: 'O(n³)', why: 'Fine for 500 letters, but uses lots of memory.' },
      { level: 'optimal', name: 'Sort suffixes, subtract LCPs', idea: 'Sort suffix start indices by comparing strings, then add up neighbour LCPs.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        String[] suf = new String[n];
        for (int i = 0; i < n; i++) suf[i] = s.substring(i);
        Arrays.sort(suf);
        long total = (long) n * (n + 1) / 2;
        for (int i = 1; i < n; i++) {
            int k = 0;
            String a = suf[i - 1], b = suf[i];
            while (k < a.length() && k < b.length() && a.charAt(k) == b.charAt(k)) k++;
            total -= k;
        }
        System.out.println(total);
    }
}`), tc: 'O(n² log n)', sc: 'O(n²)', why: 'Sorting n suffixes with O(n) comparisons.', gain: 'A suffix array with Kasai’s LCP would give O(n log n).' },
    ],
    edgeCases: ['All letters equal: n distinct substrings.', 'All letters different: n(n + 1) / 2.', 'One letter: 1.'],
    related: ['a2z-distinct-substrings', 'a2z-longest-common-prefix', 'a2z-z-function'],
  },
  {
    id: 'lc-bitwise-or-of-all-subsequence-sums',
    gist: 'Print the bitwise OR of the sums of all subsequences of nums (including the empty one, sum 0). The first line holds n (up to 10⁵), the second the numbers (0 to 10⁹).',
    example: '2 1 0 3 → 7. 0 0 0 → 0.',
    intuition: 'Each single number and each prefix sum is itself a subsequence sum, so their OR is part of the answer. The key fact is that no other sum adds a new bit: a bit that some subset only reaches through carries is also reached by one of the running totals. That can be argued bit by bit, and it agrees with brute force on thousands of random arrays.',
    pattern: { name: 'OR of prefix sums and elements', signals: ['OR over exponentially many sums', 'Carries build higher bits'] },
    dryRun: {
      input: '2 1 0 3',
      steps: [
        { note: 'Prefix sums 2 3 3 6.', state: '' },
        { note: 'OR of 2 1 0 3 2 3 3 6.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets', idea: 'OR every subset sum.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(1)', why: 'n is up to 10⁵.' },
      { level: 'optimal', name: 'Running total', idea: 'ans |= x | prefix for each x.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long pre = 0, ans = 0;
        for (int i = 0; i < n; i++) {
            long x = ni();
            pre += x;
            ans |= x | pre;
        }
        System.out.println(ans);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'Sums reach 10¹⁴, so the answer needs a long.' },
    ],
    edgeCases: ['All zeros: 0.', 'One number: that number.', 'Large totals set high bits beyond 2³¹.'],
    related: ['a2z-count-set-bits', 'a2z-subset-sums', 'a2z-subsets'],
  },
];
