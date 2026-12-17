import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_ARR = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const PRINT_ARR = (name: string) => java`
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < ${name}.length; i++) out.append(i > 0 ? " " : "").append(${name}[i]);
        System.out.println(out);`;

export const A2Z_SQ_C: Lesson[] = [
  {
    id: 'a2z-next-greater-element',
    gist: 'Two arrays of distinct values, where every value of the first also appears in the second. For each value of the first, find the first larger value to its right in the second array, or −1. Here the program reads n1 and the first array, then n2 (up to 10⁵) and the second, and prints the n1 answers on one line.',
    example: 'first 4 1 2, second 1 3 4 2 → −1 3 −1.',
    intuition: 'Solve it once for the whole second array, then look answers up. Walk the second array from the right keeping a stack of candidates. Before pushing a value, pop every candidate that is not bigger: they can never be the answer for anything further left, because the current value is closer and at least as big. What is left on top is the next greater value.',
    pattern: { name: 'Monotonic stack from the right', signals: ['Next greater or smaller to one side', 'Each element answers many queries'] },
    viz: 'nge',
    dryRun: {
      input: 'second 1 3 4 2',
      steps: [
        { note: '2: stack empty → −1. push 2.', state: 'stack [2]' },
        { note: '4: pop 2 (not bigger). Empty → −1. push 4.', state: 'stack [4]' },
        { note: '3: top 4 > 3 → 4. push 3. 1: top 3 → 3.', state: 'nge 1→3, 3→4, 4→−1, 2→−1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Find, then scan right', idea: 'For each query value, locate it in the second array and scan right for a larger value.', code: java`
for (int x : first) {
    int j = indexOf(second, x), ans = -1;
    for (int k = j + 1; k < second.length; k++) if (second[k] > x) { ans = second[k]; break; }
}`, tc: 'O(n1 · n2)', sc: 'O(1)', why: 'Rescans the second array for every query.' },
      { level: 'optimal', name: 'Monotonic stack plus a map', idea: 'Compute next greater for every value of the second array in one pass, store it in a map.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n1 = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] q = new int[n1];
        for (int i = 0; i < n1; i++) q[i] = Integer.parseInt(st.nextToken());
        int n2 = Integer.parseInt(br.readLine().trim());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n2];
        for (int i = 0; i < n2; i++) a[i] = Integer.parseInt(st.nextToken());
        Map<Integer, Integer> next = new HashMap<>();
        int[] stack = new int[n2];
        int top = 0;
        for (int i = n2 - 1; i >= 0; i--) {
            while (top > 0 && stack[top - 1] <= a[i]) top--;    // can never be an answer again
            next.put(a[i], top == 0 ? -1 : stack[top - 1]);
            stack[top++] = a[i];
        }
        int[] ans = new int[n1];
        for (int i = 0; i < n1; i++) ans[i] = next.get(q[i]);`, PRINT_ARR('ans'), java`
    }
}`), tc: 'O(n1 + n2)', sc: 'O(n2)', why: 'Every value is pushed and popped at most once.', gain: 'Quadratic to linear.' },
    ],
    edgeCases: ['Last value of the second array: −1.', 'Pop on ≤ so equal values do not count as greater (values are distinct here anyway).'],
    related: ['a2z-next-greater-element-ii', 'a2z-next-smaller-element', 'a2z-online-stock-span', '/t/stacks-queues'],
  },
  {
    id: 'a2z-next-greater-element-ii',
    gist: 'In a circular array (after the last value comes the first again), find for each value the first larger value going forward, or −1. Here the program reads n (up to 10⁵) and the values (they may repeat) and prints the answers on one line.',
    example: '1 2 1 → 2 −1 2. 1 2 3 4 3 → 2 3 4 −1 4.',
    intuition: 'Wrapping around just means the values to the right of index i are followed by the whole array again. So run the right-to-left monotonic stack over 2n positions, using index i % n. The first lap (from the far end) only fills the stack; the second lap writes the answers.',
    pattern: { name: 'Monotonic stack over a doubled array', signals: ['Circular next greater', 'Wrap-around neighbours'] },
    viz: 'nge',
    dryRun: {
      input: '1 2 1',
      steps: [
        { note: 'Indexes 5, 4, 3 (= 2, 1, 0): stack built to [2] (1s popped).', state: 'stack [2]' },
        { note: 'i = 2 (value 1): top 2 > 1 → 2. push 1.', state: 'ans[2] = 2' },
        { note: 'i = 1 (2): pop 1, pop 2 → −1. i = 0 (1): top 2 → 2.', state: '2 −1 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan up to n − 1 steps ahead', idea: 'For each i, check (i + 1) % n, (i + 2) % n, … until a larger value.', code: java`
for (int i = 0; i < n; i++) {
    ans[i] = -1;
    for (int k = 1; k < n; k++) if (a[(i + k) % n] > a[i]) { ans[i] = a[(i + k) % n]; break; }
}`, tc: 'O(n²)', sc: 'O(1)', why: 'All-equal arrays scan everything for every index.' },
      { level: 'optimal', name: 'Two laps of the monotonic stack', idea: 'i from 2n − 1 down to 0, value a[i % n]; answer only when i < n.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int[] ans = new int[n], stack = new int[2 * n];
        int top = 0;
        for (int i = 2 * n - 1; i >= 0; i--) {
            int v = a[i % n];
            while (top > 0 && stack[top - 1] <= v) top--;
            if (i < n) ans[i] = top == 0 ? -1 : stack[top - 1];
            stack[top++] = v;
        }`, PRINT_ARR('ans'), java`
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each of the 2n pushes is popped at most once.', gain: 'Linear even with wrap-around.' },
    ],
    edgeCases: ['The maximum value always gets −1 (no larger value anywhere).', 'All values equal: all −1.'],
    related: ['a2z-next-greater-element', 'a2z-next-smaller-element', '/t/stacks-queues'],
  },
  {
    id: 'a2z-next-smaller-element',
    gist: 'For each value, find the first smaller value to its right, or −1. Here the program reads n (up to 10⁵) and the values and prints the answers on one line.',
    example: '4 8 5 2 25 → 2 5 2 −1 −1.',
    intuition: 'Mirror of next greater: walking from the right, pop every candidate that is not smaller than the current value, since the current value is closer and no larger. The top is then the nearest smaller value. The stack stays increasing from bottom to top.',
    pattern: { name: 'Increasing monotonic stack', signals: ['Nearest smaller to one side', 'Building block for histogram and subarray-minimum problems'] },
    viz: 'nge',
    dryRun: {
      input: '4 8 5 2 25',
      steps: [
        { note: '25: −1, push. 2: pop 25 → −1, push 2.', state: 'stack [2]' },
        { note: '5: top 2 < 5 → 2. push 5. 8: top 5 → 5. push 8.', state: 'stack [2 5 8]' },
        { note: '4: pop 8, pop 5, top 2 → 2.', state: '2 5 2 −1 −1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan right for each index', idea: 'Inner loop until a smaller value.', code: java`
for (int i = 0; i < n; i++) {
    ans[i] = -1;
    for (int j = i + 1; j < n; j++) if (a[j] < a[i]) { ans[i] = a[j]; break; }
}`, tc: 'O(n²)', sc: 'O(1)', why: 'Increasing arrays scan to the end every time.' },
      { level: 'optimal', name: 'Monotonic stack from the right', idea: 'Pop while top ≥ current.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int[] ans = new int[n], stack = new int[n];
        int top = 0;
        for (int i = n - 1; i >= 0; i--) {
            while (top > 0 && stack[top - 1] >= a[i]) top--;
            ans[i] = top == 0 ? -1 : stack[top - 1];
            stack[top++] = a[i];
        }`, PRINT_ARR('ans'), java`
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Amortised one push and one pop per value.', gain: 'Quadratic to linear.' },
    ],
    edgeCases: ['Equal values are not smaller: pop on ≥.', 'Strictly increasing input: every answer is the next value.'],
    related: ['a2z-next-greater-element', 'a2z-sum-subarray-mins', 'a2z-largest-rectangle-histogram', '/t/stacks-queues'],
  },
  {
    id: 'a2z-count-nges',
    gist: 'For some queried indexes, count how many values to the right of that index are strictly larger. Here the program reads n (up to 10⁵) and the values, then q (up to 10⁵) and q indexes (0-based), and prints one count per line.',
    example: 'values 3 4 2 7 5 8 10 6, indexes 0 5 → 6 1.',
    intuition: 'One query is a simple scan, but 10⁵ queries of 10⁵ each is too much. Answer every index once instead: walk from the right and keep a Fenwick tree (a prefix-count structure) over the values seen so far, compressed to ranks. The count of seen values with rank above a[i] is exactly “larger values to the right”. Each query is then a lookup.',
    pattern: { name: 'Offline counting with a Fenwick tree', signals: ['How many later values are bigger', 'Many queries', 'Inversion-like counting'] },
    dryRun: {
      input: 'values 3 4 2 7, query index 0',
      steps: [
        { note: 'Ranks: 2→1, 3→2, 4→3, 7→4.', state: '' },
        { note: 'From the right: 7 (seen 0 bigger), 2 (1 bigger: 7), 4 (1 bigger: 7).', state: 'tree has 7, 2, 4' },
        { note: 'Index 0, value 3: seen values above rank 2 are 4 and 7 → 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan per query', idea: 'Count a[j] > a[i] for j > i.', code: java`
for (int idx : queries) {
    int c = 0;
    for (int j = idx + 1; j < n; j++) if (a[j] > a[idx]) c++;
}`, tc: 'O(q · n)', sc: 'O(1)', why: 'Fine for a handful of queries, too slow for many.' },
      { level: 'optimal', name: 'Fenwick tree from the right', idea: 'Count larger seen values for every index, then answer each query in O(1).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int[] sorted = a.clone();
        Arrays.sort(sorted);
        int[] bit = new int[n + 1];
        int[] greater = new int[n];
        for (int i = n - 1; i >= 0; i--) {
            int r = upper(sorted, a[i]);                // values <= a[i] occupy ranks 1..r
            int seen = n - 1 - i, notBigger = 0;
            for (int k = r; k > 0; k -= k & -k) notBigger += bit[k];
            greater[i] = seen - notBigger;
            int rank = lower(sorted, a[i]) + 1;
            for (int k = rank; k <= n; k += k & -k) bit[k]++;
        }
        int q = Integer.parseInt(br.readLine().trim());
        st = new StringTokenizer(br.readLine());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) out.append(greater[Integer.parseInt(st.nextToken())]).append('\n');
        System.out.print(out);
    }

    static int lower(int[] s, int x) { int lo = 0, hi = s.length; while (lo < hi) { int m = (lo + hi) >>> 1; if (s[m] < x) lo = m + 1; else hi = m; } return lo; }
    static int upper(int[] s, int x) { int lo = 0, hi = s.length; while (lo < hi) { int m = (lo + hi) >>> 1; if (s[m] <= x) lo = m + 1; else hi = m; } return lo; }
}`), tc: 'O(n log n + q)', sc: 'O(n)', why: 'Each index costs two log-time tree walks; queries are lookups.', gain: 'Independent of how many queries come.' },
    ],
    edgeCases: ['Equal values are not larger.', 'Last index: 0.', 'A merge-sort count works too, with the same O(n log n).'],
    related: ['a2z-count-inversions', 'a2z-next-greater-element', '/t/stacks-queues'],
  },
  {
    id: 'a2z-trapping-rain-water',
    gist: 'Bars of the given heights stand side by side, each one unit wide. Find how much rain water stays trapped between them. Here the program reads n (up to 2·10⁵) and the heights (0 to 10⁵) and prints the total.',
    example: '0 1 0 2 1 0 1 3 2 1 2 1 → 6. 4 2 0 3 2 5 → 9.',
    intuition: 'Water above bar i rises to the lower of the tallest bar on its left and the tallest on its right, minus its own height. You could precompute both maxima arrays. Two pointers do it with no arrays: move in from the side whose running maximum is lower, because that side’s level is already settled; whatever is taller on the other side cannot raise it.',
    pattern: { name: 'Two pointers with running maxima', signals: ['Water level set by the lower of two walls', 'Prefix and suffix maxima'] },
    viz: 'trap',
    dryRun: {
      input: '4 2 0 3 2 5',
      steps: [
        { note: 'leftMax 4, rightMax 5. Left side is lower: move left.', state: '' },
        { note: 'Bars 2, 0, 3, 2 each hold 4 − h: 2 + 4 + 1 + 2.', state: '9' },
        { note: 'Pointers meet at 5.', state: '9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Look both ways for every bar', idea: 'For each i, scan left and right for the maxima.', code: java`
for (int i = 0; i < n; i++) {
    int l = 0, r = 0;
    for (int j = 0; j <= i; j++) l = Math.max(l, h[j]);
    for (int j = i; j < n; j++) r = Math.max(r, h[j]);
    water += Math.min(l, r) - h[i];
}`, tc: 'O(n²)', sc: 'O(1)', why: 'Recomputes the same maxima again and again.' },
      { level: 'better', name: 'Prefix and suffix maximum arrays', idea: 'Store leftMax[i] and rightMax[i], then one sum.', code: java`
left[0] = h[0]; for (int i = 1; i < n; i++) left[i] = Math.max(left[i - 1], h[i]);
right[n - 1] = h[n - 1]; for (int i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], h[i]);
for (int i = 0; i < n; i++) water += Math.min(left[i], right[i]) - h[i];`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but two extra arrays.' },
      { level: 'optimal', name: 'Two pointers', idea: 'Advance from the side with the smaller running maximum.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int l = 0, r = n - 1, leftMax = 0, rightMax = 0;
        long water = 0;
        while (l <= r) {
            if (leftMax <= rightMax) {                 // left level is settled
                leftMax = Math.max(leftMax, a[l]);
                water += leftMax - a[l++];
            } else {
                rightMax = Math.max(rightMax, a[r]);
                water += rightMax - a[r--];
            }
        }
        System.out.println(water);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, two counters.', gain: 'Drops the two arrays.' },
    ],
    edgeCases: ['Fewer than 3 bars: 0.', 'Use long: 2·10⁵ bars × 10⁵ height overflows int.', 'A monotonic stack (fill layer by layer) is another O(n) way.'],
    related: ['a2z-largest-rectangle-histogram', 'a2z-next-greater-element', '/t/two-pointers'],
  },
  {
    id: 'a2z-sum-subarray-mins',
    gist: 'Add up the minimum of every contiguous subarray, modulo 10⁹ + 7. Here the program reads n (up to 3·10⁴) and the values (1 to 3·10⁴) and prints the sum.',
    example: '3 1 2 4 → 17 (minima: 3 1 2 4, 1 1 2, 1 1, 1).',
    intuition: 'Flip it around: for each value, count the subarrays where it is the minimum and add value × count. a[i] is the minimum of a subarray when the subarray stays strictly inside the nearest smaller value on the left and the nearest smaller-or-equal on the right. With left[i] choices of start and right[i] choices of end, the count is left[i] × right[i]. The two nearest-smaller lookups are monotonic stacks.',
    pattern: { name: 'Contribution counting with nearest smaller', signals: ['Sum over all subarrays of a min or max', 'n too big for n² subarrays'] },
    dryRun: {
      input: '3 1 2 4',
      steps: [
        { note: '3: starts 1, ends 1 (1 is smaller next) → 3·1.', state: '3' },
        { note: '1: starts 2, ends 3 → 1·6.', state: '3 + 6' },
        { note: '2: starts 1, ends 2 → 2·2 = 4. 4: 1·1 → 4. Total 17.', state: '17' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray', idea: 'Fix the start, extend the end, keep a running minimum.', code: java`
for (int i = 0; i < n; i++) {
    int m = Integer.MAX_VALUE;
    for (int j = i; j < n; j++) { m = Math.min(m, a[j]); sum = (sum + m) % MOD; }
}`, tc: 'O(n²)', sc: 'O(1)', why: '9·10⁸ steps at the limit.' },
      { level: 'optimal', name: 'Contribution with two monotonic stacks', idea: 'Previous smaller (strict) and next smaller-or-equal give each value’s range.', code: prog(HEAD, java`
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int[] left = new int[n], right = new int[n], stack = new int[n];
        int top = 0;
        for (int i = 0; i < n; i++) {                        // previous strictly smaller
            while (top > 0 && a[stack[top - 1]] >= a[i]) top--;
            left[i] = top == 0 ? i + 1 : i - stack[top - 1];
            stack[top++] = i;
        }
        top = 0;
        for (int i = n - 1; i >= 0; i--) {                   // next smaller or equal
            while (top > 0 && a[stack[top - 1]] > a[i]) top--;
            right[i] = top == 0 ? n - i : stack[top - 1] - i;
            stack[top++] = i;
        }
        long sum = 0;
        for (int i = 0; i < n; i++) sum = (sum + (long) a[i] * left[i] % MOD * right[i]) % MOD;
        System.out.println(sum);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two linear stack passes and a sum.', gain: 'Quadratic to linear.' },
    ],
    edgeCases: ['Equal values: strict on one side and non-strict on the other, or a tie is counted twice.', 'Multiply in long and reduce.'],
    related: ['a2z-sum-subarray-ranges', 'a2z-next-smaller-element', 'a2z-largest-rectangle-histogram', '/t/stacks-queues'],
  },
];
