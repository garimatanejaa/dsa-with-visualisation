import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch M. */
export const CO_M: Lesson[] = [
  {
    id: 'lc-maximize-area-of-square-hole-in-grid',
    gist: 'A grid has n + 2 horizontal bars (numbered 1 to n + 2) and m + 2 vertical bars, with unit cells between them. Some bars may be removed: those listed in hBars and vBars. Removing bars merges cells. Print the area of the largest square hole you can make. Here the first line holds n and m, then a line with the count and the hBars, then a line with the count and the vBars (each list up to 100 values, n and m up to 10⁹).',
    example: 'n 2, m 1, hBars 2 3, vBars 2 → 4.',
    intuition: 'Removing a run of L consecutive bars joins L + 1 gaps into one, and the two directions are independent. So find the longest run of consecutive numbers in hBars and in vBars; the largest rectangle hole is (Lh + 1) × (Lv + 1), and the largest square uses the smaller side.',
    pattern: { name: 'Longest consecutive run, in two directions', signals: ['Independent axes', 'Merging adjacent gaps'] },
    dryRun: {
      input: 'hBars 2 3, vBars 2',
      steps: [
        { note: 'hBars run 2-3: length 2 → gap 3. vBars run length 1 → gap 2.', state: '' },
        { note: 'Square side min(3, 2) = 2.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subset of removed bars', idea: 'Measure the hole each time.', code: java`
// 2^(|hBars| + |vBars|) subsets`, tc: 'Exponential', sc: 'O(1)', why: 'Removing more never hurts, so subsets are pointless.' },
      { level: 'optimal', name: 'Sort and find the longest run', idea: 'Do it for each axis, take the smaller gap.', code: prog(HEAD, READ, java`
    static int longestGap(int[] bars) {
        Arrays.sort(bars);
        int best = 1, run = 1;
        for (int i = 1; i < bars.length; i++) {
            run = bars[i] == bars[i - 1] + 1 ? run + 1 : 1;
            best = Math.max(best, run);
        }
        return best + 1;                                  // L bars removed leave a gap of L + 1
    }

    public static void main(String[] args) throws IOException {
        ni(); ni();                                        // n and m do not limit the answer
        int[] h = new int[ni()];
        for (int i = 0; i < h.length; i++) h[i] = ni();
        int[] v = new int[ni()];
        for (int i = 0; i < v.length; i++) v[i] = ni();
        long side = Math.min(longestGap(h), longestGap(v));
        System.out.println(side * side);
    }
}`), tc: 'O(h log h + v log v)', sc: 'O(1) extra', why: 'Sorting the short lists.', gain: 'Nothing depends on n or m.' },
    ],
    edgeCases: ['One removable bar in each direction: side 2, area 4.', 'Bars that are not consecutive do not join.', 'The hole must be square, so the smaller side wins.'],
    related: ['a2z-longest-consecutive', 'lc-maximal-square', 'a2z-max-consecutive-ones'],
  },
  {
    id: 'lc-maximum-spending-after-buying-items',
    gist: 'There are m shops, each with n items whose values are listed in non-increasing order. On day d = 1, 2, …, m·n you buy the rightmost remaining item of any shop, paying value × d. Print the largest total you can spend. Here the first line holds m and n (m up to 10, n up to 10⁴), then m rows of values (up to 10⁶).',
    example: '[[8,5,2],[6,4,1],[9,7,3]] → 285.',
    intuition: 'To spend the most, cheap items should be bought early and expensive ones late (rearrangement inequality). The rightmost item of each shop is its cheapest remaining, so you can always pick the globally cheapest remaining item. That means you buy all items in increasing order of value: sort everything and sum value × (index + 1).',
    pattern: { name: 'Pair small with small (rearrangement)', signals: ['Multiply values by increasing weights', 'Always able to take the smallest next'] },
    dryRun: {
      input: 'values 1 2 3 4 5 6 7 8 9',
      steps: [
        { note: 'Day 1 buys 1, day 2 buys 2, …, day 9 buys 9.', state: '' },
        { note: 'Sum of v × d = 285.', state: '285' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every buying order', idea: 'Search over which shop to buy from each day.', code: java`
// m^(mn) choices`, tc: 'Exponential', sc: 'O(mn)', why: 'Far too many.' },
      { level: 'better', name: 'Min-heap over shop ends', idea: 'Each day pop the cheapest rightmost item.', code: java`
// heap of (value, shop, index); push the next item of that shop`, tc: 'O(mn log m)', sc: 'O(m)', why: 'Same order as sorting, built step by step.' },
      { level: 'optimal', name: 'Sort all values', idea: 'Buy in increasing order.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        long[] all = new long[m * n];
        for (int i = 0; i < m * n; i++) all[i] = ni();
        Arrays.sort(all);
        long total = 0;
        for (int d = 0; d < all.length; d++) total += all[d] * (d + 1);
        System.out.println(total);
    }
}`), tc: 'O(mn log mn)', sc: 'O(mn)', why: 'One sort.', gain: 'Merging the m sorted rows would make it O(mn log m).' },
    ],
    edgeCases: ['Totals reach about 10¹⁵, so use long.', 'Equal values in different shops.', 'One shop: its items right to left.'],
    related: ['a2z-assign-cookies', 'lc-last-stone-weight', 'a2z-merge-k-sorted-lists'],
  },
  {
    id: 'lc-count-the-number-of-arrays-with-k-matching-adjacent-elements',
    gist: 'Count arrays of length n with values from 1 to m that have exactly k indices i (1 ≤ i < n) where arr[i − 1] = arr[i]. Print the count modulo 10⁹ + 7. Here the input is n, m and k (n and m up to 10⁵, k < n).',
    example: 'n 3, m 2, k 1 → 4. n 5, m 2, k 0 → 2.',
    intuition: 'Look at the n − 1 adjacent pairs. Choose which k of them are equal: C(n − 1, k) ways. The first element has m choices. Every other element is either forced (equal pair) or must differ from its left neighbour: m − 1 choices for each of the n − 1 − k unequal pairs.',
    pattern: { name: 'Combinatorics: choose positions, then multiply choices', signals: ['Exactly k events among n − 1 slots', 'Each slot independent once chosen'] },
    dryRun: {
      input: 'n 3, m 2, k 1',
      steps: [
        { note: 'C(2, 1) = 2 ways to pick the equal pair.', state: '' },
        { note: '2 choices for the first value, 1 for the unequal step: 2 × 2 × 1.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Enumerate arrays', idea: 'mⁿ arrays.', code: java`
// count arrays with exactly k equal neighbours`, tc: 'O(mⁿ · n)', sc: 'O(n)', why: 'Hopeless.' },
      { level: 'better', name: 'DP over length and matches', idea: 'dp[i][j] = arrays of length i with j matches.', code: java`
dp[i][j] = dp[i-1][j-1] + dp[i-1][j] * (m - 1);`, tc: 'O(n · k)', sc: 'O(k)', why: '10¹⁰ in the worst case.' },
      { level: 'optimal', name: 'Closed formula', idea: 'm · C(n − 1, k) · (m − 1)^(n − 1 − k).', code: prog(HEAD, READ, java`
    static final long MOD = 1_000_000_007L;
    static long pow(long b, long e) { long r = 1; b %= MOD; while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; } return r; }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni(), k = ni();
        long[] fact = new long[n];
        fact[0] = 1;
        for (int i = 1; i < n; i++) fact[i] = fact[i - 1] * i % MOD;
        long comb = fact[n - 1] * pow(fact[k], MOD - 2) % MOD * pow(fact[n - 1 - k], MOD - 2) % MOD;
        System.out.println((long) m % MOD * comb % MOD * pow(m - 1, n - 1 - k) % MOD);
    }
}`), tc: 'O(n + log n)', sc: 'O(n)', why: 'Factorials plus two inverses.', gain: 'No DP table.' },
    ],
    edgeCases: ['m = 1: only k = n − 1 gives 1; otherwise (m − 1)^(…) = 0.', 'n = 1: k = 0, answer m.', 'Inverses by Fermat because the modulus is prime.'],
    related: ['a2z-pascals-triangle', 'a2z-count-good-numbers', 'a2z-pow-x-n'],
  },
  {
    id: 'lc-difference-between-maximum-and-minimum-price-sum',
    gist: 'A tree has n nodes with positive prices. If you root it at r, the cost is the largest price sum of a path starting at r minus the smallest such sum. Print the largest cost over all roots. Here the first line holds n (up to 10⁵), then n − 1 lines “a b”, then the prices (up to 10⁵).',
    example: 'n 6, edges 0-1 1-2 1-3 3-4 3-5, prices 9 8 7 6 10 5 → 24.',
    intuition: 'Prices are positive, so the smallest path from r is just r itself, and the largest goes to a leaf. The cost is a path sum with one endpoint (r) left out. So the answer is the best path in the tree where exactly one end is dropped. A single DFS tracks, per node, the best downward path that keeps its leaf and the best that drops its leaf, and combines two children at each node.',
    pattern: { name: 'Tree DP: best path with one end removed', signals: ['Path sums from every root', 'Positive weights'] },
    viz: 'graph',
    dryRun: {
      input: 'path 2-1-3-4',
      steps: [
        { note: 'Prices 7 8 6 10: whole path 31.', state: '' },
        { note: 'Drop the cheaper end (7): 24.', state: '24' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS from every root', idea: 'Max path sum from r minus price[r].', code: java`
for (int r = 0; r < n; r++) best = Math.max(best, maxPathFrom(r) - price[r]);`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ for n = 10⁵.' },
      { level: 'better', name: 'Rerooting', idea: 'Downward and upward best paths per node.', code: java`
// down[v], up[v]; answer = max over v of max(down, up) - price[v]`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but needs the top two children per node.' },
      { level: 'optimal', name: 'One DFS with two values per node', idea: 'withLeaf and withoutLeaf, combined pairwise.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        List<Integer>[] g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        for (int i = 0; i < n - 1; i++) { int a = ni(), b = ni(); g[a].add(b); g[b].add(a); }
        long[] price = new long[n];
        for (int i = 0; i < n; i++) price[i] = ni();
        int[] order = new int[n], par = new int[n];
        int sz = 0;
        order[sz++] = 0; par[0] = -1;
        for (int i = 0; i < sz; i++) for (int v : g[order[i]]) if (v != par[order[i]]) { par[v] = order[i]; order[sz++] = v; }
        long[] withLeaf = new long[n], noLeaf = new long[n];
        long ans = 0;
        for (int i = n - 1; i >= 0; i--) {                  // children first
            int v = order[i];
            long a = price[v], b = 0;                       // best down paths through v so far
            for (int c : g[v]) {
                if (c == par[v]) continue;
                ans = Math.max(ans, Math.max(a + noLeaf[c], b + withLeaf[c]));
                a = Math.max(a, withLeaf[c] + price[v]);
                b = Math.max(b, noLeaf[c] + price[v]);
            }
            withLeaf[v] = a; noLeaf[v] = b;
        }
        System.out.println(ans);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each edge is combined once.', gain: 'No second pass.' },
    ],
    edgeCases: ['n = 1: 0.', 'A star: the best is the two most expensive leaves with one of them dropped.', 'Use long; sums reach 10¹⁰.'],
    related: ['a2z-max-path-sum', 'a2z-diameter', 'lc-minimum-edge-reversals-so-every-node-is-reachable'],
  },
  {
    id: 'lc-nested-list-weight-sum-ii',
    gist: 'Like Nested List Weight Sum, but now the weight counts from the bottom: an integer’s weight is maxDepth − depth + 1, so the deepest integers weigh 1. Here the input is one line such as [[1,1],2,[1,1]].',
    example: '[[1,1],2,[1,1]] → 8. [1,[4,[6]]] → 17.',
    intuition: 'maxDepth is unknown until the end, but the weighted sum splits: Σ v × (maxDepth + 1 − depth) = (maxDepth + 1) × Σ v − Σ v × depth. One scan collects Σ v, Σ v × depth and maxDepth.',
    pattern: { name: 'Algebra to avoid a second pass', signals: ['Weight depends on a global maximum', 'Linear formula in the unknown'] },
    dryRun: {
      input: '[1,[4,[6]]]',
      steps: [
        { note: 'Σ v = 11, Σ v·depth = 1 + 8 + 18 = 27, maxDepth 3.', state: '' },
        { note: '4 × 11 − 27 = 17.', state: '17' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Two passes', idea: 'Find maxDepth, then weigh.', code: java`
int D = maxDepth(s); /* scan again with weight D - depth + 1 */`, tc: 'O(n)', sc: 'O(1)', why: 'Two scans.' },
      { level: 'better', name: 'Level sums, added repeatedly', idea: 'Keep a running sum of levels so far and add it at each level.', code: java`
// unweighted += levelSum; weighted += unweighted (BFS by level)`, tc: 'O(n)', sc: 'O(n)', why: 'Needs the list as a tree.' },
      { level: 'optimal', name: 'One scan with the identity', idea: '(D + 1)·Σv − Σv·depth.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        long sum = 0, weighted = 0;
        int depth = 0, maxDepth = 0, i = 0;
        while (i < s.length()) {
            char c = s.charAt(i);
            if (c == '[') { depth++; i++; }
            else if (c == ']') { depth--; i++; }
            else if (c == '-' || Character.isDigit(c)) {
                int sign = 1;
                if (c == '-') { sign = -1; i++; }
                int v = 0;
                while (i < s.length() && Character.isDigit(s.charAt(i))) v = v * 10 + (s.charAt(i++) - '0');
                sum += (long) sign * v;
                weighted += (long) sign * v * depth;
                maxDepth = Math.max(maxDepth, depth);
            } else i++;
        }
        System.out.println((maxDepth + 1) * sum - weighted);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One scan.', gain: 'No tree and no second pass.' },
    ],
    edgeCases: ['maxDepth counts only depths that hold an integer; empty lists deeper down do not count.', 'Negative values.', 'All integers at one depth: plain sum.'],
    related: ['lc-nested-list-weight-sum', 'lc-decode-string', 'a2z-valid-parentheses'],
  },
  {
    id: 'lc-parallel-courses-iii',
    gist: 'n courses each take time[i] months; relations “a b” mean a must finish before b starts. Any number of courses can run at once. Print the fewest months to finish all. Here the first line holds n and m (n up to 5·10⁴, m up to 5·10⁴), then m lines “a b” (1-indexed), then the n times (up to 10⁴). The graph has no cycle.',
    example: 'n 3, relations 1→3, 2→3, times 3 2 5 → 8.',
    intuition: 'A course can start once its slowest prerequisite finishes, so finish[v] = time[v] + max finish of its prerequisites. Compute that in topological order (Kahn’s algorithm); the answer is the largest finish time. It is the longest weighted path in a DAG.',
    pattern: { name: 'Longest path in a DAG by topological order', signals: ['Prerequisites with durations', 'Parallel work, earliest finish'] },
    viz: 'graph',
    dryRun: {
      input: '1→3, 2→3, times 3 2 5',
      steps: [
        { note: 'finish[1] = 3, finish[2] = 2.', state: '' },
        { note: 'finish[3] = 5 + max(3, 2) = 8.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion without memo', idea: 'finish(v) calls finish on every prerequisite.', code: java`
long finish(int v) { long b = 0; for (int p : pre[v]) b = Math.max(b, finish(p)); return b + time[v]; }`, tc: 'Exponential', sc: 'O(n)', why: 'Shared prerequisites are recomputed.' },
      { level: 'better', name: 'Memoised DFS', idea: 'Each course once.', code: java`
// memo[v]`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Linear, but recursion can be deep.' },
      { level: 'optimal', name: 'Kahn’s algorithm with finish times', idea: 'Iterative, no recursion.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        List<Integer>[] g = new List[n + 1];
        for (int i = 1; i <= n; i++) g[i] = new ArrayList<>();
        int[] indeg = new int[n + 1];
        for (int i = 0; i < m; i++) { int a = ni(), b = ni(); g[a].add(b); indeg[b]++; }
        long[] time = new long[n + 1], start = new long[n + 1];
        for (int i = 1; i <= n; i++) time[i] = ni();
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 1; i <= n; i++) if (indeg[i] == 0) q.add(i);
        long best = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            long fin = start[u] + time[u];
            best = Math.max(best, fin);
            for (int v : g[u]) {
                start[v] = Math.max(start[v], fin);           // wait for the slowest prerequisite
                if (--indeg[v] == 0) q.add(v);
            }
        }
        System.out.println(best);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each course and relation once.', gain: 'No recursion.' },
    ],
    edgeCases: ['No relations: the longest single course.', 'A chain: the sum of times.', 'Totals fit in long easily.'],
    related: ['lc-parallel-courses', 'a2z-topo-sort', 'a2z-course-schedule'],
  },
  {
    id: 'lc-plus-one',
    gist: 'A large number is given as its digits, most significant first. Add one and print the digits. Here the first line holds n (up to 100) and the second the digits.',
    example: '1 2 3 → 1 2 4. 9 9 → 1 0 0.',
    intuition: 'Add from the right. A 9 becomes 0 and the carry moves left; any other digit just increases and you stop. Only if every digit was 9 do you need one more digit, a leading 1.',
    pattern: { name: 'Carry from the right', signals: ['Number as a digit array', 'Early stop when the carry ends'] },
    dryRun: {
      input: '1 9 9',
      steps: [
        { note: 'Last two 9s become 0.', state: '1 0 0' },
        { note: '1 becomes 2, carry stops.', state: '2 0 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Convert to a number', idea: 'Parse, add one, print.', code: java`
// overflows long beyond 18 digits; BigInteger works but is heavy`, tc: 'O(n)', sc: 'O(n)', why: 'Fails for 100 digits with primitive types.' },
      { level: 'optimal', name: 'Carry in place', idea: 'Stop at the first non-9 from the right.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] d = new int[n];
        for (int i = 0; i < n; i++) d[i] = ni();
        int i = n - 1;
        while (i >= 0 && d[i] == 9) d[i--] = 0;
        StringBuilder out = new StringBuilder();
        if (i < 0) out.append("1 ");                       // all nines: one more digit
        else d[i]++;
        for (int k = 0; k < n; k++) out.append(d[k]).append(k + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'At most one pass.', gain: 'Usually stops after one digit.' },
    ],
    edgeCases: ['All 9s: length grows by one.', 'Single digit 0 → 1.', 'No leading zeros in the input except the number 0.'],
    related: ['a2z-add-one-ll', 'a2z-add-two-numbers', 'lc-reverse-bits'],
  },
  {
    id: 'lc-stock-price-fluctuation',
    gist: 'Records arrive as (timestamp, price), possibly out of order, and a later record for the same timestamp corrects the earlier one. Support “update t p”, “current” (price at the latest timestamp), “maximum” and “minimum” (over current prices). Here the first line holds q (up to 10⁵), then the operations; queries come only after at least one update.',
    example: 'update 1 10, update 2 5, current → 5, maximum → 10, update 1 3, maximum → 5, update 4 2, minimum → 2.',
    intuition: 'Keep a map timestamp → price for corrections, the latest timestamp for current, and a sorted multiset of prices (TreeMap price → count) for max and min. A correction removes the old price once from the multiset before adding the new one.',
    pattern: { name: 'Hash map plus sorted multiset', signals: ['Updates that overwrite', 'Max and min of current values'] },
    dryRun: {
      input: 'update 1 10, update 2 5, update 1 3',
      steps: [
        { note: 'Prices {10, 5}; max 10.', state: '' },
        { note: 'Correction at 1: remove 10, add 3. Prices {3, 5}.', state: 'max 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan all prices', idea: 'max and min loop over the map.', code: java`
int mx = 0; for (int p : price.values()) mx = Math.max(mx, p);`, tc: 'O(n) per query', sc: 'O(n)', why: 'Slow with many queries.' },
      { level: 'better', name: 'Two heaps with lazy deletion', idea: 'Pop stale entries whose price no longer matches.', code: java`
// heap of (price, timestamp); skip if price.get(ts) != price`, tc: 'O(log n) amortised', sc: 'O(n)', why: 'Works; stale entries pile up.' },
      { level: 'optimal', name: 'TreeMap of price counts', idea: 'O(log n) for everything.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<Integer, Integer> at = new HashMap<>();
        TreeMap<Integer, Integer> counts = new TreeMap<>();
        int latest = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            switch (op) {
                case "update" -> {
                    int t = Integer.parseInt(st.nextToken()), p = Integer.parseInt(st.nextToken());
                    Integer old = at.put(t, p);
                    if (old != null && counts.merge(old, -1, Integer::sum) == 0) counts.remove(old);
                    counts.merge(p, 1, Integer::sum);
                    latest = Math.max(latest, t);
                }
                case "current" -> out.append(at.get(latest)).append('\n');
                case "maximum" -> out.append(counts.lastKey()).append('\n');
                default -> out.append(counts.firstKey()).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(log n) per operation', sc: 'O(n)', why: 'Balanced tree operations.', gain: 'No stale entries.' },
    ],
    edgeCases: ['Correcting a timestamp to the same price.', 'Two timestamps with equal prices: the count keeps both.', 'An out-of-order older timestamp does not change current.'],
    related: ['lc-time-based-key-value-store', 'lc-max-stack', 'lc-snapshot-array'],
  },
];
