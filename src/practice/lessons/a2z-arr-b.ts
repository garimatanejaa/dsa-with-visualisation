import { java } from '../../content/util';
import type { Lesson } from './types';

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_NK = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

export const A2Z_ARR_B: Lesson[] = [
  {
    id: 'a2z-linear-search',
    gist: 'Return the first index where a target value appears, or −1. Here the program reads n and the target x, then the values, and prints the index (0-based).',
    example: 'Searching 3 in 6 7 8 3 4 3 gives 3.',
    intuition: 'With no order in the data, the only way is to look at each position until you find x. That is O(n), and no method can beat it on unsorted data because the target could be in any spot you skipped. If you will search many times, sort once and binary search, or build a hash map of value → first index.',
    pattern: { name: 'Scan until found', signals: ['Unsorted data, one query'] },
    dryRun: { input: '6 3\n6 7 8 3 4 3', steps: [{ note: 'Indices 0–2 hold 6, 7, 8.', state: 'not yet' }, { note: 'Index 3 holds 3: stop.', state: '3' }] },
    approaches: [
      { level: 'optimal', name: 'Linear scan', idea: 'Return the first i with a[i] == x.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ_NK + '\n' + java`
        int ans = -1;
        for (int i = 0; i < n; i++) if (a[i] == k) { ans = i; break; }
        System.out.println(ans);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Unsorted data must be read fully in the worst case.' },
    ],
    edgeCases: ['Target missing: −1.', 'Several copies: return the first.'],
    related: ['a2z-binary-search', 'a2z-largest-element', '/t/binary-search'],
  },
  {
    id: 'a2z-union-sorted',
    gist: 'Given two sorted arrays, list their union and their intersection, each as distinct values in increasing order. Here the program reads n and m, then the two arrays, and prints the union on one line and the intersection on the next (−1 if it is empty).',
    example: 'a = 1 1 2 3 4, b = 2 3 5 → union 1 2 3 4 5, intersection 2 3.',
    intuition: 'This is the merge step of merge sort. Walk both arrays with pointers i and j. Take the smaller front value for the union (skipping it if it equals the last value written). When the fronts are equal the value is in both, so it goes into the union once and into the intersection, and both pointers move.',
    pattern: { name: 'Merge two sorted lists with two pointers', signals: ['Two sorted inputs', 'Union, intersection, difference'] },
    viz: 'merge',
    dryRun: {
      input: '5 3\n1 1 2 3 4\n2 3 5',
      steps: [
        { note: '1 < 2: union gets 1; skip the second 1.', state: 'U [1]' },
        { note: '2 == 2: both lists.', state: 'U [1 2], I [2]' },
        { note: '3 == 3: both lists.', state: 'U [1 2 3], I [2 3]' },
        { note: 'Then 4, then 5 from the leftovers.', state: 'U [1 2 3 4 5]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'TreeSet and a HashSet', idea: 'Put both arrays in a TreeSet for the union; check membership for the intersection.', code: java`
TreeSet<Integer> u = new TreeSet<>(); for (int x : a) u.add(x); for (int x : b) u.add(x);
Set<Integer> inB = new HashSet<>(); for (int x : b) inB.add(x);
TreeSet<Integer> in = new TreeSet<>(); for (int x : a) if (inB.contains(x)) in.add(x);`, tc: 'O((n + m) log(n + m))', sc: 'O(n + m)', why: 'Ignores that both inputs are sorted.' },
      { level: 'optimal', name: 'Two-pointer merge', idea: 'Advance the smaller side; equal fronts go to both answers.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int[] read(StringTokenizer st, int n) { int[] r = new int[n]; for (int i = 0; i < n; i++) r[i] = Integer.parseInt(st.nextToken()); return r; }

    static void add(StringBuilder sb, long[] last, int v) {   // append v unless it repeats
        if (last[0] != v) { sb.append(v).append(' '); last[0] = v; }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = read(new StringTokenizer(br.readLine()), n), b = read(new StringTokenizer(br.readLine()), m);
        StringBuilder u = new StringBuilder(), in = new StringBuilder();
        long[] lastU = {Long.MIN_VALUE}, lastI = {Long.MIN_VALUE};
        int i = 0, j = 0;
        while (i < n && j < m) {
            if (a[i] < b[j]) add(u, lastU, a[i++]);
            else if (a[i] > b[j]) add(u, lastU, b[j++]);
            else { add(u, lastU, a[i]); add(in, lastI, a[i]); i++; j++; }
        }
        while (i < n) add(u, lastU, a[i++]);
        while (j < m) add(u, lastU, b[j++]);
        System.out.println(u.toString().trim());
        System.out.println(in.length() == 0 ? "-1" : in.toString().trim());
    }
}`, tc: 'O(n + m)', sc: 'O(1) besides the output', why: 'Each value is visited once and the output comes out sorted.', gain: 'Linear, no sets.' },
    ],
    edgeCases: ['Duplicates inside one array: skip values equal to the last one written.', 'No common value: the intersection is empty.', 'One array runs out first: drain the other.'],
    related: ['a2z-merge-sorted-arrays', 'a2z-remove-duplicates-sorted', '/t/two-pointers'],
  },
  {
    id: 'a2z-missing-number',
    gist: 'An array holds n distinct numbers taken from 0..n, so exactly one number in that range is missing. Find it. Here the program reads n and the n values.',
    example: '3 0 1 → 2.',
    intuition: 'The numbers 0..n add up to n(n + 1) / 2, so the missing one is that total minus the array’s sum. The XOR version avoids any overflow worry: XOR all indices 0..n and all values; every present number cancels with itself (x ^ x = 0), leaving only the missing one.',
    pattern: { name: 'Expected minus actual (sum or XOR)', signals: ['Exactly one value missing from a known range', 'O(1) space required'] },
    dryRun: {
      input: '3\n3 0 1',
      steps: [
        { note: 'XOR of 0..3 = 0^1^2^3 = 0.', state: 'x = 0' },
        { note: 'XOR with values 3, 0, 1.', state: 'x = 0^3^0^1 = 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check each candidate', idea: 'For each v in 0..n, scan the array for it.', code: java`
for (int v = 0; v <= n; v++) { boolean found = false; for (int x : a) if (x == v) found = true; if (!found) return v; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Presence array', idea: 'Mark seen values in a boolean array of size n + 1.', code: java`
boolean[] seen = new boolean[n + 1]; for (int x : a) seen[x] = true; for (int v = 0; v <= n; v++) if (!seen[v]) return v;`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but extra memory.', gain: 'Linear time.' },
      { level: 'optimal', name: 'XOR everything', idea: 'XOR of 0..n and all values leaves the missing number.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int x = n;   // start with the index n that the loop below does not reach
        for (int i = 0; i < n; i++) x ^= i ^ a[i];
        System.out.println(x);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Pairs cancel; no overflow possible.', gain: 'Constant space.' },
    ],
    edgeCases: ['The missing number can be 0 or n.', 'With the sum formula, use long when n is large.'],
    related: ['a2z-single-number', 'a2z-repeat-and-missing', 'cses-1083'],
  },
  {
    id: 'a2z-max-consecutive-ones',
    gist: 'In a binary array, find the length of the longest run of consecutive 1s. Here the program reads n and the 0/1 values.',
    example: '1 1 0 1 1 1 → 3.',
    intuition: 'Keep the length of the current run of 1s: add one on a 1, reset to 0 on a 0. The answer is the largest value that counter ever reaches.',
    pattern: { name: 'Running counter with reset', signals: ['Longest streak of a condition'] },
    dryRun: { input: '6\n1 1 0 1 1 1', steps: [{ note: 'Two 1s.', state: 'cur 2, best 2' }, { note: '0 resets.', state: 'cur 0, best 2' }, { note: 'Three 1s.', state: 'cur 3, best 3' }] },
    approaches: [
      { level: 'brute', name: 'Start a count at every index', idea: 'For each i, count 1s going right until a 0.', code: java`
for (int i = 0; i < n; i++) { int c = 0; for (int j = i; j < n && a[j] == 1; j++) c++; best = Math.max(best, c); }`, tc: 'O(n²) worst', sc: 'O(1)', why: 'An all-ones array recounts the same run many times.' },
      { level: 'optimal', name: 'One pass', idea: 'Grow the current run on 1, reset on 0, track the best.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int cur = 0, best = 0;
        for (int x : a) { cur = x == 1 ? cur + 1 : 0; best = Math.max(best, cur); }
        System.out.println(best);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Each element updates the counter once.', gain: 'Linear.' },
    ],
    edgeCases: ['No 1s: answer 0.', 'All 1s: answer n.'],
    related: ['cses-1069', 'a2z-longest-subarray-sum-k-pos', '/t/sliding-window'],
  },
  {
    id: 'a2z-single-number',
    gist: 'Every value in the array appears twice except one, which appears once. Find it in linear time and constant space. Here the program reads n and the values.',
    example: '4 1 2 1 2 → 4.',
    intuition: 'XOR has three handy rules: x ^ x = 0, x ^ 0 = x, and the order does not matter. So XOR-ing the whole array cancels every pair and leaves the single value.',
    pattern: { name: 'XOR cancels pairs', signals: ['Everything appears an even number of times except one', 'O(1) extra space'] },
    dryRun: { input: '5\n4 1 2 1 2', steps: [{ note: '4 ^ 1 ^ 2 = 7.', state: 'x 7' }, { note: '^ 1 ^ 2 cancels them.', state: 'x 4' }] },
    approaches: [
      { level: 'brute', name: 'Count each value with a scan', idea: 'For each element, count its copies.', code: java`
for (int x : a) { int c = 0; for (int y : a) if (y == x) c++; if (c == 1) return x; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Frequency map', idea: 'Count with a HashMap and return the value with count 1.', code: java`
Map<Integer, Integer> f = new HashMap<>(); for (int x : a) f.merge(x, 1, Integer::sum);`, tc: 'O(n)', sc: 'O(n)', why: 'Linear but uses memory.', gain: 'Linear time.' },
      { level: 'optimal', name: 'XOR all values', idea: 'Pairs cancel to 0.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int x = 0;
        for (int v : a) x ^= v;
        System.out.println(x);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'One pass, one variable.', gain: 'Constant space.' },
    ],
    edgeCases: ['Negative values work: XOR acts on bits.', 'n = 1: the only value.'],
    related: ['a2z-missing-number', 'a2z-majority-element', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-longest-subarray-sum-k-pos',
    gist: 'All values are positive. Find the length of the longest contiguous subarray whose sum is exactly k, or 0 if none. Here the program reads n and k, then the values.',
    example: 'k = 10 in 2 3 5 1 9 → 3 (2 + 3 + 5).',
    intuition: 'With only positive values, extending a window always increases its sum and shrinking it always decreases it. So slide a window: add a[r] on the right; while the sum is above k, drop values from the left. Whenever the sum equals k, the window is a candidate. Each index enters and leaves once, so it is O(n).',
    pattern: { name: 'Variable-size sliding window', signals: ['Contiguous subarray with a sum condition', 'All values non-negative'] },
    dryRun: {
      input: '5 10\n2 3 5 1 9',
      steps: [
        { note: 'Add 2, 3, 5: sum 10, length 3.', state: '[2 3 5] best 3' },
        { note: 'Add 1: sum 11, drop 2 → 9.', state: '[3 5 1]' },
        { note: 'Add 9: sum 18; drop 3, 5 → 10, length 2.', state: '[1 9] best 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subarrays', idea: 'For each start, extend and track the sum.', code: java`
for (int i = 0; i < n; i++) { long s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s == k) best = Math.max(best, j - i + 1); } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Too slow for 10^5.' },
      { level: 'better', name: 'Prefix sums with a map', idea: 'The general method that also handles negatives.', code: java`
// see "Longest Subarray with Sum K (any sign)"`, tc: 'O(n)', sc: 'O(n)', why: 'Uses a map that positives do not need.', gain: 'Linear.' },
      { level: 'optimal', name: 'Sliding window', idea: 'Grow right, shrink left while the sum exceeds k.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ_NK + '\n' + java`
        long sum = 0;
        int best = 0;
        for (int l = 0, r = 0; r < n; r++) {
            sum += a[r];
            while (sum > k && l <= r) sum -= a[l++];   // too big: shrink from the left
            if (sum == k) best = Math.max(best, r - l + 1);
        }
        System.out.println(best);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Each pointer only moves forward.', gain: 'No extra memory.' },
    ],
    edgeCases: ['No subarray sums to k: print 0.', 'Zeros would also be fine (non-negative), but negatives break the window.', 'Use a long for the sum.'],
    related: ['a2z-longest-subarray-sum-k', 'a2z-subarray-sum-k', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'a2z-longest-subarray-sum-k',
    gist: 'Values may be negative. Find the length of the longest contiguous subarray summing to exactly k, or 0 if none. Here the program reads n and k, then the values.',
    example: 'k = 3 in 1 −1 5 −2 3 → 4 (1 − 1 + 5 − 2).',
    intuition: 'Let P[i] be the sum of the first i values. A subarray (j, i] sums to k exactly when P[j] = P[i] − k. To make it as long as possible, you want the earliest such j, so store each prefix sum the first time it appears (never overwrite). With negatives the window trick fails because sums can go up and down.',
    pattern: { name: 'Prefix sum + first-occurrence map', signals: ['Subarray sum equals k', 'Negative numbers allowed', 'Longest, so keep the earliest index'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '5 3\n1 -1 5 -2 3',
      steps: [
        { note: 'Store P = 0 at index −1.', state: '{0:-1}' },
        { note: 'Prefix sums 1, 0, 5, 3, 6.', state: 'P' },
        { note: 'At i = 3, P = 3 and P − 3 = 0 was first at −1.', state: 'length 4' },
        { note: 'At i = 4, P = 6 needs 3, first at 3.', state: 'length 1, best 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subarrays', idea: 'Fix the start and extend.', code: java`
for (int i = 0; i < n; i++) { long s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s == k) best = Math.max(best, j - i + 1); } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Prefix sums with the earliest index', idea: 'For each prefix P, look up P − k; record P only the first time.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ_NK + '\n' + java`
        Map<Long, Integer> first = new HashMap<>();
        first.put(0L, -1);
        long p = 0;
        int best = 0;
        for (int i = 0; i < n; i++) {
            p += a[i];
            Integer j = first.get(p - k);
            if (j != null) best = Math.max(best, i - j);
            first.putIfAbsent(p, i);   // keep the earliest index for the longest answer
        }
        System.out.println(best);
    }
}`, tc: 'O(n) expected', sc: 'O(n)', why: 'One lookup and at most one insert per index.', gain: 'Linear with negatives.' },
    ],
    edgeCases: ['Seed the map with prefix 0 at index −1 so subarrays starting at 0 count.', 'Do not overwrite an existing prefix: that would shorten answers.', 'Zeros make many equal prefixes; putIfAbsent handles them.'],
    related: ['a2z-longest-subarray-sum-k-pos', 'a2z-subarray-sum-k', 'cses-1661'],
  },
];
