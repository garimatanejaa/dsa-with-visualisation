import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

// first line "n k", second line the n values
const READ_NK = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

export const A2Z_SW_A: Lesson[] = [
  {
    id: 'a2z-longest-substring-no-repeat',
    gist: 'Find the length of the longest substring with no repeated character. Here the program reads one line (0 to 5·10⁴ printable characters, no spaces) and prints the length.',
    example: 'abcabcbb → 3 (abc). bbbbb → 1. pwwkew → 3 (wke).',
    intuition: 'Grow a window to the right one character at a time. If the new character is already in the window, the window must start just after its previous position, so jump the left edge there (never backwards). Storing the last index of each character makes the jump O(1).',
    pattern: { name: 'Variable sliding window with last-seen index', signals: ['Longest substring with a “no repeats” rule', 'Window grows right, shrinks left'] },
    viz: 'window',
    dryRun: {
      input: 'abcabcbb',
      steps: [
        { note: 'a b c: window 0..2, length 3.', state: 'best 3' },
        { note: 'a at 3: last a at 0, left → 1. Window bca.', state: 'best 3' },
        { note: 'b at 4: left → 2. c at 5: left → 3. b at 6: left → 5. b at 7: left → 7.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every substring', idea: 'For each start, extend while characters stay unique (with a set).', code: java`
for (int i = 0; i < n; i++) {
    Set<Character> seen = new HashSet<>();
    for (int j = i; j < n && seen.add(s.charAt(j)); j++) best = Math.max(best, j - i + 1);
}`, tc: 'O(n · alphabet)', sc: 'O(alphabet)', why: 'Restarts from every index.' },
      { level: 'better', name: 'Window with a set, shrink step by step', idea: 'On a repeat, remove characters from the left until it is gone.', code: java`
for (int r = 0; r < n; r++) {
    while (window.contains(s.charAt(r))) window.remove(s.charAt(l++));
    window.add(s.charAt(r));
    best = Math.max(best, r - l + 1);
}`, tc: 'O(n)', sc: 'O(alphabet)', why: 'Linear, but the left edge may crawl.' },
      { level: 'optimal', name: 'Jump the left edge with last-seen indexes', idea: 'left = max(left, last[c] + 1).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        if (s == null) s = "";
        int[] last = new int[128];
        Arrays.fill(last, -1);
        int left = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (last[c] >= left) left = last[c] + 1;   // jump past the earlier copy
            last[c] = r;
            best = Math.max(best, r - left + 1);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(alphabet)', why: 'One pass, each step O(1).', gain: 'No inner loop at all.' },
    ],
    edgeCases: ['Empty string: 0.', 'Only move left forward: last[c] may be before the window (abba).'],
    related: ['a2z-at-most-k-distinct', 'a2z-fruit-into-baskets', '/t/sliding-window'],
  },
  {
    id: 'a2z-max-consecutive-ones-iii',
    gist: 'In an array of 0s and 1s, find the longest run of 1s you can get by flipping at most k zeros. Here the program reads “n k” (n up to 2·10⁵) and the values and prints the length.',
    example: '1 1 1 0 0 0 1 1 1 1 0 with k = 2 → 6.',
    intuition: 'Rephrase: the longest window containing at most k zeros. Extend right; when the window has too many zeros, move left until it is valid again. Even better, never shrink: when invalid, slide the whole window one step, so its size only grows and ends as the best size.',
    pattern: { name: 'Window with at most k bad items', signals: ['Longest subarray with a budget of exceptions'] },
    viz: 'window',
    dryRun: {
      input: '1 1 0 0 1, k = 1',
      steps: [
        { note: '1 1 0: one zero, length 3.', state: 'best 3' },
        { note: 'Add 0: two zeros. Slide: drop 1 at the left. Still 2 zeros, size stays 3.', state: '' },
        { note: 'Add 1, drop 1: window 0 0 1, still invalid; size 3 is the answer.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every window', idea: 'For each start, extend while zeros ≤ k.', code: java`
for (int i = 0; i < n; i++) {
    int zeros = 0;
    for (int j = i; j < n; j++) { if (a[j] == 0) zeros++; if (zeros > k) break; best = Math.max(best, j - i + 1); }
}`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Shrink with a while loop', idea: 'Move left until zeros ≤ k.', code: java`
for (int r = 0; r < n; r++) {
    if (a[r] == 0) zeros++;
    while (zeros > k) if (a[l++] == 0) zeros--;
    best = Math.max(best, r - l + 1);
}`, tc: 'O(n)', sc: 'O(1)', why: 'Linear; each index enters and leaves once.' },
      { level: 'optimal', name: 'Never-shrinking window', idea: 'When invalid, move left by one only; the final window size is the answer.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        int left = 0, zeros = 0;
        for (int r = 0; r < n; r++) {
            if (a[r] == 0) zeros++;
            if (zeros > k) {                     // slide instead of shrinking
                if (a[left] == 0) zeros--;
                left++;
            }
        }
        System.out.println(n - left);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Exactly one step of the left edge per invalid step.', gain: 'No inner loop and no max bookkeeping.' },
    ],
    edgeCases: ['k = 0: longest run of 1s.', 'k ≥ number of zeros: n.'],
    related: ['a2z-character-replacement', 'a2z-max-consecutive-ones', '/t/sliding-window'],
  },
  {
    id: 'a2z-fruit-into-baskets',
    gist: 'Walking along a row of trees, you collect one fruit per tree into two baskets, each basket holding one fruit type. Find the most fruit you can collect from a contiguous stretch, which means the longest subarray with at most two distinct values. Here the program reads n (up to 10⁵) and the fruit types (0 to n − 1) and prints the count.',
    example: '1 2 1 → 3. 0 1 2 2 → 3. 1 2 3 2 2 → 4.',
    intuition: 'Keep a window and a count of each type inside it. Add the next tree; if the window now has three types, drop trees from the left until one type disappears. The longest valid window seen is the answer.',
    pattern: { name: 'Window with at most k distinct values', signals: ['At most two kinds', 'Longest contiguous stretch'] },
    viz: 'window',
    dryRun: {
      input: '1 2 3 2 2',
      steps: [
        { note: '1 2: two types, length 2.', state: 'best 2' },
        { note: '3: three types. Drop 1. Window 2 3.', state: '' },
        { note: '2, 2: window 2 3 2 2, length 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every start', idea: 'Extend while the set of types has size ≤ 2.', code: java`
for (int i = 0; i < n; i++) {
    Set<Integer> types = new HashSet<>();
    for (int j = i; j < n; j++) { types.add(a[j]); if (types.size() > 2) break; best = Math.max(best, j - i + 1); }
}`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Sliding window with counts', idea: 'Shrink while more than two types are inside.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        int[] cnt = new int[n];
        int left = 0, kinds = 0, best = 0;
        for (int r = 0; r < n; r++) {
            if (cnt[a[r]]++ == 0) kinds++;
            while (kinds > 2) if (--cnt[a[left++]] == 0) kinds--;
            best = Math.max(best, r - left + 1);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(n) for counts', why: 'Each tree enters and leaves the window once.', gain: 'Same template solves “at most k distinct” for any k.' },
    ],
    edgeCases: ['One type only: n.', 'Use an array for counts when types are small integers; a map otherwise.'],
    related: ['a2z-at-most-k-distinct', 'a2z-longest-substring-no-repeat', '/t/sliding-window'],
  },
  {
    id: 'a2z-character-replacement',
    gist: 'You may change at most k characters of an uppercase string. Find the longest substring that can be made of a single repeated letter. Here the program reads the string (up to 10⁵ letters) and k, and prints the length.',
    example: 'ABAB with k = 2 → 4. AABABBA with k = 1 → 4.',
    intuition: 'A window can become one letter if (window length − count of its most common letter) ≤ k: change everything else. Slide a window and keep letter counts. The trick: the best answer only improves when the most common count grows, so you can keep the historical maximum count instead of recomputing it after the window shrinks, and slide the window instead of shrinking it.',
    pattern: { name: 'Window where length − max frequency ≤ k', signals: ['Make a stretch uniform with limited changes'] },
    viz: 'window',
    dryRun: {
      input: 'AABABBA, k = 1',
      steps: [
        { note: 'AABA: max count 3 (A), 4 − 3 = 1 ≤ 1. Length 4.', state: 'best 4' },
        { note: 'Add B: AABAB, 5 − 3 = 2 > 1. Slide: drop A.', state: '' },
        { note: 'The window keeps size 4 to the end.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every substring', idea: 'For each start, extend and track the max count.', code: java`
for (int i = 0; i < n; i++) {
    int[] c = new int[26]; int mx = 0;
    for (int j = i; j < n; j++) { mx = Math.max(mx, ++c[s.charAt(j) - 'A']); if (j - i + 1 - mx <= k) best = Math.max(best, j - i + 1); }
}`, tc: 'O(n²)', sc: 'O(26)', why: 'Quadratic.' },
      { level: 'better', name: 'Window, recompute max after shrinking', idea: 'Shrink while invalid, recomputing the max count over 26 letters.', code: java`
while (r - l + 1 - maxOf(count) > k) count[s.charAt(l++) - 'A']--;`, tc: 'O(26 · n)', sc: 'O(26)', why: 'Linear, with a 26 factor.' },
      { level: 'optimal', name: 'Keep the historical max, slide when invalid', idea: 'maxCount never decreases; the window only grows or slides.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        int[] count = new int[26];
        int left = 0, maxCount = 0;
        for (int r = 0; r < s.length(); r++) {
            maxCount = Math.max(maxCount, ++count[s.charAt(r) - 'A']);
            if (r - left + 1 - maxCount > k) count[s.charAt(left++) - 'A']--;   // slide
        }
        System.out.println(s.length() - left);
    }
}`), tc: 'O(n)', sc: 'O(26)', why: 'A stale maxCount can only keep the window at a size already proven possible.', gain: 'Drops the 26 factor.' },
    ],
    edgeCases: ['k ≥ length: the whole string.', 'Why a stale max is safe: the window never shrinks below a size that was valid earlier.'],
    related: ['a2z-max-consecutive-ones-iii', 'a2z-longest-substring-no-repeat', '/t/sliding-window'],
  },
  {
    id: 'a2z-binary-subarrays-sum',
    gist: 'In an array of 0s and 1s, count the subarrays whose sum equals goal. Here the program reads “n goal” (n up to 3·10⁴) and the values, and prints the count.',
    example: '1 0 1 0 1 with goal 2 → 4. 0 0 0 0 0 with goal 0 → 15.',
    intuition: 'A window with “sum exactly goal” does not slide cleanly, because zeros let it grow without changing the sum. But “sum at most goal” does: for each right end, count windows ending there. Then exactly(goal) = atMost(goal) − atMost(goal − 1).',
    pattern: { name: 'Exactly k = at most k − at most k − 1', signals: ['Count subarrays with an exact total', 'Non-negative values'] },
    viz: 'window',
    dryRun: {
      input: '1 0 1 0 1, goal 2',
      steps: [
        { note: 'atMost(2): windows ending at 0..4 add 1, 2, 3, 4, 4 → 14.', state: '14' },
        { note: 'atMost(1): windows ending at 0..4 add 1, 2, 2, 3, 2 → 10.', state: '10' },
        { note: '14 − 10 = 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray', idea: 'Fix the start, extend, count when the sum hits goal.', code: java`
for (int i = 0; i < n; i++) { int s = 0; for (int j = i; j < n; j++) { s += a[j]; if (s == goal) cnt++; } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Prefix sums with a count map', idea: 'Count earlier prefixes equal to prefix − goal.', code: java`
int[] seen = new int[n + 1]; seen[0] = 1; int p = 0;
for (int x : a) { p += x; if (p >= goal) cnt += seen[p - goal]; seen[p]++; }`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but needs the extra table.' },
      { level: 'optimal', name: 'Two sliding windows', idea: 'atMost(goal) − atMost(goal − 1), each O(n) and O(1) space.', code: prog(HEAD, java`
    static long atMost(int[] a, int goal) {
        if (goal < 0) return 0;
        long count = 0;
        int left = 0, sum = 0;
        for (int r = 0; r < a.length; r++) {
            sum += a[r];
            while (sum > goal) sum -= a[left++];
            count += r - left + 1;                 // every window ending at r
        }
        return count;
    }

    public static void main(String[] args) throws IOException {`, READ_NK.replace('k = Integer', 'goal = Integer').replace('int n = Integer.parseInt(st.nextToken()), k', 'int n = Integer.parseInt(st.nextToken()), goal'), java`
        System.out.println(atMost(a, goal) - atMost(a, goal - 1));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two linear passes, no table.', gain: 'Constant extra memory.' },
    ],
    edgeCases: ['goal = 0: atMost(−1) is 0.', 'Count in long for big n.'],
    related: ['a2z-nice-subarrays', 'a2z-subarray-sum-k', 'a2z-subarrays-k-different', '/t/sliding-window'],
  },
  {
    id: 'a2z-nice-subarrays',
    gist: 'Count the subarrays that contain exactly k odd numbers. Here the program reads “n k” (n up to 5·10⁴) and the values (1 to 10⁵) and prints the count.',
    example: '1 1 2 1 1 with k = 3 → 2. 2 2 2 1 2 2 1 2 2 2 with k = 2 → 16.',
    intuition: 'Only odd or even matters, so map each value to 1 (odd) or 0 (even). Now it is “subarrays with sum exactly k” on a 0/1 array: atMost(k) − atMost(k − 1) with a sliding window.',
    pattern: { name: 'Reduce to binary, then exactly = atMost − atMost', signals: ['Count subarrays with exactly k of some property'] },
    viz: 'window',
    dryRun: {
      input: '1 1 2 1 1, k = 3',
      steps: [
        { note: 'As bits: 1 1 0 1 1.', state: '' },
        { note: 'atMost(3) = 14, atMost(2) = 12.', state: '' },
        { note: '14 − 12 = 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray', idea: 'Count odds as you extend.', code: java`
for (int i = 0; i < n; i++) { int odd = 0; for (int j = i; j < n; j++) { odd += a[j] & 1; if (odd == k) cnt++; } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Two sliding windows on parity', idea: 'atMost(k) − atMost(k − 1).', code: prog(HEAD, java`
    static long atMost(int[] a, int k) {
        if (k < 0) return 0;
        long count = 0;
        int left = 0, odd = 0;
        for (int r = 0; r < a.length; r++) {
            odd += a[r] & 1;
            while (odd > k) odd -= a[left++] & 1;
            count += r - left + 1;
        }
        return count;
    }

    public static void main(String[] args) throws IOException {`, READ_NK, java`
        System.out.println(atMost(a, k) - atMost(a, k - 1));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two linear passes.', gain: 'Same code as binary subarrays with sum.' },
    ],
    edgeCases: ['k larger than the number of odd values: 0.', 'Long counts for big n.'],
    related: ['a2z-binary-subarrays-sum', 'a2z-subarrays-k-different', '/t/sliding-window'],
  },
  {
    id: 'a2z-substrings-three-chars',
    gist: 'In a string over the letters a, b and c, count the substrings that contain each of the three letters at least once. Here the program reads the string (3 to 5·10⁴ letters) and prints the count.',
    example: 'abcabc → 10. aaacb → 3. abc → 1.',
    intuition: 'For each right end r, a substring ending at r is good exactly when it starts at or before the smallest of the last positions of a, b and c. So the number of good substrings ending at r is that smallest last position + 1. Track the three last positions as you go.',
    pattern: { name: 'Count by right end using last positions', signals: ['Substrings containing all of a small set', 'Count, not longest'] },
    dryRun: {
      input: 'abcabc',
      steps: [
        { note: 'r = 2: last a 0, b 1, c 2 → min 0 → 1.', state: '1' },
        { note: 'r = 3: last a 3 → min 1 → 2. r = 4: min 2 → 3. r = 5: min 3 → 4.', state: '1 + 2 + 3 + 4' },
        { note: 'Total 10.', state: '10' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every substring', idea: 'Extend each start, stop at the first good end, add all longer ends at once.', code: java`
for (int i = 0; i < n; i++) {
    int[] c = new int[3];
    for (int j = i; j < n; j++) { c[s.charAt(j) - 'a']++; if (c[0] > 0 && c[1] > 0 && c[2] > 0) { cnt += n - j; break; } }
}`, tc: 'O(n²) worst case', sc: 'O(1)', why: 'Long runs of one letter make it quadratic.' },
      { level: 'optimal', name: 'Last positions', idea: 'Add min(last a, last b, last c) + 1 for each right end.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int[] last = { -1, -1, -1 };
        long count = 0;
        for (int r = 0; r < s.length(); r++) {
            last[s.charAt(r) - 'a'] = r;
            count += Math.min(last[0], Math.min(last[1], last[2])) + 1;   // starts 0..min are good
        }
        System.out.println(count);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, three integers.', gain: 'No window to shrink at all.' },
    ],
    edgeCases: ['Before all three letters appear, min is −1 and adds 0.', 'Use long: up to about 1.25·10⁹ substrings.'],
    related: ['a2z-minimum-window-substring', 'a2z-binary-subarrays-sum', '/t/sliding-window'],
  },
  {
    id: 'a2z-max-points-cards',
    gist: 'Cards lie in a row with point values. Take exactly k cards, each from the left end or the right end. Find the most points. Here the program reads “n k” (1 ≤ k ≤ n ≤ 10⁵) and the values (1 to 10⁴) and prints the best total.',
    example: '1 2 3 4 5 6 1 with k = 3 → 12 (1 + 6 + 5). 9 7 7 9 7 7 9 with k = 7 → 55.',
    intuition: 'Whatever you take, you take i cards from the left and k − i from the right for some i. Start with all k from the left, then swap one left card for one right card at a time, k times, keeping the best sum. Equivalently, the cards left behind are a window of n − k in the middle with the smallest sum.',
    pattern: { name: 'Fixed-size window from both ends', signals: ['Take from the two ends', 'Leftover is a contiguous middle'] },
    viz: 'window',
    dryRun: {
      input: '1 2 3 4 5 6 1, k = 3',
      steps: [
        { note: 'Left three: 1 + 2 + 3 = 6.', state: 'best 6' },
        { note: 'Swap 3 for 1 (right end): 4. Swap 2 for 6: 8.', state: 'best 8' },
        { note: 'Swap 1 for 5: 12.', state: '12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every split, sum from scratch', idea: 'For i from 0 to k, add i left cards and k − i right cards.', code: java`
for (int i = 0; i <= k; i++) {
    int s = 0;
    for (int j = 0; j < i; j++) s += a[j];
    for (int j = 0; j < k - i; j++) s += a[n - 1 - j];
    best = Math.max(best, s);
}`, tc: 'O(k²)', sc: 'O(1)', why: 'Resums the same cards.' },
      { level: 'optimal', name: 'Swap one card per step', idea: 'Keep a running sum: each step gives back the innermost left card and takes the next card from the right.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        long sum = 0;
        for (int i = 0; i < k; i++) sum += a[i];
        long best = sum;
        for (int i = 1; i <= k; i++) {
            sum += a[n - i] - a[k - i];        // give back a left card, take a right card
            best = Math.max(best, sum);
        }
        System.out.println(best);
    }
}`), tc: 'O(k)', sc: 'O(1)', why: 'Each split is one subtraction and one addition from the last.', gain: 'From k² to k.' },
    ],
    edgeCases: ['k = n: take everything.', 'k = 1: the larger end.'],
    related: ['a2z-maximum-subarray', '/t/sliding-window'],
  },
];
