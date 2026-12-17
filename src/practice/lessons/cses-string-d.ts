import { java } from '../../content/util';
import type { Lesson } from './types';
import { SA_BUILD } from './cses-string-b';

const KASAI = java`
    static int[] lcpArray(char[] s, int[] sa) {
        int n = s.length;
        int[] rank = new int[n], lcp = new int[n];
        for (int i = 0; i < n; i++) rank[sa[i]] = i;
        int h = 0;
        for (int i = 0; i < n; i++) {
            if (rank[i] == 0) { h = 0; continue; }
            int j = sa[rank[i] - 1];
            while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;
            lcp[rank[i]] = h;
            if (h > 0) h--;
        }
        return lcp;
    }`;

export const STRING_D: Lesson[] = [
  {
    id: 'cses-1113',
    gist: 'Undo a Burrows–Wheeler transform: the original string (length up to 10^6) had # appended, all rotations were sorted, and the last column was kept. Recover the original.',
    example: 'cb#ab → babc',
    intuition:
      'Sorting the given last column gives the first column, because both hold the same characters. The key fact: the k-th occurrence of a letter in the first column and the k-th occurrence of that letter in the last column are the same character of the original string. So a stable sort of the last column tells you, for each row, which row continues the text one character later. Start at the row that begins with # and follow these links n times, reading the first-column character each time.',
    pattern: { name: 'Inverse BWT with the LF mapping', signals: ['Rotations sorted, last column given', 'Equal letters keep their relative order between columns', 'Linear rebuild with a stable counting sort'] },
    dryRun: {
      input: 'cb#ab',
      steps: [
        { note: 'Sorted rotations of babc#: #babc, abc#b, babc#, bc#ba, c#bab.', state: 'last column cb#ab' },
        { note: 'Stable sort of cb#ab: positions 2(#), 3(a), 1(b), 4(b), 0(c).', state: 'order = 2 3 1 4 0' },
        { note: 'Row 0 (#babc) → row 2 (babc#) → row 1 (abc#b) → row 3 (bc#ba) → row 4 (c#bab), reading first letters b, a, b, c.', state: 'babc' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Rebuild the table column by column',
        idea: 'Repeat n + 1 times: prepend the last column to the rows and sort. The row ending in # is the answer.',
        code: java`
String inverse(String t) {
    int n = t.length();
    String[] rows = new String[n];
    java.util.Arrays.fill(rows, "");
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) rows[i] = t.charAt(i) + rows[i];
        java.util.Arrays.sort(rows);
    }
    for (String r : rows) if (r.endsWith("#")) return r.substring(0, n - 1);
    return "";
}`,
        tc: 'O(n² log n · n)',
        sc: 'O(n²)',
        why: 'Only for tiny strings.',
      },
      {
        level: 'optimal',
        name: 'Stable counting sort, then follow links',
        idea: 'order[i] = position in the last column of the i-th smallest character, so the first column is F[i] = L[order[i]]. Row i continues in row order[i]; walk from row 0 and read first-column letters.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] t = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int m = t.length;
        int[] cnt = new int[28];
        for (char c : t) cnt[(c == '#' ? 0 : c - 'a' + 1) + 1]++;
        for (int i = 1; i < 28; i++) cnt[i] += cnt[i - 1];
        int[] order = new int[m];
        for (int i = 0; i < m; i++) order[cnt[t[i] == '#' ? 0 : t[i] - 'a' + 1]++] = i;
        StringBuilder sb = new StringBuilder(m);
        int p = 0;
        for (int k = 0; k < m - 1; k++) {
            p = order[p];
            sb.append(t[order[p]]);
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One counting sort over 27 symbols and one walk.',
        gain: 'The ordering of equal letters is shared by both columns, so no rotations are ever built.',
      },
    ],
    edgeCases: ['# must sort before every letter.', 'The sort must be stable; a plain sort of characters loses the matching.', 'The walk visits n characters, skipping the # row itself.'],
    related: ['cses-1110', 'cses-2105', '/t/sorting'],
  },
  {
    id: 'cses-2108',
    gist: 'Among the distinct substrings of a string (length up to 10^5), print the k-th smallest in sorted order.',
    example: 'babaacbaab, k = 10 → aba',
    intuition:
      'Walk the suffixes in sorted order. The prefixes of a suffix are in sorted order already (shorter first), and the ones it shares with the previous suffix (its LCP) were listed before. So suffix i adds exactly the prefixes of lengths lcp[i] + 1 up to its own length, in order, and they all come after everything earlier. Subtract these counts from k until k falls inside a suffix’s new block; the answer is that suffix’s prefix of length lcp[i] + k.',
    pattern: { name: 'k-th distinct substring with SA + LCP', signals: ['k-th smallest substring, duplicates removed', 'Distinct substrings grouped by suffix', 'Prefix sums over new-substring counts'] },
    dryRun: {
      input: 'babaacbaab, k = 10',
      steps: [
        { note: 'Suffix a… adds "a"; aab adds aa, aab; aacbaab adds aac … aacbaab (5).', state: 'k left 2' },
        { note: 'ab adds ab: k left 1.', state: '' },
        { note: 'abaacbaab: LCP 2 with ab, so its first new substring is aba.', state: 'aba' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Sorted set of substrings',
        idea: 'Insert every substring into a TreeSet and walk to the k-th.',
        code: java`
String kth(String s, long k) {
    java.util.TreeSet<String> set = new java.util.TreeSet<>();
    for (int i = 0; i < s.length(); i++)
        for (int j = i + 1; j <= s.length(); j++) set.add(s.substring(i, j));
    for (String t : set) if (--k == 0) return t;
    return "";
}`,
        tc: 'O(n³ log n)',
        sc: 'O(n³)',
        why: 'Fine for n = 50, useless for 10^5.',
      },
      {
        level: 'optimal',
        name: 'Count new prefixes per suffix',
        idea: 'For each sorted suffix, new = length − lcp; stop where k fits.',
        code: java`
import java.io.*;

public class Main {
${SA_BUILD}

${KASAI}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        long k = Long.parseLong(br.readLine().trim());
        int n = s.length;
        int[] sa = suffixArray(s);
        int[] lcp = lcpArray(s, sa);
        for (int i = 0; i < n; i++) {
            long fresh = n - sa[i] - lcp[i];
            if (k <= fresh) {
                System.out.println(new String(s, sa[i], (int) (lcp[i] + k)));
                return;
            }
            k -= fresh;
        }
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'The suffix array dominates; the scan is linear.',
        gain: 'Each suffix’s block of new substrings is counted in O(1).',
      },
    ],
    edgeCases: ['k can be about 5 · 10^9, so read it as long.', 'lcp[0] = 0, so the first suffix adds all its prefixes.', 'The answer length is lcp[i] + k, which fits in int once k ≤ fresh.'],
    related: ['cses-2109', 'cses-2105', '/t/binary-search'],
  },
  {
    id: 'cses-2109',
    gist: 'List every substring of a string (length up to 10^5) with repeats counted, sort the list, and print the k-th entry.',
    example: 'baabaa, k = 10 → ab',
    intuition:
      'Build the answer one letter at a time, like walking down a tree of prefixes. Keep the block of sorted suffixes that start with the current prefix P (length d). Each suffix in the block contributes (its length − d) substrings that start with P and are longer than P. For the next letter, try a, b, c, … in order: binary search the block for the suffixes whose next letter is that one, and add up their contributions with a prefix sum of suffix lengths. If k fits, append the letter; P itself then appears once per suffix in the new block, so either k lands on P or you subtract that and keep going.',
    pattern: { name: 'Descending the suffix array letter by letter', signals: ['k-th substring with multiplicity', 'Counts are sums of (suffix length − depth)', 'Binary search for each next letter'] },
    dryRun: {
      input: 'baabaa, k = 10',
      steps: [
        { note: 'Letter a: 4 suffixes start with a. Their substrings: a×4, aa×2, aab…, aba… = 14 ≥ 10.', state: 'P = a' },
        { note: '"a" itself takes 4 places: k = 6.', state: '' },
        { note: 'Next a: suffixes aa, aabaa give 1 + 4 = 5 < 6, so k = 1, try b.', state: '' },
        { note: 'Next b: suffix abaa, block size 1, k = 1 lands on ab.', state: 'ab' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Sort all n(n + 1)/2 substrings',
        idea: 'Put every substring in a list, sort, index.',
        code: java`
String kth(String s, int k) {
    java.util.List<String> all = new java.util.ArrayList<>();
    for (int i = 0; i < s.length(); i++)
        for (int j = i + 1; j <= s.length(); j++) all.add(s.substring(i, j));
    java.util.Collections.sort(all);
    return all.get(k - 1);
}`,
        tc: 'O(n³ log n)',
        sc: 'O(n³)',
        why: 'Only for short strings.',
      },
      {
        level: 'optimal',
        name: 'Letter-by-letter walk over the suffix array',
        idea: 'Keep [lo, hi) of suffixes with prefix P; prefix sums of suffix lengths give each letter’s total.',
        code: java`
import java.io.*;

public class Main {
${SA_BUILD}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        long k = Long.parseLong(br.readLine().trim());
        int n = s.length;
        int[] sa = suffixArray(s);
        long[] pre = new long[n + 1];
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + (n - sa[i]);
        int lo = 0, hi = n, d = 0;
        while (true) {
            while (lo < hi && n - sa[lo] == d) lo++;
            int start = lo;
            boolean moved = false;
            for (char c = 'a'; c <= 'z' && !moved; c++) {
                if (start >= hi || s[sa[start] + d] != c) continue;
                int a = start, b = hi;
                while (a < b) {
                    int mid = (a + b) >>> 1;
                    if (s[sa[mid] + d] <= c) a = mid + 1; else b = mid;
                }
                int end = a;
                long total = pre[end] - pre[start] - (long) d * (end - start);
                if (k <= total) {
                    lo = start; hi = end; d++;
                    if (k <= end - start) {
                        System.out.println(new String(s, sa[lo], d));
                        return;
                    }
                    k -= end - start;
                    moved = true;
                } else {
                    k -= total;
                    start = end;
                }
            }
        }
    }
}`,
        tc: 'O(n log n + |answer| · 26 · log n)',
        sc: 'O(n)',
        why: 'At most 10^5 letters, each with a few binary searches.',
        gain: 'Prefix sums give the size of a whole subtree of substrings in O(1).',
      },
    ],
    edgeCases: ['Suffixes exactly as long as P sort first in the block and add nothing, so skip them.', 'Totals reach about 5 · 10^9: use long.', 'Inside the block, the letter at depth d never decreases, which is what makes the binary search valid.'],
    related: ['cses-2108', 'cses-2110', '/t/binary-search'],
  },
  {
    id: 'cses-2110',
    gist: 'For every length from 1 to n (n up to 10^5), count how many distinct substrings of that length a string has.',
    example: 'abab → 2 2 2 1',
    intuition:
      'As in Distinct Substrings, sorted suffix i contributes exactly the new substrings of lengths lcp[i] + 1 through its own length. Each of these lengths gets +1. That is adding 1 on a range of lengths, so use a difference array: +1 at lcp[i] + 1 and −1 just past the suffix length. One prefix sum at the end gives the count for every length.',
    pattern: { name: 'LCP ranges into a difference array', signals: ['Distinct substrings broken down by length', 'Each suffix adds a contiguous range of lengths', 'Many range +1 updates, one final read'] },
    dryRun: {
      input: 'abab',
      steps: [
        { note: 'Sorted suffixes ab, abab, b, bab with LCP 0, 2, 0, 1.', state: '' },
        { note: 'Ranges: [1, 2], [3, 4], [1, 1], [2, 3].', state: '' },
        { note: 'Counts per length: 2, 2, 2, 1.', state: '2 2 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Set per length',
        idea: 'For each length L, put all substrings of length L in a set.',
        code: java`
int[] dist(String s) {
    int n = s.length();
    int[] out = new int[n];
    for (int L = 1; L <= n; L++) {
        java.util.Set<String> set = new java.util.HashSet<>();
        for (int i = 0; i + L <= n; i++) set.add(s.substring(i, i + L));
        out[L - 1] = set.size();
    }
    return out;
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Much too slow at 10^5.',
      },
      {
        level: 'optimal',
        name: 'Difference array over SA + LCP',
        idea: 'diff[lcp + 1]++, diff[len + 1]-- per suffix; prefix sum.',
        code: java`
import java.io.*;

public class Main {
${SA_BUILD}

${KASAI}

    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = s.length;
        int[] sa = suffixArray(s);
        int[] lcp = lcpArray(s, sa);
        int[] diff = new int[n + 2];
        for (int i = 0; i < n; i++) {
            diff[lcp[i] + 1]++;
            diff[n - sa[i] + 1]--;
        }
        StringBuilder sb = new StringBuilder();
        int run = 0;
        for (int L = 1; L <= n; L++) {
            run += diff[L];
            sb.append(run).append(L == n ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One suffix array plus linear passes.',
        gain: 'Range updates cost O(1) each with a difference array.',
      },
    ],
    edgeCases: ['A suffix fully covered by its LCP adds nothing: the range is empty and the two updates cancel.', 'Length n always has exactly 1 substring.', 'Length 1 counts the distinct letters.'],
    related: ['cses-2105', 'cses-2108', '/t/arrays-hashing'],
  },
];
