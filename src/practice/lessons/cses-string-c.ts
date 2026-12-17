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

export const STRING_C: Lesson[] = [
  {
    id: 'cses-2105',
    gist: 'Count the distinct substrings of a string of length up to 10^5.',
    example: 'abaa → a, b, ab, ba, aa, aba, baa, abaa → 8',
    intuition:
      'Every substring is a prefix of some suffix. Sort the suffixes. A suffix of length L has L prefixes, but the ones it shares with the previous suffix in sorted order were already counted, and that shared part is exactly their longest common prefix (LCP). So the answer is Σ (length of suffix − LCP with the previous suffix). Kasai’s algorithm computes all adjacent LCPs in linear time from the suffix array.',
    pattern: { name: 'Suffix array + LCP array', signals: ['Count distinct substrings', 'Longest repeated substring', 'Properties shared by neighbouring sorted suffixes'] },
    dryRun: {
      input: 'abaa',
      steps: [
        { note: 'Sorted suffixes: a, aa, abaa, baa.', state: '' },
        { note: 'New prefixes: a → 1, aa → 2 − 1, abaa → 4 − 1, baa → 3 − 0.', state: '' },
        { note: '1 + 1 + 3 + 3.', state: '8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Put every substring in a set',
        idea: 'Generate all O(n²) substrings and count distinct ones.',
        code: java`
int distinct(String s) {
    java.util.Set<String> set = new java.util.HashSet<>();
    for (int i = 0; i < s.length(); i++)
        for (int j = i + 1; j <= s.length(); j++) set.add(s.substring(i, j));
    return set.size();
}`,
        tc: 'O(n³) time and memory',
        sc: 'O(n³)',
        why: 'About 5 · 10^9 substrings for n = 10^5.',
      },
      {
        level: 'optimal',
        name: 'n(n + 1)/2 − Σ LCP',
        idea: 'Build the suffix array, then Kasai’s LCP, then subtract the shared prefixes.',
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
        long ans = (long) n * (n + 1) / 2;
        for (int v : lcp) ans -= v;
        System.out.println(ans);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'The suffix array dominates; Kasai is linear.',
        gain: 'Shared prefixes are counted once by subtracting the LCP.',
      },
    ],
    edgeCases: ['The answer can reach about 5 · 10^9, so use long.', 'Kasai’s h drops by at most 1 per step, which is why it is linear.', 'A string of one letter repeated n times has exactly n distinct substrings.'],
    related: ['cses-2106', 'cses-2102', '/t/sorting'],
  },
  {
    id: 'cses-1149',
    gist: 'Count the distinct non-empty strings you can get by deleting characters from a string of length up to 5 · 10^5 (keeping order). Answer modulo 10^9 + 7.',
    example: 'aybabtu → 103',
    intuition:
      'Let dp be the number of distinct subsequences (including empty) of the prefix read so far. Adding a character c doubles it: every old subsequence, with or without c on the end. But the ones that end in c were already created the last time c appeared, so subtract the dp value from just before that last occurrence. At the end, remove the empty string.',
    pattern: { name: 'Distinct subsequence DP with last occurrence', signals: ['Count distinct subsequences', 'Duplicates come from repeated letters', 'Linear pass with a per-letter memory'] },
    dryRun: {
      input: 'aba',
      steps: [
        { note: 'Start dp = 1 (empty).', state: '' },
        { note: 'a: dp = 2 (∅, a). last[a] = 1.', state: '' },
        { note: 'b: dp = 4 (∅, a, b, ab). last[b] = 2.', state: '' },
        { note: 'a: dp = 8 − last[a] = 7. Remove empty.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Set of all subsequences',
        idea: 'Enumerate the 2^n masks and store the strings.',
        code: java`
int distinct(String s) {
    java.util.Set<String> set = new java.util.HashSet<>();
    int n = s.length();
    for (int mask = 1; mask < (1 << n); mask++) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) sb.append(s.charAt(i));
        set.add(sb.toString());
    }
    return set.size();
}`,
        tc: 'O(2^n · n)',
        sc: 'O(2^n · n)',
        why: 'Only n ≤ 20.',
      },
      {
        level: 'optimal',
        name: 'Double, minus the previous copy',
        idea: 'dp = 2 · dp − last[c]; then last[c] = old dp.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long dp = 1;
        long[] last = new long[26];
        for (int i = 0; i < s.length(); i++) {
            int c = s.charAt(i) - 'a';
            long next = (2 * dp - last[c] + MOD) % MOD;
            last[c] = dp;
            dp = next;
        }
        System.out.println((dp - 1 + MOD) % MOD);
    }
}`,
        tc: 'O(n)',
        sc: 'O(26)',
        why: 'One update per character.',
        gain: 'Only the last occurrence of each letter can cause duplicates, so one number per letter is enough.',
      },
    ],
    edgeCases: ['Remove the empty subsequence at the very end.', 'Keep values non-negative by adding MOD before %.', 'All-distinct letters give 2^n − 1.'],
    related: ['cses-1731', 'cses-2105', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2106',
    gist: 'Find a longest substring that occurs at least twice in a string of length up to 10^5, or print −1.',
    example: 'cabababc → abab',
    intuition:
      'Two occurrences of a substring are two suffixes that start with it, so the longest repeat is the longest common prefix of some pair of suffixes. In sorted order the best pair is always adjacent, because the LCP of any two suffixes is the minimum of the adjacent LCPs between them. So build the suffix array and LCP array and take the largest LCP.',
    pattern: { name: 'Maximum adjacent LCP', signals: ['Longest repeated substring', 'Occurrences may overlap', 'Neighbours in sorted order share the most'] },
    dryRun: {
      input: 'cabababc',
      steps: [
        { note: 'Sorted suffixes include ababc and abababc, next to each other.', state: '' },
        { note: 'Their LCP is abab, length 4, the largest.', state: 'abab' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare every pair of starts',
        idea: 'For all i < j, extend while characters match.',
        code: java`
String longestRepeat(String s) {
    int n = s.length(), best = 0, at = -1;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {
            int k = 0;
            while (j + k < n && s.charAt(i + k) == s.charAt(j + k)) k++;
            if (k > best) { best = k; at = i; }
        }
    return best == 0 ? "-1" : s.substring(at, at + best);
}`,
        tc: 'O(n³) worst case',
        sc: 'O(1)',
        why: 'Hopeless at 10^5.',
      },
      {
        level: 'optimal',
        name: 'Suffix array + Kasai, take the max',
        idea: 'Find the index with the largest LCP and print that prefix.',
        code: java`
import java.io.*;

public class Main {
${SA_BUILD}

${KASAI}

    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int[] sa = suffixArray(s);
        int[] lcp = lcpArray(s, sa);
        int best = 0, at = -1;
        for (int i = 1; i < lcp.length; i++)
            if (lcp[i] > best) { best = lcp[i]; at = sa[i]; }
        System.out.println(best == 0 ? "-1" : new String(s, at, best));
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One suffix array and one linear pass.',
        gain: 'Only n − 1 neighbouring pairs need checking instead of all n² pairs.',
      },
    ],
    edgeCases: ['All distinct letters: no repeat, print −1.', 'Occurrences can overlap, as with aaa → aa.', 'Any longest answer is accepted.'],
    related: ['cses-2105', 'cses-2102', '/t/sorting'],
  },
  {
    id: 'cses-2107',
    gist: 'For a string of length up to 10^6, print its Z-array and its prefix-function array.',
    example: 'abaabca → z: 0 0 1 2 0 0 1, π: 0 0 1 1 2 0 1',
    intuition:
      'These are the two core string arrays. z[i] is how far the suffix at i agrees with the start of the string. π[i] is the longest proper prefix that also ends at i. Both are linear: the Z-function keeps the rightmost box [l, r) that matches a prefix and copies values from inside it; the prefix function falls back through earlier π values when a character fails to extend. Here z[0] is defined as 0.',
    pattern: { name: 'Z-function and prefix function', signals: ['Pattern matching foundations', 'Borders, periods, repeats', 'Linear time on 10^6 characters'] },
    dryRun: {
      input: 'abaabca',
      steps: [
        { note: 'z[3]: "abca…" vs "abaa…" agree on ab.', state: '2' },
        { note: 'π[4]: prefix "ab" ends at position 4 (a-b-a-a-b).', state: '2' },
        { note: 'π[5] for c: no prefix starts with c.', state: '0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Direct definitions',
        idea: 'z by comparing from each i; π by trying every length.',
        code: java`
int[] slowZ(String s) {
    int n = s.length();
    int[] z = new int[n];
    for (int i = 1; i < n; i++)
        while (i + z[i] < n && s.charAt(z[i]) == s.charAt(i + z[i])) z[i]++;
    return z;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'All a’s: every comparison runs to the end.',
      },
      {
        level: 'optimal',
        name: 'Linear Z and linear π',
        idea: 'Z with the box trick; π with fallbacks.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = s.length;
        int[] z = new int[n], pi = new int[n];
        int l = 0, r = 0;
        for (int i = 1; i < n; i++) {
            if (i < r) z[i] = Math.min(r - i, z[i - l]);
            while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
            if (i + z[i] > r) { l = i; r = i + z[i]; }
        }
        for (int i = 1; i < n; i++) {
            int j = pi[i - 1];
            while (j > 0 && s[i] != s[j]) j = pi[j - 1];
            if (s[i] == s[j]) j++;
            pi[i] = j;
        }
        StringBuilder sb = new StringBuilder(n * 4);
        for (int i = 0; i < n; i++) sb.append(z[i]).append(i == n - 1 ? '\n' : ' ');
        for (int i = 0; i < n; i++) sb.append(pi[i]).append(i == n - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Both loops are amortised linear.',
        gain: 'Work done once is reused through the box or the fallback chain.',
      },
    ],
    edgeCases: ['z[0] is 0 here by definition, not n.', 'π[0] is 0: the prefix must be proper.', 'Build output in one StringBuilder; 2 · 10^6 numbers printed one by one is slow.'],
    related: ['cses-1753', 'cses-1733', 'cses-1732', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3225',
    gist: 'Given a suffix array (a permutation of 1..n, n up to 10^5), build any string over a–z that has exactly this suffix array, or print −1.',
    example: 'suffix array 4 1 3 5 6 7 2 → one valid answer is aybabtu',
    intuition:
      'Go through the suffix array in order and give each suffix’s first letter. The letter must never go down. It must go up exactly when the two neighbouring suffixes could not be in this order with equal first letters, which happens when the suffix starting one place later in the earlier one ranks above the suffix starting one place later in the later one (an empty suffix ranks lowest). Using the smallest letter at each step gives the string with the fewest letters; if that needs more than 26, no string works.',
    pattern: { name: 'Rebuilding a string from its sorted suffixes', signals: ['Inverse of a suffix array', 'Equal first letters force an order on the rest', 'Greedy smallest letters'] },
    dryRun: {
      input: '4 1 3 5 6 7 2 (1-based)',
      steps: [
        { note: 'rank of each start: rank[4] = 0, rank[1] = 1, … rank[2] = 6.', state: '' },
        { note: 'Between 4 and 1: compare rank[5] = 3 and rank[2] = 6; 3 < 6, same letter allowed.', state: 'a a' },
        { note: 'Between 1 and 3: rank[2] = 6 > rank[4] = 0, so the letter must increase.', state: 'b' },
        { note: 'Continue; the final string uses few letters and has this suffix array.', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try strings and sort their suffixes',
        idea: 'Enumerate strings over a few letters and check each one’s suffix array.',
        code: java`
boolean matches(String s, int[] sa) {
    Integer[] idx = new Integer[s.length()];
    for (int i = 0; i < idx.length; i++) idx[i] = i;
    java.util.Arrays.sort(idx, (a, b) -> s.substring(a).compareTo(s.substring(b)));
    for (int i = 0; i < idx.length; i++) if (idx[i] + 1 != sa[i]) return false;
    return true;
}`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Useful only to test a tiny case.',
      },
      {
        level: 'optimal',
        name: 'Greedy letters from neighbouring ranks',
        idea: 'Increase the letter only when rank[prev + 1] > rank[cur + 1]; fail if more than 26 letters are needed.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] sa = new int[n];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) sa[i] = Integer.parseInt(st.nextToken()) - 1;
        int[] rank = new int[n + 1];
        rank[n] = -1;
        for (int i = 0; i < n; i++) rank[sa[i]] = i;
        char[] s = new char[n];
        int letter = 0;
        s[sa[0]] = 'a';
        for (int i = 1; i < n; i++) {
            if (rank[sa[i - 1] + 1] > rank[sa[i] + 1]) letter++;
            if (letter >= 26) { System.out.println(-1); return; }
            s[sa[i]] = (char) ('a' + letter);
        }
        System.out.println(new String(s));
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One pass over the array.',
        gain: 'Each forced increase is decided locally, from two ranks.',
      },
    ],
    edgeCases: ['The empty suffix after the end has rank −1, below everything.', 'More than 25 forced increases means no string over a–z exists.', 'Any valid string is accepted, so yours may differ from the sample.'],
    related: ['cses-2105', 'cses-2102', '/t/greedy'],
  },
];
