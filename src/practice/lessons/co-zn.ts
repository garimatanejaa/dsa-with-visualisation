import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZN. */
export const CO_ZN: Lesson[] = [
  {
    id: 'lc-maximum-palindromes-after-operations',
    gist: 'You may swap any two characters, inside a word or across words, as often as you like. Print the most words that can be palindromes at the same time. The first line holds n (1 to 1000), then n lowercase words (each up to 100 letters).',
    example: 'abbb ba aa → 3. abc ab → 2. cd ef a → 1.',
    intuition: 'Because characters move freely, only two things matter: how many matching pairs of letters exist overall, and each word’s length. A word of length L needs L / 2 pairs (an odd word’s middle can be any letter). Fill the shortest words first, since they need the fewest pairs.',
    pattern: { name: 'Count resources, serve smallest first', signals: ['Free rearranging', 'Maximise how many items you can satisfy'] },
    dryRun: {
      input: 'abbb ba aa',
      steps: [
        { note: 'Letters: a ×4, b ×4. That is 4 pairs.', state: 'pairs 4' },
        { note: 'Lengths sorted 2, 2, 4 need 1, 1, 2 pairs.', state: '' },
        { note: 'All fit.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subset of words', idea: 'For each subset, check if its pair needs fit in the total.', code: java`
// for each subset: sum of len/2 <= pairs`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential in the number of words.' },
      { level: 'optimal', name: 'Sort by length, greedy', idea: 'pairs = Σ count / 2. Walk lengths ascending and subtract len / 2 while it fits.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] cnt = new int[26], len = new int[n];
        for (int i = 0; i < n; i++) {
            String w = st.nextToken();
            len[i] = w.length();
            for (char c : w.toCharArray()) cnt[c - 'a']++;
        }
        long pairs = 0;
        for (int c : cnt) pairs += c / 2;
        Arrays.sort(len);
        int ans = 0;
        for (int L : len) {
            if (pairs < L / 2) break;
            pairs -= L / 2;
            ans++;
        }
        System.out.println(ans);
    }
}`), tc: 'O(total + n log n)', sc: 'O(n)', why: 'One count and one sort.', gain: 'A short word never costs more than a long one, so taking short ones first is always safe.' },
    ],
    edgeCases: ['Single letters: always palindromes.', 'All odd lengths: middles come from leftover letters, which always exist.', 'Not enough pairs for even the shortest long word.'],
    related: ['a2z-valid-palindrome', 'a2z-min-insertions-palindrome', 'a2z-assign-cookies'],
  },
  {
    id: 'lc-length-of-the-longest-subsequence-that-sums-to-target',
    gist: 'Print the length of the longest subsequence whose sum is exactly target, or −1. The first line holds n (1 to 1000) and target (1 to 1000), the second the numbers (1 to 1000).',
    example: '1 2 3 4 5, 9 → 3. 4 1 3 2 1 5, 7 → 4. 1 1 5 4 5, 3 → −1.',
    intuition: 'This is 0/1 knapsack where the value of each item is 1. best[s] = the most items that add to exactly s. Each number updates sums from high to low so it is used once.',
    pattern: { name: '0/1 knapsack, maximise count', signals: ['Pick a subset with an exact sum', 'Small target'] },
    viz: 'dp-table',
    dryRun: {
      input: '1 2 3 4 5, target 9',
      steps: [
        { note: 'After 1 2 3: best[6] = 3.', state: '' },
        { note: 'After 4: best[9] = best[5] + 1 where best[5] = 2 (2 + 3).', state: '3' },
        { note: '5 does not beat it.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets', idea: 'Check every subset’s sum.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'n is up to 1000.' },
      { level: 'optimal', name: 'Knapsack on sums', idea: 'best[s] = max(best[s], best[s − v] + 1), s from target down to v.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), t = ni();
        int[] best = new int[t + 1];
        Arrays.fill(best, -1);
        best[0] = 0;
        for (int i = 0; i < n; i++) {
            int v = ni();
            for (int s = t; s >= v; s--)
                if (best[s - v] >= 0) best[s] = Math.max(best[s], best[s - v] + 1);
        }
        System.out.println(best[t]);
    }
}`), tc: 'O(n · target)', sc: 'O(target)', why: 'One pass over sums per number.', gain: '−1 marks unreachable sums, so the answer comes out directly.' },
    ],
    edgeCases: ['No subset hits target: −1.', 'target smaller than every number: −1.', 'Many equal small numbers: count grows.'],
    related: ['a2z-subset-sum', 'a2z-count-subsets-sum-k', 'a2z-knapsack-01'],
  },
  {
    id: 'lc-stone-game-ix',
    gist: 'Alice and Bob take turns removing stones, Alice first. A player loses if the sum of all removed values becomes divisible by 3 after their move. If the stones run out, Bob wins. Print true if Alice wins with best play. The first line holds n (1 to 10⁵), the second the values (1 to 10⁴).',
    example: '2 1 → true. 2 → false. 5 1 2 4 3 → false.',
    intuition: 'Only values mod 3 matter. Stones worth 0 mod 3 do not change the sum, so they just pass the turn; only whether their count is even or odd matters. With an even count of zeros, Alice wins if she has both a 1 and a 2 to start a safe pattern. With an odd count, the turn swaps once, and Alice needs the 1s and 2s to differ by more than 2.',
    pattern: { name: 'Game reduced to counts mod 3', signals: ['Loss when a running sum hits a multiple', 'Big n, simple values'] },
    dryRun: {
      input: '2 1',
      steps: [
        { note: 'Counts mod 3: zeros 0, ones 1, twos 1.', state: '' },
        { note: 'Zeros even, and both a 1 and a 2 exist.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Game search on counts', idea: 'State (c0, c1, c2, sum mod 3), try each move.', code: java`
// win(c0,c1,c2,s) = exists move to a state where the other loses`, tc: 'O(c0 · c1 · c2)', sc: 'same', why: 'Up to 10¹⁵ states for big inputs.' },
      { level: 'optimal', name: 'Closed form', idea: 'c0 even: c1 ≥ 1 and c2 ≥ 1. c0 odd: |c1 − c2| > 2.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] c = new int[3];
        for (int i = 0; i < n; i++) c[ni() % 3]++;
        boolean alice = c[0] % 2 == 0 ? c[1] >= 1 && c[2] >= 1 : Math.abs(c[1] - c[2]) > 2;
        System.out.println(alice);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Only three counts.', gain: 'The game tree folds into one comparison.' },
    ],
    edgeCases: ['One stone: Bob wins if it is safe, Alice loses if it is 0 mod 3.', 'All zeros mod 3: Alice loses on her first move.', 'Running out of stones gives Bob the win, even if nobody hit a multiple.'],
    related: ['a2z-subsets', 'a2z-power-of-two', 'a2z-target-sum'],
  },
  {
    id: 'lc-minimum-array-length-after-pair-removals',
    gist: 'A sorted array lets you remove any two indices i < j with nums[i] < nums[j], as often as you like. Print the smallest length you can reach. The first line holds n (1 to 10⁵), the second the sorted numbers (1 to 10⁹).',
    example: '1 2 3 4 → 0. 1 1 2 2 3 3 → 0. 10⁹ 10⁹ → 2. 2 3 4 4 4 → 1.',
    intuition: 'Two equal numbers can never be removed together, so the only blocker is the most common value. If it appears m times and m is more than half of n, 2m − n copies are stuck. Otherwise every number can be paired, leaving n mod 2.',
    pattern: { name: 'Majority element blocks pairing', signals: ['Pair up distinct items', 'Answer depends on the biggest group'] },
    dryRun: {
      input: '2 3 4 4 4',
      steps: [
        { note: 'Most common value 4 appears 3 times, n = 5.', state: '' },
        { note: '2 · 3 − 5 = 1 is left.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Greedy pairing', idea: 'Pair the first half with the second half using two pointers.', code: java`
// i in first half, j in second half; pair when a[i] < a[j]`, tc: 'O(n)', sc: 'O(1)', why: 'Works too, but the formula says why.' },
      { level: 'optimal', name: 'Max frequency', idea: 'm = largest run in the sorted array. Answer max(2m − n, n mod 2).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int m = 0, run = 0, prev = -1;
        for (int i = 0; i < n; i++) {
            int v = ni();
            run = v == prev ? run + 1 : 1;
            prev = v;
            m = Math.max(m, run);
        }
        System.out.println(Math.max(2 * m - n, n % 2));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Sorted input makes counting a single scan.', gain: 'No pairing needed at all.' },
    ],
    edgeCases: ['All equal: nothing can be removed.', 'All distinct: n mod 2.', 'n = 1: 1.'],
    related: ['a2z-majority-element', 'a2z-majority-element-ii', 'a2z-two-sum'],
  },
  {
    id: 'lc-maximum-good-subarray-sum',
    gist: 'A subarray is good if its first and last elements differ by exactly k. Print the largest sum of a good subarray, or 0 if none exists. The first line holds n (2 to 10⁵) and k (1 to 10⁹), the second the numbers (−10⁹ to 10⁹).',
    example: '1 2 3 4 5 6, k 1 → 11. −1 3 2 4 5, k 3 → 11. −1 −2 −3 −4, k 2 → −6.',
    intuition: 'Sum of i..j is prefix[j + 1] − prefix[i]. For the end j, the start must hold nums[j] − k or nums[j] + k. To make the sum large, you want the smallest prefix[i] among starts with that value. Keep a map from value to that smallest prefix.',
    pattern: { name: 'Prefix sums plus best-start map', signals: ['Condition on the two ends', 'Maximise a subarray sum'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '−1 3 2 4 5, k 3',
      steps: [
        { note: 'At 2 (index 2): start value −1 has prefix 0. Sum −1 + 3 + 2 = 4.', state: '4' },
        { note: 'At 5 (index 4): start value 2 has prefix 2. Sum 13 − 2 = 11.', state: '11' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All pairs', idea: 'For each i < j with the right difference, sum the range.', code: java`
// O(n^2) pairs with prefix sums`, tc: 'O(n²)', sc: 'O(n)', why: 'Too slow for 10⁵.' },
      { level: 'optimal', name: 'Hash map of smallest prefix', idea: 'Before reading nums[j], store prefix[j] for value nums[j] if smaller. Then look up nums[j] ± k.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long k = ni();
        HashMap<Long, Long> minPre = new HashMap<>();
        long pre = 0, best = Long.MIN_VALUE;
        for (int j = 0; j < n; j++) {
            long v = ni();
            minPre.merge(v, pre, Math::min);
            pre += v;
            Long a = minPre.get(v - k), b = minPre.get(v + k);
            if (a != null) best = Math.max(best, pre - a);
            if (b != null) best = Math.max(best, pre - b);
        }
        System.out.println(best == Long.MIN_VALUE ? 0 : best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One lookup per end.', gain: 'k ≥ 1 means a start is never its own end, so storing before the lookup is safe.' },
    ],
    edgeCases: ['No good pair: 0, not a negative number.', 'All negative: the best can be negative.', 'Sums reach 10¹⁴, so use long.'],
    related: ['a2z-maximum-subarray', 'a2z-subarray-sum-k', 'a2z-two-sum'],
  },
  {
    id: 'lc-find-the-maximum-length-of-a-good-subsequence-i',
    gist: 'A sequence is good if at most k neighbouring pairs differ. Print the length of the longest good subsequence. The first line holds n (1 to 500) and k (0 to 25), the second the numbers.',
    example: '1 2 1 1 3, k 2 → 4. 1 2 3 4 5 1, k 0 → 2.',
    intuition: 'dp[i][j] = longest good subsequence ending at index i that uses j changes. It extends any earlier ending p: free if the values match, one change if not.',
    pattern: { name: 'LIS-style DP with a budget', signals: ['Subsequence with a limited number of “breaks”', 'Small n'] },
    dryRun: {
      input: '1 2 1 1 3, k 2',
      steps: [
        { note: 'Take 1 1 1 with no change, length 3.', state: '' },
        { note: 'Add the 2 between them: 1 2 1 1 uses 2 changes.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsequences', idea: 'Count changes in each one.', code: java`
// 2^n subsequences`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'dp[i][j]', idea: 'dp[i][j] = 1 + max over p < i of dp[p][j − (a[p] ≠ a[i])].', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int[][] dp = new int[n][k + 1];
        int ans = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j <= k; j++) {
                dp[i][j] = 1;
                for (int p = 0; p < i; p++) {
                    int need = j - (a[p] != a[i] ? 1 : 0);
                    if (need >= 0) dp[i][j] = Math.max(dp[i][j], dp[p][need] + 1);
                }
                ans = Math.max(ans, dp[i][j]);
            }
        System.out.println(ans);
    }
}`), tc: 'O(n² · k)', sc: 'O(n · k)', why: 'About 6 million steps here.', gain: 'Version II shows how to drop the inner loop.' },
    ],
    edgeCases: ['k = 0: the most common value’s count.', 'k ≥ n − 1: the whole array.', 'Negative numbers work the same.'],
    related: ['a2z-lis', 'a2z-longest-string-chain', 'a2z-longest-bitonic'],
  },
  {
    id: 'lc-find-the-maximum-length-of-a-good-subsequence-ii',
    gist: 'Same as version I: at most k neighbouring pairs may differ, print the longest good subsequence. Now n is up to 5000 and k up to 50.',
    example: '1 2 1 1 3, k 2 → 4. 1 2 3 4 5 1, k 0 → 2.',
    intuition: 'In version I, the inner loop looks for the best earlier ending. Split it: endings with the same value (no change) and endings with any value (one change). Keep best[v][j] for each value and top[j] over all values, and each new number updates in O(k).',
    pattern: { name: 'DP with per-value and global best', signals: ['Transition is “same value” or “anything”', 'Need to drop an O(n) inner loop'] },
    dryRun: {
      input: '1 2 1 1 3, k 2',
      steps: [
        { note: '1: best[1] = [1, 1, 1], top = [1, 1, 1].', state: '' },
        { note: '2: best[2][j] = top[j − 1] + 1 = [1, 2, 2].', state: '' },
        { note: '1: best[1][2] = max(1 + 1, top[1] + 1 = 3).', state: '' },
        { note: 'Next 1 adds one more: 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Version I DP', idea: 'O(n² · k).', code: java`
// dp[i][j] = 1 + max over p < i ...`, tc: 'O(n² · k)', sc: 'O(n · k)', why: '1.25 · 10⁹ steps at n 5000.' },
      { level: 'optimal', name: 'best per value plus top', idea: 'For j from k down: cur = max(best[v][j] + 1, top[j − 1] + 1). Then raise best[v][j] and top[j].', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        HashMap<Integer, int[]> best = new HashMap<>();
        int[] top = new int[k + 1];
        for (int i = 0; i < n; i++) {
            int v = ni();
            int[] b = best.computeIfAbsent(v, z -> new int[k + 1]);
            for (int j = k; j >= 0; j--) {
                int cur = b[j] + 1;
                if (j > 0) cur = Math.max(cur, top[j - 1] + 1);
                b[j] = cur;
                top[j] = Math.max(top[j], cur);
            }
        }
        int ans = 0;
        for (int x : top) ans = Math.max(ans, x);
        System.out.println(ans);
    }
}`), tc: 'O(n · k)', sc: 'O(distinct · k)', why: 'Going j downwards means top[j − 1] still holds values from before this number.', gain: 'From n² · k to n · k.' },
    ],
    edgeCases: ['Using a change between equal values is wasteful but allowed, so it never gives a wrong answer.', 'k = 0: same-value runs only.', 'Large values: map, not array.'],
    related: ['a2z-lis', 'a2z-number-of-lis', 'a2z-longest-string-chain'],
  },
  {
    id: 'lc-find-the-sum-of-the-power-of-all-subsequences',
    gist: 'The power of an array is how many of its subsequences sum to k. Print the sum of the powers of all subsequences of nums, mod 10⁹ + 7. The first line holds n (1 to 100) and k (1 to 100), the second the numbers (1 to 10⁴).',
    example: '1 2 3, k 3 → 6. 2 3 3, k 5 → 4. 1 2 3, k 7 → 0.',
    intuition: 'Flip the counting. A set S that sums to k is counted once for every outer subsequence that contains it, and there are 2^(n − |S|) of those. So each number is either in S (adds its value), or not in S but free to be in or out of the outer one (two ways).',
    pattern: { name: 'Contribution counting with a ×2 choice', signals: ['Sum over all subsequences of a count', 'Small target'] },
    dryRun: {
      input: '1 2 3, k 3',
      steps: [
        { note: 'Sets summing to 3: {3} and {1, 2}.', state: '' },
        { note: '{3} sits in 2² = 4 outer subsequences, {1, 2} in 2¹ = 2.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Enumerate both levels', idea: 'For each subsequence, count its subsequences that sum to k.', code: java`
// 3^n assignments: outside, in outer only, in both`, tc: 'O(3ⁿ)', sc: 'O(n)', why: 'n is up to 100.' },
      { level: 'optimal', name: 'dp[s] with doubling', idea: 'new[s] = 2 · dp[s] + dp[s − v].', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        final long MOD = 1_000_000_007L;
        long[] dp = new long[k + 1];
        dp[0] = 1;
        for (int i = 0; i < n; i++) {
            int v = ni();
            for (int s = k; s >= 0; s--) {
                long add = s >= v ? dp[s - v] : 0;
                dp[s] = (2 * dp[s] + add) % MOD;
            }
        }
        System.out.println(dp[k]);
    }
}`), tc: 'O(n · k)', sc: 'O(k)', why: 'Going s downwards keeps dp[s − v] from this round untouched.', gain: 'Each item has three roles, folded into one line.' },
    ],
    edgeCases: ['No set sums to k: 0.', 'Values larger than k only ever double.', 'Equal values count as different positions.'],
    related: ['a2z-count-subsets-sum-k', 'a2z-count-subseq-sum-k', 'a2z-subset-sum'],
  },
];
