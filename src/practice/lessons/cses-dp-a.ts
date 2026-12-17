import { java } from '../../content/util';
import type { Lesson } from './types';

export const DP_A: Lesson[] = [
  {
    id: 'cses-1633',
    gist: 'Count the ways to reach sum n by throwing a die one or more times, where order matters (1+2 and 2+1 are different). Answer modulo 10^9+7.',
    example: 'n = 3 → 4  (1+1+1, 1+2, 2+1, 3)',
    intuition:
      'Look at the last throw. If it was a k (1 to 6), everything before it summed to n − k. So ways(n) is the sum of ways(n − 1) … ways(n − 6). That is a recurrence you can fill bottom-up.',
    pattern: { name: 'Counting DP over the last step', signals: ['"Number of ways" to build a total', 'Order of steps matters', 'Each step has a small fixed set of choices'] },
    dryRun: {
      input: 'n = 4',
      steps: [
        { note: 'Base: one way to make 0 (throw nothing).', state: 'dp = [1]' },
        { note: 'dp[1] = dp[0].', state: 'dp = [1, 1]' },
        { note: 'dp[2] = dp[1] + dp[0].', state: 'dp = [1, 1, 2]' },
        { note: 'dp[3] = dp[2] + dp[1] + dp[0].', state: 'dp = [1, 1, 2, 4]' },
        { note: 'dp[4] = 4 + 2 + 1 + 1.', state: 'dp[4] = 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain recursion',
        idea: 'ways(n) = Σ ways(n − k) for k = 1..6, recomputed every time.',
        code: java`
long ways(int n) {
    if (n == 0) return 1;
    long s = 0;
    for (int k = 1; k <= 6 && k <= n; k++) s += ways(n - k);
    return s % 1_000_000_007;
}`,
        tc: 'O(6^n)',
        sc: 'O(n) stack',
        why: 'The same sub-sums are solved again and again.',
      },
      {
        level: 'better',
        name: 'Memoised recursion',
        idea: 'Same recurrence, but store each ways(i) once.',
        code: java`
long[] memo;
long ways(int n) {
    if (n == 0) return 1;
    if (memo[n] != 0) return memo[n];
    long s = 0;
    for (int k = 1; k <= 6 && k <= n; k++) s += ways(n - k);
    return memo[n] = s % 1_000_000_007;
}`,
        tc: 'O(6n)',
        sc: 'O(n)',
        why: 'Each value is computed once, but recursion depth n = 10^6 overflows the Java stack.',
        gain: 'Caching turns exponential work into linear work.',
      },
      {
        level: 'optimal',
        name: 'Bottom-up table',
        idea: 'Fill dp[0..n] left to right.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        final int MOD = 1_000_000_007;
        long[] dp = new long[n + 1];
        dp[0] = 1;
        for (int i = 1; i <= n; i++)
            for (int k = 1; k <= 6 && k <= i; k++)
                dp[i] = (dp[i] + dp[i - k]) % MOD;
        System.out.println(dp[n]);
    }
}`,
        tc: 'O(6n)',
        sc: 'O(n)',
        why: 'No recursion, so no stack limit.',
        gain: 'The loop order guarantees every smaller value is ready, so you need no recursion at all. You could even keep just the last 6 values for O(1) space.',
      },
    ],
    edgeCases: ['dp[0] = 1 is the empty sequence; without it nothing ever gets counted.', 'Take the modulus inside the loop, not only at the end.'],
    related: ['cses-1635', 'cses-1636', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1634',
    gist: 'Using coins of given values (unlimited of each), make sum x with as few coins as possible. Print −1 if you cannot.',
    example: 'coins [1, 5, 7], x = 11 → 3  (5 + 5 + 1)',
    intuition:
      'Greedy (always take the biggest coin) fails here: 7 + 1 + 1 + 1 + 1 uses 5 coins. Instead ask: what was the last coin? If it was c, the rest is the best way to make x − c. Take the minimum over all c.',
    pattern: { name: 'Unbounded knapsack, minimise count', signals: ['Fewest items to reach a total', 'Unlimited copies of each item', 'Greedy has a counterexample'] },
    viz: 'dp-table',
    dryRun: {
      input: 'coins [1, 5, 7], x = 11',
      steps: [
        { note: 'dp[0] = 0, others ∞.', state: 'dp[0..4] = 0, 1, 2, 3, 4' },
        { note: 'dp[5] = dp[0] + 1.', state: 'dp[5] = 1' },
        { note: 'dp[7] = dp[0] + 1.', state: 'dp[6] = 2, dp[7] = 1' },
        { note: 'dp[10] = dp[5] + 1.', state: 'dp[10] = 2' },
        { note: 'dp[11] = min(dp[10], dp[6], dp[4]) + 1.', state: 'dp[11] = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every last coin recursively',
        idea: 'best(s) = 1 + min best(s − c).',
        code: java`
int best(int[] c, int s) {
    if (s == 0) return 0;
    int b = Integer.MAX_VALUE;
    for (int v : c) if (v <= s) {
        int r = best(c, s - v);
        if (r != Integer.MAX_VALUE) b = Math.min(b, r + 1);
    }
    return b;
}`,
        tc: 'O(n^x)',
        sc: 'O(x) stack',
        why: 'Exponential without caching.',
      },
      {
        level: 'optimal',
        name: 'Bottom-up over sums',
        idea: 'dp[s] = min over coins of dp[s − c] + 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int x = (int) st.nval;
        int[] c = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); c[i] = (int) st.nval; }
        final int INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[x + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int s = 1; s <= x; s++)
            for (int v : c)
                if (v <= s && dp[s - v] + 1 < dp[s]) dp[s] = dp[s - v] + 1;
        System.out.println(dp[x] >= INF ? -1 : dp[x]);
    }
}`,
        tc: 'O(n · x)',
        sc: 'O(x)',
        why: '100 coins × 10^6 sums = 10^8 simple steps.',
        gain: 'Each sum is solved once and reused by every larger sum.',
      },
    ],
    edgeCases: ['Use a large but safe "infinity" so +1 does not overflow.', 'Unreachable sums stay infinite; print −1 for them.'],
    related: ['cses-1635', 'cses-1636', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1635',
    gist: 'Count the ordered ways to make sum x from coins of given values (unlimited of each). 2+3 and 3+2 count separately. Answer modulo 10^9+7.',
    example: 'coins [2, 3, 5], x = 9 → 8',
    intuition:
      'Same "last coin" idea as Dice Combinations: ways(s) = Σ ways(s − c). Because you sum over the last coin for every s, different orders are counted as different sequences.',
    pattern: { name: 'Counting DP, order matters (sum outer loop)', signals: ['Count sequences, not sets', 'Unlimited items', 'Outer loop over the total'] },
    dryRun: {
      input: 'coins [2, 3, 5], x = 9',
      steps: [
        { note: 'dp[0] = 1.', state: 'dp[0] = 1' },
        { note: 'dp[2] = dp[0], dp[3] = dp[0].', state: 'dp[2] = 1, dp[3] = 1' },
        { note: 'dp[4] = dp[2]; dp[5] = dp[3] + dp[2] + dp[0].', state: 'dp[4] = 1, dp[5] = 3' },
        { note: 'dp[6] = dp[4] + dp[3] + dp[1]; dp[7] = dp[5] + dp[4] + dp[2].', state: 'dp[6] = 2, dp[7] = 5' },
        { note: 'dp[8] = dp[6] + dp[5] + dp[3]; dp[9] = dp[7] + dp[6] + dp[4].', state: 'dp[8] = 6, dp[9] = 5 + 2 + 1 = 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursion over the last coin',
        idea: 'Return 1 at sum 0, otherwise add up the ways for each last coin.',
        code: java`
long ways(int[] c, int s) {
    if (s == 0) return 1;
    long w = 0;
    for (int v : c) if (v <= s) w += ways(c, s - v);
    return w % 1_000_000_007;
}`,
        tc: 'Exponential',
        sc: 'O(x) stack',
        why: 'Recomputes the same sums.',
      },
      {
        level: 'optimal',
        name: 'Bottom-up, sum in the outer loop',
        idea: 'for s in 1..x, for each coin: dp[s] += dp[s − c].',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int x = (int) st.nval;
        int[] c = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); c[i] = (int) st.nval; }
        final int MOD = 1_000_000_007;
        int[] dp = new int[x + 1];
        dp[0] = 1;
        for (int s = 1; s <= x; s++)
            for (int v : c)
                if (v <= s) { dp[s] += dp[s - v]; if (dp[s] >= MOD) dp[s] -= MOD; }
        System.out.println(dp[x]);
    }
}`,
        tc: 'O(n · x)',
        sc: 'O(x)',
        why: 'Each sum is filled once from up to n smaller sums.',
        gain: 'Every sub-sum is counted once and shared.',
      },
    ],
    edgeCases: ['Compare with Coin Combinations II: swapping the two loops changes "sequences" into "sets".', 'Use subtraction instead of % in the hot loop for speed.'],
    related: ['cses-1636', 'cses-1633', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1636',
    gist: 'Count the ways to make sum x from coins of given values (unlimited of each), where order does not matter: 2+3 and 3+2 are the same. Answer modulo 10^9+7.',
    example: 'coins [2, 3, 5], x = 9 → 3  (2+2+5, 3+3+3, 2+2+2+3)',
    intuition:
      'To stop counting reorderings, decide coin types one at a time. Process the first coin for every sum, then the second, and so on. A combination can then only be built in one order: all 2s, then all 3s, then all 5s.',
    pattern: { name: 'Counting DP, order does not matter (coin outer loop)', signals: ['Count sets / multisets', 'Unlimited items', 'Outer loop over the items'] },
    viz: 'dp-table',
    dryRun: {
      input: 'coins [2, 3, 5], x = 9',
      steps: [
        { note: 'Only coin 2.', state: 'dp[0,2,4,6,8] = 1' },
        { note: 'Add coin 3.', state: 'dp[3]=1, dp[5]=1, dp[6]=2, dp[7]=1, dp[8]=2, dp[9]=2' },
        { note: 'Add coin 5: dp[s] += dp[s − 5].', state: 'dp[9] = 2 + dp[4] = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursion with a coin index',
        idea: 'At coin i, either use it again or move to coin i + 1.',
        code: java`
long ways(int[] c, int i, int s) {
    if (s == 0) return 1;
    if (i == c.length || s < 0) return 0;
    return (ways(c, i, s - c[i]) + ways(c, i + 1, s)) % 1_000_000_007;
}`,
        tc: 'Exponential',
        sc: 'O(x) stack',
        why: 'States repeat with no caching.',
      },
      {
        level: 'better',
        name: '2D table dp[i][s]',
        idea: 'dp[i][s] = dp[i − 1][s] + dp[i][s − c_i].',
        code: java`
int ways(int[] c, int x) {
    int n = c.length, MOD = 1_000_000_007;
    int[][] dp = new int[n + 1][x + 1];
    for (int i = 0; i <= n; i++) dp[i][0] = 1;
    for (int i = 1; i <= n; i++)
        for (int s = 1; s <= x; s++) {
            dp[i][s] = dp[i - 1][s];
            if (s >= c[i - 1]) dp[i][s] = (dp[i][s] + dp[i][s - c[i - 1]]) % MOD;
        }
    return dp[n][x];
}`,
        tc: 'O(n · x)',
        sc: 'O(n · x)',
        why: '100 × 10^6 ints is 400 MB, too much.',
        gain: 'Caches every state once.',
      },
      {
        level: 'optimal',
        name: 'One row, coin in the outer loop',
        idea: 'Row i only needs row i − 1 and itself, so overwrite one array.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int x = (int) st.nval;
        final int MOD = 1_000_000_007;
        int[] dp = new int[x + 1];
        dp[0] = 1;
        for (int i = 0; i < n; i++) {
            st.nextToken(); int v = (int) st.nval;
            for (int s = v; s <= x; s++) { dp[s] += dp[s - v]; if (dp[s] >= MOD) dp[s] -= MOD; }
        }
        System.out.println(dp[x]);
    }
}`,
        tc: 'O(n · x)',
        sc: 'O(x)',
        why: 'Same time, a single array.',
        gain: 'Rolling the table into one row cuts memory from 400 MB to 4 MB.',
      },
    ],
    edgeCases: ['Going left to right inside a coin reuses that coin any number of times; right to left would make it a 0/1 knapsack.', 'Loop order is the whole difference from Coin Combinations I.'],
    related: ['cses-1635', 'cses-1158', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1637',
    gist: 'From n, you may subtract any digit that appears in the current number. Find the fewest steps to reach 0.',
    example: '27 → 20 → 18 → 10 → 9 → 0: 5 steps',
    intuition:
      'The DP view: steps(n) = 1 + min over digits d of n of steps(n − d). It also turns out that always subtracting the largest digit is optimal, but the DP is the version you can justify in an interview without a proof.',
    pattern: { name: 'Shortest path on numbers (DP over values)', signals: ['Fewest operations to reach a target value', 'Moves depend on the current state', 'States are numbers up to 10^6'] },
    dryRun: {
      input: 'n = 27',
      steps: [
        { note: '27: digits 2, 7. Take 7.', state: '20' },
        { note: '20: digit 2.', state: '18' },
        { note: '18: take 8.', state: '10' },
        { note: '10: digit 1.', state: '9' },
        { note: '9: take 9.', state: '0, 5 steps' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursion over every digit',
        idea: 'Try each non-zero digit and recurse.',
        code: java`
int steps(int n) {
    if (n == 0) return 0;
    int best = Integer.MAX_VALUE;
    for (int m = n; m > 0; m /= 10) {
        int d = m % 10;
        if (d > 0) best = Math.min(best, 1 + steps(n - d));
    }
    return best;
}`,
        tc: 'Exponential',
        sc: 'O(n) stack',
        why: 'Branches up to 9 ways at each step.',
      },
      {
        level: 'better',
        name: 'Bottom-up DP',
        idea: 'dp[i] = 1 + min dp[i − d] over digits d of i.',
        code: java`
int steps(int n) {
    int[] dp = new int[n + 1];
    for (int i = 1; i <= n; i++) {
        dp[i] = Integer.MAX_VALUE;
        for (int m = i; m > 0; m /= 10) {
            int d = m % 10;
            if (d > 0) dp[i] = Math.min(dp[i], dp[i - d] + 1);
        }
    }
    return dp[n];
}`,
        tc: 'O(n · digits)',
        sc: 'O(n)',
        why: 'About 7·10^6 steps for n = 10^6.',
        gain: 'Each value is solved once.',
      },
      {
        level: 'optimal',
        name: 'Greedy: subtract the largest digit',
        idea: 'Taking the biggest digit never hurts, because steps(n) never decreases as n grows.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int steps = 0;
        while (n > 0) {
            int big = 0;
            for (int m = n; m > 0; m /= 10) big = Math.max(big, m % 10);
            n -= big;
            steps++;
        }
        System.out.println(steps);
    }
}`,
        tc: 'O(steps · digits)',
        sc: 'O(1)',
        why: 'No table needed.',
        gain: 'Once you notice steps(n) is non-decreasing, the smallest reachable number is always best, so the DP collapses to a greedy walk.',
      },
    ],
    edgeCases: ['Skip digit 0, which would not change n.', 'n = 0 needs 0 steps.'],
    related: ['cses-1634', 'cses-1633', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1638',
    gist: 'Count the paths from the top-left to the bottom-right of an n×n grid moving only right or down, avoiding trap cells (*). Answer modulo 10^9+7.',
    example: '4×4 grid with three traps → 3',
    intuition:
      'You can only enter a cell from above or from the left. So the number of ways into a cell is the ways into the cell above plus the ways into the cell to its left, and zero if the cell is a trap.',
    pattern: { name: 'Grid DP (paths)', signals: ['Moves only right/down', 'Count paths', 'Blocked cells'] },
    dryRun: {
      input: '....\n.*..\n...*\n*...',
      steps: [
        { note: 'Row 0: one way into each cell.', state: '1 1 1 1' },
        { note: 'Row 1: trap at column 1.', state: '1 0 1 2' },
        { note: 'Row 2: trap at column 3.', state: '1 1 2 0' },
        { note: 'Row 3: trap at column 0.', state: '0 1 3 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk every path',
        idea: 'Recurse right and down from (0, 0).',
        code: java`
long paths(char[][] g, int r, int c) {
    int n = g.length;
    if (r >= n || c >= n || g[r][c] == '*') return 0;
    if (r == n - 1 && c == n - 1) return 1;
    return (paths(g, r + 1, c) + paths(g, r, c + 1)) % 1_000_000_007;
}`,
        tc: 'O(2^(2n))',
        sc: 'O(n) stack',
        why: 'The number of paths grows exponentially.',
      },
      {
        level: 'optimal',
        name: 'Row-by-row DP',
        idea: 'dp[c] += dp[c − 1] across each row; zero on traps.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        final int MOD = 1_000_000_007;
        int[] dp = new int[n];
        dp[0] = 1;
        for (int r = 0; r < n; r++) {
            String row = br.readLine();
            for (int c = 0; c < n; c++) {
                if (row.charAt(c) == '*') dp[c] = 0;
                else if (c > 0) dp[c] = (dp[c] + dp[c - 1]) % MOD;
            }
        }
        System.out.println(dp[n - 1]);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Each cell is visited once; one row of memory.',
        gain: 'Ways into a cell depend only on two neighbours, so each cell is computed once and a single row is enough.',
      },
    ],
    edgeCases: ['If the start cell is a trap, the answer is 0 (dp[0] gets zeroed).', 'In one row, dp[c] already holds "from above" before you add "from the left".'],
    related: ['/t/dynamic-programming', 'cses-1639', 'cses-1633'],
  },
  {
    id: 'cses-1158',
    gist: 'Each book has a price and a page count. With at most x money, buy each book at most once to maximise total pages.',
    example: 'x = 10, prices [4, 8, 5, 3], pages [5, 12, 8, 1] → 13',
    intuition:
      'Classic 0/1 knapsack: for each book you either skip it or buy it once. dp[b] = most pages for budget b. Going through budgets from high to low makes sure each book is used at most once.',
    pattern: { name: '0/1 knapsack', signals: ['Each item taken at most once', 'A capacity / budget', 'Maximise a value'] },
    viz: 'dp-table',
    dryRun: {
      input: 'x = 10; books (4,5), (8,12), (5,8), (3,1)',
      steps: [
        { note: 'Book (4,5).', state: 'dp[4..10] = 5' },
        { note: 'Book (8,12).', state: 'dp[8..10] = 12' },
        { note: 'Book (5,8): dp[9] = dp[4] + 8.', state: 'dp[5] = 8, dp[9] = 13, dp[10] = 13' },
        { note: 'Book (3,1): no budget improves.', state: 'dp[10] = 13' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subset',
        idea: 'Take or skip each book recursively.',
        code: java`
int best(int[] h, int[] s, int i, int x) {
    if (i == h.length) return 0;
    int skip = best(h, s, i + 1, x);
    if (h[i] > x) return skip;
    return Math.max(skip, s[i] + best(h, s, i + 1, x - h[i]));
}`,
        tc: 'O(2^n)',
        sc: 'O(n)',
        why: '1000 books means 2^1000 subsets.',
      },
      {
        level: 'better',
        name: '2D table dp[i][b]',
        idea: 'dp[i][b] = max(dp[i − 1][b], dp[i − 1][b − h] + s).',
        code: java`
int best(int[] h, int[] s, int x) {
    int n = h.length;
    int[][] dp = new int[n + 1][x + 1];
    for (int i = 1; i <= n; i++)
        for (int b = 0; b <= x; b++) {
            dp[i][b] = dp[i - 1][b];
            if (b >= h[i - 1]) dp[i][b] = Math.max(dp[i][b], dp[i - 1][b - h[i - 1]] + s[i - 1]);
        }
    return dp[n][x];
}`,
        tc: 'O(n · x)',
        sc: 'O(n · x)',
        why: '1000 × 10^5 ints = 400 MB.',
        gain: 'Polynomial instead of exponential.',
      },
      {
        level: 'optimal',
        name: 'One row, budgets descending',
        idea: 'Iterate b from x down to the price so each book is counted once.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int x = (int) st.nval;
        int[] h = new int[n], s = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); h[i] = (int) st.nval; }
        for (int i = 0; i < n; i++) { st.nextToken(); s[i] = (int) st.nval; }
        int[] dp = new int[x + 1];
        for (int i = 0; i < n; i++)
            for (int b = x; b >= h[i]; b--)
                dp[b] = Math.max(dp[b], dp[b - h[i]] + s[i]);
        System.out.println(dp[x]);
    }
}`,
        tc: 'O(n · x)',
        sc: 'O(x)',
        why: '10^8 simple steps, 400 KB of memory.',
        gain: 'Descending budgets read only values from before this book, so one row does the job of the full table.',
      },
    ],
    edgeCases: ['Ascending budgets would let a book be bought twice (that is the unbounded version).', 'dp[b] means "budget at most b", so the answer is simply dp[x].'],
    related: ['cses-1636', 'cses-1745', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1746',
    gist: 'An array of length n has values 1..m and neighbours differ by at most 1. Some entries are unknown (0). Count the ways to fill them. Answer modulo 10^9+7.',
    example: 'm = 5, [2, 0, 2] → 3  (middle can be 1, 2 or 3)',
    intuition:
      'Walk left to right keeping, for each possible value v, how many valid prefixes end in v. The next position can be v − 1, v or v + 1 of the previous, and if the entry is fixed, only that one value survives.',
    pattern: { name: 'DP over (position, last value)', signals: ['Constraint between neighbours', 'Small value range m', 'Count valid fillings'] },
    dryRun: {
      input: 'm = 5, a = [2, 0, 2]',
      steps: [
        { note: 'Position 0 fixed at 2.', state: 'ways: v=2 → 1' },
        { note: 'Position 1 is free: v ∈ {1, 2, 3}.', state: 'v=1 → 1, v=2 → 1, v=3 → 1' },
        { note: 'Position 2 fixed at 2: sum of v = 1, 2, 3.', state: 'v=2 → 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every filling',
        idea: 'Recurse over the unknown positions with all m values.',
        code: java`
long count(int[] a, int i, int m, int prev) {
    if (i == a.length) return 1;
    long w = 0;
    for (int v = 1; v <= m; v++) {
        if (a[i] != 0 && a[i] != v) continue;
        if (i > 0 && Math.abs(v - prev) > 1) continue;
        w += count(a, i + 1, m, v);
    }
    return w % 1_000_000_007;
}`,
        tc: 'O(m^zeros)',
        sc: 'O(n)',
        why: 'Exponential in the number of unknowns.',
      },
      {
        level: 'optimal',
        name: 'Rolling DP over values',
        idea: 'cur[v] = prev[v − 1] + prev[v] + prev[v + 1], restricted to a[i] when it is fixed.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        final int MOD = 1_000_000_007;
        long[] prev = new long[m + 2], cur = new long[m + 2];
        for (int i = 0; i < n; i++) {
            st.nextToken(); int a = (int) st.nval;
            for (int v = 1; v <= m; v++) {
                if (a != 0 && a != v) { cur[v] = 0; continue; }
                cur[v] = i == 0 ? 1 : (prev[v - 1] + prev[v] + prev[v + 1]) % MOD;
            }
            long[] t = prev; prev = cur; cur = t;
        }
        long ans = 0;
        for (int v = 1; v <= m; v++) ans += prev[v];
        System.out.println(ans % MOD);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(m)',
        why: '10^5 × 100 = 10^7 steps.',
        gain: 'Remembering only "how many ways end in v" merges all histories with the same last value.',
      },
    ],
    edgeCases: ['Pad the array with v = 0 and v = m + 1 kept at 0, so v ± 1 never goes out of range.', 'Two fixed neighbours that differ by more than 1 give 0 naturally.'],
    related: ['cses-1638', 'cses-1633', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1639',
    gist: 'Find the minimum number of single-character inserts, deletes or replacements that turn one string into another.',
    example: 'LOVE → MOVIE: 2 (replace L with M, insert I)',
    intuition:
      'Compare the strings from the front. If the current characters match, no cost. Otherwise the last operation was an insert, a delete or a replace, and each leaves a smaller pair of prefixes. dp[i][j] = cost to turn the first i characters into the first j.',
    pattern: { name: 'Two-string DP on prefixes', signals: ['Transform or compare two sequences', 'Edit operations on characters', 'Answer for full strings built from prefix answers'] },
    dryRun: {
      input: 'a = LOVE, b = MOVIE',
      steps: [
        { note: 'Row 0 / column 0: insert or delete everything.', state: 'dp[0][j] = j, dp[i][0] = i' },
        { note: 'L vs M: replace.', state: 'dp[1][1] = 1' },
        { note: 'O vs O: match, copy diagonal.', state: 'dp[2][2] = 1' },
        { note: 'V vs V: match.', state: 'dp[3][3] = 1' },
        { note: 'E vs I: insert I, then E matches E.', state: 'dp[4][5] = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursion on the last characters',
        idea: 'Try all three edits whenever characters differ.',
        code: java`
int ed(String a, String b, int i, int j) {
    if (i == 0) return j;
    if (j == 0) return i;
    if (a.charAt(i - 1) == b.charAt(j - 1)) return ed(a, b, i - 1, j - 1);
    return 1 + Math.min(ed(a, b, i - 1, j - 1), Math.min(ed(a, b, i - 1, j), ed(a, b, i, j - 1)));
}`,
        tc: 'O(3^(n+m))',
        sc: 'O(n + m)',
        why: 'Overlapping subproblems are recomputed.',
      },
      {
        level: 'better',
        name: 'Full table',
        idea: 'dp[i][j] from dp[i − 1][j − 1], dp[i − 1][j] and dp[i][j − 1].',
        code: java`
int ed(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] dp = new int[n + 1][m + 1];
    for (int i = 0; i <= n; i++) dp[i][0] = i;
    for (int j = 0; j <= m; j++) dp[0][j] = j;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1]
                : 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
    return dp[n][m];
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m)',
        why: '5000 × 5000 ints = 100 MB, borderline.',
        gain: 'Each prefix pair is solved once.',
      },
      {
        level: 'optimal',
        name: 'Two rows',
        idea: 'Row i only reads row i − 1, so keep two arrays.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String a = br.readLine().trim(), b = br.readLine().trim();
        int n = a.length(), m = b.length();
        int[] prev = new int[m + 1], cur = new int[m + 1];
        for (int j = 0; j <= m; j++) prev[j] = j;
        for (int i = 1; i <= n; i++) {
            cur[0] = i;
            for (int j = 1; j <= m; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) cur[j] = prev[j - 1];
                else cur[j] = 1 + Math.min(prev[j - 1], Math.min(prev[j], cur[j - 1]));
            }
            int[] t = prev; prev = cur; cur = t;
        }
        System.out.println(prev[m]);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(m)',
        why: 'Same time, about 40 KB of memory.',
        gain: 'Only the previous row is ever read, so the table shrinks to two rows.',
      },
    ],
    edgeCases: ['An empty string needs as many edits as the other string has characters.', 'Read the strings with readLine, not a number tokenizer.'],
    related: ['/t/dynamic-programming', 'cses-1638', 'cses-1145'],
    viz: 'lcs',
  },
  {
    id: 'cses-1744',
    gist: 'Cut an a×b rectangle into squares. Each cut goes straight across one piece and splits it into two rectangles. Find the fewest cuts.',
    example: '3×5 → 3',
    intuition:
      'Greedily cutting off the biggest square fails on some sizes. Instead, the first cut splits a×b into two smaller rectangles, and each of those is the same problem again. Try every first cut and keep the cheapest.',
    pattern: { name: 'DP over shapes (split into two subproblems)', signals: ['Split an object into two independent parts', 'Minimise number of splits', 'Small dimensions (≤ 500)'] },
    dryRun: {
      input: 'a = 3, b = 5',
      steps: [
        { note: 'Squares need 0 cuts.', state: 'dp[1][1] = dp[2][2] = dp[3][3] = 0' },
        { note: 'Cut 3×5 vertically at 3: 3×3 + 3×2.', state: '1 + 0 + dp[3][2]' },
        { note: 'dp[3][2]: cut at 2 → 2×2 + 1×2 → 1 + 0 + 1.', state: 'dp[3][2] = 2' },
        { note: 'Total.', state: 'dp[3][5] = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursion over first cut',
        idea: 'Try every horizontal and vertical cut, recurse on both pieces.',
        code: java`
int cuts(int a, int b) {
    if (a == b) return 0;
    int best = Integer.MAX_VALUE;
    for (int i = 1; i < a; i++) best = Math.min(best, 1 + cuts(i, b) + cuts(a - i, b));
    for (int j = 1; j < b; j++) best = Math.min(best, 1 + cuts(a, j) + cuts(a, b - j));
    return best;
}`,
        tc: 'Exponential',
        sc: 'O(a + b)',
        why: 'The same shapes are solved many times.',
      },
      {
        level: 'optimal',
        name: 'Table over all shapes',
        idea: 'dp[i][j] = min over cuts of 1 + both pieces; fill small shapes first.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StringTokenizer t = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        int a = Integer.parseInt(t.nextToken()), b = Integer.parseInt(t.nextToken());
        int[][] dp = new int[a + 1][b + 1];
        for (int i = 1; i <= a; i++)
            for (int j = 1; j <= b; j++) {
                if (i == j) continue;
                int best = Integer.MAX_VALUE;
                for (int k = 1; k < i; k++) best = Math.min(best, 1 + dp[k][j] + dp[i - k][j]);
                for (int k = 1; k < j; k++) best = Math.min(best, 1 + dp[i][k] + dp[i][j - k]);
                dp[i][j] = best;
            }
        System.out.println(dp[a][b]);
    }
}`,
        tc: 'O(a · b · (a + b))',
        sc: 'O(a · b)',
        why: 'About 2.5·10^8 light steps at the limit.',
        gain: 'Each shape is solved once, then reused by every larger shape.',
      },
    ],
    edgeCases: ['By symmetry you only need cuts up to half of each side, which halves the work.', 'Greedy "cut the largest square" is wrong, for example on 5×6.'],
    related: ['/t/dynamic-programming', 'cses-1639', 'cses-1158'],
  },
  {
    id: 'cses-1745',
    gist: 'You have coins with given values. List every sum you can make using some (at least one) of them.',
    example: '[4, 2, 5, 2] → 9 sums: 2 4 5 6 7 8 9 11 13',
    intuition:
      'Keep a set of reachable sums, starting with {0}. Each coin either joins a subset or does not, so after a coin the reachable set is the old set plus the old set shifted by the coin value.',
    pattern: { name: 'Subset-sum reachability', signals: ['Which totals are possible', 'Each item at most once', 'Total sum small (≤ 10^5)'] },
    dryRun: {
      input: 'coins [4, 2, 5, 2]',
      steps: [
        { note: 'Start.', state: '{0}' },
        { note: 'Coin 4.', state: '{0, 4}' },
        { note: 'Coin 2.', state: '{0, 2, 4, 6}' },
        { note: 'Coin 5.', state: '{0, 2, 4, 5, 6, 7, 9, 11}' },
        { note: 'Coin 2.', state: '{0, 2, 4, 5, 6, 7, 8, 9, 11, 13}' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subset',
        idea: 'Enumerate 2^n subsets and collect sums in a set.',
        code: java`
TreeSet<Integer> sums(int[] c) {
    TreeSet<Integer> out = new TreeSet<>();
    for (int mask = 1; mask < (1 << c.length); mask++) {
        int s = 0;
        for (int i = 0; i < c.length; i++) if ((mask >> i & 1) == 1) s += c[i];
        out.add(s);
    }
    return out;
}`,
        tc: 'O(2^n · n)',
        sc: 'O(sum)',
        why: 'n = 100 makes this impossible.',
      },
      {
        level: 'optimal',
        name: 'Boolean knapsack',
        idea: 'For each coin, sweep sums downward: can[s] |= can[s − c].',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] c = new int[n];
        int total = 0;
        for (int i = 0; i < n; i++) { st.nextToken(); c[i] = (int) st.nval; total += c[i]; }
        boolean[] can = new boolean[total + 1];
        can[0] = true;
        for (int v : c)
            for (int s = total; s >= v; s--)
                if (can[s - v]) can[s] = true;
        StringBuilder sb = new StringBuilder();
        int count = 0;
        for (int s = 1; s <= total; s++) if (can[s]) { count++; sb.append(s).append(' '); }
        System.out.println(count);
        System.out.println(sb.toString().trim());
    }
}`,
        tc: 'O(n · sum)',
        sc: 'O(sum)',
        why: '100 × 10^5 = 10^7 steps.',
        gain: 'Only "is it reachable" matters, so a boolean per sum replaces enumerating subsets. A BitSet shift would make it 64× faster still.',
      },
    ],
    edgeCases: ['Sweep downward so a coin is used at most once.', 'Do not print 0: the subset must be non-empty.'],
    related: ['cses-1158', 'cses-2183', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1097',
    gist: 'Numbers lie in a row. Two players alternately take a number from either end; both play optimally. Find the first player\'s maximum total.',
    example: '[4, 5, 1, 3] → 8',
    intuition:
      'Think about the difference (my score − opponent\'s score) on any remaining segment. When I take an end, the opponent then faces the smaller segment and gets their best difference there, which subtracts from mine. The first player\'s score is (total + difference) / 2.',
    pattern: { name: 'Interval DP for two-player games (score difference)', signals: ['Two players, optimal play', 'Take from either end', 'Zero-sum: one player\'s gain is the other\'s loss'] },
    dryRun: {
      input: 'a = [4, 5, 1, 3]',
      steps: [
        { note: 'Single numbers: diff = the number.', state: 'd[0,0]=4, d[1,1]=5, d[2,2]=1, d[3,3]=3' },
        { note: 'Pairs: take the bigger.', state: 'd[0,1]=1, d[1,2]=4, d[2,3]=2' },
        { note: 'Triples.', state: 'd[0,2]=max(4−4, 1−1)=0, d[1,3]=max(5−2, 3−4)=3' },
        { note: 'Whole row: max(4 − 3, 3 − 0) = 3.', state: 'score = (13 + 3) / 2 = 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Game-tree recursion',
        idea: 'diff(l, r) = max(a[l] − diff(l+1, r), a[r] − diff(l, r−1)).',
        code: java`
long diff(int[] a, int l, int r) {
    if (l > r) return 0;
    return Math.max(a[l] - diff(a, l + 1, r), a[r] - diff(a, l, r - 1));
}`,
        tc: 'O(2^n)',
        sc: 'O(n)',
        why: 'The same segments appear through many move orders.',
      },
      {
        level: 'optimal',
        name: 'Interval DP by length',
        idea: 'Fill d[l][r] for longer and longer segments; keep only one array indexed by l.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long[] a = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; total += a[i]; }
        long[] d = new long[n];
        for (int l = n - 1; l >= 0; l--) {
            d[l] = a[l];
            for (int r = l + 1; r < n; r++)
                d[r] = Math.max(a[l] - d[r], a[r] - d[r - 1]);
        }
        System.out.println((total + d[n - 1]) / 2);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '5000² / 2 ≈ 1.25·10^7 states.',
        gain: 'Each segment is solved once. Storing a difference instead of two scores keeps one number per state.',
      },
    ],
    edgeCases: ['Greedy "take the bigger end" is wrong: on [2, 100, 1, 1] it takes 2 and hands over 100, while taking a 1 first wins 101.', 'Values up to 10^9 times 5000: use long.'],
    related: ['/t/dynamic-programming', 'cses-1639', 'cses-1744'],
  },
  {
    id: 'cses-1093',
    gist: 'Count the ways to split the numbers 1..n into two sets with equal sums. Answer modulo 10^9+7.',
    example: 'n = 7 → 4',
    intuition:
      'The total n(n+1)/2 must be even, and then you need subsets summing to half of it. Each split is counted twice (a set and its complement), so put n in the second set by force: count subsets of 1..n−1 that reach half the total.',
    pattern: { name: 'Subset-sum counting, avoid double counting', signals: ['Partition into two equal halves', 'Count the partitions', 'Swapping the two sides gives the same split'] },
    dryRun: {
      input: 'n = 7',
      steps: [
        { note: 'Total 28, half 14.', state: 'target 14' },
        { note: 'Put 7 on the right. Count subsets of {1..6} with sum 14 for the left.', state: 'knapsack over 1..6' },
        { note: 'They are {3,5,6}, {1,2,5,6}, {1,3,4,6}, {2,3,4,5}.', state: '4 subsets' },
        { note: 'Each pairs with a set containing 7.', state: 'answer 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subset',
        idea: 'Enumerate subsets of 1..n and count those with half the sum, then halve.',
        code: java`
long count(int n) {
    long total = (long) n * (n + 1) / 2, c = 0;
    if (total % 2 != 0) return 0;
    for (long mask = 0; mask < (1L << n); mask++) {
        long s = 0;
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) s += i + 1;
        if (s * 2 == total) c++;
    }
    return c / 2;
}`,
        tc: 'O(2^n · n)',
        sc: 'O(1)',
        why: 'n = 500 is impossible.',
      },
      {
        level: 'optimal',
        name: 'Counting knapsack on 1..n−1',
        idea: 'dp[s] = ways to reach s using numbers so far; fix n on the other side.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        final int MOD = 1_000_000_007;
        int total = n * (n + 1) / 2;
        if (total % 2 != 0) { System.out.println(0); return; }
        int half = total / 2;
        int[] dp = new int[half + 1];
        dp[0] = 1;
        for (int v = 1; v < n; v++)
            for (int s = half; s >= v; s--) {
                dp[s] += dp[s - v];
                if (dp[s] >= MOD) dp[s] -= MOD;
            }
        System.out.println(dp[half]);
    }
}`,
        tc: 'O(n · n²/4)',
        sc: 'O(n²)',
        why: 'About 500 × 31,000 = 1.6·10^7 steps.',
        gain: 'Leaving n out removes the double count without a modular division by 2.',
      },
    ],
    edgeCases: ['If n(n+1)/2 is odd, the answer is 0.', 'Dividing a modular count by 2 needs the inverse of 2; fixing n avoids it.'],
    related: ['cses-1092', 'cses-1745', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1145',
    gist: 'Find the length of the longest strictly increasing subsequence (not necessarily contiguous).',
    example: '[7, 3, 5, 3, 6, 2, 9, 8] → 4  (3, 5, 6, 9)',
    intuition:
      'For every length L, keep the smallest possible last value of an increasing subsequence of that length. Those smallest tails are themselves sorted, so each new number either extends the longest one or replaces the first tail that is ≥ it, found with binary search.',
    pattern: { name: 'LIS with patience sorting', signals: ['Longest increasing subsequence', 'n up to 2·10^5 (O(n²) too slow)', 'Order kept, elements skipped'] },
    dryRun: {
      input: 'a = [7, 3, 5, 3, 6, 2, 9, 8]',
      steps: [
        { note: '7.', state: 'tails [7]' },
        { note: '3 replaces 7.', state: 'tails [3]' },
        { note: '5 extends.', state: 'tails [3, 5]' },
        { note: '3 replaces 3 (strict, so ≥).', state: 'tails [3, 5]' },
        { note: '6 extends; 2 replaces 3.', state: 'tails [2, 5, 6]' },
        { note: '9 extends; 8 replaces 9.', state: 'tails [2, 5, 6, 8], length 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Quadratic DP',
        idea: 'lis[i] = 1 + max lis[j] over j < i with a[j] < a[i].',
        code: java`
int lis(int[] a) {
    int n = a.length, best = 0;
    int[] d = new int[n];
    for (int i = 0; i < n; i++) {
        d[i] = 1;
        for (int j = 0; j < i; j++) if (a[j] < a[i]) d[i] = Math.max(d[i], d[j] + 1);
        best = Math.max(best, d[i]);
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '4·10^10 steps for n = 2·10^5.',
      },
      {
        level: 'optimal',
        name: 'Tails array + binary search',
        idea: 'Find the first tail ≥ x; replace it, or append if none.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] tails = new int[n];
        int len = 0;
        for (int i = 0; i < n; i++) {
            st.nextToken(); int x = (int) st.nval;
            int lo = 0, hi = len;
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (tails[mid] >= x) hi = mid; else lo = mid + 1;
            }
            tails[lo] = x;
            if (lo == len) len++;
        }
        System.out.println(len);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One binary search per element.',
        gain: 'You stop comparing with every earlier element and keep only one best tail per length.',
      },
    ],
    edgeCases: ['Strictly increasing: search for the first tail ≥ x. For non-decreasing, search for > x.', 'The tails array is not the subsequence itself, only its length is right.'],
    related: ['cses-1073', '/t/binary-search', '/t/dynamic-programming'],
  },
];
