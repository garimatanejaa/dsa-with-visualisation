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

const READ_GRID = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[][] g = new int[n][m];
        for (int i = 0; i < n; i++) {
            st = new StringTokenizer(br.readLine());
            for (int j = 0; j < m; j++) g[i][j] = Integer.parseInt(st.nextToken());
        }`;

const PRINT_GRID = java`
        StringBuilder sb = new StringBuilder();
        for (int[] row : g) {
            for (int j = 0; j < row.length; j++) sb.append(j > 0 ? " " : "").append(row[j]);
            sb.append('\n');
        }
        System.out.print(sb);`;

export const A2Z_ARR_D: Lesson[] = [
  {
    id: 'a2z-next-permutation',
    gist: 'Rearrange the array into the next larger arrangement in dictionary order; if it is already the largest, wrap around to the smallest (sorted ascending). Do it in place. Here the program reads n and the values and prints the result.',
    example: '1 2 3 → 1 3 2; 3 2 1 → 1 2 3; 1 3 5 4 2 → 1 4 2 3 5.',
    intuition: 'To make the smallest possible increase, change the rightmost position you can. Scan from the right for the first i with a[i] < a[i + 1]; everything after i is in decreasing order and cannot grow by itself. Swap a[i] with the smallest value to its right that is still larger than it (the rightmost one larger, since the suffix is decreasing). The suffix stays decreasing, so reverse it to make it the smallest arrangement. If no such i exists, the whole array is decreasing: reverse all of it.',
    pattern: { name: 'Find the pivot from the right, swap, reverse the suffix', signals: ['Next or previous permutation', 'Smallest larger arrangement'] },
    dryRun: {
      input: '5\n1 3 5 4 2',
      steps: [
        { note: 'From the right, 3 < 5 is the first rise: pivot at index 1.', state: '1 [3] 5 4 2' },
        { note: 'Rightmost value larger than 3 in the suffix is 4: swap.', state: '1 4 5 3 2' },
        { note: 'Reverse the suffix after index 1.', state: '1 4 2 3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Generate all permutations', idea: 'List every permutation in order, find the current one, return the next.', code: java`
// generate n! permutations, sort them, locate a, return the following one`, tc: 'O(n!·n)', sc: 'O(n!·n)', why: 'Impossible beyond n ≈ 10.' },
      { level: 'better', name: 'Pivot, swap, then sort the suffix', idea: 'Same pivot and swap, but sort the suffix instead of reversing.', code: java`
// after the swap: Arrays.sort(a, i + 1, n);`, tc: 'O(n log n)', sc: 'O(1)', why: 'Sorting wastes the fact that the suffix is already decreasing.', gain: 'From n! to n log n.' },
      { level: 'optimal', name: 'Pivot, swap, reverse', idea: 'The suffix is decreasing, so reversing sorts it.', code: HEAD + '\n' + java`
    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int i = n - 2;
        while (i >= 0 && a[i] >= a[i + 1]) i--;          // first rise from the right
        if (i >= 0) {
            int j = n - 1;
            while (a[j] <= a[i]) j--;                    // rightmost value bigger than a[i]
            swap(a, i, j);
        }
        for (int l = i + 1, r = n - 1; l < r; l++, r--) swap(a, l, r);   // suffix ascending
        StringBuilder sb = new StringBuilder();
        for (int x : a) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Three linear scans at most.', gain: 'Linear and in place.' },
    ],
    edgeCases: ['Largest arrangement (descending): wrap to ascending.', 'Duplicates: use ≥ and ≤ so equal values are skipped.', 'n = 1 stays the same.'],
    related: ['a2z-reverse-array', 'cses-1622', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-leaders',
    gist: 'A leader is a value strictly greater than every value to its right; the last value is always a leader. Here the program reads n and the values and prints all leaders from left to right.',
    example: '10 22 12 3 0 6 → 22 12 6.',
    intuition: 'Checking every value against everything to its right is O(n²). Walk from the right instead, keeping the maximum seen so far: a value is a leader exactly when it beats that maximum. Collect leaders right-to-left, then reverse for the output order.',
    pattern: { name: 'Suffix maximum from the right', signals: ['Compare each value with everything after it', 'Next greater style checks'] },
    dryRun: {
      input: '6\n10 22 12 3 0 6',
      steps: [
        { note: '6 is a leader.', state: 'max 6, [6]' },
        { note: '0 and 3 are not.', state: 'max 6' },
        { note: '12 > 6, then 22 > 12.', state: '[6 12 22]' },
        { note: '10 < 22. Reverse.', state: '22 12 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare with every later value', idea: 'For each i, check all j > i.', code: java`
for (int i = 0; i < n; i++) { boolean lead = true; for (int j = i + 1; j < n; j++) if (a[j] >= a[i]) lead = false; if (lead) out.add(a[i]); }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Scan from the right with a running max', idea: 'A value is a leader if it is greater than the max to its right.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        List<Integer> lead = new ArrayList<>();
        long max = Long.MIN_VALUE;
        for (int i = n - 1; i >= 0; i--)
            if (a[i] > max) { lead.add(a[i]); max = a[i]; }
        StringBuilder sb = new StringBuilder();
        for (int i = lead.size() - 1; i >= 0; i--) sb.append(lead.get(i)).append(' ');
        System.out.println(sb.toString().trim());
    }
}`, tc: 'O(n)', sc: 'O(n) for the output', why: 'One pass from the right.', gain: 'Linear.' },
    ],
    edgeCases: ['Strictly greater: equal values to the right disqualify.', 'A decreasing array: every value is a leader.'],
    related: ['a2z-stock-buy-sell', 'a2z-largest-element', '/t/stacks-queues'],
  },
  {
    id: 'a2z-longest-consecutive',
    gist: 'Find the length of the longest run of consecutive integers (x, x + 1, x + 2, …) that all appear in the array, in any order. Here the program reads n and the values.',
    example: '100 4 200 1 3 2 → 4 (1, 2, 3, 4).',
    intuition: 'Sorting and counting runs is O(n log n). For O(n), put every value in a hash set. A value x starts a run only if x − 1 is not in the set; from each start, count x + 1, x + 2, … while they exist. Each value is counted inside exactly one run, so the total work is linear.',
    pattern: { name: 'Hash set and run starts', signals: ['Consecutive values in any order', 'O(n) required'] },
    dryRun: {
      input: '6\n100 4 200 1 3 2',
      steps: [
        { note: 'Set = {100, 4, 200, 1, 3, 2}.', state: '' },
        { note: '100 starts a run of 1; 200 too.', state: 'best 1' },
        { note: '1 starts (0 missing): 1, 2, 3, 4.', state: 'best 4' },
        { note: '4, 3, 2 are not starts.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search for each next value', idea: 'For each x, scan the array for x + 1, x + 2, …', code: java`
for (int x : a) { int len = 1; while (contains(a, x + len)) len++; best = Math.max(best, len); }`, tc: 'O(n³) worst', sc: 'O(1)', why: 'Linear search inside a loop inside a loop.' },
      { level: 'better', name: 'Sort and count runs', idea: 'Sort; extend the run on +1, skip duplicates, reset otherwise.', code: java`
Arrays.sort(a); int cur = 1, best = 1;
for (int i = 1; i < n; i++) { if (a[i] == a[i - 1]) continue; cur = a[i] == a[i - 1] + 1 ? cur + 1 : 1; best = Math.max(best, cur); }`, tc: 'O(n log n)', sc: 'O(1)', why: 'Fine in practice but not O(n).', gain: 'Simple.' },
      { level: 'optimal', name: 'Hash set, count only from starts', idea: 'Only x with x − 1 absent begins a count.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        Set<Integer> s = new HashSet<>();
        for (int x : a) s.add(x);
        int best = 0;
        for (int x : s) {
            if (s.contains(x - 1)) continue;   // not the start of a run
            int len = 1;
            while ((long) x + len <= Integer.MAX_VALUE && s.contains(x + len)) len++;   // no int wrap-around
            best = Math.max(best, len);
        }
        System.out.println(best);
    }
}`, tc: 'O(n) expected', sc: 'O(n)', why: 'Every value is visited inside one run only.', gain: 'Linear.' },
    ],
    edgeCases: ['Duplicates do not lengthen a run.', 'Loop over the set, not the array, so repeated starts are not recounted.', 'Near Integer.MAX_VALUE, x + len wraps to a negative number that may be in the set, so stop at the int limit.'],
    related: ['a2z-count-frequencies', 'a2z-two-sum', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-set-matrix-zeroes',
    gist: 'If a cell is 0, set its whole row and whole column to 0. Do it in place. Here the program reads n and m, then the matrix, and prints the result.',
    example: '1 1 1 / 1 0 1 / 1 1 1 → 1 0 1 / 0 0 0 / 1 0 1.',
    intuition: 'Zeroing as you scan would spread new zeros you then mistake for original ones, so first record which rows and columns need clearing. Two boolean arrays make that O(n + m) space. To get O(1), store the marks in the first row and first column themselves, and keep one extra flag for whether column 0 itself must be cleared (since cell (0, 0) is shared by row 0 and column 0). Then clear inner cells using the marks, and finally row 0 and column 0.',
    pattern: { name: 'Use the matrix’s own first row and column as markers', signals: ['In-place matrix update that depends on original values', 'O(1) extra space'] },
    dryRun: {
      input: '3 3\n1 1 1\n1 0 1\n1 1 1',
      steps: [
        { note: 'Cell (1,1) is 0: mark row 1 at (1,0) and column 1 at (0,1).', state: '1 0 1 / 0 0 1 / 1 1 1' },
        { note: 'Clear inner cells whose row or column is marked.', state: '1 0 1 / 0 0 0 / 1 0 1' },
        { note: 'Row 0 and column 0 had no original zero, leave them.', state: '1 0 1 / 0 0 0 / 1 0 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy the matrix', idea: 'Read zeros from a copy, write zeros into the original.', code: java`
int[][] c = copy(g); for (i) for (j) if (c[i][j] == 0) { zero row i and column j of g }`, tc: 'O(nm(n + m))', sc: 'O(nm)', why: 'Each zero clears a whole row and column.' },
      { level: 'better', name: 'Row and column flags', idea: 'Boolean arrays row[n] and col[m] mark what to clear.', code: java`
for (i) for (j) if (g[i][j] == 0) { row[i] = true; col[j] = true; }
for (i) for (j) if (row[i] || col[j]) g[i][j] = 0;`, tc: 'O(nm)', sc: 'O(n + m)', why: 'Extra arrays.', gain: 'Linear in the cells.' },
      { level: 'optimal', name: 'Markers inside the matrix', idea: 'Row 0 and column 0 hold the flags; col0 remembers column 0.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ_GRID + '\n' + java`
        boolean col0 = false;
        for (int i = 0; i < n; i++) {
            if (g[i][0] == 0) col0 = true;
            for (int j = 1; j < m; j++)
                if (g[i][j] == 0) { g[i][0] = 0; g[0][j] = 0; }
        }
        for (int i = n - 1; i >= 0; i--) {            // bottom-up so row 0 is cleared last
            for (int j = m - 1; j >= 1; j--)
                if (g[i][0] == 0 || g[0][j] == 0) g[i][j] = 0;
            if (col0) g[i][0] = 0;
        }` + '\n' + PRINT_GRID + '\n' + java`
    }
}`, tc: 'O(nm)', sc: 'O(1)', why: 'Two passes over the cells, no extra arrays.', gain: 'Constant space.' },
    ],
    edgeCases: ['A zero in row 0 or column 0 must still clear them, which is why col0 is kept apart.', 'Process bottom-up (or row 0 last) so the markers are read before being overwritten.'],
    related: ['a2z-rotate-image', 'a2z-spiral-matrix', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-rotate-image',
    gist: 'Rotate an n × n matrix 90 degrees clockwise, in place. Here the program reads n, then the matrix, and prints the result.',
    example: '1 2 3 / 4 5 6 / 7 8 9 → 7 4 1 / 8 5 2 / 9 6 3.',
    intuition: 'Clockwise rotation sends (i, j) to (j, n − 1 − i). That is two simple moves: transpose (swap (i, j) with (j, i)), which sends (i, j) to (j, i), then reverse each row, which sends (j, i) to (j, n − 1 − i). Both are in place.',
    pattern: { name: 'Transpose, then reverse rows', signals: ['Rotate a square matrix in place'] },
    dryRun: {
      input: '3\n1 2 3\n4 5 6\n7 8 9',
      steps: [
        { note: 'Transpose.', state: '1 4 7 / 2 5 8 / 3 6 9' },
        { note: 'Reverse each row.', state: '7 4 1 / 8 5 2 / 9 6 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'New matrix', idea: 'r[j][n − 1 − i] = g[i][j].', code: java`
int[][] r = new int[n][n]; for (i) for (j) r[j][n - 1 - i] = g[i][j];`, tc: 'O(n²)', sc: 'O(n²)', why: 'Not in place.' },
      { level: 'optimal', name: 'Transpose and reverse', idea: 'Swap across the diagonal, then flip each row.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[][] g = new int[n][n];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            for (int j = 0; j < n; j++) g[i][j] = Integer.parseInt(st.nextToken());
        }
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) { int t = g[i][j]; g[i][j] = g[j][i]; g[j][i] = t; }   // transpose
        for (int[] row : g)
            for (int l = 0, r = n - 1; l < r; l++, r--) { int t = row[l]; row[l] = row[r]; row[r] = t; }   // mirror
` + '\n' + PRINT_GRID + '\n' + java`
    }
}`, tc: 'O(n²)', sc: 'O(1)', why: 'Every cell moves twice at most.', gain: 'In place.' },
    ],
    edgeCases: ['Transpose only j > i, or you swap each pair back.', 'Counter-clockwise: transpose, then reverse each column (or reverse rows first, then transpose).'],
    related: ['a2z-set-matrix-zeroes', 'a2z-spiral-matrix', 'a2z-reverse-array'],
  },
  {
    id: 'a2z-spiral-matrix',
    gist: 'Read an n × m matrix in spiral order: along the top row, down the right column, back along the bottom row, up the left column, and repeat inward. Here the program reads n and m, then the matrix, and prints the values on one line.',
    example: '1 2 3 / 4 5 6 / 7 8 9 → 1 2 3 6 9 8 7 4 5.',
    intuition: 'Keep four bounds: top, bottom, left, right. Walk the top row and move top down; walk the right column and move right in; then the bottom row (only if top ≤ bottom still) and the left column (only if left ≤ right still). Those two checks stop a single remaining row or column from being printed twice.',
    pattern: { name: 'Shrinking boundaries', signals: ['Spiral or layer-by-layer traversal'] },
    dryRun: {
      input: '3 3\n1 2 3\n4 5 6\n7 8 9',
      steps: [
        { note: 'Top row, then top = 1.', state: '1 2 3' },
        { note: 'Right column, then right = 1.', state: '6 9' },
        { note: 'Bottom row backwards, then bottom = 1.', state: '8 7' },
        { note: 'Left column upwards, then the centre.', state: '4 5' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Direction vectors with a visited array', idea: 'Walk, turning right when the next cell is outside or visited.', code: java`
int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0}; boolean[][] seen = new boolean[n][m];
for (int k = 0, r = 0, c = 0, d = 0; k < n * m; k++) { out(g[r][c]); seen[r][c] = true; int nr = r + dr[d], nc = c + dc[d];
  if (nr < 0 || nr >= n || nc < 0 || nc >= m || seen[nr][nc]) { d = (d + 1) % 4; nr = r + dr[d]; nc = c + dc[d]; } r = nr; c = nc; }`, tc: 'O(nm)', sc: 'O(nm)', why: 'Needs a visited grid.' },
      { level: 'optimal', name: 'Four bounds', idea: 'Print one side, move its bound, repeat.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ_GRID + '\n' + java`
        StringBuilder sb = new StringBuilder();
        int top = 0, bottom = n - 1, left = 0, right = m - 1;
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) sb.append(g[top][j]).append(' ');
            top++;
            for (int i = top; i <= bottom; i++) sb.append(g[i][right]).append(' ');
            right--;
            if (top <= bottom) { for (int j = right; j >= left; j--) sb.append(g[bottom][j]).append(' '); bottom--; }
            if (left <= right) { for (int i = bottom; i >= top; i--) sb.append(g[i][left]).append(' '); left++; }
        }
        System.out.println(sb.toString().trim());
    }
}`, tc: 'O(nm)', sc: 'O(1) besides the output', why: 'Each cell is printed once.', gain: 'No visited grid.' },
    ],
    edgeCases: ['A single row or column: the two checks prevent duplicates.', 'Non-square matrices work the same way.'],
    related: ['a2z-rotate-image', 'a2z-set-matrix-zeroes', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-subarray-sum-k',
    gist: 'Count the contiguous subarrays whose sum is exactly k; values may be negative. Here the program reads n and k, then the values, and prints the count.',
    example: '1 2 3 with k = 3 → 2 ([1 2] and [3]).',
    intuition: 'With prefix sums P, the subarray (j, i] sums to k exactly when P[j] = P[i] − k. So while scanning, keep a map from each prefix sum to how many times it has appeared; at each i, add map[P[i] − k] to the answer, then record P[i]. Seed the map with P = 0 once for subarrays that start at index 0.',
    pattern: { name: 'Prefix sum counts in a hash map', signals: ['Count subarrays with sum k', 'Negatives allowed, so no sliding window'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '3 3\n1 2 3',
      steps: [
        { note: 'Seed {0:1}.', state: 'count 0' },
        { note: 'P = 1: need −2, none.', state: '{0:1, 1:1}' },
        { note: 'P = 3: need 0, found once.', state: 'count 1' },
        { note: 'P = 6: need 3, found once.', state: 'count 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subarrays', idea: 'Fix the start, extend and count matches.', code: java`
for (int i = 0; i < n; i++) { long s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s == k) cnt++; } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Prefix sum frequencies', idea: 'Add count of P − k, then record P.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        st = new StringTokenizer(br.readLine());
        Map<Long, Integer> freq = new HashMap<>();
        freq.put(0L, 1);
        long p = 0, count = 0;
        for (int i = 0; i < n; i++) {
            p += Long.parseLong(st.nextToken());
            count += freq.getOrDefault(p - k, 0);   // subarrays ending here
            freq.merge(p, 1, Integer::sum);
        }
        System.out.println(count);
    }
}`, tc: 'O(n) expected', sc: 'O(n)', why: 'One lookup and one update per index.', gain: 'Linear.' },
    ],
    edgeCases: ['Look up before inserting, or k = 0 would count empty subarrays.', 'The count can exceed int range (all zeros with k = 0 gives n(n + 1)/2): use long.'],
    related: ['a2z-longest-subarray-sum-k', 'a2z-subarray-xor-k', 'cses-1661'],
  },
];
