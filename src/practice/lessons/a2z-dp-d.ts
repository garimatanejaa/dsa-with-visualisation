import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const TWO = 'Input: the first string on line 1 and the second on line 2 (lowercase letters, up to 1000 each).';

/** Striver A2Z, DP on strings. */
export const A2Z_DP_D: Lesson[] = [
  {
    id: 'a2z-print-lcs',
    gist: `Print one longest common subsequence of two strings, or "-" if they share no letter. Several can exist, so this lesson prints the one found by walking the table back from the end: take the letter when both match, otherwise step up (drop a letter of the first string) when that keeps the same length, else step left. ${TWO}`,
    example: '"abcde" and "bdgek" → "bde".',
    intuition: 'The length table already knows everything. dp[i][j] is the LCS length of the first i letters of s and the first j of t. Start at the bottom-right corner and retrace how each value was made: a match came diagonally and contributes its letter; otherwise the value came from whichever neighbour equals it. The letters come out backwards, so reverse them at the end.',
    pattern: { name: 'Rebuild an answer from a DP table', signals: ['"Print" the subsequence, not just its length', 'Two strings compared position by position'] },
    viz: 'lcs',
    dryRun: {
      input: 's = "abcde", t = "bdgek"',
      steps: [
        { note: 'Fill the length table; dp[5][5] = 3.', state: 'length 3' },
        { note: 'At (5,4): e = e, take e and go diagonal. Then k and g are skipped by stepping.', state: 'e' },
        { note: 'd = d, take it; then b = b, take it.', state: 'e d b → reversed "bde"' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subsequence', idea: 'List all 2ⁿ subsequences of s, keep the longest that is also a subsequence of t.', code: java`
// 2^n subsequences × O(m) check`, tc: 'O(2ⁿ · m)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Length table, then walk back', idea: 'Fill dp[i][j] as in LCS, then from (n, m): equal letters → take and move diagonally; else move up if dp[i−1][j] ≥ dp[i][j−1], otherwise left.', gain: 'The table is built once in O(n·m); the walk back is O(n + m).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int n = s.length(), m = t.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= m; j++)
                dp[i][j] = s.charAt(i - 1) == t.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        StringBuilder sb = new StringBuilder();
        int i = n, j = m;
        while (i > 0 && j > 0) {
            if (s.charAt(i - 1) == t.charAt(j - 1)) { sb.append(s.charAt(i - 1)); i--; j--; }
            else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
            else j--;
        }
        System.out.println(sb.length() == 0 ? "-" : sb.reverse().toString());
    }
}`), tc: 'O(n · m)', sc: 'O(n · m)', why: 'The walk back needs the whole table, so it cannot be squeezed to one row.' },
    ],
    edgeCases: ['No shared letter: print "-".', 'Ties between up and left decide which LCS you get; fix a rule and keep it.', 'Identical strings: the LCS is the string itself.'],
    related: ['a2z-lcs', 'a2z-shortest-common-supersequence', 'a2z-print-lis'],
  },
  {
    id: 'a2z-longest-common-substring',
    gist: `Find the length of the longest piece that appears unbroken in both strings. ${TWO}`,
    example: '"abcjklp" and "acjkp" → 3 ("cjk").',
    intuition: 'A substring must be contiguous, so a match can only extend the match that ended one letter earlier in both strings. Let dp[i][j] be the length of the common piece ending exactly at s[i−1] and t[j−1]: it is dp[i−1][j−1] + 1 when the letters match and 0 otherwise. The answer is the largest value anywhere in the table, not the corner.',
    pattern: { name: 'Ending-here DP on two strings', signals: ['"Substring" (contiguous), not subsequence', 'Two strings'] },
    viz: 'lcs',
    dryRun: {
      input: 's = "abcjklp", t = "acjkp"',
      steps: [
        { note: 'c matches c: dp = 1.', state: 'run "c"' },
        { note: 'j matches j right after: dp = 2; k after that: dp = 3.', state: 'run "cjk", best 3' },
        { note: 'l vs p breaks the run back to 0.', state: 'best 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair of start points', idea: 'For each i in s and j in t, extend while the letters keep matching.', code: java`
// O(n · m · min(n, m))`, tc: 'O(n · m · L)', sc: 'O(1)', why: 'Repeats the same comparisons from many starts.' },
      { level: 'better', name: 'Full ending-here table', idea: 'dp[i][j] = dp[i−1][j−1] + 1 on a match, else 0; track the maximum.', code: java`
// int[][] dp = new int[n + 1][m + 1]`, tc: 'O(n · m)', sc: 'O(n · m)', why: 'Each cell is O(1).', gain: 'Every run is extended from the cell before instead of rescanned.' },
      { level: 'optimal', name: 'One row', idea: 'Each cell needs only the previous row’s diagonal, so keep two rows.', gain: 'Space drops to O(m).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int n = s.length(), m = t.length(), best = 0;
        int[] prev = new int[m + 1], cur = new int[m + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++) {
                cur[j] = s.charAt(i - 1) == t.charAt(j - 1) ? prev[j - 1] + 1 : 0;
                best = Math.max(best, cur[j]);
            }
            int[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(best);
    }
}`), tc: 'O(n · m)', sc: 'O(m)', why: 'Two rows of length m + 1.' },
    ],
    edgeCases: ['A mismatch resets to 0, unlike LCS, which keeps the best so far.', 'The answer is the maximum over the table, not dp[n][m].', 'No shared letter: 0.'],
    related: ['a2z-lcs', 'a2z-print-lcs', 'a2z-longest-substring-no-repeat'],
  },
  {
    id: 'a2z-longest-palindromic-subsequence',
    gist: 'Find the length of the longest subsequence of a string that reads the same both ways. Input: one string of lowercase letters (up to 1000).',
    example: '"bbbab" → 4 ("bbbb"). "cbbd" → 2.',
    intuition: 'A palindromic subsequence of s is a sequence you can pick out of s going forwards and also out of reverse(s) going forwards. So it is exactly a common subsequence of s and its reverse, and the longest one is their LCS.',
    pattern: { name: 'Reduce to LCS with the reverse', signals: ['Palindrome + subsequence', 'One string'] },
    viz: 'lcs',
    dryRun: {
      input: '"bbbab"',
      steps: [
        { note: 'Reverse: "babbb".', state: 's = bbbab, r = babbb' },
        { note: 'LCS of the two: "bbbb".', state: 'length 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsequences', idea: 'Check every subsequence for being a palindrome.', code: java`
// 2^n subsequences`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'LCS table with the reverse', idea: 'Build the n × n LCS table of s and reverse(s).', code: java`
// int[][] dp = new int[n + 1][n + 1]`, tc: 'O(n²)', sc: 'O(n²)', why: 'Standard LCS.', gain: 'Polynomial.' },
      { level: 'optimal', name: 'LCS with two rows', idea: 'Same recurrence, keeping only the previous row.', gain: 'Space O(n).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        String r = new StringBuilder(s).reverse().toString();
        int n = s.length();
        int[] prev = new int[n + 1], cur = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j++)
                cur[j] = s.charAt(i - 1) == r.charAt(j - 1) ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
            int[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(prev[n]);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'n² cells, two rows kept.' },
    ],
    edgeCases: ['Any single letter is a palindrome, so the answer is at least 1 for a non-empty string.', 'All letters equal: the answer is n.', 'Subsequence, not substring: letters may be skipped.'],
    related: ['a2z-lcs', 'a2z-min-insertions-palindrome', 'a2z-palindrome-partitioning-ii'],
  },
  {
    id: 'a2z-min-insertions-palindrome',
    gist: 'Find the fewest letters to insert anywhere in a string to make it a palindrome. Input: one string of lowercase letters (up to 1000).',
    example: '"mbadm" → 2 (to "mbdadbm"). "leetcode" → 5.',
    intuition: 'Keep the longest palindromic subsequence as it is; every other letter needs a mirror partner inserted on the other side. So the answer is n minus the longest palindromic subsequence, which is the LCS of s and its reverse.',
    pattern: { name: 'Length minus longest palindromic subsequence', signals: ['Fewest insertions or deletions to reach a palindrome'] },
    viz: 'lcs',
    dryRun: {
      input: '"mbadm"',
      steps: [
        { note: 'Longest palindromic subsequence: "mam" (or "mbm"), length 3.', state: 'LPS = 3' },
        { note: 'The other 2 letters each need a partner.', state: '5 − 3 = 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion on the ends', idea: 'If s[i] = s[j] solve the inside; otherwise 1 + min(drop left, drop right).', code: java`
// f(i, j) without memo: exponential`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Same ranges are solved again and again.' },
      { level: 'better', name: 'Memoised interval DP', idea: 'Cache f(i, j).', code: java`
// int[][] memo = new int[n][n]`, tc: 'O(n²)', sc: 'O(n²)', why: 'n² ranges.', gain: 'Each range once.' },
      { level: 'optimal', name: 'n − LCS(s, reverse) in one row', idea: 'Compute the longest palindromic subsequence with a rolling LCS row and subtract.', gain: 'O(n) space, and it reuses LCS directly.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        String r = new StringBuilder(s).reverse().toString();
        int n = s.length();
        int[] prev = new int[n + 1], cur = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j++)
                cur[j] = s.charAt(i - 1) == r.charAt(j - 1) ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
            int[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(n - prev[n]);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'One LCS of length-n strings.' },
    ],
    edgeCases: ['Already a palindrome: 0.', 'The same number also answers "fewest deletions to make a palindrome".', 'One letter: 0.'],
    related: ['a2z-longest-palindromic-subsequence', 'a2z-lcs', 'a2z-delete-operation'],
  },
  {
    id: 'a2z-delete-operation',
    gist: `Find the fewest single-letter deletions (from either string) that make two strings equal. ${TWO}`,
    example: '"sea" and "eat" → 2 (delete s and t, leaving "ea").',
    intuition: 'Whatever survives in both is a common subsequence, and we want to keep as much as possible: the LCS. Every other letter in each string is deleted, so the answer is n + m − 2 × LCS.',
    pattern: { name: 'Deletions from LCS', signals: ['Make two strings equal by deleting only'] },
    viz: 'lcs',
    dryRun: {
      input: '"sea", "eat"',
      steps: [
        { note: 'LCS is "ea", length 2.', state: 'LCS = 2' },
        { note: 'Delete 3 − 2 from the first and 3 − 2 from the second.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'At each pair of positions, match if equal, else delete from one side and recurse.', code: java`
// exponential without memo`, tc: 'O(2^(n+m))', sc: 'O(n + m)', why: 'Overlapping subproblems.' },
      { level: 'optimal', name: 'n + m − 2·LCS with one row', idea: 'Rolling LCS row, then the formula.', gain: 'O(n·m) time, O(m) space.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int n = s.length(), m = t.length();
        int[] prev = new int[m + 1], cur = new int[m + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++)
                cur[j] = s.charAt(i - 1) == t.charAt(j - 1) ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
            int[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(n + m - 2 * prev[m]);
    }
}`), tc: 'O(n · m)', sc: 'O(m)', why: 'One LCS.' },
    ],
    edgeCases: ['Equal strings: 0.', 'No shared letter: n + m.', 'If inserts were also allowed, the answer would be the same number.'],
    related: ['a2z-lcs', 'a2z-edit-distance', 'a2z-min-insertions-palindrome'],
  },
  {
    id: 'a2z-shortest-common-supersequence',
    gist: `Build the shortest string that contains both strings as subsequences. Several may exist; this lesson prints the one made by walking the LCS table back from the end: equal letters are written once; otherwise write the first string’s letter when stepping up keeps the LCS length (dp[i−1][j] ≥ dp[i][j−1]), else the second string’s letter; then add what is left. ${TWO}`,
    example: '"abac" and "cab" → length 5, e.g. "cabac".',
    intuition: 'Letters in the LCS can be shared; every other letter of either string must appear on its own. So the length is n + m − LCS, and the string itself comes from retracing the LCS table: a diagonal step writes one shared letter, a step up writes s’s letter, a step left writes t’s letter.',
    pattern: { name: 'Merge two strings along their LCS', signals: ['Shortest string containing both', 'Answer needs the actual string'] },
    viz: 'lcs',
    dryRun: {
      input: '"abac", "cab"',
      steps: [
        { note: 'LCS = "ab", length 2, so the result has 4 + 3 − 2 = 5 letters.', state: 'length 5' },
        { note: 'Walk back from (4,3): c vs b differ; up keeps length, write c.', state: 'c' },
        { note: 'Continue: write shared b and a, then leftovers.', state: 'reversed → "cabac"' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Grow candidates by length', idea: 'Try strings of increasing length made of the two strings’ letters until one contains both.', code: java`
// exponential`, tc: 'Exponential', sc: 'Large', why: 'Too many candidates.' },
      { level: 'optimal', name: 'LCS table and merge walk', idea: 'Fill the LCS table, then walk back writing letters as described, and reverse.', gain: 'O(n·m) total, and the shortest length is guaranteed by the LCS.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int n = s.length(), m = t.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= m; j++)
                dp[i][j] = s.charAt(i - 1) == t.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        StringBuilder sb = new StringBuilder();
        int i = n, j = m;
        while (i > 0 && j > 0) {
            if (s.charAt(i - 1) == t.charAt(j - 1)) { sb.append(s.charAt(i - 1)); i--; j--; }
            else if (dp[i - 1][j] >= dp[i][j - 1]) { sb.append(s.charAt(i - 1)); i--; }
            else { sb.append(t.charAt(j - 1)); j--; }
        }
        while (i > 0) sb.append(s.charAt(--i));
        while (j > 0) sb.append(t.charAt(--j));
        System.out.println(sb.reverse());
    }
}`), tc: 'O(n · m)', sc: 'O(n · m)', why: 'The walk needs the full table.' },
    ],
    edgeCases: ['One string inside the other as a subsequence: the answer is the longer one.', 'No shared letters: just s followed by t (in some interleaving).', 'Do not forget the leftovers once one string runs out.'],
    related: ['a2z-print-lcs', 'a2z-lcs', 'a2z-delete-operation'],
  },
  {
    id: 'a2z-distinct-subsequences',
    gist: 'Count the ways to pick the letters of t, in order, out of s (different sets of positions count separately), modulo 1 000 000 007. Input: s on line 1 and t on line 2 (lowercase letters, up to 1000 each).',
    example: 's = "rabbbit", t = "rabbit" → 3 (any one of the three b’s can be skipped).',
    intuition: 'Look at the last letters. If s’s last letter is not t’s last letter, it cannot be used: the count is the same as without it. If they match, either use it for t’s last letter (count ways for the shorter s and shorter t) or skip it (shorter s, same t). Those two cases never overlap, so add them.',
    pattern: { name: 'Count matchings with a take-or-skip DP', signals: ['"Number of ways" t appears in s', 'Order matters, gaps allowed'] },
    viz: 'lcs',
    dryRun: {
      input: 's = "babgbag", t = "bag"',
      steps: [
        { note: 'Empty t can be formed one way from any prefix: dp[·][0] = 1.', state: 'base' },
        { note: 'Each b in s adds the ways for t = "" to the count for "b"; each a adds the "b" count to "ba".', state: 'b: 3, ba: 4 after "babgba"' },
        { note: 'The final g adds the "ba" count to "bag" on top of the earlier g’s ways.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'f(i, j) = f(i−1, j) + (s[i] = t[j] ? f(i−1, j−1) : 0), without caching.', code: java`
// exponential`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Recomputes the same (i, j) many times.' },
      { level: 'better', name: '2D table', idea: 'dp[i][j] for prefixes, filled row by row.', code: java`
// long[][] dp = new long[n + 1][m + 1]`, tc: 'O(n · m)', sc: 'O(n · m)', why: 'Each cell O(1).', gain: 'Polynomial.' },
      { level: 'optimal', name: 'One row, right to left', idea: 'dp[j] += dp[j−1] when s[i] = t[j], scanning j from the end so dp[j−1] is still the old value.', gain: 'O(m) space.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        final long MOD = 1_000_000_007L;
        int m = t.length();
        long[] dp = new long[m + 1];
        dp[0] = 1;
        for (int i = 0; i < s.length(); i++)
            for (int j = m; j >= 1; j--)
                if (s.charAt(i) == t.charAt(j - 1)) dp[j] = (dp[j] + dp[j - 1]) % MOD;
        System.out.println(dp[m]);
    }
}`), tc: 'O(n · m)', sc: 'O(m)', why: 'One pass over s, one sweep of t per letter.' },
    ],
    edgeCases: ['t longer than s: 0.', 'Scan j backwards in the one-row version, or a letter gets used twice.', 'Counts grow fast: reduce modulo as you go.'],
    related: ['a2z-count-subseq-sum-k', 'a2z-lcs', 'a2z-edit-distance'],
  },
  {
    id: 'a2z-edit-distance',
    gist: `Find the fewest single-letter inserts, deletes and replaces that turn the first string into the second. Input: the first string on line 1 and the second on line 2 (lowercase letters, up to 500 each; either may be empty).`,
    example: '"horse" → "ros": 3 (replace h with r, delete r, delete e).',
    intuition: 'Compare the last letters. If they match, nothing to do for them: solve the shorter prefixes. If not, the last operation fixed them somehow: replace (both shrink), delete from the first (first shrinks), or insert into the first (second shrinks). Take the cheapest plus 1. Empty prefixes are the base: turning i letters into nothing takes i deletes.',
    pattern: { name: 'Two-string DP with three moves', signals: ['Insert, delete, replace', 'Fewest operations between two strings'] },
    viz: 'lcs',
    dryRun: {
      input: '"horse", "ros"',
      steps: [
        { note: 'Row 0 is 0..3, column 0 is 0..5 (all inserts or all deletes).', state: 'base' },
        { note: 'h vs r: replace (1). o vs o: copy the diagonal.', state: 'dp[2][2] = 1' },
        { note: 'Finish the table; the corner is 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Plain recursion', idea: 'Try all three operations at every mismatch.', code: java`
// 3^(n+m) calls`, tc: 'O(3^(n+m))', sc: 'O(n + m)', why: 'Exponential.' },
      { level: 'better', name: 'Full table', idea: 'dp[i][j] = dp[i−1][j−1] if letters match, else 1 + min(dp[i−1][j−1], dp[i−1][j], dp[i][j−1]).', code: java`
// int[][] dp = new int[n + 1][m + 1]`, tc: 'O(n · m)', sc: 'O(n · m)', why: 'Each cell O(1).', gain: 'Polynomial.' },
      { level: 'optimal', name: 'Two rows', idea: 'Same recurrence; each row only needs the one above.', gain: 'O(m) space.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine(), b = br.readLine();
        a = a == null ? "" : a.trim();
        b = b == null ? "" : b.trim();
        int n = a.length(), m = b.length();
        int[] prev = new int[m + 1], cur = new int[m + 1];
        for (int j = 0; j <= m; j++) prev[j] = j;
        for (int i = 1; i <= n; i++) {
            cur[0] = i;
            for (int j = 1; j <= m; j++)
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1) ? prev[j - 1]
                    : 1 + Math.min(prev[j - 1], Math.min(prev[j], cur[j - 1]));
            int[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(prev[m]);
    }
}`), tc: 'O(n · m)', sc: 'O(m)', why: 'n · m cells, two rows kept.' },
    ],
    edgeCases: ['One string empty: the answer is the other’s length.', 'Equal strings: 0.', 'Remember to set cur[0] = i on every row.'],
    related: ['a2z-lcs', 'a2z-delete-operation', 'a2z-wildcard-matching'],
  },
];
