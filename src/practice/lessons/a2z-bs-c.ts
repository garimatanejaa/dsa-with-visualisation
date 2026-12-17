import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_GRID = (extra: string) => java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());${extra}
        int[][] g = new int[n][m];
        for (int i = 0; i < n; i++) {
            st = new StringTokenizer(br.readLine());
            for (int j = 0; j < m; j++) g[i][j] = Integer.parseInt(st.nextToken());
        }`;

export const A2Z_BS_C: Lesson[] = [
  {
    id: 'a2z-row-max-ones',
    gist: 'Each row of an n × m matrix holds 0s followed by 1s. Find the row with the most 1s (the first one on a tie), or −1 if there are no 1s. Here the program reads n and m, then the rows.',
    example: 'Rows 0 1 1 1 / 0 0 1 1 / 1 1 1 1 / 0 0 0 0 → 2.',
    intuition: 'In a sorted 0/1 row, the number of 1s is m minus the index of the first 1, which is a lower bound for 1. Do that per row: O(n log m). Even better, walk a staircase: start at the top-right; move left while you see 1s (this row beats the best so far), move down on a 0. The column only moves left, so the walk is O(n + m).',
    pattern: { name: 'Lower bound per row, or a staircase walk', signals: ['Rows sorted', 'Count or compare per row'] },
    dryRun: {
      input: '4 4\n0 1 1 1\n0 0 1 1\n1 1 1 1\n0 0 0 0',
      steps: [
        { note: 'Row 0: first 1 at column 1 → 3 ones.', state: 'best row 0 (3)' },
        { note: 'Row 1: 2 ones. Row 2: first 1 at column 0 → 4 ones.', state: 'best row 2 (4)' },
        { note: 'Row 3: none.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count every row', idea: 'Sum each row.', code: java`
for (int i = 0; i < n; i++) { int c = 0; for (int v : g[i]) c += v; if (c > best) { best = c; row = i; } }`, tc: 'O(n·m)', sc: 'O(1)', why: 'Ignores the sorted rows.' },
      { level: 'better', name: 'Lower bound in each row', idea: 'ones = m − first index of 1.', code: java`
for (int i = 0; i < n; i++) { int lo = 0, hi = m; while (lo < hi) { int mid = (lo + hi) >>> 1; if (g[i][mid] == 1) hi = mid; else lo = mid + 1; } if (m - lo > best) { best = m - lo; row = i; } }`, tc: 'O(n log m)', sc: 'O(1)', why: 'Logarithmic per row.', gain: 'Uses the order.' },
      { level: 'optimal', name: 'Staircase from the top-right', idea: 'Move left on a 1 (record the row), down on a 0.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_GRID(''), java`
        int row = -1, j = m - 1;
        for (int i = 0; i < n && j >= 0; i++) {
            while (j >= 0 && g[i][j] == 1) { j--; row = i; }   // this row has more 1s
        }
        System.out.println(row);
    }
}`), tc: 'O(n + m)', sc: 'O(1)', why: 'Each step moves left or down, never back.', gain: 'Linear in n + m.' },
    ],
    edgeCases: ['No 1s anywhere: −1.', 'Ties keep the first row because a later row must strictly extend the walk.'],
    related: ['a2z-lower-bound', 'a2z-search-2d-matrix', '/t/binary-search'],
  },
  {
    id: 'a2z-search-2d-matrix',
    gist: 'Each row of an n × m matrix is sorted, and each row starts after the previous row ends. Decide if x is present. Here the program reads n, m and x, then the rows, and prints 1 or 0.',
    example: 'Rows 1 3 5 7 / 10 11 16 20 / 23 30 34 60 with x = 3 → 1.',
    intuition: 'Read row by row, the matrix is one sorted list of n·m values. Binary search over positions 0..n·m − 1 and turn a position p into the cell (p / m, p % m).',
    pattern: { name: 'Binary search on a flattened index', signals: ['Matrix that reads as one sorted list'] },
    viz: 'binary',
    dryRun: {
      input: '3 4 3\n1 3 5 7\n10 11 16 20\n23 30 34 60',
      steps: [
        { note: 'lo 0, hi 11, mid 5 → (1, 1) = 11 > 3: hi 4.', state: '[0, 4]' },
        { note: 'mid 2 → (0, 2) = 5 > 3: hi 1.', state: '[0, 1]' },
        { note: 'mid 0 → 1 < 3: lo 1. mid 1 → 3: found.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan every cell', idea: 'Two loops.', code: java`
for (int[] r : g) for (int v : r) if (v == x) return true;`, tc: 'O(n·m)', sc: 'O(1)', why: 'Ignores the order.' },
      { level: 'better', name: 'Pick the row, then search it', idea: 'Find the row whose range holds x, then binary search inside it.', code: java`
for (int[] r : g) if (r[0] <= x && x <= r[m - 1]) return Arrays.binarySearch(r, x) >= 0;`, tc: 'O(n + log m)', sc: 'O(1)', why: 'The row scan is linear in n.', gain: 'Faster inside the row.' },
      { level: 'optimal', name: 'One binary search over n·m', idea: 'Map index p to (p / m, p % m).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_GRID('\n        int x = Integer.parseInt(st.nextToken());'), java`
        int lo = 0, hi = n * m - 1, found = 0;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            int v = g[mid / m][mid % m];      // row and column of a flat index
            if (v == x) { found = 1; break; }
            if (v < x) lo = mid + 1; else hi = mid - 1;
        }
        System.out.println(found);
    }
}`), tc: 'O(log(n·m))', sc: 'O(1)', why: 'One logarithmic search.', gain: 'Logarithmic overall.' },
    ],
    edgeCases: ['n·m fits in an int for the given limits.', 'If rows are sorted but not chained (LeetCode 240), use the staircase from the top-right instead.'],
    related: ['a2z-binary-search', 'a2z-row-max-ones', '/t/binary-search'],
  },
  {
    id: 'a2z-find-peak-2d',
    gist: 'In an n × m matrix where no two neighbouring cells are equal, find a cell larger than its four neighbours (outside counts as −1). Here the program reads n and m, then the rows, and prints “row column” of the peak found by binary search over columns (the method below; the tests expect that cell).',
    example: 'Rows 10 20 15 / 21 30 14 / 7 16 32 → 1 1 (30) by this method; 2 2 (32) is also a peak.',
    intuition: 'Take the middle column and its largest value, at row r. That cell already beats its upper and lower neighbours. If it also beats left and right, it is a peak. Otherwise move towards a bigger neighbour, say the right: the column maximum to the right is at least that neighbour, so climbing that way must end at a peak inside the right half. Each step halves the columns.',
    pattern: { name: 'Binary search on columns with the column maximum', signals: ['2D peak', 'O(n log m)'] },
    dryRun: {
      input: '3 3\n10 20 15\n21 30 14\n7 16 32',
      steps: [
        { note: 'Middle column 1: largest is 30 at row 1.', state: '' },
        { note: 'Left 21 and right 14 are both smaller.', state: '1 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every cell', idea: 'Compare with four neighbours.', code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) if (isPeak(g, i, j)) return new int[]{i, j};`, tc: 'O(n·m)', sc: 'O(1)', why: 'Checks everything.' },
      { level: 'better', name: 'Global maximum', idea: 'The largest value in the matrix is always a peak.', code: java`
int bi = 0, bj = 0; for (i) for (j) if (g[i][j] > g[bi][bj]) { bi = i; bj = j; }`, tc: 'O(n·m)', sc: 'O(1)', why: 'Still reads every cell.', gain: 'One simple pass.' },
      { level: 'optimal', name: 'Binary search over columns', idea: 'Column maximum, then move towards the larger side neighbour.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_GRID(''), java`
        int lo = 0, hi = m - 1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            int r = 0;
            for (int i = 1; i < n; i++) if (g[i][mid] > g[r][mid]) r = i;   // column maximum
            int left = mid > 0 ? g[r][mid - 1] : -1;
            int right = mid < m - 1 ? g[r][mid + 1] : -1;
            if (g[r][mid] > left && g[r][mid] > right) { System.out.println(r + " " + mid); return; }
            if (left > g[r][mid]) hi = mid - 1; else lo = mid + 1;
        }
    }
}`), tc: 'O(n log m)', sc: 'O(1)', why: 'log m columns, each scanned once.', gain: 'Logarithmic in the number of columns.' },
    ],
    edgeCases: ['One column: the column maximum is the peak.', 'Values are at least 1 so −1 works as “outside”.', 'Several peaks may exist; LeetCode accepts any.'],
    related: ['a2z-find-peak', 'a2z-search-2d-matrix', '/t/binary-search'],
  },
  {
    id: 'a2z-matrix-median',
    gist: 'Each row of an n × m matrix is sorted and n·m is odd. Find the median of all values. Here the program reads n and m, then the rows.',
    example: 'Rows 1 3 5 / 2 6 9 / 3 6 9 → 5.',
    intuition: 'Search on the answer instead of on positions. For a value v, count how many cells are ≤ v (an upper bound per row). The median is the smallest v for which that count is more than half of n·m. The count grows with v, so binary search on v between the smallest and the largest value.',
    pattern: { name: 'Binary search on the answer with a counting check', signals: ['Median or k-th smallest across sorted rows', 'Merging everything is too slow'] },
    viz: 'binary',
    dryRun: {
      input: '3 3\n1 3 5\n2 6 9\n3 6 9',
      steps: [
        { note: 'Need at least 5 values ≤ v. Range [1, 9].', state: '' },
        { note: 'v = 5: counts 3 + 1 + 1 = 5 ≥ 5 → hi 5.', state: '[1, 5]' },
        { note: 'v = 3: counts 2 + 1 + 1 = 4 < 5 → lo 4. v = 4: 4 < 5 → lo 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy and sort', idea: 'Flatten all values and sort.', code: java`
int[] all = new int[n * m]; /* copy */ Arrays.sort(all); return all[n * m / 2];`, tc: 'O(n·m log(n·m))', sc: 'O(n·m)', why: 'Uses memory for every value.' },
      { level: 'optimal', name: 'Binary search on the value', idea: 'Smallest v with count(≤ v) > n·m / 2.', code: prog(HEAD, java`
    static int countLE(int[] row, int v) {          // upper bound in one sorted row
        int lo = 0, hi = row.length;
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (row[mid] <= v) lo = mid + 1; else hi = mid; }
        return lo;
    }

    public static void main(String[] args) throws IOException {`, READ_GRID(''), java`
        int lo = Integer.MAX_VALUE, hi = Integer.MIN_VALUE;
        for (int[] r : g) { lo = Math.min(lo, r[0]); hi = Math.max(hi, r[m - 1]); }
        long need = (long) n * m / 2 + 1;
        while (lo < hi) {
            int mid = (int) (((long) lo + hi) >> 1);   // safe for negative values
            long c = 0;
            for (int[] r : g) c += countLE(r, mid);
            if (c >= need) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log m · log(range))', sc: 'O(1)', why: 'About 32 rounds, each a binary search per row.', gain: 'No extra memory.' },
    ],
    edgeCases: ['Use a floor midpoint that works with negative values.', 'The answer is always one of the matrix values because lo only stops on a value where the count changes.'],
    related: ['a2z-search-2d-matrix', 'a2z-upper-bound', 'a2z-median-two-sorted'],
  },
];
