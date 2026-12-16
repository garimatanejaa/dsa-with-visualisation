import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 800, second batch. Statements read on Codeforces; all text here is our own. */
export const CP31_800_B: Lesson[] = [
  {
    id: 'cf-1853A',
    gist: 'One move adds 1 to every element up to some position and subtracts 1 from every element after it. What is the fewest moves that make the array no longer sorted in non-decreasing order?',
    example: '1 8 10 13 → 2 (the tightest neighbours are 8 and 10).',
    intuition:
      'If the array is already unsorted, the answer is 0. Otherwise, pick a neighbour pair aᵢ ≤ aᵢ₊₁ and split right between them: each move raises aᵢ by 1 and lowers aᵢ₊₁ by 1, closing their gap d by 2. The pair flips once the gap goes below 0, which takes ⌊d/2⌋ + 1 moves. Pick the pair with the smallest gap.',
    pattern: { name: 'Attack the weakest adjacent pair', signals: ['"Make it not sorted" (only one bad pair is needed)', 'An operation that changes two neighbours in opposite directions', 'Minimise the number of operations'] },
    dryRun: {
      input: '1 9 14',
      steps: [
        { note: 'Already unsorted? No.', state: 'gaps: 8, 5' },
        { note: 'Smallest gap is 5, between 9 and 14.', state: 'd = 5' },
        { note: 'Each move closes the gap by 2: 5 → 3 → 1 → −1.', state: '3 moves' },
        { note: 'Formula: ⌊5/2⌋ + 1.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate on every split point',
        idea: 'For each split, apply the move again and again until the array becomes unsorted, and keep the smallest count.',
        code: java`
long minOps(long[] a) {
    if (!sorted(a)) return 0;
    long best = Long.MAX_VALUE;
    for (int s = 0; s + 1 < a.length; s++) {
        long[] b = a.clone();
        long ops = 0;
        while (sorted(b)) {
            for (int i = 0; i <= s; i++) b[i]++;
            for (int i = s + 1; i < b.length; i++) b[i]--;
            ops++;
        }
        best = Math.min(best, ops);
    }
    return best;
}`,
        tc: 'O(n² · gap), and gaps go up to 10⁹',
        sc: 'O(n)',
        why: 'Far too slow once a gap is large.',
      },
      {
        level: 'optimal',
        name: 'Smallest gap, halved',
        idea: 'If some aᵢ > aᵢ₊₁, answer 0. Otherwise answer = ⌊min gap / 2⌋ + 1.',
        gain: 'Each move shrinks one gap by exactly 2, so a formula replaces the simulation.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long prev = -1, minGap = Long.MAX_VALUE;
            for (int i = 0; i < n; i++) {
                st.nextToken(); long x = (long) st.nval;
                if (i > 0) minGap = Math.min(minGap, x - prev);
                prev = x;
            }
            out.append(minGap < 0 ? 0 : minGap / 2 + 1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One pass over neighbours.',
      },
    ],
    edgeCases: ['Equal neighbours (gap 0): 1 move.', 'Already unsorted somewhere: 0, even if other gaps are 0.', 'Gap 1 still needs 1 move (1 → −1).'],
    related: ['cf-1903A', 'cf-1896A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1845A',
    gist: 'Write n as a sum of numbers from 1 to k, where the number x is not allowed. Repeats are fine. Say whether it is possible and, if so, give one way.',
    example: 'n = 5, k = 2, x = 1 → NO (only 2s are allowed, and 5 is odd).',
    intuition:
      'If 1 is allowed (x ≠ 1), use n ones. If 1 is banned, you need 2s and maybe one 3. k = 1 leaves nothing usable. k = 2 leaves only 2s, so n must be even. k ≥ 3 lets you use 2s for an even n, and one 3 plus 2s for an odd n.',
    pattern: { name: 'Case analysis on the smallest usable pieces', signals: ['Build a total from small parts', 'One value is forbidden', 'Any valid answer is accepted'] },
    dryRun: {
      input: 'n = 7, k = 7, x = 3',
      steps: [
        { note: 'Is 1 allowed? x = 3, so yes.', state: 'use ones' },
        { note: 'Seven ones add to 7.', state: '1 1 1 1 1 1 1' },
        { note: 'The judge accepts any valid list (the sample uses just 7).', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Coin-change DP',
        idea: 'reach[s] = can we make sum s; remember the last coin used to rebuild a list.',
        code: java`
int[] build(int n, int k, int x) {
    int[] last = new int[n + 1];
    java.util.Arrays.fill(last, -1);
    last[0] = 0;
    for (int s = 1; s <= n; s++)
        for (int c = 1; c <= k; c++)
            if (c != x && c <= s && last[s - c] != -1) { last[s] = c; break; }
    if (last[n] == -1) return null;
    java.util.List<Integer> parts = new java.util.ArrayList<>();
    for (int s = n; s > 0; s -= last[s]) parts.add(last[s]);
    return parts.stream().mapToInt(Integer::intValue).toArray();
}`,
        tc: 'O(n · k) per test',
        sc: 'O(n)',
        why: 'Correct and fast enough, but it hides the simple structure.',
      },
      {
        level: 'optimal',
        name: 'Ones, twos, or one three',
        idea: 'x ≠ 1: n ones. x = 1: k = 1 → NO; k = 2 → even n uses twos; k ≥ 3 → twos, plus one 3 if n is odd.',
        gain: 'No table: a few cases decide it and build the list directly.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int k = (int) st.nval;
            st.nextToken(); int x = (int) st.nval;
            StringBuilder parts = new StringBuilder();
            int count = 0;
            if (x != 1) {
                for (int i = 0; i < n; i++) { parts.append("1 "); count++; }
            } else if (k >= 2 && n % 2 == 0) {
                for (int i = 0; i < n / 2; i++) { parts.append("2 "); count++; }
            } else if (k >= 3) { // n is odd here
                parts.append("3 "); count++;
                for (int i = 0; i < (n - 3) / 2; i++) { parts.append("2 "); count++; }
            }
            if (count == 0) out.append("NO\n");
            else out.append("YES\n").append(count).append('\n').append(parts.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test (to print the list)',
        sc: 'O(n)',
        why: 'Printing the parts is the only real work.',
      },
    ],
    edgeCases: ['x = 1, k = 1: nothing is allowed, NO.', 'x = 1, k = 2, odd n: NO.', 'x = 1, k ≥ 3, n = 3: just "3".'],
    related: ['cf-1814A', 'cses-1634', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1837A',
    gist: 'A grasshopper starts at 0 and must reach x. Each jump is any non-zero whole distance, left or right, that is not a multiple of k. Use as few jumps as possible and print them.',
    example: 'x = 10, k = 3 → one jump of 10. x = 10, k = 2 → two jumps, 9 and 1.',
    intuition:
      'If x itself is not a multiple of k, one jump does it. If it is, one jump is impossible, but two always work: x − 1 and 1. Neither is a multiple of k, because x is and k ≥ 2.',
    pattern: { name: 'Answer is 1 or 2', signals: ['Minimum number of steps', 'A forbidden set of step sizes', 'Steps can be any size, so a tiny answer is likely'] },
    dryRun: {
      input: 'x = 10, k = 2',
      steps: [
        { note: '10 % 2 = 0, so one jump of 10 is not allowed.', state: 'need 2' },
        { note: 'Jump 9, then 1.', state: '9 % 2 = 1, 1 % 2 = 1' },
        { note: 'Sum is 10.', state: '2 jumps: 9 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every pair of jumps',
        idea: 'If x works alone use it; otherwise look for a + b = x with both allowed.',
        code: java`
int[] jumps(int x, int k) {
    if (x % k != 0) return new int[]{x};
    for (int a = 1; a < x; a++)
        if (a % k != 0 && (x - a) % k != 0) return new int[]{a, x - a};
    return null;
}`,
        tc: 'O(x) per test',
        sc: 'O(1)',
        why: 'Fine here, and it shows that a = x − 1 is always one of the answers.',
      },
      {
        level: 'optimal',
        name: 'Direct answer',
        idea: 'x % k ≠ 0: print x. Otherwise print x − 1 and 1.',
        gain: 'No search, because the pair (x − 1, 1) always works.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int x = (int) st.nval;
            st.nextToken(); int k = (int) st.nval;
            if (x % k != 0) out.append("1\n").append(x).append('\n');
            else out.append("2\n").append(x - 1).append(' ').append(1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'One modulo.',
      },
    ],
    edgeCases: ['x < k: x is not a multiple of k, one jump.', 'x = k: two jumps, k − 1 and 1.', 'Any valid pair is accepted, so your output may differ from the sample.'],
    related: ['cf-1814A', 'cf-1845A', '/t/greedy'],
  },
  {
    id: 'cf-1834A',
    gist: 'The array holds only −1 and 1. Flip signs so that the sum is at least 0 and the product is 1. What is the fewest flips?',
    example: '−1 −1 −1 → 3. 1 1 1 1 1 → 0.',
    intuition:
      'Only the number of −1s matters, call it m. The sum is n − 2m, so we need m ≤ n/2. The product is 1 when m is even. Flipping a −1 to 1 lowers m by 1 and helps both conditions, so only ever flip −1s: first until m ≤ n − m, then once more if m is odd.',
    pattern: { name: 'Reduce to a count, then fix conditions greedily', signals: ['Values are only ±1', 'Conditions on sum and product', 'Each flip moves the count by one'] },
    dryRun: {
      input: '−1 −1 −1 (n = 3)',
      steps: [
        { note: 'm = 3, ones = 0. Sum is negative.', state: 'flip → m = 2, ops 1' },
        { note: 'm = 2, ones = 1. Still negative.', state: 'flip → m = 1, ops 2' },
        { note: 'Sum fine now, but m is odd.', state: 'flip → m = 0, ops 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every number of flips',
        idea: 'For f = 0, 1, …, m, flip f of the −1s and test both conditions.',
        code: java`
int minFlips(int n, int m) { // m = number of -1s
    for (int f = 0; f <= m; f++) {
        int neg = m - f;
        if (n - 2 * neg >= 0 && neg % 2 == 0) return f;
    }
    return -1;
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'Fast already; the greedy just says the same thing step by step.',
      },
      {
        level: 'optimal',
        name: 'Greedy on the count',
        idea: 'While negatives outnumber positives, flip one. Then flip one more if the count is odd.',
        gain: 'Shows why flipping a 1 is never useful, which is the key idea.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int neg = 0;
            for (int i = 0; i < n; i++) { st.nextToken(); if ((int) st.nval == -1) neg++; }
            int ops = 0;
            while (neg > n - neg) { neg--; ops++; }
            if (neg % 2 == 1) ops++;
            out.append(ops).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'Counting is the only pass.',
      },
    ],
    edgeCases: ['n = 1 with −1: flip it, 1.', 'Already good: 0.', 'Two −1s: sum −2, flip both (the odd fix after the first flip).'],
    related: ['cf-1866A', 'cf-1890A', '/t/greedy'],
  },
  {
    id: 'cf-1831A',
    gist: 'Given a permutation a, output any permutation b such that the sums a₁ + b₁, a₂ + b₂, … never go down.',
    example: 'a = 3 2 1 → b = 1 2 3 (every sum is 4).',
    intuition:
      'Make every sum the same: bᵢ = n + 1 − aᵢ. Then aᵢ + bᵢ = n + 1 everywhere, which is non-decreasing. And b is a permutation, because a → n + 1 − a just mirrors 1..n.',
    pattern: { name: 'Constructive: make it constant', signals: ['"Output any" valid answer', 'A monotone condition is required', 'A mirror map keeps it a permutation'] },
    dryRun: {
      input: 'a = 1 2 4 5 3 (n = 5)',
      steps: [
        { note: 'bᵢ = 6 − aᵢ.', state: 'b = 5 4 2 1 3' },
        { note: 'Sums.', state: '6 6 6 6 6' },
        { note: 'Constant, so non-decreasing.', state: 'valid (the sample shows a different valid b)' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every permutation b',
        idea: 'Generate permutations of 1..n until one makes the sums non-decreasing.',
        code: java`
boolean search(int[] a, int[] b, boolean[] used, int i) {
    if (i == a.length) return true;
    for (int v = 1; v <= a.length; v++) {
        if (used[v]) continue;
        if (i > 0 && a[i] + v < a[i - 1] + b[i - 1]) continue;
        used[v] = true; b[i] = v;
        if (search(a, b, used, i + 1)) return true;
        used[v] = false;
    }
    return false;
}`,
        tc: 'Exponential in the worst case',
        sc: 'O(n)',
        why: 'Pruning helps, but there is no guarantee it is fast.',
      },
      {
        level: 'optimal',
        name: 'Mirror each value',
        idea: 'Print n + 1 − aᵢ for each i.',
        gain: 'A one-line construction instead of a search.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            for (int i = 0; i < n; i++) {
                st.nextToken();
                out.append(n + 1 - (int) st.nval).append(i + 1 < n ? " " : "\n");
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1) besides output',
        why: 'One subtraction per element.',
      },
    ],
    edgeCases: ['n = 1: b = 1.', 'Your b can differ from the sample and still be accepted.'],
    related: ['cf-1896A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1829B',
    gist: 'In an array of 0s and 1s, how long is the longest unbroken run of 0s?',
    example: '1 0 0 0 1 0 0 0 1 → 3.',
    intuition:
      'Walk once with a running count: a 0 extends the current run, a 1 resets it to 0. Keep the best count seen.',
    pattern: { name: 'Running streak', signals: ['Longest consecutive block with a property', 'Single left-to-right scan', 'Reset on a breaking element'] },
    dryRun: {
      input: '1 0 0 1 0',
      steps: [
        { note: '1: reset.', state: 'cur 0, best 0' },
        { note: '0, 0.', state: 'cur 2, best 2' },
        { note: '1: reset.', state: 'cur 0, best 2' },
        { note: '0.', state: 'cur 1, best 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every block',
        idea: 'For each start, extend while the elements are 0.',
        code: java`
int longest(int[] a) {
    int best = 0;
    for (int i = 0; i < a.length; i++) {
        int j = i;
        while (j < a.length && a[j] == 0) j++;
        best = Math.max(best, j - i);
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Rescans the same zeros from every start.',
      },
      {
        level: 'optimal',
        name: 'One pass with a counter',
        idea: 'cur = cur + 1 on 0, else 0; best = max(best, cur).',
        gain: 'Each element is looked at once.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int cur = 0, best = 0;
            for (int i = 0; i < n; i++) {
                st.nextToken();
                cur = (int) st.nval == 0 ? cur + 1 : 0;
                best = Math.max(best, cur);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'Single scan.',
      },
    ],
    edgeCases: ['No zeros: 0.', 'All zeros: n.', 'Run at the very end: update best inside the loop, not only on a 1.'],
    related: ['cses-1069', 'cf-1900A', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'cf-1814A',
    gist: 'Can you pay exactly n using any number of 2-coins and any number of k-coins (k ≠ 2)? Values go up to 10¹⁸.',
    example: 'n = 7, k = 4 → NO. n = 5, k = 3 → YES.',
    intuition:
      'Twos make any even amount. If n is even, done. If n is odd, the k-coins must add an odd amount, so k must be odd. One k-coin is enough: n − k is then even and non-negative (k ≤ n), and twos cover it.',
    pattern: { name: 'Parity argument', signals: ['Coins of size 2', 'Huge values that rule out DP', 'Yes/no on representability'] },
    dryRun: {
      input: 'n = 7, k = 4',
      steps: [
        { note: 'n is odd.', state: 'need an odd contribution from k-coins' },
        { note: 'k = 4 is even, so k-coins only add even amounts.', state: 'impossible' },
        { note: 'Answer.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every count of k-coins',
        idea: 'For c = 0, 1, … while c·k ≤ n, check whether n − c·k is even.',
        code: java`
boolean canPay(long n, long k) {
    for (long c = 0; c * k <= n; c++)
        if ((n - c * k) % 2 == 0) return true;
    return false;
}`,
        tc: 'O(n / k), up to 10¹⁸',
        sc: 'O(1)',
        why: 'Times out when k = 1 and n is huge.',
      },
      {
        level: 'optimal',
        name: 'Check parities',
        idea: 'YES if n is even or k is odd, else NO.',
        gain: 'Only c = 0 or c = 1 ever matters, so the loop collapses to two checks.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            long n = Long.parseLong(tk.nextToken());
            long k = Long.parseLong(tk.nextToken());
            out.append(n % 2 == 0 || k % 2 == 1 ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'Two modulo checks.',
      },
    ],
    edgeCases: ['n up to 10¹⁸: read with Long.parseLong. StreamTokenizer reads doubles and loses digits that large.', 'k = n: one k-coin, YES.', 'k = 1: always YES.'],
    related: ['cf-1845A', 'cf-1837A', '/t/greedy'],
  },
];
