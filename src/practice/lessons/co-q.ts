import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch Q. */
export const CO_Q: Lesson[] = [
  {
    id: 'lc-calculate-amount-paid-in-taxes',
    gist: 'Tax brackets are given as (upper, percent) sorted by upper. The first upper₀ dollars are taxed at percent₀, the dollars from upper₀ to upper₁ at percent₁, and so on. Print the tax on an income, with two digits after the decimal point. Here the first line holds n and the income, then n lines “upper percent” (the last upper is at least the income; values up to 1000, percents up to 100).',
    example: 'brackets (3, 50) (7, 10) (12, 25), income 10 → 2.65.',
    intuition: 'Walk the brackets keeping the previous upper bound. The slice taxed in this bracket is from prev to min(upper, income). Stop once the income is used up. Working in whole “dollar × percent” units keeps the sum exact; divide by 100 only when printing.',
    pattern: { name: 'Piecewise slices over sorted bounds', signals: ['Brackets or tiers', 'Each slice has its own rate'] },
    dryRun: {
      input: 'income 10',
      steps: [
        { note: '3 × 50 = 150; then 4 × 10 = 40; then 3 × 25 = 75.', state: '' },
        { note: '265 / 100 = 2.65.', state: '2.65' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Dollar by dollar', idea: 'Find each dollar’s bracket and add its rate.', code: java`
for (int d = 1; d <= income; d++) total += rateOf(d);`, tc: 'O(income · n)', sc: 'O(1)', why: 'Fine for these limits, but slow for real incomes.' },
      { level: 'optimal', name: 'One pass over brackets', idea: 'Slice from the previous bound.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), income = ni();
        long cents = 0;                                   // dollars x percent, exact
        int prev = 0;
        for (int i = 0; i < n; i++) {
            int upper = ni(), pct = ni();
            int slice = Math.max(0, Math.min(upper, income) - prev);
            cents += (long) slice * pct;
            prev = upper;
        }
        System.out.printf("%d.%02d%n", cents / 100, cents % 100);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each bracket once.', gain: 'Exact, no floating point.' },
    ],
    edgeCases: ['Income 0: 0.00.', 'Income ends inside the first bracket.', 'A 0% bracket adds nothing.'],
    related: ['lc-minimum-value-to-get-positive-step-by-step-sum', 'a2z-count-digits', 'lc-integer-to-roman'],
  },
  {
    id: 'lc-find-subarrays-with-equal-sum',
    viz: 'hash-count',
    gist: 'Print true if two different length-2 subarrays (starting at different indices) have the same sum, otherwise false. Here the first line holds n (2 to 1000) and the second the numbers (up to 10⁹ in size).',
    example: '4 2 4 → true (4 + 2 = 2 + 4). 1 2 3 4 5 → false. 0 0 0 → true.',
    intuition: 'There are only n − 1 such subarrays. Put each sum in a hash set; seeing a sum twice means two different starts share it.',
    pattern: { name: 'Duplicate detection with a set', signals: ['“Any two equal”', 'Small fixed window'] },
    dryRun: {
      input: '4 2 4',
      steps: [
        { note: 'Sums 6 then 6.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare every pair of windows', idea: 'Two loops over starts.', code: java`
for (int i = 0; i + 1 < n; i++) for (int j = i + 1; j + 1 < n; j++) if (a[i] + a[i+1] == a[j] + a[j+1]) return true;`, tc: 'O(n²)', sc: 'O(1)', why: 'Repeats comparisons.' },
      { level: 'optimal', name: 'Hash set of window sums', idea: 'Stop at the first repeat.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long prev = ni();
        HashSet<Long> seen = new HashSet<>();
        boolean found = false;
        for (int i = 1; i < n; i++) {
            long cur = ni();
            if (!seen.add(prev + cur)) found = true;
            prev = cur;
        }
        System.out.println(found);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass.', gain: 'Linear.' },
    ],
    edgeCases: ['Overlapping windows count (0 0 0).', 'Sums reach 2·10⁹, so use long.', 'n = 2: only one window, false.'],
    related: ['a2z-two-sum', 'lc-contains-duplicate', 'a2z-longest-subarray-sum-k'],
  },
  {
    id: 'lc-minimum-changes-to-make-alternating-binary-string',
    gist: 'In one operation you flip one character of a binary string. Print the fewest flips to make it alternating (no two neighbours equal). Here the input is one binary string (up to 10⁴).',
    example: '0100 → 1. 10 → 0. 1111 → 2.',
    intuition: 'There are only two alternating strings of a given length: 0101… and 1010…. Count the mismatches against 0101…; the mismatches against the other are n minus that. Take the smaller.',
    pattern: { name: 'Compare with the only two targets', signals: ['Target has very few possible forms', 'Count mismatches'] },
    dryRun: {
      input: '0100',
      steps: [
        { note: 'Against 0101: one mismatch (last char).', state: '' },
        { note: 'Against 1010: 3. Minimum 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Build both targets', idea: 'Construct the strings and compare.', code: java`
// make "0101..." and "1010...", count differences`, tc: 'O(n)', sc: 'O(n)', why: 'Extra strings are not needed.' },
      { level: 'optimal', name: 'Count once', idea: 'Expected bit at i is i % 2.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int diff = 0;
        for (int i = 0; i < s.length(); i++) if (s.charAt(i) - '0' != (i & 1)) diff++;
        System.out.println(Math.min(diff, s.length() - diff));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No extra memory.' },
    ],
    edgeCases: ['Already alternating: 0.', 'Length 1: 0.', 'All the same character: n / 2 rounded down.'],
    related: ['lc-minimum-cost-to-move-chips-to-the-same-position', 'lc-time-needed-to-rearrange-a-binary-string', 'a2z-count-set-bits'],
  },
  {
    id: 'lc-high-access-employees',
    gist: 'Access records are (employee name, time “HHMM”), all on one day. An employee is high-access if they used the system three or more times within one hour, where times exactly 60 minutes apart are not in the same hour. Print the high-access names in alphabetical order, one per line (nothing if none). Here the first line holds n (up to 100), then n lines “name HHMM”.',
    example: 'a 0549, b 0457, a 0532, a 0621, b 0540 → a.',
    intuition: 'Group times by name and sort each list in minutes. Three accesses within an hour exist exactly when some three consecutive sorted times have last − first < 60.',
    pattern: { name: 'Group, sort, fixed-size window', signals: ['“k events within a time span”', 'Per-person records'] },
    viz: 'window',
    dryRun: {
      input: 'a: 05:32 05:49 06:21',
      steps: [
        { note: 'Minutes 332, 349, 381.', state: '' },
        { note: '381 − 332 = 49 < 60.', state: 'a' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every triple', idea: 'Check all triples per employee.', code: java`
// three nested loops over one employee's times`, tc: 'O(k³)', sc: 'O(k)', why: 'Fine for 100 records, but wasteful.' },
      { level: 'optimal', name: 'Sort and slide a window of three', idea: 'Only consecutive triples matter.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        TreeMap<String, List<Integer>> times = new TreeMap<>();
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String name = st.nextToken(), t = st.nextToken();
            int min = Integer.parseInt(t.substring(0, 2)) * 60 + Integer.parseInt(t.substring(2));
            times.computeIfAbsent(name, k -> new ArrayList<>()).add(min);
        }
        StringBuilder out = new StringBuilder();
        for (var e : times.entrySet()) {
            List<Integer> l = e.getValue();
            Collections.sort(l);
            for (int i = 2; i < l.size(); i++)
                if (l.get(i) - l.get(i - 2) < 60) { out.append(e.getKey()).append('\n'); break; }
        }
        System.out.print(out);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting dominates.', gain: 'Linear check after sorting.' },
    ],
    edgeCases: ['0815 and 0915 are not in the same hour.', 'Repeated identical times count separately.', 'Leading zeros in times.'],
    related: ['lc-design-hit-counter', 'a2z-sliding-window-maximum', 'lc-k-closest-points-to-origin'],
  },
  {
    id: 'lc-closest-equal-element-queries',
    gist: 'nums is circular (the last index is next to the first). For each query index q, print the smallest circular distance from q to another index holding the same value, or −1 if no other index has it. Here the first line holds n and the number of queries (both up to 10⁵), then nums, then the query indices.',
    example: 'nums 1 3 1 4 1 3 2, queries 0 3 5 → 2 −1 3.',
    intuition: 'Group indices by value; each group is already sorted. For an index, the closest equal index on a circle is one of its two neighbours in its group, wrapping from the last back to the first. Precompute the answer for every index once, then answer queries by lookup.',
    pattern: { name: 'Group positions, check neighbours on a circle', signals: ['Nearest equal value', 'Circular distance min(d, n − d)'] },
    dryRun: {
      input: 'value 1 at 0, 2, 4 (n = 7)',
      steps: [
        { note: 'Index 0: neighbours 2 (distance 2) and 4 (circular distance 3).', state: '2' },
        { note: 'Value 4 appears once: −1.', state: '−1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan around the circle per query', idea: 'Step outwards in both directions.', code: java`
for (int d = 1; d <= n / 2; d++) if (a[(q+d)%n] == a[q] || a[(q-d+n)%n] == a[q]) return d;`, tc: 'O(n) per query', sc: 'O(1)', why: '10¹⁰ in the worst case.' },
      { level: 'optimal', name: 'Neighbours within each value’s index list', idea: 'Answer all indices in O(n).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] a = new int[n];
        HashMap<Integer, List<Integer>> pos = new HashMap<>();
        for (int i = 0; i < n; i++) { a[i] = ni(); pos.computeIfAbsent(a[i], k -> new ArrayList<>()).add(i); }
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        for (List<Integer> l : pos.values()) {
            int k = l.size();
            if (k < 2) continue;
            for (int j = 0; j < k; j++) {
                int i = l.get(j), best = Integer.MAX_VALUE;
                for (int nb : new int[]{l.get((j + 1) % k), l.get((j - 1 + k) % k)}) {
                    int d = Math.abs(i - nb);
                    best = Math.min(best, Math.min(d, n - d));
                }
                ans[i] = best;
            }
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) out.append(ans[ni()]).append(i + 1 < q ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(n + q)', sc: 'O(n)', why: 'Each index checks two neighbours.', gain: 'Queries are lookups.' },
    ],
    edgeCases: ['A value seen exactly twice: both neighbours are the same index.', 'The wrap-around neighbour can be closer.', 'A unique value: −1.'],
    related: ['lc-shortest-word-distance-ii', 'a2z-two-sum', 'lc-contains-duplicate-ii'],
  },
  {
    id: 'lc-minimum-operations-to-write-the-letter-y-on-a-grid',
    gist: 'An n × n grid (n odd, up to 49) holds 0, 1 or 2. The letter Y is the two diagonals from the top corners down to the centre plus the vertical line from the centre to the bottom. Writing Y means every Y cell holds one value, every other cell holds one different value. Each operation changes one cell. Print the fewest operations. Here the first line holds n, then the grid.',
    example: '[[1,2,2],[1,1,0],[0,1,0]] → 3.',
    intuition: 'Count the values on the Y and off it (three counts each). Try all 6 ordered pairs (y, other) with y ≠ other: the cost is the Y cells not equal to y plus the other cells not equal to other.',
    pattern: { name: 'Count by region, try every value pair', signals: ['Tiny value set', 'Two regions with different targets'] },
    dryRun: {
      input: '3 × 3 example',
      steps: [
        { note: 'Y cells (0,0) (0,2) (1,1) (2,1): values 1 2 1 1.', state: '' },
        { note: 'Y → 1 costs 1; the rest 2 2 1 0 0 → 0 costs 2.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recount for each pair', idea: 'Loop over the grid six times.', code: java`
for (int y = 0; y < 3; y++) for (int o = 0; o < 3; o++) if (y != o) best = Math.min(best, cost(y, o));`, tc: 'O(6n²)', sc: 'O(1)', why: 'Fine, but counts the grid six times.' },
      { level: 'optimal', name: 'Count once', idea: 'Two arrays of three counts.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), c = n / 2;
        int[] onY = new int[3], off = new int[3];
        int yCells = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                int v = ni();
                boolean y = (i <= c && (j == i || j == n - 1 - i)) || (i >= c && j == c);
                if (y) { onY[v]++; yCells++; } else off[v]++;
            }
        int others = n * n - yCells, best = Integer.MAX_VALUE;
        for (int y = 0; y < 3; y++)
            for (int o = 0; o < 3; o++)
                if (y != o) best = Math.min(best, (yCells - onY[y]) + (others - off[o]));
        System.out.println(best);
    }
}`), tc: 'O(n²)', sc: 'O(1)', why: 'Each cell once.', gain: 'Six cheap comparisons.' },
    ],
    edgeCases: ['The centre belongs to all three strokes but counts once.', 'The two values must differ.', 'n = 3: four Y cells.'],
    related: ['a2z-set-matrix-zeroes', 'a2z-rotate-image', 'lc-rotating-the-box'],
  },
  {
    id: 'lc-maximum-difference-score-in-a-grid',
    gist: 'From a cell you may jump to any cell strictly below in the same column or strictly to the right in the same row; a jump from value c1 to c2 scores c2 − c1. Start anywhere and make at least one jump. Print the highest total score. Here the first line holds m and n (2 ≤ m·n, both up to 1000, m·n up to 10⁵), then the grid (values up to 10⁵).',
    example: '[[9,5,7,3],[8,9,6,1],[6,7,14,3],[2,5,3,1]] → 9.',
    intuition: 'Scores telescope: a whole trip scores end − start. Any end cell can be reached from any start cell that is up and to the left of it (or level), as long as it is a different cell. So the answer is the best grid[i][j] − (smallest value in the rectangle above-left of it, excluding itself).',
    pattern: { name: 'Telescoping sum plus prefix minimum in 2D', signals: ['Sum of differences along a path', 'Moves only down or right'] },
    viz: 'lcs',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Start at 5 (row 0, col 1), end at 14 (row 2, col 2).', state: '' },
        { note: '14 − 5 = 9.', state: '9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DP over jumps', idea: 'best[cell] = max over predecessors of best + gain.', code: java`
// for each cell scan its whole row and column`, tc: 'O(mn(m + n))', sc: 'O(mn)', why: 'Up to 10⁸ steps.' },
      { level: 'optimal', name: 'Prefix minimum of the above-left rectangle', idea: 'pm[i][j] = min(grid, pm up, pm left).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        int[] prev = new int[n];                           // prefix minima of the row above
        Arrays.fill(prev, Integer.MAX_VALUE);
        long best = Long.MIN_VALUE;
        for (int i = 0; i < m; i++) {
            int[] cur = new int[n];
            for (int j = 0; j < n; j++) {
                int v = ni();
                int before = Math.min(prev[j], j > 0 ? cur[j - 1] : Integer.MAX_VALUE);   // excludes this cell
                if (before != Integer.MAX_VALUE) best = Math.max(best, (long) v - before);
                cur[j] = Math.min(v, before);
            }
            prev = cur;
        }
        System.out.println(best);
    }
}`), tc: 'O(mn)', sc: 'O(n)', why: 'Each cell once.', gain: 'Turns paths into one subtraction.' },
    ],
    edgeCases: ['All values decrease: the answer is negative.', 'The start must differ from the end.', 'A single row or column still works.'],
    related: ['a2z-stock-buy-sell', 'lc-dungeon-game', 'a2z-minimum-path-sum'],
  },
  {
    id: 'lc-check-if-point-is-reachable',
    gist: 'Starting at (1, 1), each step can go from (x, y) to (x, y − x), (x − y, y), (2x, y) or (x, 2y). Print true if (targetX, targetY) can be reached, otherwise false. Here the input is targetX and targetY (1 to 10⁹).',
    example: '6 9 → false. 4 7 → true.',
    intuition: 'Subtracting one coordinate from the other keeps the gcd, and doubling multiplies it by 1 or 2. Starting from gcd 1, the gcd is always a power of two. Conversely, if gcd(tx, ty) is a power of two, you can run the steps backwards (halve, or add one to the other) down to (1, 1). So the answer is: gcd is a power of two.',
    pattern: { name: 'Find the invariant (gcd)', signals: ['Moves like Euclid’s algorithm', 'Huge coordinates'] },
    dryRun: {
      input: '6 9',
      steps: [
        { note: 'gcd(6, 9) = 3.', state: '' },
        { note: '3 is not a power of two.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS over points', idea: 'Search from (1, 1) with a bound.', code: java`
// BFS while coordinates stay below a limit`, tc: 'Huge', sc: 'Huge', why: 'The space is unbounded.' },
      { level: 'optimal', name: 'gcd is a power of two', idea: 'g & (g − 1) == 0.', code: prog(HEAD, READ, java`
    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        long g = gcd(ni(), ni());
        System.out.println((g & (g - 1)) == 0);
    }
}`), tc: 'O(log V)', sc: 'O(1)', why: 'One gcd.', gain: 'Constant work.' },
    ],
    edgeCases: ['(1, 1) itself: true.', 'Both coordinates powers of two: true.', 'An odd common factor other than 1: false.'],
    related: ['a2z-gcd', 'a2z-power-of-two', 'lc-count-array-pairs-divisible-by-k'],
  },
];
