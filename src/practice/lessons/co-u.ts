import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch U. */
export const CO_U: Lesson[] = [
  {
    id: 'lc-largest-number',
    gist: 'Arrange a list of non-negative integers so that, written side by side, they form the largest possible number. Print it as a string (just “0” if it is all zeros). Here the first line holds n (up to 100) and the second the numbers (up to 10⁹).',
    example: '10 2 → 210. 3 30 34 5 9 → 9534330.',
    intuition: 'Two pieces a and b should go in the order that makes the bigger joined string: a before b when a+b > b+a. That comparison is consistent (it behaves like a total order), so sorting with it gives the best arrangement.',
    pattern: { name: 'Sort with a custom pairwise comparator', signals: ['Order pieces to maximise a concatenation', 'Decision depends only on two neighbours'] },
    viz: 'sort',
    dryRun: {
      input: '3 30 34 5 9',
      steps: [
        { note: '3 vs 30: 330 > 303, so 3 first. 34 vs 3: 343 > 334, so 34 first.', state: '' },
        { note: 'Sorted: 9 5 34 3 30.', state: '9534330' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every permutation', idea: 'Join each order and keep the largest.', code: java`
// n! joins`, tc: 'O(n! · L)', sc: 'O(L)', why: 'Hopeless past 10 numbers.' },
      { level: 'optimal', name: 'Comparator a+b vs b+a', idea: 'Sort strings by the joined comparison.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        br.readLine();
        String[] s = br.readLine().trim().split("\\s+");
        Arrays.sort(s, (a, b) -> (b + a).compareTo(a + b));
        if (s[0].equals("0")) { System.out.println("0"); return; }
        System.out.println(String.join("", s));
    }
}`), tc: 'O(n log n · L)', sc: 'O(n · L)', why: 'Each comparison joins two short strings.', gain: 'One sort.' },
    ],
    edgeCases: ['All zeros: print a single 0.', 'Prefix cases like 3 and 30, or 824 and 8247.', 'One number: itself.'],
    related: ['a2z-merge-sort', 'a2z-largest-odd-number', 'a2z-frequency-sort'],
  },
  {
    id: 'lc-single-number-iii',
    gist: 'Every number appears twice except two, which appear once. Print those two in increasing order, using O(1) extra memory. Here the first line holds n (up to 3·10⁴) and the second the numbers (any 32-bit int).',
    example: '1 2 1 3 2 5 → 3 5. −1 0 → −1 0.',
    intuition: 'XOR of everything leaves x ^ y, which is not zero because x ≠ y. Any set bit of it is a bit where x and y differ. Split all numbers by that bit: pairs fall into the same side and cancel, and x and y end up on different sides.',
    pattern: { name: 'XOR, then split by a differing bit', signals: ['Pairs cancel', 'Two odd ones out'] },
    dryRun: {
      input: '1 2 1 3 2 5',
      steps: [
        { note: 'XOR all: 3 ^ 5 = 6 (110). Lowest set bit: 2.', state: '' },
        { note: 'Bit 2 set: 2, 3, 2 → 3. Not set: 1, 1, 5 → 5.', state: '3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count with a hash map', idea: 'Keep values with count 1.', code: java`
for (int x : a) cnt.merge(x, 1, Integer::sum);`, tc: 'O(n)', sc: 'O(n)', why: 'Uses extra memory.' },
      { level: 'optimal', name: 'XOR and split', idea: 'Two passes, two ints of memory.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        int x = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); x ^= a[i]; }
        int bit = x & -x;                    // works even for Integer.MIN_VALUE
        int p = 0, q = 0;
        for (int v : a) if ((v & bit) != 0) p ^= v; else q ^= v;
        System.out.println(Math.min(p, q) + " " + Math.max(p, q));
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'Pairs cancel inside each group.', gain: 'No map.' },
    ],
    edgeCases: ['Negative numbers: the bit trick still works.', 'n = 2: the two numbers.', 'x ^ y can be the minimum int; its lowest bit is itself.'],
    related: ['a2z-single-number', 'a2z-ith-bit', 'a2z-xor-l-to-r'],
  },
  {
    id: 'lc-unique-binary-search-trees',
    gist: 'Count the structurally different binary search trees that store the values 1 to n. Here the input is n (1 to 19).',
    example: '3 → 5. 1 → 1.',
    intuition: 'Pick the root r. Values below r form the left subtree and values above form the right, and any left shape combines with any right shape. The count depends only on sizes: G(n) = sum over r of G(r − 1) × G(n − r), with G(0) = 1. These are the Catalan numbers.',
    pattern: { name: 'DP over the root choice', signals: ['Count trees or bracketings', 'Split into independent left and right parts'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'G(0)=1, G(1)=1, G(2)=2.', state: '' },
        { note: 'G(3) = G0·G2 + G1·G1 + G2·G0 = 2 + 1 + 2.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Plain recursion', idea: 'Recompute G for each split.', code: java`
static long g(int n) { if (n <= 1) return 1; long s = 0; for (int r = 1; r <= n; r++) s += g(r - 1) * g(n - r); return s; }`, tc: 'Exponential', sc: 'O(n)', why: 'Same sizes solved again and again.' },
      { level: 'better', name: 'Bottom-up DP', idea: 'Fill G from 0 to n.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] g = new long[n + 1];
        g[0] = 1;
        for (int m = 1; m <= n; m++)
            for (int r = 1; r <= m; r++) g[m] += g[r - 1] * g[m - r];
        System.out.println(g[n]);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Each size built from smaller ones.', gain: 'Polynomial.' },
      { level: 'optimal', name: 'Catalan formula', idea: 'C(n+1) = C(n) · 2(2n + 1) / (n + 2).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long c = 1;
        for (int i = 0; i < n; i++) c = c * 2 * (2 * i + 1) / (i + 2);   // stays exact at each step
        System.out.println(c);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Closed form.', gain: 'Linear; the DP is easier to explain in interviews.' },
    ],
    edgeCases: ['n = 19 gives 1,767,263,190, past int range.', 'G(0) = 1 is the empty tree.', 'Divide after multiplying to keep it exact.'],
    related: ['a2z-search-bst', 'a2z-unique-paths', 'a2z-validate-bst'],
  },
  {
    id: 'lc-count-subarrays-with-fixed-bounds',
    gist: 'Count the subarrays whose minimum is exactly minK and whose maximum is exactly maxK. Here the first line holds n, minK and maxK (n up to 10⁵, values up to 10⁶), and the second the numbers.',
    example: '1 3 5 2 7 5, minK 1, maxK 5 → 2. 1 1 1 1, minK 1, maxK 1 → 10.',
    intuition: 'For each right end i, remember three positions: the last value outside [minK, maxK] (bad), the last minK, and the last maxK. A valid subarray ending at i must start after bad and at or before both of the other two, so it adds max(0, min(lastMin, lastMax) − bad).',
    pattern: { name: 'Count subarrays by their right end with last-seen indices', signals: ['Exact min and max', 'Counting all subarrays'] },
    dryRun: {
      input: '1 3 5 2 7 5, minK 1, maxK 5',
      steps: [
        { note: 'At index 2 (5): lastMin 0, lastMax 2, bad −1 → 1. At 3: +1.', state: '2' },
        { note: 'At 4 (7): bad = 4. At 5: lastMin 0 < bad → 0.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray with running min and max', idea: 'Extend each start to the right.', code: java`
for (int i = 0; i < n; i++) { int mn = MAX, mx = MIN; for (int j = i; j < n; j++) { /* update, count */ } }`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Three last-seen indices', idea: 'O(1) per right end.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), lo = ni(), hi = ni();
        long ans = 0;
        int bad = -1, lastMin = -1, lastMax = -1;
        for (int i = 0; i < n; i++) {
            int x = ni();
            if (x < lo || x > hi) bad = i;
            if (x == lo) lastMin = i;
            if (x == hi) lastMax = i;
            ans += Math.max(0, Math.min(lastMin, lastMax) - bad);
        }
        System.out.println(ans);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each start position counted at once.', gain: 'Linear.' },
    ],
    edgeCases: ['minK equals maxK: every run of that value.', 'minK greater than maxK cannot happen in valid input.', 'Counts reach 5·10⁹, so use long.'],
    related: ['a2z-nice-subarrays', 'a2z-binary-subarrays-sum', 'lc-find-subarrays-with-equal-sum'],
  },
  {
    id: 'lc-my-calendar-i',
    gist: 'Book events [start, end) one at a time. A booking succeeds (print true) if it does not overlap any accepted event, and then it is kept; otherwise print false. Here the first line holds q (up to 10⁵), then one “start end” per line (0 ≤ start < end ≤ 10⁹).',
    example: '[10,20) true, [15,25) false, [20,30) true.',
    intuition: 'Keep accepted events in a sorted map from start to end. A new event can only clash with the closest event starting at or before it, or the closest one starting after it. Check those two neighbours.',
    pattern: { name: 'Ordered map with floor and ceiling lookups', signals: ['Insert intervals online', 'Reject on overlap'] },
    dryRun: {
      input: '[10,20), [15,25), [20,30)',
      steps: [
        { note: 'Empty: accept 10→20.', state: 'true' },
        { note: '15: floor is 10 with end 20 > 15, clash.', state: 'false' },
        { note: '20: floor end 20 ≤ 20, no ceiling: accept.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check against every event', idea: 'Two intervals overlap when s < e2 and s2 < e.', code: java`
for (int[] b : booked) if (s < b[1] && b[0] < e) return false;`, tc: 'O(q²)', sc: 'O(q)', why: 'Quadratic over many bookings.' },
      { level: 'optimal', name: 'TreeMap neighbours', idea: 'Only two candidates can clash.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int q = ni();
        TreeMap<Integer, Integer> cal = new TreeMap<>();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int s = ni(), e = ni();
            Map.Entry<Integer, Integer> f = cal.floorEntry(s);
            Integer c = cal.ceilingKey(s);
            boolean ok = (f == null || f.getValue() <= s) && (c == null || c >= e);
            if (ok) cal.put(s, e);
            out.append(ok).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(log q) per booking', sc: 'O(q)', why: 'Accepted events never overlap, so neighbours decide.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['Touching events like [10,20) and [20,30) are fine.', 'Same start as an existing event: clash.', 'A rejected event is not stored.'],
    related: ['a2z-insert-interval', 'a2z-non-overlapping-intervals', 'lc-meeting-scheduler'],
  },
  {
    id: 'lc-find-the-winner-of-the-circular-game',
    gist: 'n friends 1..n sit in a circle. Starting from friend 1, count k friends clockwise (including the one you start on); the last one counted leaves, and counting restarts from the next friend. Print the last friend left. Here the input is n and k (up to 10⁵).',
    example: 'n 5, k 2 → 3. n 6, k 5 → 1.',
    intuition: 'This is the Josephus problem. After one person leaves, the game continues with n − 1 people, just renumbered to start k places later. So winner(n) = (winner(n − 1) + k) mod n with zero-based labels, and winner(1) = 0.',
    pattern: { name: 'Josephus recurrence', signals: ['Elimination around a circle', 'Every k-th person removed'] },
    dryRun: {
      input: 'n 5, k 2',
      steps: [
        { note: 'w1 = 0, w2 = 0, w3 = 2, w4 = 0, w5 = 2.', state: '' },
        { note: 'Zero-based 2 is friend 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate with a list', idea: 'Remove index (i + k − 1) mod size each round.', code: java`
List<Integer> c = new ArrayList<>(); /* 1..n */ int i = 0; while (c.size() > 1) { i = (i + k - 1) % c.size(); c.remove(i); }`, tc: 'O(n²)', sc: 'O(n)', why: 'Each removal shifts the list.' },
      { level: 'optimal', name: 'Josephus recurrence', idea: 'Iterate sizes 2..n.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int w = 0;
        for (int m = 2; m <= n; m++) w = (int) ((w + (long) k) % m);
        System.out.println(w + 1);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One step per circle size.', gain: 'No simulation.' },
    ],
    edgeCases: ['k = 1: friend n wins.', 'n = 1: friend 1.', 'k larger than n is fine with mod.'],
    related: ['a2z-queue-using-array', 'lc-design-circular-queue', 'a2z-unique-paths'],
  },
  {
    id: 'lc-maximum-performance-of-a-team',
    gist: 'Each of n engineers has a speed and an efficiency. Choose at most k of them; team performance is (sum of speeds) × (minimum efficiency). Print the best performance modulo 10⁹+7 (take the maximum first, then the remainder). Here the first line holds n and k (up to 10⁵), then the speeds (up to 10⁵), then the efficiencies (up to 10⁸).',
    example: 'speeds 2 10 3 1 5 8, efficiencies 5 4 3 9 7 2, k 2 → 60. Same with k 3 → 68.',
    intuition: 'Fix the member with the lowest efficiency. Sort by efficiency descending; when you reach engineer i, everyone before has efficiency at least as high, so any team from them plus i has minimum efficiency eff[i]. Take the fastest up to k − 1 of the earlier ones with a min-heap of speeds.',
    pattern: { name: 'Sort by one key, heap the other', signals: ['Sum times minimum', 'At most k members'] },
    viz: 'heap',
    dryRun: {
      input: 'k 2',
      steps: [
        { note: 'By efficiency: (9,1) (7,5) (5,2) (4,10) …', state: '' },
        { note: 'At (4,10): keep speeds 10 and 5, sum 15 × 4 = 60.', state: '60' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every team of size up to k', idea: 'Evaluate each.', code: java`
// sum of C(n, j) for j <= k`, tc: 'Exponential', sc: 'O(k)', why: 'Hopeless.' },
      { level: 'optimal', name: 'Sort by efficiency, min-heap of speeds', idea: 'Keep the k largest speeds seen so far.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] sp = new int[n], ef = new int[n];
        for (int i = 0; i < n; i++) sp[i] = ni();
        for (int i = 0; i < n; i++) ef[i] = ni();
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> ef[b] - ef[a]);
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        long sum = 0, best = 0;
        for (int i : idx) {
            pq.add(sp[i]); sum += sp[i];
            if (pq.size() > k) sum -= pq.poll();
            best = Math.max(best, sum * ef[i]);
        }
        System.out.println(best % 1_000_000_007L);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort, n heap operations.', gain: 'Tries every minimum once.' },
    ],
    edgeCases: ['Compare before taking the remainder.', 'Products reach 10¹⁸, which still fits in long.', 'A team of one can be best.'],
    related: ['lc-maximum-subsequence-score', 'a2z-kth-largest-array', 'lc-best-team-with-no-conflicts'],
  },
  {
    id: 'lc-minimum-number-of-vertices-to-reach-all-nodes',
    gist: 'A directed acyclic graph has nodes 0..n−1. Print the smallest set of nodes from which every node can be reached, in increasing order. Here the first line holds n and m (up to 10⁵), then m lines “from to”.',
    example: 'n 6, edges 0→1 0→2 2→5 3→4 4→2 → 0 3.',
    intuition: 'A node with no incoming edge can only be reached by choosing it, so all of them must be in the set. And they are enough: walk backwards from any node along incoming edges; in a DAG this ends at a node with no incoming edge.',
    pattern: { name: 'In-degree zero nodes', signals: ['DAG reachability from a minimal start set', 'Sources of a graph'] },
    viz: 'graph',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'In-degrees: 1→1, 2→2, 4→1, 5→1.', state: '' },
        { note: 'Zero in-degree: 0 and 3.', state: '0 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try subsets with reachability', idea: 'Smallest subset reaching all nodes.', code: java`
// 2^n subsets × BFS`, tc: 'Exponential', sc: 'O(n + m)', why: 'Hopeless.' },
      { level: 'optimal', name: 'Count in-degrees', idea: 'Mark every edge target.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        boolean[] hasIn = new boolean[n];
        for (int i = 0; i < m; i++) { ni(); hasIn[ni()] = true; }
        StringBuilder sb = new StringBuilder();
        for (int v = 0; v < n; v++) if (!hasIn[v]) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(n)', why: 'One pass over edges.', gain: 'No search at all.' },
    ],
    edgeCases: ['No edges: every node.', 'A chain: only its first node.', 'Only works because the graph has no cycles.'],
    related: ['a2z-topo-sort', 'a2z-course-schedule', 'lc-parallel-courses-iii'],
  },
];
