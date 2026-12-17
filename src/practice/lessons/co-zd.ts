import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZD. */
export const CO_ZD: Lesson[] = [
  {
    id: 'lc-sort-even-and-odd-indices-independently',
    gist: 'Sort the values at odd indices in descending order and the values at even indices in ascending order, each staying on its own positions. Here the first line holds n (up to 100) and the second the numbers (1 to 100).',
    example: '4 1 2 3 → 2 3 4 1. 2 1 → 2 1.',
    intuition: 'The two groups never mix, so treat them as two separate lists. Values are only 1 to 100, so a count per value for each group lets you refill the even positions from small to large and the odd positions from large to small.',
    pattern: { name: 'Split by index parity, counting sort', signals: ['Positions form independent groups', 'Small value range'] },
    dryRun: { input: '4 1 2 3', steps: [{ note: 'Even positions hold 4, 2 → 2, 4. Odd hold 1, 3 → 3, 1.', state: '2 3 4 1' }] },
    approaches: [
      { level: 'better', name: 'Copy out, sort, copy back', idea: 'Two lists and two sorts.', code: java`
// evens sorted ascending, odds sorted descending, then interleave`, tc: 'O(n log n)', sc: 'O(n)', why: 'Fine, just more than needed.' },
      { level: 'optimal', name: 'Two count arrays', idea: 'Refill each parity from its counts.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] cnt = new int[2][101];
        for (int i = 0; i < n; i++) cnt[i % 2][ni()]++;
        int[] ans = new int[n];
        for (int i = 0, v = 1; i < n; i += 2) { while (cnt[0][v] == 0) v++; ans[i] = v; cnt[0][v]--; }
        for (int i = 1, v = 100; i < n; i += 2) { while (cnt[1][v] == 0) v--; ans[i] = v; cnt[1][v]--; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n + 100)', sc: 'O(100)', why: 'Each value is placed once.', gain: 'No comparison sort.' },
    ],
    edgeCases: ['n = 1: unchanged.', 'Duplicates within a group.', 'Odd n: one more even position.'],
    related: ['lc-relative-sort-array', 'a2z-sort-colors', 'a2z-rearrange-by-sign'],
  },
  {
    id: 'lc-create-target-array-in-the-given-order',
    gist: 'Start with an empty list. For each i, insert nums[i] at position index[i]. Print the final list. Here the first line holds n (up to 100), the second nums and the third index (always a valid position).',
    example: 'nums 0 1 2 3 4, index 0 1 2 2 1 → 0 4 1 3 2.',
    intuition: 'Simulate it with a list that supports inserting in the middle. Each insert shifts the later items right, which costs up to n, so the whole thing is O(n²). At n = 100 that’s tiny. For big inputs you’d place items from the last one backwards using a Fenwick tree to find the k-th free slot.',
    pattern: { name: 'Simulate list inserts', signals: ['Insert at a given position', 'Small n'] },
    dryRun: {
      input: 'nums 0 1 2 3 4, index 0 1 2 2 1',
      steps: [
        { note: '[0] → [0 1] → [0 1 2].', state: '0 1 2' },
        { note: 'Insert 3 at 2 → [0 1 3 2]. Insert 4 at 1 → [0 4 1 3 2].', state: '0 4 1 3 2' },
      ],
    },
    approaches: [
      { level: 'better', name: 'ArrayList.add(index, value)', idea: 'The library does the shift.', code: java`
List<Integer> t = new ArrayList<>(); for (int i = 0; i < n; i++) t.add(idx[i], nums[i]);`, tc: 'O(n²)', sc: 'O(n)', why: 'Same work as the plain array, plus boxing.' },
      { level: 'optimal', name: 'Shift in a plain array', idea: 'Move the tail one step right, then write.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] nums = new int[n], idx = new int[n], t = new int[n];
        for (int i = 0; i < n; i++) nums[i] = ni();
        for (int i = 0; i < n; i++) idx[i] = ni();
        for (int i = 0; i < n; i++) {
            System.arraycopy(t, idx[i], t, idx[i] + 1, i - idx[i]);
            t[idx[i]] = nums[i];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(t[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'At most 100 shifts of 100 items.', gain: 'No boxing, and arraycopy is fast.' },
    ],
    edgeCases: ['Inserting at the end needs no shift.', 'Index 0 every time reverses the order.'],
    related: ['a2z-left-rotate-one', 'lc-concatenation-of-array', 'a2z-insertion-sort'],
  },
  {
    id: 'lc-check-if-binary-string-has-at-most-one-segment-of-ones',
    gist: 'A binary string starts with 1. Print true if all its 1s form one unbroken block. Here the input is one line with the string (up to 100 characters).',
    example: '1001 → false. 110 → true.',
    intuition: 'Since it starts with 1, a second block of 1s can only begin right after some 0. So the string has two blocks exactly when it contains “01” somewhere.',
    pattern: { name: 'Look for a forbidden pair', signals: ['Contiguous block check', 'Fixed starting character'] },
    dryRun: { input: '1001', steps: [{ note: 'Positions 2 and 3 are 0 then 1.', state: 'false' }] },
    approaches: [
      { level: 'optimal', name: 'Search for “01”', idea: 'Any 0 followed by 1 starts a second block.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        System.out.println(!s.contains("01"));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One scan.' },
    ],
    edgeCases: ['Just “1”: true.', 'All 1s: true.', 'Trailing zeros don’t matter.'],
    related: ['a2z-max-consecutive-ones', 'lc-split-a-string-in-balanced-strings', 'a2z-ith-bit'],
  },
  {
    id: 'lc-xor-operation-in-an-array',
    gist: 'Build nums[i] = start + 2·i for i from 0 to n − 1 and print the XOR of all of them. Here the input is n and start (n up to 1000, start up to 1000).',
    example: '5 0 → 8 (0 ^ 2 ^ 4 ^ 6 ^ 8). 4 3 → 8.',
    intuition: 'With n at most 1000, just XOR the values as you make them. There is also an O(1) formula: halve every number, XOR the consecutive run with the known pattern for 0..k, and handle the lowest bit separately, but the loop is the clear answer here.',
    pattern: { name: 'Generate and fold with XOR', signals: ['Sequence defined by a formula', 'Combine with XOR'] },
    dryRun: { input: '4 3', steps: [{ note: '3 ^ 5 = 6, 6 ^ 7 = 1, 1 ^ 9 = 8.', state: '8' }] },
    approaches: [
      { level: 'optimal', name: 'Loop', idea: 'XOR each term into the answer.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), start = ni(), x = 0;
        for (int i = 0; i < n; i++) x ^= start + 2 * i;
        System.out.println(x);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'At most 1000 steps.' },
    ],
    edgeCases: ['n = 1: start itself.', 'XOR of a pair of equal values cancels.'],
    related: ['a2z-xor-l-to-r', 'a2z-single-number', 'lc-sum-of-two-integers'],
  },
  {
    id: 'lc-faulty-keyboard',
    gist: 'Typing an i reverses everything typed so far (the i itself doesn’t appear); other letters type normally. Print the final text. Here the input is one line with the keys pressed (up to 100 letters, the first is not i).',
    example: 'string → rtsng. poiinter → ponter.',
    intuition: 'Reversing the whole text on every i costs O(n) each time. Instead keep a double-ended queue and a flag for which way it faces. An i just flips the flag; a letter goes on the back if facing forwards or the front if reversed. At the end, read it in the current direction.',
    pattern: { name: 'Deque with a direction flag', signals: ['Repeated reversals', 'Appends between reversals'] },
    dryRun: {
      input: 'string',
      steps: [
        { note: 's t r → “str”. i flips: reading direction is now backwards.', state: 'rts' },
        { note: 'n and g go on the front of the stored text, which reads as appending at the end.', state: 'rtsng' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Reverse on every i', idea: 'StringBuilder.reverse() each time.', code: java`
for (char c : s) if (c == 'i') sb.reverse(); else sb.append(c);`, tc: 'O(n²)', sc: 'O(n)', why: 'Fine at 100 letters, slow for long input.' },
      { level: 'optimal', name: 'Deque and a flag', idea: 'Flip the flag instead of reversing.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        ArrayDeque<Character> dq = new ArrayDeque<>();
        boolean forward = true;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == 'i') forward = !forward;
            else if (forward) dq.addLast(c);
            else dq.addFirst(c);
        }
        StringBuilder sb = new StringBuilder();
        for (char c : dq) sb.append(c);
        if (!forward) sb.reverse();
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each key is one deque operation.', gain: 'Linear however many i’s.' },
    ],
    edgeCases: ['Two i’s in a row cancel.', 'Ending reversed needs one final reverse.'],
    related: ['a2z-reverse-words', 'lc-reverse-string', 'lc-reverse-substrings-between-each-pair-of-parentheses'],
  },
  {
    id: 'lc-count-vowel-substrings-of-a-string',
    gist: 'Count substrings that contain only vowels and include all five vowels. Here the input is one line with the word (up to 100 lowercase letters).',
    example: 'aeiouu → 2. cuaieuouac → 7. unicornarihan → 0.',
    intuition: 'For a fixed right end inside a run of vowels, a substring works when its left end is at or before the latest position where all five vowels are still covered. That limit is the smallest “last seen” position among the five vowels. So the count for this right end is that limit minus the start of the current vowel run, plus one.',
    pattern: { name: 'Last-seen positions in a window', signals: ['Count substrings containing every item of a set', 'Must stay inside a valid run'] },
    dryRun: {
      input: 'aeiouu',
      steps: [
        { note: 'At index 4 (o→u), last seen a 0, e 1, i 2, o 3, u 4. Smallest 0, run starts 0: 1.', state: '1' },
        { note: 'At index 5 (u), u moves to 5, smallest still 0: 1 more.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every substring', idea: 'Grow from each start while letters are vowels, count when all five are present.', code: java`
for (int i = 0; i < n; i++) { Set<Character> seen = new HashSet<>(); for (int j = i; j < n && isVowel(s[j]); j++) { seen.add(s[j]); if (seen.size() == 5) cnt++; } }`, tc: 'O(n²)', sc: 'O(1)', why: 'Fine at 100, but it misses the linear idea.' },
      { level: 'optimal', name: 'Track last positions of each vowel', idea: 'Count left ends between the run start and the oldest last-seen vowel.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        String V = "aeiou";
        int[] last = new int[5];
        Arrays.fill(last, -1);
        int runStart = 0;
        long count = 0;
        for (int j = 0; j < s.length(); j++) {
            int v = V.indexOf(s.charAt(j));
            if (v < 0) { runStart = j + 1; Arrays.fill(last, -1); continue; }
            last[v] = j;
            int oldest = Integer.MAX_VALUE;
            for (int x : last) oldest = Math.min(oldest, x);
            if (oldest >= runStart) count += oldest - runStart + 1;
        }
        System.out.println(count);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Five comparisons per letter.', gain: 'Linear.' },
    ],
    edgeCases: ['A consonant resets everything.', 'Fewer than five letters: 0.', 'Repeated vowels widen the count.'],
    related: ['a2z-substrings-three-chars', 'lc-find-all-anagrams-in-a-string', 'a2z-longest-substring-no-repeat'],
  },
  {
    id: 'lc-sum-game',
    gist: 'A digit string of even length has some ? marks. Alice and Bob take turns, Alice first, each replacing a ? with a digit. Bob wins if the first half’s digit sum equals the second half’s; otherwise Alice wins. Print true if Alice wins with perfect play. Here the input is one line with the string (up to 10⁵ characters).',
    example: '5023 → false. 25?? → true. ?3295??? → false.',
    intuition: 'If the total number of ? is odd, Alice makes the last move and can always break equality: true. Otherwise, think of each pair of moves: Bob can always answer Alice’s digit d with 9 − d on the other side, so each pair of ? split across the halves cancels, and two ? on the same side add exactly 9. Bob wins exactly when the gap between the halves equals 9 × (difference in ? counts) / 2.',
    pattern: { name: 'Game balancing argument', signals: ['Two players filling blanks', 'Mirror strategy for the second player'] },
    dryRun: {
      input: '25??',
      steps: [
        { note: 'Left sum 7, no ?. Right sum 0, two ?.', state: '' },
        { note: 'Bob needs 7 = 9 · 2 / 2 = 9. Not equal.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Full game search', idea: 'Minimax over every digit choice.', code: java`
// 10 choices per ?, alternating players: exponential`, tc: 'Exponential', sc: 'O(n)', why: 'Hopeless beyond a few ?.' },
      { level: 'optimal', name: 'Count sums and blanks', idea: 'Alice wins unless 2·(left − right) = 9·(qRight − qLeft) with an even total of ?.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length();
        long sumL = 0, sumR = 0, qL = 0, qR = 0;
        for (int i = 0; i < n; i++) {
            char c = s.charAt(i);
            boolean left = i < n / 2;
            if (c == '?') { if (left) qL++; else qR++; }
            else if (left) sumL += c - '0';
            else sumR += c - '0';
        }
        boolean alice = (qL + qR) % 2 == 1 || 2 * (sumL - sumR) != 9 * (qR - qL);
        System.out.println(alice);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass to count.', gain: 'A proof replaces the search.' },
    ],
    edgeCases: ['No ? at all: Alice wins if the sums differ.', 'Odd number of ?: Alice always wins.', 'Use long for sums with 10⁵ digits.'],
    related: ['lc-nim-game', 'lc-divisor-game', 'lc-stone-game-viii'],
  },
  {
    id: 'lc-merge-operations-to-turn-array-into-a-palindrome',
    gist: 'An operation replaces two neighbours with their sum. Print the fewest operations to make the array a palindrome. Here the first line holds n (up to 10⁵) and the second the positive numbers (up to 10⁶).',
    example: '4 3 2 1 2 3 1 → 2. 1 2 3 4 → 3.',
    intuition: 'Compare the two ends. If they’re equal, they match: move both inward. If the left is smaller, it must grow, and the only way is to merge it with its neighbour; likewise for the right. Because values are positive, the smaller end can’t match anything else first, so merging it is forced and the greedy is optimal.',
    pattern: { name: 'Two pointers from the ends', signals: ['Make a sequence symmetric', 'Merges only grow values'] },
    viz: 'two-pointers',
    dryRun: {
      input: '4 3 2 1 2 3 1',
      steps: [
        { note: '4 vs 1: the right is smaller, so merge 3 + 1 → 4. The ends match.', state: '1 op' },
        { note: '3 vs 2: the right is smaller, so merge 1 + 2 → 3. The ends match and only the middle 2 is left.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search over merge sequences', idea: 'Try every way to merge neighbours.', code: java`
// BFS over arrays after each merge: exponential`, tc: 'Exponential', sc: 'Exponential', why: 'Way too many states.' },
      { level: 'optimal', name: 'Greedy two pointers', idea: 'Merge the smaller end inward.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int i = 0, j = n - 1, ops = 0;
        long L = a[0], R = a[n - 1];
        while (i < j) {
            if (L == R) { i++; j--; if (i <= j) { L = a[i]; R = a[j]; } }
            else if (L < R) { i++; L += a[i]; ops++; }
            else { j--; R += a[j]; ops++; }
        }
        System.out.println(ops);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each step moves one pointer.', gain: 'Linear with a short exchange proof.' },
    ],
    edgeCases: ['Already a palindrome: 0.', 'Sums can pass 2³¹: use long.', 'Everything merges into one number in the worst case.'],
    related: ['a2z-valid-palindrome', 'lc-break-a-palindrome', 'a2z-two-sum'],
  },
];
