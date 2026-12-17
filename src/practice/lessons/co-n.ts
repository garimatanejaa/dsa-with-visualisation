import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch N. */
export const CO_N: Lesson[] = [
  {
    id: 'lc-dungeon-game',
    gist: 'A knight starts in the top-left cell of a grid and moves only right or down to the bottom-right cell. Each cell adds its value to his health (negative cells hurt). His health must stay at least 1 at every moment, including on the first and last cells. Print the smallest starting health that works. Here the first line holds m and n (up to 200), then the grid (values from −1000 to 1000).',
    example: '[[-2,-3,3],[-5,-10,1],[10,30,-5]] → 7.',
    intuition: 'Going forward fails because you would need to track two things at once: current health and the lowest point so far. Going backward needs only one: need[i][j] is the health required on entering (i, j) to survive the rest. From the cell you go to the cheaper next cell, so need[i][j] = max(1, min(need below, need right) − grid[i][j]).',
    pattern: { name: 'Grid DP filled from the goal backwards', signals: ['A running minimum must stay above a floor', 'Forward DP needs two values per cell'] },
    viz: 'lcs',
    dryRun: {
      input: 'the 3 × 3 example',
      steps: [
        { note: 'Goal cell −5: need 6.', state: '' },
        { note: 'Bottom row: 30 → max(1, 6 − 30) = 1, and 10 → 1.', state: '' },
        { note: 'Middle row: 1 → 5, −10 → 11, −5 → 6. Top row: 3 → 2, −3 → 5, −2 → min(6, 5) + 2 = 7.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every path', idea: 'For each path, the start health is 1 − its lowest prefix sum.', code: java`
// C(m + n - 2, m - 1) paths`, tc: 'Exponential', sc: 'O(m + n)', why: 'Too many paths.' },
      { level: 'better', name: 'Binary search on the start health', idea: 'For a fixed start, forward DP keeps the best health reachable while staying ≥ 1.', code: java`
// check(h): best[i][j] = max over parents, -inf if it drops below 1`, tc: 'O(mn log V)', sc: 'O(mn)', why: 'Works, with an extra log factor.' },
      { level: 'optimal', name: 'Backward DP with one row', idea: 'need from the bottom-right.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        int[][] g = new int[m][n];
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) g[i][j] = ni();
        int[] need = new int[n + 1];
        Arrays.fill(need, Integer.MAX_VALUE);
        need[n - 1] = 1;                                   // virtual cell after the goal
        for (int i = m - 1; i >= 0; i--) {
            for (int j = n - 1; j >= 0; j--) {
                int next = Math.min(need[j], need[j + 1]);   // need[j] is the row below
                need[j] = Math.max(1, next - g[i][j]);
            }
            if (i == m - 1) need[n] = Integer.MAX_VALUE;
        }
        System.out.println(need[0]);
    }
}`), tc: 'O(mn)', sc: 'O(n)', why: 'Each cell once.', gain: 'One row of memory.' },
    ],
    edgeCases: ['A single positive cell still needs 1.', 'A single cell −5 needs 6.', 'Large gains later cannot pay for an earlier dip below 1.'],
    related: ['a2z-minimum-path-sum', 'a2z-unique-paths', 'lc-maximum-amount-of-money-robot-can-earn'],
  },
  {
    id: 'lc-valid-palindrome-ii',
    gist: 'Given a lowercase string (up to 10⁵ letters), print true if it can become a palindrome after deleting at most one character, otherwise false.',
    example: 'aba → true. abca → true. abc → false.',
    intuition: 'Walk two pointers inward. While the ends match, keep going. At the first mismatch you must delete one of the two letters, so check whether the rest is a palindrome after skipping the left one or the right one.',
    pattern: { name: 'Two pointers with one allowed skip', signals: ['Palindrome with k = 1 edits', 'First mismatch forces the choice'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'abca',
      steps: [
        { note: 'a = a, then b ≠ c.', state: '' },
        { note: 'Skip c: "b" is a palindrome.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Delete each character', idea: 'Check n strings.', code: java`
for (int i = 0; i < n; i++) if (isPal(s.substring(0, i) + s.substring(i + 1))) return true;`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Two pointers, two tries at the mismatch', idea: 'At most two linear checks.', code: prog(HEAD, java`
    static boolean pal(String s, int i, int j) {
        while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
        return true;
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int i = 0, j = s.length() - 1;
        while (i < j && s.charAt(i) == s.charAt(j)) { i++; j--; }
        System.out.println(i >= j || pal(s, i + 1, j) || pal(s, i, j - 1));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each letter is compared a constant number of times.', gain: 'No new strings.' },
    ],
    edgeCases: ['Already a palindrome: true with zero deletions.', 'Both skips must be tried: in "cupucu" only skipping the right end works.', 'Length 1 or 2: always true.'],
    related: ['a2z-valid-palindrome', 'a2z-longest-palindromic-substring', 'a2z-palindrome-number'],
  },
  {
    id: 'lc-valid-word-abbreviation',
    gist: 'An abbreviation replaces some non-empty, non-adjacent substrings of a word with their lengths. Numbers may not have leading zeros. Given a word and an abbreviation, print true if the abbreviation matches the word. Here the two lines hold the word and the abbreviation (lowercase letters and digits).',
    example: 'internationalization, i12iz4n → true. apple, a2e → false. a, 01 → false.',
    intuition: 'Walk both strings. A letter in the abbreviation must equal the current word letter. A number means skip that many word letters; read the whole number first and reject it if it starts with 0. At the end both pointers must be exactly at their ends.',
    pattern: { name: 'Two pointers while parsing numbers', signals: ['Run-length style encoding', 'Leading zeros forbidden'] },
    dryRun: {
      input: 'apple, a2e',
      steps: [
        { note: 'a matches; 2 skips "pp".', state: 'word at l' },
        { note: 'e ≠ l.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Expand the abbreviation as a pattern', idea: 'Turn each number into that many wildcards, then compare.', code: java`
// build "a??e" and compare with ? matching anything`, tc: 'O(n + total numbers)', sc: 'O(n)', why: 'A big number builds a big pattern.' },
      { level: 'optimal', name: 'Two pointers', idea: 'Skip by the number without building anything.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String w = br.readLine().trim(), a = br.readLine().trim();
        int i = 0, j = 0;
        boolean ok = true;
        while (ok && j < a.length()) {
            char c = a.charAt(j);
            if (Character.isDigit(c)) {
                if (c == '0') { ok = false; break; }        // leading zero or a zero length
                long num = 0;
                while (j < a.length() && Character.isDigit(a.charAt(j))) {
                    num = num * 10 + (a.charAt(j++) - '0');
                    if (num > w.length()) break;
                }
                i += (int) Math.min(num, w.length() + 1L);
                while (j < a.length() && Character.isDigit(a.charAt(j))) j++;
                if (i > w.length()) ok = false;
            } else {
                if (i >= w.length() || w.charAt(i) != c) ok = false;
                i++; j++;
            }
        }
        System.out.println(ok && i == w.length());
    }
}`), tc: 'O(|abbr|)', sc: 'O(1)', why: 'One pass over the abbreviation.', gain: 'No overflow on huge numbers.' },
    ],
    edgeCases: ['"0" or "01" is invalid.', 'A number larger than the word.', 'The abbreviation ends early or late.'],
    related: ['lc-string-compression-iii', 'lc-decode-string', 'a2z-valid-palindrome'],
  },
  {
    id: 'lc-string-compression-iii',
    gist: 'Compress a word: repeatedly take the longest prefix made of one letter repeated at most 9 times, and write its length followed by the letter. Print the result. Here the input is one lowercase word (up to 2·10⁵ letters).',
    example: 'abcde → 1a1b1c1d1e. aaaaaaaaaaaaaabb → 9a5a2b.',
    intuition: 'This is run-length encoding with runs capped at 9. Count the current run and flush it whenever the letter changes or the count reaches 9.',
    pattern: { name: 'Run-length encoding with a cap', signals: ['Single-digit counts', 'Greedy longest prefix'] },
    dryRun: {
      input: '14 a, 2 b',
      steps: [
        { note: 'First 9 a → 9a.', state: '9a' },
        { note: 'Remaining 5 a → 5a, then 2b.', state: '9a5a2b' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Literal prefix removal', idea: 'Cut the prefix and rebuild the word each time.', code: java`
// word = word.substring(len) each step`, tc: 'O(n²)', sc: 'O(n)', why: 'Copies the rest each step.' },
      { level: 'optimal', name: 'One pass with a counter', idea: 'Flush at a change or at 9.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String w = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < w.length()) {
            char c = w.charAt(i);
            int k = 0;
            while (i < w.length() && w.charAt(i) == c && k < 9) { i++; k++; }
            out.append(k).append(c);
        }
        System.out.println(out);
    }
}`), tc: 'O(n)', sc: 'O(n) for the output', why: 'Each letter once.', gain: 'No copying.' },
    ],
    edgeCases: ['Exactly 9 in a row: one group.', '10 in a row: 9 then 1.', 'All different: every count is 1.'],
    related: ['lc-valid-word-abbreviation', 'a2z-count-frequencies', 'lc-decode-string'],
  },
  {
    id: 'lc-count-good-meals',
    viz: 'hash-complement',
    gist: 'A good meal is two different dishes whose deliciousness adds up to a power of two. Count the good meals (pairs of indices) modulo 10⁹ + 7. Here the first line holds n (up to 10⁵) and the second the values (from 0 to 2²⁰).',
    example: '1 3 5 7 9 → 4. 1 1 1 3 3 3 7 → 15.',
    intuition: 'This is two-sum, repeated for each power of two. Any pair sum is at most 2²¹, so there are only 22 possible targets. For each value, look up how many earlier values equal target − value for every target.',
    pattern: { name: 'Two-sum against a small set of targets', signals: ['Sum must be in a small fixed set', 'Count pairs once'] },
    dryRun: {
      input: '1 3 5 7 9',
      steps: [
        { note: '3 pairs with 1 (4); 5 with 3 (8); 7 with 1 (8); 9 with 7 (16).', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All pairs', idea: 'Test every pair sum.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (Integer.bitCount(a[i] + a[j]) == 1) c++;`, tc: 'O(n²)', sc: 'O(1)', why: '5·10⁹ pairs.' },
      { level: 'optimal', name: 'Hash map of earlier values, 22 targets', idea: 'Add count[2^p − v] for each p, then record v.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        HashMap<Integer, Integer> seen = new HashMap<>();
        long ans = 0;
        for (int i = 0; i < n; i++) {
            int v = ni();
            for (int p = 0; p <= 21; p++) ans += seen.getOrDefault((1 << p) - v, 0);
            seen.merge(v, 1, Integer::sum);
        }
        System.out.println(ans % 1_000_000_007L);
    }
}`), tc: 'O(22 · n)', sc: 'O(n)', why: 'A constant number of lookups per value.', gain: 'Linear in practice.' },
    ],
    edgeCases: ['0 + 1 = 1 counts (2⁰).', '0 + 0 = 0 is not a power of two.', 'Two equal values 2^(k−1) form a pair.'],
    related: ['a2z-two-sum', 'lc-count-the-number-of-fair-pairs', 'a2z-power-of-two'],
  },
  {
    id: 'lc-substring-with-concatenation-of-all-words',
    gist: 'Given a string s and a list of words that all have the same length, find every start index where s contains all the words joined in some order, each used exactly as many times as it appears in the list. Print the indices in increasing order (an empty line if none). Here the first line holds s (up to 10⁴ letters), the second holds k (up to 5000) and the words (each up to 30 letters).',
    example: 's barfoothefoobarman, words foo bar → 0 9.',
    intuition: 'Since all words have length L, a valid window is made of k blocks of L letters. Split s by its offset modulo L: for each of the L offsets, the blocks line up, and you can slide a window of k blocks across them, keeping a count of words inside. This is the “minimum window” sliding window, applied L times.',
    pattern: { name: 'Sliding window over fixed-size blocks', signals: ['All words share one length', 'Permutation of a multiset inside a window'] },
    viz: 'window',
    dryRun: {
      input: 'barfoothefoobarman, foo bar',
      steps: [
        { note: 'Offset 0: blocks bar foo the foo bar man.', state: '' },
        { note: 'Window bar foo at 0 matches; foo bar at 9 matches.', state: '0 9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every start index', idea: 'Cut k words and compare counts.', code: java`
for (int i = 0; i + k * L <= n; i++) { /* count k blocks from i */ }`, tc: 'O(n · k · L)', sc: 'O(k)', why: 'Repeats most of the work for nearby starts.' },
      { level: 'optimal', name: 'L sliding windows', idea: 'Add a block on the right, drop blocks on the left when a word is over-used.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        String s = br.readLine().trim();
        StringTokenizer st = new StringTokenizer(br.readLine());
        int k = Integer.parseInt(st.nextToken());
        HashMap<String, Integer> need = new HashMap<>();
        int L = 0;
        for (int i = 0; i < k; i++) { String w = st.nextToken(); L = w.length(); need.merge(w, 1, Integer::sum); }
        int n = s.length();
        TreeSet<Integer> res = new TreeSet<>();
        for (int off = 0; off < L; off++) {
            HashMap<String, Integer> have = new HashMap<>();
            int left = off, used = 0;
            for (int r = off; r + L <= n; r += L) {
                String w = s.substring(r, r + L);
                if (!need.containsKey(w)) { have.clear(); used = 0; left = r + L; continue; }
                have.merge(w, 1, Integer::sum);
                used++;
                while (have.get(w) > need.get(w)) {          // too many copies of w: shrink
                    have.merge(s.substring(left, left + L), -1, Integer::sum);
                    left += L; used--;
                }
                if (used == k) {
                    res.add(left);
                    have.merge(s.substring(left, left + L), -1, Integer::sum);
                    left += L; used--;
                }
            }
        }
        StringBuilder out = new StringBuilder();
        for (int x : res) out.append(out.length() > 0 ? " " : "").append(x);
        System.out.println(out);
    }
}`), tc: 'O(L · (n / L) · L) = O(n · L)', sc: 'O(k · L)', why: 'Each block enters and leaves each window once.', gain: 'Independent of k.' },
    ],
    edgeCases: ['Repeated words in the list must be matched with the same count.', 'The total length can exceed s: no answers.', 'Overlapping answers are all reported.'],
    related: ['a2z-minimum-window-substring', 'a2z-longest-substring-no-repeat', 'lc-find-all-anagrams-in-a-string'],
  },
  {
    id: 'lc-shortest-cycle-in-a-graph',
    gist: 'An undirected graph has n vertices and m edges, with no repeated edges or self-loops. Print the length of the shortest cycle, or −1 if there is none. Here the first line holds n and m (both up to 1000), then m lines “u v” (0-indexed).',
    example: 'n 7, edges 0-1 1-2 2-0 3-4 4-5 5-6 6-3 → 3.',
    intuition: 'Run BFS from every vertex. When BFS from s finds an edge u–v where v was already reached and v is not u’s parent, it has closed a cycle through s of length dist[u] + dist[v] + 1 (or shorter). The minimum over all starts and all such edges is the girth, because the true shortest cycle is found exactly when BFS starts on it.',
    pattern: { name: 'BFS from every vertex for the girth', signals: ['Shortest cycle in an unweighted graph', 'Small n'] },
    viz: 'traversal',
    dryRun: {
      input: 'triangle 0-1-2',
      steps: [
        { note: 'BFS from 0: dist[1] = dist[2] = 1.', state: '' },
        { note: 'Edge 1-2 joins two reached vertices: 1 + 1 + 1 = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remove each edge', idea: 'Shortest path between its ends without it, plus 1.', code: java`
for (Edge e : edges) best = Math.min(best, bfsWithout(e) + 1);`, tc: 'O(m · (n + m))', sc: 'O(n + m)', why: 'Correct and similar in cost, but heavier per step.' },
      { level: 'optimal', name: 'BFS from each vertex', idea: 'Any non-tree edge closes a cycle.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        List<Integer>[] g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) { int u = ni(), v = ni(); g[u].add(v); g[v].add(u); }
        int best = Integer.MAX_VALUE;
        int[] dist = new int[n], par = new int[n], q = new int[n];
        for (int s = 0; s < n; s++) {
            Arrays.fill(dist, -1);
            dist[s] = 0; par[s] = -1;
            int h = 0, t = 0;
            q[t++] = s;
            while (h < t) {
                int u = q[h++];
                for (int v : g[u]) {
                    if (dist[v] < 0) { dist[v] = dist[u] + 1; par[v] = u; q[t++] = v; }
                    else if (par[u] != v) best = Math.min(best, dist[u] + dist[v] + 1);
                }
            }
        }
        System.out.println(best == Integer.MAX_VALUE ? -1 : best);
    }
}`), tc: 'O(n · (n + m))', sc: 'O(n + m)', why: 'n BFS runs.', gain: 'About 2·10⁶ steps here.' },
    ],
    edgeCases: ['A forest: −1.', 'Several components: the shortest anywhere.', 'Even cycles: dist[u] = dist[v] closes them correctly.'],
    related: ['a2z-cycle-undirected', 'a2z-shortest-path-unit', 'a2z-bipartite'],
  },
  {
    id: 'lc-maximum-amount-of-money-robot-can-earn',
    gist: 'A robot walks from the top-left to the bottom-right of a grid, moving right or down. A cell with a value ≥ 0 gives that many coins; a negative cell is a robber who takes |value| coins. The robot can neutralise robbers in at most 2 cells, which then cost nothing. Print the most coins it can end with (this can be negative). Here the first line holds m and n (up to 500), then the grid (values from −1000 to 1000).',
    example: '[[0,1,-1],[1,-2,3],[2,-3,4]] → 8.',
    intuition: 'This is the max-path-sum grid DP with one extra dimension: how many neutralisations are still unused. At a negative cell you either pay it or, if one is left, use a neutralisation and pay nothing.',
    pattern: { name: 'Grid DP with a small resource dimension', signals: ['Path DP plus “at most k” special uses', 'k is tiny'] },
    viz: 'lcs',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Path 0 → 1 → −1 (neutralise) → 3 → 4.', state: '' },
        { note: 'Total 0 + 1 + 0 + 3 + 4 = 8.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All paths and all choices', idea: 'For each path, neutralise its two worst robbers.', code: java`
// C(m + n - 2, m - 1) paths`, tc: 'Exponential', sc: 'O(m + n)', why: 'Too many paths.' },
      { level: 'optimal', name: 'dp[j][k] row by row', idea: 'k = neutralisations used so far (0 to 2).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        final long NEG = Long.MIN_VALUE / 4;
        long[][] dp = new long[n][3];
        for (long[] r : dp) Arrays.fill(r, NEG);
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                int v = ni();
                long[] best = new long[3];
                for (int k = 0; k < 3; k++) {
                    if (i == 0 && j == 0) best[k] = k == 0 ? 0 : NEG;
                    else best[k] = Math.max(i > 0 ? dp[j][k] : NEG, j > 0 ? dp[j - 1][k] : NEG);
                }
                long[] cur = new long[3];
                for (int k = 0; k < 3; k++) {
                    cur[k] = best[k] == NEG ? NEG : best[k] + v;                 // take or pay
                    if (v < 0 && k > 0 && best[k - 1] != NEG) cur[k] = Math.max(cur[k], best[k - 1]);
                }
                dp[j] = cur;
            }
        }
        System.out.println(Math.max(dp[n - 1][0], Math.max(dp[n - 1][1], dp[n - 1][2])));
    }
}`), tc: 'O(3mn)', sc: 'O(3n)', why: 'Three states per cell.', gain: 'Rolling rows.' },
    ],
    edgeCases: ['All robbers: neutralise the two worst on the best path.', 'A 1 × 1 grid with a robber: 0.', 'The answer can be negative.'],
    related: ['lc-dungeon-game', 'a2z-minimum-path-sum', 'a2z-cherry-pickup-ii'],
  },
];
