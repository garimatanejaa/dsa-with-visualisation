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

// largest rectangle in a histogram, shared by two lessons
const HIST = java`
    static long largest(int[] h) {
        int n = h.length;
        int[] stack = new int[n + 1];
        int top = 0;
        long best = 0;
        for (int i = 0; i <= n; i++) {
            int cur = i == n ? 0 : h[i];                   // a 0 at the end flushes the stack
            while (top > 0 && h[stack[top - 1]] >= cur) {
                int height = h[stack[--top]];
                int left = top == 0 ? -1 : stack[top - 1];  // previous smaller bar
                best = Math.max(best, (long) height * (i - left - 1));
            }
            stack[top++] = i;
        }
        return best;
    }`;

export const A2Z_SQ_D: Lesson[] = [
  {
    id: 'a2z-online-stock-span',
    gist: 'Prices arrive one day at a time. For each day, report the span: how many days in a row, ending today, had a price at most today’s. Here the program reads n (up to 10⁵) and the prices in order, and prints the span of each day on one line.',
    example: '100 80 60 70 60 75 85 → 1 1 1 2 1 4 6.',
    intuition: 'The span ends at the previous day with a strictly higher price. Keep a stack of (price, span) pairs with prices falling from bottom to top. A new price swallows every entry that is not higher, adding their spans to its own, because any later day that reaches past today would also reach past them.',
    pattern: { name: 'Monotonic stack that merges spans', signals: ['Online: answer as each value arrives', 'Previous greater element'] },
    viz: 'nge',
    dryRun: {
      input: '100 80 60 70 60 75',
      steps: [
        { note: '100, 80, 60 each push with span 1.', state: '(100,1) (80,1) (60,1)' },
        { note: '70: swallow (60,1) → span 2. 60: span 1.', state: '(100,1) (80,1) (70,2) (60,1)' },
        { note: '75: swallow (60,1) and (70,2) → span 4.', state: '(100,1) (80,1) (75,4)' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk back each day', idea: 'Count back while earlier prices are ≤ today’s.', code: java`
List<Integer> prices = new ArrayList<>();
int next(int p) {
    prices.add(p);
    int span = 0;
    for (int j = prices.size() - 1; j >= 0 && prices.get(j) <= p; j--) span++;
    return span;
}`, tc: 'O(n) per day, O(n²) total', sc: 'O(n)', why: 'Rising prices walk all the way back every day.' },
      { level: 'optimal', name: 'Stack of (price, span)', idea: 'Pop entries ≤ today, add their spans.', code: prog(HEAD, java`
    static class StockSpanner {
        int[] price = new int[16], span = new int[16];
        int top = 0;
        int next(int p) {
            int s = 1;
            while (top > 0 && price[top - 1] <= p) s += span[--top];
            if (top == price.length) { price = Arrays.copyOf(price, top * 2); span = Arrays.copyOf(span, top * 2); }
            price[top] = p; span[top++] = s;
            return s;
        }
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        StockSpanner sp = new StockSpanner();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(i > 0 ? " " : "").append(sp.next(a[i]));
        System.out.println(out);
    }
}`), tc: 'O(1) amortised per day', sc: 'O(n)', why: 'Each day is pushed once and popped at most once.', gain: 'Quadratic to linear overall.' },
    ],
    edgeCases: ['Equal prices count in the span (≤), so pop on ≤.', 'Falling prices: every span is 1.'],
    related: ['a2z-next-greater-element', 'a2z-largest-rectangle-histogram', '/t/stacks-queues'],
  },
  {
    id: 'a2z-asteroid-collision',
    gist: 'Asteroids sit in a row; the absolute value is the size and the sign the direction (positive moves right, negative moves left), all at the same speed. When two meet, the smaller one explodes; equal sizes both explode. Here the program reads n (up to 10⁵) and the non-zero sizes, and prints the survivors in order on one line (an empty line if none survive).',
    example: '5 10 −5 → 5 10. 8 −8 → (none). 10 2 −5 → 10. −2 −1 1 2 → −2 −1 1 2.',
    intuition: 'Only a right-mover followed later by a left-mover can meet. Keep the survivors so far on a stack. A left-mover crashes into the right-movers at the top of the stack one by one: it destroys smaller ones, dies on a bigger one, or both die on an equal one. If it survives everything, push it.',
    pattern: { name: 'Stack simulation', signals: ['Neighbours cancel each other', 'Result depends on the most recent survivor'] },
    viz: 'stack',
    dryRun: {
      input: '10 2 −5',
      steps: [
        { note: 'Push 10, push 2.', state: '[10 2]' },
        { note: '−5 meets 2: 2 explodes. Meets 10: −5 explodes.', state: '[10]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeat collisions until stable', idea: 'Scan for an adjacent (+, −) pair, resolve it, start over.', code: java`
boolean changed = true;
while (changed) { changed = false; /* find i with a[i] > 0 > a[i+1], resolve, rebuild the list */ }`, tc: 'O(n²)', sc: 'O(n)', why: 'Each pass resolves one crash and rescans.' },
      { level: 'optimal', name: 'Stack of survivors', idea: 'Resolve each new left-mover against the stack top.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int[] stack = new int[n];
        int top = 0;
        for (int x : a) {
            boolean alive = true;
            while (alive && x < 0 && top > 0 && stack[top - 1] > 0) {
                if (stack[top - 1] < -x) top--;               // right-mover explodes, keep going
                else {
                    if (stack[top - 1] == -x) top--;          // both explode
                    alive = false;
                }
            }
            if (alive) stack[top++] = x;
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < top; i++) out.append(i > 0 ? " " : "").append(stack[i]);
        System.out.println(out);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each asteroid is pushed and popped at most once.', gain: 'Quadratic to linear.' },
    ],
    edgeCases: ['A left-mover with nothing to its left survives.', 'Two left-movers never meet; neither do two right-movers.', 'Equal sizes: both go.'],
    related: ['a2z-valid-parentheses', 'a2z-remove-k-digits', '/t/stacks-queues'],
  },
  {
    id: 'a2z-sum-subarray-ranges',
    gist: 'Add up max − min over every contiguous subarray. Here the program reads n (up to 2·10⁴) and the values (−10⁹ to 10⁹) and prints the sum.',
    example: '1 2 3 → 4. 1 3 3 → 4. 4 −2 −3 4 1 → 59.',
    intuition: 'The sum of (max − min) is the sum of all maxima minus the sum of all minima. Each sum is a contribution count: a value is the minimum of left × right subarrays, found with nearest-smaller stacks, and the maximum of left × right subarrays with nearest-greater stacks. Break ties strictly on one side and loosely on the other so each subarray is counted once.',
    pattern: { name: 'Two contribution sums', signals: ['Sum over subarrays of max − min', 'Split into independent parts'] },
    dryRun: {
      input: '1 2 3',
      steps: [
        { note: 'Sum of maxima: 1·1 + 2·2 + 3·3 = 14.', state: '14' },
        { note: 'Sum of minima: 1·3 + 2·2 + 3·1 = 10.', state: '10' },
        { note: '14 − 10 = 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray with running max and min', idea: 'Fix the start, extend, add max − min.', code: java`
for (int i = 0; i < n; i++) {
    long mx = a[i], mn = a[i];
    for (int j = i; j < n; j++) { mx = Math.max(mx, a[j]); mn = Math.min(mn, a[j]); sum += mx - mn; }
}`, tc: 'O(n²)', sc: 'O(1)', why: 'Fine for n = 1000; at 2·10⁴ it is 2·10⁸ steps.' },
      { level: 'optimal', name: 'Sum of maxima minus sum of minima', idea: 'Run the contribution technique twice.', code: prog(HEAD, java`
    // sign = 1: sum of minima; sign = -1: sum of maxima (flip comparisons by negating values)
    static long contribution(int[] a, int sign) {
        int n = a.length;
        long[] v = new long[n];
        for (int i = 0; i < n; i++) v[i] = (long) sign * a[i];
        int[] left = new int[n], right = new int[n], stack = new int[n];
        int top = 0;
        for (int i = 0; i < n; i++) {
            while (top > 0 && v[stack[top - 1]] >= v[i]) top--;
            left[i] = top == 0 ? i + 1 : i - stack[top - 1];
            stack[top++] = i;
        }
        top = 0;
        for (int i = n - 1; i >= 0; i--) {
            while (top > 0 && v[stack[top - 1]] > v[i]) top--;
            right[i] = top == 0 ? n - i : stack[top - 1] - i;
            stack[top++] = i;
        }
        long s = 0;
        for (int i = 0; i < n; i++) s += (long) a[i] * left[i] * right[i];
        return s;
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        System.out.println(contribution(a, -1) - contribution(a, 1));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Four linear stack passes.', gain: 'Reuses the subarray-minimum code for maxima by negating values.' },
    ],
    edgeCases: ['One element: 0.', 'Use long: the total can reach about 4·10¹⁷.', 'Ties: strict one side, non-strict the other.'],
    related: ['a2z-sum-subarray-mins', 'a2z-next-greater-element', '/t/stacks-queues'],
  },
  {
    id: 'a2z-remove-k-digits',
    gist: 'Delete exactly k digits from a number string to make the smallest possible number. Here the program reads the digits (up to 10⁵, no leading zeros unless it is 0) and k, and prints the result without leading zeros (0 if nothing is left).',
    example: '1432219 with k = 3 → 1219. 10200 with k = 1 → 200. 10 with k = 2 → 0.',
    intuition: 'A number is smaller when its earlier digits are smaller. So scanning left to right, whenever the previous kept digit is bigger than the current one, deleting the previous one helps more than anything later could. Keep the kept digits on a stack that stays non-decreasing, popping while you still have deletions left. Leftover deletions come off the end.',
    pattern: { name: 'Greedy with a monotonic stack', signals: ['Smallest result after removals', 'Earlier positions matter more'] },
    viz: 'nge',
    dryRun: {
      input: '1432219, k = 3',
      steps: [
        { note: '1, 4. 3 < 4: pop 4 (k 2). push 3. 2 < 3: pop 3 (k 1). push 2.', state: '1 2' },
        { note: '2: equal, push. 1 < 2: pop 2 (k 0). push 1. 9: push.', state: '1 2 1 9' },
        { note: 'Result 1219.', state: '1219' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remove one digit at a time, k times', idea: 'Each round, delete the first digit that is bigger than the next one (or the last digit).', code: java`
for (int r = 0; r < k; r++) {
    int i = 0;
    while (i + 1 < s.length() && s.charAt(i) <= s.charAt(i + 1)) i++;
    s = s.substring(0, i) + s.substring(i + 1);
}`, tc: 'O(n · k)', sc: 'O(n)', why: 'Rescans from the start every round.' },
      { level: 'optimal', name: 'One pass with a stack', idea: 'Pop bigger digits while k > 0, push, trim the end, strip zeros.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        char[] st = new char[s.length()];
        int top = 0;
        for (char c : s.toCharArray()) {
            while (k > 0 && top > 0 && st[top - 1] > c) { top--; k--; }
            st[top++] = c;
        }
        top -= Math.min(k, top);                           // still deletions left: cut the tail
        int start = 0;
        while (start < top && st[start] == '0') start++;  // no leading zeros
        System.out.println(start == top ? "0" : new String(st, start, top - start));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each digit is pushed and popped once.', gain: 'Independent of k.' },
    ],
    edgeCases: ['k equals the length: 0.', 'Non-decreasing digits like 12345: remove from the end.', 'Leading zeros after deletion, like 10200 → 0200 → 200.'],
    related: ['a2z-asteroid-collision', 'a2z-next-smaller-element', '/t/greedy'],
  },
  {
    id: 'a2z-largest-rectangle-histogram',
    gist: 'Bars of the given heights stand side by side, each one unit wide. Find the area of the largest rectangle that fits inside them. Here the program reads n (up to 10⁵) and the heights (0 to 10⁴) and prints the area.',
    example: '2 1 5 6 2 3 → 10 (heights 5 and 6, width 2). 2 4 → 4.',
    intuition: 'The best rectangle has the height of some bar i, and stretches left and right until a lower bar stops it. So area(i) = h[i] × (nextSmaller − prevSmaller − 1). One stack pass finds both: keep bar indexes with rising heights; when a lower bar arrives, each popped bar now knows its right limit (the new bar) and its left limit (the bar under it on the stack).',
    pattern: { name: 'Monotonic stack: width between nearest smaller bars', signals: ['Largest rectangle', 'Each bar as the limiting height'] },
    viz: 'nge',
    dryRun: {
      input: '2 1 5 6 2 3',
      steps: [
        { note: '1 pops 2: area 2·1 = 2.', state: 'stack [1]' },
        { note: '2 pops 6 (width 1 → 6) and 5 (width 2 → 10).', state: 'best 10' },
        { note: 'End pops 3 (3), 2 (2·4 = 8), 1 (1·6 = 6).', state: '10' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair of ends', idea: 'For each start, extend right keeping the minimum height.', code: java`
for (int i = 0; i < n; i++) {
    int m = Integer.MAX_VALUE;
    for (int j = i; j < n; j++) { m = Math.min(m, h[j]); best = Math.max(best, (long) m * (j - i + 1)); }
}`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps at the limit.' },
      { level: 'better', name: 'Previous and next smaller arrays', idea: 'Two stack passes for the limits, then one pass for areas.', code: java`
// prev[i] = index of previous smaller bar (or -1), next[i] = next smaller (or n)
for (int i = 0; i < n; i++) best = Math.max(best, (long) h[i] * (next[i] - prev[i] - 1));`, tc: 'O(n)', sc: 'O(n) for two extra arrays', why: 'Linear but three passes.' },
      { level: 'optimal', name: 'Single stack pass', idea: 'Compute each bar’s area at the moment it is popped.', code: prog(HEAD, HIST, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        System.out.println(largest(a));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One push and one pop per bar.', gain: 'One pass and no extra arrays.' },
    ],
    edgeCases: ['Push a sentinel 0 at the end so every bar gets popped.', 'Equal heights: popping on ≥ still gives the right answer for the last of them.', 'Use long for the area if heights grow.'],
    related: ['a2z-maximal-rectangle', 'a2z-trapping-rain-water', 'a2z-next-smaller-element', '/t/stacks-queues'],
  },
  {
    id: 'a2z-maximal-rectangle',
    gist: 'In a grid of 0s and 1s, find the area of the largest rectangle made only of 1s. Here the program reads r and c (up to 200), then r rows of c characters, and prints the area.',
    example: '10100 / 10111 / 11111 / 10010 → 6.',
    intuition: 'Fix the bottom row of the rectangle. For each column, count how many 1s stand in a row going up from that row: that is a histogram. The best rectangle with this bottom row is the largest rectangle in that histogram. Updating the histogram from one row to the next is O(c): add 1 on a 1, reset to 0 on a 0.',
    pattern: { name: 'Row by row histograms', signals: ['All-ones rectangle in a matrix', 'Reduce 2D to repeated 1D'] },
    viz: 'nge',
    dryRun: {
      input: '10100 / 10111 / 11111',
      steps: [
        { note: 'Row 0 heights 1 0 1 0 0 → best 1.', state: '1' },
        { note: 'Row 1 heights 2 0 2 1 1 → best 3 (1 × 3).', state: '3' },
        { note: 'Row 2 heights 3 1 3 2 2 → best 6 (2 × 3).', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every rectangle', idea: 'Try every pair of corners and check it is all 1s (with a prefix sum).', code: java`
// for r1 <= r2, c1 <= c2: if sum(r1..r2, c1..c2) == area, keep the area`, tc: 'O(r² · c²)', sc: 'O(r · c)', why: '1.6·10⁹ rectangles at 200 × 200.' },
      { level: 'optimal', name: 'Histogram per row plus the stack', idea: 'Heights updated per row, largest rectangle in each.', code: prog(HEAD, HIST, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        int[] h = new int[c];
        long best = 0;
        for (int i = 0; i < r; i++) {
            String row = br.readLine().trim();
            for (int j = 0; j < c; j++) h[j] = row.charAt(j) == '1' ? h[j] + 1 : 0;
            best = Math.max(best, largest(h));
        }
        System.out.println(best);
    }
}`), tc: 'O(r · c)', sc: 'O(c)', why: 'Each row costs one histogram pass.', gain: 'From quartic to linear in the grid size.' },
    ],
    edgeCases: ['All zeros: 0.', 'Reset the height to 0 on a 0, not just leave it.'],
    related: ['a2z-largest-rectangle-histogram', 'a2z-count-squares', '/t/stacks-queues'],
  },
];
