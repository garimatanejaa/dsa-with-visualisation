import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZA. */
export const CO_ZA: Lesson[] = [
  {
    id: 'lc-concatenation-of-array',
    gist: 'Print the array followed by itself. Here the first line holds n (up to 1000) and the second the numbers.',
    example: '1 2 1 → 1 2 1 1 2 1.',
    intuition: 'Make an array twice as long and fill position i and position i + n with the same value. It’s a warm-up, but it is the same trick used for circular arrays: doubling the array lets you treat wrap-around as a plain walk.',
    pattern: { name: 'Doubling an array', signals: ['Circular walk turned into a straight one', 'Index i and i + n hold the same value'] },
    dryRun: { input: '1 2 1', steps: [{ note: 'ans[0..2] = 1 2 1 and ans[3..5] = 1 2 1.', state: '1 2 1 1 2 1' }] },
    approaches: [
      { level: 'optimal', name: 'Write each value twice', idea: 'One pass fills both halves.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] ans = new int[2 * n];
        for (int i = 0; i < n; i++) { ans[i] = ni(); ans[i + n] = ans[i]; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 2 * n; i++) sb.append(ans[i]).append(i + 1 < 2 * n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'The output alone is 2n numbers, so nothing can be faster.' },
    ],
    edgeCases: ['n = 1: the value twice.', 'Use a StringBuilder for output instead of many prints.'],
    related: ['a2z-next-greater-element-ii', 'a2z-left-rotate-one', 'lc-final-prices-with-a-special-discount-in-a-shop'],
  },
  {
    id: 'lc-decrypt-string-from-alphabet-to-integer-mapping',
    gist: 'A string of digits and # encodes letters: 1 to 9 stand for a to i, and 10# to 26# stand for j to z. Print the decoded word. Here the input is one line with the encoded string (up to 1000 characters).',
    example: '10#11#12 → jkab. 1326# → acz.',
    intuition: 'Reading left to right is ambiguous: is 1 the letter a or the start of 12#? Look two places ahead. If there is a # at i + 2, the two digits at i and i + 1 form one letter; otherwise the single digit does.',
    pattern: { name: 'Look-ahead parsing', signals: ['Tokens of two lengths', 'A marker after the longer token'] },
    dryRun: {
      input: '1326#',
      steps: [
        { note: 'i 0: s[2] is 2, no #. Take 1 → a.', state: 'a' },
        { note: 'i 1: s[3] is 6, no #. Take 3 → c.', state: 'ac' },
        { note: 'i 2: s[4] is #. Take 26 → z, jump to 5.', state: 'acz' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Read from the right', idea: 'From the end, a # means the two digits before it form a letter. It works too, but needs a reverse at the end.', code: java`
for (int i = n - 1; i >= 0; ) { if (s[i] == '#') { sb.append((char) ('a' + (s[i-2]-'0')*10 + s[i-1]-'0' - 1)); i -= 3; } else { sb.append((char) ('a' + s[i]-'1')); i--; } }
sb.reverse();`, tc: 'O(n)', sc: 'O(n)', why: 'Correct, with one extra reverse.' },
      { level: 'optimal', name: 'Look two ahead', idea: 'Left to right, checking for # at i + 2.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        int n = s.length;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; ) {
            if (i + 2 < n && s[i + 2] == '#') {
                int v = (s[i] - '0') * 10 + (s[i + 1] - '0');
                sb.append((char) ('a' + v - 1));
                i += 3;
            } else {
                sb.append((char) ('a' + s[i] - '1'));
                i++;
            }
        }
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass, no reverse.' },
    ],
    edgeCases: ['A # right at the end.', '10# and 1 0 can’t be confused, because 0 alone never appears.', 'All single digits.'],
    related: ['lc-decode-ways', 'a2z-atoi', 'a2z-roman-to-integer'],
  },
  {
    id: 'lc-check-whether-two-strings-are-almost-equivalent',
    viz: 'hash-count',
    gist: 'Two words of the same length are almost equivalent if every letter’s count differs between them by at most 3. Print true or false. Here the input is two lines, one word on each (up to 100 lowercase letters).',
    example: 'aaaa, bccb → false (a differs by 4). abcdeef, abaaacc → true.',
    intuition: 'Count letters in the first word up and letters in the second word down in one array of 26. Then each entry is the difference for that letter, and every one must be within −3 and 3.',
    pattern: { name: 'Frequency difference array', signals: ['Compare letter counts of two strings', 'Small fixed alphabet'] },
    dryRun: {
      input: 'aaaa, bccb',
      steps: [
        { note: 'a +4, b −2, c −2.', state: '[4, −2, −2, …]' },
        { note: '|4| > 3.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count each letter separately', idea: 'For each of 26 letters, count it in both words.', code: java`
for (char c = 'a'; c <= 'z'; c++) { int x = 0, y = 0; for (char ch : w1) if (ch == c) x++; for (char ch : w2) if (ch == c) y++; if (Math.abs(x - y) > 3) return false; }`, tc: 'O(26·n)', sc: 'O(1)', why: 'Reads each word 26 times.' },
      { level: 'optimal', name: 'One difference array', idea: 'Add for one word, subtract for the other.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int[] d = new int[26];
        for (int i = 0; i < a.length(); i++) d[a.charAt(i) - 'a']++;
        for (int i = 0; i < b.length(); i++) d[b.charAt(i) - 'a']--;
        boolean ok = true;
        for (int x : d) if (Math.abs(x) > 3) ok = false;
        System.out.println(ok);
    }
}`), tc: 'O(n + 26)', sc: 'O(26)', why: 'One pass over each word.' },
    ],
    edgeCases: ['A letter in one word only still counts.', 'Exactly 3 is allowed.', 'Identical words: true.'],
    related: ['a2z-valid-anagram', 'lc-find-all-anagrams-in-a-string', 'a2z-frequency-sort'],
  },
  {
    id: 'lc-all-paths-from-source-to-target',
    gist: 'A directed graph with no cycles has nodes 0 to n − 1. Print every path from node 0 to node n − 1, one per line, in the order a depth-first search finds them when it follows each node’s edges in the given order. Here the first line holds n (up to 15), then line i holds a count followed by node i’s neighbours.',
    example: 'n 4, edges 0→1 0→2 1→3 2→3 → 0 1 3, then 0 2 3.',
    intuition: 'Since there are no cycles, you can explore freely without a visited set: a path can never loop back. Keep the current path on a list, step into each neighbour, and when you reach the last node, print the list. Undo the step on the way back. That last part is the backtracking.',
    pattern: { name: 'DFS with backtracking', signals: ['List all paths, not count them', 'Graph has no cycles'] },
    viz: 'graph',
    dryRun: {
      input: '0→1 0→2 1→3 2→3',
      steps: [
        { note: 'Path [0] → [0, 1] → [0, 1, 3]: print.', state: '0 1 3' },
        { note: 'Back to [0], then [0, 2] → [0, 2, 3]: print.', state: '0 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS of whole paths', idea: 'Keep a queue of partial paths and copy each when extending.', code: java`
// queue of List<Integer>; each step copies the list for every neighbour`, tc: 'O(2ⁿ · n²)', sc: 'O(2ⁿ · n)', why: 'Works, but stores every partial path at once and prints in a different order.' },
      { level: 'optimal', name: 'DFS with one shared path', idea: 'Add on the way down, remove on the way back.', code: prog(HEAD, READ, java`
    static int n;
    static int[][] g;
    static int[] path = new int[16];
    static StringBuilder sb = new StringBuilder();

    static void dfs(int u, int len) {
        path[len++] = u;
        if (u == n - 1) {
            for (int i = 0; i < len; i++) sb.append(path[i]).append(i + 1 < len ? ' ' : '\n');
            return;
        }
        for (int v : g[u]) dfs(v, len);
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        g = new int[n][];
        for (int i = 0; i < n; i++) { int k = ni(); g[i] = new int[k]; for (int j = 0; j < k; j++) g[i][j] = ni(); }
        dfs(0, 0);
        System.out.print(sb);
    }
}`), tc: 'O(2ⁿ · n)', sc: 'O(n) apart from output', why: 'There can be up to 2ⁿ⁻² paths, each up to n long, so the output itself sets the bound.', gain: 'Only one path in memory at a time.' },
    ],
    edgeCases: ['n = 2 with one edge: one path.', 'Passing the length down undoes the step for free.', 'A node with no edges just ends that branch.'],
    related: ['a2z-subsets', 'a2z-combination-sum', 'a2z-rat-in-maze'],
  },
  {
    id: 'lc-robot-return-to-origin',
    gist: 'A robot starts at the origin and makes moves U, D, L and R. Print true if it ends back at the origin. Here the input is one line with the moves (up to 2·10⁴).',
    example: 'UD → true. LL → false.',
    intuition: 'Only the final position matters, not the route. Track x and y: R and L move x, U and D move y. Back home means both are 0, which is the same as saying the U count equals the D count and the L count equals the R count.',
    pattern: { name: 'Simulate with counters', signals: ['Net effect of many moves', 'Order doesn’t matter'] },
    dryRun: { input: 'UDLLR', steps: [{ note: 'y: +1 −1 = 0. x: −1 −1 +1 = −1.', state: 'false' }] },
    approaches: [
      { level: 'optimal', name: 'Two counters', idea: 'One pass, adjusting x or y.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int x = 0, y = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == 'U') y++;
            else if (c == 'D') y--;
            else if (c == 'L') x--;
            else x++;
        }
        System.out.println(x == 0 && y == 0);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Every move is read once.' },
    ],
    edgeCases: ['Odd number of moves can never return.', 'One move: false.'],
    related: ['lc-find-winner-on-a-tic-tac-toe-game', 'a2z-spiral-matrix', 'lc-minimum-time-visiting-all-points'],
  },
  {
    id: 'lc-add-digits',
    gist: 'Keep adding the digits of a number until one digit is left, and print it. Here the input is one number from 0 to 2³¹ − 1.',
    example: '38 → 3 + 8 = 11 → 1 + 1 = 2. 0 → 0.',
    intuition: 'Adding the digits never changes the remainder when you divide by 9, because 10 leaves remainder 1. So the final single digit is the number’s remainder mod 9, except that a remainder of 0 shows up as 9 for any number above 0. This is called the digital root.',
    pattern: { name: 'Digital root by mod 9', signals: ['Repeated digit sums', 'An O(1) answer from number theory'] },
    dryRun: { input: '38', steps: [{ note: '38 mod 9 = 2.', state: '2' }, { note: 'Check: 38 → 11 → 2.', state: '2' }] },
    approaches: [
      { level: 'brute', name: 'Simulate', idea: 'Sum digits until below 10.', code: java`
while (num >= 10) { int s = 0; while (num > 0) { s += num % 10; num /= 10; } num = s; }`, tc: 'O(log n)', sc: 'O(1)', why: 'Already fast, but the follow-up asks for no loops.' },
      { level: 'optimal', name: '1 + (n − 1) mod 9', idea: 'One formula covers the 0 and the multiples of 9.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long num = ni();
        System.out.println(num == 0 ? 0 : 1 + (num - 1) % 9);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'A single remainder.', gain: 'No loop at all.' },
    ],
    edgeCases: ['0 stays 0.', 'Multiples of 9 give 9, not 0.', 'Single digits come back unchanged.'],
    related: ['a2z-count-digits', 'a2z-armstrong-number', 'a2z-reverse-integer'],
  },
  {
    id: 'lc-rectangle-overlap',
    gist: 'Two axis-aligned rectangles are each given by bottom-left and top-right corners. Print true if they overlap with positive area; touching edges don’t count. Here each of two lines holds x1 y1 x2 y2 (each from −10⁹ to 10⁹).',
    example: '0 0 2 2 and 1 1 3 3 → true. 0 0 1 1 and 1 0 2 1 → false.',
    intuition: 'Split it into two one-dimensional questions. On the x axis, two segments share some length when the larger left end is strictly smaller than the smaller right end. The rectangles overlap when that is true on x and on y together.',
    pattern: { name: 'Interval overlap per axis', signals: ['Axis-aligned shapes', 'Overlap must be strict'] },
    dryRun: {
      input: '0 0 2 2 and 1 1 3 3',
      steps: [
        { note: 'x: max(0, 1) = 1 < min(2, 3) = 2.', state: 'x overlaps' },
        { note: 'y: same numbers.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Rule out the four ways to miss', idea: 'They don’t overlap if one is fully left, right, above or below the other.', code: java`
boolean miss = a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
System.out.println(!miss);`, tc: 'O(1)', sc: 'O(1)', why: 'Correct; the same test said the other way.' },
      { level: 'optimal', name: 'Overlap on both axes', idea: 'max of lefts < min of rights, for x and for y.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long[] a = new long[4], b = new long[4];
        for (int i = 0; i < 4; i++) a[i] = ni();
        for (int i = 0; i < 4; i++) b[i] = ni();
        boolean x = Math.max(a[0], b[0]) < Math.min(a[2], b[2]);
        boolean y = Math.max(a[1], b[1]) < Math.min(a[3], b[3]);
        System.out.println(x && y);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'Four comparisons.', gain: 'Same idea also gives the overlap area.' },
    ],
    edgeCases: ['Shared edge or corner: false.', 'One inside the other: true.', 'Use < not ≤ for the strict rule.'],
    related: ['lc-rectangle-area', 'a2z-merge-intervals', 'lc-find-the-largest-area-of-square-inside-two-rectangles'],
  },
  {
    id: 'lc-two-furthest-houses-with-different-colors',
    gist: 'Houses in a row each have a colour. Print the largest distance between two houses of different colours. Here the first line holds n (2 to 10⁵) and the second the colours; at least two colours differ.',
    example: '1 1 1 6 1 1 1 → 3. 1 8 3 8 3 → 4. 0 1 → 1.',
    intuition: 'The farthest pair must use one of the two end houses. If the last house differs from the first, the answer is n − 1. Otherwise, the best pair is the first house with the last house that differs from it, or the last house with the first house that differs from it. Take the larger of the two.',
    pattern: { name: 'Anchor at an end', signals: ['Maximise a distance', 'The best pair touches the border'] },
    dryRun: {
      input: '1 1 1 6 1 1 1',
      steps: [
        { note: 'From the left end (1), the last house that isn’t 1 is index 3: distance 3.', state: '3' },
        { note: 'From the right end (1), the first house that isn’t 1 is index 3: distance 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair', idea: 'Check all pairs with different colours.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (c[i] != c[j]) best = Math.max(best, j - i);`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ pairs at the limit.' },
      { level: 'optimal', name: 'Fix one end', idea: 'Scan from each end for the farthest different colour.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] c = new int[n];
        for (int i = 0; i < n; i++) c[i] = ni();
        int best = 0;
        for (int j = n - 1; j >= 0; j--) if (c[j] != c[0]) { best = j; break; }
        for (int i = 0; i < n; i++) if (c[i] != c[n - 1]) { best = Math.max(best, n - 1 - i); break; }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two scans that stop early.', gain: 'Linear.' },
    ],
    edgeCases: ['Ends differ: n − 1.', 'Only the middle differs.', 'Two houses.'],
    related: ['a2z-largest-element', 'lc-maximum-distance-between-unequal-words-in-array-i', 'a2z-trapping-rain-water'],
  },
];
