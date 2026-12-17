import { java } from '../../content/util';
import type { Lesson } from './types';

export const STRING_A: Lesson[] = [
  {
    id: 'cses-1731',
    gist: 'Count the ways to build a string (length up to 5000) by gluing dictionary words together, reusing words freely. Answer modulo 10^9 + 7.',
    example: 'ababc with {ab, abab, c, cb} → ab+ab+c and abab+c → 2',
    intuition:
      'Let ways[i] be the number of ways to build the suffix starting at i, with ways[n] = 1. To fill ways[i], you need every dictionary word that starts exactly at position i. Checking all 10^5 words at each position is far too slow. Put the words in a trie instead: walk down the trie following s[i], s[i+1], …, and every time you pass the end of a word that stops at j, add ways[j + 1]. The walk stops as soon as no word continues, so each position costs at most the length of the longest matching word.',
    pattern: { name: 'Trie plus DP over positions', signals: ['Split a string into dictionary pieces', 'Many words, long total length', 'Need all words that start at a position'] },
    dryRun: {
      input: 'ababc, words ab, abab, c, cb',
      steps: [
        { note: 'ways[5] = 1. At 4 ("c"): word c ends → ways[4] = 1.', state: '' },
        { note: 'At 3 ("bc"): no word starts with b.', state: 'ways[3] = 0' },
        { note: 'At 2 ("abc"): ab ends at 3 → ways[4] = 1.', state: 'ways[2] = 1' },
        { note: 'At 0: ab → ways[2] = 1, abab → ways[4] = 1.', state: 'ways[0] = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every word at every position',
        idea: 'ways[i] = Σ ways[i + |w|] over words w that match at i.',
        code: java`
long count(String s, String[] words) {
    int n = s.length();
    long[] ways = new long[n + 1];
    ways[n] = 1;
    for (int i = n - 1; i >= 0; i--)
        for (String w : words)
            if (s.startsWith(w, i)) ways[i] = (ways[i] + ways[i + w.length()]) % 1_000_000_007L;
    return ways[0];
}`,
        tc: 'O(n · total word length)',
        sc: 'O(n)',
        why: 'Up to 5000 · 10^6 character checks.',
      },
      {
        level: 'optimal',
        name: 'Trie walk from each position',
        idea: 'Build one trie of all words; from each i walk the trie and add ways at word ends.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        int[] next = new int[26 * 1_000_002];
        boolean[] end = new boolean[1_000_002];
        int nodes = 1;
        for (int w = 0; w < k; w++) {
            String word = br.readLine().trim();
            int cur = 0;
            for (int i = 0; i < word.length(); i++) {
                int c = word.charAt(i) - 'a';
                if (next[cur * 26 + c] == 0) next[cur * 26 + c] = nodes++;
                cur = next[cur * 26 + c];
            }
            end[cur] = true;
        }
        int n = s.length();
        long[] ways = new long[n + 1];
        ways[n] = 1;
        for (int i = n - 1; i >= 0; i--) {
            int cur = 0;
            for (int j = i; j < n; j++) {
                cur = next[cur * 26 + (s.charAt(j) - 'a')];
                if (cur == 0) break;
                if (end[cur]) ways[i] += ways[j + 1];
            }
            ways[i] %= MOD;
        }
        System.out.println(ways[0]);
    }
}`,
        tc: 'O(total word length + n²)',
        sc: 'O(26 · total word length)',
        why: 'At most 12.5 million trie steps for n = 5000.',
        gain: 'The trie shares common prefixes, so one walk checks all words at once.',
      },
    ],
    edgeCases: ['Node 0 is the root, so a child index of 0 means "no child".', 'Reduce ways[i] once per position; the inner sum stays under 5000 · 10^9.', 'Words longer than the rest of the string simply stop the walk.'],
    related: ['cses-1633', 'cses-2102', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1753',
    gist: 'Count how many times a pattern (length up to 10^6) occurs in a text (length up to 10^6), overlaps included.',
    example: 'text saippuakauppias, pattern pp → 2',
    intuition:
      'Comparing the pattern at every start costs n · m. The prefix function fixes this: for each position, π[i] is the length of the longest proper prefix of the string that also ends at i. Build it on pattern + "#" + text. Wherever π reaches m, the pattern has just ended there. When a match breaks, π tells you how much of what you already matched can be reused, so you never step backwards in the text.',
    pattern: { name: 'KMP / prefix function', signals: ['Find or count a pattern in a text', 'Both strings up to 10^6', 'Need linear time'] },
    dryRun: {
      input: 'pattern pp, text …uppa…',
      steps: [
        { note: 'Combined: pp#saippuakauppias.', state: '' },
        { note: 'At the first "pp" in the text π goes 1, then 2 = m.', state: 'count 1' },
        { note: 'The second "pp" in kauppias does the same.', state: 'count 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare at every start',
        idea: 'For each i, check text.substring(i, i + m) against the pattern.',
        code: java`
int count(String t, String p) {
    int c = 0;
    for (int i = 0; i + p.length() <= t.length(); i++)
        if (t.startsWith(p, i)) c++;
    return c;
}`,
        tc: 'O(n · m)',
        sc: 'O(1)',
        why: 'aaaa…a with pattern aaa…ab takes 10^12 steps.',
      },
      {
        level: 'optimal',
        name: 'Prefix function on pattern#text',
        idea: 'Compute π over the combined string and count positions where π = m.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String t = br.readLine().trim(), p = br.readLine().trim();
        char[] s = (p + "#" + t).toCharArray();
        int m = p.length();
        int[] pi = new int[s.length];
        int count = 0;
        for (int i = 1; i < s.length; i++) {
            int j = pi[i - 1];
            while (j > 0 && s[i] != s[j]) j = pi[j - 1];
            if (s[i] == s[j]) j++;
            pi[i] = j;
            if (j == m) count++;
        }
        System.out.println(count);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'j rises by at most one per character, so the inner loop is paid for overall.',
        gain: 'Reusing the matched prefix means the text is read once.',
      },
    ],
    edgeCases: ['A pattern longer than the text has 0 matches.', 'The # separator stops a match from crossing between pattern and text.', 'Overlapping matches count, as in aaa with pattern aa → 2.'],
    related: ['cses-1732', 'cses-1733', 'cses-2102', '/t/sliding-window'],
  },
  {
    id: 'cses-1732',
    gist: 'List every border length of a string (length up to 10^6) in increasing order: lengths k < n where the first k characters equal the last k.',
    example: 'abcababcab → 2 5',
    intuition:
      'The prefix function of the whole string, π[n − 1], is the longest border. Any shorter border is also a border of that border, so the next one is π[π[n − 1] − 1], and so on, until 0. Following this chain gives every border from longest to shortest; print it reversed.',
    pattern: { name: 'Border chain of the prefix function', signals: ['Prefixes that are also suffixes', 'All of them, not just the longest', 'Linear time on 10^6 characters'] },
    dryRun: {
      input: 'abcababcab',
      steps: [
        { note: 'π at the last position: 5 (abcab).', state: '' },
        { note: 'π[4] for abcab: 2 (ab).', state: '' },
        { note: 'π[1] for ab: 0. Stop.', state: '' },
        { note: 'Reverse the chain.', state: '2 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare each prefix with the suffix',
        idea: 'For each k from 1 to n − 1, compare s[0..k) with s[n−k..n).',
        code: java`
java.util.List<Integer> borders(String s) {
    java.util.List<Integer> out = new java.util.ArrayList<>();
    int n = s.length();
    for (int k = 1; k < n; k++)
        if (s.regionMatches(0, s, n - k, k)) out.add(k);
    return out;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'A string of all a’s makes every comparison long.',
      },
      {
        level: 'optimal',
        name: 'Follow π from the end',
        idea: 'Compute π once, then jump k = π[k − 1] from k = π[n − 1].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = s.length;
        int[] pi = new int[n];
        for (int i = 1; i < n; i++) {
            int j = pi[i - 1];
            while (j > 0 && s[i] != s[j]) j = pi[j - 1];
            if (s[i] == s[j]) j++;
            pi[i] = j;
        }
        ArrayDeque<Integer> stack = new ArrayDeque<>();
        for (int k = pi[n - 1]; k > 0; k = pi[k - 1]) stack.push(k);
        StringBuilder sb = new StringBuilder();
        while (!stack.isEmpty()) sb.append(stack.pop()).append(stack.isEmpty() ? "" : " ");
        System.out.println(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One prefix-function pass and a short chain.',
        gain: 'Borders of borders are borders, so one array holds them all.',
      },
    ],
    edgeCases: ['No border prints an empty line.', 'The full string is not counted.', 'aaaa has borders 1 2 3.'],
    related: ['cses-1733', 'cses-1753', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1733',
    gist: 'List every period length p of a string (length up to 10^6): repeating the first p characters, cut at the end, rebuilds the whole string.',
    example: 'abcabca → 3 6 7',
    intuition:
      'p is a period exactly when s[i] = s[i + p] for every valid i, which says the suffix starting at p equals a prefix of the same length. The Z-function gives z[p] = length of the longest common prefix of s and the suffix starting at p. So p is a period when z[p] reaches the end: z[p] = n − p. The full length n is always a period.',
    pattern: { name: 'Z-function', signals: ['Compare every suffix with the whole string', 'Periods, borders, matches', 'Linear time'] },
    dryRun: {
      input: 'abcabca',
      steps: [
        { note: 'z = [7, 0, 0, 4, 0, 0, 1].', state: '' },
        { note: 'p = 3: z = 4 = 7 − 3, period.', state: '' },
        { note: 'p = 6: z = 1 = 7 − 6, period. p = 7 always.', state: '3 6 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check each p directly',
        idea: 'For each p, test s[i] == s[i + p] for all i.',
        code: java`
java.util.List<Integer> periods(String s) {
    java.util.List<Integer> out = new java.util.ArrayList<>();
    int n = s.length();
    for (int p = 1; p <= n; p++) {
        boolean ok = true;
        for (int i = 0; i + p < n && ok; i++) if (s.charAt(i) != s.charAt(i + p)) ok = false;
        if (ok) out.add(p);
    }
    return out;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'All a’s again: every check runs to the end.',
      },
      {
        level: 'optimal',
        name: 'Z-function',
        idea: 'Compute z with the [l, r) box trick; p is a period if z[p] + p == n.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = s.length;
        int[] z = new int[n];
        int l = 0, r = 0;
        for (int i = 1; i < n; i++) {
            if (i < r) z[i] = Math.min(r - i, z[i - l]);
            while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
            if (i + z[i] > r) { l = i; r = i + z[i]; }
        }
        StringBuilder sb = new StringBuilder();
        for (int p = 1; p < n; p++) if (z[p] == n - p) sb.append(p).append(' ');
        sb.append(n);
        System.out.println(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'r only moves right, so total extension work is linear.',
        gain: 'Each character inside the current box is copied instead of compared.',
      },
    ],
    edgeCases: ['n is always a period, even when nothing else is.', 'Periods and borders match up: p is a period iff n − p is a border.', 'A single character prints 1.'],
    related: ['cses-1732', 'cses-1753', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1110',
    gist: 'Print the lexicographically smallest rotation of a string of length up to 10^6.',
    example: 'acab → abac',
    intuition:
      'Compare two candidate starts i and j character by character. Say they agree for k characters and then s[i + k] > s[j + k]. Then not only is i worse than j, but every start i + 1 … i + k is also worse than the matching start j + 1 … j + k, so you can jump i past all of them to i + k + 1. Keep two candidates and always discard the loser this way. Each comparison moves a pointer forward by the work it did, so the whole thing is linear.',
    pattern: { name: 'Two-candidate minimum rotation', signals: ['Smallest rotation or cyclic shift', 'Canonical form of a cyclic string', 'Linear time needed'] },
    dryRun: {
      input: 'acab',
      steps: [
        { note: 'i = 0 (a…), j = 1 (c…): a < c, so j jumps to 2.', state: '' },
        { note: 'i = 0, j = 2: a = a, then c vs b: c > b, so i jumps to 0 + 1 + 1 = 2; equal to j, so j = 3.', state: '' },
        { note: 'i = 2 (ab…), j = 3 (b…): a < b, j jumps past the end.', state: 'start 2' },
        { note: 'Rotation from 2.', state: 'abac' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare all rotations',
        idea: 'Build each rotation and keep the smallest.',
        code: java`
String minRotation(String s) {
    String best = s;
    for (int i = 1; i < s.length(); i++) {
        String r = s.substring(i) + s.substring(0, i);
        if (r.compareTo(best) < 0) best = r;
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '10^12 character comparisons in the worst case.',
      },
      {
        level: 'optimal',
        name: 'Two pointers with skipping',
        idea: 'Keep candidates i and j; on a mismatch after k equal characters, move the loser by k + 1.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = s.length, i = 0, j = 1, k = 0;
        while (i < n && j < n && k < n) {
            char a = s[(i + k) % n], b = s[(j + k) % n];
            if (a == b) { k++; continue; }
            if (a > b) i += k + 1; else j += k + 1;
            if (i == j) j++;
            k = 0;
        }
        int start = Math.min(i, j);
        StringBuilder sb = new StringBuilder(n);
        for (int t = 0; t < n; t++) sb.append(s[(start + t) % n]);
        System.out.println(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'i + j + k grows with every step and stays below 3n.',
        gain: 'One mismatch rules out a whole block of starts at once.',
      },
    ],
    edgeCases: ['If k reaches n, the string is periodic and both candidates give the same rotation.', 'A single character is its own answer.', 'All characters equal: the loop ends when k = n.'],
    related: ['cses-1733', 'cses-1753', '/t/two-pointers'],
  },
  {
    id: 'cses-1111',
    gist: 'Find a longest palindromic substring of a string of length up to 10^6.',
    example: 'aybabtu → bab',
    intuition:
      'Every palindrome has a centre, either a character or a gap between two characters. Expanding from each centre is O(n²) in the worst case (all a’s). Manacher avoids repeated work: insert a separator between characters so every palindrome has odd length, and keep the rightmost palindrome found so far, [l, r]. For a new centre inside it, its mirror around the big palindrome’s centre already knows a radius, and that radius carries over as long as it stays inside r. Only the part beyond r needs fresh comparisons, and r only moves right.',
    pattern: { name: 'Manacher’s algorithm', signals: ['Longest palindromic substring', 'Count of palindromic substrings', 'n up to 10^6'] },
    dryRun: {
      input: 'aybabtu',
      steps: [
        { note: 'Transformed: #a#y#b#a#b#t#u#.', state: '' },
        { note: 'Centre on the middle a of "bab" reaches radius 4 in the transformed string.', state: '' },
        { note: 'That is length 3 in the original.', state: 'bab' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Expand around each centre',
        idea: 'For each of the 2n − 1 centres, expand while both sides match.',
        code: java`
String longest(String s) {
    int bestL = 0, bestLen = 1, n = s.length();
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + c % 2;
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { l--; r++; }
        if (r - l - 1 > bestLen) { bestLen = r - l - 1; bestL = l + 1; }
    }
    return s.substring(bestL, bestL + bestLen);
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Fast on random text, 10^12 steps on a string of one letter.',
      },
      {
        level: 'optimal',
        name: 'Manacher',
        idea: 'Reuse the mirror radius inside the rightmost known palindrome; expand only past its edge.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length(), m = 2 * n + 1;
        char[] t = new char[m];
        for (int i = 0; i < m; i++) t[i] = i % 2 == 0 ? '#' : s.charAt(i / 2);
        int[] d = new int[m];
        int c = 0, r = 0, best = 0, bestC = 0;
        for (int i = 0; i < m; i++) {
            if (i < r) d[i] = Math.min(r - i, d[2 * c - i]);
            while (i - d[i] - 1 >= 0 && i + d[i] + 1 < m && t[i - d[i] - 1] == t[i + d[i] + 1]) d[i]++;
            if (i + d[i] > r) { c = i; r = i + d[i]; }
            if (d[i] > best) { best = d[i]; bestC = i; }
        }
        int start = (bestC - best) / 2;
        System.out.println(s.substring(start, start + best));
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each successful comparison pushes r one step right.',
        gain: 'Palindromes inside a palindrome are mirrored, so their radius comes for free.',
      },
    ],
    edgeCases: ['Ties: any longest palindrome is accepted; this code keeps the leftmost.', 'The # separators make even-length palindromes centre on a #.', 'In the transformed string, the radius d[i] equals the palindrome’s length in the original.'],
    related: ['cses-1110', 'cses-1753', '/t/two-pointers'],
  },
];
