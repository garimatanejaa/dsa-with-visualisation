import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch J. */
export const CO_J: Lesson[] = [
  {
    id: 'lc-max-area-of-island',
    gist: 'In a grid of 0 (water) and 1 (land), an island is a group of 1s joined up, down, left or right. Print the area of the largest island, or 0. Here the first line holds m and n (up to 50), then m rows of numbers.',
    example: 'A grid with islands of size 4, 3 and 6 → 6.',
    intuition: 'Every land cell belongs to exactly one island. Scan the grid; when you meet unvisited land, flood it (BFS or DFS), count its cells and mark them as visited so each cell is counted once.',
    pattern: { name: 'Flood fill to measure components', signals: ['Connected cells in a grid', 'Size of each group'] },
    viz: 'traversal',
    dryRun: {
      input: '1 1 0 / 1 0 0 / 0 0 1',
      steps: [
        { note: 'Flood from (0,0): cells (0,0) (0,1) (1,0).', state: 'area 3' },
        { note: 'Flood from (2,2): area 1.', state: 'max 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Flood from every land cell', idea: 'Recount an island from each of its cells.', code: java`
for each land cell: best = Math.max(best, bfsSizeWithFreshVisited(i, j));`, tc: 'O((mn)²)', sc: 'O(mn)', why: 'Each island is counted once per cell.' },
      { level: 'optimal', name: 'Flood once, sinking visited land', idea: 'Set visited cells to 0.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        int[][] g = new int[m][n];
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) g[i][j] = ni();
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        int best = 0;
        ArrayDeque<int[]> q = new ArrayDeque<>();
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (g[i][j] == 0) continue;
                g[i][j] = 0; q.add(new int[]{i, j});
                int area = 0;
                while (!q.isEmpty()) {
                    int[] c = q.poll(); area++;
                    for (int d = 0; d < 4; d++) {
                        int r = c[0] + dr[d], cc = c[1] + dc[d];
                        if (r >= 0 && r < m && cc >= 0 && cc < n && g[r][cc] == 1) { g[r][cc] = 0; q.add(new int[]{r, cc}); }
                    }
                }
                best = Math.max(best, area);
            }
        System.out.println(best);
    }
}`), tc: 'O(mn)', sc: 'O(mn)', why: 'Each cell is visited once.', gain: 'No repeated floods.' },
    ],
    edgeCases: ['No land: 0.', 'Diagonal neighbours do not join islands.', 'Mark cells when they are queued, not when they are popped, to avoid duplicates.'],
    related: ['a2z-number-of-islands', 'a2z-flood-fill', 'lc-shortest-bridge'],
  },
  {
    id: 'lc-merge-strings-alternately',
    gist: 'Merge two strings by taking letters alternately, starting with the first; when one runs out, append the rest of the other. Here the input is two lines, each up to 100 lowercase letters.',
    example: 'abc, pqr → apbqcr. ab, pqrs → apbqrs.',
    intuition: 'Walk both strings with one index; at each step add the letter from each string that still has one. A StringBuilder keeps it linear.',
    pattern: { name: 'Two pointers over two sequences', signals: ['Interleave two inputs', 'Leftovers appended'] },
    viz: 'merge',
    dryRun: {
      input: 'ab, pqrs',
      steps: [
        { note: 'i 0: a, p. i 1: b, q.', state: 'apbq' },
        { note: 'First string done: add rs.', state: 'apbqrs' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'String concatenation', idea: 'res += letters in a loop.', code: java`
String res = ""; for (...) res += a.charAt(i);`, tc: 'O(n²)', sc: 'O(n)', why: 'Each += copies the string.' },
      { level: 'optimal', name: 'StringBuilder with one index', idea: 'Append while either string has letters.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        StringBuilder sb = new StringBuilder(a.length() + b.length());
        for (int i = 0; i < a.length() || i < b.length(); i++) {
            if (i < a.length()) sb.append(a.charAt(i));
            if (i < b.length()) sb.append(b.charAt(i));
        }
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each letter is appended once.', gain: 'No repeated copying.' },
    ],
    edgeCases: ['Equal lengths.', 'One string much longer.', 'Single letters.'],
    related: ['lc-zigzag-conversion', 'a2z-reverse-words', 'lc-string-compression'],
  },
  {
    id: 'lc-snakes-and-ladders',
    gist: 'An n × n board is numbered 1 to n² from the bottom-left, going left to right on the bottom row, then right to left on the next, and so on. A cell holds −1 or the destination of a snake or ladder. From square 1, each move rolls 1 to 6; if you land on a snake or ladder you must take it (only one per move). Print the fewest moves to reach n², or −1. Here the first line holds n (2 to 20), then n rows from top to bottom.',
    example: 'The classic 6 × 6 example → 4.',
    intuition: 'Each move is one step in a graph whose nodes are squares, so BFS gives the fewest moves. The only tricky part is turning a square number into a row and column, since rows alternate direction and the board is stored top to bottom.',
    pattern: { name: 'BFS on an implicit graph', signals: ['Fewest moves', 'Each move has a few outcomes'] },
    viz: 'traversal',
    dryRun: {
      input: 'square 1',
      steps: [
        { note: 'From 1, squares 2..7, following any ladder.', state: 'level 1' },
        { note: 'Continue level by level until n² is reached.', state: '' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS over all roll sequences', idea: 'Try every sequence and keep the shortest.', code: java`
// exponential number of roll sequences`, tc: 'Exponential', sc: 'O(n²)', why: 'Explores paths many times.' },
      { level: 'optimal', name: 'BFS over squares', idea: 'Each square is reached first by the fewest moves.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] board = new int[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) board[i][j] = ni();
        int target = n * n;
        int[] jump = new int[target + 1];
        for (int s = 1; s <= target; s++) {
            int r = (s - 1) / n, c = (s - 1) % n;          // r counts rows from the bottom
            if (r % 2 == 1) c = n - 1 - c;                  // odd rows run right to left
            jump[s] = board[n - 1 - r][c];
        }
        int[] dist = new int[target + 1];
        Arrays.fill(dist, -1);
        dist[1] = 0;
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(1);
        while (!q.isEmpty()) {
            int s = q.poll();
            if (s == target) break;
            for (int k = 1; k <= 6 && s + k <= target; k++) {
                int t = s + k;
                if (jump[t] != -1) t = jump[t];
                if (dist[t] == -1) { dist[t] = dist[s] + 1; q.add(t); }
            }
        }
        System.out.println(dist[target]);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Each square is processed once with six rolls.', gain: 'Linear in the board size.' },
    ],
    edgeCases: ['A snake or ladder at the end of a ladder is not taken again in the same move.', 'A board where 2..7 all snake back: −1.', 'Square 1 and n² never hold a snake or ladder.'],
    related: ['a2z-rotting-oranges', 'lc-bus-routes', 'a2z-word-ladder'],
  },
  {
    id: 'lc-count-array-pairs-divisible-by-k',
    gist: 'Count pairs i < j where nums[i] × nums[j] is divisible by k. Here the first line holds n and k (n up to 10⁵, values and k up to 10⁵) and the second the numbers.',
    example: '1 2 3 4 5, k 2 → 7. 1 2 3 4, k 5 → 0.',
    intuition: 'Only the part of each number that it shares with k matters: replace x by g = gcd(x, k). Then a × b is divisible by k exactly when g₁ × g₂ is. k has at most 128 divisors, so count how many numbers have each gcd and try every pair of divisors.',
    pattern: { name: 'Reduce by gcd, then pair counts', signals: ['Divisibility of a product', 'Few distinct divisors'] },
    dryRun: {
      input: '1 2 3 4 5, k 2',
      steps: [
        { note: 'gcds: 1 2 1 2 1 → count(1) = 3, count(2) = 2.', state: '' },
        { note: '(1,2): 3 × 2 = 6 pairs. (2,2): 2 × 1 / 2 = 1.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every pair', idea: 'Two loops with a long product.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if ((long) a[i] * a[j] % k == 0) cnt++;`, tc: 'O(n²)', sc: 'O(1)', why: '5·10⁹ checks.' },
      { level: 'optimal', name: 'Counts by gcd with k', idea: 'Pairs of divisors, not pairs of numbers.', code: prog(HEAD, READ, java`
    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        HashMap<Integer, Long> cnt = new HashMap<>();
        for (int i = 0; i < n; i++) cnt.merge(gcd(ni(), k), 1L, Long::sum);
        int[] g = new int[cnt.size()];
        int t = 0;
        for (int x : cnt.keySet()) g[t++] = x;
        long pairs = 0;
        for (int a = 0; a < t; a++)
            for (int b = a; b < t; b++) {
                if ((long) g[a] * g[b] % k != 0) continue;
                long ca = cnt.get(g[a]), cb = cnt.get(g[b]);
                pairs += a == b ? ca * (ca - 1) / 2 : ca * cb;
            }
        System.out.println(pairs);
    }
}`), tc: 'O(n log k + d²)', sc: 'O(d)', why: 'd, the number of divisors of k, is at most 128.', gain: 'Independent of n after the counting pass.' },
    ],
    edgeCases: ['k = 1: every pair counts.', 'The same gcd paired with itself uses c × (c − 1) / 2.', 'The answer can reach 5·10⁹, so use long.'],
    related: ['a2z-count-primes', 'a2z-two-sum', 'lc-count-the-number-of-fair-pairs'],
  },
  {
    id: 'lc-fizz-buzz',
    gist: 'For i from 1 to n, print FizzBuzz if i is divisible by 3 and 5, Fizz if by 3, Buzz if by 5, else i. Here the input is n (up to 10⁴).',
    example: '5 → 1, 2, Fizz, 4, Buzz.',
    intuition: 'Check the combined case first, since 15 also passes the 3 and 5 checks. Building the word from parts (“Fizz” if 3 divides, plus “Buzz” if 5 divides) avoids the extra branch and scales to more rules.',
    pattern: { name: 'Condition order matters', signals: ['Overlapping rules', 'Simple loop'] },
    dryRun: {
      input: '15',
      steps: [{ note: '15 is divisible by 3 and by 5: Fizz + Buzz.', state: 'FizzBuzz' }],
    },
    approaches: [
      { level: 'optimal', name: 'Build the word from parts', idea: 'Append Fizz and Buzz as they apply.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            int before = out.length();
            if (i % 3 == 0) out.append("Fizz");
            if (i % 5 == 0) out.append("Buzz");
            if (out.length() == before) out.append(i);
            out.append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'One check per rule.', gain: 'Adding a rule (7 → Bazz) is one line.' },
    ],
    edgeCases: ['n = 1.', 'Multiples of 15.', 'Print everything with one StringBuilder.'],
    related: ['a2z-count-digits', 'lc-integer-to-roman', 'a2z-check-prime'],
  },
  {
    id: 'lc-employee-free-time',
    gist: 'Each employee has a sorted list of non-overlapping working intervals. Find the intervals of positive length when everyone is free, between the first and last busy times. Here the first line holds e (up to 50); each of the next e lines starts with a count c followed by 2c numbers (start end pairs, up to 10⁸). Print each free interval as “start end” on its own line, or nothing.',
    example: '[[1,2],[5,6]], [[1,3]], [[4,10]] → 3 4.',
    intuition: 'Free time for everyone is time when nobody is busy. Put every interval together, sort by start and merge; the gaps between merged blocks are the answer. A min-heap over each employee’s next interval does the same merge without sorting everything at once.',
    pattern: { name: 'Merge intervals, report gaps', signals: ['Union of many schedules', 'Common free time'] },
    viz: 'intervals',
    dryRun: {
      input: '[1,2] [5,6] | [1,3] | [4,10]',
      steps: [
        { note: 'Sorted: [1,2] [1,3] [4,10] [5,6].', state: '' },
        { note: 'Merged: [1,3], then [4,10]. Gap 3 to 4.', state: '3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Mark every time unit', idea: 'A boolean per unit of time.', code: java`
// busy[t] for t up to 10^8: too much memory`, tc: 'O(range)', sc: 'O(range)', why: 'Times go up to 10⁸.' },
      { level: 'optimal', name: 'Sort all intervals and sweep', idea: 'Track the furthest end; a start beyond it opens a gap.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int e = ni();
        List<int[]> all = new ArrayList<>();
        for (int i = 0; i < e; i++) {
            int c = ni();
            for (int k = 0; k < c; k++) all.add(new int[]{ni(), ni()});
        }
        all.sort((x, y) -> Integer.compare(x[0], y[0]));
        StringBuilder out = new StringBuilder();
        int end = all.get(0)[1];
        for (int[] iv : all) {
            if (iv[0] > end) out.append(end).append(' ').append(iv[0]).append('\n');   // nobody busy here
            end = Math.max(end, iv[1]);
        }
        System.out.print(out);
    }
}`), tc: 'O(N log N)', sc: 'O(N)', why: 'Sorting all N intervals dominates.', gain: 'A heap version is O(N log e).' },
    ],
    edgeCases: ['Touching intervals like [1,3] and [3,5] leave no free time (zero length).', 'One employee: the gaps in their own schedule.', 'No gaps: print nothing.'],
    related: ['a2z-merge-intervals', 'lc-meeting-rooms-ii', 'a2z-insert-interval'],
  },
  {
    id: 'lc-regular-expression-matching',
    gist: 'Match the whole string s against a pattern p where “.” matches any one letter and “x*” matches zero or more copies of the letter (or dot) before the star. Here the input is two lines, s and p (each up to 20 characters; p never starts with a star). Print true or false.',
    example: 'aa, a → false. aa, a* → true. ab, .* → true.',
    intuition: 'Compare from the front. If the next pattern piece has no star, its first letter must match and both move on. If it is “x*”, either skip it entirely (zero copies) or, if x matches s’s current letter, eat one letter and stay on the same piece. dp[i][j] = does s[i..] match p[j..]; fill it from the ends.',
    pattern: { name: 'DP over two string suffixes', signals: ['Pattern with repetition', 'Choices: use zero or one more copy'] },
    viz: 'lcs',
    dryRun: {
      input: 'aab, c*a*b',
      steps: [
        { note: 'c* matches zero letters: skip it.', state: '' },
        { note: 'a* eats a, then a, then skips.', state: '' },
        { note: 'b matches b, both end.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Plain recursion', idea: 'Try both star choices every time.', code: java`
boolean m(int i, int j) { if (j == p.length()) return i == s.length(); boolean first = i < s.length() && (p.charAt(j) == '.' || p.charAt(j) == s.charAt(i));
  if (j + 1 < p.length() && p.charAt(j + 1) == '*') return m(i, j + 2) || (first && m(i + 1, j)); return first && m(i + 1, j + 1); }`, tc: 'Exponential', sc: 'O(n + m)', why: 'The same (i, j) is solved many times.' },
      { level: 'optimal', name: 'Bottom-up DP', idea: 'Each (i, j) solved once.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), p = br.readLine().trim();
        int n = s.length(), m = p.length();
        boolean[][] dp = new boolean[n + 1][m + 1];
        dp[n][m] = true;
        for (int i = n; i >= 0; i--)
            for (int j = m - 1; j >= 0; j--) {
                boolean first = i < n && (p.charAt(j) == '.' || p.charAt(j) == s.charAt(i));
                if (j + 1 < m && p.charAt(j + 1) == '*') dp[i][j] = dp[i][j + 2] || (first && dp[i + 1][j]);
                else dp[i][j] = first && dp[i + 1][j + 1];
            }
        System.out.println(dp[0][0]);
    }
}`), tc: 'O(n · m)', sc: 'O(n · m)', why: 'A table of states.', gain: 'From exponential to quadratic.' },
    ],
    edgeCases: ['“a*” can match an empty string.', '“.*” matches anything.', 'The whole string must match, not just a prefix.'],
    related: ['a2z-wildcard-matching', 'a2z-edit-distance', 'a2z-lcs'],
  },
  {
    id: 'lc-shortest-bridge',
    gist: 'An n × n grid of 0 and 1 holds exactly two islands. Find the fewest 0s to flip to 1 to connect them. Here the first line holds n (2 to 100), then n rows.',
    example: '0 1 / 1 0 → 1. 1 1 1 1 1 / 1 0 0 0 1 / 1 0 1 0 1 / 1 0 0 0 1 / 1 1 1 1 1 → 1.',
    intuition: 'Find one island and mark all its cells. Then grow outwards from all of them at once with a multi-source BFS through water. The first time the search touches the other island, the number of layers crossed is the number of flips.',
    pattern: { name: 'Mark one component, then multi-source BFS', signals: ['Shortest distance between two groups', 'Grid with two islands'] },
    viz: 'traversal',
    dryRun: {
      input: '0 1 / 1 0',
      steps: [
        { note: 'Island A = (0,1). Layer 0.', state: '' },
        { note: 'Water (0,0) and (1,1) at distance 1, next to island B.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Distance from every cell pair', idea: 'Min Manhattan distance − 1 over all pairs across islands.', code: java`
for (int[] a : islandA) for (int[] b : islandB) best = Math.min(best, Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) - 1);`, tc: 'O(n⁴)', sc: 'O(n²)', why: 'Correct here, since water is everywhere else, but quadratic in cells.' },
      { level: 'optimal', name: 'Flood one island, BFS outward', idea: 'All cells of the first island start the search.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] g = new int[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) g[i][j] = ni();
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        ArrayDeque<int[]> frontier = new ArrayDeque<>(), fill = new ArrayDeque<>();
        outer:
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (g[i][j] == 1) { g[i][j] = 2; fill.add(new int[]{i, j}); break outer; }
        while (!fill.isEmpty()) {                               // mark the first island as 2
            int[] c = fill.poll(); frontier.add(c);
            for (int d = 0; d < 4; d++) {
                int r = c[0] + dr[d], cc = c[1] + dc[d];
                if (r >= 0 && r < n && cc >= 0 && cc < n && g[r][cc] == 1) { g[r][cc] = 2; fill.add(new int[]{r, cc}); }
            }
        }
        for (int steps = 0; ; steps++) {
            for (int size = frontier.size(); size > 0; size--) {
                int[] c = frontier.poll();
                for (int d = 0; d < 4; d++) {
                    int r = c[0] + dr[d], cc = c[1] + dc[d];
                    if (r < 0 || r >= n || cc < 0 || cc >= n || g[r][cc] == 2) continue;
                    if (g[r][cc] == 1) { System.out.println(steps); return; }
                    g[r][cc] = 2; frontier.add(new int[]{r, cc});
                }
            }
        }
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Each cell joins the search once.', gain: 'Linear in the grid.' },
    ],
    edgeCases: ['Islands touching diagonally: 1 flip.', 'Marking visited water as 2 keeps it from being queued twice.', 'The answer is at least 1, since the islands are separate.'],
    related: ['lc-max-area-of-island', 'a2z-zero-one-matrix', 'a2z-rotting-oranges'],
  },
];
