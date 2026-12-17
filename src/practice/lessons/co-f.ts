import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch F. */
export const CO_F: Lesson[] = [
  {
    id: 'lc-text-justification',
    gist: 'Lay words out in lines of exactly maxWidth characters. Put as many words on a line as fit with single spaces, then spread extra spaces between words as evenly as possible, giving the left gaps one more when it does not divide evenly. A line with one word, and the last line, are left-aligned and padded with spaces on the right. Here the first line holds n and maxWidth (n up to 300, width up to 100), the second the words (each at most maxWidth long). Print each line between | marks so the spaces show.',
    example: 'This is an example of text justification., width 16 → |This    is    an|, |example  of text|, |justification.  |.',
    intuition: 'Work line by line. Greedily take words while their lengths plus one space between each still fit. Then the spaces to share are width minus the letters, across (words − 1) gaps: each gap gets spaces / gaps, and the first spaces % gaps gaps get one more. Single-word lines and the last line are the exceptions.',
    pattern: { name: 'Greedy line filling, then careful spacing', signals: ['Formatting text to a width', 'Even distribution with leftovers to the left'] },
    dryRun: {
      input: 'line “This is an”, width 16',
      steps: [
        { note: 'Letters 4 + 2 + 2 = 8, spaces 8 over 2 gaps.', state: '4 and 4' },
        { note: 'Next line “example of text”: letters 13, spaces 3 over 2 gaps → 2 and 1.', state: '|example  of text|' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Add spaces one at a time', idea: 'Insert a space into gaps round-robin until the line is full.', code: java`
while (len < width) { gaps[g % (k - 1)]++; g++; len++; }`, tc: 'O(n · width)', sc: 'O(width)', why: 'Works, but arithmetic does it directly.' },
      { level: 'optimal', name: 'Divide and remainder per line', idea: 'Base spaces plus one extra for the first few gaps.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), width = Integer.parseInt(st.nextToken());
        String[] w = br.readLine().trim().split(" +");
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < n) {
            int j = i, letters = 0;
            while (j < n && letters + w[j].length() + (j - i) <= width) letters += w[j++].length();
            StringBuilder line = new StringBuilder();
            int gaps = j - i - 1;
            if (j == n || gaps == 0) {                              // last line or one word: left-aligned
                for (int k = i; k < j; k++) { if (k > i) line.append(' '); line.append(w[k]); }
                while (line.length() < width) line.append(' ');
            } else {
                int spaces = width - letters, each = spaces / gaps, extra = spaces % gaps;
                for (int k = i; k < j; k++) {
                    line.append(w[k]);
                    if (k < j - 1) line.append(" ".repeat(each + (k - i < extra ? 1 : 0)));
                }
            }
            out.append('|').append(line).append("|\n");
            i = j;
        }
        System.out.print(out);
    }
}`), tc: 'O(total letters)', sc: 'O(width)', why: 'Each word is placed once.', gain: 'No trial and error.' },
    ],
    edgeCases: ['A word exactly maxWidth long fills a line alone.', 'The last line is never stretched.', 'Remainder spaces go to the leftmost gaps.'],
    related: ['lc-zigzag-conversion', 'a2z-reverse-words', 'lc-string-compression'],
  },
  {
    id: 'lc-bus-routes',
    gist: 'Each bus loops forever through its list of stops. Starting at stop source, what is the fewest buses you must take to reach stop target? Print −1 if impossible and 0 if source equals target. Here the first line holds the number of buses b (up to 500), then b lines each with a count and that bus’s stops (all stops together up to 10⁵, stop numbers below 10⁶), then a line “source target”.',
    example: 'buses [1 2 7] and [3 6 7], from 1 to 6 → 2.',
    intuition: 'What you count is buses, not stops, so search over buses. BFS starts with every bus that passes the source (1 bus taken). From a bus you can switch to any bus sharing one of its stops. A map from stop to buses gives those switches; mark each stop as used once so its bus list is not scanned again.',
    pattern: { name: 'BFS on a different graph (routes as nodes)', signals: ['Minimise transfers, not distance', 'Many stops per route'] },
    viz: 'traversal',
    dryRun: {
      input: '[1 2 7] [3 6 7], 1 → 6',
      steps: [
        { note: 'Stop 1 is on bus 0: level 1 = {bus 0}.', state: '' },
        { note: 'Bus 0 reaches 7, which bus 1 also serves: level 2 = {bus 1}.', state: '' },
        { note: 'Bus 1 serves 6.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS over stops, counting buses with 0-1 weights', idea: 'Stay on a bus for free, switch for 1.', code: java`
// state (stop, bus); riding to the next stop costs 0, changing bus costs 1`, tc: 'O(total stops · buses)', sc: 'Large', why: 'Many states.' },
      { level: 'optimal', name: 'BFS over buses', idea: 'Expand each stop’s bus list only once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int b = ni();
        int[][] route = new int[b][];
        Map<Integer, List<Integer>> busesAt = new HashMap<>();
        for (int i = 0; i < b; i++) {
            int k = ni();
            route[i] = new int[k];
            for (int t = 0; t < k; t++) {
                route[i][t] = ni();
                busesAt.computeIfAbsent(route[i][t], x -> new ArrayList<>()).add(i);
            }
        }
        int source = ni(), target = ni();
        if (source == target) { System.out.println(0); return; }
        boolean[] busUsed = new boolean[b];
        Set<Integer> stopUsed = new HashSet<>();
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int bus : busesAt.getOrDefault(source, List.of())) { busUsed[bus] = true; q.add(bus); }
        stopUsed.add(source);
        for (int taken = 1; !q.isEmpty(); taken++) {
            for (int size = q.size(); size > 0; size--) {
                int bus = q.poll();
                for (int stop : route[bus]) {
                    if (stop == target) { System.out.println(taken); return; }
                    if (!stopUsed.add(stop)) continue;             // this stop's buses are already queued
                    for (int nb : busesAt.get(stop))
                        if (!busUsed[nb]) { busUsed[nb] = true; q.add(nb); }
                }
            }
        }
        System.out.println(-1);
    }
}`), tc: 'O(total stops)', sc: 'O(total stops)', why: 'Each bus and each stop is expanded once.', gain: 'The search size is the input size.' },
    ],
    edgeCases: ['source = target: 0, even if no bus serves it.', 'Source not on any bus: −1.', 'A stop listed twice on one route.'],
    related: ['a2z-word-ladder', 'a2z-shortest-path-unit', 'lc-snakes-and-ladders'],
  },
  {
    id: 'lc-max-stack',
    gist: 'A stack that also supports peekMax (largest value) and popMax (remove the largest value, the topmost one if there are ties). Here the first line holds q (up to 10⁵), then q lines “push x”, “pop”, “top”, “peekMax” or “popMax”. Every call except push prints a value; pop, top and the max calls only happen when the stack is not empty.',
    example: 'push 5, push 1, push 5, top → 5, popMax → 5, top → 1, peekMax → 5, pop → 1, top → 5.',
    intuition: 'popMax may remove something from the middle, so a plain stack is not enough. Give each push an increasing id and keep the elements in two ordered structures: one by id (the stack order) and one by (value, id) (the max order, with the newest equal value last). Every operation removes the same element from both.',
    pattern: { name: 'Two ordered sets with shared ids', signals: ['Stack plus max', 'Remove from the middle by value'] },
    dryRun: {
      input: 'push 5, 1, 5, popMax',
      steps: [
        { note: 'By id: (0,5) (1,1) (2,5). By value: (1,id1) (5,id0) (5,id2).', state: '' },
        { note: 'popMax takes (5, id 2), the newest 5, and removes id 2 from the stack set.', state: 'top 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'List with a scan', idea: 'popMax scans for the topmost max and removes it.', code: java`
int idx = -1; for (int i = list.size() - 1; i >= 0; i--) if (idx < 0 || list.get(i) > list.get(idx)) idx = i; list.remove(idx);`, tc: 'O(n) for max calls', sc: 'O(n)', why: 'Linear max operations.' },
      { level: 'better', name: 'Two stacks', idea: 'A max stack alongside; popMax pops into a buffer until the max, then pushes back.', code: java`
// the classic two-stack trick: O(1) peekMax, O(n) popMax`, tc: 'O(n) popMax', sc: 'O(n)', why: 'popMax can still be linear.' },
      { level: 'optimal', name: 'Two TreeSets keyed by id', idea: 'O(log n) for every operation.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int q = Integer.parseInt(br.readLine().trim());
        TreeSet<long[]> byId = new TreeSet<>((a, b) -> Long.compare(a[1], b[1]));
        TreeSet<long[]> byVal = new TreeSet<>((a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        long nextId = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            switch (op) {
                case "push" -> { long[] e = {Long.parseLong(st.nextToken()), nextId++}; byId.add(e); byVal.add(e); }
                case "pop" -> { long[] e = byId.pollLast(); byVal.remove(e); out.append(e[0]).append('\n'); }
                case "top" -> out.append(byId.last()[0]).append('\n');
                case "peekMax" -> out.append(byVal.last()[0]).append('\n');
                default -> { long[] e = byVal.pollLast(); byId.remove(e); out.append(e[0]).append('\n'); }   // newest max
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(log n) per operation', sc: 'O(n)', why: 'Balanced trees in both orders.', gain: 'popMax is no longer linear.' },
    ],
    edgeCases: ['Equal maxima: popMax takes the one nearest the top, which is the one with the largest id.', 'Removing by array identity works because both sets hold the same array object.', 'Negative values.'],
    related: ['a2z-min-stack', 'a2z-stack-using-array', 'a2z-kth-largest-stream'],
  },
  {
    id: 'lc-longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit',
    gist: 'Find the longest contiguous subarray in which the difference between any two elements is at most limit. Here the first line holds n and limit (n up to 10⁵, limit up to 10⁹) and the second the numbers (1 to 10⁹).',
    example: '8 2 4 7, limit 4 → 2. 10 1 2 4 7 2, limit 5 → 4 (2 4 7 2).',
    intuition: 'Every pair differs by at most limit exactly when max − min ≤ limit. Slide a window and keep its max and min available in O(1) with two monotonic deques: one decreasing (front is the max) and one increasing (front is the min). When max − min is too big, move the left edge and drop fronts that leave the window.',
    pattern: { name: 'Sliding window with monotonic deques', signals: ['Window max and min together', 'Longest valid window'] },
    viz: 'window',
    dryRun: {
      input: '10 1 2 4 7 2, limit 5',
      steps: [
        { note: 'Window [10, 1]: 10 − 1 > 5, move left past 10.', state: 'len 1' },
        { note: '[1 2 4]: 4 − 1 = 3. [1 2 4 7]: 6 > 5, drop 1.', state: 'len 3' },
        { note: '[2 4 7 2]: 7 − 2 = 5.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every start, extend with running max and min', idea: 'Stop when the gap is too big.', code: java`
for (int i = 0; i < n; i++) { int mx = a[i], mn = a[i]; for (int j = i; j < n; j++) { mx = Math.max(mx, a[j]); mn = Math.min(mn, a[j]); if (mx - mn > limit) break; best = Math.max(best, j - i + 1); } }`, tc: 'O(n²)', sc: 'O(1)', why: 'A large limit makes every scan long.' },
      { level: 'better', name: 'Window with a TreeMap', idea: 'Counts in a sorted map give max and min in log n.', code: java`
TreeMap<Integer, Integer> cnt; /* add right, remove left while lastKey - firstKey > limit */`, tc: 'O(n log n)', sc: 'O(n)', why: 'Fine, with tree overhead.' },
      { level: 'optimal', name: 'Two monotonic deques', idea: 'Max and min in O(1) amortised.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), limit = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int[] mx = new int[n], mn = new int[n];            // deques of indices
        int mxH = 0, mxT = 0, mnH = 0, mnT = 0, left = 0, best = 0;
        for (int r = 0; r < n; r++) {
            while (mxT > mxH && a[mx[mxT - 1]] <= a[r]) mxT--;
            mx[mxT++] = r;
            while (mnT > mnH && a[mn[mnT - 1]] >= a[r]) mnT--;
            mn[mnT++] = r;
            while ((long) a[mx[mxH]] - a[mn[mnH]] > limit) {
                left++;
                if (mx[mxH] < left) mxH++;                 // front left the window
                if (mn[mnH] < left) mnH++;
            }
            best = Math.max(best, r - left + 1);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each index enters and leaves each deque once.', gain: 'Linear.' },
    ],
    edgeCases: ['limit 0: longest run of equal values.', 'All values within limit: n.', 'A single element always qualifies.'],
    related: ['a2z-max-consecutive-ones-iii', 'a2z-sliding-window-maximum', 'lc-subarray-product-less-than-k'],
  },
  {
    id: 'lc-maximum-product-of-three-numbers',
    gist: 'Find the largest product of any three numbers in the array. Here the first line holds n (3 to 10⁴) and the second the numbers (−1000 to 1000).',
    example: '1 2 3 → 6. 1 2 3 4 → 24. −100 −98 −1 2 3 4 → 39200.',
    intuition: 'The best product uses either the three largest numbers, or the two most negative numbers (whose product is positive) with the largest one. Those two candidates cover every case, and you only need the top three and bottom two values, found in one pass.',
    pattern: { name: 'Track a few extremes', signals: ['Product with signs', 'Only the largest and smallest values matter'] },
    dryRun: {
      input: '−100 −98 −1 2 3 4',
      steps: [
        { note: 'Top three 4 3 2: 24.', state: '' },
        { note: 'Bottom two −100 −98 with 4: 39200.', state: '39200' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All triples', idea: 'Three loops.', code: java`
for (i) for (j > i) for (k > j) best = Math.max(best, a[i] * a[j] * a[k]);`, tc: 'O(n³)', sc: 'O(1)', why: '10¹² for n = 10⁴.' },
      { level: 'better', name: 'Sort', idea: 'Compare the two candidates from the ends.', code: java`
Arrays.sort(a); return Math.max(a[n-1] * a[n-2] * a[n-3], a[0] * a[1] * a[n-1]);`, tc: 'O(n log n)', sc: 'O(1)', why: 'Simple.' },
      { level: 'optimal', name: 'One pass for five values', idea: 'Keep max1 ≥ max2 ≥ max3 and min1 ≤ min2.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int max1 = Integer.MIN_VALUE, max2 = Integer.MIN_VALUE, max3 = Integer.MIN_VALUE;
        int min1 = Integer.MAX_VALUE, min2 = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            int x = ni();
            if (x > max1) { max3 = max2; max2 = max1; max1 = x; }
            else if (x > max2) { max3 = max2; max2 = x; }
            else if (x > max3) max3 = x;
            if (x < min1) { min2 = min1; min1 = x; }
            else if (x < min2) min2 = x;
        }
        long a = (long) max1 * max2 * max3, b = (long) min1 * min2 * max1;
        System.out.println(Math.max(a, b));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No sort.' },
    ],
    edgeCases: ['All negative: the three largest (closest to zero) give the least negative product.', 'Zeros.', 'n = 3: the only triple.'],
    related: ['a2z-maximum-product-subarray', 'a2z-three-sum', 'lc-product-of-array-except-self'],
  },
  {
    id: 'lc-minimum-number-of-taps-to-open-to-water-a-garden',
    gist: 'A garden covers [0, n] and tap i at position i waters [i − ranges[i], i + ranges[i]]. Find the fewest taps that water the whole garden, or −1. Here the first line holds n (up to 10⁴) and the second the n + 1 ranges (0 to 100).',
    example: 'n 5, ranges 3 4 1 1 0 0 → 1 (tap 1 covers [−3, 5]). n 3, ranges 0 0 0 0 → −1.',
    intuition: 'Turn each tap into an interval, then this is “cover a line with the fewest intervals”, which is Jump Game II. For every left end, record the furthest right end reachable. Walk from 0: inside the current reach, track the furthest next reach; when you pass the current reach, you must open one more tap.',
    pattern: { name: 'Interval cover as jump game', signals: ['Cover [0, n] with fewest intervals', 'Greedy furthest reach'] },
    viz: 'intervals',
    dryRun: {
      input: 'n 5, ranges 3 4 1 1 0 0',
      steps: [
        { note: 'Furthest reach from 0: tap 0 gives 3, tap 1 gives 5.', state: 'reach[0] = 5' },
        { note: 'One tap reaches 5.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DP over positions', idea: 'dp[x] = fewest taps to water [0, x]; for each tap update its interval.', code: java`
for each tap (l, r): for (int x = l; x <= r; x++) dp[r] = Math.min(dp[r], dp[x] + 1);`, tc: 'O(n · R)', sc: 'O(n)', why: 'Works, slower than greedy.' },
      { level: 'optimal', name: 'Furthest reach per start, then jumps', idea: 'Count how often you must extend the reach.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] reach = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            int r = ni(), l = Math.max(0, i - r);
            reach[l] = Math.max(reach[l], Math.min(n, i + r));
        }
        int taps = 0, curEnd = 0, nextEnd = 0;
        for (int x = 0; x < n; x++) {
            nextEnd = Math.max(nextEnd, reach[x]);
            if (x == curEnd) {                          // must open another tap here
                if (nextEnd <= x) { System.out.println(-1); return; }
                taps++;
                curEnd = nextEnd;
            }
        }
        System.out.println(taps);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass over positions.', gain: 'Linear, same as Jump Game II.' },
    ],
    edgeCases: ['A gap that no tap covers: −1.', 'Touching intervals [0, 2] and [2, 5] are enough; the garden is continuous.', 'Ranges that run past 0 or n are clipped.'],
    related: ['a2z-jump-game-ii', 'a2z-non-overlapping-intervals', 'lc-gas-station'],
  },
  {
    id: 'lc-contains-duplicate-iii',
    gist: 'Is there a pair of different indices i, j with |i − j| ≤ indexDiff and |a[i] − a[j]| ≤ valueDiff? Here the first line holds n, indexDiff and valueDiff (n up to 10⁵, indexDiff 1 to n, valueDiff 0 to 10⁹) and the second the numbers (−10⁹ to 10⁹). Print true or false.',
    example: '1 2 3 1, 3, 0 → true. 1 5 9 1 5 9, 2, 3 → false.',
    intuition: 'Keep a sliding window of the last indexDiff values and ask “is any value within valueDiff of the new one?”. Bucketing answers that in O(1): use buckets of width valueDiff + 1. Two values in the same bucket are close enough; otherwise only the two neighbouring buckets can hold a close value. Each bucket holds at most one value, or you would already have answered true.',
    pattern: { name: 'Buckets of width t + 1 in a sliding window', signals: ['Near-duplicate within a distance', 'Both index and value closeness'] },
    dryRun: {
      input: '1 5 9 1 5 9, k 2, t 3',
      steps: [
        { note: 'Width 4: 1 → bucket 0, 5 → 1 (5 − 1 = 4 > 3), 9 → 2 (9 − 5 = 4).', state: '' },
        { note: 'At 1 (index 3), bucket 0 holds nothing: index 0 left the window.', state: '' },
        { note: 'No close pair ever appears.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check the last k values', idea: 'Compare each with its previous k neighbours.', code: java`
for (int i = 0; i < n; i++) for (int j = Math.max(0, i - k); j < i; j++) if (Math.abs((long) a[i] - a[j]) <= t) return true;`, tc: 'O(n · k)', sc: 'O(1)', why: 'k can be n.' },
      { level: 'better', name: 'TreeSet window', idea: 'ceiling(x − t) ≤ x + t.', code: java`
Long c = set.ceiling((long) x - t); if (c != null && c <= (long) x + t) return true;`, tc: 'O(n log k)', sc: 'O(k)', why: 'Logarithmic per element.' },
      { level: 'optimal', name: 'Buckets', idea: 'O(1) per element.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni(), t = ni();
        long w = (long) t + 1;
        Map<Long, Long> bucket = new HashMap<>();
        long[] a = new long[n];
        boolean found = false;
        for (int i = 0; i < n && !found; i++) {
            a[i] = ni();
            long id = Math.floorDiv(a[i], w);              // floorDiv keeps negatives right
            if (bucket.containsKey(id)) found = true;
            else if (bucket.containsKey(id - 1) && a[i] - bucket.get(id - 1) <= t) found = true;
            else if (bucket.containsKey(id + 1) && bucket.get(id + 1) - a[i] <= t) found = true;
            bucket.put(id, a[i]);
            if (i >= k) bucket.remove(Math.floorDiv(a[i - k], w));   // leaves the window
        }
        System.out.println(found);
    }
}`), tc: 'O(n)', sc: 'O(k)', why: 'Each element touches three buckets.', gain: 'No tree.' },
    ],
    edgeCases: ['Negative values need floor division, not truncation.', 't = 0 means exact duplicates.', 'Use long: differences can reach 2·10⁹.'],
    related: ['lc-contains-duplicate-ii', 'a2z-two-sum', 'lc-longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit'],
  },
  {
    id: 'lc-smallest-string-with-swaps',
    gist: 'You may swap the characters at any listed pair of indices as often as you like. Return the smallest string you can make. Here the first line is the string (up to 10⁵ lowercase letters), the second the number of pairs m (up to 10⁵), then m lines “a b”.',
    example: 'dcab with pairs (0,3) (1,2) → bacd. With (0,3) (1,2) (0,2) → abcd.',
    intuition: 'Swaps chain: if 0 swaps with 3 and 3 with 2, the letters at 0, 2 and 3 can be arranged in any order. So group indices into connected components with union-find. Inside each component, sort its letters and write them back into its sorted indices.',
    pattern: { name: 'Union-find components, sort within each', signals: ['Unlimited swaps along pairs', 'Free rearrangement inside groups'] },
    dryRun: {
      input: 'dcab, (0,3) (1,2) (0,2)',
      steps: [
        { note: 'All four indices join one component.', state: '' },
        { note: 'Letters d c a b sorted: a b c d into indices 0 1 2 3.', state: 'abcd' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS over strings', idea: 'Try swaps until no smaller string appears.', code: java`
// explore every reachable string`, tc: 'Exponential', sc: 'Exponential', why: 'Way too many strings.' },
      { level: 'optimal', name: 'DSU plus counting sort per group', idea: 'Each component gets its letters in order.', code: prog(HEAD, java`
    static int[] parent;
    static int find(int x) { while (parent[x] != x) x = parent[x] = parent[parent[x]]; return x; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        char[] s = br.readLine().trim().toCharArray();
        int n = s.length, m = Integer.parseInt(br.readLine().trim());
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        for (int i = 0; i < m; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int a = find(Integer.parseInt(st.nextToken())), b = find(Integer.parseInt(st.nextToken()));
            if (a != b) parent[a] = b;
        }
        Map<Integer, int[]> letters = new HashMap<>();        // root -> 26 counts
        for (int i = 0; i < n; i++) letters.computeIfAbsent(find(i), x -> new int[26])[s[i] - 'a']++;
        char[] out = new char[n];
        for (int i = 0; i < n; i++) {                          // indices in order take the smallest left
            int[] c = letters.get(find(i));
            int ch = 0;
            while (c[ch] == 0) ch++;
            c[ch]--;
            out[i] = (char) ('a' + ch);
        }
        System.out.println(new String(out));
    }
}`), tc: 'O((n + m) α(n) + 26n)', sc: 'O(n)', why: 'Union-find plus counting.', gain: 'Counting replaces sorting each group.' },
    ],
    edgeCases: ['No pairs: the string itself.', 'Repeated or self pairs.', 'One big component: the sorted string.'],
    related: ['a2z-disjoint-set', 'a2z-accounts-merge', 'a2z-number-of-provinces'],
  },
];
