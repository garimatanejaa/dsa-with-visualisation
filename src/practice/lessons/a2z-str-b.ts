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

export const A2Z_STR_B: Lesson[] = [
  {
    id: 'a2z-frequency-sort',
    viz: 'hash-count',
    gist: 'Reorder the characters so that more frequent characters come first, each character’s copies together. Here ties go to the smaller character code, so the output is unique. The program reads the string.',
    example: 'tree → eert; Aabb → bbAa.',
    intuition: 'Count each character, then output characters by count from high to low. Counts are at most n, so instead of sorting you can drop each character into a bucket indexed by its count and walk the buckets from n down to 1.',
    pattern: { name: 'Counting + bucket by frequency', signals: ['Order by how often something appears', 'Top k frequent'] },
    dryRun: {
      input: 'tree',
      steps: [
        { note: 'Counts: e 2, r 1, t 1.', state: '' },
        { note: 'Bucket 2: e. Bucket 1: r, t (smaller code first).', state: 'eert' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort characters with a comparator', idea: 'Count, then sort the characters by (count desc, code asc).', code: java`
Character[] cs = ...; Arrays.sort(cs, (x, y) -> f[x] != f[y] ? f[y] - f[x] : x - y);`, tc: 'O(n log n)', sc: 'O(n)', why: 'Sorts all n characters.' },
      { level: 'optimal', name: 'Bucket sort by count', idea: 'bucket[c] lists the characters seen exactly c times.', code: prog(HEAD, ONE, java`
        int[] f = new int[128];
        for (char c : s.toCharArray()) f[c]++;
        List<List<Character>> bucket = new ArrayList<>();
        for (int i = 0; i <= s.length(); i++) bucket.add(new ArrayList<>());
        for (char c = 0; c < 128; c++) if (f[c] > 0) bucket.get(f[c]).add(c);   // ascending codes
        StringBuilder sb = new StringBuilder();
        for (int cnt = s.length(); cnt >= 1; cnt--)
            for (char c : bucket.get(cnt)) sb.append(String.valueOf(c).repeat(cnt));
        System.out.println(sb);
    }
}`), tc: 'O(n + alphabet)', sc: 'O(n)', why: 'No comparison sort.', gain: 'Linear.' },
    ],
    edgeCases: ['Upper and lower case are different characters.', 'LeetCode accepts any tie order; this version fixes one.'],
    related: ['a2z-valid-anagram', 'a2z-highest-lowest-frequency', '/t/sorting'],
  },
  {
    id: 'a2z-nesting-depth',
    gist: 'A valid expression contains digits, operators and parentheses. Find the deepest nesting of parentheses. Here the program reads the expression.',
    example: '(1+(2*3)+((8)/4))+1 → 3.',
    intuition: 'The depth at any moment is the number of currently open parentheses. Count up on “(”, down on “)”, and remember the largest value seen.',
    pattern: { name: 'Running depth counter', signals: ['Parentheses depth', 'Only balance matters'] },
    viz: 'stack',
    dryRun: {
      input: '(1+(2*3)+((8)/4))+1',
      steps: [
        { note: '“(” depth 1, “(” depth 2, “)” back to 1.', state: 'max 2' },
        { note: '“((” depth 3.', state: 'max 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Stack of open brackets', idea: 'Push on “(”, pop on “)”, track the stack size.', code: java`
Deque<Character> st = new ArrayDeque<>(); for (char c : s.toCharArray()) { if (c == '(') { st.push(c); best = Math.max(best, st.size()); } else if (c == ')') st.pop(); }`, tc: 'O(n)', sc: 'O(n)', why: 'The stack contents are never used.' },
      { level: 'optimal', name: 'Counter', idea: 'depth++ / depth−−, keep the maximum.', code: prog(HEAD, ONE, java`
        int depth = 0, best = 0;
        for (char c : s.toCharArray()) {
            if (c == '(') best = Math.max(best, ++depth);
            else if (c == ')') depth--;
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One integer replaces the stack.', gain: 'Constant space.' },
    ],
    edgeCases: ['No parentheses: 0.', 'Other characters are ignored.'],
    related: ['a2z-remove-outer-parentheses', '/t/stacks-queues'],
  },
  {
    id: 'a2z-roman-to-integer',
    gist: 'Convert a Roman numeral (I, V, X, L, C, D, M, value 1 to 3999) to an integer. Here the program reads the numeral.',
    example: 'III → 3; LVIII → 58; MCMXCIV → 1994.',
    intuition: 'Usually symbols add up. The exception: a smaller symbol written before a larger one is subtracted (IV = 4, CM = 900). So for each symbol, look at the next one: subtract if the next is larger, otherwise add.',
    pattern: { name: 'Look-ahead by one', signals: ['Value depends on the neighbour'] },
    dryRun: {
      input: 'MCMXCIV',
      steps: [
        { note: 'M +1000. C before M: −100. M +1000.', state: '1900' },
        { note: 'X before C: −10. C +100. I before V: −1. V +5.', state: '1994' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Replace the six subtractive pairs first', idea: 'Handle IV, IX, XL, XC, CD, CM as tokens, then add singles.', code: java`
String[] pairs = {"CM","CD","XC","XL","IX","IV"}; int[] pv = {900,400,90,40,9,4}; /* scan, matching pairs before singles */`, tc: 'O(n)', sc: 'O(1)', why: 'More cases to write.' },
      { level: 'optimal', name: 'Compare with the next symbol', idea: 'Subtract when the next value is larger.', code: prog(HEAD, java`
    static int val(char c) {
        switch (c) {
            case 'I': return 1; case 'V': return 5; case 'X': return 10; case 'L': return 50;
            case 'C': return 100; case 'D': return 500; default: return 1000;
        }
    }
`, ONE, java`
        s = s.trim();
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = val(s.charAt(i));
            if (i + 1 < s.length() && v < val(s.charAt(i + 1))) total -= v;   // subtractive form
            else total += v;
        }
        System.out.println(total);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass with one look-ahead.', gain: 'Simple and complete.' },
    ],
    edgeCases: ['Repeated symbols like III simply add.', 'The input is assumed to be a valid numeral.'],
    related: ['a2z-atoi', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-atoi',
    gist: 'Parse a 32-bit signed integer from a line the way C’s atoi does: skip leading spaces, read one optional sign, read digits until a non-digit, and clamp to [−2^31, 2^31 − 1]. Anything else gives 0. Here the program reads the line.',
    example: '“   -042” → −42; “1337c0d3” → 1337; “words 987” → 0; “-91283472332” → −2147483648.',
    intuition: 'Follow the steps in order with an index. The only tricky part is overflow: before appending a digit d to result r, check whether r · 10 + d would pass the limit. If it would, clamp and stop.',
    pattern: { name: 'Careful parsing with an overflow guard', signals: ['String to number', 'Clamping'] },
    dryRun: {
      input: '   -042',
      steps: [
        { note: 'Skip three spaces; sign −.', state: '' },
        { note: 'Digits 0, 4, 2 → 42.', state: '−42' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect digits and use a big number', idea: 'Extract the digit run, parse as BigInteger, then clamp.', code: java`
BigInteger v = new BigInteger(sign + digits); v = v.max(MIN).min(MAX);`, tc: 'O(n)', sc: 'O(n)', why: 'Works, but hides the overflow reasoning interviewers ask for.' },
      { level: 'optimal', name: 'Single pass with an early clamp', idea: 'Stop as soon as the next digit would overflow.', code: prog(HEAD, ONE, java`
        int i = 0, n = s.length(), sign = 1;
        while (i < n && s.charAt(i) == ' ') i++;
        if (i < n && (s.charAt(i) == '+' || s.charAt(i) == '-')) sign = s.charAt(i++) == '-' ? -1 : 1;
        int r = 0;
        while (i < n && Character.isDigit(s.charAt(i))) {
            int d = s.charAt(i++) - '0';
            if (r > (Integer.MAX_VALUE - d) / 10) {               // r*10 + d would overflow
                System.out.println(sign == 1 ? Integer.MAX_VALUE : Integer.MIN_VALUE);
                return;
            }
            r = r * 10 + d;
        }
        System.out.println(sign * r);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Never forms an out-of-range value.', gain: 'No big-number arithmetic.' },
    ],
    edgeCases: ['Only spaces are skipped, not tabs.', 'A sign with no digits gives 0.', '−2147483648 itself: the guard clamps to MIN, which is the right value.', 'Character.isDigit also accepts non-ASCII digits; the tests use ASCII.'],
    related: ['a2z-reverse-integer', 'a2z-roman-to-integer', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-count-k-distinct',
    gist: 'Count the substrings that contain exactly k distinct characters. Here the program reads a lowercase string on the first line and k on the second.',
    example: 'aba with k = 2 → 3 (ab, ba, aba).',
    intuition: '“Exactly k” is awkward for a sliding window, but “at most k” is easy: for each right end, shrink the left end until at most k distinct remain; every start from left to right then works, adding right − left + 1. Then exactly(k) = atMost(k) − atMost(k − 1).',
    pattern: { name: 'Exactly k = at most k − at most k − 1', signals: ['Count subarrays with exactly k of something', 'Sliding window with counts'] },
    dryRun: {
      input: 'aba\n2',
      steps: [
        { note: 'atMost(2): every substring qualifies → 6.', state: '' },
        { note: 'atMost(1): a, b, a → 3.', state: '6 − 3 = 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every start, extend right', idea: 'Track distinct letters as the end moves.', code: java`
for (int i = 0; i < n; i++) { int[] f = new int[26]; int d = 0; for (int j = i; j < n; j++) { if (f[s.charAt(j) - 'a']++ == 0) d++; if (d == k) cnt++; else if (d > k) break; } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Two sliding windows', idea: 'atMost(k) − atMost(k − 1).', code: prog(HEAD, java`
    static long atMost(String s, int k) {
        if (k < 0) return 0;
        int[] f = new int[26];
        int left = 0, distinct = 0;
        long total = 0;
        for (int right = 0; right < s.length(); right++) {
            if (f[s.charAt(right) - 'a']++ == 0) distinct++;
            while (distinct > k)
                if (--f[s.charAt(left++) - 'a'] == 0) distinct--;
            total += right - left + 1;               // all starts in [left, right]
        }
        return total;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        System.out.println(atMost(s, k) - atMost(s, k - 1));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each pointer moves forward only.', gain: 'Linear.' },
    ],
    edgeCases: ['k larger than 26 gives 0.', 'The count reaches about n² / 2: use a long.'],
    related: ['a2z-longest-subarray-sum-k-pos', 'cses-2428', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'a2z-longest-palindromic-substring',
    gist: 'Find the longest substring that reads the same backwards. On a tie, print the one that starts first. Here the program reads the string.',
    example: 'babad → bab; cbbd → bb.',
    intuition: 'Every palindrome grows outwards from a centre, which is a character (odd length) or a gap between two characters (even length). There are 2n − 1 centres; from each, expand while both ends match. That is O(n²) time with O(1) space, which beats storing a DP table.',
    pattern: { name: 'Expand around each centre', signals: ['Longest palindrome', 'O(n²) is fine for n ≤ a few thousand'] },
    dryRun: {
      input: 'babad',
      steps: [
        { note: 'Centre 1 (a): expand to bab.', state: 'best bab' },
        { note: 'Centre 2 (b): aba, same length, starts later.', state: 'bab' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every substring', idea: 'Test each substring with two pointers.', code: java`
for (int i = 0; i < n; i++) for (int j = i; j < n; j++) if (isPal(s, i, j) && j - i + 1 > best) { best = j - i + 1; start = i; }`, tc: 'O(n³)', sc: 'O(1)', why: 'Cubic.' },
      { level: 'better', name: 'DP table', idea: 'pal[i][j] = s[i] == s[j] and pal[i + 1][j − 1].', code: java`
boolean[][] p = new boolean[n][n]; for (int len = 1; len <= n; len++) for (int i = 0; i + len - 1 < n; i++) { int j = i + len - 1; p[i][j] = s.charAt(i) == s.charAt(j) && (len < 3 || p[i + 1][j - 1]); }`, tc: 'O(n²)', sc: 'O(n²)', why: 'Quadratic memory.', gain: 'Quadratic time.' },
      { level: 'optimal', name: 'Expand around centres', idea: '2n − 1 centres, each expanded as far as it goes.', code: prog(HEAD, ONE, java`
        int bestLen = s.isEmpty() ? 0 : 1, bestStart = 0;
        for (int c = 0; c < 2 * s.length() - 1; c++) {
            int l = c / 2, r = l + c % 2;            // odd centre or the gap after l
            while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
            int len = r - l - 1;
            if (len > bestLen || (len == bestLen && l + 1 < bestStart)) { bestLen = len; bestStart = l + 1; }
        }
        System.out.println(s.substring(bestStart, bestStart + bestLen));
    }
}`), tc: 'O(n²)', sc: 'O(1)', why: 'No table, same time as DP. Manacher’s algorithm does it in O(n).', gain: 'Constant space.' },
    ],
    edgeCases: ['One character.', 'All the same letter: the whole string.', 'Even-length palindromes need the gap centres.'],
    related: ['a2z-valid-palindrome', 'cses-1111', '/t/two-pointers'],
  },
  {
    id: 'a2z-sum-of-beauty',
    gist: 'The beauty of a string is the count of its most frequent letter minus the count of its least frequent letter (among letters present). Sum the beauty of every substring. Here the program reads a lowercase string of length up to 500.',
    example: 'aabcb → 5.',
    intuition: 'Fix the start, extend the end one letter at a time and update 26 counts. For each substring, scan the 26 counts for the largest and the smallest non-zero value. That is 26 · n² operations, fine for n = 500.',
    pattern: { name: 'All substrings with incremental counts', signals: ['Sum over all substrings', 'Small n'] },
    dryRun: {
      input: 'aabcb',
      steps: [
        { note: 'Non-zero beauties: aab 1, aabc 1, aabcb 1, abcb 1, bcb 1.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recount each substring', idea: 'Count letters from scratch for every substring.', code: java`
for (i) for (j) { int[] f = count(s, i, j); total += max(f) - minNonZero(f); }`, tc: 'O(n³)', sc: 'O(1)', why: 'Recounting costs O(n) each time.' },
      { level: 'optimal', name: 'Extend the end, keep counts', idea: 'Add one letter, then scan 26 counts.', code: prog(HEAD, ONE, java`
        s = s.trim();
        long total = 0;
        for (int i = 0; i < s.length(); i++) {
            int[] f = new int[26];
            for (int j = i; j < s.length(); j++) {
                f[s.charAt(j) - 'a']++;
                int mx = 0, mn = Integer.MAX_VALUE;
                for (int v : f) if (v > 0) { mx = Math.max(mx, v); mn = Math.min(mn, v); }
                total += mx - mn;
            }
        }
        System.out.println(total);
    }
}`), tc: 'O(26 · n²)', sc: 'O(26)', why: 'Each substring costs a constant 26 steps.', gain: 'From cubic to quadratic.' },
    ],
    edgeCases: ['Substrings with one distinct letter have beauty 0.', 'The total can exceed an int for longer strings: use a long.'],
    related: ['a2z-count-k-distinct', 'a2z-frequency-sort', '/t/arrays-hashing'],
  },
];
