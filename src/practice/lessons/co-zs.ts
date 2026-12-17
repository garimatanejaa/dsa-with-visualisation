import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZS. */
export const CO_ZS: Lesson[] = [
  {
    id: 'lc-contain-virus',
    gist: 'A grid holds infected cells (1) and clean cells (0). Each night you may wall off one infected region: the one that threatens the most clean cells. Then every other region spreads into all its neighbouring clean cells. Print the total number of walls built. Input: m n, then the grid (up to 50 × 50).',
    example: 'Rows 01000001, 01000001, 00000001, 00000000 → 10. A 3 × 3 ring of 1s around a 0 → 4.',
    intuition: 'There is no clever shortcut: the rules describe a simulation, and the grid is small. Each round, flood-fill every live region and record two numbers: how many distinct clean cells it touches (its threat) and how many wall segments it would need (one per infected–clean edge). Wall off the most dangerous region, then let the rest spread.',
    pattern: { name: 'Round-by-round flood fill', signals: ['The rules say what happens each day', 'Grid is small, so rescanning each round is fine'] },
    viz: 'traversal',
    dryRun: {
      input: 'Two regions: A threatens 5 cells (needs 7 walls), B threatens 3',
      steps: [
        { note: 'Round 1: A is the bigger threat. Build its 7 walls and mark A as sealed (2).', state: 'walls 7' },
        { note: 'B spreads into its 3 neighbours.', state: 'B grows' },
        { note: 'Round 2: B is the only live region. Wall it.', state: 'walls 7 + B’s walls' },
        { note: 'No live region is left, so stop.', state: 'done' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Re-simulate per cell', idea: 'Spread one cell at a time and recount threats after each.', code: java`
// far more scanning than needed`, tc: 'O((mn)³)', sc: 'O(mn)', why: 'Recounting after every single cell repeats the same work.' },
      { level: 'optimal', name: 'One flood fill per round', idea: 'Each round: label regions, collect each region’s threatened cells as a set and count its walls, seal the worst, spread the rest.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int m = (int) st.nval;
        st.nextToken(); int n = (int) st.nval;
        int[][] g = new int[m][n];
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) { st.nextToken(); g[i][j] = (int) st.nval; }
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        long total = 0;
        while (true) {
            boolean[][] seen = new boolean[m][n];
            List<List<int[]>> regions = new ArrayList<>();
            List<Set<Integer>> threats = new ArrayList<>();
            List<Integer> walls = new ArrayList<>();
            for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) {
                if (g[i][j] != 1 || seen[i][j]) continue;
                List<int[]> cells = new ArrayList<>();
                Set<Integer> th = new HashSet<>();
                int w = 0;
                ArrayDeque<int[]> q = new ArrayDeque<>();
                q.add(new int[] {i, j}); seen[i][j] = true;
                while (!q.isEmpty()) {
                    int[] c = q.poll();
                    cells.add(c);
                    for (int d = 0; d < 4; d++) {
                        int r = c[0] + dr[d], cc = c[1] + dc[d];
                        if (r < 0 || cc < 0 || r >= m || cc >= n) continue;
                        if (g[r][cc] == 0) { th.add(r * n + cc); w++; }
                        else if (g[r][cc] == 1 && !seen[r][cc]) { seen[r][cc] = true; q.add(new int[] {r, cc}); }
                    }
                }
                regions.add(cells); threats.add(th); walls.add(w);
            }
            int best = -1;
            for (int k = 0; k < regions.size(); k++)
                if (threats.get(k).size() > 0 && (best < 0 || threats.get(k).size() > threats.get(best).size())) best = k;
            if (best < 0) break;
            total += walls.get(best);
            for (int[] c : regions.get(best)) g[c[0]][c[1]] = 2;
            for (int k = 0; k < regions.size(); k++) {
                if (k == best) continue;
                for (int x : threats.get(k)) g[x / n][x % n] = 1;
            }
        }
        System.out.println(total);
    }
}`), tc: 'O((mn)²) in the worst case', sc: 'O(mn)', why: 'Each round is one pass over the grid, and there are at most as many rounds as regions.', gain: 'Every region is measured once per round instead of after every single change.' },
    ],
    edgeCases: ['No infected cell at all: 0 walls.', 'A region whose neighbours are all sealed or infected threatens nothing and is ignored.', 'Threat counts distinct cells, but walls count edges, so one clean cell can need two walls.'],
    related: ['a2z-number-of-islands', 'a2z-flood-fill', 'a2z-rotting-oranges'],
  },
  {
    id: 'lc-maximum-number-of-subsequences-after-one-inserting',
    gist: 'Given an uppercase string s, you may insert at most one uppercase letter anywhere. Print the largest possible number of subsequences equal to "LCT". Length up to 10⁵.',
    example: '"LMCT" → 2 (insert L at the start). "LCCT" → 4 (insert L at the start, or T at the end). "L" → 0.',
    intuition: 'Only three inserts can help: an L, a C or a T. An L does best at the very front, because then every "CT" pair after it gains a new L. A T does best at the very end, gaining one per "LC" pair. A C goes between an L and a T, so at position i it adds (Ls before i) × (Ts after i), and you try every i.',
    pattern: { name: 'Prefix and suffix counts', signals: ['Count fixed-length subsequences', 'One small change to the string'] },
    dryRun: {
      input: 's = "LMCT"',
      steps: [
        { note: 'Base "LCT" count = 1. "CT" pairs = 1, "LC" pairs = 1.', state: 'base 1' },
        { note: 'Best C slot: before M or after M, 1 L before × 1 T after = 1.', state: 'gain 1' },
        { note: 'Every option gains 1, so the answer is 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every insert', idea: 'Try each of 3 letters at each of n + 1 spots and recount.', code: java`
// 3(n+1) recounts of O(n)`, tc: 'O(n²)', sc: 'O(n)', why: '3 · 10¹⁰ steps at n = 10⁵.' },
      { level: 'optimal', name: 'Three gains from prefix counts', idea: 'One pass counts L, LC and LCT. Another counts CT pairs. Then scan the gaps for the best C.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        long l = 0, lc = 0, lct = 0;
        for (int i = 0; i < n; i++) {
            char c = s.charAt(i);
            if (c == 'L') l++;
            else if (c == 'C') lc += l;
            else if (c == 'T') lct += lc;
        }
        long t = 0, ct = 0;
        for (int i = n - 1; i >= 0; i--) {
            char c = s.charAt(i);
            if (c == 'T') t++;
            else if (c == 'C') ct += t;
        }
        long bestC = 0, ls = 0, ts = t;
        for (int i = 0; i <= n; i++) {
            bestC = Math.max(bestC, ls * ts);
            if (i < n) {
                if (s.charAt(i) == 'L') ls++;
                if (s.charAt(i) == 'T') ts--;
            }
        }
        System.out.println(lct + Math.max(bestC, Math.max(lc, ct)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each kind of insert has one best spot, or a gain you can scan for.', gain: 'Turns 3(n + 1) recounts into three linear passes.' },
    ],
    edgeCases: ['No useful insert: the gain is 0 and the answer is the base count.', 'Counts reach about 10¹⁵, so use long.', 'Letters other than L, C and T only sit in the way.'],
    related: ['a2z-count-subseq-sum-k', 'a2z-distinct-subsequences', 'a2z-subarray-sum-k'],
  },
  {
    id: 'lc-count-islands-with-total-value-divisible-by-k',
    gist: 'A grid holds non-negative numbers. An island is a 4-connected group of positive cells. Print how many islands have a total value divisible by k. Input: m n k, then the grid (up to 1000 × 1000 cells in total area 10⁵).',
    example: 'Grid [[0,2,1,0,0],[0,5,0,0,5],[0,0,1,0,0],[0,1,4,7,0],[0,2,0,0,8]], k 5 → 2. Grid [[3,0,3,0],[0,3,0,3],[3,0,3,0]], k 3 → 6.',
    intuition: 'This is “number of islands” with one extra number to carry. While a flood fill walks an island, add up its values; when it ends, test the sum against k.',
    pattern: { name: 'Flood fill with a running total', signals: ['Connected groups of cells', 'A property of each whole group'] },
    viz: 'traversal',
    dryRun: {
      input: 'First example, k 5',
      steps: [
        { note: 'Island {2, 1, 5}: sum 8, not divisible.', state: '0' },
        { note: 'Island {5} on the right: 5 is divisible.', state: '1' },
        { note: 'Island {1, 1, 4, 7, 2}: sum 15, divisible.', state: '2' },
        { note: 'Island {8}: no. Answer 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Label, then sum per label', idea: 'Label every cell with its island id, then add values per id in a second pass.', code: java`
// two passes and a map of sums`, tc: 'O(mn)', sc: 'O(mn)', why: 'Fine, but it keeps a label grid you do not need.' },
      { level: 'optimal', name: 'Sum during the fill', idea: 'Iterative BFS from each unseen positive cell, adding values as cells are taken off the queue.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        long k = ni();
        int[] g = new int[m * n];
        for (int i = 0; i < m * n; i++) g[i] = ni();
        boolean[] seen = new boolean[m * n];
        int[] q = new int[m * n];
        int count = 0;
        for (int s = 0; s < m * n; s++) {
            if (g[s] <= 0 || seen[s]) continue;
            int h = 0, t = 0;
            q[t++] = s; seen[s] = true;
            long sum = 0;
            while (h < t) {
                int c = q[h++];
                sum += g[c];
                int r = c / n, cc = c % n;
                if (r > 0 && g[c - n] > 0 && !seen[c - n]) { seen[c - n] = true; q[t++] = c - n; }
                if (r < m - 1 && g[c + n] > 0 && !seen[c + n]) { seen[c + n] = true; q[t++] = c + n; }
                if (cc > 0 && g[c - 1] > 0 && !seen[c - 1]) { seen[c - 1] = true; q[t++] = c - 1; }
                if (cc < n - 1 && g[c + 1] > 0 && !seen[c + 1]) { seen[c + 1] = true; q[t++] = c + 1; }
            }
            if (sum % k == 0) count++;
        }
        System.out.println(count);
    }
}`), tc: 'O(mn)', sc: 'O(mn)', why: 'Every cell is visited once, and the sum rides along with the fill.', gain: 'No second pass and no label grid.' },
    ],
    edgeCases: ['A one-cell island counts if its value is divisible.', 'Sums can pass 2³¹, so use long.', 'An iterative fill avoids a stack overflow on one huge island.'],
    related: ['a2z-number-of-islands', 'a2z-flood-fill', 'a2z-distinct-islands'],
  },
  {
    id: 'lc-pour-water',
    gist: 'Terrain heights stand in a row. V drops of water fall one at a time at index K. A drop first rolls left if that lets it end lower, else right if that lets it end lower, else it stays at K. Print the final water-plus-terrain heights. n up to 100, V up to 2000.',
    example: 'heights 2 1 1 2 1 2 2, V 4, K 3 → 2 2 2 3 2 2 2. heights 1 2 3 4, V 2, K 2 → 2 3 3 4.',
    intuition: 'Follow one drop. Going left, it can keep moving while the next level is not higher. Along that walk, the best spot is the first place where the level is lowest seen so far, since the drop settles there. If no spot to the left is strictly lower than K, try the same walk to the right. If neither helps, it stays.',
    pattern: { name: 'Simulate each drop', signals: ['Small sizes', 'A precise rule for one unit at a time'] },
    dryRun: {
      input: 'heights 2 1 1 2 1 2 2, K 3',
      steps: [
        { note: 'Drop 1: walk left 2 → 1 → 1. The first 1 (index 2) is the lowest, so fill it.', state: '2 1 2 2 1 2 2' },
        { note: 'Drop 2: left walk reaches index 1 (level 1). Fill it.', state: '2 2 2 2 1 2 2' },
        { note: 'Drop 3: left is flat, no lower spot. Right: index 4 is lower. Fill it.', state: '2 2 2 2 2 2 2' },
        { note: 'Drop 4: nowhere lower, so it stays at K.', state: '2 2 2 3 2 2 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Move the drop step by step', idea: 'Let the drop move one cell at a time and check where it can go next.', code: java`
// same walk, one cell per check`, tc: 'O(V · n)', sc: 'O(1)', why: 'Same cost but easy to get the tie rules wrong.' },
      { level: 'optimal', name: 'Two directed walks per drop', idea: 'Walk left while the next level is not higher, keeping the first strictly lower spot. If none, do the same to the right.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), v = ni(), k = ni();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = ni();
        while (v-- > 0) {
            int best = k;
            for (int d = -1; d <= 1; d += 2) {
                int i = k;
                while (i + d >= 0 && i + d < n && h[i + d] <= h[i]) {
                    if (h[i + d] < h[i]) best = i + d;
                    i += d;
                }
                if (best != k) break;
            }
            h[best]++;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(h[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(V · n)', sc: 'O(1)', why: 'Each drop walks at most n cells each way.', gain: 'The “first strictly lower” rule picks exactly where the drop settles.' },
    ],
    edgeCases: ['Water past the ends is not modelled: the walk stops at the edge.', 'Flat ground: a drop only moves for a strictly lower spot.', 'Left always wins a tie with right.'],
    related: ['a2z-trapping-rain-water', 'a2z-next-greater-element', 'a2z-largest-rectangle-histogram'],
  },
  {
    id: 'lc-minimum-cost-of-a-path-with-special-roads',
    gist: 'You walk on a plane from start to target, paying the Manhattan distance for any move. There are also up to 200 one-way special roads, each from (x1, y1) to (x2, y2) at a fixed cost. Print the cheapest total. Input: sx sy tx ty, then r, then r roads x1 y1 x2 y2 cost.',
    example: 'start (1,1), target (4,5), roads (1,2)→(3,3) cost 2 and (3,4)→(4,5) cost 1 → 5.',
    intuition: 'Only a few points matter: the start and each road’s end. From any of them you either walk straight to the target, or walk to some road’s start and take it. So run Dijkstra on these r + 1 points, where the edge to road j’s end costs the walk to its start plus its cost.',
    pattern: { name: 'Dijkstra on key points', signals: ['Free movement with a metric', 'A few shortcuts'] },
    dryRun: {
      input: 'roads A: (1,2)→(3,3) cost 2, B: (3,4)→(4,5) cost 1',
      steps: [
        { note: 'From start (1,1): reach A’s end for 1 + 2 = 3. Reach B’s end for 5 + 1 = 6.', state: 'A 3, B 6' },
        { note: 'Settle A’s end (3,3). Through it, B’s end costs 3 + 1 + 1 = 5.', state: 'B 5' },
        { note: 'Target from B’s end costs 5 + 0.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Floyd–Warshall on key points', idea: 'All-pairs shortest paths over start, target and road ends.', code: java`
// O(r³)`, tc: 'O(r³)', sc: 'O(r²)', why: 'Fine at r = 200, but computes much more than one source.' },
      { level: 'optimal', name: 'Dense Dijkstra', idea: 'Points are the start and each road end. Repeatedly settle the closest unsettled point and relax every road through it.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int sx = ni(), sy = ni(), tx = ni(), ty = ni();
        int r = ni();
        int[][] rd = new int[r][5];
        for (int i = 0; i < r; i++) for (int j = 0; j < 5; j++) rd[i][j] = ni();
        int p = r + 1;
        long[] px = new long[p], py = new long[p], dist = new long[p];
        px[0] = sx; py[0] = sy;
        for (int i = 0; i < r; i++) { px[i + 1] = rd[i][2]; py[i + 1] = rd[i][3]; }
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[0] = 0;
        boolean[] done = new boolean[p];
        long ans = Math.abs(tx - sx) + Math.abs(ty - sy);
        for (int it = 0; it < p; it++) {
            int u = -1;
            for (int i = 0; i < p; i++) if (!done[i] && dist[i] != Long.MAX_VALUE && (u < 0 || dist[i] < dist[u])) u = i;
            if (u < 0) break;
            done[u] = true;
            ans = Math.min(ans, dist[u] + Math.abs(tx - px[u]) + Math.abs(ty - py[u]));
            for (int j = 0; j < r; j++) {
                long c = dist[u] + Math.abs(rd[j][0] - px[u]) + Math.abs(rd[j][1] - py[u]) + rd[j][4];
                if (c < dist[j + 1]) dist[j + 1] = c;
            }
        }
        System.out.println(ans);
    }
}`), tc: 'O(r²)', sc: 'O(r)', why: 'With every pair connected, the array version of Dijkstra beats a heap.', gain: 'One source only, and no wasted all-pairs work.' },
    ],
    edgeCases: ['A road can cost more than walking: Dijkstra simply ignores it.', 'Roads are one-way.', 'With no roads the answer is the plain Manhattan distance.'],
    related: ['a2z-dijkstra', 'a2z-floyd-warshall', 'a2z-shortest-path-binary-matrix'],
  },
  {
    id: 'lc-ip-to-cidr',
    gist: 'Given a starting IPv4 address and a count n, print the fewest CIDR blocks that cover exactly the n addresses from the start, one per line in order. A block "a.b.c.d/p" covers the 2^(32−p) addresses that share its first p bits.',
    example: '255.0.0.7, n 10 → 255.0.0.7/32, 255.0.0.8/29, 255.0.0.16/32.',
    intuition: 'Treat the address as a 32-bit number x. A block starting at x can be as big as the lowest set bit of x allows, because the block must start on a multiple of its size. Take the biggest such block that does not overshoot n, then move on. Greedy is right because a smaller block now never lets a later block grow.',
    pattern: { name: 'Lowest set bit greedy', signals: ['Ranges of size 2^k', 'Aligned to their size'] },
    dryRun: {
      input: 'x = …0.7, n = 10',
      steps: [
        { note: '7 is odd, so the block is size 1: /32.', state: 'x 8, n 9' },
        { note: 'Lowest bit of 8 is 8, and 8 ≤ 9: block /29.', state: 'x 16, n 1' },
        { note: 'Lowest bit of 16 is 16 > 1, shrink to 1: /32.', state: 'done' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'One address per block', idea: 'Emit /32 for each address.', code: java`
// n blocks, not the fewest`, tc: 'O(n)', sc: 'O(1)', why: 'Correct coverage but not minimal.' },
      { level: 'optimal', name: 'Biggest aligned block each time', idea: 'step = x & −x (or 2³² for x = 0), halve while step > n, print, advance.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] p = br.readLine().trim().split("\\.");
        long x = 0;
        for (String part : p) x = x * 256 + Long.parseLong(part);
        long n = Long.parseLong(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (n > 0) {
            long step = x == 0 ? 1L << 32 : x & -x;
            while (step > n) step >>= 1;
            int bits = 63 - Long.numberOfLeadingZeros(step);
            sb.append(x >> 24 & 255).append('.').append(x >> 16 & 255).append('.')
              .append(x >> 8 & 255).append('.').append(x & 255).append('/').append(32 - bits).append('\n');
            x += step;
            n -= step;
        }
        System.out.print(sb);
    }
}`), tc: 'O(log n · 32)', sc: 'O(1)', why: 'Each block at least keeps pace with the alignment, so there are O(32) blocks.', gain: 'Fewest blocks, as the problem asks.' },
    ],
    edgeCases: ['Address 0.0.0.0 has no set bit: allow a block up to 2³².', 'Use long so x + step does not overflow.', 'n = 1 gives a single /32.'],
    related: ['a2z-count-set-bits', 'a2z-power-of-two', 'a2z-binary-search'],
  },
  {
    id: 'lc-find-minimum-time-to-reach-last-room-i',
    gist: 'An n × m grid of rooms gives moveTime[i][j], the earliest second you may start moving into that room. You start in the top-left at time 0, and each move to a side neighbour takes 1 second. Print the earliest time you reach the bottom-right. n, m up to 50.',
    example: '[[0,4],[4,4]] → 6. [[0,0,0],[0,0,0]] → 3. [[0,1],[1,2]] → 3.',
    intuition: 'Arriving at a neighbour v from u at time t costs max(t, moveTime[v]) + 1: you may have to wait. Waiting earlier never helps later, so arriving sooner is always at least as good. That makes plain Dijkstra correct with this edge rule.',
    pattern: { name: 'Dijkstra with waiting', signals: ['Edges open at a given time', 'Earlier arrival is never worse'] },
    viz: 'graph',
    dryRun: {
      input: '[[0,4],[4,4]]',
      steps: [
        { note: 'Start (0,0) at 0. Right neighbour opens at 4: arrive 5. Down: arrive 5.', state: 'd(0,1) 5, d(1,0) 5' },
        { note: 'From (0,1) at 5: (1,1) opens at 4, so arrive 6.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Bellman–Ford style relaxing', idea: 'Relax every edge until nothing changes.', code: java`
// O(V · E)`, tc: 'O((nm)²)', sc: 'O(nm)', why: 'Works but repeats far more relaxations than needed.' },
      { level: 'optimal', name: 'Dijkstra on the grid', idea: 'Pop the earliest room, push neighbours with max(t, moveTime) + 1.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] mt = new int[n][m];
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) mt[i][j] = ni();
        long[][] d = new long[n][m];
        for (long[] row : d) Arrays.fill(row, Long.MAX_VALUE);
        d[0][0] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        pq.add(new long[] {0, 0, 0});
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (!pq.isEmpty()) {
            long[] c = pq.poll();
            int r = (int) c[1], cc = (int) c[2];
            if (c[0] > d[r][cc]) continue;
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = cc + dc[k];
                if (nr < 0 || nc < 0 || nr >= n || nc >= m) continue;
                long t = Math.max(c[0], mt[nr][nc]) + 1;
                if (t < d[nr][nc]) { d[nr][nc] = t; pq.add(new long[] {t, nr, nc}); }
            }
        }
        System.out.println(d[n - 1][m - 1]);
    }
}`), tc: 'O(nm log(nm))', sc: 'O(nm)', why: 'Each room is settled once with a heap.', gain: 'The waiting rule keeps edges “monotone”, so Dijkstra is still exact.' },
    ],
    edgeCases: ['moveTime of the start cell does not matter: you are already there.', 'Times can reach about 10⁹, so use long.', 'A 1 × 1 grid is just 0.'],
    related: ['a2z-dijkstra', 'a2z-shortest-path-binary-matrix', 'a2z-min-effort-path'],
  },
  {
    id: 'lc-maximum-frequency-score-of-a-subarray',
    gist: 'The frequency score of an array is the sum, over each distinct value v, of v raised to its count, taken modulo 10⁹ + 7. Print the largest score among all windows of length k. n up to 10⁵, values up to 10⁶.',
    example: 'nums 1 1 1 2 1 2, k 3 → 5 (window 1 2 1 scores 1² + 2¹ = 3, window 2 1 2 scores 2² + 1 = 5). nums 1 1 1 1 1 1, k 4 → 1.',
    intuition: 'Sliding the window changes only two counts: the value entering and the value leaving. When v’s count goes from c to c + 1, the score loses v^c and gains v^(c+1). So keep a count map and update the score with two fast powers per step. Note the maximum is taken over the values after the modulo.',
    pattern: { name: 'Fixed window with incremental score', signals: ['Window of fixed length', 'Score is a sum over values'] },
    viz: 'window',
    dryRun: {
      input: 'nums 1 1 1 2 1 2, k 3',
      steps: [
        { note: 'Window 1 1 1: count(1) = 3, score 1.', state: 'best 1' },
        { note: 'Slide to 1 1 2: 1’s count 3 → 2 (score stays 1), add 2: score 3.', state: 'best 3' },
        { note: 'Slide to 1 2 1 and then 2 1 2: 2’s count becomes 2, score 4 + 1 = 5.', state: 'best 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recount each window', idea: 'Build counts and powers fresh for every window.', code: java`
// O(n · k)`, tc: 'O(n · k)', sc: 'O(k)', why: '10¹⁰ steps when k is about n / 2.' },
      { level: 'optimal', name: 'Two updates per slide', idea: 'For each change of a count, subtract the old power and add the new one.', code: prog(HEAD, READ, java`
    static final long MOD = 1_000_000_007L;

    static long pw(long b, long e) {
        long r = 1;
        b %= MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    static HashMap<Integer, Integer> cnt = new HashMap<>();
    static long score = 0;

    static void change(int v, int delta) {
        int c = cnt.getOrDefault(v, 0);
        if (c > 0) score = (score - pw(v, c) + MOD) % MOD;
        c += delta;
        if (c > 0) { score = (score + pw(v, c)) % MOD; cnt.put(v, c); } else cnt.remove(v);
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long best = 0;
        for (int i = 0; i < n; i++) {
            change(a[i], 1);
            if (i >= k) change(a[i - k], -1);
            if (i >= k - 1) best = Math.max(best, score);
        }
        System.out.println(best);
    }
}`), tc: 'O(n log k)', sc: 'O(k)', why: 'Each slide does two powers of at most log k steps.', gain: 'From k work per window to two power calls.' },
    ],
    edgeCases: ['Compare the scores after the modulo, as the problem defines them.', 'k = n gives one window.', 'Keep subtraction non-negative by adding MOD first.'],
    related: ['a2z-sliding-window-maximum', 'a2z-longest-substring-no-repeat', 'a2z-power-of-two'],
  },
];
