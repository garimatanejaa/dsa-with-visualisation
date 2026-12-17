import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZG. */
export const CO_ZG: Lesson[] = [
  {
    id: 'lc-transform-array-by-parity',
    gist: 'Replace every even number with 0 and every odd number with 1, then sort. Print the result. The first line holds n (1 to 100), the second the numbers (1 to 1000).',
    example: '4 3 2 1 → 0 0 1 1.',
    intuition: 'After the change, the array holds only 0s and 1s, and sorted it is all the 0s then all the 1s. So all you need is how many numbers are even.',
    pattern: { name: 'Count instead of sort', signals: ['Values collapse to a tiny set', 'The output is sorted'] },
    viz: 'sort',
    dryRun: {
      input: '1 5 1 4 2',
      steps: [
        { note: 'Evens: 4 and 2. That is 2 zeros.', state: 'zeros = 2' },
        { note: 'The other 3 numbers become 1s.', state: '0 0 1 1 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Map, then sort', idea: 'Write x % 2 into each cell and call a sort.', code: java`
// for i: a[i] %= 2; Arrays.sort(a);`, tc: 'O(n log n)', sc: 'O(1)', why: 'A full sort for an array of 0s and 1s.' },
      { level: 'optimal', name: 'Count the evens', idea: 'Print that many 0s, then 1s for the rest.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), zeros = 0;
        for (int i = 0; i < n; i++) if (ni() % 2 == 0) zeros++;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(i < zeros ? 0 : 1).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'One pass to count, one to print.', gain: 'No sort.' },
    ],
    edgeCases: ['All odd: all 1s.', 'All even: all 0s.', 'n = 1.'],
    related: ['a2z-sort-colors', 'a2z-count-frequencies', 'a2z-selection-sort'],
  },
  {
    id: 'lc-find-valid-pair-of-adjacent-digits-in-string',
    viz: 'hash-count',
    gist: 'A string holds digits 1 to 9. Find the first pair of neighbouring digits that differ, where each of the two digits appears in the whole string exactly as many times as its value. Print that pair, or nothing if there is none. Here the string has 2 to 100 characters.',
    example: '2523533 → 23 (2 appears twice, 3 three times).',
    intuition: 'Count every digit once. Then walk the neighbouring pairs from the left and check the two counts. The first pair that passes is the answer.',
    pattern: { name: 'Count first, then scan', signals: ['A check depends on the whole string', 'Find the first match'] },
    dryRun: {
      input: '2523533',
      steps: [
        { note: 'Counts: 2 → 2, 5 → 2, 3 → 3.', state: 'cnt' },
        { note: '25: 5 appears 2 times, not 5. Skip.', state: '' },
        { note: '52: same problem with 5. Skip.', state: '' },
        { note: '23: 2 twice, 3 three times, and they differ.', state: 'answer 23' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count on demand', idea: 'For each pair, count both digits by scanning the whole string.', code: java`
// for each i: count(s, s[i]) and count(s, s[i+1])`, tc: 'O(n²)', sc: 'O(1)', why: 'Recounts the same digits again and again.' },
      { level: 'optimal', name: 'One count array', idea: 'Count all nine digits once, then check each pair in O(1).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[10];
        for (char c : s.toCharArray()) cnt[c - '0']++;
        for (int i = 0; i + 1 < s.length(); i++) {
            int a = s.charAt(i) - '0', b = s.charAt(i + 1) - '0';
            if (a != b && cnt[a] == a && cnt[b] == b) {
                System.out.println(s.substring(i, i + 2));
                return;
            }
        }
        System.out.println();
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two passes over the string.', gain: 'From O(n²) to O(n).' },
    ],
    edgeCases: ['Two equal neighbours never count.', 'No valid pair: print an empty line.', '1 must appear exactly once to be used.'],
    related: ['a2z-count-frequencies', 'a2z-highest-lowest-frequency', 'a2z-isomorphic-strings'],
  },
  {
    id: 'lc-maximum-length-substring-with-two-occurrences',
    gist: 'Print the length of the longest substring in which no character appears more than twice. Here the string is lowercase, 2 to 10⁵ characters.',
    example: 'bcbbbcba → 4 (bcba). aaaa → 2.',
    intuition: 'This is the longest-window-with-a-rule shape. Grow the window to the right. When the new character shows up a third time, shrink from the left until it is back to two.',
    pattern: { name: 'Variable sliding window', signals: ['Longest substring', 'A per-character limit'] },
    viz: 'window',
    dryRun: {
      input: 'bcbbbcba',
      steps: [
        { note: 'Take b c b: b twice.', state: 'bcb, len 3' },
        { note: 'Add b: a third b. Drop b and c from the left.', state: 'bb' },
        { note: 'Add b: third again. Drop one b.', state: 'bb' },
        { note: 'Add c: fine. Add b: third b, drop one b. Add a.', state: 'bcba, len 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every substring', idea: 'Start at each i, extend while every count stays at 2 or less.', code: java`
// for i: cnt = new int[26]; for j >= i: if (++cnt[s[j]] > 2) break; best = max(best, j - i + 1)`, tc: 'O(n²)', sc: 'O(1)', why: 'Restarts the scan from every left end.' },
      { level: 'optimal', name: 'Two pointers', idea: 'Move the left end only when a count goes over 2.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[26];
        int best = 0;
        for (int l = 0, r = 0; r < s.length(); r++) {
            int c = s.charAt(r) - 'a';
            cnt[c]++;
            while (cnt[c] > 2) cnt[s.charAt(l++) - 'a']--;
            best = Math.max(best, r - l + 1);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each end moves forward at most n times.', gain: 'Linear.' },
    ],
    edgeCases: ['All the same letter: 2.', 'All letters different: the whole length.', 'Only the newly added letter can break the rule, so only it needs checking.'],
    related: ['a2z-longest-substring-no-repeat', 'a2z-at-most-k-distinct', 'a2z-character-replacement'],
  },
  {
    id: 'lc-count-the-number-of-vowel-strings-in-range',
    gist: 'Count the words between positions left and right (inclusive, from 0) that start and end with a vowel. The first line holds n (1 to 1000), the second the words (lowercase, 1 to 10 letters), the third left and right.',
    example: 'are amy u, range 0 to 2 → 2 (are and u).',
    intuition: 'Each word is checked on its own: is the first letter a vowel and is the last one a vowel? A one-letter word counts if that letter is a vowel.',
    pattern: { name: 'Direct check over a range', signals: ['Simple test per item', 'Fixed index range'] },
    dryRun: {
      input: 'hey aeo mu ooo artro, range 1 to 4',
      steps: [
        { note: 'aeo: a and o. Count.', state: '1' },
        { note: 'mu: starts with m. Skip.', state: '1' },
        { note: 'ooo and artro both pass.', state: '3' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Check both ends', idea: 'A vowel set lookup on the first and last letter of each word in the range.', code: prog(HEAD, java`
    static boolean v(char c) { return "aeiou".indexOf(c) >= 0; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] w = br.readLine().trim().split("\\s+");
        StringTokenizer st = new StringTokenizer(br.readLine());
        int l = Integer.parseInt(st.nextToken()), r = Integer.parseInt(st.nextToken());
        int c = 0;
        for (int i = l; i <= r; i++) if (v(w[i].charAt(0)) && v(w[i].charAt(w[i].length() - 1))) c++;
        System.out.println(c);
    }
}`), tc: 'O(right − left + 1)', sc: 'O(1) extra', why: 'Two letter checks per word. Nothing better is needed for one query.', gain: 'With many queries, a prefix count of good words answers each in O(1).' },
    ],
    edgeCases: ['A one-letter vowel word counts.', 'left = right.', 'y is not a vowel here.'],
    related: ['a2z-count-occurrences', 'a2z-valid-palindrome', 'a2z-count-frequencies'],
  },
  {
    id: 'lc-number-of-valid-words-in-a-sentence',
    gist: 'Split a sentence on spaces and count the valid tokens. A token is valid if it has no digits, at most one hyphen with a lowercase letter on both sides, and at most one of ! . , which must be its last character. Here the sentence has lowercase letters, digits, spaces, - ! . and , and up to 1000 characters.',
    example: '"cat and  dog" → 3. "!this  1-s b8d!" → 0. "alice and  bob are playing stone-game10" → 5.',
    intuition: 'Each token is checked with one pass and two counters. Write the rules as early exits: a digit fails, a second hyphen fails, a hyphen at an edge or next to a non-letter fails, a punctuation mark not at the end fails.',
    pattern: { name: 'Rule-by-rule token check', signals: ['Validate strings against a few rules', 'Each rule is local'] },
    dryRun: {
      input: 'a-b. -ab c!d ok,',
      steps: [
        { note: 'a-b.: hyphen between letters, the dot is last.', state: 'valid' },
        { note: '-ab: hyphen at the start.', state: 'invalid' },
        { note: 'c!d: the ! is not last.', state: 'invalid' },
        { note: 'ok,: comma is last.', state: 'valid, total 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Regular expression', idea: 'Match each token against ^([a-z]+(-[a-z]+)?)?[!.,]?$ and skip empty ones.', code: java`
// token.matches("[a-z]*([a-z]-[a-z])?[a-z]*[!.,]?") plus a check that it isn't empty`, tc: 'O(n)', sc: 'O(n)', why: 'Works, but the pattern is easy to get subtly wrong in an interview.' },
      { level: 'optimal', name: 'Hand-written scan', idea: 'One loop per token with the rules as checks.', code: prog(HEAD, java`
    static boolean ok(String t) {
        int hy = 0, n = t.length();
        for (int i = 0; i < n; i++) {
            char c = t.charAt(i);
            if (Character.isDigit(c)) return false;
            if (c == '-') {
                if (++hy > 1 || i == 0 || i == n - 1) return false;
                if (!Character.isLowerCase(t.charAt(i - 1)) || !Character.isLowerCase(t.charAt(i + 1))) return false;
            } else if (c == '!' || c == '.' || c == ',') {
                if (i != n - 1) return false;
            }
        }
        return true;
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine();
        int c = 0;
        for (String t : s.split(" ")) if (!t.isEmpty() && ok(t)) c++;
        System.out.println(c);
    }
}`), tc: 'O(n)', sc: 'O(n) for the split', why: 'Each character is checked once, and each rule is spelled out.', gain: 'Easier to explain and debug.' },
    ],
    edgeCases: ['Several spaces in a row make empty tokens: skip them.', 'A lone "!" is valid.', '"a-!" fails: the hyphen needs a letter after it.'],
    related: ['a2z-valid-palindrome', 'a2z-atoi', 'a2z-isomorphic-strings'],
  },
  {
    id: 'lc-queens-that-can-attack-the-king',
    gist: 'An 8 × 8 board holds some queens and one king. Print every queen that can attack the king directly (no other queen in between). The first line holds k (1 to 63), then k lines with a queen’s row and column (0 to 7), then the king’s row and column. Print the queens sorted by row then column, one per line.',
    example: 'Queens (0,1) (1,0) (4,0) (0,4) (3,3) (2,4), king (0,0) → (0,1) (1,0) (3,3).',
    intuition: 'Turn it around: stand on the king and look out in the 8 directions. In each direction, the first queen you meet attacks the king, and anything behind it is blocked. So at most 8 queens can attack.',
    pattern: { name: 'Look outward from the target', signals: ['Many attackers, one target', 'Blocking along rays'] },
    viz: 'queens',
    dryRun: {
      input: 'king at (0,0)',
      steps: [
        { note: 'Right: (0,1) is a queen. Stop.', state: '(0,1)' },
        { note: 'Down: (1,0) is a queen. (4,0) is behind it.', state: '(0,1) (1,0)' },
        { note: 'Diagonal: (1,1), (2,2) empty, (3,3) is a queen.', state: '+ (3,3)' },
        { note: 'Other directions leave the board.', state: 'done' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check each queen', idea: 'For every queen, see if it shares a row, column or diagonal with the king and if any queen sits between them.', code: java`
// for each queen q: if aligned(q, king) && noQueenBetween(q, king) add q`, tc: 'O(k²)', sc: 'O(1)', why: 'Each queen needs a scan of the others to find blockers.' },
      { level: 'optimal', name: '8 rays from the king', idea: 'Mark queens on a grid, then walk each of the 8 directions until a queen or the edge.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int k = ni();
        boolean[][] q = new boolean[8][8];
        for (int i = 0; i < k; i++) { int r = ni(), c = ni(); q[r][c] = true; }
        int kr = ni(), kc = ni();
        List<int[]> res = new ArrayList<>();
        for (int dr = -1; dr <= 1; dr++)
            for (int dc = -1; dc <= 1; dc++) {
                if (dr == 0 && dc == 0) continue;
                int r = kr + dr, c = kc + dc;
                while (r >= 0 && r < 8 && c >= 0 && c < 8) {
                    if (q[r][c]) { res.add(new int[]{r, c}); break; }
                    r += dr; c += dc;
                }
            }
        res.sort((a, b) -> a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]);
        StringBuilder sb = new StringBuilder();
        for (int[] p : res) sb.append(p[0]).append(' ').append(p[1]).append('\n');
        System.out.print(sb);
    }
}`), tc: 'O(64)', sc: 'O(64)', why: 'At most 7 steps in each of 8 directions.', gain: 'Blocking comes for free: the walk stops at the first queen.' },
    ],
    edgeCases: ['No queen can attack: print nothing.', 'A queen next to the king.', 'Queens behind other queens are blocked.'],
    related: ['a2z-n-queens', 'a2z-spiral-matrix', 'a2z-set-matrix-zeroes'],
  },
  {
    id: 'lc-remove-adjacent-almost-equal-characters',
    gist: 'Two letters are almost equal if they are the same or next to each other in the alphabet. In one move you can change any letter to any other. Print the fewest moves so that no two neighbouring letters are almost equal. Here the string is lowercase, 1 to 100 letters.',
    example: 'aaaaa → 2. abddez → 2. zyxyxyz → 3.',
    intuition: 'Look at each run of letters where every neighbour pair is almost equal. Changing one letter fixes the pairs on both of its sides, and with 26 letters there is always a safe choice. So a run of length L needs L / 2 moves. Greedily: when s[i] and s[i−1] clash, change s[i] and jump past s[i+1].',
    pattern: { name: 'Greedy skip after a fix', signals: ['Fix neighbouring conflicts', 'One change covers two pairs'] },
    dryRun: {
      input: 'aaaaa',
      steps: [
        { note: 'i = 1: a and a clash. Change position 1, skip to i = 3.', state: 'moves 1' },
        { note: 'i = 3: a and a clash. Change position 3, skip to i = 5.', state: 'moves 2' },
        { note: 'Past the end.', state: '2' },
      ],
    },
    approaches: [
      { level: 'better', name: 'DP over the last letter', idea: 'dp[i][c] = fewest moves for the prefix ending in letter c, keeping only allowed neighbour pairs.', code: java`
// dp[i][c] = (s[i] != c) + min over p with |p - c| > 1 of dp[i-1][p]`, tc: 'O(n · 26²)', sc: 'O(26)', why: 'Correct and general, but heavier than needed.' },
      { level: 'optimal', name: 'Greedy', idea: 'On a clash at i, count a move and set i += 2.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int moves = 0;
        for (int i = 1; i < s.length(); i++) {
            if (Math.abs(s.charAt(i) - s.charAt(i - 1)) <= 1) {
                moves++;
                i++;
            }
        }
        System.out.println(moves);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'The changed letter can always be picked to clash with neither neighbour, so the pair after it is already safe.', gain: 'No DP table.' },
    ],
    edgeCases: ['One letter: 0.', 'a and c are not almost equal.', 'z and y are.'],
    related: ['a2z-max-consecutive-ones', 'a2z-valid-palindrome', 'a2z-count-and-say'],
  },
  {
    id: 'lc-number-of-black-blocks',
    gist: 'An m × n grid has k black cells. For each of the (m − 1)(n − 1) blocks of 2 × 2 cells, count how many black cells it holds. Print how many blocks hold 0, 1, 2, 3 and 4 black cells. The first line holds m, n (2 to 10⁵) and k (0 to 10⁴), then k lines with a black cell’s row and column.',
    example: '3 × 3 with black (0,0) → 3 1 0 0 0.',
    intuition: 'The grid can hold 10¹⁰ blocks, but a black cell only touches up to 4 of them. So only visit the blocks that touch a black cell, count blacks per block in a hash map, and every block not in the map holds 0.',
    pattern: { name: 'Count only what is touched', signals: ['Huge grid, few marked cells', 'Answer is a histogram'] },
    dryRun: {
      input: '3 3, black (0,0) (1,1) (0,2)',
      steps: [
        { note: '(0,0) touches block (0,0).', state: '{(0,0):1}' },
        { note: '(1,1) touches all four blocks.', state: '{(0,0):2, (0,1):1, (1,0):1, (1,1):1}' },
        { note: '(0,2) touches block (0,1).', state: '{(0,0):2, (0,1):2, (1,0):1, (1,1):1}' },
        { note: 'Histogram: two blocks with 1, two with 2, none with 0.', state: '0 2 2 0 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan every block', idea: 'Put blacks in a set, then check all four cells of every block.', code: java`
// for r < m-1, c < n-1: count blacks in the 2x2 at (r, c)`, tc: 'O(m · n)', sc: 'O(k)', why: 'Up to 10¹⁰ blocks.' },
      { level: 'optimal', name: 'Hash map of touched blocks', idea: 'Each black cell adds 1 to the up to 4 blocks whose top-left corner is at (r−1..r, c−1..c).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long m = ni(), n = ni();
        int k = ni();
        HashMap<Long, Integer> cnt = new HashMap<>();
        for (int i = 0; i < k; i++) {
            long r = ni(), c = ni();
            for (long x = r - 1; x <= r; x++)
                for (long y = c - 1; y <= c; y++)
                    if (x >= 0 && y >= 0 && x < m - 1 && y < n - 1) cnt.merge(x * n + y, 1, Integer::sum);
        }
        long[] ans = new long[5];
        for (int v : cnt.values()) ans[v]++;
        ans[0] = (m - 1) * (n - 1) - cnt.size();
        System.out.println(ans[0] + " " + ans[1] + " " + ans[2] + " " + ans[3] + " " + ans[4]);
    }
}`), tc: 'O(k)', sc: 'O(k)', why: 'At most 4k map updates. The zeros come from subtraction.', gain: 'Independent of the grid size.' },
    ],
    edgeCases: ['No black cells: all blocks are 0.', 'Black cells on the edge touch fewer blocks.', 'The block count needs a long.'],
    related: ['a2z-set-matrix-zeroes', 'a2z-count-frequencies', 'a2z-search-2d-matrix'],
  },
];
