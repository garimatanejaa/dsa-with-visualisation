import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch P. */
export const CO_P: Lesson[] = [
  {
    id: 'lc-fraction-to-recurring-decimal',
    gist: 'Write numerator / denominator as a decimal string. If the fractional part repeats, put the repeating block in parentheses. Here the input is numerator and denominator (32-bit integers, denominator not 0).',
    example: '1 2 → 0.5. 2 1 → 2. 4 333 → 0.(012). −50 8 → −6.25.',
    intuition: 'Do long division by hand. After the integer part, each step multiplies the remainder by 10 and writes one digit. A remainder you have already seen means the digits from that point repeat, so remember where each remainder first appeared and insert “(” there.',
    pattern: { name: 'Long division with a seen-remainder map', signals: ['Repeating decimals', 'Cycle detection on a state'] },
    dryRun: {
      input: '4 / 333',
      steps: [
        { note: '0. remainders 4 → 40 → 400 → 67 → 670 → 4 …', state: '' },
        { note: 'Digits 0 1 2, then remainder 4 again at position 0.', state: '0.(012)' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compute many digits and look for a period', idea: 'Generate 10⁴ digits and search for the shortest repeat.', code: java`
// guessing a period from a finite prefix`, tc: 'O(L²)', sc: 'O(L)', why: 'Can be wrong and is slow; the period can be as long as the denominator.' },
      { level: 'optimal', name: 'Remainder positions in a hash map', idea: 'Stop at remainder 0 or a repeat.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long num = ni(), den = ni();
        StringBuilder sb = new StringBuilder();
        if (num != 0 && (num < 0) != (den < 0)) sb.append('-');
        num = Math.abs(num); den = Math.abs(den);           // long avoids overflow for -2^31
        sb.append(num / den);
        long rem = num % den;
        if (rem != 0) {
            sb.append('.');
            HashMap<Long, Integer> seen = new HashMap<>();
            while (rem != 0 && !seen.containsKey(rem)) {
                seen.put(rem, sb.length());
                rem *= 10;
                sb.append(rem / den);
                rem %= den;
            }
            if (rem != 0) { sb.insert((int) seen.get(rem), "("); sb.append(')'); }
        }
        System.out.println(sb);
    }
}`), tc: 'O(den) in the worst case', sc: 'O(den)', why: 'At most den different remainders.', gain: 'Exact, never guesses.' },
    ],
    edgeCases: ['A zero numerator prints 0 with no sign.', '−2³¹ / −1 overflows int, so use long.', 'The sign is negative only when exactly one value is negative.'],
    related: ['lc-integer-to-roman', 'a2z-gcd', 'a2z-reverse-integer'],
  },
  {
    id: 'lc-shortest-word-distance-ii',
    gist: 'Preprocess a list of words, then answer many queries: for two different words that both appear in the list, print the smallest distance between their indices. Here the first line holds n (up to 3·10⁴) and the words, then q (up to 5000) and q lines “w1 w2”.',
    example: 'practice makes perfect coding makes; coding practice → 3; makes coding → 1.',
    intuition: 'Store, for each word, the sorted list of its indices. A query merges two sorted lists with two pointers, always moving the pointer at the smaller index, since that one can only get closer to the other.',
    pattern: { name: 'Index lists and a two-pointer merge', signals: ['Many queries on one list', 'Closest pair between two sorted lists'] },
    dryRun: {
      input: 'makes [1, 4], coding [3]',
      steps: [
        { note: '1 vs 3: distance 2, move 1 → 4.', state: '' },
        { note: '4 vs 3: distance 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan the list per query', idea: 'Track the last index of each word while walking.', code: java`
for (int i = 0; i < n; i++) { /* update last1, last2, best */ }`, tc: 'O(n) per query', sc: 'O(1)', why: '1.5·10⁸ steps for many queries; repeats the same walk.' },
      { level: 'optimal', name: 'Map word → sorted indices', idea: 'O(a + b) per query.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        HashMap<String, List<Integer>> pos = new HashMap<>();
        for (int i = 0; i < n; i++) pos.computeIfAbsent(st.nextToken(), k -> new ArrayList<>()).add(i);
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int k = 0; k < q; k++) {
            st = new StringTokenizer(br.readLine());
            List<Integer> a = pos.get(st.nextToken()), b = pos.get(st.nextToken());
            int i = 0, j = 0, best = Integer.MAX_VALUE;
            while (i < a.size() && j < b.size()) {
                int x = a.get(i), y = b.get(j);
                best = Math.min(best, Math.abs(x - y));
                if (x < y) i++; else j++;
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(n) build, O(a + b) per query', sc: 'O(n)', why: 'Only the two words’ positions are touched.', gain: 'Fast for rare words.' },
    ],
    edgeCases: ['A word that appears once.', 'Repeated queries benefit from caching the answer.', 'Adjacent words: distance 1.'],
    related: ['a2z-merge-sorted-arrays', 'a2z-union-sorted', 'lc-closest-equal-element-queries'],
  },
  {
    id: 'lc-count-the-hidden-sequences',
    gist: 'A hidden sequence has known differences: hidden[i + 1] − hidden[i] = d[i]. Every value must lie between lower and upper. Print how many hidden sequences are possible. Here the first line holds n, lower and upper (n up to 10⁵, bounds up to 10⁵ in size), then the differences (up to 10⁵ in size).',
    example: 'd 1 −3 4, lower 1, upper 6 → 2.',
    intuition: 'The differences fix the shape; only the starting value moves it up or down. Take prefix sums with the start at 0: the shape spans from its minimum to its maximum. It fits inside [lower, upper] in (upper − lower) − (max − min) + 1 positions, or 0 if that is negative.',
    pattern: { name: 'Prefix sums fix the shape; count the shifts', signals: ['Differences given', 'Values bounded in a range'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '1 −3 4, range [1, 6]',
      steps: [
        { note: 'Prefixes 0 1 −2 2: span from −2 to 2, width 4.', state: '' },
        { note: '(6 − 1) − 4 + 1 = 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every start value', idea: 'Start from lower to upper and simulate.', code: java`
for (long s = lower; s <= upper; s++) if (fits(s)) count++;`, tc: 'O((upper − lower) · n)', sc: 'O(1)', why: '2·10⁵ × 10⁵ steps.' },
      { level: 'optimal', name: 'Min and max prefix', idea: 'Count the shifts directly.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long lower = ni(), upper = ni(), cur = 0, lo = 0, hi = 0;
        for (int i = 0; i < n; i++) { cur += ni(); lo = Math.min(lo, cur); hi = Math.max(hi, cur); }
        System.out.println(Math.max(0, (upper - lower) - (hi - lo) + 1));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No start values tried.' },
    ],
    edgeCases: ['The span can exceed the range: 0.', 'Prefix sums reach 10¹⁰, so use long.', 'All differences zero: upper − lower + 1.'],
    related: ['lc-minimum-value-to-get-positive-step-by-step-sum', 'a2z-longest-subarray-sum-k', 'lc-count-the-number-of-fair-pairs'],
  },
  {
    id: 'lc-maximum-tastiness-of-candy-basket',
    gist: 'Pick k distinct candies from a price list. The tastiness of a basket is the smallest absolute price difference between any two candies in it. Print the largest tastiness possible. Here the first line holds n and k (2 ≤ k ≤ n ≤ 10⁵), then the prices (up to 10⁹).',
    example: '13 5 1 8 21 2, k 3 → 8.',
    intuition: 'If a gap of g is achievable, any smaller gap is too, so binary search on g. To test g, sort the prices and greedily take the cheapest, then each next price at least g above the last taken. Taking the earliest possible candy never hurts.',
    pattern: { name: 'Binary search on the answer with a greedy check', signals: ['Maximise the minimum gap', 'Monotone feasibility'] },
    viz: 'binary',
    dryRun: {
      input: 'sorted 1 2 5 8 13 21, k 3',
      steps: [
        { note: 'g = 8: take 1, 13, 21: three candies, feasible.', state: '' },
        { note: 'g = 9: take 1, 13, then nothing ≥ 22: infeasible.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every k-subset', idea: 'Compute each basket’s smallest gap.', code: java`
// C(n, k) baskets`, tc: 'Exponential', sc: 'O(k)', why: 'Far too many baskets.' },
      { level: 'optimal', name: 'Binary search on g', idea: 'Greedy count per guess.', code: prog(HEAD, READ, java`
    static int[] p;

    static boolean can(long g, int k) {
        int taken = 1;
        long last = p[0];
        for (int i = 1; i < p.length && taken < k; i++) if (p[i] - last >= g) { taken++; last = p[i]; }
        return taken >= k;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        p = new int[n];
        for (int i = 0; i < n; i++) p[i] = ni();
        Arrays.sort(p);
        long lo = 0, hi = (long) p[n - 1] - p[0];
        while (lo < hi) {
            long mid = (lo + hi + 1) / 2;
            if (can(mid, k)) lo = mid; else hi = mid - 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log n + n log V)', sc: 'O(1) extra', why: 'About 30 greedy passes.', gain: 'Polynomial instead of exponential.' },
    ],
    edgeCases: ['Duplicate prices: tastiness can be 0.', 'k = 2: the full spread.', 'k = n: the smallest adjacent gap.'],
    related: ['a2z-aggressive-cows', 'a2z-ship-capacity', 'lc-minimum-limit-of-balls-in-a-bag'],
  },
  {
    id: 'lc-number-of-ways-to-divide-a-long-corridor',
    gist: 'A corridor is a row of S (seat) and P (plant) cells. Place dividers between cells so that every section holds exactly two seats (plants anywhere). Print the number of ways modulo 10⁹ + 7, or 0 if impossible. Here the input is one line of S and P (up to 10⁵).',
    example: 'SSPPSPS → 3. PPSPSP → 1. S → 0.',
    intuition: 'The seats pair up in order: seats 1–2, 3–4, and so on. Between the 2nd seat of one pair and the 1st seat of the next, a divider can go in any of the gaps there, which is (plants between them + 1) choices. The choices are independent, so multiply them.',
    pattern: { name: 'Independent choices multiply', signals: ['Count ways to cut', 'Fixed grouping forced by counts'] },
    dryRun: {
      input: 'SSPPSPS',
      steps: [
        { note: 'Pairs: seats at 0,1 and 4,6.', state: '' },
        { note: 'Between seat 1 and seat 4: positions 2 and 3, so 3 places to cut.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every set of dividers', idea: '2^(n−1) choices.', code: java`
// check each subset of the n - 1 gaps`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Impossible for long corridors.' },
      { level: 'better', name: 'DP over position and seats in the current section', idea: 'dp[i][s] for s = 0, 1, 2.', code: java`
// cut allowed only when s == 2`, tc: 'O(n)', sc: 'O(1)', why: 'Works, but the product is simpler.' },
      { level: 'optimal', name: 'Product of gaps', idea: 'Multiply (gap length) between pairs.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        final long MOD = 1_000_000_007L;
        long ways = 1;
        int seats = 0, lastSeat = -1;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) != 'S') continue;
            seats++;
            if (seats > 2 && seats % 2 == 1) ways = ways * (i - lastSeat) % MOD;   // first seat of a new pair
            lastSeat = i;
        }
        System.out.println(seats == 0 || seats % 2 == 1 ? 0 : ways);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No table.' },
    ],
    edgeCases: ['No seats: 0.', 'An odd number of seats: 0.', 'Plants before the first or after the last seat change nothing.'],
    related: ['a2z-count-good-numbers', 'lc-count-the-number-of-arrays-with-k-matching-adjacent-elements', 'a2z-climbing-stairs'],
  },
  {
    id: 'lc-minimum-size-subarray-in-infinite-array',
    gist: 'An infinite array repeats nums forever. Print the length of the shortest contiguous subarray of it whose sum equals target, or −1 if none. Here the first line holds n and target (n up to 10⁵, target up to 10⁹), then nums (positive, up to 10⁵).',
    example: 'nums 1 2 3, target 5 → 2. nums 1 1 1 2 3, target 4 → 2. nums 2 4 6 8, target 3 → −1.',
    intuition: 'Any long answer contains whole copies of nums. If the total is T, take target / T full copies (n elements each); the rest, target mod T, must be a subarray that may wrap once. Search the remainder in nums doubled with a sliding window (all values are positive).',
    pattern: { name: 'Reduce by full cycles, then sliding window on a doubled array', signals: ['Infinite repetition', 'Positive numbers and an exact sum'] },
    viz: 'window',
    dryRun: {
      input: '1 1 1 2 3, target 4',
      steps: [
        { note: 'T = 8: zero full copies, remainder 4.', state: '' },
        { note: 'Window 3 + 1 wraps around: length 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Grow from every start', idea: 'Add until the sum reaches target.', code: java`
for (int i = 0; i < n; i++) { long s = 0; for (int len = 1; s < target; len++) { /* ... */ } }`, tc: 'O(n · target / min)', sc: 'O(1)', why: 'Can run 10¹⁴ steps.' },
      { level: 'optimal', name: 'Full cycles plus one window on 2n', idea: 'k·n + shortest window for the remainder.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long target = ni(), total = 0;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        long full = target / total, rem = target % total;
        if (rem == 0) { System.out.println(full * n); return; }
        int best = Integer.MAX_VALUE, left = 0;
        long sum = 0;
        for (int r = 0; r < 2 * n; r++) {
            sum += a[r % n];
            while (sum > rem) sum -= a[left++ % n];
            if (sum == rem) best = Math.min(best, r - left + 1);
        }
        System.out.println(best == Integer.MAX_VALUE ? -1 : full * n + best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One window over 2n.', gain: 'Independent of target.' },
    ],
    edgeCases: ['target a multiple of the total: exactly k·n.', 'The best piece may wrap around the end.', 'Use long for k·n.'],
    related: ['a2z-longest-subarray-sum-k', 'a2z-sliding-window-maximum', 'lc-count-the-number-of-fair-pairs'],
  },
  {
    id: 'lc-most-profitable-path-in-a-tree',
    gist: 'A tree has n nodes rooted at 0, and each node has a gate with an amount (negative is a cost, positive a reward). Alice starts at 0 and walks to some leaf; Bob starts at node bob and walks to 0. Both move one step per second. At each node, whoever arrives first alone pays or collects the full amount; if they arrive together they split it in half; a gate already opened gives nothing. Print Alice’s best net income. Here the first line holds n (up to 10⁵), then n − 1 lines “a b”, then bob, then the amounts (even numbers up to 10⁴ in size).',
    example: 'n 5, edges 0-1 1-2 1-3 3-4, bob 3, amounts −2 4 2 −4 6 → 6.',
    intuition: 'Bob’s path is fixed: the path from bob up to 0. Record the second at which Bob reaches each node on it. Then DFS from 0 for Alice, knowing her time is her depth: if she is earlier than Bob she takes the full amount, at the same time half, later nothing. Take the best root-to-leaf total.',
    pattern: { name: 'Fix one walker’s timeline, then DFS the other', signals: ['Two agents, one has a forced path', 'Time decides who gets the gate'] },
    viz: 'traversal',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Bob: node 3 at t=0, node 1 at t=1, node 0 at t=2.', state: '' },
        { note: 'Alice 0 (t=0, full −2), 1 (t=1, half 2), 3 (t=2, Bob opened it: 0), 4 (6).', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate each leaf separately', idea: 'Walk both people step by step for every leaf.', code: java`
for (int leaf : leaves) best = Math.max(best, simulate(leaf));`, tc: 'O(n · depth)', sc: 'O(n)', why: 'Quadratic on a long path.' },
      { level: 'optimal', name: 'Bob times, then one DFS', idea: 'Compare depth with Bob’s time per node.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        List<Integer>[] g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        for (int i = 0; i < n - 1; i++) { int a = ni(), b = ni(); g[a].add(b); g[b].add(a); }
        int bob = ni();
        int[] amt = new int[n];
        for (int i = 0; i < n; i++) amt[i] = ni();
        int[] par = new int[n], depth = new int[n], order = new int[n];
        int sz = 0;
        par[0] = -1; order[sz++] = 0;
        for (int i = 0; i < sz; i++) { int u = order[i]; for (int v : g[u]) if (v != par[u]) { par[v] = u; depth[v] = depth[u] + 1; order[sz++] = v; } }
        int[] bobTime = new int[n];
        Arrays.fill(bobTime, Integer.MAX_VALUE);
        for (int v = bob, t = 0; v != -1; v = par[v], t++) bobTime[v] = t;
        long[] income = new long[n];
        long best = Long.MIN_VALUE;
        for (int i = 0; i < n; i++) {                     // BFS order: parents first
            int u = order[i];
            long gain = depth[u] < bobTime[u] ? amt[u] : depth[u] == bobTime[u] ? amt[u] / 2 : 0;
            income[u] = (par[u] < 0 ? 0 : income[par[u]]) + gain;
            boolean leaf = u != 0 && g[u].size() == 1;
            if (leaf || n == 1) best = Math.max(best, income[u]);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two linear passes.', gain: 'No simulation per leaf.' },
    ],
    edgeCases: ['Bob starts on Alice’s path and meets her midway: split.', 'The root is never a leaf here (n ≥ 2).', 'The best answer can be negative.'],
    related: ['lc-difference-between-maximum-and-minimum-price-sum', 'a2z-root-to-node-path', 'a2z-lca-bt'],
  },
  {
    id: 'lc-minimum-number-of-coins-to-be-added',
    gist: 'Given coin values and a target, add as few new coins (any values) as possible so that every amount from 1 to target can be made as a sum of some of the coins. Print that number. Here the first line holds n and target (both up to 10⁵), then the coins (up to target).',
    example: 'coins 1 4 10, target 19 → 2. coins 1 1 1, target 20 → 3.',
    intuition: 'Sort the coins and keep reach = the largest amount such that 1..reach are all makeable. A coin c ≤ reach + 1 extends reach to reach + c. If the next coin is bigger than reach + 1, the amount reach + 1 is impossible, and the best coin to add is exactly reach + 1, which doubles reach.',
    pattern: { name: 'Greedy patching of reachable sums', signals: ['Every amount from 1 to target', 'Add as few values as possible'] },
    dryRun: {
      input: '1 4 10, target 19',
      steps: [
        { note: 'Take 1: reach 1. Next 4 > 2: add 2, reach 3. Take 4: reach 7.', state: '' },
        { note: 'Next 10 > 8: add 8, reach 15. Take 10: reach 25 ≥ 19.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Subset-sum check after each try', idea: 'Add the smallest missing amount and recompute all sums.', code: java`
// boolean[] can = subset sums; add the first false; repeat`, tc: 'O(target · (n + added))', sc: 'O(target)', why: 'Correct choice, slow check.' },
      { level: 'optimal', name: 'Reach and patch', idea: 'Linear after sorting.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long target = ni();
        int[] c = new int[n];
        for (int i = 0; i < n; i++) c[i] = ni();
        Arrays.sort(c);
        long reach = 0;
        int i = 0, added = 0;
        while (reach < target) {
            if (i < n && c[i] <= reach + 1) reach += c[i++];
            else { reach += reach + 1; added++; }           // add the coin reach + 1
        }
        System.out.println(added);
    }
}`), tc: 'O(n log n + log target)', sc: 'O(1) extra', why: 'Each coin once, each patch doubles reach.', gain: 'No subset sums.' },
    ],
    edgeCases: ['No 1 coin: you must add 1 first.', 'Duplicates help: 1 1 1 reaches 3.', 'Coins larger than target are never needed.'],
    related: ['a2z-assign-cookies', 'a2z-jump-game', 'a2z-min-coins-greedy'],
  },
];
