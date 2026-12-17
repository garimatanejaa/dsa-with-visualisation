import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch C. */
export const CO_C: Lesson[] = [
  {
    id: 'lc-valid-sudoku',
    gist: 'Decide whether a partly filled 9 × 9 Sudoku board breaks any rule so far: no digit may repeat in a row, a column or a 3 × 3 box. Empty cells do not matter and the board need not be solvable. Here the input is 9 lines of 9 characters, digits 1 to 9 or a dot for empty; print true or false.',
    example: 'A board with two 8s in the top-left box → false, even if its rows and columns are fine.',
    intuition: 'Every filled cell belongs to exactly one row, one column and one box, the box being (r / 3) · 3 + c / 3. Keep a “seen” mark for each digit in each row, column and box. The first time a digit is already marked in any of the three, the board is invalid.',
    pattern: { name: 'Seen sets keyed by group', signals: ['No duplicates within several overlapping groups', 'Fixed small grid'] },
    dryRun: {
      input: 'cell (0, 0) = 8 and cell (2, 2) = 8',
      steps: [
        { note: '(0, 0): mark 8 in row 0, column 0, box 0.', state: '' },
        { note: '(2, 2): box (2/3)·3 + 2/3 = 0 already has 8.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check 27 groups separately', idea: 'For each row, column and box, count digits with a fresh array.', code: java`
for (int r = 0; r < 9; r++) { boolean[] s = new boolean[10]; for (int c = 0; c < 9; c++) /* check */; }
// then the same for columns and boxes`, tc: 'O(81 · 3)', sc: 'O(1)', why: 'Already constant time; three loops of similar code.' },
      { level: 'optimal', name: 'One pass with bit masks', idea: 'A 9-bit mask per row, column and box.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int[] row = new int[9], col = new int[9], box = new int[9];
        boolean ok = true;
        for (int r = 0; r < 9; r++) {
            String line = br.readLine().trim();
            for (int c = 0; c < 9; c++) {
                char ch = line.charAt(c);
                if (ch == '.') continue;
                int bit = 1 << (ch - '1');
                int b = (r / 3) * 3 + c / 3;
                if ((row[r] & bit) != 0 || (col[c] & bit) != 0 || (box[b] & bit) != 0) ok = false;
                row[r] |= bit; col[c] |= bit; box[b] |= bit;
            }
        }
        System.out.println(ok);
    }
}`), tc: 'O(81)', sc: 'O(1)', why: 'Each cell is checked once against three masks.', gain: 'One loop instead of three.' },
    ],
    edgeCases: ['Empty board: true.', 'A board can be valid now but have no solution; that is still true.', 'The box index formula is the part people get wrong.'],
    related: ['a2z-rotate-image', 'lc-group-anagrams', 'a2z-valid-anagram'],
  },
  {
    id: 'lc-permutations',
    gist: 'List every ordering of distinct numbers. Here the first line holds n (1 to 8) and the second the n distinct numbers (−10 to 10). Print each permutation on its own line, in the order made by trying positions from left to right and, for each position, the unused numbers in input order.',
    example: '1 2 3 → 123, 132, 213, 231, 312, 321 (each with spaces).',
    intuition: 'Build the ordering one position at a time. At each position, try every number not used yet, mark it used, fill the rest recursively, then unmark it so the next choice can use it. This is backtracking: choose, explore, undo.',
    pattern: { name: 'Backtracking with a used array', signals: ['All arrangements', 'n small (n! outputs)'] },
    viz: 'subsets',
    dryRun: {
      input: '1 2 3',
      steps: [
        { note: 'Pick 1, then 2, then 3 → 1 2 3. Undo 3, undo 2.', state: '' },
        { note: 'Pick 3 at position 2, then 2 → 1 3 2. Undo back to the start.', state: '' },
        { note: 'Pick 2 first, and so on.', state: '6 permutations' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All n-tuples, keep the distinct ones', idea: 'Generate nⁿ sequences and filter.', code: java`
// n nested choices of any index, then check no index repeats`, tc: 'O(nⁿ · n)', sc: 'O(n)', why: 'Most sequences repeat an index.' },
      { level: 'optimal', name: 'Backtracking', idea: 'Only extend with unused numbers.', code: prog(HEAD, READ, java`
    static int n;
    static int[] a, cur;
    static boolean[] used;
    static StringBuilder out = new StringBuilder();

    static void go(int pos) {
        if (pos == n) {
            for (int i = 0; i < n; i++) out.append(cur[i]).append(i + 1 < n ? ' ' : '\n');
            return;
        }
        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            used[i] = true; cur[pos] = a[i];      // choose
            go(pos + 1);                         // explore
            used[i] = false;                     // undo
        }
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        a = new int[n]; cur = new int[n]; used = new boolean[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        go(0);
        System.out.print(out);
    }
}`), tc: 'O(n! · n)', sc: 'O(n) plus the output', why: 'Every leaf is a permutation; nothing is wasted.', gain: 'From nⁿ candidates to exactly n!.' },
    ],
    edgeCases: ['n = 1: one line.', 'With duplicate values you would need to skip equal choices at the same position; here values are distinct.'],
    related: ['a2z-generate-parentheses', 'a2z-reverse-array', 'lc-group-anagrams'],
  },
  {
    id: 'lc-gas-station',
    gist: 'Stations on a circle have gas[i] fuel, and driving from station i to i + 1 costs cost[i]. Starting with an empty tank, find the station from which you can drive all the way round, or −1. The answer is unique if it exists. Here the first line holds n (up to 10⁵), the second the gas values and the third the costs (0 to 10⁴).',
    example: 'gas 1 2 3 4 5, cost 3 4 5 1 2 → 3. gas 2 3 4, cost 3 4 3 → −1.',
    intuition: 'If total gas is less than total cost, no start works. Otherwise drive from station 0 keeping a tank; when the tank goes negative at station i, no station between the current start and i can be the start either (each of them would arrive at i with even less), so restart at i + 1 with an empty tank.',
    pattern: { name: 'Greedy reset of the start', signals: ['Circular route', 'Running balance going negative'] },
    dryRun: {
      input: 'gas 1 2 3 4 5, cost 3 4 5 1 2',
      steps: [
        { note: 'Totals 15 and 15, so a start exists.', state: '' },
        { note: 'i 0: tank −2, restart at 1. i 1: −2, restart at 2. i 2: −2, restart at 3.', state: 'start 3' },
        { note: 'i 3: +3, i 4: +6. Done.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate from every start', idea: 'Drive round from each station.', code: java`
for (int s = 0; s < n; s++) { long tank = 0; int k; for (k = 0; k < n; k++) { int i = (s + k) % n; tank += gas[i] - cost[i]; if (tank < 0) break; } if (k == n) return s; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'One pass with resets', idea: 'A failure at i rules out every start up to i.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] gas = new int[n], cost = new int[n];
        for (int i = 0; i < n; i++) gas[i] = ni();
        for (int i = 0; i < n; i++) cost[i] = ni();
        long total = 0, tank = 0;
        int start = 0;
        for (int i = 0; i < n; i++) {
            int d = gas[i] - cost[i];
            total += d;
            tank += d;
            if (tank < 0) { start = i + 1; tank = 0; }   // none of start..i can work
        }
        System.out.println(total < 0 ? -1 : start);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each station is visited once.', gain: 'Linear.' },
    ],
    edgeCases: ['Total gas equal to total cost still works.', 'n = 1: 0 if gas ≥ cost.', 'Restarting at n only happens when the total is negative.'],
    related: ['a2z-maximum-subarray', 'a2z-n-meetings', 'a2z-min-platforms'],
  },
  {
    id: 'lc-first-unique-character-in-a-string',
    viz: 'hash-count',
    gist: 'Find the index of the first character that appears exactly once in a lowercase string, or −1. Here the input is one line with the string (up to 10⁵ letters).',
    example: 'leetcode → 0. loveleetcode → 2. aabb → −1.',
    intuition: 'You cannot tell a character is unique until you have seen the whole string. So count every letter in one pass, then walk the string again and return the first position whose letter has count 1.',
    pattern: { name: 'Two passes with a frequency array', signals: ['First element with a property that needs the whole input'] },
    dryRun: {
      input: 'loveleetcode',
      steps: [
        { note: 'Counts: l 2, o 2, v 1, e 4, t 1, c 1, d 1.', state: '' },
        { note: 'l no, o no, v yes at index 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count each character’s occurrences', idea: 'For each i, scan the whole string.', code: java`
for (int i = 0; i < n; i++) { int c = 0; for (int k = 0; k < n; k++) if (s.charAt(k) == s.charAt(i)) c++; if (c == 1) return i; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Count, then scan', idea: '26 counters.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < s.length(); i++) cnt[s.charAt(i) - 'a']++;
        int ans = -1;
        for (int i = 0; i < s.length(); i++)
            if (cnt[s.charAt(i) - 'a'] == 1) { ans = i; break; }
        System.out.println(ans);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two linear passes, 26 counters.', gain: 'Linear.' },
    ],
    edgeCases: ['All letters repeat: −1.', 'One letter: 0.'],
    related: ['a2z-valid-anagram', 'lc-group-anagrams', 'a2z-sum-of-beauty'],
  },
  {
    id: 'lc-zigzag-conversion',
    gist: 'Write a string in a zigzag over numRows rows (down the rows, then diagonally back up, and repeat), then read it row by row. Here the first line is the string (up to 1000 characters, no spaces) and the second numRows (1 to 1000).',
    example: 'PAYPALISHIRING, 3 → PAHNAPLSIIGYIR. Same string, 4 → PINALSIGYAHRPI.',
    intuition: 'You do not need a grid. Walk the string keeping the current row and a direction: go down until the last row, then up until row 0, and append each character to its row’s builder. Joining the rows gives the answer.',
    pattern: { name: 'Simulate with a direction flag', signals: ['Bouncing between two ends', 'Output grouped by row'] },
    dryRun: {
      input: 'PAYPALISHIRING, 3',
      steps: [
        { note: 'Rows get P A Y, then P (row 1 going up), then A L I …', state: '' },
        { note: 'Row 0: PAHN, row 1: APLSIIG, row 2: YIR.', state: 'PAHNAPLSIIGYIR' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Fill a 2D grid', idea: 'Place characters at (row, column) and read the grid.', code: java`
char[][] g = new char[rows][n]; /* walk down, then up-right */`, tc: 'O(rows · n)', sc: 'O(rows · n)', why: 'Mostly empty cells.' },
      { level: 'optimal', name: 'One builder per row', idea: 'Only the row order matters.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int rows = Integer.parseInt(br.readLine().trim());
        if (rows == 1 || rows >= s.length()) { System.out.println(s); return; }
        StringBuilder[] r = new StringBuilder[rows];
        for (int i = 0; i < rows; i++) r[i] = new StringBuilder();
        int row = 0, dir = 1;
        for (int i = 0; i < s.length(); i++) {
            r[row].append(s.charAt(i));
            if (row == 0) dir = 1;
            else if (row == rows - 1) dir = -1;          // bounce at the ends
            row += dir;
        }
        StringBuilder out = new StringBuilder();
        for (StringBuilder b : r) out.append(b);
        System.out.println(out);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each character is placed once.', gain: 'No empty grid cells.' },
    ],
    edgeCases: ['numRows = 1: the string itself (the direction would never change).', 'numRows ≥ length: the string itself.'],
    related: ['a2z-reverse-words', 'a2z-rotate-string', 'lc-string-compression'],
  },
  {
    id: 'lc-reorganize-string',
    gist: 'Rearrange a lowercase string so that no two equal letters are next to each other, or report that it is impossible. Here the input is one line with the string (up to 500 letters). Print an empty line if impossible; otherwise any valid arrangement is accepted, and this program prints the one made by filling even positions first with the most frequent letter, then the rest in alphabetical order.',
    example: 'aab → aba. aaab → impossible (empty line).',
    intuition: 'Only the most frequent letter can cause trouble. It fits if its count is at most (n + 1) / 2, because it can take every other position: 0, 2, 4 … Place it there first, then fill the remaining even positions and then the odd positions with the other letters; equal letters land two apart, so they never touch.',
    pattern: { name: 'Greedy placement at alternate positions', signals: ['No two equal neighbours', 'Count of the most frequent item decides'] },
    dryRun: {
      input: 'aab',
      steps: [
        { note: 'Counts a 2, b 1. Limit (3 + 1) / 2 = 2, so possible.', state: '' },
        { note: 'a at 0 and 2. b at the next free spot, 1.', state: 'aba' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try permutations', idea: 'Check each arrangement.', code: java`
// generate permutations until one has no equal neighbours`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Hopeless beyond tiny n.' },
      { level: 'better', name: 'Max-heap of counts', idea: 'Repeatedly take the most frequent letter that differs from the previous one.', code: java`
PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> y[1] - x[1]); /* pop top, append, hold it back one round */`, tc: 'O(n log 26)', sc: 'O(26)', why: 'Works and generalises to “at least k apart”.' },
      { level: 'optimal', name: 'Fill even then odd positions', idea: 'Most frequent letter first.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        int[] cnt = new int[26];
        for (int i = 0; i < n; i++) cnt[s.charAt(i) - 'a']++;
        int top = 0;
        for (int c = 1; c < 26; c++) if (cnt[c] > cnt[top]) top = c;
        if (cnt[top] > (n + 1) / 2) { System.out.println(); return; }
        char[] out = new char[n];
        int pos = 0;
        for (int k = 0; k < cnt[top]; k++) { out[pos] = (char) ('a' + top); pos += 2; }
        for (int c = 0; c < 26; c++) {
            if (c == top) continue;
            for (int k = 0; k < cnt[c]; k++) {
                if (pos >= n) pos = 1;                       // evens full: switch to odds
                out[pos] = (char) ('a' + c);
                pos += 2;
            }
        }
        System.out.println(new String(out));
    }
}`), tc: 'O(n)', sc: 'O(26)', why: 'Each letter is placed once.', gain: 'No heap.' },
    ],
    edgeCases: ['Count exactly (n + 1) / 2 still works.', 'One letter string: itself.', 'Every letter different: any order works.'],
    related: ['lc-first-unique-character-in-a-string', 'lc-group-anagrams', 'a2z-n-meetings'],
  },
  {
    id: 'lc-reverse-bits',
    gist: 'Reverse the 32 bits of an unsigned 32-bit number: bit 0 becomes bit 31 and so on. Here the input is the number in decimal (0 to 2³² − 1); print the reversed number in decimal.',
    example: '43261596 → 964176192. 1 → 2147483648.',
    intuition: 'Read bits from the right of the input and push them onto the right of the answer: each step shifts the answer left by one, copies the lowest input bit in, and shifts the input right. After 32 steps the first bit read has travelled to the top.',
    pattern: { name: 'Bit by bit with shifts', signals: ['Reverse or count bits', 'Fixed width'] },
    dryRun: {
      input: 'a 4-bit version: 0011',
      steps: [
        { note: 'Take 1: answer 1. Take 1: 11. Take 0: 110. Take 0: 1100.', state: '1100' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Binary string', idea: 'Pad to 32 characters, reverse, parse.', code: java`
String b = String.format("%32s", Long.toBinaryString(x)).replace(' ', '0'); new StringBuilder(b).reverse();`, tc: 'O(32)', sc: 'O(32)', why: 'Works but builds strings.' },
      { level: 'optimal', name: '32 shifts', idea: 'Move one bit per step.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        long x = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int v = (int) x;                                  // same 32 bits, possibly negative as int
        int r = 0;
        for (int i = 0; i < 32; i++) {
            r = (r << 1) | (v & 1);
            v >>>= 1;                                     // unsigned shift
        }
        System.out.println(Integer.toUnsignedLong(r));
    }
}`), tc: 'O(32)', sc: 'O(1)', why: 'Constant work.', gain: 'No strings. A trick with mask swaps does it in 5 steps if called very often.' },
    ],
    edgeCases: ['Java has no unsigned int, so use >>> and print with toUnsignedLong.', '0 stays 0.', 'All ones stays all ones.'],
    related: ['a2z-count-digits', 'a2z-reverse-integer', 'lc-happy-number'],
  },
  {
    id: 'lc-maximum-profit-in-job-scheduling',
    gist: 'Jobs have a start time, an end time and a profit. Choose jobs that do not overlap (one may start exactly when another ends) to make the most profit. Here the first line holds n (up to 5·10⁴), then n lines “start end profit” (1 ≤ start < end ≤ 10⁹, profit up to 10⁴).',
    example: '(1,3,50) (2,4,10) (3,5,40) (3,6,70) → 120 (jobs 1 and 4).',
    intuition: 'Sort jobs by end time. best[i] is the most profit using only the first i jobs. Job i is either skipped (best[i − 1]) or taken, in which case you add its profit to the best among jobs that end by its start; since ends are sorted, a binary search finds how many such jobs there are.',
    pattern: { name: 'Weighted interval scheduling', signals: ['Pick non-overlapping intervals', 'Each has a weight'] },
    viz: 'binary',
    dryRun: {
      input: '(1,3,50) (2,4,10) (3,5,40) (3,6,70)',
      steps: [
        { note: 'Sorted by end: 3, 4, 5, 6. best = 50 after job 1, 50 after job 2.', state: '' },
        { note: 'Job (3,5,40): jobs ending ≤ 3 → 1, so 50 + 40 = 90.', state: 'best 90' },
        { note: 'Job (3,6,70): 50 + 70 = 120 > 90.', state: '120' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Take or skip each job', idea: 'Recursion over sorted jobs, checking overlap.', code: java`
static long f(int i, int lastEnd) { if (i == n) return 0; long skip = f(i + 1, lastEnd);
  return s[i] >= lastEnd ? Math.max(skip, p[i] + f(i + 1, e[i])) : skip; }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'DP with a linear search', idea: 'Same recurrence, scan back for the last compatible job.', code: java`
for (int i = 1; i <= n; i++) { int k = i - 1; while (k > 0 && end[k - 1] > start[i - 1]) k--; best[i] = Math.max(best[i - 1], best[k] + p[i - 1]); }`, tc: 'O(n²)', sc: 'O(n)', why: 'The backward scan is the slow part.' },
      { level: 'optimal', name: 'DP with binary search', idea: 'Find the compatible prefix in log n.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] job = new int[n][];
        for (int i = 0; i < n; i++) job[i] = new int[]{ni(), ni(), ni()};
        Arrays.sort(job, (a, b) -> Integer.compare(a[1], b[1]));
        int[] ends = new int[n];
        for (int i = 0; i < n; i++) ends[i] = job[i][1];
        long[] best = new long[n + 1];
        for (int i = 1; i <= n; i++) {
            int start = job[i - 1][0];
            int lo = 0, hi = i - 1;                          // jobs among the first i-1 with end <= start
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (ends[mid] <= start) lo = mid + 1; else hi = mid;
            }
            best[i] = Math.max(best[i - 1], best[lo] + job[i - 1][2]);
        }
        System.out.println(best[n]);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting and one binary search per job.', gain: 'From n² to n log n.' },
    ],
    edgeCases: ['A job may start exactly when another ends, hence end ≤ start.', 'All jobs overlap: the single most profitable job.', 'Totals can pass 2³¹ only for larger inputs; long is safe.'],
    related: ['a2z-n-meetings', 'a2z-non-overlapping-intervals', 'a2z-lis'],
  },
];
