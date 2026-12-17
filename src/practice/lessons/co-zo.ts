import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZO. */
export const CO_ZO: Lesson[] = [
  {
    id: 'lc-maximum-strength-of-k-disjoint-subarrays',
    gist: 'Choose exactly k disjoint non-empty subarrays, in order. Their strength is sum₁ · k − sum₂ · (k − 1) + sum₃ · (k − 2) − … , signs alternating. Print the largest strength. The first line holds n and k (k odd, n · k up to 10⁶), the second the numbers (−10⁹ to 10⁹).',
    example: '1 2 3 −1 2, k 3 → 22. 12 −2 −2 −2 −2, k 5 → 64. −1 −2 −3, k 1 → −1.',
    intuition: 'The j-th chosen subarray has a fixed weight: (+ or −) times (k − j + 1). So scan left to right with two states per j: inside the j-th subarray, or done with j subarrays. An element either extends the current subarray, starts the next one, or is skipped.',
    pattern: { name: 'State machine DP over “k pieces”', signals: ['Choose k disjoint subarrays', 'Each piece has its own weight'] },
    dryRun: {
      input: '1 2 3 −1 2, k 3',
      steps: [
        { note: 'Weights: +3, −2, +1.', state: '' },
        { note: 'Pick [1 2 3], [−1], [2].', state: '' },
        { note: '6 · 3 − (−1) · 2 + 2 · 1.', state: '22' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All choices of k ranges', idea: 'Try every set of k ordered, disjoint ranges.', code: java`
// O(n^(2k)) choices`, tc: 'exponential', sc: 'O(k)', why: 'Only tiny inputs.' },
      { level: 'optimal', name: 'in[j], out[j]', idea: 'in[j] = max(in[j], out[j − 1], in[j − 1]) + w[j] · x. out[j] = max(out[j], in[j]). Update j from k down.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long NEG = Long.MIN_VALUE / 4;
        long[] in = new long[k + 1], out = new long[k + 1];
        Arrays.fill(in, NEG);
        Arrays.fill(out, NEG);
        out[0] = 0;
        for (int i = 0; i < n; i++) {
            long x = ni();
            for (int j = Math.min(k, i + 1); j >= 1; j--) {
                long w = (j % 2 == 1 ? 1L : -1L) * (k - j + 1);
                long start = Math.max(in[j], Math.max(out[j - 1], in[j - 1]));
                long newIn = start == NEG ? NEG : start + w * x;
                out[j] = Math.max(out[j], in[j]);
                in[j] = newIn;
            }
        }
        System.out.println(Math.max(in[k], out[k]));
    }
}`), tc: 'O(n · k)', sc: 'O(k)', why: 'Going j downwards keeps in[j − 1] and out[j − 1] from before this element.', gain: 'out[j] takes the old in[j], which ended at the previous element, so pieces stay disjoint.' },
    ],
    edgeCases: ['k = n: every element is its own piece.', 'All negative: the minus-weighted pieces help.', 'Values reach about 10¹⁷: use long.'],
    related: ['a2z-maximum-subarray', 'a2z-stock-iv', 'a2z-partition-max-sum'],
  },
  {
    id: 'lc-minimize-maximum-component-cost',
    gist: 'A connected weighted graph has n nodes. Remove any edges so that at most k components remain. A component costs its largest edge weight (0 with no edges). Print the smallest possible largest cost. The first line holds n, m and k, then m lines with u v w.',
    example: 'n 5, edges 0-1 4, 1-2 3, 1-3 2, 3-4 6, k 2 → 4. n 4, edges 0-1 5, 1-2 5, 2-3 5, k 1 → 5.',
    intuition: 'Pick a limit L and keep every edge of weight at most L; that gives the fewest components possible under L. So add edges from light to heavy, like Kruskal, and stop as soon as the component count drops to k. The last edge you used is the answer.',
    pattern: { name: 'Kruskal with an early stop', signals: ['Minimise the maximum edge kept', 'Target number of components'] },
    viz: 'graph',
    dryRun: {
      input: 'n 5, k 2',
      steps: [
        { note: 'Add 1-3 (2): 4 parts. Add 1-2 (3): 3 parts.', state: '' },
        { note: 'Add 0-1 (4): 2 parts. Stop.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try each limit', idea: 'For each weight, count components with edges up to it.', code: java`
// for each distinct w: DSU over edges <= w`, tc: 'O(m²)', sc: 'O(n)', why: 'Repeats the union work.' },
      { level: 'optimal', name: 'Sort and union', idea: 'Start with n parts. Union edges by weight until parts ≤ k.', code: prog(HEAD, READ, java`
    static int[] p;
    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni(), k = ni();
        int[][] e = new int[m][];
        for (int i = 0; i < m; i++) e[i] = new int[] { ni(), ni(), ni() };
        Arrays.sort(e, (a, b) -> Integer.compare(a[2], b[2]));
        p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        int parts = n, ans = 0;
        for (int[] x : e) {
            if (parts <= k) break;
            int a = find(x[0]), b = find(x[1]);
            if (a != b) { p[a] = b; parts--; ans = x[2]; }
        }
        System.out.println(ans);
    }
}`), tc: 'O(m log m)', sc: 'O(n + m)', why: 'One sort, then near-constant unions.', gain: 'No need to try limits one by one.' },
    ],
    edgeCases: ['k ≥ n: remove everything, 0.', 'k = 1: the largest edge of the minimum spanning tree.', 'Equal weights: any order works.'],
    related: ['a2z-kruskal', 'a2z-disjoint-set', 'a2z-number-of-provinces'],
  },
  {
    id: 'lc-eat-pizzas',
    gist: 'n pizzas (n a multiple of 4) are eaten 4 per day. On odd days (1, 3, …) you gain the heaviest of the four; on even days you gain the second heaviest. Print the most weight you can gain. The first line holds n, the second the weights.',
    example: '1 2 3 4 5 6 7 8 → 14. 2 1 1 1 1 1 1 1 → 3.',
    intuition: 'Odd days are worth their top pizza, so give them the heaviest pizzas outright. Each even day pays only its second pizza, and it must hide a heavier one above it. So after the odd days, take the next heaviest pizzas in pairs: the bigger one is wasted, the smaller one is gained. Fill the rest of each day with the lightest pizzas.',
    pattern: { name: 'Greedy with sorted order', signals: ['Pick groups, gain one member', 'Rank-based gains'] },
    dryRun: {
      input: '1 2 3 4 5 6 7 8',
      steps: [
        { note: '2 days: 1 odd, 1 even.', state: '' },
        { note: 'Odd day gets 8.', state: '8' },
        { note: 'Even day: 7 above 6, gain 6.', state: '14' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All groupings and orders', idea: 'Split into groups of 4 and order the days.', code: java`
// partitions × orders`, tc: 'factorial', sc: 'O(n)', why: 'Only for tiny n.' },
      { level: 'optimal', name: 'Sort, take top, then pairs', idea: 'odd = (days + 1) / 2. Sum the top odd. Then for each even day take a[i − 1] and step i by 2.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        int days = n / 4, odd = (days + 1) / 2, even = days / 2;
        long ans = 0;
        int i = n - 1;
        for (int d = 0; d < odd; d++) ans += a[i--];
        for (int d = 0; d < even; d++) { ans += a[i - 1]; i -= 2; }
        System.out.println(ans);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort.', gain: 'Odd days are free to take the very top, since days can be ordered as you like.' },
    ],
    edgeCases: ['n = 4: one odd day, the max.', 'All equal: every day gains the same.', 'Sums reach 2 · 10¹⁰: use long.'],
    related: ['a2z-assign-cookies', 'a2z-min-platforms', 'a2z-fractional-knapsack'],
  },
  {
    id: 'lc-make-string-anti-palindrome',
    gist: 'A string of even length is anti-palindrome if s[i] ≠ s[n − 1 − i] for every i. Rearrange the letters of s into the smallest anti-palindrome in dictionary order, or print −1. The input holds s (even length, up to 10⁵).',
    example: 'abca → aabc. abba → aabb. cccd → −1.',
    intuition: 'Sorting gives the smallest string. The only clash can be at the middle, where one letter c runs across both halves. Keep the first half as it is. Each c in the first half mirrors a spot at the start of the second half, so swap any c sitting in one of those spots with the next letter bigger than c. If you run out of bigger letters, there is no answer.',
    pattern: { name: 'Sort, then repair the middle', signals: ['Lexicographically smallest rearrangement', 'Mirror constraint'] },
    dryRun: {
      input: 'abba',
      steps: [
        { note: 'Sorted aabb, halves aa | bb.', state: '' },
        { note: 'Middle a ≠ b, nothing to fix.', state: 'aabb' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All permutations', idea: 'Sort all rearrangements and take the first anti-palindrome.', code: java`
// n! rearrangements`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Only tiny strings.' },
      { level: 'optimal', name: 'Sort and swap', idea: 'If t[m] = t[m − 1] = c, count the c’s in the first half. For each mirrored spot k in the second half that holds c, swap in the next letter after the run of c.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        char[] t = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = t.length, m = n / 2;
        Arrays.sort(t);
        if (t[m] == t[m - 1]) {
            char c = t[m - 1];
            int j = m;
            while (j < n && t[j] == c) j++;
            int cnt = 0;
            for (int i = 0; i < m; i++) if (t[i] == c) cnt++;
            for (int k = m; k < m + cnt; k++) {
                if (t[k] != c) continue;
                if (j >= n) { System.out.println(-1); return; }
                char tmp = t[k]; t[k] = t[j]; t[j] = tmp;
                j++;
            }
        }
        for (int i = 0; i < m; i++)
            if (t[i] == t[n - 1 - i]) { System.out.println(-1); return; }
        System.out.println(new String(t));
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sort, then one linear fix.', gain: 'The first half never changes, so the result stays as small as possible.' },
    ],
    edgeCases: ['A letter filling more than half the string: −1.', 'Length 2 with equal letters: −1.', 'Already fine after sorting.'],
    related: ['a2z-valid-palindrome', 'a2z-frequency-sort', 'a2z-sort-colors'],
  },
  {
    id: 'lc-smallest-greater-multiple-made-of-two-digits',
    gist: 'Print the smallest integer greater than k that is a multiple of k and uses only the digits digit1 and digit2. Print −1 if none exists up to 2³¹ − 1. The input holds k (1 to 1000), digit1 and digit2 (0 to 9).',
    example: 'k 2, digits 0 2 → 20. k 3, digits 4 2 → 24. k 2, digits 0 0 → −1.',
    intuition: 'Numbers built from two digits are few: at most 2¹⁰ of each length up to 10 digits. Build them length by length in increasing order and return the first one that is bigger than k and divisible by k.',
    pattern: { name: 'Enumerate a tiny candidate set', signals: ['Digits restricted to a small set', 'Bound on the value'] },
    dryRun: {
      input: 'k 3, digits 4 2',
      steps: [
        { note: 'Length 1: 2, 4. Neither works.', state: '' },
        { note: 'Length 2 in order: 22, 24. 24 = 3 · 8.', state: '24' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk multiples of k', idea: 'Check 2k, 3k, … digit by digit.', code: java`
// for x = 2k; x <= MAX; x += k`, tc: 'O(2³¹ / k)', sc: 'O(1)', why: 'Two billion steps for k = 1.' },
      { level: 'optimal', name: 'Length by length, smallest digit first', idea: 'For each length, try masks in an order that puts the smaller digit first.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int k = ni(), d1 = ni(), d2 = ni();
        int lo = Math.min(d1, d2), hi = Math.max(d1, d2);
        for (int len = 1; len <= 10; len++) {
            for (int mask = 0; mask < (1 << len); mask++) {
                long x = 0;
                for (int b = len - 1; b >= 0; b--) x = x * 10 + ((mask >> b & 1) == 1 ? hi : lo);
                if (x == 0 || String.valueOf(x).length() != len) continue;
                if (x > Integer.MAX_VALUE) continue;
                if (x > k && x % k == 0) { System.out.println(x); return; }
            }
        }
        System.out.println(-1);
    }
}`), tc: 'O(2¹⁰ · 10²)', sc: 'O(1)', why: 'Within a length, counting the mask up gives numbers in increasing order.', gain: 'About a hundred thousand steps, whatever k is.' },
    ],
    edgeCases: ['Both digits 0: −1.', 'A leading zero would shorten the number, so skip those masks.', 'Results above 2³¹ − 1 do not count.'],
    related: ['a2z-count-digits', 'a2z-count-set-bits', 'a2z-subsets'],
  },
  {
    id: 'lc-find-the-least-frequent-digit',
    viz: 'hash-count',
    gist: 'Among the digits that appear in n, print the one that appears least often. Break ties by the smallest digit. The input holds n (1 to 2³¹ − 1).',
    example: '1553322 → 1. 723344511 → 2.',
    intuition: 'Count each digit with a 10-slot array, then pick the smallest count above zero, scanning digits from 0 up so ties go to the smallest digit.',
    pattern: { name: 'Frequency array', signals: ['Count small symbols', 'Tie-break by value'] },
    dryRun: {
      input: '723344511',
      steps: [
        { note: 'Counts: 7, 2, 5 once; 3, 4, 1 twice.', state: '' },
        { note: 'Smallest count 1, smallest digit with it is 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count per digit', idea: 'For each digit 0 to 9, scan the number again.', code: java`
// for d in 0..9: count occurrences of d`, tc: 'O(10 · digits)', sc: 'O(1)', why: 'Fine, just repeats the scan.' },
      { level: 'optimal', name: 'One pass, then pick', idea: 'cnt[d]++ for each digit, then the first d with the smallest non-zero count.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[10];
        for (char c : s.toCharArray()) cnt[c - '0']++;
        int best = -1;
        for (int d = 0; d < 10; d++)
            if (cnt[d] > 0 && (best == -1 || cnt[d] < cnt[best])) best = d;
        System.out.println(best);
    }
}`), tc: 'O(digits)', sc: 'O(1)', why: 'Ten counters.', gain: 'Strict “less than” keeps the smaller digit on ties.' },
    ],
    edgeCases: ['A single digit: that digit.', 'All digits equal.', 'Digits that never appear are not candidates.'],
    related: ['a2z-count-frequencies', 'a2z-highest-lowest-frequency', 'a2z-count-digits'],
  },
  {
    id: 'lc-number-of-substrings-with-fixed-ratio',
    gist: 'A binary string s is given with two coprime numbers num1 and num2. Count non-empty substrings where zeros : ones equals num1 : num2. The input holds s (up to 10⁵), then num1 and num2.',
    example: '0110011, 1 2 → 4. 10101, 3 1 → 0.',
    intuition: 'The ratio holds when zeros · num2 − ones · num1 = 0. That expression is a running total: add num2 for each 0 and subtract num1 for each 1. A substring works when the total at its end equals the total before its start, so count equal prefix totals with a map.',
    pattern: { name: 'Prefix balance with a hash map', signals: ['Two counts in a fixed proportion', 'Count substrings'] },
    dryRun: {
      input: '0110011, 1 2',
      steps: [
        { note: 'Each 0 adds 2, each 1 subtracts 1.', state: '' },
        { note: 'Totals: 0, 2, 1, 0, 2, 4, 3, 2.', state: '' },
        { note: 'Equal pairs: 0 twice (1), 2 three times (3).', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All substrings', idea: 'Count zeros and ones for each range.', code: java`
// for i, for j: check zeros * num2 == ones * num1`, tc: 'O(n²)', sc: 'O(1)', why: 'Ten billion pairs.' },
      { level: 'optimal', name: 'Count equal balances', idea: 'ans += seen[balance] before adding the current balance.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        StringTokenizer st = new StringTokenizer(br.readLine());
        long a = Long.parseLong(st.nextToken()), b = Long.parseLong(st.nextToken());
        HashMap<Long, Integer> seen = new HashMap<>();
        seen.put(0L, 1);
        long bal = 0, ans = 0;
        for (char c : s.toCharArray()) {
            bal += c == '0' ? b : -a;
            int got = seen.getOrDefault(bal, 0);
            ans += got;
            seen.put(bal, got + 1);
        }
        System.out.println(ans);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One map update per character.', gain: 'A non-empty substring cannot have zero of both, so a zero balance always means the true ratio.' },
    ],
    edgeCases: ['No 0s or no 1s anywhere: 0.', 'Answers reach about 5 · 10⁹: use long.', 'num1 = num2 = 1: equal zeros and ones.'],
    related: ['a2z-subarray-sum-k', 'a2z-binary-subarrays-sum', 'a2z-longest-subarray-sum-k'],
  },
  {
    id: 'lc-minimum-cost-walk-in-weighted-graph',
    gist: 'The cost of a walk is the bitwise AND of its edge weights, and a walk may reuse edges and nodes. For each query (s, t) with s ≠ t, print the least cost of a walk from s to t, or −1. The first line holds n, m and q, then m edges u v w, then q queries.',
    example: 'n 5, edges 0-1 7, 1-3 7, 1-2 1, queries (0,3) (3,4) → 1 −1.',
    intuition: 'AND only goes down as you add edges, and a walk can wander over every edge of its component and come back. So the best walk inside a component uses all of its edges: the answer is the AND of every edge weight in the component, or −1 across components.',
    pattern: { name: 'DSU with a value per component', signals: ['Walks may repeat edges', 'AND or OR along a path'] },
    viz: 'graph',
    dryRun: {
      input: 'edges 0-1 7, 1-3 7, 1-2 1',
      steps: [
        { note: 'One component {0, 1, 2, 3} with AND 7 & 7 & 1.', state: '1' },
        { note: 'Node 4 is alone, so (3, 4) is −1.', state: '1 −1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS over (node, AND)', idea: 'States are a node and the AND so far.', code: java`
// BFS on (node, mask) for each query`, tc: 'O(q · n · 2^bits)', sc: 'large', why: 'Too many states for big weights.' },
      { level: 'optimal', name: 'Union, then AND per root', idea: 'Union all edges. Then fold each weight into its root’s AND.', code: prog(HEAD, READ, java`
    static int[] p;
    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni(), q = ni();
        p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        int[][] e = new int[m][];
        for (int i = 0; i < m; i++) {
            e[i] = new int[] { ni(), ni(), ni() };
            int a = find(e[i][0]), b = find(e[i][1]);
            if (a != b) p[a] = b;
        }
        int[] and = new int[n];
        Arrays.fill(and, -1);
        for (int[] x : e) { int r = find(x[0]); and[r] &= x[2]; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int s = find(ni()), t = find(ni());
            sb.append(s == t ? and[s] : -1).append(i + 1 < q ? " " : "\n");
        }
        System.out.print(sb);
    }
}`), tc: 'O((n + m + q) α(n))', sc: 'O(n + m)', why: 'One pass to union, one pass to AND.', gain: '−1 has every bit set, so it is a clean start for AND.' },
    ],
    edgeCases: ['Parallel edges and self-loops still count in the AND.', 'Two nodes in different components: −1.', 'A weight of 0 makes the whole component cost 0.'],
    related: ['a2z-disjoint-set', 'a2z-connected-components', 'a2z-number-of-provinces'],
  },
];
