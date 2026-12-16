import { java } from '../../content/util';
import type { Lesson } from './types';

const FMT = java`
    static String fmt(double x) {
        return new java.math.BigDecimal(x).setScale(6, java.math.RoundingMode.HALF_EVEN).toPlainString();
    }`;

export const MATH_D: Lesson[] = [
  {
    id: 'cses-1725',
    gist: 'Throw a fair die n times (n up to 100). Find the probability that the total lands between a and b inclusive, to six decimals.',
    example: 'n = 2, range 9 to 10 → 7 of 36 outcomes → 0.194444',
    intuition:
      'This is Dice Combinations with probabilities instead of counts. Let p[i][s] be the chance that the first i throws add up to s. Each new throw moves probability from s to s + 1 … s + 6, each with weight 1/6. After n throws, add up p[n][s] for s from a to b. Working with probabilities directly avoids 6^100, which no integer type can hold.',
    pattern: { name: 'Probability DP', signals: ['Repeated independent random steps', 'Ask for the chance of ending in some set', 'Counting would overflow, so carry probabilities'] },
    dryRun: {
      input: 'n = 2, a = 9, b = 10',
      steps: [
        { note: 'After one throw, sums 1 to 6 each have 1/6.', state: '' },
        { note: 'Sum 9 after two throws: (3,6) (4,5) (5,4) (6,3).', state: '4/36' },
        { note: 'Sum 10: (4,6) (5,5) (6,4).', state: '3/36' },
        { note: 'Total 7/36.', state: '0.194444' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate every outcome',
        idea: 'Try all 6^n sequences of throws and count the ones in range.',
        code: java`
long count(int i, int n, int sum, int a, int b) {
    if (i == n) return sum >= a && sum <= b ? 1 : 0;
    long c = 0;
    for (int f = 1; f <= 6; f++) c += count(i + 1, n, sum + f, a, b);
    return c;
}`,
        tc: 'O(6^n)',
        sc: 'O(n)',
        why: 'Fine for n = 8, impossible for n = 100.',
      },
      {
        level: 'optimal',
        name: 'DP over throws and sums',
        idea: 'Roll the distribution forward n times; read the range at the end.',
        code: java`
import java.util.*;

public class Main {
${FMT}

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt(), a = in.nextInt(), b = in.nextInt();
        double[] p = new double[6 * n + 1];
        p[0] = 1;
        for (int i = 0; i < n; i++) {
            double[] q = new double[6 * n + 1];
            for (int s = 0; s <= 6 * i; s++) {
                if (p[s] == 0) continue;
                for (int f = 1; f <= 6; f++) q[s + f] += p[s] / 6;
            }
            p = q;
        }
        double ans = 0;
        for (int s = a; s <= b; s++) ans += p[s];
        System.out.println(fmt(ans));
    }
}`,
        tc: 'O(36 · n²)',
        sc: 'O(n)',
        why: 'About 360 000 updates for n = 100.',
        gain: 'Sums repeat across sequences, so the DP merges them, as in counting problems.',
      },
    ],
    edgeCases: ['a = n and b = 6n covers every outcome: probability 1.', 'Print exactly six decimals, rounding half to even.', 'Doubles are accurate enough; the values never get extremely small in a way that matters at six decimals.'],
    related: ['cses-1633', 'cses-1726', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1726',
    gist: 'An 8 × 8 board starts with one robot per square. Each robot takes k random steps (up to 100) to a neighbouring square, chosen evenly among the moves that stay on the board. Find the expected number of empty squares.',
    example: 'k = 10 → 23.120740',
    intuition:
      'Robots move independently, and expectation adds up. So the expected number of empty squares is the sum over squares of P(that square is empty). A square is empty only if every robot misses it, and by independence that probability is the product over robots of (1 − chance this robot ends there). For each of the 64 robots, run a small probability DP for k steps to get where it ends up.',
    pattern: { name: 'Linearity of expectation plus independence', signals: ['Expected count of something', 'Write the count as a sum of yes/no indicators', 'Independent random agents'] },
    dryRun: {
      input: 'k = 1, square (0,0) in the corner',
      steps: [
        { note: 'Robots at (0,1) and (1,0) can step onto the corner.', state: '' },
        { note: '(0,1) has 3 legal moves, so it lands on the corner with 1/3; same for (1,0).', state: '' },
        { note: 'P(corner empty) = (1 − 1/3)(1 − 1/3).', state: '4/9' },
        { note: 'Do this for all 64 squares and add.', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate many times',
        idea: 'Run the random process thousands of times and average the empty count.',
        code: java`
double simulate(int k, int trials, java.util.Random rnd) {
    long total = 0;
    for (int t = 0; t < trials; t++) {
        boolean[] full = new boolean[64];
        for (int r = 0; r < 64; r++) {
            int x = r / 8, y = r % 8;
            for (int s = 0; s < k; s++) {
                int[][] mv = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };
                while (true) {
                    int[] d = mv[rnd.nextInt(4)];
                    if (x + d[0] >= 0 && x + d[0] < 8 && y + d[1] >= 0 && y + d[1] < 8) { x += d[0]; y += d[1]; break; }
                }
            }
            full[x * 8 + y] = true;
        }
        for (boolean f : full) if (!f) total++;
    }
    return (double) total / trials;
}`,
        tc: 'O(trials · 64 · k)',
        sc: 'O(64)',
        why: 'Only an estimate; six exact decimals need billions of trials.',
      },
      {
        level: 'optimal',
        name: 'Per-robot DP, then a product per square',
        idea: 'For each robot, spread its probability for k steps. Keep, for each square, the running product of (1 − p).',
        code: java`
import java.util.*;

public class Main {
${FMT}

    public static void main(String[] args) {
        int k = new Scanner(System.in).nextInt();
        int[] dx = { 1, -1, 0, 0 }, dy = { 0, 0, 1, -1 };
        double[] empty = new double[64];
        Arrays.fill(empty, 1);
        for (int start = 0; start < 64; start++) {
            double[] p = new double[64];
            p[start] = 1;
            for (int s = 0; s < k; s++) {
                double[] q = new double[64];
                for (int c = 0; c < 64; c++) {
                    if (p[c] == 0) continue;
                    int x = c / 8, y = c % 8, deg = 0;
                    for (int d = 0; d < 4; d++) {
                        int nx = x + dx[d], ny = y + dy[d];
                        if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) deg++;
                    }
                    for (int d = 0; d < 4; d++) {
                        int nx = x + dx[d], ny = y + dy[d];
                        if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) q[nx * 8 + ny] += p[c] / deg;
                    }
                }
                p = q;
            }
            for (int c = 0; c < 64; c++) empty[c] *= 1 - p[c];
        }
        double ans = 0;
        for (double e : empty) ans += e;
        System.out.println(fmt(ans));
    }
}`,
        tc: 'O(64 · k · 64 · 4)',
        sc: 'O(64)',
        why: 'About 1.6 million updates for k = 100.',
        gain: 'Linearity turns one hard joint question into 64 easy separate ones.',
      },
    ],
    edgeCases: ['Corner squares have 2 moves, edges 3, inside squares 4.', 'Expectation is linear even though the squares are not independent of each other.', 'Robots may share a square; that does not affect the formula.'],
    related: ['cses-1725', 'cses-1727', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1727',
    gist: 'Each of n children gets a random number of candies from 1 to k, evenly and independently. Find the expected largest amount, to six decimals.',
    example: 'n = 2, k = 3 → 22/9 = 2.444444',
    intuition:
      'The maximum is at most x exactly when every child got at most x, which has chance (x/k)^n. So the maximum equals x with chance (x/k)^n − ((x−1)/k)^n: "all ≤ x" minus "all ≤ x − 1". The expected value is Σ x times that chance, for x from 1 to k. Working with "at most x" is the standard trick for maxima, because "at most" splits into independent pieces.',
    pattern: { name: 'Distribution of a maximum via P(max ≤ x)', signals: ['Expected max or min of independent values', 'P(all ≤ x) is a simple product', 'Subtract neighbours to get P(max = x)'] },
    dryRun: {
      input: 'n = 2, k = 3',
      steps: [
        { note: 'P(max ≤ 1) = 1/9, P(max ≤ 2) = 4/9, P(max ≤ 3) = 1.', state: '' },
        { note: 'P(max = 1) = 1/9, P(= 2) = 3/9, P(= 3) = 5/9.', state: '' },
        { note: 'E = 1·1/9 + 2·3/9 + 3·5/9 = 22/9.', state: '2.444444' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate all assignments',
        idea: 'Try all k^n ways to hand out candies and average the max.',
        code: java`
double total(int i, int n, int k, int mx) {
    if (i == n) return mx;
    double s = 0;
    for (int c = 1; c <= k; c++) s += total(i + 1, n, k, Math.max(mx, c));
    return s;
}`,
        tc: 'O(k^n)',
        sc: 'O(n)',
        why: '100^100 assignments.',
      },
      {
        level: 'optimal',
        name: 'Sum over x of x · P(max = x)',
        idea: 'Use powers of x/k for each x.',
        code: java`
import java.util.*;

public class Main {
${FMT}

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt(), k = in.nextInt();
        double ans = 0;
        for (int x = 1; x <= k; x++)
            ans += x * (Math.pow((double) x / k, n) - Math.pow((double) (x - 1) / k, n));
        System.out.println(fmt(ans));
    }
}`,
        tc: 'O(k log n)',
        sc: 'O(1)',
        why: '100 terms.',
        gain: 'The "at most" event factorises, so no enumeration is needed.',
      },
    ],
    edgeCases: ['n = 1 gives the plain average (k + 1) / 2.', 'k = 1 always gives 1.', 'For the minimum, use P(min ≥ x) the same way.'],
    related: ['cses-1726', 'cses-1728', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1728',
    gist: 'Each position i of an array of length n (up to 100) gets a random value from 1 to r_i. Find the expected number of inversions (pairs i < j with value_i > value_j).',
    example: 'r = 5 2 7 → 1.057143',
    intuition:
      'The inversion count is a sum of one indicator per pair (i, j). By linearity, the expected count is the sum over pairs of P(value_i > value_j), and each pair only involves two independent values. For a pair, count the (v, w) combinations with v > w: for each v from 1 to r_i there are min(v − 1, r_j) choices of w. Divide by r_i · r_j.',
    pattern: { name: 'Linearity over pairs', signals: ['Expected number of pairs with some property', 'Each pair depends only on its two items', 'n small enough for all pairs'] },
    dryRun: {
      input: 'r = 5 2 7',
      steps: [
        { note: 'Pair (1,2): r = 5 vs 2. v = 2 → 1, v = 3,4,5 → 2 each. 7 of 10.', state: '0.7' },
        { note: 'Pair (1,3): 5 vs 7. Σ (v − 1) for v = 1..5 = 10 of 35.', state: '0.285714' },
        { note: 'Pair (2,3): 2 vs 7. v = 2 → 1. 1 of 14.', state: '0.071429' },
        { note: 'Sum.', state: '1.057143' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate every array',
        idea: 'Try every combination of values and count inversions.',
        code: java`
double total(int i, int[] r, int[] v) {
    if (i == r.length) {
        int inv = 0;
        for (int a = 0; a < v.length; a++) for (int b = a + 1; b < v.length; b++) if (v[a] > v[b]) inv++;
        return inv;
    }
    double s = 0;
    for (int x = 1; x <= r[i]; x++) { v[i] = x; s += total(i + 1, r, v); }
    return s;
}`,
        tc: 'O(Π r_i · n²)',
        sc: 'O(n)',
        why: 'Up to 100^100 arrays.',
      },
      {
        level: 'optimal',
        name: 'Probability per pair',
        idea: 'For every pair, count favourable (v, w) in O(r_i).',
        code: java`
import java.util.*;

public class Main {
${FMT}

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] r = new int[n];
        for (int i = 0; i < n; i++) r[i] = in.nextInt();
        double ans = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) {
                long good = 0;
                for (int v = 1; v <= r[i]; v++) good += Math.min(v - 1, r[j]);
                ans += (double) good / ((long) r[i] * r[j]);
            }
        System.out.println(fmt(ans));
    }
}`,
        tc: 'O(n² · max r)',
        sc: 'O(n)',
        why: 'About 500 000 steps.',
        gain: 'Linearity lets each pair be handled alone, ignoring the others.',
      },
    ],
    edgeCases: ['r_i = 1 means a fixed value of 1, which never beats anything.', 'Equal values are not inversions, hence v − 1 and not v.', 'The pair count can be done in O(1) with a sum formula, but O(r) is already enough.'],
    related: ['cses-1727', '/t/sorting', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1729',
    gist: 'Players alternately remove p sticks from a heap, where p must be one of k allowed amounts (1 is always allowed). Taking the last stick wins. For every heap size from 1 to n, print W if the player to move wins, else L.',
    example: 'moves {1, 3, 4}, n = 10 → WLWWWWLWLW',
    intuition:
      'A position is winning if some move leads to a losing position for the opponent, and losing if every move leads to a winning one. A heap of 0 is losing (no move; the opponent just took the last stick). Fill sizes 1, 2, 3, … in order, since every move goes to a smaller heap whose answer is already known.',
    pattern: { name: 'Win/lose DP on game positions', signals: ['Two players, perfect play, no luck', 'Moves always shrink the position', 'Ask who wins from each position'] },
    dryRun: {
      input: 'moves {1, 3, 4}',
      steps: [
        { note: '0 is L. 1: take 1 → 0 (L), so W.', state: 'W' },
        { note: '2: only take 1 → 1 (W). Every move leads to W.', state: 'L' },
        { note: '3: take 3 → 0 (L).', state: 'W' },
        { note: '7: 6 W, 4 W, 3 W.', state: 'L' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain recursion',
        idea: 'win(x) = some move m with !win(x − m), without remembering anything.',
        code: java`
boolean win(int x, int[] moves) {
    for (int m : moves) if (m <= x && !win(x - m, moves)) return true;
    return false;
}`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'The same heap sizes are solved again and again.',
      },
      {
        level: 'optimal',
        name: 'Bottom-up table',
        idea: 'win[x] = any move m ≤ x with win[x − m] false.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        int[] p = new int[k];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < k; i++) p[i] = Integer.parseInt(st.nextToken());
        boolean[] win = new boolean[n + 1];
        StringBuilder sb = new StringBuilder();
        for (int x = 1; x <= n; x++) {
            for (int m : p)
                if (m <= x && !win[x - m]) { win[x] = true; break; }
            sb.append(win[x] ? 'W' : 'L');
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(n · k)',
        sc: 'O(n)',
        why: 'Each heap size checks k moves once.',
        gain: 'Every position is solved once, smallest first.',
      },
    ],
    edgeCases: ['Heap 0 is the base case: losing for the player to move.', 'Stop scanning moves at the first winning one.', 'With only move 1, the pattern simply alternates W, L, W, L.'],
    related: ['cses-1730', 'cses-1098', 'cses-1097', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1730',
    gist: 'Classic Nim: several heaps, a move takes any positive number of sticks from one heap, and whoever takes the last stick wins. Decide who wins with perfect play, over many test cases.',
    example: 'heaps 5 7 2 5 → first; 3 5 6 → second',
    intuition:
      'The first player wins exactly when the XOR of all heap sizes is not zero. Why: from XOR 0, any move changes one heap, so the XOR becomes non-zero. From a non-zero XOR s, take the highest bit of s and pick a heap h that has that bit; shrink it to h XOR s, which is smaller, and the total XOR becomes 0. So the player facing non-zero can always hand the opponent a zero, and the final position (all empty) has XOR 0.',
    pattern: { name: 'Nim and XOR', signals: ['Independent heaps, take any amount from one', 'Last move wins', 'Huge heap sizes, so no DP over values'] },
    dryRun: {
      input: 'heaps 3 5 6',
      steps: [
        { note: '3 = 011, 5 = 101, 6 = 110.', state: '' },
        { note: '011 XOR 101 = 110; 110 XOR 110 = 000.', state: 'XOR = 0' },
        { note: 'The first player must break the balance, the second restores it.', state: 'second' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Game DP over all heap states',
        idea: 'Memoise win/lose for every tuple of heap sizes.',
        code: java`
java.util.Map<String, Boolean> memo = new java.util.HashMap<>();
boolean win(int[] h) {
    String key = java.util.Arrays.toString(h);
    if (memo.containsKey(key)) return memo.get(key);
    boolean res = false;
    for (int i = 0; i < h.length && !res; i++)
        for (int t = 0; t < h[i] && !res; t++) {
            int old = h[i]; h[i] = t;
            if (!win(h)) res = true;
            h[i] = old;
        }
    memo.put(key, res);
    return res;
}`,
        tc: 'O(Π (h_i + 1) · Σ h_i)',
        sc: 'O(Π (h_i + 1))',
        why: 'Heaps up to 10^9 make the state space astronomical.',
      },
      {
        level: 'optimal',
        name: 'XOR of heap sizes',
        idea: 'first if the XOR is non-zero, otherwise second.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval, x = 0;
            for (int i = 0; i < n; i++) { in.nextToken(); x ^= (int) in.nval; }
            sb.append(x != 0 ? "first" : "second").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(Σ n)',
        sc: 'O(1)',
        why: 'One XOR per heap.',
        gain: 'A short invariant replaces the whole game tree.',
      },
    ],
    edgeCases: ['A single heap is always a first-player win.', 'Two equal heaps are a second-player win: copy the opponent.', 'StreamTokenizer reads numbers as doubles, which is exact for values up to 10^9.'],
    related: ['cses-1729', 'cses-1098', 'cses-1099', '/t/greedy'],
  },
];
