import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const SEARCH = 'Input: the text on line 1 and the pattern on line 2 (lowercase letters, text up to 10⁵, pattern up to the text’s length). Print every 0-based start index where the pattern occurs, in order, separated by spaces, or "-" if none.';

/** Striver A2Z, the last DP lessons and step 18 (hard strings). */
export const A2Z_DP_G: Lesson[] = [
  {
    id: 'a2z-partition-max-sum',
    gist: 'Split an array into consecutive blocks of length at most k. Every element of a block becomes that block’s maximum. Find the largest possible total. Input: n and k, then n numbers (n up to 500, values up to 10⁹).',
    example: 'k = 3, 1 15 7 9 2 5 10 → 84 (15 15 15 9 10 10 10).',
    intuition: 'Decide the first block. It can take 1, 2, …, k elements; its value is its length times its maximum, and the rest of the array is the same problem starting later. So best[i] = max over len of len × max(a[i..i+len−1]) + best[i+len], and the running maximum is updated as len grows.',
    pattern: { name: 'Front partition DP', signals: ['Split into consecutive pieces with a size limit', 'Each piece scored on its own'] },
    dryRun: {
      input: 'k = 3, 1 15 7 9 2 5 10',
      steps: [
        { note: 'From the end: best[6] = 10, best[5] = 20, best[4] = 30.', state: 'tail blocks of 10' },
        { note: 'best[3] = max(9 + 30, 18 + 20, 27 + 10) = 39.', state: 'best[3] = 39' },
        { note: 'best[0]: block 1 15 7 → 45 + best[3] = 84.', state: '84' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every split', idea: 'Recurse over every first-block length without memo.', code: java`
// k^(n/k) ways`, tc: 'Exponential', sc: 'O(n)', why: 'Many splits share the same tail.' },
      { level: 'optimal', name: 'DP from the right', idea: 'best[i] = max over len ≤ k of len · max + best[i + len], with best[n] = 0.', gain: 'Each start is solved once: O(n · k).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long[] best = new long[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            long mx = 0;
            for (int len = 1; len <= k && i + len <= n; len++) {
                mx = Math.max(mx, a[i + len - 1]);
                best[i] = Math.max(best[i], len * mx + best[i + len]);
            }
        }
        System.out.println(best[0]);
    }
}`), tc: 'O(n · k)', sc: 'O(n)', why: 'k block lengths per start.' },
    ],
    edgeCases: ['k = 1: the answer is the plain sum.', 'k ≥ n: the whole array can be one block.', 'Totals can pass 2³¹: use long.'],
    related: ['a2z-palindrome-partitioning-ii', 'a2z-word-break', 'a2z-frog-jump'],
  },
  {
    id: 'a2z-count-squares',
    gist: 'Count every square submatrix (of any size) made only of 1s. Input: rows and columns, then the grid of 0s and 1s (up to 300 × 300).',
    example: 'Rows 0111, 1111, 0111 → 15 (10 of size 1, 4 of size 2, 1 of size 3).',
    intuition: 'Let dp[i][j] be the side of the largest all-1 square whose bottom-right corner is (i, j). It is 1 + the smallest of the three neighbours above, left and above-left, because the square can only grow as far as all three allow. A corner with value 3 is the corner of squares of side 1, 2 and 3, so it adds exactly dp[i][j] to the count.',
    pattern: { name: 'Grid DP on bottom-right corners', signals: ['Squares of 1s', 'Count or find the largest'] },
    dryRun: {
      input: 'rows 0111, 1111, 0111',
      steps: [
        { note: 'Row 1: 0 1 1 1. Row 2: 1 1 2 2.', state: 'sum so far 3 + 6' },
        { note: 'Row 3: 0 1 2 3.', state: '+ 6' },
        { note: 'Total 3 + 6 + 6.', state: '15' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every square', idea: 'For each top-left corner and size, scan the square.', code: java`
// O(m · n · min(m,n)³)`, tc: 'O(m·n·k³)', sc: 'O(1)', why: 'Rescans cells many times.' },
      { level: 'optimal', name: 'Corner DP', idea: 'dp[i][j] = grid[i][j] == 1 ? 1 + min(up, left, diag) : 0; add every dp value.', gain: 'O(1) per cell.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        int[][] dp = new int[m + 1][n + 1];
        long total = 0;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++) {
                if (ni() == 1) {
                    dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
                    total += dp[i][j];
                }
            }
        System.out.println(total);
    }
}`), tc: 'O(m · n)', sc: 'O(m · n)', why: 'One pass over the grid.' },
    ],
    edgeCases: ['All 0s: 0.', 'A single row or column: count the 1s.', 'The largest square is the maximum dp value, a related question.'],
    related: ['a2z-maximal-rectangle', 'a2z-number-of-islands', 'a2z-count-subsets-sum-k'],
  },
  {
    id: 'a2z-count-palindromic-subsequences',
    gist: 'Count the palindromic subsequences of a string, counting each choice of positions separately (so equal-looking ones count again), modulo 1 000 000 007. Input: one string of lowercase letters (up to 1000).',
    example: '"abcd" → 4 (each letter). "aab" → 4 (a, a, b, aa).',
    intuition: 'Count by ranges. For s[i..j], subsequences avoiding s[i] plus those avoiding s[j] count the ones avoiding both twice, so subtract them once. If s[i] = s[j], every palindrome inside (including the empty one) can be wrapped by the two ends, which adds count(i+1, j−1) + 1, and that cancels the subtraction.',
    pattern: { name: 'Interval DP with inclusion–exclusion', signals: ['Count palindromic subsequences', 'Ends either match or not'] },
    viz: 'lcs',
    dryRun: {
      input: '"aab"',
      steps: [
        { note: 'Single letters: 1 each.', state: 'base' },
        { note: '"aa": ends match → 1 + 1 + 1 = 3.', state: 'a, a, aa' },
        { note: '"aab": ends differ → c("ab") + c("aa") − c("a") = 2 + 3 − 1.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsequences', idea: 'Check every subset for being a palindrome.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Range table', idea: 'If s[i] = s[j]: c(i,j) = c(i+1,j) + c(i,j−1) + 1. Else c(i,j) = c(i+1,j) + c(i,j−1) − c(i+1,j−1).', gain: 'O(n²) ranges, O(1) each.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        final long MOD = 1_000_000_007L;
        int n = s.length();
        long[][] c = new long[n][n];
        for (int i = n - 1; i >= 0; i--) {
            c[i][i] = 1;
            for (int j = i + 1; j < n; j++) {
                long inner = j - i >= 2 ? c[i + 1][j - 1] : 0;
                if (s.charAt(i) == s.charAt(j)) c[i][j] = (c[i + 1][j] + c[i][j - 1] + 1) % MOD;
                else c[i][j] = ((c[i + 1][j] + c[i][j - 1] - inner) % MOD + MOD) % MOD;
            }
        }
        System.out.println(c[0][n - 1]);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'n² ranges.' },
    ],
    edgeCases: ['Not distinct: "aa" has three (a, a, aa).', 'Subtraction under modulo can go negative: add MOD back.', 'One letter: 1.'],
    related: ['a2z-longest-palindromic-subsequence', 'a2z-distinct-subsequences', 'a2z-palindrome-partitioning-ii'],
  },
  {
    id: 'a2z-bracket-reversals',
    gist: 'A string has only { and }. Flipping one bracket turns { into } or the reverse. Find the fewest flips to make it balanced, or −1 if impossible. Input: the string on one line (up to 10⁵).',
    example: '"}{{}}{{{" → 3. "{{}" → −1 (odd length).',
    intuition: 'First cancel every matched pair; they need nothing. What is left looks like }}}…{{{: a run of a closers followed by b openers. Two closers fix with one flip ("}}" → "{}"), two openers likewise, and a "}{" pair needs two flips. So the answer is ⌈a/2⌉ + ⌈b/2⌉, and an odd length is impossible.',
    pattern: { name: 'Cancel matched pairs, then count', signals: ['Brackets', 'Fewest changes to balance'] },
    viz: 'stack',
    dryRun: {
      input: '"}{{}}{{{"',
      steps: [
        { note: 'Cancel matched pairs: "{}" twice.', state: 'left: } { { {' },
        { note: 'a = 1 closer, b = 3 openers.', state: '⌈1/2⌉ + ⌈3/2⌉' },
        { note: '1 + 2.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try flip sets', idea: 'Try every subset of positions to flip and check balance.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Stack', idea: 'Push {, pop on } when the top is {, otherwise push }. Count what remains of each kind.', code: java`
// ArrayDeque<Character> stack`, tc: 'O(n)', sc: 'O(n)', why: 'One pass.', gain: 'Linear.' },
      { level: 'optimal', name: 'Two counters', idea: 'open counts unmatched {; a } either matches one or adds to the unmatched closers.', gain: 'O(1) space.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        if (s.length() % 2 == 1) { System.out.println(-1); return; }
        long open = 0, close = 0;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '{') open++;
            else if (open > 0) open--;
            else close++;
        }
        System.out.println((close + 1) / 2 + (open + 1) / 2);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, two counters.' },
    ],
    edgeCases: ['Odd length: −1 straight away.', 'Already balanced: 0.', 'With an even length, a and b are both even or both odd.'],
    related: ['a2z-valid-parentheses', 'a2z-infix-to-postfix', 'a2z-min-coins-greedy'],
  },
  {
    id: 'a2z-count-and-say',
    gist: 'The sequence starts with "1". Each next term reads the previous one aloud as runs: "21" is "one 2, one 1", so the next term is "1211". Print the n-th term. Input: n (1 to 30).',
    example: 'n = 4 → "1211" (1, 11, 21, 1211).',
    intuition: 'There is no shortcut formula; just build each term from the last. Walk the current term, find each run of equal digits, and write its length then its digit.',
    pattern: { name: 'Run-length encoding, repeated', signals: ['Each term described by the previous one'] },
    dryRun: {
      input: 'n = 5',
      steps: [
        { note: '1 → 11 → 21 → 1211.', state: '1211' },
        { note: 'Runs of 1211: one 1, one 2, two 1.', state: '11 12 21' },
        { note: 'Join.', state: '111221' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'String concatenation', idea: 'Build each term with + on strings.', code: java`
// s = s + count + digit, copying each time`, tc: 'O(L²) per term', sc: 'O(L)', why: 'Repeated copying.' },
      { level: 'optimal', name: 'StringBuilder per term', idea: 'Scan runs and append to a builder.', gain: 'Linear in the term length.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        String cur = "1";
        for (int t = 1; t < n; t++) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < cur.length(); ) {
                int j = i;
                while (j < cur.length() && cur.charAt(j) == cur.charAt(i)) j++;
                sb.append(j - i).append(cur.charAt(i));
                i = j;
            }
            cur = sb.toString();
        }
        System.out.println(cur);
    }
}`), tc: 'O(total length of all terms)', sc: 'O(L)', why: 'Each term is scanned once.' },
    ],
    edgeCases: ['n = 1 is "1".', 'No run is ever longer than 3, so counts are single digits.', 'Terms grow by about 30% each step.'],
    related: ['a2z-rotate-string', 'a2z-longest-common-prefix', 'a2z-count-set-bits'],
  },
  {
    id: 'a2z-rabin-karp',
    gist: `Find every place a pattern occurs in a text using rolling hashes. ${SEARCH}`,
    example: 'text "abababab", pattern "aba" → 0 2 4.',
    intuition: 'Turn each window of the text into a number (a hash) so comparing a window with the pattern is one number comparison. Sliding the window by one letter removes the leftmost letter’s part and adds the new letter, in O(1). Different windows can share a hash, so a match is confirmed letter by letter.',
    pattern: { name: 'Rolling hash', signals: ['Compare many windows with one string', 'Fixed window length'] },
    dryRun: {
      input: 'text "abab", pattern "ab", base 31',
      steps: [
        { note: 'hash("ab") = a·31 + b.', state: 'target' },
        { note: 'Window 0 "ab": equal hash, letters match → 0.', state: '0' },
        { note: 'Roll: drop a, add a → "ba" differs; roll again → "ab" → 2.', state: '0 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare at every start', idea: 'For each start, compare up to m letters.', code: java`
// O(n · m)`, tc: 'O(n · m)', sc: 'O(1)', why: 'Bad on texts like aaaa…ab.' },
      { level: 'optimal', name: 'Rolling hash with a check', idea: 'Keep hash = Σ c · B^(m−1−i) mod P for the current window, roll it in O(1), and verify letters when hashes match.', gain: 'Expected O(n + m).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String t = br.readLine().trim(), p = br.readLine().trim();
        int n = t.length(), m = p.length();
        final long B = 131, P = 1_000_000_007L;
        StringBuilder sb = new StringBuilder();
        if (m <= n) {
            long hp = 0, ht = 0, pw = 1;
            for (int i = 0; i < m; i++) {
                hp = (hp * B + p.charAt(i)) % P;
                ht = (ht * B + t.charAt(i)) % P;
                if (i > 0) pw = pw * B % P;
            }
            for (int s = 0; ; s++) {
                if (ht == hp && t.regionMatches(s, p, 0, m)) sb.append(s).append(' ');
                if (s + m >= n) break;
                ht = ((ht - t.charAt(s) * pw % P + P) % P * B + t.charAt(s + m)) % P;
            }
        }
        System.out.println(sb.length() == 0 ? "-" : sb.toString().trim());
    }
}`), tc: 'O(n + m) expected', sc: 'O(1)', why: 'One roll per position; checks run only on hash matches.' },
    ],
    edgeCases: ['Pattern longer than the text: no match.', 'Always confirm a hash match, or a collision prints a wrong index.', 'Keep subtraction non-negative under the modulus.'],
    related: ['a2z-kmp', 'a2z-z-function', 'a2z-rotate-string'],
  },
  {
    id: 'a2z-z-function',
    gist: `Find every place a pattern occurs in a text using the Z-function. ${SEARCH}`,
    example: 'text "abababab", pattern "aba" → 0 2 4.',
    intuition: 'For a string S, z[i] is the length of the longest piece starting at i that equals a prefix of S. Glue pattern + "$" + text: a position in the text part with z = m is a match. The Z-function is computed in linear time by remembering the rightmost window [l, r) known to equal a prefix, and reusing earlier values inside it.',
    pattern: { name: 'Z-function on pattern + separator + text', signals: ['Exact pattern search', 'Prefix-matching lengths'] },
    dryRun: {
      input: 'S = "aba$abab"',
      steps: [
        { note: 'z at the text start (index 4) is 3: "aba" matches the prefix.', state: 'match at 0' },
        { note: 'Index 6 reuses the window: z = 2 only ("ab" then the string ends).', state: 'no match at 2 in "abab"' },
        { note: 'Only z = m counts.', state: '0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Naive Z values', idea: 'For each i, compare S[i…] with S from the start.', code: java`
// O(n²) on "aaaa…"`, tc: 'O(n²)', sc: 'O(n)', why: 'Repeats comparisons.' },
      { level: 'optimal', name: 'Linear Z with a window', idea: 'If i < r, start z[i] at min(r − i, z[i − l]); extend by comparing; move [l, r) when it reaches further.', gain: 'Each character extends r at most once: O(n + m).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String t = br.readLine().trim(), p = br.readLine().trim();
        String s = p + "$" + t;
        int n = s.length(), m = p.length();
        int[] z = new int[n];
        for (int i = 1, l = 0, r = 0; i < n; i++) {
            if (i < r) z[i] = Math.min(r - i, z[i - l]);
            while (i + z[i] < n && s.charAt(z[i]) == s.charAt(i + z[i])) z[i]++;
            if (i + z[i] > r) { l = i; r = i + z[i]; }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = m + 1; i < n; i++) if (z[i] == m) sb.append(i - m - 1).append(' ');
        System.out.println(sb.length() == 0 ? "-" : sb.toString().trim());
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'r only moves right.' },
    ],
    edgeCases: ['The separator must not appear in either string, so no match crosses it.', 'z[0] is left as 0 by convention.', 'Overlapping matches are all found.'],
    related: ['a2z-kmp', 'a2z-rabin-karp', 'a2z-longest-happy-prefix'],
  },
  {
    id: 'a2z-kmp',
    gist: `Find every place a pattern occurs in a text with KMP and the LPS array. ${SEARCH}`,
    example: 'text "abababab", pattern "aba" → 0 2 4.',
    intuition: 'When a mismatch happens after matching j letters, the naive method starts over one position later. KMP instead knows the longest proper prefix of the pattern that is also a suffix of those j letters (lps[j − 1]) and continues from there, so the text pointer never goes back.',
    pattern: { name: 'Prefix function (LPS)', signals: ['Exact pattern search in linear time', 'Prefix that is also a suffix'] },
    dryRun: {
      input: 'pattern "aba", text "abab"',
      steps: [
        { note: 'lps of "aba": 0 0 1.', state: 'lps 0 0 1' },
        { note: 'Match a, b, a → full match ending at 2 → start 0. Fall back to j = lps[2] = 1.', state: 'match 0' },
        { note: 'Text b matches pattern[1]; text ends.', state: '0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Restart at each start', idea: 'Compare from every text position.', code: java`
// O(n · m)`, tc: 'O(n · m)', sc: 'O(1)', why: 'Re-reads text letters after a mismatch.' },
      { level: 'optimal', name: 'LPS and one pass', idea: 'Build lps for the pattern, then scan the text keeping j = letters matched; on mismatch set j = lps[j − 1].', gain: 'The text pointer only moves forward: O(n + m).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String t = br.readLine().trim(), p = br.readLine().trim();
        int n = t.length(), m = p.length();
        int[] lps = new int[m];
        for (int i = 1, k = 0; i < m; i++) {
            while (k > 0 && p.charAt(i) != p.charAt(k)) k = lps[k - 1];
            if (p.charAt(i) == p.charAt(k)) k++;
            lps[i] = k;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0, j = 0; i < n; i++) {
            while (j > 0 && t.charAt(i) != p.charAt(j)) j = lps[j - 1];
            if (t.charAt(i) == p.charAt(j)) j++;
            if (j == m) { sb.append(i - m + 1).append(' '); j = lps[j - 1]; }
        }
        System.out.println(sb.length() == 0 ? "-" : sb.toString().trim());
    }
}`), tc: 'O(n + m)', sc: 'O(m)', why: 'Each fallback is paid for by an earlier step forward.' },
    ],
    edgeCases: ['After a full match, fall back with lps so overlapping matches are found.', 'lps[0] is always 0 (proper prefix).', 'Pattern longer than text: no match.'],
    related: ['a2z-z-function', 'a2z-rabin-karp', 'a2z-shortest-palindrome'],
  },
  {
    id: 'a2z-shortest-palindrome',
    gist: 'Add as few letters as possible to the front of a string to make it a palindrome, and print the result. Input: one string of lowercase letters (up to 5·10⁴; may be empty, then print "-").',
    example: '"aacecaaa" → "aaacecaaa". "abcd" → "dcbabcd".',
    intuition: 'Whatever is added in front mirrors the end of the string, so the job is to keep the longest prefix that is already a palindrome. A prefix of s is a palindrome exactly when it equals a suffix of reverse(s). Build s + "#" + reverse(s) and take its last LPS value: that is the longest palindromic prefix. Put the reverse of the remaining tail in front.',
    pattern: { name: 'KMP on s + # + reverse(s)', signals: ['Longest palindromic prefix', 'Add letters only at the front'] },
    dryRun: {
      input: '"abcd"',
      steps: [
        { note: 'S = "abcd#dcba"; last lps value is 1 ("a").', state: 'palindromic prefix "a"' },
        { note: 'Tail "bcd" reversed is "dcb".', state: '"dcb" + "abcd"' },
        { note: 'Result.', state: '"dcbabcd"' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try each prefix', idea: 'From the longest prefix down, check whether it is a palindrome.', code: java`
// O(n²)`, tc: 'O(n²)', sc: 'O(n)', why: 'Each check is O(n).' },
      { level: 'optimal', name: 'One LPS pass', idea: 'lps of s + "#" + reverse(s); k = last value; answer = reverse(s[k..]) + s.', gain: 'O(n).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        s = s == null ? "" : s.trim();
        if (s.isEmpty()) { System.out.println("-"); return; }
        String r = new StringBuilder(s).reverse().toString();
        String c = s + "#" + r;
        int[] lps = new int[c.length()];
        for (int i = 1, k = 0; i < c.length(); i++) {
            while (k > 0 && c.charAt(i) != c.charAt(k)) k = lps[k - 1];
            if (c.charAt(i) == c.charAt(k)) k++;
            lps[i] = k;
        }
        int keep = lps[c.length() - 1];
        System.out.println(new StringBuilder(s.substring(keep)).reverse() + s);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One LPS over 2n + 1 letters.' },
    ],
    edgeCases: ['Already a palindrome: nothing added.', 'The # stops the match from crossing between s and its reverse.', 'Empty string: print "-" here.'],
    related: ['a2z-kmp', 'a2z-longest-happy-prefix', 'a2z-longest-palindromic-subsequence'],
  },
  {
    id: 'a2z-longest-happy-prefix',
    gist: 'Find the longest prefix of a string that is also a suffix, other than the whole string. Print it, or "-" if there is none. Input: one string of lowercase letters (up to 10⁵).',
    example: '"level" → "l". "ababab" → "abab".',
    intuition: 'That is the definition of the LPS value for the whole string. Build the KMP prefix function and read its last entry; that many letters from the front are the answer.',
    pattern: { name: 'Last LPS value', signals: ['Prefix that is also a suffix', 'Border of a string'] },
    dryRun: {
      input: '"ababab"',
      steps: [
        { note: 'lps: 0 0 1 2 3 4.', state: 'last 4' },
        { note: 'First 4 letters.', state: '"abab"' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every length', idea: 'From n − 1 down, compare prefix and suffix of that length.', code: java`
// O(n²)`, tc: 'O(n²)', sc: 'O(1)', why: 'Each comparison can be O(n).' },
      { level: 'better', name: 'Rolling hash of prefix and suffix', idea: 'Grow prefix and suffix hashes together and compare in O(1).', code: java`
// hash compare per length`, tc: 'O(n)', sc: 'O(1)', why: 'One pass, but hashes can collide.', gain: 'Linear expected.' },
      { level: 'optimal', name: 'Prefix function', idea: 'Compute lps; answer is s[0 .. lps[n−1]).', gain: 'Exact and linear.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length();
        int[] lps = new int[n];
        for (int i = 1, k = 0; i < n; i++) {
            while (k > 0 && s.charAt(i) != s.charAt(k)) k = lps[k - 1];
            if (s.charAt(i) == s.charAt(k)) k++;
            lps[i] = k;
        }
        int len = n == 0 ? 0 : lps[n - 1];
        System.out.println(len == 0 ? "-" : s.substring(0, len));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One prefix-function pass.' },
    ],
    edgeCases: ['Prefix and suffix may overlap ("ababab" → "abab").', 'The whole string does not count.', 'All letters distinct: "-".'],
    related: ['a2z-kmp', 'a2z-shortest-palindrome', 'a2z-z-function'],
  },
];
