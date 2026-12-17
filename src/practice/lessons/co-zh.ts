import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZH. */
export const CO_ZH: Lesson[] = [
  {
    id: 'lc-number-of-equal-count-substrings',
    gist: 'A substring is equal-count if every letter that appears in it appears exactly count times. Print how many such substrings there are. The first line holds a lowercase string (1 to 3·10⁴ letters), the second count (1 to 3·10⁴).',
    example: 'aaabcbbcc, count 3 → 3 (aaa, bcbbcc, aaabcbbcc).',
    intuition: 'If a good substring has u different letters, its length must be exactly u · count. There are only 26 choices for u, so for each u slide a window of that fixed length and keep track of how many letters sit at exactly count. The window is good when that number equals u.',
    pattern: { name: 'Fix the unknown, then fixed window', signals: ['Length is forced once you guess a small parameter', 'At most 26 letters'] },
    viz: 'window',
    dryRun: {
      input: 'aaabcbbcc, count 3',
      steps: [
        { note: 'u = 1, length 3: only aaa has one letter 3 times.', state: '1' },
        { note: 'u = 2, length 6: bcbbcc has b and c 3 times each.', state: '2' },
        { note: 'u = 3, length 9: the whole string, a, b and c 3 times each.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every substring', idea: 'Grow each start, keep counts, check all 26 counts.', code: java`
// for i: cnt = new int[26]; for j >= i: cnt[s[j]]++; if all non-zero counts == count: ans++`, tc: 'O(26 · n²)', sc: 'O(1)', why: 'n² substrings when only 26 lengths can work.' },
      { level: 'optimal', name: '26 fixed windows', idea: 'For u = 1..26, slide a window of length u · count, tracking how many letters have exactly count.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int count = Integer.parseInt(br.readLine().trim()), n = s.length();
        long ans = 0;
        for (int u = 1; u <= 26 && (long) u * count <= n; u++) {
            int len = u * count, exact = 0;
            int[] cnt = new int[26];
            for (int r = 0; r < n; r++) {
                int c = s.charAt(r) - 'a';
                if (cnt[c] == count) exact--;
                if (++cnt[c] == count) exact++;
                if (r >= len) {
                    int d = s.charAt(r - len) - 'a';
                    if (cnt[d] == count) exact--;
                    if (--cnt[d] == count) exact++;
                }
                if (r >= len - 1 && exact == u) ans++;
            }
        }
        System.out.println(ans);
    }
}`), tc: 'O(26 · n)', sc: 'O(1)', why: 'Each pass is linear, and there are at most 26 passes.', gain: 'From quadratic to linear in n.' },
    ],
    edgeCases: ['count larger than n: 0.', 'A window with exact == u has exactly u letters, each count times, so its length matches.', 'Overlapping windows are counted separately.'],
    related: ['a2z-substrings-three-chars', 'a2z-at-most-k-distinct', 'a2z-count-k-distinct'],
  },
  {
    id: 'lc-minimum-deletions-to-make-string-k-special',
    gist: 'A word is k-special if the counts of any two letters in it differ by at most k. Print the fewest letters to delete to make it k-special. The first line holds a lowercase word (1 to 10⁵ letters), the second k (0 to 10⁵).',
    example: 'aabcaba, k 0 → 3. dabdcbdcdcd, k 2 → 2. aaabaaa, k 2 → 1.',
    intuition: 'Pick the smallest count you will keep, call it t. Letters with fewer than t copies must go entirely. Letters with more than t + k copies are cut down to t + k. The best t is always one of the existing counts, so try each of them.',
    pattern: { name: 'Try each candidate floor', signals: ['Keep counts inside a band', 'Few distinct values'] },
    dryRun: {
      input: 'aabcaba, k 0',
      steps: [
        { note: 'Counts: a 4, b 2, c 1.', state: '' },
        { note: 't = 1: cut a to 1 and b to 1.', state: '4' },
        { note: 't = 2: drop c, cut a to 2.', state: '3' },
        { note: 't = 4: drop b and c.', state: '3, best 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every floor value', idea: 'Try t from 1 to the word length.', code: java`
// for t in 1..n: cost = sum over letters`, tc: 'O(26 · n)', sc: 'O(1)', why: 'Most of those floors are not counts and cannot be best.' },
      { level: 'optimal', name: 'Floors from the counts only', idea: 'Count letters, then try each non-zero count as t.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String w = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        int[] f = new int[26];
        for (char c : w.toCharArray()) f[c - 'a']++;
        long best = Long.MAX_VALUE;
        for (int t : f) {
            if (t == 0) continue;
            long cost = 0;
            for (int x : f) {
                if (x < t) cost += x;
                else if (x > t + k) cost += x - (t + k);
            }
            best = Math.min(best, cost);
        }
        System.out.println(best);
    }
}`), tc: 'O(n + 26²)', sc: 'O(1)', why: 'Lowering t between two counts only costs more for the big letters and saves nothing.', gain: 'Constant work after counting.' },
    ],
    edgeCases: ['One letter only: 0.', 'k large enough: 0.', 'Deleting a letter entirely is allowed.'],
    related: ['a2z-count-frequencies', 'a2z-highest-lowest-frequency', 'a2z-frequency-sort'],
  },
  {
    id: 'lc-maximum-number-of-occurrences-of-a-substring',
    gist: 'Among substrings with at most maxLetters different letters and a length between minSize and maxSize, print the highest number of times any one of them occurs. The first line holds a lowercase string (1 to 10⁵ letters), the second maxLetters, minSize and maxSize (minSize ≤ maxSize ≤ 26).',
    example: 'aababcaab, 2 3 4 → 2 (aab).',
    intuition: 'Any longer substring that occurs k times contains its first minSize letters, which also occur at least k times and have no more distinct letters. So only substrings of length minSize matter. Slide that window and count each valid one in a hash map.',
    pattern: { name: 'Shortest length is enough', signals: ['Length range given', 'Count occurrences'] },
    viz: 'window',
    dryRun: {
      input: 'aababcaab, 2 3 4',
      steps: [
        { note: 'Windows of 3: aab, aba, bab, abc, bca, caa, aab.', state: '' },
        { note: 'abc and bca have 3 letters: skip.', state: '' },
        { note: 'aab appears twice.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All allowed lengths', idea: 'Count every substring for every length from minSize to maxSize.', code: java`
// for len in minSize..maxSize: for i: if distinct(s, i, len) <= maxLetters: map.merge(...)`, tc: 'O(n · 26²)', sc: 'O(n · 26²)', why: 'The longer lengths can never beat minSize.' },
      { level: 'optimal', name: 'Only minSize windows', idea: 'Slide a window of minSize, track distinct letters, count valid substrings.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        StringTokenizer st = new StringTokenizer(br.readLine());
        int maxL = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] cnt = new int[26];
        int distinct = 0, best = 0;
        HashMap<String, Integer> seen = new HashMap<>();
        for (int r = 0; r < s.length(); r++) {
            if (cnt[s.charAt(r) - 'a']++ == 0) distinct++;
            if (r >= m && --cnt[s.charAt(r - m) - 'a'] == 0) distinct--;
            if (r >= m - 1 && distinct <= maxL)
                best = Math.max(best, seen.merge(s.substring(r - m + 1, r + 1), 1, Integer::sum));
        }
        System.out.println(best);
    }
}`), tc: 'O(n · minSize)', sc: 'O(n · minSize)', why: 'One window length, and each substring costs at most 26 to hash.', gain: 'Drops the extra lengths.' },
    ],
    edgeCases: ['No valid window: 0.', 'Overlapping occurrences count, like aaa in aaaa twice.', 'maxSize is never used.'],
    related: ['a2z-at-most-k-distinct', 'a2z-count-k-distinct', 'a2z-distinct-substrings'],
  },
  {
    id: 'lc-destroy-sequential-targets',
    gist: 'A machine seeded with a value v destroys every target equal to v + c · space for c ≥ 0. Choose v from the array to destroy as many targets as possible, and print the smallest such v. The first line holds n (1 to 10⁵), the second the targets (1 to 10⁹), the third space (1 to 10⁹).',
    example: '3 7 8 1 1 5, space 2 → 1 (destroys 1 1 3 5 7).',
    intuition: 'Two targets are hit by the same machine only if they leave the same remainder mod space. A seed inside a group destroys every member at or above it, so the smallest member of the group destroys the whole group. Find the biggest group and, among ties, the smallest member.',
    pattern: { name: 'Group by remainder', signals: ['Arithmetic step', 'Pick a start from the array'] },
    dryRun: {
      input: '3 7 8 1 1 5, space 2',
      steps: [
        { note: 'Remainder 1: 3 7 1 1 5, five targets, smallest 1.', state: '' },
        { note: 'Remainder 0: 8, one target.', state: '' },
        { note: 'Biggest group has remainder 1, so seed 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every seed', idea: 'For each seed, count targets that are at least it and share its remainder.', code: java`
// for each v: count x >= v with (x - v) % space == 0`, tc: 'O(n²)', sc: 'O(1)', why: 'Repeats the same group count for every member.' },
      { level: 'optimal', name: 'One map pass', idea: 'Count each remainder, then pick the smallest target in a biggest group.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int sp = ni();
        HashMap<Integer, Integer> cnt = new HashMap<>();
        for (int x : a) cnt.merge(x % sp, 1, Integer::sum);
        int bestCnt = 0, bestV = Integer.MAX_VALUE;
        for (int x : a) {
            int c = cnt.get(x % sp);
            if (c > bestCnt || (c == bestCnt && x < bestV)) { bestCnt = c; bestV = x; }
        }
        System.out.println(bestV);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two passes with O(1) map work each.', gain: 'From quadratic to linear.' },
    ],
    edgeCases: ['space = 1: every target is in one group, so the answer is the minimum.', 'Ties between groups: the smaller seed wins.', 'Duplicates count separately.'],
    related: ['a2z-count-frequencies', 'a2z-highest-lowest-frequency', 'a2z-subarray-sum-k'],
  },
  {
    id: 'lc-minimum-operations-to-make-array-equal-ii',
    gist: 'In one move, pick i and j, add k to nums1[i] and subtract k from nums1[j]. Print the fewest moves to turn nums1 into nums2, or −1. The first line holds n (2 to 10⁵) and k (0 to 10⁵), then nums1 and nums2 on their own lines (0 to 10⁹).',
    example: '4 3 1 4 → 1 3 7 1 with k 3 → 2. 3 8 5 2 → 2 4 1 6 with k 1 → −1.',
    intuition: 'Each move adds k somewhere and takes k somewhere else, so the total never changes. Every gap must be a multiple of k, and the total amount to add must equal the total to take away. Then each move fixes k of the "add" side, so the answer is that total over k.',
    pattern: { name: 'Invariant plus balance', signals: ['Moves that conserve a sum', 'Steps of a fixed size'] },
    dryRun: {
      input: '4 3 1 4 → 1 3 7 1, k 3',
      steps: [
        { note: 'Gaps (nums2 − nums1): −3 0 6 −3.', state: '' },
        { note: 'All divisible by 3. Add 6, remove 6.', state: 'balanced' },
        { note: 'Moves: 6 / 3.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate moves', idea: 'Repeatedly move k from an index that is too high to one that is too low.', code: java`
// while some i too low and j too high: nums1[i] += k; nums1[j] -= k; moves++`, tc: 'O(total gap / k)', sc: 'O(1)', why: 'Gaps can be up to 10⁹ each.' },
      { level: 'optimal', name: 'Sum the positive gaps', idea: 'Check divisibility and balance, then divide.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        long up = 0, down = 0;
        boolean ok = true;
        for (int i = 0; i < n; i++) {
            long d = ni() - a[i];
            if (k == 0) { if (d != 0) ok = false; continue; }
            if (d % k != 0) ok = false;
            if (d > 0) up += d; else down -= d;
        }
        if (!ok || up != down) System.out.println(-1);
        else System.out.println(k == 0 ? 0 : up / k);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One look at each gap.', gain: 'No simulation.' },
    ],
    edgeCases: ['k = 0: only works if the arrays are already equal.', 'Gap sums need a long.', 'Equal arrays: 0.'],
    related: ['a2z-min-coins-greedy', 'a2z-longest-subarray-sum-k', 'a2z-count-frequencies'],
  },
  {
    id: 'lc-distribute-candies-among-children-ii',
    gist: 'Give n candies to 3 children so that nobody gets more than limit. Print the number of ways. The input holds n and limit (1 to 10⁶).',
    example: 'n 5, limit 2 → 3. n 3, limit 3 → 10.',
    intuition: 'Fix what the first child gets, a. The other two share n − a, and the second child b must be between max(0, n − a − limit) and min(limit, n − a) so the third also stays in range. That range size is the count for this a.',
    pattern: { name: 'Fix one, count the rest by a range', signals: ['Count bounded splits', 'Few variables'] },
    dryRun: {
      input: 'n 5, limit 2',
      steps: [
        { note: 'a = 0: b must be in [3, 2]. None.', state: '0' },
        { note: 'a = 1: b in [2, 2]. One way.', state: '1' },
        { note: 'a = 2: b in [1, 2]. Two ways.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Two loops', idea: 'Loop a and b, check that c = n − a − b is in range.', code: java`
// for a <= limit: for b <= limit: c = n - a - b; if 0 <= c <= limit: ways++`, tc: 'O(limit²)', sc: 'O(1)', why: '10¹² steps at the top end.' },
      { level: 'better', name: 'One loop with a range', idea: 'For each a, count the valid b in O(1).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), lim = ni();
        long ways = 0;
        for (int a = 0; a <= Math.min(n, lim); a++) {
            int lo = Math.max(0, n - a - lim), hi = Math.min(lim, n - a);
            if (hi >= lo) ways += hi - lo + 1;
        }
        System.out.println(ways);
    }
}`), tc: 'O(limit)', sc: 'O(1)', why: 'Fast enough for 10⁶.', gain: 'Removes one loop.' },
      { level: 'optimal', name: 'Inclusion-exclusion', idea: 'All splits C(n + 2, 2), minus those where some child gets over limit, plus back overlaps.', code: java`
// f(x) = x < 0 ? 0 : C(x + 2, 2)
// ways = f(n) - 3 f(n - L - 1) + 3 f(n - 2L - 2) - f(n - 3L - 3)`, tc: 'O(1)', sc: 'O(1)', why: 'Closed form, worth knowing as a follow-up.' },
    ],
    edgeCases: ['n > 3 · limit: 0.', 'The answer can pass 2³¹, so use a long.', 'limit ≥ n: plain stars and bars.'],
    related: ['a2z-count-subsets-sum-k', 'a2z-count-partitions-diff', 'a2z-count-good-numbers'],
  },
  {
    id: 'lc-count-nodes-with-the-highest-score',
    gist: 'A tree has n nodes with node 0 as the root. Removing a node splits the tree into pieces, and its score is the product of their sizes. Print how many nodes have the highest score. The first line holds n (2 to 10⁵), the second the parents, with −1 for the root.',
    example: '-1 2 0 2 0 → 3.',
    intuition: 'Removing node u leaves each child subtree as its own piece, plus everything outside u’s subtree (n − size[u]). So one pass to get subtree sizes is enough, then each score is a product of a few numbers.',
    pattern: { name: 'Subtree sizes in one pass', signals: ['Remove a node and look at the pieces', 'Parent array input'] },
    viz: 'traversal',
    dryRun: {
      input: '-1 2 0 2 0',
      steps: [
        { note: 'Sizes: node 0 is 5, node 2 is 3, others 1.', state: '' },
        { note: 'Node 0: 3 · 1 = 3. Node 2: 1 · 1 · 2 = 2.', state: '' },
        { note: 'Nodes 1, 3, 4: 4 each.', state: 'three nodes with 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remove and count each time', idea: 'For each node, find the pieces by a fresh search.', code: java`
// for each u: run DFS on the tree without u, multiply piece sizes`, tc: 'O(n²)', sc: 'O(n)', why: 'Recomputes sizes for every node.' },
      { level: 'optimal', name: 'Sizes from a BFS order', idea: 'Walk nodes in reverse BFS order to build sizes without recursion, then score each.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] par = new int[n];
        List<List<Integer>> ch = new ArrayList<>();
        for (int i = 0; i < n; i++) ch.add(new ArrayList<>());
        for (int i = 0; i < n; i++) { par[i] = ni(); if (par[i] >= 0) ch.get(par[i]).add(i); }
        int[] order = new int[n];
        int head = 0, tail = 0;
        order[tail++] = 0;
        while (head < tail) for (int c : ch.get(order[head++])) order[tail++] = c;
        long[] size = new long[n];
        for (int i = n - 1; i >= 0; i--) {
            int u = order[i];
            size[u] += 1;
            if (par[u] >= 0) size[par[u]] += size[u];
        }
        long best = -1;
        int cnt = 0;
        for (int u = 0; u < n; u++) {
            long sc = Math.max(1, n - size[u]);
            for (int c : ch.get(u)) sc *= size[c];
            if (sc > best) { best = sc; cnt = 1; } else if (sc == best) cnt++;
        }
        System.out.println(cnt);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Every node and edge is touched a constant number of times.', gain: 'No recursion, so a long chain cannot overflow the stack.' },
    ],
    edgeCases: ['The root has no piece above it, so that factor is 1.', 'Scores fit in a long: it is a binary tree, so at most three pieces.', 'A chain tree.'],
    related: ['a2z-burn-tree', 'a2z-max-depth', 'a2z-children-sum'],
  },
  {
    id: 'lc-smallest-missing-non-negative-integer-after-operations',
    gist: 'You may add or subtract value from any element any number of times. Print the largest possible MEX (the smallest missing non-negative integer). The first line holds n (1 to 10⁵), the second the numbers (−10⁹ to 10⁹), the third value (1 to 10⁵).',
    example: '1 −10 7 13 6 8, value 5 → 4. Value 7 → 2.',
    intuition: 'An element can reach any number with the same remainder mod value, and nothing else. So only the remainder counts matter. To cover 0, 1, 2, … you spend one element of remainder m mod value on each m, and you stop at the first m whose remainder has run out.',
    pattern: { name: 'Reduce to remainders', signals: ['Add or subtract a fixed step freely', 'Asked for a MEX'] },
    dryRun: {
      input: '1 −10 7 13 6 8, value 5',
      steps: [
        { note: 'Remainders: 1 0 2 3 1 3.', state: 'cnt: 0→1, 1→2, 2→1, 3→2, 4→0' },
        { note: 'Cover 0, 1, 2, 3 with one element each.', state: '' },
        { note: '4 needs remainder 4: none.', state: '4' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Walk m upward', idea: 'For m = 0, 1, 2, …, take one from cnt[m mod value] until it is empty.', code: java`
// while (cnt[m % v] > 0) { cnt[m % v]--; m++; } print m`, tc: 'O(n + value)', sc: 'O(value)', why: 'At most n + 1 steps.' },
      { level: 'optimal', name: 'Closed form', idea: 'The answer is the minimum over r of cnt[r] · value + r.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int v = ni();
        long[] cnt = new long[v];
        for (long x : a) cnt[(int) (((x % v) + v) % v)]++;
        long best = Long.MAX_VALUE;
        for (int r = 0; r < v; r++) best = Math.min(best, cnt[r] * v + r);
        System.out.println(best);
    }
}`), tc: 'O(n + value)', sc: 'O(value)', why: 'Remainder r runs out after covering r, r + v, … cnt[r] times, so it first fails at cnt[r] · v + r.', gain: 'No loop that depends on the answer.' },
    ],
    edgeCases: ['Negative numbers: use ((x % v) + v) % v.', 'value = 1: every number can become anything, so the answer is n.', 'An empty remainder 0: answer 0.'],
    related: ['a2z-count-frequencies', 'a2z-subarray-sum-k', 'a2z-repeat-and-missing'],
  },
];
