import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Striver A2Z, DP: LIS variants and partition DP. */
export const A2Z_DP_F: Lesson[] = [
  {
    id: 'a2z-longest-string-chain',
    gist: 'A word is a predecessor of another if inserting exactly one letter anywhere turns it into the other. Find the longest chain of words from the list where each is a predecessor of the next. Input: n, then the n words separated by spaces or new lines (n up to 1000, words up to 16 lowercase letters).',
    example: 'a b ba bca bda bdca → 4 (a → ba → bda → bdca).',
    intuition: 'A chain only ever grows in length, so sort the words by length and treat it as an LIS where "a comes before b" means "a is b with one letter removed". Rather than test every earlier word, delete each letter of the current word in turn and look the result up in a map of best chain lengths.',
    pattern: { name: 'LIS over a sorted order with a custom link', signals: ['Chain where each step adds one item', 'Sort by size first'] },
    dryRun: {
      input: 'a b ba bca bda bdca',
      steps: [
        { note: 'Length 1: a = 1, b = 1.', state: 'a 1, b 1' },
        { note: 'ba: removing a letter gives a or b → 2. bca → ba or ca → 3; bda → ba → 3.', state: 'ba 2, bca 3, bda 3' },
        { note: 'bdca: removing c gives bda (3) → 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Pairwise LIS', idea: 'Sort by length; for each pair check the "one letter added" rule in O(L).', code: java`
// n² pairs × L`, tc: 'O(n² · L)', sc: 'O(n)', why: 'Fine at n = 1000, but most pairs cannot link.' },
      { level: 'optimal', name: 'Delete one letter and look up', idea: 'best[w] = 1 + max best[w with one letter removed] over all L removals, processing words by length.', gain: 'Only real predecessors are visited: L lookups per word.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StreamTokenizer st = new StreamTokenizer(br);
        st.nextToken();
        int n = (int) st.nval;
        String[] w = new String[n];
        for (int i = 0; i < n; i++) { st.nextToken(); w[i] = st.sval; }
        Arrays.sort(w, (a, b) -> a.length() - b.length());
        HashMap<String, Integer> best = new HashMap<>();
        int ans = 0;
        for (String s : w) {
            int b = 1;
            for (int i = 0; i < s.length(); i++) {
                Integer p = best.get(s.substring(0, i) + s.substring(i + 1));
                if (p != null) b = Math.max(b, p + 1);
            }
            best.merge(s, b, Math::max);
            ans = Math.max(ans, b);
        }
        System.out.println(ans);
    }
}`), tc: 'O(n · L²)', sc: 'O(n · L)', why: 'L deletions per word, each building a string of length L.' },
    ],
    edgeCases: ['Equal-length words can never link.', 'Duplicates in the list do not lengthen a chain.', 'Order inside the list does not matter: you may pick words in any order.'],
    related: ['a2z-print-lis', 'a2z-largest-divisible-subset', 'a2z-word-ladder'],
  },
  {
    id: 'a2z-longest-bitonic',
    gist: 'Find the longest subsequence that first strictly rises and then strictly falls. In this lesson either part may be empty, so a purely rising or purely falling run also counts. Input: n, then n numbers (n up to 2000).',
    example: '1 11 2 10 4 5 2 1 → 6 (1 2 10 4 2 1).',
    intuition: 'Every bitonic sequence has a peak. The best one through a given peak is the longest rising run ending at it plus the longest falling run starting at it, minus 1 for counting the peak twice. Compute LIS from the left and LIS from the right (that is, the falling part), then take the best peak.',
    pattern: { name: 'LIS from both ends', signals: ['Rise then fall', 'Combine a prefix answer and a suffix answer at each index'] },
    dryRun: {
      input: '1 11 2 10 4 5 2 1',
      steps: [
        { note: 'Rising ending here: 1 2 2 3 3 4 2 1.', state: 'left' },
        { note: 'Falling starting here: 1 5 2 4 3 3 2 1.', state: 'right' },
        { note: 'Peak 10: 3 + 4 − 1 = 6.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subsequence', idea: 'Check each subset for the rise-then-fall shape.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Two LIS passes', idea: 'left[i] = LIS ending at i; right[i] = longest strictly falling run starting at i; answer = max(left[i] + right[i] − 1).', gain: 'Each index is a peak candidate, scored in O(1) after two O(n²) passes.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], left = new int[n], right = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++) {
            left[i] = 1;
            for (int j = 0; j < i; j++) if (a[j] < a[i]) left[i] = Math.max(left[i], left[j] + 1);
        }
        for (int i = n - 1; i >= 0; i--) {
            right[i] = 1;
            for (int j = n - 1; j > i; j--) if (a[j] < a[i]) right[i] = Math.max(right[i], right[j] + 1);
        }
        int best = 0;
        for (int i = 0; i < n; i++) best = Math.max(best, left[i] + right[i] - 1);
        System.out.println(best);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Two quadratic passes (each can be O(n log n) with the tails method).' },
    ],
    edgeCases: ['Strictly: equal neighbours cannot both be used on one side.', 'Some versions demand both parts be non-empty; check which one you are asked.', 'One element: 1.'],
    related: ['a2z-print-lis', 'a2z-number-of-lis', 'a2z-trapping-rain-water'],
  },
  {
    id: 'a2z-number-of-lis',
    gist: 'Count how many longest strictly increasing subsequences an array has (different index sets count separately). Input: n, then n numbers (n up to 2000).',
    example: '1 3 5 4 7 → 2 (1 3 5 7 and 1 3 4 7). 2 2 2 2 2 → 5.',
    intuition: 'Next to each LIS length, carry a count. For index i, look at every j before it with a smaller value. If j gives a longer run, the count resets to j’s count; if it ties the best so far, j’s count is added. At the end, add the counts of every index whose length is the overall best.',
    pattern: { name: 'DP carrying lengths and counts', signals: ['"How many" optimal answers', 'LIS-shaped'] },
    dryRun: {
      input: '1 3 5 4 7',
      steps: [
        { note: 'len 1 2 3 3; cnt 1 1 1 1 (4 extends 3 like 5 does).', state: 'len 1 2 3 3, cnt 1 1 1 1' },
        { note: '7: from 5 gives 4 (count 1), from 4 also 4 → add 1.', state: 'len 4, cnt 2' },
        { note: 'Best length 4 occurs once with count 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Enumerate subsets', idea: 'Find the LIS length, then count subsets of that length that are increasing.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Length and count arrays', idea: 'len[i], cnt[i] from all j < i with a[j] < a[i], as described.', gain: 'Polynomial.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], len = new int[n];
        long[] cnt = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int best = 0;
        for (int i = 0; i < n; i++) {
            len[i] = 1; cnt[i] = 1;
            for (int j = 0; j < i; j++) {
                if (a[j] >= a[i]) continue;
                if (len[j] + 1 > len[i]) { len[i] = len[j] + 1; cnt[i] = cnt[j]; }
                else if (len[j] + 1 == len[i]) cnt[i] += cnt[j];
            }
            best = Math.max(best, len[i]);
        }
        long total = 0;
        for (int i = 0; i < n; i++) if (len[i] == best) total += cnt[i];
        System.out.println(total);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'All pairs.' },
    ],
    edgeCases: ['All equal: every single element is an LIS, so the answer is n.', 'Add counts of all indices with the best length, not just the last one.', 'Counts can be large; use long.'],
    related: ['a2z-print-lis', 'a2z-longest-bitonic', 'a2z-count-subseq-sum-k'],
  },
  {
    id: 'a2z-mcm',
    gist: 'A chain of matrices has dimensions d[0]×d[1], d[1]×d[2], …, d[n−2]×d[n−1]. Multiplying a p×q matrix by a q×r one costs p·q·r. Find the cheapest way to bracket the whole product. Input: n, then the n dimensions (n up to 100, each up to 500).',
    example: 'dims 10 30 5 60 → 4500: (A·B)·C costs 10·30·5 + 10·5·60.',
    intuition: 'Some product is done last; it splits the chain at some k into a left part and a right part, each bracketed as cheaply as possible on its own. So cost(i, j) = min over k of cost(i, k) + cost(k+1, j) + d[i−1]·d[k]·d[j]. Short ranges first, long ranges built from them.',
    pattern: { name: 'Interval DP: choose the last split', signals: ['Order of combining a sequence', 'Cost depends on the two parts'] },
    viz: 'lcs',
    dryRun: {
      input: '10 30 5 60',
      steps: [
        { note: 'Pairs: A·B = 1500, B·C = 9000.', state: 'cost(1,2) 1500, cost(2,3) 9000' },
        { note: 'Whole chain, split after A: 9000 + 10·30·60 = 27000. Split after B: 1500 + 10·5·60 = 4500.', state: 'min 4500' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every bracketing', idea: 'Recurse over every split without memo.', code: java`
// Catalan number of bracketings`, tc: 'Exponential', sc: 'O(n)', why: 'Same ranges solved again and again.' },
      { level: 'better', name: 'Memoised recursion', idea: 'Cache cost(i, j).', code: java`
// long[][] memo`, tc: 'O(n³)', sc: 'O(n²)', why: 'n² ranges × n splits.', gain: 'Each range once.' },
      { level: 'optimal', name: 'Bottom-up by range length', idea: 'Fill dp for length 2, 3, …, n − 1 so every smaller range is ready.', gain: 'No recursion, same O(n³).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] d = new long[n];
        for (int i = 0; i < n; i++) d[i] = ni();
        long[][] dp = new long[n][n];
        for (int len = 2; len < n; len++)
            for (int i = 1; i + len - 1 < n; i++) {
                int j = i + len - 1;
                dp[i][j] = Long.MAX_VALUE;
                for (int k = i; k < j; k++)
                    dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k + 1][j] + d[i - 1] * d[k] * d[j]);
            }
        System.out.println(n <= 2 ? 0 : dp[1][n - 1]);
    }
}`), tc: 'O(n³)', sc: 'O(n²)', why: 'n² ranges, n splits each.' },
    ],
    edgeCases: ['One matrix (n = 2): cost 0.', 'Matrix i is d[i−1] × d[i], so indices start at 1.', 'Fill by length, not by i, so sub-ranges are ready.'],
    related: ['a2z-cut-stick', 'a2z-burst-balloons', 'a2z-boolean-parenthesization'],
  },
  {
    id: 'a2z-cut-stick',
    gist: 'A stick of length n must be cut at given positions, in any order you choose. Each cut costs the length of the piece being cut. Find the smallest total cost. Input: n and m, then the m cut positions (n up to 10⁶, m up to 100).',
    example: 'n = 7, cuts 1 3 4 5 → 16 (for example 3, 5, 1, 4 costs 7 + 4 + 3 + 2).',
    intuition: 'Sort the cuts and add 0 and n as fake ends. Between two neighbours in this list, some cut is made first; it costs the full length of that piece and splits the job into two independent smaller jobs. That is the same shape as matrix chain: choose which cut comes first in each range.',
    pattern: { name: 'Interval DP: choose the first cut', signals: ['Order of operations matters', 'Each operation splits the problem in two'] },
    viz: 'lcs',
    dryRun: {
      input: 'n = 7, cuts 1 3 4 5',
      steps: [
        { note: 'Points: 0 1 3 4 5 7.', state: 'six points' },
        { note: 'Cutting 3 first costs 7, leaving [0,3] with cut 1 and [3,7] with cuts 4, 5.', state: '7 + ...' },
        { note: 'Best over all first cuts: 16.', state: '16' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every order of cuts', idea: 'Try all m! orders.', code: java`
// m! orders`, tc: 'O(m! · m)', sc: 'O(m)', why: 'Factorial.' },
      { level: 'optimal', name: 'Interval DP over sorted cuts', idea: 'dp[i][j] = (p[j] − p[i]) + min over k between i and j of dp[i][k] + dp[k][j], for neighbours i < k < j in the point list.', gain: 'O(m³) instead of m!.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long[] p = new long[m + 2];
        for (int i = 1; i <= m; i++) p[i] = ni();
        p[m + 1] = n;
        Arrays.sort(p, 1, m + 1);
        long[][] dp = new long[m + 2][m + 2];
        for (int len = 2; len <= m + 1; len++)
            for (int i = 0; i + len <= m + 1; i++) {
                int j = i + len;
                long best = Long.MAX_VALUE;
                for (int k = i + 1; k < j; k++) best = Math.min(best, dp[i][k] + dp[k][j]);
                dp[i][j] = best + p[j] - p[i];
            }
        System.out.println(dp[0][m + 1]);
    }
}`), tc: 'O(m³)', sc: 'O(m²)', why: 'm² ranges, m choices each.' },
    ],
    edgeCases: ['Sort the cuts first: input order means nothing.', 'A range with no cut inside costs 0.', 'Costs can reach about 10⁸: use long to be safe.'],
    related: ['a2z-mcm', 'a2z-burst-balloons', 'a2z-palindrome-partitioning-ii'],
  },
  {
    id: 'a2z-burst-balloons',
    gist: 'Balloons in a row carry numbers. Bursting balloon i earns left × i × right, using its current neighbours (a missing neighbour counts as 1), and then the neighbours become adjacent. Burst all of them for the most coins. Input: n, then n numbers (n up to 300, values up to 100).',
    example: '3 1 5 8 → 167.',
    intuition: 'Thinking about the first balloon to burst fails, because it changes everyone’s neighbours. Think about the last balloon in a range instead: when it bursts, everything else inside the range is already gone, so its neighbours are exactly the range’s two outside walls. The two sides are then independent subproblems.',
    pattern: { name: 'Interval DP: choose the last item', signals: ['Removing an item changes neighbours', 'Value depends on neighbours at removal time'] },
    viz: 'lcs',
    dryRun: {
      input: '3 1 5 8 (with walls 1 on each side)',
      steps: [
        { note: 'Pad: 1 3 1 5 8 1.', state: 'walls added' },
        { note: 'If 8 is last overall: 1 · 8 · 1 = 8 plus the best for 3 1 5 between wall 1 and 8.', state: 'best of 3 1 5 with walls 1, 8 = 159' },
        { note: '159 + 8.', state: '167' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every burst order', idea: 'Try all n! orders.', code: java`
// n! orders`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Factorial.' },
      { level: 'optimal', name: 'Last balloon in each range', idea: 'dp[l][r] = max over k in (l, r) of dp[l][k] + dp[k][r] + v[l]·v[k]·v[r], with v padded by 1s and l, r exclusive walls.', gain: 'O(n³) instead of n!.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] v = new int[n + 2];
        v[0] = 1; v[n + 1] = 1;
        for (int i = 1; i <= n; i++) v[i] = ni();
        long[][] dp = new long[n + 2][n + 2];
        for (int len = 2; len <= n + 1; len++)
            for (int l = 0; l + len <= n + 1; l++) {
                int r = l + len;
                for (int k = l + 1; k < r; k++)
                    dp[l][r] = Math.max(dp[l][r], dp[l][k] + dp[k][r] + (long) v[l] * v[k] * v[r]);
            }
        System.out.println(dp[0][n + 1]);
    }
}`), tc: 'O(n³)', sc: 'O(n²)', why: 'n² ranges, n choices of the last balloon.' },
    ],
    edgeCases: ['Pad with 1 on both sides; the walls are never burst.', 'Ranges are exclusive of l and r.', 'A 0 balloon still has to be burst; it earns 0.'],
    related: ['a2z-mcm', 'a2z-cut-stick', 'a2z-boolean-parenthesization'],
  },
  {
    id: 'a2z-boolean-parenthesization',
    gist: 'An expression alternates T or F with operators & (and), | (or) and ^ (xor), such as T|F&T. Count the ways to fully bracket it so that it evaluates to true, modulo 1 000 000 007. Input: the expression on one line (up to 199 characters).',
    example: 'T|T&F^T → 4.',
    intuition: 'Some operator is applied last; it splits the expression into a left and right part. For that split, the number of true results depends on the operator and on how many ways each side can be true and false. So count both: T(i, j) and F(i, j) for every range of symbols, built from shorter ranges.',
    pattern: { name: 'Interval DP with true and false counts', signals: ['Ways to bracket an expression', 'Result depends on both outcomes of each side'] },
    viz: 'lcs',
    dryRun: {
      input: 'T^F|F',
      steps: [
        { note: 'Single symbols: T is (1 true, 0 false), F is (0, 1).', state: 'base' },
        { note: 'Last operator |: left T^F is true 1 way, right F false 1 way → 1 true.', state: '(T^F)|F → 1' },
        { note: 'Last operator ^: left T true, right F|F false → 1 true.', state: 'T^(F|F) → 1, total 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over the last operator', idea: 'Return (ways true, ways false) for a range without caching.', code: java`
// exponential`, tc: 'Exponential', sc: 'O(n)', why: 'Overlapping ranges.' },
      { level: 'optimal', name: 'Bottom-up true/false tables', idea: 'For each range and each operator k inside it: & adds lt·rt to true; | adds lt·rt + lt·rf + lf·rt; ^ adds lt·rf + lf·rt. False is total − true.', gain: 'Each range is solved once: O(m³) for m symbols.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        final long MOD = 1_000_000_007L;
        int m = (s.length() + 1) / 2;
        long[][] t = new long[m][m], f = new long[m][m];
        for (int i = 0; i < m; i++) { if (s.charAt(2 * i) == 'T') t[i][i] = 1; else f[i][i] = 1; }
        for (int len = 2; len <= m; len++)
            for (int i = 0; i + len - 1 < m; i++) {
                int j = i + len - 1;
                for (int k = i; k < j; k++) {
                    char op = s.charAt(2 * k + 1);
                    long lt = t[i][k], lf = f[i][k], rt = t[k + 1][j], rf = f[k + 1][j];
                    long all = (lt + lf) % MOD * ((rt + rf) % MOD) % MOD;
                    long tr;
                    if (op == '&') tr = lt * rt % MOD;
                    else if (op == '|') tr = (lt * rt + lt * rf + lf * rt) % MOD;
                    else tr = (lt * rf + lf * rt) % MOD;
                    t[i][j] = (t[i][j] + tr) % MOD;
                    f[i][j] = (f[i][j] + all - tr + MOD) % MOD;
                }
            }
        System.out.println(t[0][m - 1]);
    }
}`), tc: 'O(m³)', sc: 'O(m²)', why: 'm² ranges, m operators each.' },
    ],
    edgeCases: ['A single T is 1 way; a single F is 0.', 'Symbols sit at even positions, operators at odd ones.', 'Keep false counts too: | and ^ need them.'],
    related: ['a2z-mcm', 'a2z-burst-balloons', 'a2z-expression-add-operators'],
  },
  {
    id: 'a2z-palindrome-partitioning-ii',
    gist: 'Cut a string into pieces that are all palindromes, using as few cuts as possible. Input: one string of lowercase letters (up to 2000).',
    example: '"aab" → 1 ("aa" | "b"). "a" → 0.',
    intuition: 'Decide where the first piece ends. If s[i..j] is a palindrome, the rest from j + 1 is a smaller version of the same problem. So cuts[i] = min over palindromic s[i..j] of 1 + cuts[j + 1]. A table of which ranges are palindromes, built from the inside out, makes each check O(1).',
    pattern: { name: 'Front partition DP with a palindrome table', signals: ['Split a string into valid pieces', 'Fewest pieces'] },
    dryRun: {
      input: '"aab"',
      steps: [
        { note: 'From index 2: "b" → 0 more cuts.', state: 'cuts[2] = 0' },
        { note: 'From 1: "a" then cuts[2] → 1.', state: 'cuts[1] = 1' },
        { note: 'From 0: "aa" is a palindrome, then cuts[2] → 1 cut.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion with palindrome checks', idea: 'Try every first piece, check it by scanning, recurse.', code: java`
// exponential`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Memo plus scanning checks', idea: 'Cache cuts[i], but check each piece by walking it.', code: java`
// O(n³)`, tc: 'O(n³)', sc: 'O(n)', why: 'n² pieces, each checked in O(n).', gain: 'Polynomial.' },
      { level: 'optimal', name: 'Palindrome table + DP', idea: 'pal[i][j] = s[i] = s[j] and (j − i < 2 or pal[i+1][j−1]); then cuts from the right.', gain: 'Each check O(1): O(n²) total.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length();
        boolean[][] pal = new boolean[n][n];
        int[] cuts = new int[n + 1];
        cuts[n] = -1;
        for (int i = n - 1; i >= 0; i--) {
            cuts[i] = Integer.MAX_VALUE;
            for (int j = i; j < n; j++) {
                if (s.charAt(i) == s.charAt(j) && (j - i < 2 || pal[i + 1][j - 1])) {
                    pal[i][j] = true;
                    cuts[i] = Math.min(cuts[i], 1 + cuts[j + 1]);
                }
            }
        }
        System.out.println(cuts[0]);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'n² palindrome checks, each O(1).' },
    ],
    edgeCases: ['A palindrome needs 0 cuts.', 'cuts[n] = −1 so the last piece adds no cut.', 'Fill i from the right so pal[i+1][…] is ready.'],
    related: ['a2z-longest-palindromic-subsequence', 'a2z-word-break', 'a2z-partition-max-sum'],
  },
];
