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

const MERGE_COUNT = (cond: string, note: string) => java`
    static long sortCount(int[] a, int[] tmp, int lo, int hi) {
        if (hi - lo < 1) return 0;
        int mid = (lo + hi) >>> 1;
        long cnt = sortCount(a, tmp, lo, mid) + sortCount(a, tmp, mid + 1, hi);
        int j = mid + 1;
        for (int i = lo; i <= mid; i++) {          // ${note}
            while (j <= hi && ${cond}) j++;
            cnt += j - (mid + 1);
        }
        int i = lo, k = lo; j = mid + 1;            // ordinary merge
        while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= mid) tmp[k++] = a[i++];
        while (j <= hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
        return cnt;
    }`;

export const A2Z_ARR_F: Lesson[] = [
  {
    id: 'a2z-merge-sorted-arrays',
    gist: 'Merge two sorted arrays into one sorted array without a third array. In the LeetCode version the first array has spare slots at its end. Here the program reads n and m, then the n values, then the m values, and prints the merged n + m values.',
    example: '1 2 3 and 2 5 6 → 1 2 2 3 5 6.',
    intuition: 'Merging from the front overwrites values you still need. Merge from the back instead: the largest remaining value of the two arrays goes into the last free slot. The free slots at the end of the first array are always at least as many as the values still to place from the second, so nothing is overwritten.',
    pattern: { name: 'Two pointers from the back', signals: ['In-place merge', 'Spare space at the end of one array'] },
    viz: 'merge',
    dryRun: {
      input: '3 3\n1 2 3\n2 5 6',
      steps: [
        { note: 'Compare 3 and 6: write 6 at slot 5.', state: '1 2 3 _ _ 6' },
        { note: '3 vs 5: write 5.', state: '1 2 3 _ 5 6' },
        { note: '3 vs 2: write 3.', state: '1 2 3 3 5 6' },
        { note: '2 vs 2: write the second array’s 2, then 2 and 1 stay put.', state: '1 2 2 3 5 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy into a third array', idea: 'Standard merge into a new array, then copy back.', code: java`
int[] c = new int[n + m]; int i = 0, j = 0, k = 0; while (i < n && j < m) c[k++] = a[i] <= b[j] ? a[i++] : b[j++]; /* rest */`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Uses extra space, which the problem forbids.' },
      { level: 'better', name: 'Swap and sort (Striver’s gap idea, simple form)', idea: 'Swap a’s largest values with b’s smallest while a[i] > b[j], then sort each array.', code: java`
int i = n - 1, j = 0; while (i >= 0 && j < m && a[i] > b[j]) { int t = a[i]; a[i--] = b[j]; b[j++] = t; } Arrays.sort(a); Arrays.sort(b);`, tc: 'O((n + m) log(n + m))', sc: 'O(1)', why: 'For the two-separate-arrays version with no spare space; the sort costs a log factor.', gain: 'No third array.' },
      { level: 'optimal', name: 'Fill from the back', idea: 'Place the larger of the two tails into the last free slot.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = new int[n + m], b = new int[m];        // a has m spare slots
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < m; i++) b[i] = Integer.parseInt(st.nextToken());
        int i = n - 1, j = m - 1, k = n + m - 1;
        while (j >= 0) {                                 // only b's values need placing
            if (i >= 0 && a[i] > b[j]) a[k--] = a[i--];
            else a[k--] = b[j--];
        }
        StringBuilder sb = new StringBuilder();
        for (int x = 0; x < n + m; x++) sb.append(x > 0 ? " " : "").append(a[x]);
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(1) extra', why: 'Each value moves once and nothing is overwritten.', gain: 'Linear with no extra array.' },
    ],
    edgeCases: ['m = 0: nothing changes.', 'n = 0: the result is just the second array.', 'Stop when the second array is used up; a’s leftovers are already in place.', 'Input lines for an empty array are blank.'],
    related: ['a2z-merge-sort', 'a2z-union-sorted', '/t/two-pointers'],
  },
  {
    id: 'a2z-repeat-and-missing',
    gist: 'An array holds the numbers 1..n, except that one number appears twice and another is missing. Find the repeated and the missing number. Here the program reads n and the values and prints “repeated missing”.',
    example: '3 1 2 5 3 → 3 4.',
    intuition: 'Let r be the repeated and m the missing value. Comparing with 1..n: sum(a) − n(n+1)/2 = r − m, and sum(a²) − Σi² = r² − m² = (r − m)(r + m). Divide to get r + m, then solve. Use longs: the square sums reach about 10^15 for n = 10^5. (An XOR method also works: XOR of everything gives r ^ m, then split by one set bit.)',
    pattern: { name: 'Two equations from sum and sum of squares', signals: ['Values 1..n with one repeated and one missing', 'O(1) space'] },
    dryRun: {
      input: '5\n3 1 2 5 3',
      steps: [
        { note: 'Sum 14 vs 15: r − m = −1.', state: '' },
        { note: 'Squares 48 vs 55: r² − m² = −7.', state: 'r + m = 7' },
        { note: 'r = (7 − 1) / 2 = 3, m = 4.', state: '3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count each 1..n', idea: 'For each value v, count how often it appears.', code: java`
for (int v = 1; v <= n; v++) { int c = 0; for (int x : a) if (x == v) c++; if (c == 2) rep = v; if (c == 0) miss = v; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Frequency array', idea: 'Count into an array of size n + 1.', code: java`
int[] f = new int[n + 1]; for (int x : a) f[x]++; for (int v = 1; v <= n; v++) { if (f[v] == 2) rep = v; if (f[v] == 0) miss = v; }`, tc: 'O(n)', sc: 'O(n)', why: 'Extra memory.', gain: 'Linear.' },
      { level: 'optimal', name: 'Sum and sum of squares', idea: 'Solve r − m and r + m from the two differences.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        long N = n, s = 0, s2 = 0;
        for (int x : a) { s += x; s2 += (long) x * x; }
        long diff = s - N * (N + 1) / 2;                 // r - m
        long diff2 = s2 - N * (N + 1) * (2 * N + 1) / 6; // r^2 - m^2
        long sum = diff2 / diff;                         // r + m
        long r = (diff + sum) / 2, m = r - diff;
        System.out.println(r + " " + m);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass and constant memory.', gain: 'No frequency array.' },
    ],
    edgeCases: ['r − m is never 0, so the division is safe.', 'Use longs for both sums.', 'n = 2: the array is two equal values.'],
    related: ['a2z-missing-number', 'a2z-single-number', 'cses-1083'],
  },
  {
    id: 'a2z-count-inversions',
    gist: 'Count the pairs i < j with a[i] > a[j]. Here the program reads n and the values and prints the count.',
    example: '2 4 1 3 5 → 3 (pairs 2>1, 4>1, 4>3).',
    intuition: 'Merge sort splits the array into a left and a right half and sorts each. Every inversion is either inside a half (counted by the recursion) or crosses from left to right. For a crossing pair, both halves are already sorted when you merge, so when a right value b goes out before some left values, every left value still waiting is larger than b: add their count at once.',
    pattern: { name: 'Count pairs during merge sort', signals: ['Pairs i < j with a condition between a[i] and a[j]', 'n up to 10^5 or more'] },
    dryRun: {
      input: '5\n2 4 1 3 5',
      steps: [
        { note: 'Left [2 4] sorted, no inversions. Right [1 3 5].', state: 'count 0' },
        { note: 'Merge: 1 goes first while 2 and 4 wait: +2.', state: 'count 2' },
        { note: '2 goes. 3 goes while 4 waits: +1.', state: 'count 3' },
        { note: '4, 5 go: nothing more.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every pair', idea: 'Two loops.', code: java`
long c = 0; for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (a[i] > a[j]) c++;`, tc: 'O(n²)', sc: 'O(1)', why: 'Too slow for n = 10^5.' },
      { level: 'optimal', name: 'Merge sort with a counting pass', idea: 'Before each merge, for every left value count the right values smaller than it with a moving pointer.', code: prog(HEAD, MERGE_COUNT('a[j] < a[i]', 'right values smaller than a[i]'), java`
    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(sortCount(a, new int[n], 0, n - 1));
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'The counting pass and the merge are both linear per level.', gain: 'From quadratic to n log n.' },
    ],
    edgeCases: ['Equal values are not inversions (strict >).', 'The count reaches about n² / 2: use a long.', 'A Fenwick tree over compressed values is another O(n log n) way.'],
    related: ['a2z-reverse-pairs', 'a2z-merge-sort', 'cses-3223'],
  },
  {
    id: 'a2z-reverse-pairs',
    gist: 'Count the pairs i < j with a[i] > 2·a[j]. Here the program reads n and the values and prints the count.',
    example: '1 3 2 3 1 → 2 (3 > 2·1 twice).',
    intuition: 'Same plan as counting inversions, with a different condition. While the two halves are sorted and before you merge them, walk a pointer j through the right half: for each left value a[i] (in increasing order), j only moves forward while a[i] > 2·a[j]. The count for a[i] is how far j has moved. Do the counting and the merge as separate passes, because the merge order (a[i] ≤ a[j]) is not the counting condition.',
    pattern: { name: 'Count pairs during merge sort', signals: ['Pair condition between a[i] and a[j] that is monotone in both'] },
    dryRun: {
      input: '5\n1 3 2 3 1',
      steps: [
        { note: 'Inner levels: in [1 3 2] no pair works; in [3 1], 3 > 2·1.', state: 'count 1' },
        { note: 'Top level: sorted halves [1 2 3] and [1 3].', state: '' },
        { note: 'Left 1 and 2: no right value x with them > 2x. Left 3: 3 > 2·1, pointer moves once.', state: 'count 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every pair', idea: 'Two loops with a long product.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if ((long) a[i] > 2L * a[j]) c++;`, tc: 'O(n²)', sc: 'O(1)', why: 'Too slow for n = 5·10^4.' },
      { level: 'optimal', name: 'Merge sort with a separate counting pass', idea: 'Count with a pointer on the sorted halves, then merge.', code: prog(HEAD, MERGE_COUNT('(long) a[i] > 2L * a[j]', 'right values with a[i] > 2·a[j]'), java`
    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(sortCount(a, new int[n], 0, n - 1));
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Each level does one linear counting sweep and one linear merge.', gain: 'From quadratic to n log n.' },
    ],
    edgeCases: ['2·a[j] overflows an int for values near 2^31: compute in long.', 'Negative values work because the halves are sorted and the condition stays monotone.', 'Use a long for the count.'],
    related: ['a2z-count-inversions', 'a2z-merge-sort', '/t/sorting'],
  },
  {
    id: 'a2z-maximum-product-subarray',
    gist: 'Find the largest product of a non-empty contiguous subarray. Here the program reads n and the values (each between −10 and 10) and prints the product, which fits in a long.',
    example: '2 3 −2 4 → 6; −2 0 −1 → 0; −2 3 −4 → 24.',
    intuition: 'A negative number turns the smallest product into the largest. So, for each end position, keep both the largest and the smallest product of a subarray ending there. The new values come from x, x·oldMax or x·oldMin, whichever is largest or smallest. A zero resets both to 0, which is handled by the same formula.',
    pattern: { name: 'Kadane with max and min', signals: ['Best product of a subarray', 'Negatives flip the order'] },
    viz: 'kadane',
    dryRun: {
      input: '3\n-2 3 -4',
      steps: [
        { note: 'x = −2: max −2, min −2.', state: 'best −2' },
        { note: 'x = 3: max 3, min −6.', state: 'best 3' },
        { note: 'x = −4: max = −4·−6 = 24, min = −12.', state: 'best 24' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray', idea: 'Fix the start and multiply forward.', code: java`
long best = Long.MIN_VALUE; for (int i = 0; i < n; i++) { long p = 1; for (int j = i; j < n; j++) { p *= a[j]; best = Math.max(best, p); } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Prefix and suffix products', idea: 'The best product starts at the array start or ends at its end of a zero-free stretch: scan from both sides, resetting at zero.', code: java`
long pre = 1, suf = 1, best = Long.MIN_VALUE; for (int i = 0; i < n; i++) { if (pre == 0) pre = 1; if (suf == 0) suf = 1; pre *= a[i]; suf *= a[n - 1 - i]; best = Math.max(best, Math.max(pre, suf)); }`, tc: 'O(n)', sc: 'O(1)', why: 'Also optimal; needs the observation about even and odd counts of negatives.', gain: 'Linear.' },
      { level: 'optimal', name: 'Track max and min ending here', idea: 'Both extremes, updated together.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        long mx = a[0], mn = a[0], best = a[0];
        for (int i = 1; i < n; i++) {
            long x = a[i];
            long hi = Math.max(x, Math.max(x * mx, x * mn));   // a negative x swaps the roles
            long lo = Math.min(x, Math.min(x * mx, x * mn));
            mx = hi; mn = lo;
            best = Math.max(best, mx);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, three variables.', gain: 'Linear and easy to reason about.' },
    ],
    edgeCases: ['A single negative value is its own answer.', 'Zeros split the array; the formula handles them.', 'Products grow fast: LeetCode promises the answer fits in 32 bits, and this version uses longs.', 'Compute both new values before overwriting either.'],
    related: ['a2z-maximum-subarray', 'a2z-print-max-subarray', '/t/dynamic-programming'],
  },
];
