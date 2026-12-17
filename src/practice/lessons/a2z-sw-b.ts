import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

export const A2Z_SW_B: Lesson[] = [
  {
    id: 'a2z-at-most-k-distinct',
    gist: 'Find the length of the longest substring that uses at most k different characters. Here the program reads a lowercase string (up to 10⁵ letters) on the first line and k on the second, and prints the length.',
    example: 'eceba with k = 2 → 3 (ece). aa with k = 1 → 2. abc with k = 0 → 0.',
    intuition: 'This is the general form of “fruit into baskets”. Keep counts of the letters in the window and how many distinct letters it has. Add on the right; while there are more than k distinct letters, drop from the left. Every valid window is a candidate.',
    pattern: { name: 'Window with at most k distinct values', signals: ['At most k kinds', 'Longest contiguous stretch'] },
    viz: 'window',
    dryRun: {
      input: 'eceba, k = 2',
      steps: [
        { note: 'e c e: two kinds, length 3.', state: 'best 3' },
        { note: 'b: three kinds. Drop e (one e still inside), then drop c (gone). Window e b.', state: '' },
        { note: 'a: three kinds again, drop e. Window b a. Best stays 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every start', idea: 'Extend while the set has at most k letters.', code: java`
for (int i = 0; i < n; i++) {
    Set<Character> kinds = new HashSet<>();
    for (int j = i; j < n; j++) { kinds.add(s.charAt(j)); if (kinds.size() > k) break; best = Math.max(best, j - i + 1); }
}`, tc: 'O(n²)', sc: 'O(26)', why: 'Restarts from each index.' },
      { level: 'better', name: 'Shrinking window', idea: 'Counts plus a distinct counter; shrink with a while loop.', code: java`
for (int r = 0; r < n; r++) {
    if (cnt[s.charAt(r) - 'a']++ == 0) kinds++;
    while (kinds > k) if (--cnt[s.charAt(l++) - 'a'] == 0) kinds--;
    best = Math.max(best, r - l + 1);
}`, tc: 'O(n)', sc: 'O(26)', why: 'Linear already.' },
      { level: 'optimal', name: 'Never-shrinking window', idea: 'Slide by one when invalid; the final size is the answer.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        int[] cnt = new int[26];
        int left = 0, kinds = 0;
        for (int r = 0; r < s.length(); r++) {
            if (cnt[s.charAt(r) - 'a']++ == 0) kinds++;
            if (kinds > k) {                                    // slide, do not shrink
                if (--cnt[s.charAt(left) - 'a'] == 0) kinds--;
                left++;
            }
        }
        System.out.println(s.length() - left);
    }
}`), tc: 'O(n)', sc: 'O(26)', why: 'One step of the left edge per invalid step.', gain: 'Same idea as max consecutive ones III: the window keeps its best size.' },
    ],
    edgeCases: ['k = 0: length 0.', 'k ≥ distinct letters in s: the whole string.'],
    related: ['a2z-fruit-into-baskets', 'a2z-subarrays-k-different', 'a2z-longest-substring-no-repeat', '/t/sliding-window'],
  },
  {
    id: 'a2z-subarrays-k-different',
    gist: 'Count the subarrays that contain exactly k different values. Here the program reads “n k” (n up to 2·10⁴) and the values (1 to n) and prints the count.',
    example: '1 2 1 2 3 with k = 2 → 7. 1 2 1 3 4 with k = 3 → 3.',
    intuition: '“Exactly k distinct” does not slide, because adding a repeated value keeps the window valid while adding a new one breaks it. “At most k distinct” does slide: for each right end, every start from the left edge to r works, so add r − left + 1. Then exactly(k) = atMost(k) − atMost(k − 1).',
    pattern: { name: 'Exactly k = at most k − at most k − 1', signals: ['Count subarrays with exactly k kinds'] },
    viz: 'window',
    dryRun: {
      input: '1 2 1 2 3, k = 2',
      steps: [
        { note: 'atMost(2): ends 0..4 add 1, 2, 3, 4, 2 → 12.', state: '12' },
        { note: 'atMost(1): every end adds 1 → 5.', state: '5' },
        { note: '12 − 5 = 7.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray with a set', idea: 'Fix the start, extend, count when the set size is k.', code: java`
for (int i = 0; i < n; i++) {
    Set<Integer> kinds = new HashSet<>();
    for (int j = i; j < n; j++) { kinds.add(a[j]); if (kinds.size() == k) cnt++; else if (kinds.size() > k) break; }
}`, tc: 'O(n²)', sc: 'O(n)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Two at-most windows', idea: 'atMost(k) − atMost(k − 1), each a sliding window with counts.', code: prog(HEAD, java`
    static long atMost(int[] a, int k) {
        if (k <= 0) return 0;
        int[] cnt = new int[a.length + 1];
        long total = 0;
        int left = 0, kinds = 0;
        for (int r = 0; r < a.length; r++) {
            if (cnt[a[r]]++ == 0) kinds++;
            while (kinds > k) if (--cnt[a[left++]] == 0) kinds--;
            total += r - left + 1;              // starts left..r all work
        }
        return total;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        System.out.println(atMost(a, k) - atMost(a, k - 1));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two linear passes.', gain: 'Turns an exact count, which cannot slide, into two counts that can.' },
    ],
    edgeCases: ['k bigger than the number of distinct values: 0.', 'Long count: up to about n²/2.'],
    related: ['a2z-binary-subarrays-sum', 'a2z-nice-subarrays', 'a2z-at-most-k-distinct', '/t/sliding-window'],
  },
  {
    id: 'a2z-minimum-window-substring',
    gist: 'Given strings s and t, find the shortest substring of s that contains every character of t, with repeats counted (if t has two a, the window needs two a). Here the program reads s and t (each up to 10⁵ letters, upper and lower case) on two lines and prints the shortest window, the leftmost if several tie, or -1 if there is none.',
    example: 's = ADOBECODEBANC, t = ABC → BANC. s = a, t = aa → -1.',
    intuition: 'Count what t needs. Grow the window to the right and keep a single number “missing” = how many required characters are still not covered. When missing hits 0 the window is valid: shrink from the left as long as it stays valid, record it, then drop one more character to make it invalid and keep growing.',
    pattern: { name: 'Expand until valid, shrink while valid', signals: ['Shortest window covering a multiset', 'Need counts, not just presence'] },
    viz: 'window',
    dryRun: {
      input: 'ADOBECODEBANC / ABC',
      steps: [
        { note: 'Grow to ADOBEC: missing 0. Shrink: A is needed, stop. Record length 6.', state: 'ADOBEC' },
        { note: 'Drop A, grow to …BA (index 10): valid again, shrink to CODEBA. Length 6, not shorter.', state: '' },
        { note: 'Drop C, grow to C at 12: shrink to BANC, length 4.', state: 'BANC' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every substring, check coverage', idea: 'For each start, extend until it covers t.', code: java`
for (int i = 0; i < n; i++) {
    int[] have = new int[128];
    for (int j = i; j < n; j++) { have[s.charAt(j)]++; if (covers(have, need)) { update(i, j); break; } }
}`, tc: 'O(n² · 52)', sc: 'O(128)', why: 'Quadratic with a coverage check inside.' },
      { level: 'optimal', name: 'Sliding window with a missing counter', idea: 'need[c] goes negative for extra copies; missing counts only useful ones.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int missing = t.length(), left = 0, bestLen = Integer.MAX_VALUE, bestStart = 0;
        for (int r = 0; r < s.length(); r++) {
            if (need[s.charAt(r)]-- > 0) missing--;          // this copy was still needed
            if (missing > 0) continue;
            while (need[s.charAt(left)] < 0) need[s.charAt(left++)]++;   // drop extras
            if (r - left + 1 < bestLen) { bestLen = r - left + 1; bestStart = left; }
            need[s.charAt(left++)]++;                        // break validity, move on
            missing++;
        }
        System.out.println(bestLen == Integer.MAX_VALUE ? "-1" : s.substring(bestStart, bestStart + bestLen));
    }
}`), tc: 'O(|s| + |t|)', sc: 'O(128)', why: 'Each index is added once and removed once.', gain: 'One integer, missing, replaces the 52-letter coverage check.' },
    ],
    edgeCases: ['t longer than s: -1.', 'Repeated letters in t must be matched by count.', 'Case matters: a and A are different.'],
    related: ['a2z-minimum-window-subsequence', 'a2z-substrings-three-chars', '/t/sliding-window'],
  },
  {
    id: 'a2z-minimum-window-subsequence',
    gist: 'Given strings s and t, find the shortest substring of s that contains t as a subsequence (t’s letters in order, not necessarily next to each other). Here the program reads s (up to 2·10⁴ letters) and t (up to 100) on two lines and prints the shortest such window, the leftmost if several tie, or -1 if there is none.',
    example: 's = abcdebdde, t = bde → bcde. s = abc, t = d → -1.',
    intuition: 'Scan forward matching t greedily; when the last letter of t matches at index end, some valid window ends there. To find the tightest start for that end, walk backwards from end matching t from its last letter. That gives the shortest window ending at end. Record it, then restart the forward scan one past that start.',
    pattern: { name: 'Forward match, backward tighten', signals: ['Subsequence must fit in a window', 'Order matters, so counts are not enough'] },
    dryRun: {
      input: 'abcdebdde / bde',
      steps: [
        { note: 'Forward: b at 1, d at 3, e at 4. End = 4.', state: '' },
        { note: 'Backward from 4: e at 4, d at 3, b at 1. Window 1..4 = bcde.', state: 'best bcde' },
        { note: 'Restart at 2: b at 5, d at 6, e at 8. Backward: e 8, d 7, b 5 → bdde, same length, keep the left one.', state: 'bcde' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every start, greedy match', idea: 'From each start, match t greedily and record the end.', code: java`
for (int i = 0; i < n; i++) {
    if (s.charAt(i) != t.charAt(0)) continue;
    int j = 0, k = i;
    while (k < n && j < m) { if (s.charAt(k) == t.charAt(j)) j++; k++; }
    if (j == m && k - i < bestLen) { bestLen = k - i; bestStart = i; }
}`, tc: 'O(n · n) worst case', sc: 'O(1)', why: 'Each start may scan to the end.' },
      { level: 'better', name: 'DP of latest start', idea: 'dp[j] = latest start of a window that matches t[0..j] ending here; update per character.', code: java`
// start[j]: best (largest) start index so that t[0..j] is a subsequence ending at or before i
for (int i = 0; i < n; i++)
    for (int j = m - 1; j >= 0; j--)
        if (s.charAt(i) == t.charAt(j)) start[j] = (j == 0) ? i : start[j - 1];`, tc: 'O(n · m)', sc: 'O(m)', why: 'Steady n·m, no restarts.' },
      { level: 'optimal', name: 'Forward then backward two pointers', idea: 'Find an end, tighten backward, jump past the start.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int n = s.length(), m = t.length();
        int bestLen = Integer.MAX_VALUE, bestStart = -1;
        int i = 0;
        while (i < n) {
            int j = 0;
            while (i < n) {                              // forward: match all of t
                if (s.charAt(i) == t.charAt(j) && ++j == m) break;
                i++;
            }
            if (i == n) break;
            int end = i;
            j = m - 1;
            while (j >= 0) {                             // backward: tightest start
                if (s.charAt(i) == t.charAt(j)) j--;
                i--;
            }
            int start = i + 1;
            if (end - start + 1 < bestLen) { bestLen = end - start + 1; bestStart = start; }
            i = start + 1;                               // the next window starts later
        }
        System.out.println(bestStart < 0 ? "-1" : s.substring(bestStart, bestStart + bestLen));
    }
}`), tc: 'O(n · m) worst case, usually far less', sc: 'O(1)', why: 'Backward walks are bounded by the window, and windows move strictly right.', gain: 'No table, and fast on typical inputs.' },
    ],
    edgeCases: ['No match: -1.', 'Ties: keep the first, so update only on strictly shorter.', 'Single-letter t: the first occurrence.'],
    related: ['a2z-minimum-window-substring', 'a2z-lcs', '/t/sliding-window'],
  },
];
