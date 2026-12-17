import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch T. */
export const CO_T: Lesson[] = [
  {
    id: 'lc-maximum-value-of-an-ordered-triplet-i',
    gist: 'For indices i < j < k the value is (nums[i] − nums[j]) × nums[k]. Print the largest value over all triplets, or 0 if every value is negative. Here the first line holds n (3 to 100) and the second the numbers (1 to 10⁶).',
    example: '12 6 1 2 7 → 77. 1 10 3 4 19 → 133. 1 2 3 → 0.',
    intuition: 'Walk k from left to right. Before using nums[k] as the multiplier you want the best difference nums[i] − nums[j] with i < j < k, and that best difference only needs the largest number seen before j. Keep two running values: the largest number so far, and the largest difference so far.',
    pattern: { name: 'Prefix maximums carried forward', signals: ['Fixed index order i < j < k', 'Each term depends on the best of the earlier ones'] },
    dryRun: {
      input: '12 6 1 2 7',
      steps: [
        { note: 'max 12; at 6 diff 6; at 1 diff 11.', state: 'best diff 11' },
        { note: 'At 2: 11 × 2 = 22. At 7: 11 × 7 = 77.', state: '77' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Three nested loops', idea: 'Try every triplet.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) for (int k = j + 1; k < n; k++)
    best = Math.max(best, (long) (a[i] - a[j]) * a[k]);`, tc: 'O(n³)', sc: 'O(1)', why: 'Fine for n = 100, but it does not scale.' },
      { level: 'better', name: 'Prefix max and suffix max arrays', idea: 'For each j: (max before j − a[j]) × (max after j).', code: java`
// pre[j] = max(a[0..j-1]), suf[j] = max(a[j+1..n-1])`, tc: 'O(n)', sc: 'O(n)', why: 'Two extra arrays.', gain: 'Linear.' },
      { level: 'optimal', name: 'One pass with two running maximums', idea: 'Update answer, then best diff, then max value.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long best = 0, maxDiff = 0, maxVal = 0;
        for (int i = 0; i < n; i++) {
            long x = ni();
            best = Math.max(best, maxDiff * x);      // x as nums[k]
            maxDiff = Math.max(maxDiff, maxVal - x); // x as nums[j]
            maxVal = Math.max(maxVal, x);            // x as nums[i]
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each number plays all three roles in the right order.', gain: 'No extra arrays; also solves the larger version II.' },
    ],
    edgeCases: ['Increasing array: 0.', 'Values to 10⁶ make products to 10¹², so use long.', 'Update order matters: answer before diff before max.'],
    related: ['lc-maximum-value-of-an-ordered-triplet-ii', 'a2z-stock-buy-sell', 'a2z-print-max-subarray'],
  },
  {
    id: 'lc-split-the-array',
    gist: 'An array of even length must be split into two halves of equal size, each with all-distinct elements. Print true if that is possible, else false. Here the first line holds n (2 to 100, even) and the second the numbers (1 to 100).',
    example: '1 1 2 2 3 4 → true. 1 1 1 1 → false.',
    intuition: 'A value can go at most once into each half, so it may appear at most twice. If every value appears at most twice, put one copy of each repeated value in each half and share the singles out evenly; the halves stay distinct. So the answer is simply “no value appears three or more times”.',
    pattern: { name: 'Counting with a pigeonhole bound', signals: ['Split into k groups, each distinct', 'Answer depends only on frequencies'] },
    dryRun: {
      input: '1 1 2 2 3 4',
      steps: [
        { note: 'Counts: 1→2, 2→2, 3→1, 4→1. None above 2.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every split', idea: 'Choose n/2 indices for the first half and test both halves.', code: java`
// C(n, n/2) splits`, tc: 'Exponential', sc: 'O(n)', why: 'Far too many splits.' },
      { level: 'optimal', name: 'Frequency check', idea: 'Fail as soon as a count reaches 3.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] cnt = new int[101];
        boolean ok = true;
        for (int i = 0; i < n; i++) if (++cnt[ni()] > 2) ok = false;
        System.out.println(ok);
    }
}`), tc: 'O(n)', sc: 'O(range)', why: 'One count per element.', gain: 'Turns a search into a count.' },
    ],
    edgeCases: ['All distinct: true.', 'Exactly two of every value: true.', 'One value three times: false.'],
    related: ['a2z-count-occurrences', 'a2z-highest-lowest-frequency', 'a2z-majority-element'],
  },
  {
    id: 'lc-maximize-greatness-of-an-array',
    gist: 'Rearrange nums into any order perm. Greatness is the number of positions where perm[i] > nums[i]. Print the largest greatness. Here the first line holds n (up to 10⁵) and the second the numbers (up to 10⁹).',
    example: '1 3 5 2 1 3 1 → 4. 1 2 3 4 → 3.',
    intuition: 'Only the multiset matters, so sort. Then it is like the “assign cookies” game: match each small number with the smallest number that is strictly bigger. Two pointers on the sorted array: a pointer over values to beat and a pointer over values to use.',
    pattern: { name: 'Greedy matching on a sorted array', signals: ['Pair each item with a strictly larger one', 'Maximise how many pairs'] },
    dryRun: {
      input: 'sorted 1 1 1 2 3 3 5',
      steps: [
        { note: 'Beat 1 with 2, 1 with 3, 1 with 3, 2 with 5.', state: '4' },
        { note: 'Nothing left to beat 3.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every permutation', idea: 'Count greatness of each.', code: java`
// n! orders`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Hopeless.' },
      { level: 'optimal', name: 'Sort and two pointers', idea: 'j moves over the whole array; i advances whenever a[j] beats a[i].', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        int i = 0;
        for (int j = 0; j < n; j++) if (a[j] > a[i]) i++;
        System.out.println(i);
    }
}`), tc: 'O(n log n)', sc: 'O(1) extra', why: 'Sort plus one scan.', gain: 'Each number is used at most once as a winner.' },
    ],
    edgeCases: ['All equal: 0.', 'All distinct: n − 1.', 'The answer equals n minus the highest frequency.'],
    related: ['a2z-assign-cookies', 'lc-maximum-tastiness-of-candy-basket', 'lc-smallest-range-ii'],
  },
  {
    id: 'lc-numbers-with-same-consecutive-differences',
    gist: 'Print every n-digit number with no leading zero in which each pair of neighbouring digits differs by exactly k. Here the input is n (2 to 9) and k (0 to 9), and the numbers are printed in increasing order on one line.',
    example: 'n 3, k 7 → 181 292 707 818 929.',
    intuition: 'Build numbers digit by digit. From the last digit d the next digit can only be d + k or d − k (one option when k is 0). Starting from 1..9 and expanding level by level gives every valid number; there are at most 9 · 2⁸ of them.',
    pattern: { name: 'Generate by DFS or BFS over digits', signals: ['Constraint between neighbouring digits', 'List all numbers of a fixed length'] },
    dryRun: {
      input: 'n 3, k 7',
      steps: [
        { note: 'Start 1..9. Two-digit: 18, 29, 70, 81, 92.', state: '' },
        { note: 'Three-digit: 181, 292, 707, 818, 929.', state: '5 numbers' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every n-digit number', idea: 'Test the rule on each.', code: java`
for (long x = lo; x < hi; x++) if (ok(x, k)) out.add(x);`, tc: 'O(10ⁿ · n)', sc: 'O(1)', why: '9·10⁸ numbers for n = 9.' },
      { level: 'optimal', name: 'BFS by length', idea: 'Extend each number by its two possible digits.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        List<Integer> cur = new ArrayList<>();
        for (int d = 1; d <= 9; d++) cur.add(d);
        for (int len = 1; len < n; len++) {
            List<Integer> next = new ArrayList<>();
            for (int x : cur) {
                int d = x % 10;
                if (d - k >= 0) next.add(x * 10 + d - k);
                if (k > 0 && d + k <= 9) next.add(x * 10 + d + k);
            }
            cur = next;
        }
        Collections.sort(cur);
        StringBuilder sb = new StringBuilder();
        for (int x : cur) sb.append(sb.length() > 0 ? " " : "").append(x);
        System.out.println(sb);
    }
}`), tc: 'O(2ⁿ)', sc: 'O(2ⁿ)', why: 'Only valid numbers are ever built.', gain: 'Output-sized work.' },
    ],
    edgeCases: ['k = 0: each digit repeated, no duplicates.', 'Large k leaves few branches.', 'Leading zero is never allowed.'],
    related: ['a2z-subsets', 'a2z-graph-bfs', 'a2z-next-permutation'],
  },
  {
    id: 'lc-find-all-anagrams-in-a-string',
    gist: 'Print every start index in s where a substring is an anagram of p, in increasing order on one line (an empty line if none). Here the input is s and p on two lines (lowercase, up to 3·10⁴ each).',
    example: 's cbaebabacd, p abc → 0 6. s abab, p ab → 0 1 2.',
    intuition: 'Every window of length |p| has the same size, so slide it one step at a time and keep letter counts. Track how many of the 26 letters already match p’s count; the window is an anagram when all 26 match.',
    pattern: { name: 'Fixed-size sliding window with counts', signals: ['Substring that is a permutation', 'Window length is known'] },
    viz: 'window',
    dryRun: {
      input: 'cbaebabacd, abc',
      steps: [
        { note: 'Window cba matches: index 0.', state: '0' },
        { note: 'Slide on; bac at index 6 matches.', state: '0 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort each window', idea: 'Compare the sorted window to sorted p.', code: java`
for (int i = 0; i + m <= n; i++) if (sorted(s.substring(i, i + m)).equals(sp)) out.add(i);`, tc: 'O(n · m log m)', sc: 'O(m)', why: 'Recomputes each window.' },
      { level: 'better', name: 'Recount each window', idea: 'Count 26 letters per window.', code: java`
// O(26 + m) per window`, tc: 'O(n · m)', sc: 'O(1)', why: 'Still rebuilds counts.', gain: 'No sorting.' },
      { level: 'optimal', name: 'Slide and track matching letters', idea: 'Add one letter, remove one letter, update a match counter.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), p = br.readLine().trim();
        int n = s.length(), m = p.length();
        int[] need = new int[26], have = new int[26];
        for (int i = 0; i < m; i++) need[p.charAt(i) - 'a']++;
        int match = 0;
        for (int c = 0; c < 26; c++) if (need[c] == 0) match++;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            int c = s.charAt(i) - 'a';
            if (have[c] == need[c]) match--;
            have[c]++;
            if (have[c] == need[c]) match++;
            if (i >= m) {
                int d = s.charAt(i - m) - 'a';
                if (have[d] == need[d]) match--;
                have[d]--;
                if (have[d] == need[d]) match++;
            }
            if (i >= m - 1 && match == 26) sb.append(sb.length() > 0 ? " " : "").append(i - m + 1);
        }
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(1)', why: 'Constant work per step.', gain: 'No per-window scan of 26 letters.' },
    ],
    edgeCases: ['p longer than s: empty line.', 'Overlapping matches all count.', 'Repeated letters in p.'],
    related: ['a2z-valid-anagram', 'lc-group-anagrams', 'a2z-minimum-window-substring'],
  },
  {
    id: 'lc-find-leaves-of-binary-tree',
    gist: 'Repeatedly collect all leaves of a binary tree and remove them, until the tree is empty. Print each round’s leaves on its own line, left to right. Here the input is the tree in level order with null for missing children (up to 10⁴ nodes).',
    example: '1 2 3 4 5 → “4 5 3”, then “2”, then “1”.',
    intuition: 'A node is removed in round h, where h is its height counted from the bottom (leaves have height 0, a parent has 1 + the taller child). So compute every node’s height and group nodes by it, keeping left-to-right order.',
    pattern: { name: 'Group by height from the bottom', signals: ['Peel the tree layer by layer from the leaves', 'Rounds of removal'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'Heights: 4, 5, 3 → 0; 2 → 1; 1 → 2.', state: '' },
        { note: 'Groups: [4 5 3], [2], [1].', state: '3 lines' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate removals', idea: 'Each round walk the tree, collect leaves and cut them off.', code: java`
while (root != null) { List<Integer> leaves = new ArrayList<>(); root = cut(root, leaves); out.add(leaves); }`, tc: 'O(n · h)', sc: 'O(h)', why: 'A chain makes this quadratic.' },
      { level: 'optimal', name: 'Heights, then group', idea: 'Heights in reverse BFS order, then a preorder walk to group.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String[] t = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().split("\\s+");
        int cap = t.length;
        int[] val = new int[cap], L = new int[cap], R = new int[cap], order = new int[cap];
        Arrays.fill(L, -1); Arrays.fill(R, -1);
        int cnt = 0, h = 0, idx = 1;
        val[0] = Integer.parseInt(t[0]); order[cnt++] = 0;
        while (h < cnt) {                                   // BFS builds the tree
            int u = order[h++];
            for (int side = 0; side < 2; side++, idx++) {
                if (idx < t.length && !t[idx].equals("null")) {
                    int v = cnt; val[v] = Integer.parseInt(t[idx]); order[cnt++] = v;
                    if (side == 0) L[u] = v; else R[u] = v;
                }
            }
        }
        int[] ht = new int[cnt];
        int maxH = 0;
        for (int i = cnt - 1; i >= 0; i--) {                // children come later in BFS order
            int u = order[i], hl = L[u] < 0 ? -1 : ht[L[u]], hr = R[u] < 0 ? -1 : ht[R[u]];
            ht[u] = 1 + Math.max(hl, hr);
            maxH = Math.max(maxH, ht[u]);
        }
        StringBuilder[] rows = new StringBuilder[maxH + 1];
        for (int i = 0; i <= maxH; i++) rows[i] = new StringBuilder();
        ArrayDeque<Integer> st = new ArrayDeque<>();
        st.push(0);
        while (!st.isEmpty()) {                             // preorder keeps left-to-right order
            int u = st.pop();
            StringBuilder r = rows[ht[u]];
            r.append(r.length() > 0 ? " " : "").append(val[u]);
            if (R[u] >= 0) st.push(R[u]);
            if (L[u] >= 0) st.push(L[u]);
        }
        StringBuilder out = new StringBuilder();
        for (StringBuilder r : rows) out.append(r).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each node handled a constant number of times.', gain: 'No repeated walks, no recursion depth limit.' },
    ],
    edgeCases: ['One node: one line.', 'A chain: one node per line.', 'Two nodes of equal height are never ancestor and descendant, so preorder order is left to right.'],
    related: ['a2z-max-depth', 'a2z-preorder', 'lc-binary-tree-vertical-order-traversal'],
  },
  {
    id: 'lc-first-unique-number',
    gist: 'Build a queue from an initial list of numbers. “show” prints the first number in the queue that appears exactly once (−1 if none), and “add v” appends v. Here the first line holds n, the second the numbers, then q and the operations (up to 10⁵ each, values up to 10⁸).',
    example: '2 3 5, show → 2; add 5; show → 2; add 2; show → 3; add 3; show → −1.',
    intuition: 'Keep a count for each value and an insertion-ordered set of values whose count is exactly one. Adding a new value puts it in the set; adding it again removes it. The first element of the set is the answer.',
    pattern: { name: 'Hash map plus ordered set', signals: ['First element with a property in a stream', 'Elements can lose the property'] },
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Uniques {2, 3, 5}. Add 5 → {2, 3}.', state: '2' },
        { note: 'Add 2 → {3}. Add 3 → {}.', state: '−1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan the queue on every show', idea: 'Count, then find the first count-one value.', code: java`
for (int x : queue) if (count.get(x) == 1) return x;`, tc: 'O(n) per show', sc: 'O(n)', why: 'Slow with many shows.' },
      { level: 'optimal', name: 'Counts and a LinkedHashSet', idea: 'O(1) per operation.', code: prog(HEAD, java`
    static HashMap<Integer, Integer> cnt = new HashMap<>();
    static LinkedHashSet<Integer> uniq = new LinkedHashSet<>();

    static void add(int v) {
        int c = cnt.merge(v, 1, Integer::sum);
        if (c == 1) uniq.add(v); else if (c == 2) uniq.remove(v);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) add(Integer.parseInt(st.nextToken()));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st = new StringTokenizer(br.readLine());
            if (st.nextToken().equals("show")) out.append(uniq.isEmpty() ? -1 : uniq.iterator().next()).append('\n');
            else add(Integer.parseInt(st.nextToken()));
        }
        System.out.print(out);
    }
}`), tc: 'O(1) average per operation', sc: 'O(n)', why: 'The set keeps insertion order for free.', gain: 'No rescans.' },
    ],
    edgeCases: ['Third and later copies change nothing.', 'Empty set: −1.', 'A value removed from the set never comes back.'],
    related: ['lc-first-unique-character-in-a-string', 'lc-design-hit-counter', 'a2z-queue-using-array'],
  },
  {
    id: 'lc-maximum-number-of-integers-to-choose-from-a-range-i',
    gist: 'Choose distinct integers from 1 to n that are not banned, with total at most maxSum. Print the largest count. Here the first line holds the number of banned values, n and maxSum (up to 10⁴, 10⁴ and 10⁹), and the second the banned values.',
    example: 'banned 1 6 5, n 5, maxSum 6 → 2. banned 11, n 7, maxSum 50 → 7.',
    intuition: 'To fit as many numbers as possible under a sum limit, always take the smallest allowed numbers first. Walk 1, 2, 3, … skipping banned ones, and stop when the next one would push the sum over.',
    pattern: { name: 'Greedy: cheapest items first', signals: ['Maximise count under a budget', 'Items cost their own value'] },
    dryRun: {
      input: 'banned {1, 5, 6}, n 5, maxSum 6',
      steps: [
        { note: 'Take 2 (sum 2), take 3 (sum 5).', state: '2' },
        { note: '4 would make 9 > 6: stop.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subset', idea: 'Largest valid subset.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Smallest first', idea: 'One pass from 1 to n.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int b = ni(), n = ni();
        long maxSum = ni();
        boolean[] ban = new boolean[10002];
        for (int i = 0; i < b; i++) { int v = ni(); if (v <= 10001) ban[v] = true; }
        long sum = 0;
        int count = 0;
        for (int x = 1; x <= n; x++) {
            if (ban[x]) continue;
            if (sum + x > maxSum) break;
            sum += x; count++;
        }
        System.out.println(count);
    }
}`), tc: 'O(n + b)', sc: 'O(n)', why: 'One scan.', gain: 'Exchange argument: swapping a chosen big number for a smaller free one never hurts.' },
    ],
    edgeCases: ['All of 1..n banned: 0.', 'maxSum smaller than the first free number: 0.', 'Banned values bigger than n are ignored.'],
    related: ['a2z-assign-cookies', 'a2z-min-coins-greedy', 'lc-maximum-spending-after-buying-items'],
  },
];
