import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch Y. */
export const CO_Y: Lesson[] = [
  {
    id: 'lc-contiguous-array',
    gist: 'In an array of 0s and 1s, print the length of the longest contiguous block with as many 0s as 1s. Here the first line holds n (up to 10⁵) and the second the bits.',
    example: '0 1 → 2. 0 1 0 → 2. 0 0 1 0 1 1 → 6.',
    intuition: 'Count a 1 as +1 and a 0 as −1. A block is balanced exactly when its sum is 0, which means the running total at its end equals the running total just before its start. Remember the first index where each running total appeared; the farthest repeat gives the longest block.',
    pattern: { name: 'Prefix sums with first-seen index', signals: ['Longest subarray with sum 0', 'Balance two kinds of items'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '0 0 1 0 1 1',
      steps: [
        { note: 'Totals −1 −2 −1 −2 −1 0, with 0 first seen before the start.', state: '' },
        { note: 'Total 0 at index 5, first seen at −1: length 6.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray', idea: 'Count zeros and ones for each start and end.', code: java`
for (int i = 0; i < n; i++) { int bal = 0; for (int j = i; j < n; j++) { bal += a[j] == 1 ? 1 : -1; if (bal == 0) best = Math.max(best, j - i + 1); } }`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'First index of each running total', idea: 'Totals lie in [−n, n], so an array works as the map.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] first = new int[2 * n + 1];
        Arrays.fill(first, -2);
        first[n] = -1;                         // total 0 before index 0
        int bal = 0, best = 0;
        for (int i = 0; i < n; i++) {
            bal += ni() == 1 ? 1 : -1;
            if (first[bal + n] == -2) first[bal + n] = i;
            else best = Math.max(best, i - first[bal + n]);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass with constant-time lookups.', gain: 'Linear.' },
    ],
    edgeCases: ['All the same bit: 0.', 'Keep the first index, never overwrite it.', 'The whole array can be the answer.'],
    related: ['a2z-longest-subarray-sum-k', 'a2z-subarray-sum-k', 'lc-make-sum-divisible-by-p'],
  },
  {
    id: 'lc-max-number-of-k-sum-pairs',
    gist: 'In one operation you remove two numbers whose sum is k. Print the most operations you can do. Here the first line holds n and k (n up to 10⁵, values and k up to 10⁹), and the second the numbers.',
    example: '1 2 3 4, k 5 → 2. 3 1 3 4 3, k 6 → 1.',
    intuition: 'Each number x can only pair with k − x. Walk through the numbers with a count of unmatched values: if a k − x is waiting, pair it and use one up; otherwise leave x waiting. Greedy pairing never loses, because any partner of x is interchangeable with any other.',
    pattern: { name: 'Two-sum with counts', signals: ['Pairs summing to a target', 'Each element used once'] },
    viz: 'two-pointers',
    dryRun: {
      input: '3 1 3 4 3, k 6',
      steps: [
        { note: '3 waits. 1 waits. 3 pairs with 3: 1 operation.', state: '1' },
        { note: '4 needs 2: waits. 3 needs 3: none waiting, waits.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Pair by nested search', idea: 'For each unused number search for a partner.', code: java`
// mark used; O(n) search per element`, tc: 'O(n²)', sc: 'O(n)', why: 'Too slow.' },
      { level: 'better', name: 'Sort and two pointers', idea: 'Move ends inward by comparing the sum with k.', code: java`
Arrays.sort(a); int i = 0, j = n - 1; while (i < j) { long s = (long) a[i] + a[j]; if (s == k) { ops++; i++; j--; } else if (s < k) i++; else j--; }`, tc: 'O(n log n)', sc: 'O(1)', why: 'Sorting cost.', gain: 'No hashing.' },
      { level: 'optimal', name: 'Hash map of waiting values', idea: 'Pair on the fly.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long k = ni();
        HashMap<Long, Integer> wait = new HashMap<>();
        int ops = 0;
        for (int i = 0; i < n; i++) {
            long x = ni();
            Integer c = wait.get(k - x);
            if (c != null && c > 0) { ops++; wait.put(k - x, c - 1); }
            else wait.merge(x, 1, Integer::sum);
        }
        System.out.println(ops);
    }
}`), tc: 'O(n) average', sc: 'O(n)', why: 'One lookup per number.', gain: 'No sort.' },
    ],
    edgeCases: ['x = k / 2 pairs with another copy of itself.', 'Use long for k − x.', 'No pairs: 0.'],
    related: ['a2z-two-sum', 'lc-count-good-meals', 'a2z-two-sum-bst'],
  },
  {
    id: 'lc-smallest-range-covering-elements-from-k-lists',
    gist: 'Given k sorted lists, find the smallest range [a, b] that contains at least one number from every list. A range is smaller if b − a is smaller, or if the widths tie and a is smaller. Print “a b”. Here the first line holds k (up to 3500), then each list as its length followed by its values (total up to 10⁵, values up to 10⁵ in size).',
    example: 'Lists 4 10 15 24 26 / 0 9 12 20 / 5 18 22 30 → 20 24.',
    intuition: 'Keep one pointer per list and a min-heap of the current values, plus the current maximum. The range [heap min, max] covers every list. To try a smaller range you must raise the minimum, so advance the list that holds it. Stop when that list runs out.',
    pattern: { name: 'K-way merge with a heap', signals: ['One element from each of k sorted lists', 'Minimise max − min'] },
    viz: 'heap',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Start 4 0 5: range [0,5]. Advance list 2 to 9: [4,9].', state: '0 5' },
        { note: 'Keep advancing the minimum … at 20 24 22 the range is [20,24].', state: '20 24' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair of values as ends', idea: 'Check each candidate range against all lists.', code: java`
// O(N²) ranges, each checked by binary search in k lists`, tc: 'O(N² · k log L)', sc: 'O(1)', why: 'Far too slow.' },
      { level: 'better', name: 'Merge and sliding window', idea: 'Tag each value with its list, sort, and find the shortest window holding all k tags.', code: java`
// window over (value, list) pairs with a count of lists covered`, tc: 'O(N log N)', sc: 'O(N)', why: 'Also fine; uses more memory.', gain: 'Near linear.' },
      { level: 'optimal', name: 'Heap of current fronts', idea: 'Always advance the smallest front.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int k = ni();
        int[][] lists = new int[k][];
        for (int i = 0; i < k; i++) { int len = ni(); lists[i] = new int[len]; for (int j = 0; j < len; j++) lists[i][j] = ni(); }
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(x[0], y[0]));  // value, list, index
        int max = Integer.MIN_VALUE;
        for (int i = 0; i < k; i++) { pq.add(new int[]{lists[i][0], i, 0}); max = Math.max(max, lists[i][0]); }
        int bestA = 0, bestB = Integer.MAX_VALUE;
        boolean first = true;
        while (true) {
            int[] top = pq.poll();
            if (first || (long) max - top[0] < (long) bestB - bestA) { bestA = top[0]; bestB = max; first = false; }
            int li = top[1], idx = top[2] + 1;
            if (idx == lists[li].length) break;
            pq.add(new int[]{lists[li][idx], li, idx});
            max = Math.max(max, lists[li][idx]);
        }
        System.out.println(bestA + " " + bestB);
    }
}`), tc: 'O(N log k)', sc: 'O(k)', why: 'Each value enters the heap once.', gain: 'Memory only for the k fronts.' },
    ],
    edgeCases: ['k = 1: a single value, the first one.', 'Ties in width keep the earlier, smaller start.', 'Duplicates across lists can give width 0.'],
    related: ['a2z-merge-k-sorted-lists', 'a2z-kth-smallest-array', 'lc-smallest-range-ii'],
  },
  {
    id: 'lc-find-the-duplicate-number',
    gist: 'An array has n + 1 numbers, each between 1 and n, so at least one value repeats; exactly one value is repeated (possibly many times). Print it without changing the array and with O(1) extra memory. Here the first line holds n + 1 (up to 10⁵ + 1) and the second the numbers.',
    example: '1 3 4 2 2 → 2. 3 1 3 4 2 → 3. 3 3 3 3 3 → 3.',
    intuition: 'Treat each index i as a node with an arrow to nums[i]. Index 0 has no arrow into it, and two indices point at the duplicate, so following arrows from 0 enters a cycle whose entrance is the duplicate. Floyd’s tortoise and hare finds that entrance with two pointers.',
    pattern: { name: 'Cycle detection on an implicit linked list', signals: ['Values in 1..n used as next pointers', 'O(1) memory, read-only'] },
    dryRun: {
      input: '1 3 4 2 2',
      steps: [
        { note: 'Path from 0: 0 → 1 → 3 → 2 → 4 → 2 → 4 …', state: '' },
        { note: 'The cycle 2 → 4 → 2 is entered at 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set', idea: 'First value seen twice.', code: java`
HashSet<Integer> seen = new HashSet<>(); for (int x : a) if (!seen.add(x)) return x;`, tc: 'O(n)', sc: 'O(n)', why: 'Uses extra memory.' },
      { level: 'better', name: 'Binary search on the value', idea: 'Count numbers ≤ mid; more than mid means the duplicate is ≤ mid.', code: java`
// lo = 1, hi = n; count(x <= mid) > mid ? hi = mid : lo = mid + 1`, tc: 'O(n log n)', sc: 'O(1)', why: 'Read-only and constant memory, but a log factor.', gain: 'No extra memory.' },
      { level: 'optimal', name: 'Floyd’s cycle finding', idea: 'Meet inside the cycle, then walk to its entrance.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni();
        int[] a = new int[m];
        for (int i = 0; i < m; i++) a[i] = ni();
        int slow = a[0], fast = a[a[0]];
        while (slow != fast) { slow = a[slow]; fast = a[a[fast]]; }
        slow = 0;
        while (slow != fast) { slow = a[slow]; fast = a[fast]; }
        System.out.println(slow);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each pointer moves O(n) steps.', gain: 'Linear time, constant memory, array untouched.' },
    ],
    edgeCases: ['The duplicate may appear more than twice.', 'n = 1: the array is 1 1.', 'Values never point at index 0, which is why 0 is a safe start.'],
    related: ['a2z-repeat-and-missing', 'a2z-cycle-directed', 'a2z-kth-missing-positive'],
  },
  {
    id: 'lc-kth-smallest-element-in-a-sorted-matrix',
    gist: 'In an n × n matrix whose rows and columns are both sorted in increasing order, print the k-th smallest value (counting duplicates). Here the first line holds n and k (n up to 300), then the rows (values up to 10⁹ in size).',
    example: '1 5 9 / 10 11 13 / 12 13 15, k 8 → 13.',
    intuition: 'Binary search on the value, not the position. For a guess x, count the cells ≤ x with a staircase walk from the bottom-left in O(n). The smallest x whose count reaches k is the answer, and it is always a value in the matrix.',
    pattern: { name: 'Binary search on the answer with a counting check', signals: ['k-th smallest in a sorted structure', 'Counting ≤ x is easy'] },
    viz: 'binary',
    dryRun: {
      input: 'k 8',
      steps: [
        { note: 'x = 12: count 6 < 8. x = 13: count 8.', state: '' },
        { note: 'Smallest x with count ≥ 8.', state: '13' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Flatten and sort', idea: 'Sort all n² values.', code: java`
// copy to one array, sort, take index k - 1`, tc: 'O(n² log n)', sc: 'O(n²)', why: 'Ignores the order.' },
      { level: 'better', name: 'Min-heap over row fronts', idea: 'Pop k times, pushing the next in that row.', code: java`
// heap of (value, row, col); k pops`, tc: 'O(k log n)', sc: 'O(n)', why: 'Slow for large k.', gain: 'Uses row order.' },
      { level: 'optimal', name: 'Value binary search with staircase count', idea: 'O(n) count per guess.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long k = ni();
        long[][] m = new long[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) m[i][j] = ni();
        long lo = m[0][0], hi = m[n - 1][n - 1];
        while (lo < hi) {
            long mid = Math.floorDiv(lo + hi, 2);
            long cnt = 0;
            for (int i = n - 1, j = 0; i >= 0 && j < n; ) {
                if (m[i][j] <= mid) { cnt += i + 1; j++; } else i--;
            }
            if (cnt >= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log V)', sc: 'O(1) extra', why: 'About 31 counts of O(n) each.', gain: 'Independent of k.' },
    ],
    edgeCases: ['Negative values: use floor division for mid.', 'k = 1 and k = n².', 'Many duplicates.'],
    related: ['lc-search-a-2d-matrix-ii', 'a2z-matrix-median', 'a2z-kth-smallest-array'],
  },
  {
    id: 'lc-minimum-difficulty-of-a-job-schedule',
    gist: 'Jobs must be done in order over d days, at least one job per day. A day’s difficulty is the hardest job done that day. Print the smallest possible sum of daily difficulties, or −1 if there are fewer jobs than days. Here the first line holds n and d (n up to 300, d up to 10), and the second the difficulties (up to 1000).',
    example: '6 5 4 3 2 1, d 2 → 7. 9 9 9, d 4 → −1. 1 1 1, d 3 → 3.',
    intuition: 'Let dp[day][i] be the best cost to finish the first i jobs in exactly day days. The last day covers jobs j..i−1 for some j, costing their maximum. Try every j, scanning backwards so the maximum is built as you go.',
    pattern: { name: 'Partition DP with a running max', signals: ['Split a sequence into d consecutive parts', 'Cost of a part is its max'] },
    dryRun: {
      input: '6 5 4 3 2 1, d 2',
      steps: [
        { note: 'Day 1 takes 6 5 4 3 2 (max 6), day 2 takes 1.', state: '' },
        { note: '6 + 1 is best.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all cut positions', idea: 'Choose d − 1 cuts.', code: java`
// C(n - 1, d - 1) cut sets`, tc: 'Exponential in d', sc: 'O(d)', why: 'C(299, 9) is about 10¹⁶.' },
      { level: 'better', name: 'Memoised recursion', idea: 'f(i, day) = min over the end of today’s block.', code: java`
// f(i, day) = min_{j >= i} max(a[i..j]) + f(j + 1, day - 1)`, tc: 'O(n² · d)', sc: 'O(n · d)', why: 'Same work as the table, with recursion overhead.', gain: 'Polynomial.' },
      { level: 'optimal', name: 'Bottom-up DP with a running max', idea: 'Two rolling rows.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), d = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        if (n < d) { System.out.println(-1); return; }
        final int INF = Integer.MAX_VALUE / 2;
        int[] prev = new int[n + 1];
        Arrays.fill(prev, INF);
        prev[0] = 0;
        for (int day = 1; day <= d; day++) {
            int[] cur = new int[n + 1];
            Arrays.fill(cur, INF);
            for (int i = day; i <= n; i++) {
                int mx = 0;
                for (int j = i - 1; j >= day - 1; j--) {     // today does jobs j..i-1
                    mx = Math.max(mx, a[j]);
                    if (prev[j] < INF) cur[i] = Math.min(cur[i], prev[j] + mx);
                }
            }
            prev = cur;
        }
        System.out.println(prev[n]);
    }
}`), tc: 'O(n² · d)', sc: 'O(n)', why: 'About 9·10⁵ steps.', gain: 'No recursion. A monotonic stack can bring it to O(n · d).' },
    ],
    edgeCases: ['n < d: −1.', 'n = d: every job alone, the sum of all.', 'd = 1: the overall maximum.'],
    related: ['a2z-partition-max-sum', 'a2z-palindrome-partitioning-ii', 'a2z-job-sequencing'],
  },
  {
    id: 'lc-evaluate-reverse-polish-notation',
    gist: 'Evaluate an arithmetic expression written in reverse Polish notation with + − × ÷ on integers; division truncates toward zero. Print the result (it fits in 32 bits, and so does every step). Here the first line holds the token count (up to 10⁴), and the second the tokens, with * for multiply.',
    example: '2 1 + 3 * → 9. 4 13 5 / + → 6.',
    intuition: 'Numbers wait on a stack. An operator takes the top two (the second one popped is the left operand), applies itself, and pushes the result. At the end exactly one number is left.',
    pattern: { name: 'Stack evaluation of postfix', signals: ['Operators come after operands', 'No brackets needed'] },
    viz: 'stack',
    dryRun: {
      input: '4 13 5 / +',
      steps: [
        { note: 'Push 4, 13, 5. “/”: 13 / 5 = 2.', state: '[4, 2]' },
        { note: '“+”: 4 + 2.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rewrite the list', idea: 'Find the first operator, replace it and its two operands by the result, repeat.', code: java`
// O(n) scan per operator`, tc: 'O(n²)', sc: 'O(n)', why: 'Rescans the list.' },
      { level: 'optimal', name: 'One stack', idea: 'Push numbers, apply operators to the top two.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] stack = new int[n];
        int top = 0;
        for (int i = 0; i < n; i++) {
            String t = st.nextToken();
            if (t.length() == 1 && "+-*/".indexOf(t.charAt(0)) >= 0) {
                int b = stack[--top], a = stack[--top];
                switch (t.charAt(0)) {
                    case '+': stack[top++] = a + b; break;
                    case '-': stack[top++] = a - b; break;
                    case '*': stack[top++] = a * b; break;
                    default:  stack[top++] = a / b;          // Java truncates toward zero
                }
            } else stack[top++] = Integer.parseInt(t);
        }
        System.out.println(stack[0]);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each token handled once.', gain: 'Linear.' },
    ],
    edgeCases: ['Negative numbers like “−3” are numbers, not operators.', 'Operand order matters for − and /.', 'Division by a negative truncates toward zero.'],
    related: ['a2z-infix-to-postfix', 'a2z-postfix-to-infix', 'a2z-valid-parentheses'],
  },
  {
    id: 'lc-make-sum-divisible-by-p',
    gist: 'Remove the shortest contiguous block (possibly empty, but not the whole array) so that the sum of what is left is divisible by p. Print its length, or −1 if impossible. Here the first line holds n and p (n up to 10⁵, values and p up to 10⁹), and the second the numbers.',
    example: '3 1 4 2, p 6 → 1. 6 3 5 2, p 9 → 2. 1 2 3, p 3 → 0.',
    intuition: 'Let r be the total mod p. You need a block whose sum is ≡ r. A block from j+1 to i has sum prefix[i] − prefix[j], so you want prefix[j] ≡ prefix[i] − r. Walking left to right, keep the latest index of each prefix remainder; the latest gives the shortest block ending at i.',
    pattern: { name: 'Prefix remainders with latest index', signals: ['Shortest subarray with a sum condition mod p', 'Remove a block to fix a total'] },
    dryRun: {
      input: '3 1 4 2, p 6',
      steps: [
        { note: 'Total 10, r = 4. Prefix mods 3, 4, 2, 4.', state: '' },
        { note: 'At index 2 (mod 2) need 2 − 4 ≡ 4: last seen at index 1, length 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every block', idea: 'Check the remaining sum for each block.', code: java`
for (int i = 0; i < n; i++) { long s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s % p == r) best = Math.min(best, j - i + 1); } }`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Hash map of latest prefix remainder', idea: 'One pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long p = ni();
        long[] a = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total = (total + a[i]) % p; }
        if (total == 0) { System.out.println(0); return; }
        HashMap<Long, Integer> last = new HashMap<>();
        last.put(0L, -1);
        long pre = 0;
        int best = n;
        for (int i = 0; i < n; i++) {
            pre = (pre + a[i]) % p;
            Integer j = last.get(((pre - total) % p + p) % p);
            if (j != null) best = Math.min(best, i - j);
            last.put(pre, i);
        }
        System.out.println(best == n ? -1 : best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Constant work per index.', gain: 'Linear.' },
    ],
    edgeCases: ['Already divisible: 0.', 'Only the whole array works: −1.', 'Keep remainders non-negative.'],
    related: ['lc-contiguous-array', 'a2z-subarray-sum-k', 'lc-greatest-sum-divisible-by-three'],
  },
];
