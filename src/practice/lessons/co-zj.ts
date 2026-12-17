import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZJ. */
export const CO_ZJ: Lesson[] = [
  {
    id: 'lc-determine-the-winner-of-a-bowling-game',
    gist: 'Two players knock down pins over n turns (0 to 10 each). A turn counts double if the player hit 10 in either of their two previous turns. Print 1 if player 1 scores more, 2 if player 2 does, or 0 for a draw. The first line holds n (1 to 1000), then each player’s turns on their own line.',
    example: 'p1 5 10 3 2, p2 6 5 7 3 → 1 (25 vs 21).',
    intuition: 'Score each player on their own. For turn i, look back at turns i − 1 and i − 2 for a 10. If either is a 10, add twice the pins, else add them once.',
    pattern: { name: 'Look back a fixed distance', signals: ['A bonus depends on the last few items', 'Plain simulation'] },
    dryRun: {
      input: 'p1 5 10 3 2',
      steps: [
        { note: '5, then 10: no strike before either.', state: '15' },
        { note: '3: turn before was 10, so 6.', state: '21' },
        { note: '2: two turns back was 10, so 4.', state: '25' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Score with a two-turn look-back', idea: 'One pass per player.', code: prog(HEAD, READ, java`
    static int score(int[] p) {
        int s = 0;
        for (int i = 0; i < p.length; i++) {
            boolean dbl = (i >= 1 && p[i - 1] == 10) || (i >= 2 && p[i - 2] == 10);
            s += dbl ? 2 * p[i] : p[i];
        }
        return s;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++) b[i] = ni();
        int x = score(a), y = score(b);
        System.out.println(x > y ? 1 : x < y ? 2 : 0);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each turn checks two earlier turns.', gain: 'Nothing simpler is needed.' },
    ],
    edgeCases: ['Two strikes in a row: the next two turns both double, once each, not four times.', 'n = 1: no bonus.', 'Equal scores: 0.'],
    related: ['a2z-count-frequencies', 'a2z-max-consecutive-ones', 'a2z-highest-lowest-frequency'],
  },
  {
    id: 'lc-find-the-n-th-value-after-k-seconds',
    gist: 'An array of n ones changes every second: each element becomes the sum of itself and everything before it. Print the last element after k seconds, mod 10⁹ + 7. The input holds n and k (1 to 1000).',
    example: 'n 4, k 5 → 56. n 5, k 3 → 35.',
    intuition: 'Each second is just a prefix sum, so k rounds of prefix sums on an n-array is cheap at these sizes. The pattern is Pascal’s triangle, and the last value is C(n + k − 1, k).',
    pattern: { name: 'Repeated prefix sums', signals: ['Each step is a running total', 'Small n and k'] },
    dryRun: {
      input: 'n 4, k 3',
      steps: [
        { note: 'Start: 1 1 1 1.', state: '' },
        { note: 'Second 1: 1 2 3 4.', state: '' },
        { note: 'Second 2: 1 3 6 10.', state: '' },
        { note: 'Second 3: 1 4 10 20.', state: '20 = C(6, 3)' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Simulate', idea: 'k rounds of an in-place prefix sum.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        final long MOD = 1_000_000_007L;
        long[] a = new long[n];
        Arrays.fill(a, 1);
        for (int t = 0; t < k; t++)
            for (int i = 1; i < n; i++) a[i] = (a[i] + a[i - 1]) % MOD;
        System.out.println(a[n - 1]);
    }
}`), tc: 'O(n · k)', sc: 'O(n)', why: 'A million steps at most.', gain: 'Simple and safe.' },
      { level: 'optimal', name: 'Binomial', idea: 'The answer is C(n + k − 1, k), with factorials and a modular inverse.', code: java`
// fact[], invFact[] up to n + k; answer = fact[n+k-1] * invFact[k] * invFact[n-1]`, tc: 'O(n + k)', sc: 'O(n + k)', why: 'Matches Pascal’s triangle row by row.' },
    ],
    edgeCases: ['n = 1: always 1.', 'Take the mod as you add.', 'k = 1: the answer is n.'],
    related: ['a2z-pascals-triangle', 'a2z-unique-paths', 'a2z-factorial'],
  },
  {
    id: 'lc-odd-string-difference',
    gist: 'All words have the same length. For each word, its difference array holds the gaps between neighbouring letters. All words share one difference array except one. Print that word. The first line holds the number of words (3 to 100), the second the words (lowercase, 2 to 20 letters).',
    example: 'adc wzy abc → abc. aaa bob ccc ddd → bob.',
    intuition: 'Compare the first three words. At least two of them agree, and that is the common pattern. Then find the word that doesn’t match it.',
    pattern: { name: 'Find the odd one out', signals: ['All but one share a property', 'Majority from three samples'] },
    dryRun: {
      input: 'adc wzy abc',
      steps: [
        { note: 'adc → 3 −1. wzy → 3 −1. abc → 1 1.', state: '' },
        { note: 'The first two agree, so abc is the odd one.', state: 'abc' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Count the patterns', idea: 'Put each difference array in a hash map with a count, then print the word whose count is 1.', code: java`
// map.merge(key(diff(w)), 1, Integer::sum); find the word with count 1`, tc: 'O(n · L)', sc: 'O(n · L)', why: 'Works, but stores every key.' },
      { level: 'optimal', name: 'Use the first three', idea: 'Pick the pattern shared by two of the first three words, then scan.', code: prog(HEAD, java`
    static String key(String w) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i < w.length(); i++) sb.append(w.charAt(i) - w.charAt(i - 1)).append(',');
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        br.readLine();
        String[] w = br.readLine().trim().split("\\s+");
        String a = key(w[0]), b = key(w[1]), c = key(w[2]);
        String common = a.equals(b) || a.equals(c) ? a : b;
        for (String x : w) if (!key(x).equals(common)) { System.out.println(x); return; }
    }
}`), tc: 'O(n · L)', sc: 'O(L)', why: 'One key per word, and no map.', gain: 'Less memory.' },
    ],
    edgeCases: ['The odd word may be among the first three.', 'Different words can share a pattern, like adc and wzy.', 'Gaps can be negative.'],
    related: ['a2z-isomorphic-strings', 'a2z-count-frequencies', 'a2z-rotate-string'],
  },
  {
    id: 'lc-find-the-maximum-divisibility-score',
    gist: 'The score of a divisor is how many numbers it divides. Print the divisor with the highest score, choosing the smallest on a tie. The first line holds the counts of numbers and divisors (1 to 1000 each), then the numbers and the divisors (1 to 10⁹) on their own lines.',
    example: 'nums 2 9 15 50, divisors 5 3 7 2 → 2 (5, 3 and 2 each divide two numbers).',
    intuition: 'With at most a thousand of each, simply test every divisor against every number. Keep the best score, and on a tie keep the smaller divisor.',
    pattern: { name: 'Direct count with a tie rule', signals: ['Small sizes', 'Pick the best with a tie-break'] },
    dryRun: {
      input: 'nums 4 7 9 3 9, divisors 5 2 3',
      steps: [
        { note: '5 divides none.', state: 'best 5 (0)' },
        { note: '2 divides 4.', state: 'best 2 (1)' },
        { note: '3 divides 9, 3, 9.', state: 'best 3 (3)' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Every pair', idea: 'For each divisor, count numbers with x % d == 0.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int best = -1, bestD = 0;
        for (int j = 0; j < m; j++) {
            int d = ni(), c = 0;
            for (int x : a) if (x % d == 0) c++;
            if (c > best || (c == best && d < bestD)) { best = c; bestD = d; }
        }
        System.out.println(bestD);
    }
}`), tc: 'O(n · m)', sc: 'O(n)', why: 'A million modulo checks is fast.', gain: 'Sorting divisors first would only make the tie rule simpler.' },
    ],
    edgeCases: ['All scores 0: the smallest divisor.', 'Repeated divisors.', 'A divisor bigger than every number scores 0.'],
    related: ['a2z-gcd', 'a2z-all-divisors', 'a2z-count-frequencies'],
  },
  {
    id: 'lc-get-the-maximum-score',
    gist: 'Two sorted arrays of distinct numbers. Walk from the start of either array to its end, and at any value the two arrays share you may switch to the other array. Your score is the sum of the distinct values you pass. Print the highest score mod 10⁹ + 7. The first line holds both lengths (up to 10⁵), then each array (1 to 10⁷).',
    example: '2 4 5 8 10 and 4 6 8 9 → 30 (2 4 6 8 10).',
    intuition: 'The shared values cut both arrays into matching pieces. Between two shared values, you pick whichever array’s piece has the bigger sum, then add the shared value. A merge-style walk with two running sums does exactly that.',
    pattern: { name: 'Two-pointer merge with checkpoints', signals: ['Two sorted arrays', 'Switch only at common values'] },
    dryRun: {
      input: '2 4 5 8 10 and 4 6 8 9',
      steps: [
        { note: 'Before 4: 2 vs nothing. Take 2, add 4.', state: '6' },
        { note: 'Before 8: 5 vs 6. Take 6, add 8.', state: '20' },
        { note: 'After 8: 10 vs 9. Take 10.', state: '30' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every switch pattern', idea: 'At each shared value, branch on staying or switching.', code: java`
// recursion over the shared values: 2^common paths`, tc: 'O(2^c)', sc: 'O(c)', why: 'Many shared values make this explode.' },
      { level: 'optimal', name: 'Merge with two sums', idea: 'Add to s1 or s2 as each pointer moves. At a shared value, both sums become max(s1, s2) + value.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long[] a = new long[n], b = new long[m];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < m; i++) b[i] = ni();
        long s1 = 0, s2 = 0;
        int i = 0, j = 0;
        while (i < n || j < m) {
            if (j == m || (i < n && a[i] < b[j])) s1 += a[i++];
            else if (i == n || b[j] < a[i]) s2 += b[j++];
            else {
                long best = Math.max(s1, s2) + a[i];
                s1 = s2 = best;
                i++; j++;
            }
        }
        System.out.println(Math.max(s1, s2) % 1_000_000_007L);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each value is added once.', gain: 'Compare the raw sums and only take the mod at the end; the total stays under 2·10¹².' },
    ],
    edgeCases: ['No shared values: the bigger total of the two arrays.', 'Taking the mod before comparing would give wrong choices.', 'Shared values at the very start or end.'],
    related: ['a2z-merge-sorted-arrays', 'a2z-union-sorted', 'a2z-median-two-sorted'],
  },
  {
    id: 'lc-count-ways-to-build-rooms-in-an-ant-colony',
    gist: 'Room 0 is built. Every other room i can only be built after its parent room. Print the number of orders in which all rooms can be built, mod 10⁹ + 7. The first line holds n (2 to 10⁵), the second the parents, with −1 for room 0.',
    example: '-1 0 1 → 1. -1 0 0 1 2 → 6.',
    intuition: 'This counts the orderings of a tree where every parent comes before its children. Among all n! orderings, the root of each subtree must come first within that subtree, which happens with chance 1 / size. Multiply those over all nodes: n! divided by the product of all subtree sizes.',
    pattern: { name: 'Tree orderings formula', signals: ['Count topological orders of a tree', 'Answer mod a prime'] },
    viz: 'traversal',
    dryRun: {
      input: '-1 0 0 1 2',
      steps: [
        { note: 'Sizes: 0 → 5, 1 → 2, 2 → 2, 3 → 1, 4 → 1.', state: '' },
        { note: '5! = 120. Product of sizes = 20.', state: '' },
        { note: '120 / 20.', state: '6' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Merge child orders', idea: 'At each node, interleave the children’s orders with multinomial coefficients.', code: java`
// ways(u) = prod ways(c) * (size(u) - 1)! / prod size(c)!`, tc: 'O(n)', sc: 'O(n)', why: 'Correct, but the closed form is shorter.' },
      { level: 'optimal', name: 'n! over the product of sizes', idea: 'Get subtree sizes without recursion, then divide with Fermat inverses.', code: prog(HEAD, READ, java`
    static final long MOD = 1_000_000_007L;

    static long pw(long b, long e) {
        long r = 1; b %= MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] par = new int[n];
        int[] head = new int[n], nxt = new int[n];
        Arrays.fill(head, -1);
        for (int i = 0; i < n; i++) {
            par[i] = ni();
            if (par[i] >= 0) { nxt[i] = head[par[i]]; head[par[i]] = i; }
        }
        int[] order = new int[n];
        int h = 0, t = 0;
        order[t++] = 0;
        while (h < t) for (int c = head[order[h++]]; c != -1; c = nxt[c]) order[t++] = c;
        long[] size = new long[n];
        long prod = 1, fact = 1;
        for (int k = n - 1; k >= 0; k--) {
            int u = order[k];
            size[u] += 1;
            prod = prod * size[u] % MOD;
            if (par[u] >= 0) size[par[u]] += size[u];
        }
        for (int k = 2; k <= n; k++) fact = fact * k % MOD;
        System.out.println(fact * pw(prod, MOD - 2) % MOD);
    }
}`), tc: 'O(n + log MOD)', sc: 'O(n)', why: 'Sizes in one pass, one modular inverse at the end.', gain: 'No recursion, so a chain of 10⁵ rooms is safe.' },
    ],
    edgeCases: ['A chain: exactly 1 order.', 'A star: (n − 1)! orders.', 'Divide with a modular inverse, never with plain division.'],
    related: ['a2z-topo-sort', 'a2z-pow-x-n', 'a2z-factorial'],
  },
  {
    id: 'lc-shortest-string-that-contains-three-strings',
    gist: 'Print the shortest string that contains three given strings as substrings. If there are several, print the smallest in dictionary order. The input holds the three strings on their own lines (lowercase, 1 to 100 letters).',
    example: 'abc bca aaa → aaabca. ab ba aba → aba.',
    intuition: 'Place the strings in some order and glue each one onto the result with the biggest overlap. If one string is already inside the result, it adds nothing. There are only 6 orders, so try them all and keep the shortest, then the smallest.',
    pattern: { name: 'Try all orders with greedy overlap', signals: ['Few strings', 'Shortest common superstring'] },
    dryRun: {
      input: 'abc bca aaa',
      steps: [
        { note: 'Order aaa, abc: overlap a, gives aaabc.', state: '' },
        { note: 'Then bca: overlap bc, gives aaabca.', state: 'length 6' },
        { note: 'No order gives anything shorter or smaller.', state: 'aaabca' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Six orders, max overlap', idea: 'merge(x, y): if y is inside x, keep x, else add y after the longest suffix of x that is a prefix of y.', code: prog(HEAD, java`
    static String merge(String x, String y) {
        if (x.contains(y)) return x;
        for (int k = Math.min(x.length(), y.length()); k >= 0; k--)
            if (x.endsWith(y.substring(0, k))) return x + y.substring(k);
        return x + y;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] s = {br.readLine().trim(), br.readLine().trim(), br.readLine().trim()};
        int[][] perms = {{0, 1, 2}, {0, 2, 1}, {1, 0, 2}, {1, 2, 0}, {2, 0, 1}, {2, 1, 0}};
        String best = null;
        for (int[] p : perms) {
            String r = merge(merge(s[p[0]], s[p[1]]), s[p[2]]);
            if (best == null || r.length() < best.length() || (r.length() == best.length() && r.compareTo(best) < 0)) best = r;
        }
        System.out.println(best);
    }
}`), tc: 'O(L²)', sc: 'O(L)', why: 'Six orders, each merge checks up to L overlaps of length L.', gain: 'Trying all orders covers every case where greedy overlap in one order fails.' },
    ],
    edgeCases: ['One string inside another.', 'Identical strings.', 'No overlaps: just concatenation in the best order.'],
    related: ['a2z-longest-happy-prefix', 'a2z-shortest-palindrome', 'a2z-rotate-string'],
  },
  {
    id: 'lc-preimage-size-of-factorial-zeroes-function',
    gist: 'Let f(x) be the number of zeros at the end of x!. Print how many non-negative x have f(x) = k. The input holds k (0 to 10⁹).',
    example: 'k 0 → 5 (0! to 4!). k 5 → 0. k 3 → 5.',
    intuition: 'f(x) counts factors of 5, so it only changes at multiples of 5, and it never goes down. Each value it takes is held by exactly 5 numbers in a row, and some values are skipped. So the answer is 5 or 0. Binary-search the first x with f(x) ≥ k and check whether f(x) equals k.',
    pattern: { name: 'Monotone function, binary search', signals: ['Count zeros of x!', 'Answer is all or nothing'] },
    viz: 'binary',
    dryRun: {
      input: 'k 5',
      steps: [
        { note: 'f(20) = 4, f(25) = 6 since 25 adds two 5s.', state: '' },
        { note: 'The smallest x with f(x) ≥ 5 is 25, and f(25) = 6.', state: '' },
        { note: 'Nothing has exactly 5.', state: '0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk x upward', idea: 'Compute f(x) for x = 0, 5, 10, … until it passes k.', code: java`
// for x = 0; zeros(x) <= k; x += 5: if zeros(x) == k return 5; return 0`, tc: 'O(k log k)', sc: 'O(1)', why: 'k is up to 10⁹.' },
      { level: 'optimal', name: 'Binary search on x', idea: 'f(x) = x/5 + x/25 + …. Find the first x with f(x) ≥ k in [0, 5k + 5].', code: prog(HEAD, java`
    static long zeros(long x) {
        long c = 0;
        while (x > 0) { x /= 5; c += x; }
        return c;
    }

    public static void main(String[] args) throws IOException {
        long k = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long lo = 0, hi = 5 * k + 5;
        while (lo < hi) {
            long mid = (lo + hi) / 2;
            if (zeros(mid) >= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(zeros(lo) == k ? 5 : 0);
    }
}`), tc: 'O(log² k)', sc: 'O(1)', why: 'About 35 search steps, each with a short loop.', gain: 'From linear to logarithmic.' },
    ],
    edgeCases: ['k = 0: x from 0 to 4.', 'f(x) ≥ x / 5, so 5k + 5 is a safe upper bound.', 'Use long for 5k.'],
    related: ['a2z-factorial', 'a2z-sqrt', 'a2z-nth-root'],
  },
];
