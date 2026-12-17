import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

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

const READ_NK = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const PRINT_LISTS = java`
    static void print(List<int[]> res) {
        StringBuilder sb = new StringBuilder().append(res.size()).append('\n');
        for (int[] t : res) {
            for (int i = 0; i < t.length; i++) sb.append(i > 0 ? " " : "").append(t[i]);
            sb.append('\n');
        }
        System.out.print(sb);
    }`;

export const A2Z_ARR_E: Lesson[] = [
  {
    id: 'a2z-pascals-triangle',
    gist: 'Print the first n rows of Pascal’s triangle, where each value is the sum of the two values above it. Here the program reads n (1 ≤ n ≤ 30) and prints one row per line.',
    example: 'n = 5 gives 1 / 1 1 / 1 2 1 / 1 3 3 1 / 1 4 6 4 1.',
    intuition: 'Row r holds the binomial coefficients C(r, 0) … C(r, r). You can build each row from the previous one (the edges are 1, inner values add the two above), or compute a row directly: C(r, c) = C(r, c − 1) · (r − c + 1) / c, which gives any single row in O(r) and any single value in O(c). Interviewers ask all three versions: one value, one row, the whole triangle.',
    pattern: { name: 'Binomial coefficients by recurrence', signals: ['nCr, Pascal’s triangle', 'Each value depends on the row above'] },
    dryRun: {
      input: '4',
      steps: [
        { note: 'Row 0 and row 1 are all 1s.', state: '1 / 1 1' },
        { note: 'Row 2: 1, 1 + 1, 1.', state: '1 2 1' },
        { note: 'Row 3: 1, 1 + 2, 2 + 1, 1.', state: '1 3 3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compute every nCr from factorials', idea: 'C(r, c) = r! / (c!(r − c)!) for each cell.', code: java`
for (int r = 0; r < n; r++) for (int c = 0; c <= r; c++) row.add(fact(r) / (fact(c) * fact(r - c)));`, tc: 'O(n³)', sc: 'O(1) extra', why: 'Factorials overflow a long past 20!, and each cell costs O(n).' },
      { level: 'better', name: 'Build from the row above', idea: 'cell = above-left + above-right.', code: java`
List<Long> prev = List.of(1L); for (int r = 1; r < n; r++) { List<Long> cur = new ArrayList<>(); cur.add(1L); for (int c = 1; c < r; c++) cur.add(prev.get(c - 1) + prev.get(c)); cur.add(1L); prev = cur; }`, tc: 'O(n²)', sc: 'O(n²) for the output', why: 'Optimal for the whole triangle; needs the previous row.', gain: 'No factorials.' },
      { level: 'optimal', name: 'Each row by the multiplicative formula', idea: 'C(r, c) = C(r, c − 1) · (r − c + 1) / c, exact in a long.', code: prog(HEAD, java`
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < n; r++) {
            long v = 1;
            for (int c = 0; c <= r; c++) {
                sb.append(c > 0 ? " " : "").append(v);
                v = v * (r - c) / (c + 1);   // next coefficient in the same row
            }
            sb.append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n²) for the triangle, O(r) for one row', sc: 'O(1) besides the output', why: 'Any row or value without the rows before it.', gain: 'One row on its own.' },
    ],
    edgeCases: ['Multiply before dividing; the division is always exact.', 'Values above about C(66, 33) overflow a long.', 'Row numbering: decide whether rows start at 0 or 1.'],
    related: ['a2z-fibonacci-number', 'cses-1079', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-majority-element-ii',
    gist: 'Find every value that appears more than n / 3 times. Here the program reads n and the values and prints those values in increasing order, or −1 if there are none.',
    example: '3 2 3 → 3; 1 1 1 3 3 2 2 2 → 1 2.',
    intuition: 'At most two values can each take more than a third of the array. Extend Boyer–Moore voting to two candidates: a value matching a candidate adds to its count; otherwise, an empty slot takes the value; otherwise both counts drop by one (that removes three different values at once, which can never wipe out a true > n/3 value). The survivors are only candidates, so count them again to confirm.',
    pattern: { name: 'Boyer–Moore with k − 1 candidates', signals: ['Values appearing more than n / k times', 'O(1) extra space'] },
    dryRun: {
      input: '8\n1 1 1 3 3 2 2 2',
      steps: [
        { note: '1, 1, 1: candidate A = 1, count 3.', state: 'A 1×3, B –' },
        { note: '3, 3: candidate B = 3, count 2.', state: 'A 1×3, B 3×2' },
        { note: '2 matches neither: both drop, twice; then 2 takes B.', state: 'A 1×1, B 2×1' },
        { note: 'Recount: 1 appears 3 > 8/3 and 2 appears 3.', state: '1 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count each value', idea: 'Nested loops, collecting values with count > n / 3.', code: java`
for (int x : a) { int c = 0; for (int y : a) if (y == x) c++; if (c > n / 3 && !res.contains(x)) res.add(x); }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Hash map', idea: 'Count all values, keep those above n / 3.', code: java`
Map<Integer, Integer> f = new HashMap<>(); for (int x : a) f.merge(x, 1, Integer::sum);`, tc: 'O(n)', sc: 'O(n)', why: 'Extra memory.', gain: 'Linear.' },
      { level: 'optimal', name: 'Two-candidate voting, then verify', idea: 'Match, fill an empty slot, or cancel; then recount both candidates.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        int c1 = 0, c2 = 1, n1 = 0, n2 = 0;   // c1 != c2 so they never match together
        for (int x : a) {
            if (x == c1) n1++;
            else if (x == c2) n2++;
            else if (n1 == 0) { c1 = x; n1 = 1; }
            else if (n2 == 0) { c2 = x; n2 = 1; }
            else { n1--; n2--; }               // cancel three different values
        }
        n1 = 0; n2 = 0;
        for (int x : a) { if (x == c1) n1++; else if (x == c2) n2++; }
        List<Integer> res = new ArrayList<>();
        if (n1 > n / 3) res.add(c1);
        if (n2 > n / 3) res.add(c2);
        Collections.sort(res);
        StringBuilder sb = new StringBuilder();
        for (int x : res) sb.append(x).append(' ');
        System.out.println(res.isEmpty() ? "-1" : sb.toString().trim());
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two passes, four variables.', gain: 'Constant space.' },
    ],
    edgeCases: ['The verification pass is required: candidates are not guaranteed answers.', 'Check x == c1 before the empty-slot cases, so one value never fills both slots.', 'At most two answers exist.'],
    related: ['a2z-majority-element', 'a2z-count-frequencies', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-three-sum',
    gist: 'List every distinct triplet of values (from different positions) that sums to 0. Here the program reads n and the values, and prints the number of triplets, then each triplet in increasing order, with the triplets themselves in increasing order.',
    example: '−1 0 1 2 −1 −4 → 2 triplets: −1 −1 2 and −1 0 1.',
    intuition: 'Sort first. Fix the smallest value a[i], then look for a pair in a[i + 1..] summing to −a[i] with two pointers: if the sum is too small move l right, if too big move r left. Skip a[i] equal to the previous one, and after a hit skip repeated values at l and r, so each distinct triplet appears once and in sorted order.',
    pattern: { name: 'Sort + fix one + two pointers', signals: ['k-sum with distinct tuples', 'Duplicates must be removed'] },
    viz: 'two-pointers',
    dryRun: {
      input: '6\n-1 0 1 2 -1 -4',
      steps: [
        { note: 'Sorted: −4 −1 −1 0 1 2.', state: '' },
        { note: 'Fix −4: no pair sums to 4.', state: '' },
        { note: 'Fix −1: (−1, 2) and (0, 1) work.', state: '[−1 −1 2] [−1 0 1]' },
        { note: 'The next −1 is a duplicate: skip.', state: '2 triplets' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Three loops with a set', idea: 'Try every i < j < k; sort each hit and add it to a set.', code: java`
for (i) for (j > i) for (k > j) if (a[i] + a[j] + a[k] == 0) set.add(sorted(a[i], a[j], a[k]));`, tc: 'O(n³ log m)', sc: 'O(m) triplets', why: 'Cubic.' },
      { level: 'better', name: 'Two loops and a hash set', idea: 'For each i, scan j and look up −(a[i] + a[j]) among the values between them.', code: java`
for (int i = 0; i < n; i++) { Set<Integer> seen = new HashSet<>(); for (int j = i + 1; j < n; j++) { int need = -(a[i] + a[j]); if (seen.contains(need)) set.add(sorted(a[i], a[j], need)); seen.add(a[j]); } }`, tc: 'O(n² log m)', sc: 'O(n + m)', why: 'Quadratic, but needs sets for deduplication.', gain: 'From cubic to quadratic.' },
      { level: 'optimal', name: 'Sort and two pointers', idea: 'Skip duplicates explicitly; no set needed.', code: prog(HEAD, PRINT_LISTS, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        Arrays.sort(a);
        List<int[]> res = new ArrayList<>();
        for (int i = 0; i < n - 2; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;   // same first value as before
            int l = i + 1, r = n - 1;
            while (l < r) {
                long s = (long) a[i] + a[l] + a[r];
                if (s < 0) l++;
                else if (s > 0) r--;
                else {
                    res.add(new int[]{a[i], a[l], a[r]});
                    l++; r--;
                    while (l < r && a[l] == a[l - 1]) l++;   // skip repeats
                    while (l < r && a[r] == a[r + 1]) r--;
                }
            }
        }
        print(res);
    }
}`), tc: 'O(n²)', sc: 'O(1) besides sorting and output', why: 'Each fixed i costs one linear two-pointer sweep.', gain: 'No hash sets.' },
    ],
    edgeCases: ['All zeros: one triplet 0 0 0.', 'Fewer than three values: none.', 'Use a long sum to be safe with large values.'],
    related: ['a2z-two-sum', 'a2z-four-sum', 'cses-1641'],
  },
  {
    id: 'a2z-four-sum',
    gist: 'List every distinct quadruplet of values (from different positions) that sums to a target. Here the program reads n and the target, then the values, and prints the count and each quadruplet in increasing order, sorted.',
    example: '1 0 −1 0 −2 2 with target 0 → −2 −1 1 2, −2 0 0 2, −1 0 0 1.',
    intuition: 'Same idea as 3Sum with one more fixed index: sort, fix i and j (skipping duplicate values for each), then two pointers on the rest. Sums can reach 4·10^9, so add in a long.',
    pattern: { name: 'Sort + fix two + two pointers', signals: ['4-sum or k-sum with distinct tuples'] },
    viz: 'two-pointers',
    dryRun: {
      input: '6 0\n1 0 -1 0 -2 2',
      steps: [
        { note: 'Sorted: −2 −1 0 0 1 2.', state: '' },
        { note: 'Fix −2, −1: pointers find 1 and 2.', state: '[−2 −1 1 2]' },
        { note: 'Fix −2, 0: pointers find 0 and 2.', state: '[−2 0 0 2]' },
        { note: 'Fix −1, 0: pointers find 0 and 1.', state: '[−1 0 0 1]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Four loops with a set', idea: 'Every i < j < k < l.', code: java`
for (i) for (j) for (k) for (l) if (sum == target) set.add(sorted(...));`, tc: 'O(n⁴)', sc: 'O(m)', why: 'Far too slow.' },
      { level: 'better', name: 'Three loops and a hash set', idea: 'Fix i and j, then scan k looking up the fourth value.', code: java`
for (i) for (j) { Set<Long> seen = new HashSet<>(); for (k) { long need = target - a[i] - a[j] - a[k]; if (seen.contains(need)) set.add(...); seen.add((long) a[k]); } }`, tc: 'O(n³ log m)', sc: 'O(n + m)', why: 'Deduplicates with sets.', gain: 'One power of n saved.' },
      { level: 'optimal', name: 'Sort, two fixed indices, two pointers', idea: 'Skip repeated values at each level.', code: prog(HEAD, PRINT_LISTS, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        Arrays.sort(a);
        List<int[]> res = new ArrayList<>();
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;
            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && a[j] == a[j - 1]) continue;
                int l = j + 1, r = n - 1;
                while (l < r) {
                    long s = (long) a[i] + a[j] + a[l] + a[r];   // may exceed int
                    if (s < k) l++;
                    else if (s > k) r--;
                    else {
                        res.add(new int[]{a[i], a[j], a[l], a[r]});
                        l++; r--;
                        while (l < r && a[l] == a[l - 1]) l++;
                        while (l < r && a[r] == a[r + 1]) r--;
                    }
                }
            }
        }
        print(res);
    }
}`), tc: 'O(n³)', sc: 'O(1) besides sorting and output', why: 'Two fixed indices and a linear sweep.', gain: 'No sets.' },
    ],
    edgeCases: ['Overflow: four values of 10^9 need a long.', 'Skip duplicates for j only after its first position (j > i + 1).'],
    related: ['a2z-three-sum', 'a2z-two-sum', 'cses-1642'],
  },
  {
    id: 'a2z-subarray-xor-k',
    gist: 'Count the contiguous subarrays whose XOR equals k. Here the program reads n and k, then the values, and prints the count.',
    example: '4 2 2 6 4 with k = 6 → 4.',
    intuition: 'XOR behaves like a sum here. With prefix XORs X, the subarray (j, i] has XOR X[i] ^ X[j]. That equals k exactly when X[j] = X[i] ^ k. So scan, and for each prefix add how many times X[i] ^ k has appeared before, then record X[i]. Seed with prefix 0 once.',
    pattern: { name: 'Prefix XOR counts in a hash map', signals: ['Count subarrays whose XOR is k', 'Same shape as subarray sum equals k'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '5 6\n4 2 2 6 4',
      steps: [
        { note: 'Prefixes: 4, 6, 4, 2, 6.', state: 'seed {0:1}' },
        { note: 'X = 6 needs 0: +1.', state: 'count 1' },
        { note: 'X = 2 needs 4: seen twice, +2.', state: 'count 3' },
        { note: 'X = 6 needs 0: +1.', state: 'count 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subarrays', idea: 'Fix the start and XOR forward.', code: java`
for (int i = 0; i < n; i++) { int x = 0; for (int j = i; j < n; j++) { x ^= a[j]; if (x == k) cnt++; } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Prefix XOR frequencies', idea: 'count += freq[X ^ k], then freq[X]++.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        Map<Integer, Integer> freq = new HashMap<>();
        freq.put(0, 1);
        int x = 0;
        long count = 0;
        for (int v : a) {
            x ^= v;
            count += freq.getOrDefault(x ^ (int) k, 0);   // earlier prefixes that cancel to k
            freq.merge(x, 1, Integer::sum);
        }
        System.out.println(count);
    }
}`), tc: 'O(n) expected', sc: 'O(n)', why: 'One lookup and one update per value.', gain: 'Linear.' },
    ],
    edgeCases: ['k = 0 counts subarrays whose XOR cancels to zero.', 'Use a long for the count.'],
    related: ['a2z-subarray-sum-k', 'a2z-single-number', 'cses-1650'],
  },
  {
    id: 'a2z-merge-intervals',
    gist: 'Merge every group of overlapping intervals and list the result. Intervals that touch (one ends where the next starts) also merge. Here the program reads n, then n lines “start end”, and prints the merged intervals in order, one per line.',
    example: '[1,3] [2,6] [8,10] [15,18] → [1,6] [8,10] [15,18].',
    intuition: 'Sort by start. Then overlapping intervals sit next to each other: walk through them, and if the next interval starts at or before the end of the current merged block, extend the block’s end to the larger end; otherwise close the block and start a new one.',
    pattern: { name: 'Sort by start, then sweep', signals: ['Overlapping ranges', 'Meetings, bookings, coverage'] },
    viz: 'intervals',
    dryRun: {
      input: '4\n1 3\n2 6\n8 10\n15 18',
      steps: [
        { note: 'Start block [1,3].', state: '[1,3]' },
        { note: '[2,6] overlaps: extend to 6.', state: '[1,6]' },
        { note: '[8,10] starts after 6: new block.', state: '[1,6] [8,10]' },
        { note: '[15,18] new block.', state: '[1,6] [8,10] [15,18]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Merge each with all later ones', idea: 'After sorting, for each interval scan forward over everything that overlaps the growing block.', code: java`
for (int i = 0; i < n; ) { int s = v[i][0], e = v[i][1]; int j = i + 1; while (j < n && v[j][0] <= e) e = Math.max(e, v[j++][1]); add(s, e); i = j; }`, tc: 'O(n log n)', sc: 'O(n)', why: 'Already near-optimal once sorted; the unsorted version without sorting is O(n²).' },
      { level: 'optimal', name: 'Sort and sweep with the last block', idea: 'Compare each start with the end of the last merged interval.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[][] v = new int[n][2];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            v[i][0] = Integer.parseInt(st.nextToken());
            v[i][1] = Integer.parseInt(st.nextToken());
        }
        Arrays.sort(v, (x, y) -> Integer.compare(x[0], y[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] cur : v) {
            if (!out.isEmpty() && cur[0] <= out.get(out.size() - 1)[1])
                out.get(out.size() - 1)[1] = Math.max(out.get(out.size() - 1)[1], cur[1]);   // overlap: extend
            else out.add(new int[]{cur[0], cur[1]});
        }
        StringBuilder sb = new StringBuilder();
        for (int[] it : out) sb.append(it[0]).append(' ').append(it[1]).append('\n');
        System.out.print(sb);
    }
}`), tc: 'O(n log n)', sc: 'O(n) for the output', why: 'Sorting dominates; the sweep is linear.', gain: 'One clean pass.' },
    ],
    edgeCases: ['An interval inside another: keep the larger end with max.', 'Touching intervals ([1,4] and [4,5]) merge because of ≤.', 'Compare with Integer.compare, not subtraction, to avoid overflow.'],
    related: ['a2z-union-sorted', 'cses-1629', '/t/greedy'],
  },
];
