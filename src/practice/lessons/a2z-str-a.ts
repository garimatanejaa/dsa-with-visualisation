import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const ONE = java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        if (s == null) s = "";`;

const TWO = java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine(), t = br.readLine();`;

export const A2Z_STR_A: Lesson[] = [
  {
    id: 'a2z-remove-outer-parentheses',
    gist: 'A balanced string of parentheses splits into primitive groups (balanced pieces that cannot be split further). Remove the outermost pair of each group. Here the program reads the string and prints the result.',
    example: '(()())(()) → ()()().',
    intuition: 'Track the depth: +1 on “(”, −1 on “)”. A “(” that raises the depth from 0 to 1 opens a group, and a “)” that brings it back to 0 closes one. Those are exactly the characters to drop; keep everything else.',
    pattern: { name: 'Depth counter instead of a stack', signals: ['Balanced parentheses', 'Only depth matters, not which bracket'] },
    viz: 'stack',
    dryRun: {
      input: '(()())(())',
      steps: [
        { note: '“(” at depth 0: skip, depth 1.', state: '' },
        { note: '“()()” at depth ≥ 1: keep.', state: '()()' },
        { note: '“)” back to 0: skip. Next group gives “()”.', state: '()()()' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Split into groups with a stack', idea: 'Push and pop to find where each group ends, then cut off its ends.', code: java`
Deque<Integer> st = new ArrayDeque<>(); for (int i = 0; i < s.length(); i++) { if (s.charAt(i) == '(') st.push(i); else { int open = st.pop(); if (st.isEmpty()) sb.append(s, open + 1, i); } }`, tc: 'O(n)', sc: 'O(n)', why: 'The stack only ever holds a depth’s worth of indices that are never used.' },
      { level: 'optimal', name: 'Depth counter', idea: 'Keep “(” when depth > 0 before it, keep “)” when depth > 0 after it.', code: prog(HEAD, ONE, java`
        StringBuilder sb = new StringBuilder();
        int depth = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') { if (depth > 0) sb.append(c); depth++; }
            else { depth--; if (depth > 0) sb.append(c); }
        }
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(1) besides the output', why: 'One pass with a single counter.', gain: 'No stack.' },
    ],
    edgeCases: ['Empty string gives an empty line.', '“()()” becomes empty.', 'The input is assumed balanced.'],
    related: ['a2z-nesting-depth', '/t/stacks-queues'],
  },
  {
    id: 'a2z-reverse-words',
    gist: 'Reverse the order of the words in a line. Words are separated by spaces, and the output has single spaces and no leading or trailing ones. Here the program reads the line.',
    example: '“  hello world  ” → “world hello”.',
    intuition: 'Walk the string from the end. Skip spaces; when a word ends, find where it starts, append it, and add a space before the next one. That handles extra spaces without splitting into an array.',
    pattern: { name: 'Two pointers from the back', signals: ['Reverse word order', 'Messy spacing'] },
    dryRun: {
      input: '  hello world  ',
      steps: [
        { note: 'From the end, skip spaces; “world” ends at index 11.', state: 'world' },
        { note: 'Skip the space, find “hello”.', state: 'world hello' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Split and join', idea: 'Trim, split on runs of spaces, reverse the list.', code: java`
String[] w = s.trim().split("\\s+"); Collections.reverse(Arrays.asList(w)); return String.join(" ", w);`, tc: 'O(n)', sc: 'O(n)', why: 'Fine in practice; interviewers often ask for it without library helpers.' },
      { level: 'optimal', name: 'Scan words from the end', idea: 'Find each word’s end and start and append it.', code: prog(HEAD, ONE, java`
        StringBuilder sb = new StringBuilder();
        int i = s.length() - 1;
        while (i >= 0) {
            while (i >= 0 && s.charAt(i) == ' ') i--;      // skip spaces
            if (i < 0) break;
            int end = i;
            while (i >= 0 && s.charAt(i) != ' ') i--;      // walk to the word start
            if (sb.length() > 0) sb.append(' ');
            sb.append(s, i + 1, end + 1);
        }
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(n) for the output', why: 'One pass, no array of words.', gain: 'No split or regex.' },
    ],
    edgeCases: ['All spaces: empty output.', 'One word.', 'In C++ this can be done in place: reverse the whole string, then each word.'],
    related: ['a2z-reverse-array', 'a2z-valid-palindrome', '/t/two-pointers'],
  },
  {
    id: 'a2z-largest-odd-number',
    gist: 'Given a big number as a digit string, return its largest odd-valued substring that is a prefix, which is the longest prefix ending in an odd digit, or an empty string. Here the program reads the digits.',
    example: '52 → 5; 4206 → empty; 35427 → 35427.',
    intuition: 'A number is odd only if its last digit is odd. Any odd substring is no bigger than the prefix that ends at the same position, and longer prefixes are bigger. So take the rightmost odd digit and keep everything up to it.',
    pattern: { name: 'Scan from the right', signals: ['Property decided by the last digit'] },
    dryRun: {
      input: '35428',
      steps: [
        { note: '8 even, 2 even, 4 even, 5 odd at index 1.', state: '35' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every substring', idea: 'Compare all odd substrings as numbers.', code: java`
for (i) for (j) if (odd(s.charAt(j))) best = maxNumeric(best, s.substring(i, j + 1));`, tc: 'O(n³)', sc: 'O(n)', why: 'Many substrings and long comparisons.' },
      { level: 'optimal', name: 'Rightmost odd digit', idea: 'The answer is s[0..that index].', code: prog(HEAD, ONE, java`
        int i = s.length() - 1;
        while (i >= 0 && (s.charAt(i) - '0') % 2 == 0) i--;
        System.out.println(s.substring(0, i + 1));
    }
}`), tc: 'O(n)', sc: 'O(1) besides the output', why: 'One scan from the right.', gain: 'Linear.' },
    ],
    edgeCases: ['No odd digit: empty string.', 'The string may be too long for any number type.'],
    related: ['a2z-count-digits', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-longest-common-prefix',
    gist: 'Find the longest prefix shared by all strings in a list. Here the program reads n, then n lines with one lowercase string each, and prints the prefix (possibly empty).',
    example: 'flower flow flight → fl.',
    intuition: 'Compare column by column: the prefix can only be as long as the first column where some string differs or ends. A neat trick: sort the strings; the common prefix of all of them equals the common prefix of the first and last.',
    pattern: { name: 'Vertical scan', signals: ['Shared prefix of many strings'] },
    dryRun: {
      input: '3\nflower\nflow\nflight',
      steps: [
        { note: 'Column 0: f f f. Column 1: l l l.', state: 'fl' },
        { note: 'Column 2: o o i: stop.', state: 'fl' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Shrink a candidate', idea: 'Start with the first string, and cut it until every string starts with it.', code: java`
String p = w[0]; for (String x : w) while (!x.startsWith(p)) p = p.substring(0, p.length() - 1);`, tc: 'O(n · L²) worst case', sc: 'O(L)', why: 'Repeated startsWith calls.' },
      { level: 'optimal', name: 'Vertical scan', idea: 'Check column c across all strings, stop at the first mismatch.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] w = new String[n];
        for (int i = 0; i < n; i++) { String line = br.readLine(); w[i] = line == null ? "" : line.trim(); }
        int len = 0;
        outer:
        while (true) {
            if (len >= w[0].length()) break;
            char c = w[0].charAt(len);
            for (String x : w) if (len >= x.length() || x.charAt(len) != c) break outer;
            len++;
        }
        System.out.println(w[0].substring(0, len));
    }
}`), tc: 'O(total characters)', sc: 'O(1) besides the input', why: 'Each character is compared at most once.', gain: 'Stops at the first difference.' },
    ],
    edgeCases: ['An empty string in the list gives an empty prefix.', 'One string: the whole string.'],
    related: ['a2z-isomorphic-strings', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-isomorphic-strings',
    gist: 'Two strings of equal length are isomorphic if each character of the first can be replaced by one character to get the second, with no two characters mapping to the same one. Here the program reads the two strings on two lines and prints true or false.',
    example: 'egg, add → true; foo, bar → false; badc, baba → false.',
    intuition: 'Keep two maps: s-character → t-character and t-character → s-character. At each position, both must agree with what was seen before (or be new). The second map is what catches two letters mapping to the same one.',
    pattern: { name: 'Two-way mapping', signals: ['One-to-one character correspondence', 'Pattern matching of shapes'] },
    dryRun: {
      input: 'badc\nbaba',
      steps: [
        { note: 'b→b, a→a.', state: '' },
        { note: 'd→b, but b is already the image of b.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare every pair of positions', idea: 's[i] = s[j] must match t[i] = t[j] for all i, j.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if ((s.charAt(i) == s.charAt(j)) != (t.charAt(i) == t.charAt(j))) return false;`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Two arrays of last-seen mappings', idea: 'Record both directions; any conflict means false.', code: prog(HEAD, TWO, java`
        if (s.length() != t.length()) { System.out.println(false); return; }
        int[] st = new int[256], ts = new int[256];   // 0 means unmapped, else char + 1
        boolean ok = true;
        for (int i = 0; i < s.length() && ok; i++) {
            char a = s.charAt(i), b = t.charAt(i);
            if (st[a] == 0 && ts[b] == 0) { st[a] = b + 1; ts[b] = a + 1; }
            else if (st[a] != b + 1 || ts[b] != a + 1) ok = false;
        }
        System.out.println(ok);
    }
}`), tc: 'O(n)', sc: 'O(1) (alphabet-sized arrays)', why: 'One pass with constant-size tables.', gain: 'Linear.' },
    ],
    edgeCases: ['A one-way map wrongly accepts badc / baba.', 'A character may map to itself.', 'Different lengths are never isomorphic.'],
    related: ['a2z-valid-anagram', 'a2z-rotate-string', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-rotate-string',
    gist: 'Decide if string t can be obtained by moving some prefix of s to its end. Here the program reads s and t on two lines and prints true or false.',
    example: 'abcde, cdeab → true; abcde, abced → false.',
    intuition: 'Every rotation of s appears inside s + s, and only rotations do (when the lengths match). So check the lengths, then search for t inside s + s.',
    pattern: { name: 'Doubling trick', signals: ['Rotations or cyclic shifts', 'Circular strings'] },
    dryRun: {
      input: 'abcde\ncdeab',
      steps: [
        { note: 's + s = abcdeabcde.', state: '' },
        { note: '“cdeab” starts at index 2.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every rotation', idea: 'Build each rotation and compare.', code: java`
for (int k = 0; k < n; k++) if ((s.substring(k) + s.substring(0, k)).equals(t)) return true;`, tc: 'O(n²)', sc: 'O(n)', why: 'n rotations, each O(n).' },
      { level: 'optimal', name: 'Search in s + s with KMP', idea: 'Prefix function on t + "#" + s + s guarantees linear time.', code: prog(HEAD, TWO, java`
        if (s.length() != t.length()) { System.out.println(false); return; }
        String p = t + "\u0000" + s + s;
        int[] pi = new int[p.length()];
        boolean found = s.isEmpty();
        for (int i = 1; i < p.length() && !found; i++) {
            int k = pi[i - 1];
            while (k > 0 && p.charAt(i) != p.charAt(k)) k = pi[k - 1];
            if (p.charAt(i) == p.charAt(k)) k++;
            pi[i] = k;
            if (k == t.length()) found = true;      // t matched inside s + s
        }
        System.out.println(found);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'KMP never re-checks characters.', gain: 'Linear even in bad cases; (s + s).contains(t) is fine in interviews too.' },
    ],
    edgeCases: ['Different lengths: false.', 'Both empty: true.', 'All the same letter.'],
    related: ['a2z-rotate-array', 'cses-1753', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-valid-anagram',
    viz: 'hash-count',
    gist: 'Decide whether two strings contain exactly the same letters with the same counts. Here the program reads two lowercase strings on two lines and prints true or false.',
    example: 'anagram, nagaram → true; rat, car → false.',
    intuition: 'Count letters: add one for each letter of s, subtract one for each letter of t. The strings are anagrams exactly when every count ends at zero.',
    pattern: { name: 'Frequency array', signals: ['Same letters, any order', 'Small alphabet'] },
    dryRun: {
      input: 'rat\ncar',
      steps: [
        { note: 'After s: a1 r1 t1. After t: a0 r0 t1 c−1.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort both', idea: 'Equal after sorting.', code: java`
char[] a = s.toCharArray(), b = t.toCharArray(); Arrays.sort(a); Arrays.sort(b); return Arrays.equals(a, b);`, tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting is more work than needed.' },
      { level: 'optimal', name: 'Count letters', idea: '26 counters.', code: prog(HEAD, TWO, java`
        if (s.length() != t.length()) { System.out.println(false); return; }
        int[] f = new int[26];
        for (int i = 0; i < s.length(); i++) { f[s.charAt(i) - 'a']++; f[t.charAt(i) - 'a']--; }
        boolean ok = true;
        for (int v : f) if (v != 0) ok = false;
        System.out.println(ok);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass and a fixed-size array.', gain: 'Linear.' },
    ],
    edgeCases: ['Different lengths: false at once.', 'For Unicode, use a hash map instead of 26 counters.'],
    related: ['a2z-isomorphic-strings', 'a2z-frequency-sort', 'a2z-count-frequencies'],
  },
];
