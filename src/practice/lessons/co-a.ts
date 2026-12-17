import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch A. */
export const CO_A: Lesson[] = [
  {
    id: 'lc-group-anagrams',
    gist: 'Put words into groups so that two words share a group exactly when one is a rearrangement of the other. Here the first line holds n (up to 10⁴) and the next n lines one lowercase word each (up to 100 letters). Print one group per line, words in input order, groups ordered by where their first word appears.',
    example: 'eat tea tan ate nat bat → "eat tea ate", "tan nat", "bat".',
    intuition: 'Two words are anagrams when they have the same letters with the same counts. So give every word a key that is the same for all its anagrams, like its letters sorted ("aet" for eat, tea, ate) or its 26 letter counts, and drop words into a hash map from key to group.',
    pattern: { name: 'Canonical key in a hash map', signals: ['Group things that are “the same up to order”', 'Equality after normalising'] },
    dryRun: {
      input: 'eat tea tan ate nat bat',
      steps: [
        { note: 'eat → key aet, new group 0.', state: 'aet: [eat]' },
        { note: 'tea → aet, joins group 0. tan → ant, new group 1.', state: 'aet: [eat, tea], ant: [tan]' },
        { note: 'ate → aet. nat → ant. bat → abt, new group 2.', state: '[eat tea ate] [tan nat] [bat]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare every pair', idea: 'For each word, check it against the first word of every group by sorting both.', code: java`
for (String w : words) { boolean placed = false;
  for (List<String> g : groups) if (sameLetters(g.get(0), w)) { g.add(w); placed = true; break; }
  if (!placed) groups.add(new ArrayList<>(List.of(w))); }`, tc: 'O(n² · k log k)', sc: 'O(n · k)', why: 'Each word is compared with every group.' },
      { level: 'better', name: 'Sorted letters as the key', idea: 'A map from sorted word to its group.', code: java`
char[] c = w.toCharArray(); Arrays.sort(c); String key = new String(c);`, tc: 'O(n · k log k)', sc: 'O(n · k)', why: 'One map lookup per word, but sorting costs k log k.', gain: 'Pairwise comparisons become one hash lookup.' },
      { level: 'optimal', name: 'Letter counts as the key', idea: 'Count the 26 letters and use the counts as the key, which takes O(k).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        Map<String, List<String>> groups = new LinkedHashMap<>();   // keeps first-seen order
        for (int i = 0; i < n; i++) {
            String w = br.readLine().trim();
            int[] cnt = new int[26];
            for (int j = 0; j < w.length(); j++) cnt[w.charAt(j) - 'a']++;
            StringBuilder key = new StringBuilder();
            for (int c : cnt) key.append(c).append('#');          // "1#0#0#...": same for every anagram
            groups.computeIfAbsent(key.toString(), x -> new ArrayList<>()).add(w);
        }
        StringBuilder out = new StringBuilder();
        for (List<String> g : groups.values()) out.append(String.join(" ", g)).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(n · k)', sc: 'O(n · k)', why: 'Building the key is linear in the word length.', gain: 'Drops the k log k sort.' },
    ],
    edgeCases: ['An empty word forms its own group.', 'Words that repeat exactly stay in the same group, once per appearance.', 'The # separator matters: counts 1,11 and 11,1 must not give the same key.'],
    related: ['a2z-valid-anagram', 'a2z-two-sum', 'a2z-longest-common-prefix'],
  },
  {
    id: 'lc-container-with-most-water',
    gist: 'Vertical lines stand at positions 0 to n − 1 with the given heights. Choose two lines that, with the x-axis, hold the most water: the area is (j − i) · min(h[i], h[j]). Here the first line holds n (2 to 10⁵) and the second the heights (0 to 10⁴).',
    example: '1 8 6 2 5 4 8 3 7 → 49 (lines at 1 and 8: width 7, height 7).',
    intuition: 'Start with the widest pair, the two ends. The shorter end limits the area, and moving the taller end inward can only shrink the width without raising the limit, so that pair is the best the shorter line will ever do. Drop the shorter line and move inward. Each step discards one line for good, so n steps cover every useful pair.',
    pattern: { name: 'Two pointers from both ends', signals: ['Pairs (i, j) with a score depending on j − i and min', 'Shrinking a range discards one side safely'] },
    viz: 'two-pointers',
    dryRun: {
      input: '1 8 6 2 5 4 8 3 7',
      steps: [
        { note: 'i 0, j 8: 8 · min(1, 7) = 8. Height 1 is shorter, move i.', state: 'best 8' },
        { note: 'i 1, j 8: 7 · min(8, 7) = 49. Move j.', state: 'best 49' },
        { note: 'i 1, j 7: 6 · 3 = 18. Move j. i 1, j 6: 5 · 8 = 40 …', state: 'best 49' },
        { note: 'The pointers meet with nothing larger.', state: '49' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair', idea: 'Try all i < j.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++)
  best = Math.max(best, (long) (j - i) * Math.min(h[i], h[j]));`, tc: 'O(n²)', sc: 'O(1)', why: '5·10⁹ pairs for n = 10⁵.' },
      { level: 'optimal', name: 'Move the shorter end inward', idea: 'The shorter line can never do better with a narrower partner.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = ni();
        int i = 0, j = n - 1;
        long best = 0;
        while (i < j) {
            best = Math.max(best, (long) (j - i) * Math.min(h[i], h[j]));
            if (h[i] < h[j]) i++;        // h[i] has seen its widest partner
            else j--;
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each step removes one line.', gain: 'From n² pairs to n steps.' },
    ],
    edgeCases: ['Equal heights: moving either end is safe.', 'All zeros: 0.', 'Two lines only: one pair.'],
    related: ['a2z-trapping-rain-water', 'a2z-three-sum', 'a2z-two-sum'],
  },
  {
    id: 'lc-meeting-rooms-ii',
    gist: 'Given meeting times [start, end), find the fewest rooms so that no two meetings in the same room overlap. A meeting that ends at t and one that starts at t can share a room. Here the first line holds n (up to 10⁵) and the next n lines “start end” (0 ≤ start < end ≤ 10⁶).',
    example: '[0, 30), [5, 10), [15, 20) → 2. [7, 10), [2, 4) → 1.',
    intuition: 'The rooms needed is the largest number of meetings running at the same moment. Sweep through time: a start adds one meeting, an end removes one. Sort starts and ends separately and walk both: when the next start comes before the next end, one more room is in use, otherwise a room frees up first.',
    pattern: { name: 'Sweep line over starts and ends', signals: ['Maximum overlap of intervals', 'Rooms, platforms, servers'] },
    viz: 'intervals',
    dryRun: {
      input: '[0,30) [5,10) [15,20)',
      steps: [
        { note: 'Starts 0 5 15, ends 10 20 30.', state: '' },
        { note: 'Start 0 < end 10: rooms 1. Start 5 < 10: rooms 2.', state: 'max 2' },
        { note: 'Start 15 ≥ end 10: that room frees first, so rooms stay 2 after reusing it.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count at every start', idea: 'For each meeting, count meetings that are running at its start time.', code: java`
for (int i = 0; i < n; i++) { int c = 0;
  for (int j = 0; j < n; j++) if (s[j] <= s[i] && s[i] < e[j]) c++;
  best = Math.max(best, c); }`, tc: 'O(n²)', sc: 'O(1)', why: 'The busiest moment is always some start time, but checking each is quadratic.' },
      { level: 'better', name: 'Min-heap of end times', idea: 'Sort by start; keep the end time of each room in a heap and reuse the room that frees earliest.', code: java`
PriorityQueue<Integer> ends = new PriorityQueue<>();
for (int[] m : sortedByStart) { if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll(); ends.add(m[1]); }
// answer: ends.size()`, tc: 'O(n log n)', sc: 'O(n)', why: 'Fast and also tells you which room each meeting gets.' },
      { level: 'optimal', name: 'Two sorted arrays', idea: 'Only the count matters, so sort starts and ends and merge them.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] s = new int[n], e = new int[n];
        for (int i = 0; i < n; i++) { s[i] = ni(); e[i] = ni(); }
        Arrays.sort(s);
        Arrays.sort(e);
        int rooms = 0, best = 0, j = 0;
        for (int i = 0; i < n; i++) {
            while (j < n && e[j] <= s[i]) { j++; rooms--; }   // meetings that ended by this start
            rooms++;
            best = Math.max(best, rooms);
        }
        System.out.println(best);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting dominates; the sweep is linear.', gain: 'No heap, just two sorted arrays.' },
    ],
    edgeCases: ['A meeting ending exactly when another starts frees its room first, hence e[j] ≤ s[i].', 'One meeting: 1.', 'All meetings identical: n.'],
    related: ['a2z-min-platforms', 'a2z-n-meetings', 'a2z-merge-intervals'],
  },
  {
    id: 'lc-product-of-array-except-self',
    gist: 'For each position i, output the product of every other element, without using division and in O(n). Here the first line holds n (2 to 10⁵) and the second the numbers (−30 to 30); every prefix and suffix product fits in a 32-bit signed int.',
    example: '1 2 3 4 → 24 12 8 6. −1 1 0 −3 3 → 0 0 9 0 0.',
    intuition: 'The product of everything except a[i] is (product of everything to its left) × (product of everything to its right). Prefix products give the left part and suffix products the right part. You can even reuse the output array for the prefix and carry the suffix in one variable on the way back.',
    pattern: { name: 'Prefix and suffix products', signals: ['“Everything except i”', 'No division allowed'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '1 2 3 4',
      steps: [
        { note: 'Left products: 1 1 2 6.', state: 'out 1 1 2 6' },
        { note: 'Right pass, carry R: i 3 → 6·1, R 4. i 2 → 2·4, R 12. i 1 → 1·12, R 24. i 0 → 1·24.', state: '24 12 8 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Multiply all others for each i', idea: 'Two loops.', code: java`
for (int i = 0; i < n; i++) { long p = 1; for (int j = 0; j < n; j++) if (j != i) p *= a[j]; out[i] = p; }`, tc: 'O(n²)', sc: 'O(1) extra', why: 'Quadratic.' },
      { level: 'better', name: 'Prefix and suffix arrays', idea: 'pre[i] · suf[i].', code: java`
pre[0] = 1; for (int i = 1; i < n; i++) pre[i] = pre[i - 1] * a[i - 1];
suf[n - 1] = 1; for (int i = n - 2; i >= 0; i--) suf[i] = suf[i + 1] * a[i + 1];`, tc: 'O(n)', sc: 'O(n)', why: 'Linear time, two extra arrays.' },
      { level: 'optimal', name: 'Output array plus one running product', idea: 'Store prefix products in the output, multiply by the suffix on the way back.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long[] out = new long[n];
        out[0] = 1;
        for (int i = 1; i < n; i++) out[i] = out[i - 1] * a[i - 1];   // product of the left side
        long right = 1;
        for (int i = n - 1; i >= 0; i--) {
            out[i] *= right;                                           // times product of the right side
            right *= a[i];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(out[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'Only the output array is used.', gain: 'No extra arrays.' },
    ],
    edgeCases: ['One zero: only its position is non-zero.', 'Two or more zeros: all zeros.', 'Negative numbers: signs work out with no special case.'],
    related: ['a2z-maximum-product-subarray', 'a2z-subarray-sum-k', 'a2z-trapping-rain-water'],
  },
  {
    id: 'lc-merge-two-sorted-lists',
    gist: 'Merge two sorted linked lists into one sorted list by relinking their nodes. Here the input is n, then the n values of the first list, then m, then the m values of the second list (n, m up to 5000, values −10⁴ to 10⁴, each list sorted ascending). Print the merged values on one line, or an empty line if both are empty.',
    example: '1 2 4 and 1 3 4 → 1 1 2 3 4 4. Empty and 0 → 0.',
    intuition: 'Keep a pointer into each list. The smaller head is the next node of the answer, so link it after the tail and step that list forward. A dummy node at the start removes the special case for the first node. When one list runs out, link the rest of the other in one step.',
    pattern: { name: 'Merge with a dummy head', signals: ['Two sorted sequences', 'Build a list by appending'] },
    viz: 'merge',
    dryRun: {
      input: '1 2 4 and 1 3 4',
      steps: [
        { note: '1 vs 1: take the first list’s 1.', state: '1' },
        { note: '2 vs 1: take 1. 2 vs 3: take 2. 4 vs 3: take 3.', state: '1 1 2 3' },
        { note: '4 vs 4: take 4. First list empty: link the rest, 4.', state: '1 1 2 3 4 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy, sort, rebuild', idea: 'Collect all values, sort, make a new list.', code: java`
List<Integer> all = new ArrayList<>(); /* add both */ Collections.sort(all);`, tc: 'O((n + m) log(n + m))', sc: 'O(n + m)', why: 'Ignores that both lists are already sorted.' },
      { level: 'better', name: 'Recursive merge', idea: 'merge(a, b) = smaller head, then merge of the rest.', code: java`
static Node merge(Node a, Node b) { if (a == null) return b; if (b == null) return a;
  if (a.val <= b.val) { a.next = merge(a.next, b); return a; } b.next = merge(a, b.next); return b; }`, tc: 'O(n + m)', sc: 'O(n + m) stack', why: 'Linear, but the call stack grows with the total length.' },
      { level: 'optimal', name: 'Iterative merge with a dummy node', idea: 'Relink in place.', code: prog(HEAD, READ, java`
    static class Node { int val; Node next; Node(int v) { val = v; } }

    static Node readList() throws IOException {
        int k = ni();
        Node dummy = new Node(0), t = dummy;
        for (int i = 0; i < k; i++) { t.next = new Node(ni()); t = t.next; }
        return dummy.next;
    }

    public static void main(String[] args) throws IOException {
        Node a = readList(), b = readList();
        Node dummy = new Node(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; }
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;                    // the rest is already sorted
        StringBuilder sb = new StringBuilder();
        for (Node p = dummy.next; p != null; p = p.next) sb.append(p.val).append(p.next != null ? " " : "");
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(1) extra', why: 'Each node is linked once.', gain: 'No recursion stack.' },
    ],
    edgeCases: ['One or both lists empty.', 'Equal values: taking from the first list first keeps the merge stable.', 'One list entirely smaller than the other.'],
    related: ['a2z-merge-k-sorted-lists', 'a2z-merge-sorted-arrays', 'a2z-merge-sort'],
  },
  {
    id: 'lc-decode-string',
    gist: 'Expand an encoded string where k[s] means s repeated k times, and brackets can nest, as in 3[a2[c]]. Here the input is one line with the encoded string (letters, digits and brackets, always valid); the decoded string has at most 10⁵ characters.',
    example: '3[a]2[bc] → aaabcbc. 3[a2[c]] → accaccacc. 2[abc]3[cd]ef → abcabccdcdcdef.',
    intuition: 'Nesting means you must finish the inner part before you can repeat the outer one, which is what a stack is for. Reading left to right: digits build the count, “[” saves the current text and count and starts fresh, letters append, and “]” takes the finished inner text, repeats it, and appends it to the saved text.',
    pattern: { name: 'Stack for nested brackets', signals: ['Nested structure', 'Finish the inside before the outside'] },
    viz: 'stack',
    dryRun: {
      input: '3[a2[c]]',
      steps: [
        { note: '3 then [: push ("", 3), start "".', state: 'stack [("",3)]' },
        { note: 'a, then 2[: push ("a", 2), start "".', state: 'stack [("",3), ("a",2)]' },
        { note: 'c, then ]: pop ("a", 2) → "a" + "cc" = "acc".', state: 'cur acc' },
        { note: ']: pop ("", 3) → "" + "acc" × 3.', state: 'accaccacc' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Replace the innermost bracket repeatedly', idea: 'Find a k[letters] with no brackets inside, expand it, repeat.', code: java`
while (s.contains("[")) s = expandInnermost(s);   // rebuilds the string each time`, tc: 'O(L · brackets)', sc: 'O(L)', why: 'Rebuilds the whole string once per bracket.' },
      { level: 'better', name: 'Recursion', idea: 'decode(i) reads until the matching “]” and returns the text and the index after it.', code: java`
static String decode() { StringBuilder sb = new StringBuilder(); int k = 0;
  while (pos < s.length()) { char c = s.charAt(pos++);
    if (Character.isDigit(c)) k = k * 10 + (c - '0');
    else if (c == '[') { String in = decode(); sb.append(in.repeat(k)); k = 0; }
    else if (c == ']') return sb.toString(); else sb.append(c); }
  return sb.toString(); }`, tc: 'O(L)', sc: 'O(depth)', why: 'Clean, but deep nesting uses the call stack.' },
      { level: 'optimal', name: 'Two explicit stacks', idea: 'Counts on one stack, saved text on the other.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        Deque<Integer> counts = new ArrayDeque<>();
        Deque<StringBuilder> saved = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') k = k * 10 + (c - '0');      // counts can have several digits
            else if (c == '[') { counts.push(k); saved.push(cur); cur = new StringBuilder(); k = 0; }
            else if (c == ']') {
                int times = counts.pop();
                StringBuilder outer = saved.pop();
                for (int t = 0; t < times; t++) outer.append(cur);
                cur = outer;
            } else cur.append(c);
        }
        System.out.println(cur);
    }
}`), tc: 'O(L)', sc: 'O(L)', why: 'Linear in the output length.', gain: 'No recursion depth limit.' },
    ],
    edgeCases: ['Counts with several digits, like 10[a].', 'Letters outside any bracket.', 'Deep nesting.'],
    related: ['a2z-valid-parentheses', 'a2z-prefix-to-infix', 'a2z-remove-outer-parentheses'],
  },
  {
    id: 'lc-happy-number',
    gist: 'Repeatedly replace a number by the sum of the squares of its digits. It is happy if this reaches 1. Here the input is n (1 to 2³¹ − 1); print true or false.',
    example: '19 → true (82, 68, 100, 1). 2 → false (it loops 4, 16, 37, 58, 89, 145, 42, 20, 4).',
    intuition: 'After one step any number is small (at most 9² · 10 = 810), so the sequence lives in a small range and must either hit 1 or repeat. Detecting a repeat is cycle detection: store seen values, or run a slow and a fast pointer like on a linked list.',
    pattern: { name: 'Cycle detection in an implicit sequence', signals: ['x → f(x) repeatedly', 'Does it reach a target or loop forever?'] },
    dryRun: {
      input: '19',
      steps: [
        { note: '1 + 81 = 82.', state: '82' },
        { note: '64 + 4 = 68, 36 + 64 = 100, 1.', state: '1 → true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Fixed step limit', idea: 'Run 1000 steps and give up.', code: java`
for (int i = 0; i < 1000 && n != 1; i++) n = next(n);`, tc: 'O(1000 · digits)', sc: 'O(1)', why: 'Works here but relies on a guessed limit.' },
      { level: 'better', name: 'Hash set of seen values', idea: 'Stop at 1 or at a repeat.', code: java`
Set<Integer> seen = new HashSet<>(); while (n != 1 && seen.add(n)) n = next(n);`, tc: 'O(log n)', sc: 'O(log n)', why: 'Exact, uses a set.' },
      { level: 'optimal', name: 'Slow and fast pointers', idea: 'Floyd’s cycle check: fast moves two steps, slow one; they meet in the loop or at 1.', code: prog(HEAD, java`
    static int next(int x) {
        int s = 0;
        while (x > 0) { int d = x % 10; s += d * d; x /= 10; }
        return s;
    }

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int slow = n, fast = next(n);
        while (fast != 1 && slow != fast) {
            slow = next(slow);
            fast = next(next(fast));
        }
        System.out.println(fast == 1);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'No set needed.', gain: 'Constant memory, same idea as finding a loop in a linked list.' },
    ],
    edgeCases: ['n = 1 is happy straight away.', 'Large n: the first step already drops it below 1000.'],
    related: ['a2z-detect-loop', 'a2z-loop-start', 'a2z-count-digits'],
  },
  {
    id: 'lc-daily-temperatures',
    gist: 'For each day, how many days until a warmer temperature? Write 0 if there is none. Here the first line holds n (up to 10⁵) and the second the temperatures (30 to 100).',
    example: '73 74 75 71 69 72 76 73 → 1 1 4 2 1 1 0 0.',
    intuition: 'This is “next greater element”, but you want the distance. Keep a stack of days still waiting for a warmer day, with temperatures decreasing from bottom to top. A new day pops every waiting day colder than it, and for each popped day the answer is today − that day.',
    pattern: { name: 'Monotonic stack', signals: ['Next greater or smaller element', 'Distance to it'] },
    viz: 'nge',
    dryRun: {
      input: '73 74 75 71 69 72 76 73',
      steps: [
        { note: 'Day 1 (74) pops day 0: answer 1. Day 2 (75) pops day 1: 1.', state: 'stack [2]' },
        { note: 'Days 3 (71) and 4 (69) wait.', state: 'stack [2,3,4]' },
        { note: 'Day 5 (72) pops 4 (1) and 3 (2).', state: 'stack [2,5]' },
        { note: 'Day 6 (76) pops 5 (1) and 2 (4). Days 6, 7 never pop: 0.', state: '1 1 4 2 1 1 0 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan forward from each day', idea: 'Look ahead until warmer.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (t[j] > t[i]) { ans[i] = j - i; break; }`, tc: 'O(n²)', sc: 'O(1)', why: 'A falling sequence makes every scan long.' },
      { level: 'optimal', name: 'Stack of waiting days', idea: 'Each day is pushed and popped once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] t = new int[n], ans = new int[n], stack = new int[n];
        for (int i = 0; i < n; i++) t[i] = ni();
        int top = 0;
        for (int i = 0; i < n; i++) {
            while (top > 0 && t[stack[top - 1]] < t[i]) {   // today is warmer than these waiting days
                int d = stack[--top];
                ans[d] = i - d;
            }
            stack[top++] = i;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Every index enters and leaves the stack once.', gain: 'Quadratic scans become one pass.' },
    ],
    edgeCases: ['Equal temperature is not warmer, hence the strict <.', 'Rising sequence: all 1 except the last.', 'Falling sequence: all 0.'],
    related: ['a2z-next-greater-element', 'a2z-online-stock-span', 'a2z-sum-subarray-mins'],
  },
];
