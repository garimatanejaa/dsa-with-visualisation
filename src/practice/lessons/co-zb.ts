import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZB. */
export const CO_ZB: Lesson[] = [
  {
    id: 'lc-car-pooling',
    gist: 'A car with a fixed number of seats drives only east. Each trip picks up some passengers at one point and drops them at a later point. Print true if every trip fits. Here the first line holds the trip count n (up to 1000) and the capacity, then each trip as passengers, from and to (points from 0 to 1000).',
    example: 'capacity 4, trips (2: 1→5), (3: 3→7) → false. capacity 5 → true.',
    intuition: 'Only the number of people in the car at each point matters. Mark +p where a trip starts and −p where it ends, then sweep the points from west to east keeping a running total. If the total ever goes above capacity, the trips don’t fit. Drop-offs at a point happen before pick-ups there, which the −p at “to” already handles.',
    pattern: { name: 'Difference array sweep', signals: ['Many intervals adding load', 'Is the load ever above a limit'] },
    dryRun: {
      input: 'capacity 4, (2: 1→5), (3: 3→7)',
      steps: [
        { note: 'diff[1] += 2, diff[5] −= 2, diff[3] += 3, diff[7] −= 3.', state: '' },
        { note: 'Running total: point 1 → 2, point 3 → 5.', state: '5 > 4: false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Add each trip to every point it covers', idea: 'Increase the load for each point from “from” to “to − 1”.', code: java`
for (int[] t : trips) for (int x = t[1]; x < t[2]; x++) if ((load[x] += t[0]) > cap) return false;`, tc: 'O(n · L)', sc: 'O(L)', why: 'Fine at 1000 points, but grows with the road length.' },
      { level: 'optimal', name: 'Mark ends, sweep once', idea: 'Two writes per trip, one pass over the points.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), cap = ni();
        int[] diff = new int[1002];
        for (int i = 0; i < n; i++) {
            int p = ni(), from = ni(), to = ni();
            diff[from] += p;
            diff[to] -= p;
        }
        int load = 0;
        boolean ok = true;
        for (int x = 0; x <= 1000 && ok; x++) {
            load += diff[x];
            if (load > cap) ok = false;
        }
        System.out.println(ok);
    }
}`), tc: 'O(n + L)', sc: 'O(L)', why: 'Constant work per trip and per point.', gain: 'Trip length no longer matters.' },
    ],
    edgeCases: ['One trip ends where another starts: they don’t overlap.', 'A single trip bigger than the car: false.', 'Trips come in any order.'],
    related: ['a2z-min-platforms', 'a2z-merge-intervals', 'lc-count-days-without-meetings'],
  },
  {
    id: 'lc-two-city-scheduling',
    gist: 'A company flies 2n people to an interview; each person has a cost to city A and a cost to city B. Exactly n go to each city. Print the least total cost. Here the first line holds the number of people (even, up to 100), then each person’s two costs.',
    example: '(10, 20), (30, 200), (400, 50), (30, 20) → 110.',
    intuition: 'Send everyone to B first, then choose n people to switch to A. Switching person i changes the bill by a − b. To pay least, switch the n people with the smallest a − b. Sorting by that difference and sending the first half to A does exactly that.',
    pattern: { name: 'Greedy on the cost difference', signals: ['Split into two equal groups', 'Each item has a cost for each group'] },
    dryRun: {
      input: '(10, 20), (30, 200), (400, 50), (30, 20)',
      steps: [
        { note: 'a − b: −10, −170, 350, 10.', state: '' },
        { note: 'Sorted: −170, −10, 10, 350. First two go to A: 30 + 10.', state: '40' },
        { note: 'Last two go to B: 20 + 50. Total 110.', state: '110' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every split', idea: 'Pick each set of n people for A.', code: java`
// C(2n, n) splits; 100 people gives about 10²⁹`, tc: 'O(C(2n, n) · n)', sc: 'O(n)', why: 'Far too many splits.' },
      { level: 'better', name: 'DP on people and A count', idea: 'dp[i][j] = least cost for the first i people with j sent to A.', code: java`
dp[i][j] = Math.min(dp[i-1][j-1] + a[i], dp[i-1][j] + b[i]);`, tc: 'O(n²)', sc: 'O(n²)', why: 'Correct, but more machinery than needed.' },
      { level: 'optimal', name: 'Sort by a − b', idea: 'First half to A, second half to B.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni();
        int[][] c = new int[m][2];
        for (int i = 0; i < m; i++) { c[i][0] = ni(); c[i][1] = ni(); }
        Arrays.sort(c, (x, y) -> (x[0] - x[1]) - (y[0] - y[1]));
        long total = 0;
        for (int i = 0; i < m; i++) total += i < m / 2 ? c[i][0] : c[i][1];
        System.out.println(total);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Only a sort.', gain: 'An exchange argument replaces the DP.' },
    ],
    edgeCases: ['Ties in a − b: any order works.', 'Everyone cheaper in A: half still go to B.', 'Two people.'],
    related: ['a2z-assign-cookies', 'a2z-job-sequencing', 'lc-maximum-performance-of-a-team'],
  },
  {
    id: 'lc-plates-between-candles',
    gist: 'A table is a string of * (plate) and | (candle). For each query range, count the plates that sit between two candles inside that range. Here the first line holds the string (up to 10⁵), the second the query count q (up to 10⁵), then one “left right” per line; print one answer per line.',
    example: '**|**|***| with query 2 5 → 2, and 5 9 → 3.',
    intuition: 'Inside a range, only plates between the first candle and the last candle count. So for each position precompute the nearest candle at or to its right, the nearest candle at or to its left, and a prefix count of plates. A query then becomes: from the first candle after left to the last candle before right, count the plates with two prefix lookups.',
    pattern: { name: 'Prefix sums with nearest-marker arrays', signals: ['Many range queries on a fixed string', 'Only the part between two markers counts'] },
    dryRun: {
      input: '**|**|***|, query 2 5',
      steps: [
        { note: 'First candle at or after 2 is 2. Last at or before 5 is 5.', state: '2..5' },
        { note: 'Plates before 5 minus plates before 2: 4 − 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan each query', idea: 'Find the inner candles and count plates in between.', code: java`
// for each query: walk from left to the first |, from right to the last |, count * between`, tc: 'O(q · n)', sc: 'O(1)', why: '10¹⁰ steps at the limits.' },
      { level: 'optimal', name: 'Three precomputed arrays', idea: 'Next candle, previous candle and prefix plate count.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        int n = s.length;
        int[] pre = new int[n + 1], prev = new int[n], next = new int[n];
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + (s[i] == '*' ? 1 : 0);
        for (int i = 0, last = -1; i < n; i++) { if (s[i] == '|') last = i; prev[i] = last; }
        for (int i = n - 1, last = n; i >= 0; i--) { if (s[i] == '|') last = i; next[i] = last; }
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < q; k++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int l = Integer.parseInt(st.nextToken()), r = Integer.parseInt(st.nextToken());
            int a = next[l], b = prev[r];
            sb.append(a < b ? pre[b] - pre[a] : 0).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n + q)', sc: 'O(n)', why: 'Each query is two lookups and a subtraction.', gain: 'From O(n) per query to O(1).' },
    ],
    edgeCases: ['No candle in the range: 0.', 'Only one candle in the range: 0.', 'The range starts or ends on a candle.'],
    related: ['a2z-subarray-sum-k', 'lc-final-prices-with-a-special-discount-in-a-shop', 'lc-count-days-without-meetings'],
  },
  {
    id: 'lc-take-gifts-from-the-richest-pile',
    gist: 'Every second, take the largest pile of gifts and leave behind the floor of its square root. After k seconds, print how many gifts are left in total. Here the first line holds n and k (each up to 1000) and the second the pile sizes (up to 10⁹).',
    example: 'piles 25 64 9 4 100, k 4 → 29. piles 1 1 1 1, k 4 → 4.',
    intuition: 'You need the biggest pile again and again while piles keep shrinking. A max-heap gives the largest in log time. Pop it, push back its square root, and repeat k times. Remember to use a long for the total.',
    pattern: { name: 'Max-heap simulation', signals: ['Repeatedly act on the current largest', 'The acted-on item goes back changed'] },
    viz: 'heap',
    dryRun: {
      input: '25 64 9 4 100, k 4',
      steps: [
        { note: '100 → 10. 64 → 8.', state: '25 8 9 4 10' },
        { note: '25 → 5. 10 → 3.', state: '5 8 9 4 3' },
        { note: 'Sum 29.', state: '29' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan for the max each second', idea: 'Linear search for the largest pile k times.', code: java`
for (int t = 0; t < k; t++) { int m = 0; for (int i = 1; i < n; i++) if (g[i] > g[m]) m = i; g[m] = (int) Math.sqrt(g[m]); }`, tc: 'O(k · n)', sc: 'O(1)', why: 'Fine at these limits, but grows badly.' },
      { level: 'optimal', name: 'Max-heap', idea: 'Pop the largest, push its root.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int i = 0; i < n; i++) pq.add(ni());
        for (int t = 0; t < k; t++) {
            int x = pq.poll();
            int r = (int) Math.sqrt(x);
            while ((long) r * r > x) r--;
            while ((long) (r + 1) * (r + 1) <= x) r++;
            pq.add(r);
        }
        long total = 0;
        for (int x : pq) total += x;
        System.out.println(total);
    }
}`), tc: 'O(n + k log n)', sc: 'O(n)', why: 'Each second is one pop and one push.', gain: 'Logarithmic per step.' },
    ],
    edgeCases: ['Piles of 1 stay 1 forever.', 'The total can pass 2³¹: use long.', 'Correct Math.sqrt rounding with a small fix-up.'],
    related: ['a2z-kth-largest-array', 'a2z-heap-implementation', 'lc-maximum-product-of-two-elements-in-an-array'],
  },
  {
    id: 'lc-ipo',
    gist: 'You start with capital w and may finish at most k projects. A project needs some capital to start and adds its profit to your capital when done. Print the most capital you can end with. Here the first line holds n, k and w (n and k up to 10⁵), the second the profits and the third the capital each project needs.',
    example: 'k 2, w 0, profits 1 2 3, capital 0 1 1 → 4. k 3, w 0, profits 1 2 3, capital 0 1 2 → 6.',
    intuition: 'Capital only grows, so a project you can afford now stays affordable. At each step, among everything you can afford, the best choice is the biggest profit, since it unlocks the most for later. Sort projects by required capital, keep a pointer that moves affordable ones into a max-heap of profits, and pop the best k times.',
    pattern: { name: 'Two-structure greedy: sorted list feeding a heap', signals: ['Options unlock as a resource grows', 'Pick the best unlocked option each round'] },
    viz: 'heap',
    dryRun: {
      input: 'k 2, w 0, profits 1 2 3, capital 0 1 1',
      steps: [
        { note: 'w 0 unlocks project 0. Take profit 1.', state: 'w = 1' },
        { note: 'w 1 unlocks projects 1 and 2. Take profit 3.', state: 'w = 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan everything each round', idea: 'Each round, look through all unused projects for the best affordable one.', code: java`
for (int t = 0; t < k; t++) { int best = -1; for (int i = 0; i < n; i++) if (!used[i] && cap[i] <= w && (best < 0 || pro[i] > pro[best])) best = i; if (best < 0) break; used[best] = true; w += pro[best]; }`, tc: 'O(k · n)', sc: 'O(n)', why: '10¹⁰ at the limits.' },
      { level: 'optimal', name: 'Sort by capital, heap by profit', idea: 'Each project enters and leaves the heap once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long w = ni();
        int[] pro = new int[n];
        long[] key = new long[n];
        for (int i = 0; i < n; i++) pro[i] = ni();
        for (int i = 0; i < n; i++) key[i] = (long) ni() * 200000L + i;   // capital, then index
        Arrays.sort(key);
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        int j = 0;
        for (int t = 0; t < k; t++) {
            while (j < n && key[j] / 200000L <= w) pq.add(pro[(int) (key[j++] % 200000L)]);
            if (pq.isEmpty()) break;
            w += pq.poll();
        }
        System.out.println(w);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort, and each project is pushed and popped at most once.', gain: 'From k·n to n log n.' },
    ],
    edgeCases: ['Nothing affordable at the start: w stays.', 'k bigger than n.', 'Capital can grow past 2³¹: use long.'],
    related: ['a2z-kth-largest-array', 'a2z-job-sequencing', 'lc-maximum-performance-of-a-team'],
  },
  {
    id: 'lc-paint-house',
    gist: 'Paint a row of houses red, blue or green, where each house has its own price per colour and neighbours can’t share a colour. Print the least total cost. Here the first line holds n (up to 100), then each house’s three prices.',
    example: '(17 2 17), (16 16 5), (14 3 19) → 10. (7 6 2) → 2.',
    intuition: 'The only thing the next house cares about is which colour this house used. So keep three numbers: the cheapest way to paint up to here ending in red, in blue and in green. Each new house adds its price to the cheaper of the other two colours.',
    pattern: { name: 'DP with a small state per step', signals: ['Neighbour constraint', 'Few choices at each position'] },
    dryRun: {
      input: '(17 2 17), (16 16 5), (14 3 19)',
      steps: [
        { note: 'House 0: 17 2 17.', state: '17 2 17' },
        { note: 'House 1: 16 + 2, 16 + 17, 5 + 2.', state: '18 33 7' },
        { note: 'House 2: 14 + 7, 3 + 7, 19 + 18. Least is 10.', state: '21 10 37' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every colouring', idea: 'Recursion over three colours per house.', code: java`
int go(int i, int prev) { if (i == n) return 0; int best = MAX; for (int c = 0; c < 3; c++) if (c != prev) best = Math.min(best, cost[i][c] + go(i + 1, c)); return best; }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Each house doubles the work.' },
      { level: 'better', name: 'Memo on (house, previous colour)', idea: 'Only 3n states.', code: java`
// memo[i][prev] around the same recursion`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but with a table and recursion.' },
      { level: 'optimal', name: 'Three rolling values', idea: 'Keep only the last house’s three best costs.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long r = 0, b = 0, g = 0;
        for (int i = 0; i < n; i++) {
            long cr = ni(), cb = ni(), cg = ni();
            long nr = cr + Math.min(b, g), nb = cb + Math.min(r, g), ng = cg + Math.min(r, b);
            r = nr; b = nb; g = ng;
        }
        System.out.println(Math.min(r, Math.min(b, g)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Constant work per house.', gain: 'No table, no recursion.' },
    ],
    edgeCases: ['One house: its cheapest colour.', 'Compute all three new values before overwriting.', 'Same prices for every colour.'],
    related: ['a2z-ninja-training', 'a2z-max-non-adjacent', 'lc-paint-house-iii'],
  },
  {
    id: 'lc-count-elements-with-maximum-frequency',
    gist: 'Find the highest frequency in the array, then print how many elements belong to values with that frequency. Here the first line holds n (up to 100) and the second the numbers (1 to 100).',
    example: '1 2 2 3 1 4 → 4 (1 and 2 each appear twice). 1 2 3 4 5 → 5.',
    intuition: 'Count each value. Track the best frequency seen and a running total: when a count beats the best, the total restarts at that count; when it ties, add it. One pass over the counts does both.',
    pattern: { name: 'Counting with a running maximum', signals: ['Values in a small range', 'Aggregate over the most frequent'] },
    dryRun: { input: '1 2 2 3 1 4', steps: [{ note: 'Counts: 1→2, 2→2, 3→1, 4→1.', state: '' }, { note: 'Best 2, reached twice: 2 + 2.', state: '4' }] },
    approaches: [
      { level: 'brute', name: 'Count each element by scanning', idea: 'For every element, count its value across the array.', code: java`
for (int i = 0; i < n; i++) { int c = 0; for (int j = 0; j < n; j++) if (a[j] == a[i]) c++; f[i] = c; }`, tc: 'O(n²)', sc: 'O(n)', why: 'Repeats the same count many times.' },
      { level: 'optimal', name: 'Count array, one pass', idea: 'Track the max and its total together.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] cnt = new int[101];
        int best = 0, total = 0;
        for (int i = 0; i < n; i++) {
            int c = ++cnt[ni()];
            if (c > best) { best = c; total = c; }
            else if (c == best) total += c;
        }
        System.out.println(total);
    }
}`), tc: 'O(n)', sc: 'O(100)', why: 'Each element touches one counter.', gain: 'Linear and done while reading.' },
    ],
    edgeCases: ['All distinct: n.', 'All the same: n.', 'A tie at the maximum adds both values’ counts.'],
    related: ['a2z-frequency-sort', 'a2z-majority-element', 'lc-first-unique-number'],
  },
  {
    id: 'lc-smallest-range-i',
    gist: 'You may add any number from −k to k to each element once. Print the smallest possible gap between the largest and smallest element afterwards. Here the first line holds n and k (n up to 10⁴, values and k up to 10⁴) and the second the numbers.',
    example: '1, k 0 → 0. 0 10, k 2 → 6. 1 3 6, k 3 → 0.',
    intuition: 'Only the largest and smallest elements matter. Lower the largest by k and raise the smallest by k; everything else can move to fit in between. If that closes the gap completely, the answer is 0, otherwise it’s max − min − 2k.',
    pattern: { name: 'Reduce to the extremes', signals: ['Each element moves independently', 'Only max and min decide the gap'] },
    dryRun: { input: '0 10, k 2', steps: [{ note: 'max − min = 10, minus 2·2.', state: '6' }] },
    approaches: [
      { level: 'better', name: 'Sort first', idea: 'Sort, then use the first and last.', code: java`
Arrays.sort(a); System.out.println(Math.max(0, a[n-1] - a[0] - 2 * k));`, tc: 'O(n log n)', sc: 'O(1)', why: 'Sorts more than needed.' },
      { level: 'optimal', name: 'One pass for min and max', idea: 'max(0, max − min − 2k).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int mn = Integer.MAX_VALUE, mx = Integer.MIN_VALUE;
        for (int i = 0; i < n; i++) { int x = ni(); mn = Math.min(mn, x); mx = Math.max(mx, x); }
        System.out.println(Math.max(0, mx - mn - 2 * k));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One scan.', gain: 'No sort.' },
    ],
    edgeCases: ['k large enough: 0.', 'One element: 0.', 'This is the easy version; smallest range II forces ±k exactly.'],
    related: ['lc-smallest-range-ii', 'a2z-largest-element', 'a2z-second-largest'],
  },
];
