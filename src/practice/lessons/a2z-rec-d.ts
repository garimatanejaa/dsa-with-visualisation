import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_ARR = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String line = br.readLine();
        StringTokenizer st = new StringTokenizer(line == null ? "" : line);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

// collects combinations and prints "count" then one per line
const OUT = java`
    static int count = 0;
    static StringBuilder out = new StringBuilder();

    static void emit(List<Integer> cur) {
        count++;
        for (int i = 0; i < cur.size(); i++) out.append(i > 0 ? " " : "").append(cur.get(i));
        out.append('\n');
    }`;

const PRINT = java`
        System.out.print(count + "\n" + out);`;

export const A2Z_REC_D: Lesson[] = [
  {
    id: 'a2z-count-subseq-sum-k',
    gist: 'Count the subsequences (choices of indexes) of an array of non-negative integers whose sum is exactly k, modulo 10⁹ + 7. Here the program reads n, the values (0 ≤ a[i] ≤ 1000) and k (0 ≤ k ≤ 1000), and prints the count.',
    example: '5 2 3 10 6 8 with k = 10 → 3 ({5 2 3}, {2 8}, {10}). 0 0 1 with k = 1 → 4.',
    intuition: 'Recursion first: for the value at index i, either skip it or take it (if it fits), and add the two counts. The answer only depends on (i, remaining sum), so there are at most n · (k + 1) different calls; remember them and the exponential tree collapses into a table. Zeros need no special case: taking or skipping a 0 both keep the sum, so each zero doubles the count, which the recurrence does on its own.',
    pattern: { name: 'Pick or skip, then memoise (0/1 knapsack counting)', signals: ['Count subsets with a target sum', 'Small target', 'Order of picks does not matter'] },
    viz: 'dp-table',
    dryRun: {
      input: '3\n1 2 3\n3',
      steps: [
        { note: 'dp[s] = ways to reach s. Start dp[0] = 1.', state: 'dp 1 0 0 0' },
        { note: 'Value 1: dp[1] += dp[0].', state: 'dp 1 1 0 0' },
        { note: 'Value 2: dp[3] += dp[1], dp[2] += dp[0] (go from high s to low).', state: 'dp 1 1 1 1' },
        { note: 'Value 3: dp[3] += dp[0].', state: 'dp 1 1 1 2 → 2 ({1 2}, {3})' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Pick or skip recursion', idea: 'count(i, s) = count(i + 1, s) + count(i + 1, s − a[i]).', code: java`
static long count(int[] a, int i, int s) {
    if (i == a.length) return s == 0 ? 1 : 0;
    long r = count(a, i + 1, s);
    if (a[i] <= s) r += count(a, i + 1, s - a[i]);
    return r % MOD;
}`, tc: 'O(2ⁿ)', sc: 'O(n) recursion', why: 'Re-solves the same (i, s) many times.' },
      { level: 'better', name: 'Memoised recursion', idea: 'Cache count(i, s) in an n × (k + 1) table.', code: java`
long[][] memo = new long[n][k + 1]; // fill with -1
// same recurrence, return memo[i][s] when known`, tc: 'O(n · k)', sc: 'O(n · k)', why: 'Polynomial, but the table and the stack are big.' },
      { level: 'optimal', name: 'One-row table', idea: 'dp[s] over values; loop s downwards so each value is used once.', code: prog(HEAD, java`
    static final int MOD = 1_000_000_007;

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int k = Integer.parseInt(br.readLine().trim());
        long[] dp = new long[k + 1];
        dp[0] = 1;                                   // the empty choice
        for (int v : a)
            for (int s = k; s >= v; s--)             // high to low: v used at most once
                dp[s] = (dp[s] + dp[s - v]) % MOD;
        System.out.println(dp[k]);
    }
}`), tc: 'O(n · k)', sc: 'O(k)', why: 'Each (value, sum) pair is handled once.', gain: 'One row instead of a full table, no recursion.' },
    ],
    edgeCases: ['Zeros: each one doubles the number of ways.', 'k = 0: the empty choice counts, so the answer is 2^(number of zeros).', 'Loop s downwards; upwards would reuse a value.'],
    related: ['a2z-exists-subseq-sum-k', 'a2z-count-subsets-sum-k', 'a2z-subset-sum', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-exists-subseq-sum-k',
    gist: 'Decide whether some subsequence of an array of positive integers adds up to exactly k. Here the program reads n, the values and k (1 ≤ k ≤ 10⁵), and prints true or false.',
    example: '1 2 3 4 5 with k = 8 → true (3 5). 4 3 9 2 with k = 10 → false.',
    intuition: 'The pick-or-skip recursion can stop at the first success instead of counting everything. Better still, keep the set of sums you can make so far: start with {0}, and each value v adds v to every reachable sum. A boolean array (or a bitset shifted by v) holds that set.',
    pattern: { name: 'Reachable sums (subset sum)', signals: ['Yes or no: can a subset make k?', 'Target small enough for a table'] },
    viz: 'dp-table',
    dryRun: {
      input: '3\n2 4 5\n9',
      steps: [
        { note: 'Reachable: {0}. Add 2 → {0, 2}.', state: '' },
        { note: 'Add 4 → {0, 2, 4, 6}.', state: '' },
        { note: 'Add 5 → {0, 2, 4, 5, 6, 7, 9, 11}. 9 is there.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion with early exit', idea: 'Return true as soon as one branch reaches k.', code: java`
static boolean can(int[] a, int i, int s) {
    if (s == 0) return true;
    if (i == a.length || s < 0) return false;
    return can(a, i + 1, s - a[i]) || can(a, i + 1, s);
}`, tc: 'O(2ⁿ) worst case', sc: 'O(n)', why: 'Exponential when the answer is false.' },
      { level: 'better', name: 'Boolean table', idea: 'ok[s] = can some prefix make s.', code: java`
boolean[] ok = new boolean[k + 1]; ok[0] = true;
for (int v : a) for (int s = k; s >= v; s--) ok[s] |= ok[s - v];`, tc: 'O(n · k)', sc: 'O(k)', why: 'Polynomial and simple.' },
      { level: 'optimal', name: 'Bitset shift', idea: 'Bit s of the set means s is reachable; adding v is “set |= set << v”, 64 sums per operation.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int k = Integer.parseInt(br.readLine().trim());
        BitSet reach = new BitSet(k + 1);
        reach.set(0);
        for (int v : a) {
            if (v > k) continue;
            BitSet shifted = new BitSet(k + 1);
            for (int s = reach.nextSetBit(0); s >= 0 && s + v <= k; s = reach.nextSetBit(s + 1)) shifted.set(s + v);
            reach.or(shifted);
            if (reach.get(k)) break;                 // early exit
        }
        System.out.println(reach.get(k));
    }
}`), tc: 'O(n · k) worst case, much less when few sums are reachable', sc: 'O(k) bits', why: 'Only walks sums that are actually reachable and stops as soon as k appears.', gain: 'Early exit and compact memory. In C++ a fixed bitset shift makes this n · k / 64.' },
    ],
    edgeCases: ['Values bigger than k can never help.', 'k equal to one value.', 'Stop as soon as k is reachable.'],
    related: ['a2z-count-subseq-sum-k', 'a2z-subset-sum', 'a2z-partition-equal', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-combination-sum',
    gist: 'Given distinct positive candidates and a target, list every combination that adds up to the target, where each candidate may be used any number of times. Here the program reads n, the candidates and the target (≤ 40), and prints the number of combinations, then each combination in increasing order, the combinations sorted.',
    example: '2 3 6 7, target 7 → 2 combinations: 2 2 3 and 7.',
    intuition: 'Sort the candidates. At each step pick a candidate at index i or later (never earlier, so 2 2 3 and 3 2 2 are not both produced), subtract it, and recurse from the same index because it may be reused. Stop a branch as soon as the candidate is bigger than what is left, since every later one is bigger too.',
    pattern: { name: 'Backtracking with a start index', signals: ['All combinations summing to a target', 'Reuse allowed', 'No duplicate orderings'] },
    viz: 'subsets',
    dryRun: {
      input: '4\n2 3 6 7\n7',
      steps: [
        { note: 'Take 2 (left 5) → 2 (left 3) → 2 (left 1): nothing fits. Try 3 (left 0): record 2 2 3.', state: '2 2 3' },
        { note: 'Back up: 2 then 3 (left 2): 3 is too big. 2 then 6: too big.', state: '' },
        { note: 'Take 3 (left 4) → 3 (left 1): dead end. Take 6: left 1, dead end. Take 7: record.', state: '2 2 3, 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Ordered sequences, then dedupe', idea: 'Try every candidate at every step, sort each result and keep it in a set.', code: java`
// recurse over all candidates each time; sort the found list; add to a Set<List<Integer>>`, tc: 'Exponential with many repeated orderings', sc: 'Large set of results', why: 'Builds each combination many times in different orders.' },
      { level: 'optimal', name: 'Backtrack from a start index, prune by size', idea: 'Non-decreasing picks give each combination once.', code: prog(HEAD, OUT, java`
    static void go(int[] c, int start, int left, List<Integer> cur) {
        if (left == 0) { emit(cur); return; }
        for (int i = start; i < c.length && c[i] <= left; i++) {   // sorted: break when too big
            cur.add(c[i]);
            go(c, i, left - c[i], cur);                             // i, not i + 1: reuse allowed
            cur.remove(cur.size() - 1);
        }
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int target = Integer.parseInt(br.readLine().trim());
        Arrays.sort(a);
        go(a, 0, target, new ArrayList<>());`, PRINT, java`
    }
}`), tc: 'O(answers · target) roughly, exponential in the worst case', sc: 'O(target) recursion depth', why: 'Every leaf it reaches is a new combination or is cut early.', gain: 'No duplicates, no set.' },
    ],
    edgeCases: ['No combination: print 0.', 'A candidate equal to the target is a combination by itself.', 'Recurse with i (reuse) here, i + 1 in Combination Sum II.'],
    related: ['a2z-combination-sum-ii', 'a2z-combination-sum-iii', 'a2z-coin-change-ii', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-combination-sum-ii',
    gist: 'Given candidates that may repeat and a target, list every combination that adds up to the target, using each candidate at most once and never listing the same combination twice. Here the program reads n, the candidates and the target (≤ 30), and prints the count, then each combination in increasing order, the combinations sorted.',
    example: '10 1 2 7 6 1 5, target 8 → 4: 1 1 6, 1 2 5, 1 7, 2 6.',
    intuition: 'Sort, then build combinations in non-decreasing order with a start index, moving to i + 1 because each candidate is used once. Duplicates appear when two equal values are tried in the same position. So at one level of the recursion, skip a value equal to the one just tried there (i > start and c[i] == c[i − 1]). Equal values can still sit in different positions, like 1 1 6.',
    pattern: { name: 'Backtracking with same-level duplicate skip', signals: ['Input has repeats', 'Each item used once', 'Unique combinations'] },
    viz: 'subsets',
    dryRun: {
      input: '4\n1 1 2 5\n3',
      steps: [
        { note: 'Sorted 1 1 2 5. Position 1: take the first 1 (left 2).', state: '' },
        { note: 'Position 2: take the second 1 (left 1): nothing fits. Take 2 (left 0): record 1 2.', state: '1 2' },
        { note: 'Back at position 1: the second 1 equals the first one tried here, skip it. Take 2: left 1, nothing fits.', state: 'count 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets, then a set of sorted results', idea: 'Enumerate 2ⁿ subsets, keep those with the right sum, dedupe with a set.', code: java`
Set<List<Integer>> seen = new TreeSet<>(cmp);
for (int m = 0; m < (1 << n); m++) { /* sum the chosen sorted values, add if == target */ }`, tc: 'O(2ⁿ · n)', sc: 'O(answers)', why: 'Explores every subset and builds duplicates.' },
      { level: 'optimal', name: 'Sort, backtrack, skip equal values at the same level', idea: 'One branch per distinct value per position.', code: prog(HEAD, OUT, java`
    static void go(int[] c, int start, int left, List<Integer> cur) {
        if (left == 0) { emit(cur); return; }
        for (int i = start; i < c.length && c[i] <= left; i++) {
            if (i > start && c[i] == c[i - 1]) continue;   // same value, same position: duplicate
            cur.add(c[i]);
            go(c, i + 1, left - c[i], cur);                 // i + 1: use once
            cur.remove(cur.size() - 1);
        }
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int target = Integer.parseInt(br.readLine().trim());
        Arrays.sort(a);
        go(a, 0, target, new ArrayList<>());`, PRINT, java`
    }
}`), tc: 'O(2ⁿ · n) worst case, far less with pruning', sc: 'O(n) recursion', why: 'Never generates a duplicate, so no set is needed.', gain: 'Duplicates are skipped instead of filtered.' },
    ],
    edgeCases: ['Skip only when i > start; at a new level the first equal value is allowed.', 'All candidates bigger than the target: 0.'],
    related: ['a2z-combination-sum', 'a2z-subsets-ii', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-subset-sums',
    gist: 'List the sums of all 2ⁿ subsets of an array, in increasing order. Here the program reads n (1 ≤ n ≤ 15) and the values and prints the sums on one line.',
    example: '2 3 → 0 2 3 5. 5 2 1 → 0 1 2 3 5 6 7 8.',
    intuition: 'Carry the running sum down the pick-or-skip tree: at the end of each path the sum is one subset’s sum. Then sort. Equivalently, start from the list [0] and for each value append a copy with the value added.',
    pattern: { name: 'Pick or skip with a running sum', signals: ['Every subset’s total', 'n small'] },
    viz: 'subsets',
    dryRun: {
      input: '2\n2 3',
      steps: [
        { note: 'Skip 2, skip 3 → 0. Skip 2, take 3 → 3.', state: '0 3' },
        { note: 'Take 2, skip 3 → 2. Take 2, take 3 → 5.', state: '0 3 2 5' },
        { note: 'Sort.', state: '0 2 3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sum each bitmask separately', idea: 'For every mask, add the chosen values from scratch.', code: java`
for (int m = 0; m < (1 << n); m++) {
    int s = 0;
    for (int i = 0; i < n; i++) if ((m >> i & 1) == 1) s += a[i];
    sums.add(s);
}`, tc: 'O(2ⁿ · n)', sc: 'O(2ⁿ)', why: 'Re-adds the same values for every mask.' },
      { level: 'optimal', name: 'Running sum through recursion', idea: 'Each leaf gets its sum in O(1) extra work.', code: prog(HEAD, java`
    static List<Integer> sums = new ArrayList<>();

    static void go(int[] a, int i, int s) {
        if (i == a.length) { sums.add(s); return; }
        go(a, i + 1, s + a[i]);   // take
        go(a, i + 1, s);          // skip
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        go(a, 0, 0);
        Collections.sort(sums);
        StringBuilder sb = new StringBuilder();
        for (int s : sums) sb.append(sb.length() > 0 ? " " : "").append(s);
        System.out.println(sb);
    }
}`), tc: 'O(2ⁿ log 2ⁿ) = O(2ⁿ · n) for the sort', sc: 'O(2ⁿ)', why: 'Generating is O(2ⁿ); sorting dominates.', gain: 'No re-summing per subset.' },
    ],
    edgeCases: ['Repeated sums are all listed.', 'The empty subset gives 0.'],
    related: ['a2z-subsets', 'a2z-subsets-ii', 'a2z-exists-subseq-sum-k', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-subsets-ii',
    gist: 'List every subset of an array that may contain repeated values, without repeating a subset. Here the program reads n (≤ 12) and the values and prints the count, then each subset in increasing order of values, the subsets sorted (the empty subset is an empty line and comes first).',
    example: '1 2 2 → 6: (empty), 1, 1 2, 1 2 2, 2, 2 2.',
    intuition: 'Sort, then grow subsets one value at a time from a start index, recording the current subset at every step. As in Combination Sum II, two equal values tried for the same slot give the same subsets, so skip a value equal to the previous one at the same level.',
    pattern: { name: 'Backtracking with same-level duplicate skip', signals: ['Power set with repeats', 'Unique results'] },
    viz: 'subsets',
    dryRun: {
      input: '3\n1 2 2',
      steps: [
        { note: 'Record {}. Slot 1: take 1 → record {1} → take 2 → {1 2} → take 2 → {1 2 2}.', state: '' },
        { note: 'Back at slot 2 after 1: the second 2 equals the one tried, skip.', state: '' },
        { note: 'Slot 1: take 2 → {2} → take 2 → {2 2}. Second 2 at slot 1 skipped.', state: '6 subsets' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets into a set', idea: 'Generate 2ⁿ subsets of the sorted array and dedupe with a set of lists.', code: java`
Set<List<Integer>> set = new HashSet<>();
for (int m = 0; m < (1 << n); m++) set.add(pick(sortedA, m));`, tc: 'O(2ⁿ · n)', sc: 'O(2ⁿ · n)', why: 'Builds many duplicates just to drop them.' },
      { level: 'optimal', name: 'Sort, record at every node, skip equal values per level', idea: 'Each unique subset is produced once.', code: prog(HEAD, OUT, java`
    static void go(int[] a, int start, List<Integer> cur) {
        emit(cur);                                     // every node is a subset
        for (int i = start; i < a.length; i++) {
            if (i > start && a[i] == a[i - 1]) continue;
            cur.add(a[i]);
            go(a, i + 1, cur);
            cur.remove(cur.size() - 1);
        }
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        Arrays.sort(a);
        go(a, 0, new ArrayList<>());`, PRINT, java`
    }
}`), tc: 'O(2ⁿ · n) worst case', sc: 'O(n) recursion', why: 'No duplicates are ever built.', gain: 'No set.' },
    ],
    edgeCases: ['All values equal: n + 1 subsets.', 'Sort first, or the skip rule fails.'],
    related: ['a2z-subsets', 'a2z-combination-sum-ii', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-combination-sum-iii',
    gist: 'Find every combination of exactly k different digits from 1 to 9 that adds up to n. Here the program reads “k n” and prints the count, then each combination in increasing order, the combinations sorted.',
    example: '3 7 → 1: 1 2 4. 3 9 → 3: 1 2 6, 1 3 5, 2 3 4.',
    intuition: 'Choose digits in increasing order so each set is built once. Prune twice: stop when the next digit is bigger than the remaining sum, and stop when you already have k digits.',
    pattern: { name: 'Backtracking with two limits', signals: ['Fixed count and fixed sum', 'Tiny search space with pruning'] },
    viz: 'subsets',
    dryRun: {
      input: '3 7',
      steps: [
        { note: '1 → 2 → need 4 more with one digit: 4. Record 1 2 4.', state: '1 2 4' },
        { note: '1 → 3 → need 3, but digits must be > 3. Dead end. Larger starts fail too.', state: 'count 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All 2⁹ digit sets', idea: 'Check each mask for size k and sum n.', code: java`
for (int m = 0; m < 512; m++)
    if (Integer.bitCount(m) == k && sumOf(m) == n) print(m);`, tc: 'O(2⁹ · 9)', sc: 'O(1)', why: 'Already tiny; fine in practice.' },
      { level: 'optimal', name: 'Backtracking with pruning', idea: 'Increasing digits, stop when too big or too many.', code: prog(HEAD, OUT, java`
    static void go(int start, int k, int left, List<Integer> cur) {
        if (cur.size() == k) { if (left == 0) emit(cur); return; }
        for (int d = start; d <= 9 && d <= left; d++) {
            cur.add(d);
            go(d + 1, k, left - d, cur);
            cur.remove(cur.size() - 1);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int k = Integer.parseInt(st.nextToken()), n = Integer.parseInt(st.nextToken());
        go(1, k, n, new ArrayList<>());`, PRINT, java`
    }
}`), tc: 'O(C(9, k) · k)', sc: 'O(k)', why: 'Visits only promising branches.', gain: 'Same template as the other combination problems.' },
    ],
    edgeCases: ['n bigger than 45 or k > 9: no answers.', 'k = 1: just the digit n if n ≤ 9.'],
    related: ['a2z-combination-sum', 'a2z-combination-sum-ii', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-letter-combinations',
    gist: 'Each digit 2 to 9 maps to letters as on a phone keypad (2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv, 9 = wxyz). List every string the digits could spell. Here the program reads a digit string (0 to 6 digits; the line may be empty) and prints the count, then the strings in keypad order.',
    example: '23 → 9: ad ae af bd be bf cd ce cf.',
    intuition: 'It is a choice tree with one level per digit: pick one letter for the first digit, then one for the second, and so on. Depth-first with the letters in keypad order produces the strings in that order. The number of answers is the product of the letter counts.',
    pattern: { name: 'Cartesian product by backtracking', signals: ['One choice per position from a small set', 'List every combination'] },
    viz: 'subsets',
    dryRun: {
      input: '23',
      steps: [
        { note: 'Digit 2: a. Digit 3: d, e, f → ad ae af.', state: '' },
        { note: 'Digit 2: b → bd be bf. Then c → cd ce cf.', state: '9 strings' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Grow a list level by level', idea: 'Start with [""], and for each digit replace the list with every string plus every letter.', code: java`
List<String> res = new ArrayList<>(List.of(""));
for (char d : digits.toCharArray()) {
    List<String> next = new ArrayList<>();
    for (String s : res) for (char c : KEYS[d - '0'].toCharArray()) next.add(s + c);
    res = next;
}`, tc: 'O(4ⁿ · n)', sc: 'O(4ⁿ · n)', why: 'Fine, but makes many intermediate strings.' },
      { level: 'optimal', name: 'Backtracking into one char array', idea: 'Fill one position per level, emit at the end.', code: prog(HEAD, java`
    static final String[] KEYS = { "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz" };
    static int count = 0;
    static StringBuilder out = new StringBuilder();

    static void go(String digits, int i, char[] cur) {
        if (i == digits.length()) { count++; out.append(cur).append('\n'); return; }
        for (char c : KEYS[digits.charAt(i) - '0'].toCharArray()) {
            cur[i] = c;
            go(digits, i + 1, cur);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        String digits = line == null ? "" : line.trim();
        if (!digits.isEmpty()) go(digits, 0, new char[digits.length()]);
        System.out.print(count + "\n" + out);
    }
}`), tc: 'O(4ⁿ · n)', sc: 'O(n) besides the output', why: 'Same output size, no intermediate lists.', gain: 'One reused buffer.' },
    ],
    edgeCases: ['Empty input: no combinations (not one empty string).', '7 and 9 have four letters.'],
    related: ['a2z-generate-parentheses', 'a2z-subsets', '/t/recursion-backtracking'],
  },
];
