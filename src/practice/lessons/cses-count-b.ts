import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0' && b <= '9') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }`;

export const COUNT_B: Lesson[] = [
  {
    id: 'cses-3400',
    gist: 'Two players each hold cards 1..n and play one card per turn; the higher card scores. Count the games (both play orders) that end a to b, modulo 10^9 + 7. Up to 1000 queries with n ≤ 5000.',
    example: 'n = 3, a = 1, b = 2 → 6: once player 1’s order is fixed there is exactly one matching order for player 2, and player 1 has 3! orders.',
    intuition:
      'Player 1’s order does not matter: rename turns so player 1 plays 1, 2, …, n. Then a game is one permutation σ, where turn i is a tie if σ(i) = i, a point for player 2 if σ(i) > i, and a point for player 1 if σ(i) < i. Every one of player 1’s n! orders gives the same count, so multiply by n!. Choose which n − a − b turns are ties (a binomial), and the rest must form a derangement with exactly b “upward” moves. Those derangement counts D(m, b) follow a three-term recurrence that you fill once for all m ≤ 5000.',
    pattern: { name: 'Fix one side by symmetry, then a 2D counting table', signals: ['Pairs of permutations: fix one as the identity', 'Fixed points chosen with a binomial', 'Many queries on the same n range: precompute a table'] },
    dryRun: {
      input: 'n = 3, a = 1, b = 2',
      steps: [
        { note: 'Ties c = 3 − 1 − 2 = 0, so all 3 turns form a derangement.', state: 'C(3, 0) = 1' },
        { note: 'Derangements of 3: 231 has 2 upward moves, 312 has 1.', state: 'D(3, 2) = 1' },
        { note: 'Multiply by player 1’s orders.', state: '3! · 1 · 1 = 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs of orders',
        idea: 'Enumerate both permutations and count scores.',
        code: java`
for (int[] p : perms(n)) for (int[] q : perms(n))
    if (score1(p, q) == a && score2(p, q) == b) ans++;`,
        tc: 'O((n!)² · n)',
        sc: 'O(n)',
        why: 'Only for n ≤ 5.',
      },
      {
        level: 'better',
        name: 'Fix player 1, DP over turns per query',
        idea: 'With σ alone, count permutations by (ties, ups, downs) with an insertion DP for each query.',
        code: java`
// dp over m positions and b ups, rebuilt for every query
// O(n²) per query, 1000 queries → 2.5·10^10`,
        tc: 'O(t · n²)',
        sc: 'O(n²)',
        why: 'Recomputing for each of 1000 queries is too slow.',
        gain: 'The n! symmetry removes one whole permutation.',
      },
      {
        level: 'optimal',
        name: 'One derangement table for all queries',
        idea: 'D(m, b) = b·D(m−1, b) + (m−b)·D(m−1, b−1) + (m−1)·D(m−2, b−1). Answer = n! · C(n, c) · D(a + b, b).',
        code: java`
import java.io.*;

public class Main {
${READER}

    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        int[][] q = new int[t][3];
        int N = 1;
        for (int i = 0; i < t; i++) {
            q[i][0] = nextInt(); q[i][1] = nextInt(); q[i][2] = nextInt();
            N = Math.max(N, q[i][0]);
        }
        long[] fact = new long[N + 1], inv = new long[N + 1];
        fact[0] = 1;
        for (int i = 1; i <= N; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[N] = pow(fact[N], MOD - 2);
        for (int i = N; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        int[][] D = new int[N + 1][];
        for (int m = 0; m <= N; m++) D[m] = new int[m + 1];
        D[0][0] = 1;
        for (int m = 2; m <= N; m++)
            for (int b = 1; b < m; b++)
                D[m][b] = (int) ((b * (long) D[m - 1][b] + (m - b) * (long) D[m - 1][b - 1]
                        + (m - 1) * (long) D[m - 2][b - 1]) % MOD);
        StringBuilder sb = new StringBuilder();
        for (int[] x : q) {
            int n = x[0], a = x[1], b = x[2], c = n - a - b;
            long ans = 0;
            if (c >= 0) ans = fact[n] * (fact[n] * inv[c] % MOD * inv[n - c] % MOD) % MOD * D[a + b][b] % MOD;
            sb.append(ans).append('\n');
        }
        System.out.print(sb);
    }

    static long pow(long b, long e) {
        long r = 1; b %= MOD;
        for (; e > 0; e >>= 1, b = b * b % MOD) if ((e & 1) == 1) r = r * b % MOD;
        return r;
    }
}`,
        tc: 'O(n² + t)',
        sc: 'O(n²) (about 50 MB of ints)',
        why: '1.25·10^7 table cells, then each query is O(1).',
        gain: 'All queries share one triangular table.',
      },
    ],
    edgeCases: ['a + b > n → 0', 'All ties (a = b = 0) → n!', 'One non-tie turn is impossible: D(1, ·) = 0', 'b = 0 with some non-tie turn is impossible'],
    related: ['cses-1717', 'cses-2229', 'cses-1079', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1080',
    gist: 'Repeatedly delete two equal neighbouring letters until the string (n ≤ 500) is empty. Count the different deletion sequences, modulo 10^9 + 7.',
    example: 'aaaa → 3: delete positions 1–2, 2–3 or 3–4 first, and then the last pair.',
    intuition:
      'Look at the first letter. At some moment it is deleted together with a partner at position k, which needs everything between them deleted first. That inner part and the part after k never interact, so the count splits into a product. The only extra is the order: the left block (its inside plus the final pair) and the right block are two fixed sequences that can be merged in any way, which is a binomial coefficient.',
    pattern: { name: 'Interval DP on “who is paired with the first element”', signals: ['Removing matched neighbours like brackets', 'Independent parts whose steps can interleave', 'n ≤ 500 allows O(n³)'] },
    dryRun: {
      input: 'aabccb',
      steps: [
        { note: 'First a pairs with the a at position 2: inside empty, rest “bccb”.', state: 'ways(bccb) = 1 (cc then bb)' },
        { note: 'Merge 1 step (aa) with 2 steps (bccb): C(3, 1) = 3 orders.', state: '1 · 1 · 3 = 3' },
        { note: 'No other partner for the first a.', state: 'answer 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every deletion',
        idea: 'Recurse on the string after each possible deletion.',
        code: java`
long go(String s) {
    if (s.isEmpty()) return 1;
    long t = 0;
    for (int i = 0; i + 1 < s.length(); i++)
        if (s.charAt(i) == s.charAt(i + 1)) t += go(s.substring(0, i) + s.substring(i + 2));
    return t % MOD;
}`,
        tc: 'Exponential',
        sc: 'O(n²) stack',
        why: 'The number of sequences grows like a factorial.',
      },
      {
        level: 'better',
        name: 'Memoise on the remaining string',
        idea: 'Same recursion with a map from string to answer.',
        code: java`
Map<String, Long> memo = new HashMap<>();
// go(s) checks memo first`,
        tc: 'Exponential distinct strings in the worst case',
        sc: 'Huge',
        why: 'Remaining strings are not contiguous pieces, so there are too many of them.',
        gain: 'Shows that the state needs a better shape: an interval.',
      },
      {
        level: 'optimal',
        name: 'Interval DP with a merge binomial',
        idea: 'f[l][r] for s[l..r): for each k with s[k] = s[l] and odd distance, add f[l+1][k] · f[k+1][r] · C(len/2, (k−l+1)/2).',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        if (n % 2 == 1) { System.out.println(0); return; }
        int h = n / 2;
        long[][] C = new long[h + 1][h + 1];
        for (int i = 0; i <= h; i++) {
            C[i][0] = 1;
            for (int j = 1; j <= i; j++) C[i][j] = (C[i - 1][j - 1] + C[i - 1][j]) % MOD;
        }
        long[][] f = new long[n + 2][n + 1];
        for (int l = 0; l <= n; l++) f[l][l] = 1;
        for (int len = 2; len <= n; len += 2)
            for (int l = 0; l + len <= n; l++) {
                int r = l + len;
                long t = 0;
                for (int k = l + 1; k < r; k += 2)
                    if (s.charAt(k) == s.charAt(l))
                        t = (t + f[l + 1][k] * f[k + 1][r] % MOD * C[len / 2][(k - l + 1) / 2]) % MOD;
                f[l][r] = t;
            }
        System.out.println(f[0][n]);
    }
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Only even lengths and odd distances, about 10^7 steps for n = 500.',
        gain: 'Splitting at the first letter’s partner makes the two parts independent.',
      },
    ],
    edgeCases: ['Odd length → 0', 'Partner k must be an odd distance away so the inside has even length', 'Different positions giving the same string still count as different ways'],
    related: ['cses-2064', 'cses-2187', 'cses-1097', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2229',
    gist: 'Count the permutations of 1..n (n ≤ 500) with exactly k inversions, modulo 10^9 + 7.',
    example: 'n = 4, k = 3 → 6.',
    intuition:
      'Build the permutation by inserting the numbers 1, 2, …, n in order. When you insert i into a list of i − 1 smaller numbers, putting it with t numbers after it creates exactly t new inversions, and t can be anything from 0 to i − 1. So f_i(j) = f_{i−1}(j) + f_{i−1}(j−1) + … + f_{i−1}(j−i+1). That is a window sum, which a prefix sum gives in O(1).',
    pattern: { name: 'Insertion DP + prefix sums for a sliding window', signals: ['Count permutations by a statistic', 'Inserting the largest element adds a free amount 0..i−1', 'Transition sums a contiguous range'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'i = 1: one way, 0 inversions.', state: 'f = [1]' },
        { note: 'i = 2 adds 0 or 1.', state: 'f = [1, 1]' },
        { note: 'i = 3 adds 0, 1 or 2: window sums of width 3.', state: 'f = [1, 2, 2, 1]' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count inversions of every permutation',
        idea: 'Enumerate all n! permutations.',
        code: java`
for (int[] p : perms(n)) if (inversions(p) == k) ans++;`,
        tc: 'O(n! · n²)',
        sc: 'O(n)',
        why: 'Only n ≤ 10.',
      },
      {
        level: 'better',
        name: 'Insertion DP with an inner loop',
        idea: 'For each j add up to i earlier values directly.',
        code: java`
for (int j = 0; j <= k; j++)
    for (int t = 0; t < i && t <= j; t++) g[j] = (g[j] + f[j - t]) % MOD;`,
        tc: 'O(n² · k)',
        sc: 'O(k)',
        why: '500 · 500 · 125000 is 3·10^10.',
        gain: 'Correct recurrence; only the inner sum is slow.',
      },
      {
        level: 'optimal',
        name: 'Window sums with prefix sums',
        idea: 'Keep pre[j] = f[0] + … + f[j − 1]; then g[j] = pre[j + 1] − pre[max(0, j − i + 1)].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        long[] f = new long[k + 1], pre = new long[k + 2];
        f[0] = 1;
        for (int i = 2; i <= n; i++) {
            for (int j = 0; j <= k; j++) pre[j + 1] = (pre[j] + f[j]) % MOD;
            for (int j = 0; j <= k; j++) {
                int lo = Math.max(0, j - i + 1);
                f[j] = (pre[j + 1] - pre[lo] + MOD) % MOD;
            }
        }
        System.out.println(f[k]);
    }
}`,
        tc: 'O(n · k)',
        sc: 'O(k)',
        why: 'About 6·10^7 steps at the largest k.',
        gain: 'Each window sum costs one subtraction.',
      },
    ],
    edgeCases: ['k = 0 and k = n(n−1)/2 both give 1', 'Keep the subtraction non-negative with + MOD', 'Only states up to k are needed'],
    related: ['cses-2214', 'cses-1093', 'cses-3220', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2176',
    gist: 'Count the ways to place k bishops on an n × n board (n ≤ 500) so that no two share a diagonal, modulo 10^9 + 7.',
    example: 'n = 5, k = 4 → 2728.',
    intuition:
      'Bishops on black squares never meet bishops on white squares, so count each colour separately and combine with a convolution. Within one colour, treat each anti-diagonal as a “row” with L cells. Sort these rows by length. A shorter anti-diagonal crosses a subset of the diagonals that a longer one crosses, so when you reach the j-th bishop on a row of length L, exactly j − 1 of its cells are already blocked by earlier bishops, whichever rows they sit on. That gives a rook-style DP: dp[j] += dp[j − 1] · (L − j + 1).',
    pattern: { name: 'Split by colour + sorted-rows rook DP + convolution', signals: ['Independent parts → multiply or convolve', 'Rows whose allowed sets are nested', 'Count placements of j non-attacking pieces'] },
    dryRun: {
      input: 'n = 2',
      steps: [
        { note: 'Even sums: two anti-diagonals of length 1. The second bishop finds 1 − 1 = 0 free cells (both cells share a main diagonal).', state: 'W = [1, 2, 0]' },
        { note: 'Odd sums: one anti-diagonal of length 2.', state: 'B = [1, 2]' },
        { note: 'k = 2: W[2]·B[0] + W[1]·B[1].', state: '0 + 2 · 2 = 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Backtrack over cells',
        idea: 'Try each cell in or out, tracking used diagonals.',
        code: java`
void go(int cell, int placed) { /* include if both diagonals free, or skip */ }`,
        tc: 'O(2^(n²))',
        sc: 'O(n²)',
        why: 'Only n ≤ 5.',
      },
      {
        level: 'better',
        name: 'Bitmask DP over anti-diagonals',
        idea: 'Go diagonal by diagonal and remember which main diagonals are used.',
        code: java`
// dp[mask of used main diagonals] per colour`,
        tc: 'O(n · 2^n)',
        sc: 'O(2^n)',
        why: 'Exponential in n.',
        gain: 'Shows that the colours are independent.',
      },
      {
        level: 'optimal',
        name: 'Sorted lengths per colour',
        idea: 'For each colour run dp over sorted anti-diagonal lengths, then sum W[x] · B[k − x].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    static long[] count(List<Integer> lens) {
        Collections.sort(lens);
        int m = lens.size();
        long[] dp = new long[m + 1];
        dp[0] = 1;
        for (int L : lens)
            for (int j = m; j >= 1; j--) {
                long free = L - (j - 1);
                if (free > 0) dp[j] = (dp[j] + dp[j - 1] * free) % MOD;
            }
        return dp;
    }

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        List<Integer> w = new ArrayList<>(), b = new ArrayList<>();
        for (int s = 0; s <= 2 * n - 2; s++) {
            int len = Math.min(s, 2 * n - 2 - s) + 1;
            if (s % 2 == 0) w.add(len); else b.add(len);
        }
        long[] W = count(w), B = count(b);
        long ans = 0;
        for (int x = 0; x < W.length; x++) {
            long y = k - x;
            if (y >= 0 && y < B.length) ans = (ans + W[x] * B[(int) y]) % MOD;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'About n anti-diagonals per colour, each updating up to n counts.',
        gain: 'Sorting by length makes the number of blocked cells exactly j − 1.',
      },
    ],
    edgeCases: ['k larger than 2n − 1 (or 1 when n = 1) → 0', 'n = 1: only k = 1 works', 'k can be up to n², so read it as long'],
    related: ['cses-1624', 'cses-1717', 'cses-2229', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2228',
    gist: 'Count the sequences of length n with values 1..k that use every value at least once (n, k ≤ 10^6), modulo 10^9 + 7.',
    example: 'n = 6, k = 4 → 1560.',
    intuition:
      'Counting “uses every value” directly is awkward, but counting “avoids a chosen set of values” is easy: avoiding i specific values leaves (k − i)^n sequences. Inclusion–exclusion then cancels everything that misses at least one value: sum over i of (−1)^i · C(k, i) · (k − i)^n.',
    pattern: { name: 'Inclusion–exclusion for “every item at least once”', signals: ['Surjections, “each value appears”', 'The complement “misses these values” is a simple power', 'Alternating signs with binomials'] },
    dryRun: {
      input: 'n = 3, k = 2',
      steps: [
        { note: 'i = 0: all sequences.', state: '+C(2,0)·2³ = 8' },
        { note: 'i = 1: those missing one fixed value.', state: '−C(2,1)·1³ = −2' },
        { note: 'i = 2: missing both values is impossible.', state: '+C(2,2)·0³ = 0' },
        { note: 'Total.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate sequences',
        idea: 'Try all kⁿ sequences and check that each value appears.',
        code: java`
for (int[] seq : allSequences(n, k)) if (usesAll(seq, k)) ans++;`,
        tc: 'O(kⁿ · n)',
        sc: 'O(n)',
        why: 'Tiny inputs only.',
      },
      {
        level: 'better',
        name: 'DP on how many values are used',
        idea: 'dp[i][j] = sequences of length i using exactly j values: dp[i][j] = j·dp[i−1][j] + (k − j + 1)·dp[i−1][j−1].',
        code: java`
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= Math.min(i, k); j++)
        dp[i][j] = (j * dp[i - 1][j] + (k - j + 1) * dp[i - 1][j - 1]) % MOD;`,
        tc: 'O(n · k)',
        sc: 'O(k)',
        why: '10^12 at the limits.',
        gain: 'Clear and safe for small inputs.',
      },
      {
        level: 'optimal',
        name: 'Inclusion–exclusion with fast powers',
        idea: 'Precompute factorials for C(k, i) and add the alternating terms.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    static long pow(long b, long e) {
        long r = 1; b %= MOD;
        for (; e > 0; e >>= 1, b = b * b % MOD) if ((e & 1) == 1) r = r * b % MOD;
        return r;
    }

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        long[] fact = new long[k + 1], inv = new long[k + 1];
        fact[0] = 1;
        for (int i = 1; i <= k; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[k] = pow(fact[k], MOD - 2);
        for (int i = k; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        long ans = 0;
        for (int i = 0; i <= k; i++) {
            long term = fact[k] * inv[i] % MOD * inv[k - i] % MOD * pow(k - i, n) % MOD;
            ans = (i % 2 == 0) ? (ans + term) % MOD : (ans - term + MOD) % MOD;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(k log n)',
        sc: 'O(k)',
        why: 'One fast power per term: about 2·10^7 multiplications.',
        gain: 'Counts the complement, which is easy, and corrects with signs.',
      },
    ],
    edgeCases: ['k = n gives n!', 'k = 1 gives 1', 'The i = k term is 0ⁿ = 0 since n ≥ 1'],
    related: ['cses-1716', 'cses-1717', 'cses-1079', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1078',
    gist: 'Count right/down paths from the top-left to the bottom-right of an n × n grid (n ≤ 10^6) that avoid m ≤ 1000 trap cells, modulo 10^9 + 7.',
    example: 'n = 3 with a trap in the centre → 2 (around the top-right or the bottom-left).',
    intuition:
      'The grid is far too big for a cell DP, but there are only 1000 traps. Without traps, the paths between two cells are a binomial coefficient. For each trap, count paths that reach it without touching an earlier trap: all paths to it, minus those that first hit some earlier trap j and then go from j to it. Sort the traps so that every possible earlier trap comes first, and treat the target as one last “trap”.',
    pattern: { name: 'Inclusion–exclusion over sorted obstacles (“first bad point”)', signals: ['Huge grid, few blocked cells', 'Free paths are binomials', 'Classify bad paths by the first obstacle they touch'] },
    dryRun: {
      input: 'n = 3, trap (2,2)',
      steps: [
        { note: 'Paths to the trap: C(2, 1) = 2, none pass an earlier trap.', state: 'f(trap) = 2' },
        { note: 'All paths to (3,3): C(4, 2) = 6.', state: '6' },
        { note: 'Remove those through the trap: 2 · C(2, 1) = 4.', state: 'f(target) = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Cell-by-cell DP',
        idea: 'ways[y][x] = ways[y−1][x] + ways[y][x−1], or 0 on a trap.',
        code: java`
for (y) for (x) w[y][x] = trap(y, x) ? 0 : (w[y - 1][x] + w[y][x - 1]) % MOD;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '10^12 cells.',
      },
      {
        level: 'better',
        name: 'Subset inclusion–exclusion',
        idea: 'Sum over sets of traps on one chain with alternating signs.',
        code: java`
// sum over chains t1 < t2 < … of (−1)^len · paths(start→t1) · … · paths(tlen→end)`,
        tc: 'Exponential in m',
        sc: 'O(m)',
        why: 'Too many chains.',
        gain: 'Shows that only paths between traps matter.',
      },
      {
        level: 'optimal',
        name: 'First-trap DP over sorted traps',
        idea: 'f[i] = C(yi + xi − 2, yi − 1) − Σ f[j] · C(yi − yj + xi − xj, yi − yj) over earlier traps j above-left of i.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static final long MOD = 1_000_000_007L;
    static long[] fact, inv;

    static long C(int a, int b) { return fact[a] * inv[b] % MOD * inv[a - b] % MOD; }

    static long pow(long b, long e) {
        long r = 1; b %= MOD;
        for (; e > 0; e >>= 1, b = b * b % MOD) if ((e & 1) == 1) r = r * b % MOD;
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[][] p = new int[m + 1][];
        for (int i = 0; i < m; i++) p[i] = new int[]{nextInt(), nextInt()};
        p[m] = new int[]{n, n};
        Arrays.sort(p, (u, v) -> u[0] != v[0] ? u[0] - v[0] : u[1] - v[1]);
        int N = 2 * n;
        fact = new long[N + 1]; inv = new long[N + 1];
        fact[0] = 1;
        for (int i = 1; i <= N; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[N] = pow(fact[N], MOD - 2);
        for (int i = N; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        long[] f = new long[m + 1];
        for (int i = 0; i <= m; i++) {
            int y = p[i][0], x = p[i][1];
            long v = C(y + x - 2, y - 1);
            for (int j = 0; j < i; j++) {
                int yj = p[j][0], xj = p[j][1];
                if (yj <= y && xj <= x) v = (v - f[j] * C(y - yj + x - xj, y - yj)) % MOD;
            }
            f[i] = (v + MOD) % MOD;
        }
        System.out.println(f[m]);
    }
}`,
        tc: 'O(n + m²)',
        sc: 'O(n + m)',
        why: 'Factorials up to 2n plus 10^6 trap pairs.',
        gain: 'Work depends on the number of traps, not the grid size.',
      },
    ],
    edgeCases: ['The target sorts last because it is (n, n)', 'Traps blocking both first moves give 0', 'Factorials are needed up to 2n − 2'],
    related: ['cses-1638', 'cses-1079', 'cses-1716', '/t/dynamic-programming'],
  },
];
