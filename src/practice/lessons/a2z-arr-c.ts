import { java } from '../../content/util';
import type { Lesson } from './types';

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const PRINT = java`
        StringBuilder sb = new StringBuilder();
        for (int x : a) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());`;

export const A2Z_ARR_C: Lesson[] = [
  {
    id: 'a2z-two-sum',
    viz: 'hash-complement',
    gist: 'Find the two positions whose values add up to a target; exactly one such pair exists. Here the program reads n and the target, then the values, and prints the two indices (0-based, smaller first).',
    example: '2 7 11 15 with target 9 → 0 1.',
    intuition: 'For each value x you need its partner target − x. Checking every pair is O(n²). Instead, remember every value you have already passed in a hash map (value → index). When you reach x, look up target − x: if it is there, you have the pair. One pass, and you never pair an element with itself because you look up before inserting. (Sorting with two pointers also works, but loses the original indices unless you carry them along.)',
    pattern: { name: 'Complement lookup in a hash map', signals: ['Find a pair with a given sum or difference', 'Indices needed, data unsorted'] },
    dryRun: {
      input: '4 9\n2 7 11 15',
      steps: [
        { note: 'i = 0: need 7, map empty; store 2 → 0.', state: '{2:0}' },
        { note: 'i = 1: need 2, found at 0.', state: 'answer 0 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair', idea: 'Check all i < j.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (a[i] + a[j] == target) return new int[]{i, j};`, tc: 'O(n²)', sc: 'O(1)', why: 'Too slow for large n.' },
      { level: 'better', name: 'Sort indices, two pointers', idea: 'Sort indices by value, then move l and r inward based on the sum.', code: java`
Integer[] idx = ...; Arrays.sort(idx, (x, y) -> Integer.compare(a[x], a[y]));
int l = 0, r = n - 1; while (l < r) { long s = (long) a[idx[l]] + a[idx[r]]; if (s == target) break; if (s < target) l++; else r--; }`, tc: 'O(n log n)', sc: 'O(n)', why: 'The sort dominates.', gain: 'Sub-quadratic.' },
      { level: 'optimal', name: 'One-pass hash map', idea: 'Look up target − a[i] among earlier values, then store a[i].', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long target = Long.parseLong(st.nextToken());
        st = new StringTokenizer(br.readLine());
        Map<Long, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            long x = Long.parseLong(st.nextToken());
            Integer j = seen.get(target - x);   // partner seen earlier?
            if (j != null) { System.out.println(j + " " + i); return; }
            seen.putIfAbsent(x, i);
        }
    }
}`, tc: 'O(n) expected', sc: 'O(n)', why: 'One hash lookup per element.', gain: 'Linear.' },
    ],
    edgeCases: ['Duplicates: 3 3 with target 6 gives 0 1, because we look up before storing.', 'Use long for target − x if values are near the int limits.', 'Return as soon as the pair is found.'],
    related: ['a2z-three-sum', 'a2z-four-sum', 'cses-1640'],
  },
  {
    id: 'a2z-sort-colors',
    gist: 'Sort an array of 0s, 1s and 2s in one pass and in place, without a library sort. Here the program reads n and the values and prints them sorted.',
    example: '2 0 2 1 1 0 → 0 0 1 1 2 2.',
    intuition: 'Dijkstra’s Dutch national flag: keep three regions. Everything before low is 0, everything after high is 2, and mid scans the unknown middle. A 0 at mid swaps to low (both advance), a 1 just advances mid, and a 2 swaps to high (only high moves back, because the value swapped in has not been checked yet).',
    pattern: { name: 'Dutch national flag (three pointers)', signals: ['Three distinct values', 'Partition around a pivot into <, =, >'] },
    dryRun: {
      input: '6\n2 0 2 1 1 0',
      steps: [
        { note: 'mid 0 sees 2: swap with high 5.', state: '0 0 2 1 1 | 2' },
        { note: 'mid 0 sees 0: swap with low, both move.', state: '0 | 0 2 1 1 | 2' },
        { note: 'mid 1 sees 0: swap with low.', state: '0 0 | 2 1 1 | 2' },
        { note: 'mid 2 sees 2: swap with high 4, then 1s pass.', state: '0 0 1 1 2 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Library sort', idea: 'Arrays.sort.', code: java`
Arrays.sort(a);`, tc: 'O(n log n)', sc: 'O(log n)', why: 'Ignores that there are only three values.' },
      { level: 'better', name: 'Counting sort', idea: 'Count 0s, 1s and 2s, then overwrite.', code: java`
int[] c = new int[3]; for (int x : a) c[x]++; int k = 0; for (int v = 0; v < 3; v++) while (c[v]-- > 0) a[k++] = v;`, tc: 'O(n)', sc: 'O(1)', why: 'Two passes.', gain: 'Linear.' },
      { level: 'optimal', name: 'Dutch national flag', idea: 'low, mid, high pointers; one pass.', code: HEAD + '\n' + java`
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int low = 0, mid = 0, high = n - 1;
        while (mid <= high) {
            if (a[mid] == 0) swap(a, low++, mid++);
            else if (a[mid] == 1) mid++;
            else swap(a, mid, high--);   // don't move mid: the new a[mid] is unchecked
        }` + '\n' + PRINT + '\n' + java`
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Each element is touched once.', gain: 'One pass.' },
    ],
    edgeCases: ['All one colour: no swaps needed.', 'After swapping a 2 to high, check the incoming value before moving mid.'],
    related: ['a2z-quick-sort', 'a2z-move-zeroes', '/t/two-pointers'],
  },
  {
    id: 'a2z-majority-element',
    gist: 'Find the value that appears more than n / 2 times; it is guaranteed to exist. Here the program reads n and the values.',
    example: '2 2 1 1 1 2 2 → 2.',
    intuition: 'Boyer–Moore voting: pair off each occurrence of the majority with a different value and cancel both. Because the majority has more copies than everything else together, it survives. In code, keep a candidate and a count: the same value adds one, a different value subtracts one, and at zero the next value becomes the new candidate.',
    pattern: { name: 'Boyer–Moore majority vote', signals: ['Element appearing more than n/2 (or n/k) times', 'O(1) space required'] },
    dryRun: {
      input: '7\n2 2 1 1 1 2 2',
      steps: [
        { note: '2, 2: candidate 2, count 2.', state: 'c 2, cnt 2' },
        { note: '1, 1 cancel them.', state: 'cnt 0' },
        { note: '1: new candidate.', state: 'c 1, cnt 1' },
        { note: '2 cancels, then 2 becomes candidate.', state: 'c 2, cnt 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count each value', idea: 'For each element, count its copies.', code: java`
for (int x : a) { int c = 0; for (int y : a) if (y == x) c++; if (c > n / 2) return x; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Hash map counts', idea: 'Count once, return the value with count > n / 2.', code: java`
Map<Integer, Integer> f = new HashMap<>(); for (int x : a) if (f.merge(x, 1, Integer::sum) > n / 2) return x;`, tc: 'O(n)', sc: 'O(n)', why: 'Linear but uses memory.', gain: 'Linear.' },
      { level: 'optimal', name: 'Boyer–Moore voting', idea: 'Cancel different values in pairs.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int cand = 0, cnt = 0;
        for (int x : a) {
            if (cnt == 0) cand = x;
            cnt += x == cand ? 1 : -1;
        }
        System.out.println(cand);   // add a second counting pass if the majority is not guaranteed
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'The majority cannot be fully cancelled.', gain: 'Constant space.' },
    ],
    edgeCases: ['If a majority might not exist, verify the candidate with a second pass.', 'n = 1: that value.'],
    related: ['a2z-majority-element-ii', 'a2z-highest-lowest-frequency', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-maximum-subarray',
    gist: 'Find the largest sum of a non-empty contiguous subarray. Here the program reads n and the values and prints that sum.',
    example: '−2 1 −3 4 −1 2 1 −5 4 → 6 (4 −1 2 1).',
    intuition: 'Kadane’s algorithm. Let cur be the best sum of a subarray that ends at the current index. Either you extend the previous best (cur + x) or you start fresh at x, whichever is larger. A negative running sum can only hurt what comes next, so it is dropped. The answer is the largest cur seen.',
    pattern: { name: 'Kadane: best ending here', signals: ['Maximum sum contiguous subarray', 'Extend or restart decisions'] },
    dryRun: {
      input: '9\n-2 1 -3 4 -1 2 1 -5 4',
      steps: [
        { note: '−2, then restart at 1, then −2.', state: 'cur −2, best 1' },
        { note: 'Restart at 4.', state: 'cur 4, best 4' },
        { note: '−1, +2, +1.', state: 'cur 6, best 6' },
        { note: '−5 then +4.', state: 'cur 5, best 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subarrays', idea: 'Fix the start, extend the end, track the sum.', code: java`
for (int i = 0; i < n; i++) { long s = 0; for (int j = i; j < n; j++) { s += a[j]; best = Math.max(best, s); } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Too slow for 10^5.' },
      { level: 'better', name: 'Prefix sums with a running minimum', idea: 'Best sum ending at i = P[i] − min P[j] for j < i.', code: java`
long p = 0, minP = 0, best = Long.MIN_VALUE; for (int x : a) { p += x; best = Math.max(best, p - minP); minP = Math.min(minP, p); }`, tc: 'O(n)', sc: 'O(1)', why: 'Already optimal; Kadane is the same idea stated as DP.', gain: 'Linear.' },
      { level: 'optimal', name: 'Kadane’s algorithm', idea: 'cur = max(x, cur + x); best = max(best, cur).', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        long cur = a[0], best = a[0];
        for (int i = 1; i < n; i++) {
            cur = Math.max(a[i], cur + a[i]);   // extend or restart
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'One pass, two variables.', gain: 'The standard DP form.' },
    ],
    edgeCases: ['All negative: the answer is the largest single value, not 0.', 'Use long: 10^5 values of 10^9 overflow an int.'],
    related: ['a2z-print-max-subarray', 'a2z-maximum-product-subarray', 'cses-1643'],
    viz: 'kadane',
  },
  {
    id: 'a2z-print-max-subarray',
    gist: 'Find the maximum subarray sum and also where that subarray is. Here the program reads n and the values and prints the sum, then the start and end indices (0-based). If several subarrays tie, print the one that ends first, and among those the shortest.',
    example: '−2 1 −3 4 −1 2 1 −5 4 → 6, from index 3 to 6.',
    intuition: 'Run Kadane and remember where the current run started. Restart (and set start = i) when the running sum before a[i] is not positive, because a non-positive prefix never helps. Whenever cur beats best, save (start, i). Using “strictly greater” keeps the earliest end; restarting on 0 as well drops zero-sum prefixes, which gives the shortest such subarray.',
    pattern: { name: 'Kadane with start tracking', signals: ['Need the subarray itself, not just its sum'] },
    dryRun: {
      input: '9\n-2 1 -3 4 -1 2 1 -5 4',
      steps: [
        { note: 'Restart at 4 (index 3): start = 3.', state: 'cur 4, best 4 [3,3]' },
        { note: 'Indices 4–6 grow cur to 6.', state: 'best 6 [3,6]' },
        { note: 'Later values never beat 6.', state: '6 3 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subarrays with indices', idea: 'Track the best (sum, i, j) over every pair.', code: java`
for (int i = 0; i < n; i++) { long s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s > best) { best = s; bi = i; bj = j; } } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic (and its tie-breaking differs).' },
      { level: 'optimal', name: 'Kadane remembering the start', idea: 'Reset start when the running sum is ≤ 0.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        long cur = 0, best = Long.MIN_VALUE;
        int start = 0, bs = 0, be = 0;
        for (int i = 0; i < n; i++) {
            if (cur <= 0) { cur = a[i]; start = i; }   // a non-positive prefix never helps
            else cur += a[i];
            if (cur > best) { best = cur; bs = start; be = i; }
        }
        System.out.println(best);
        System.out.println(bs + " " + be);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Same single pass, with two extra indices.', gain: 'Linear with positions.' },
    ],
    edgeCases: ['All negative: a single element, the largest one.', 'Ties: decide a rule (here, earliest end then shortest) and make the code match it.'],
    related: ['a2z-maximum-subarray', 'a2z-stock-buy-sell', '/t/dynamic-programming'],
    viz: 'kadane',
  },
  {
    id: 'a2z-stock-buy-sell',
    gist: 'Given a stock’s price on each day, choose one day to buy and a later day to sell to make the most profit; print 0 if no profit is possible. Here the program reads n and the prices.',
    example: '7 1 5 3 6 4 → 5 (buy at 1, sell at 6).',
    intuition: 'For each day as the selling day, the best buy is the cheapest price before it. So scan once, keeping the minimum price seen so far, and compare today’s price minus that minimum with the best profit.',
    pattern: { name: 'Running minimum (prefix min)', signals: ['Best pair i < j with a[j] − a[i]', 'One transaction'] },
    dryRun: {
      input: '6\n7 1 5 3 6 4',
      steps: [
        { note: 'min 7, then 1.', state: 'min 1, best 0' },
        { note: '5 − 1 = 4.', state: 'best 4' },
        { note: '6 − 1 = 5.', state: 'best 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every buy/sell pair', idea: 'Try all i < j.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) best = Math.max(best, p[j] - p[i]);`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Track the cheapest day so far', idea: 'profit = price − minSoFar.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int min = Integer.MAX_VALUE, best = 0;
        for (int p : a) {
            min = Math.min(min, p);
            best = Math.max(best, p - min);
        }
        System.out.println(best);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Each day is processed once.', gain: 'Linear.' },
    ],
    edgeCases: ['Falling prices: 0.', 'You must buy before you sell, so taking max minus min of the whole array is wrong.'],
    related: ['a2z-maximum-subarray', 'a2z-leaders', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-rearrange-by-sign',
    gist: 'The array has equal numbers of positive and negative values. Rearrange it so signs alternate starting with a positive, keeping the original order within the positives and within the negatives. Here the program reads n and the values and prints the result.',
    example: '3 1 −2 −5 2 −4 → 3 −2 1 −5 2 −4.',
    intuition: 'Positives go to even indices and negatives to odd indices, in the order they appear. So keep two write positions, pos = 0 and neg = 1, and place each value at the right one, moving it forward by 2. One pass into a result array.',
    pattern: { name: 'Two write pointers with stride 2', signals: ['Interleave two groups', 'Order within each group must be kept'] },
    dryRun: {
      input: '6\n3 1 -2 -5 2 -4',
      steps: [
        { note: '3 → 0, 1 → 2.', state: '3 _ 1 _ _ _' },
        { note: '−2 → 1, −5 → 3.', state: '3 −2 1 −5 _ _' },
        { note: '2 → 4, −4 → 5.', state: '3 −2 1 −5 2 −4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Split, then merge', idea: 'Copy positives and negatives to two lists, then interleave.', code: java`
List<Integer> P = new ArrayList<>(), N = new ArrayList<>(); for (int x : a) (x > 0 ? P : N).add(x);
for (int i = 0; i < n / 2; i++) { a[2 * i] = P.get(i); a[2 * i + 1] = N.get(i); }`, tc: 'O(n)', sc: 'O(n)', why: 'Two passes and two lists.' },
      { level: 'optimal', name: 'Direct placement', idea: 'Write positives at 0, 2, 4… and negatives at 1, 3, 5…', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int[] res = new int[n];
        int pos = 0, neg = 1;
        for (int x : a) {
            if (x > 0) { res[pos] = x; pos += 2; }
            else { res[neg] = x; neg += 2; }
        }
        a = res;` + '\n' + PRINT + '\n' + java`
    }
}`, tc: 'O(n)', sc: 'O(n) for the output', why: 'One pass; the output array is required to keep order.', gain: 'Single pass.' },
    ],
    edgeCases: ['If counts are unequal (the harder variant), alternate while both remain, then append the leftovers in order.', 'An in-place O(1) version that keeps order is much harder; the O(n) output array is expected.'],
    related: ['a2z-move-zeroes', 'a2z-sort-colors', '/t/two-pointers'],
  },
];
