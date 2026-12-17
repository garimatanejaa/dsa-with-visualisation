import { java } from '../../content/util';
import type { Lesson } from './types';

const POW = java`
    static long pow(long b, long e) {
        long r = 1; b %= MOD;
        for (; e > 0; e >>= 1, b = b * b % MOD) if ((e & 1) == 1) r = r * b % MOD;
        return r;
    }`;

export const COUNT_C: Lesson[] = [
  {
    id: 'cses-1075',
    gist: 'Count the permutations of 1..n (n ≤ 1000) where no two neighbours differ by exactly 1, modulo 10^9 + 7.',
    example: 'n = 5 → 14. For example 2 4 1 3 5 works, but 1 3 2 5 4 does not (3 and 2 are neighbours).',
    intuition:
      'Count the bad pattern instead and use inclusion–exclusion. Pick a set S of value pairs (i, i + 1) that we force to sit next to each other. Forced pairs chain into runs of consecutive values; a run like 3-4-5 must appear as 345 or 543, so each run of length ≥ 2 has 2 orientations and then behaves as one block. With n − |S| blocks there are (n − |S|)! orders. So we only need, for each number of blocks m, the weighted count of ways to cut 1..n into m consecutive runs where a run of length ≥ 2 weighs 2. That is a small composition DP.',
    pattern: { name: 'Inclusion–exclusion where forced events glue items into blocks', signals: ['“No two neighbours …” over permutations', 'Forcing an adjacency merges items', 'Count block structures with a composition DP'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'm = 3 blocks (nothing forced): 3! = 6, sign +.', state: '+6' },
        { note: 'm = 2: cut into {1,2}{3} or {1}{2,3}, each weight 2 → 4 ways, times 2! = 8, sign −.', state: '−8' },
        { note: 'm = 1: one run {1,2,3}, weight 2, times 1! = 2, sign +.', state: '+2' },
        { note: 'Total.', state: '0 (no valid order of 1, 2, 3)' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check all permutations',
        idea: 'Enumerate all n! orders.',
        code: java`
for (int[] p : perms(n)) if (noNeighbourDiffOne(p)) ans++;`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only n ≤ 10.',
      },
      {
        level: 'better',
        name: 'Inclusion–exclusion over sets of forced pairs',
        idea: 'Loop over all subsets of the n − 1 value pairs and compute blocks and orientations.',
        code: java`
for (int S = 0; S < 1 << (n - 1); S++)
    ans += sign(S) * twoPowRuns(S) * fact[n - bitCount(S)];`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'Exponential.',
        gain: 'The term only depends on the run structure, so group subsets by it.',
      },
      {
        level: 'optimal',
        name: 'Composition DP with prefix sums',
        idea: 'f_m[i] = f_{m−1}[i−1] + 2 · (f_{m−1}[0] + … + f_{m−1}[i−2]); answer Σ (−1)^{n−m} · f_m[n] · m!.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long[] prev = new long[n + 1], cur = new long[n + 1], pre = new long[n + 2];
        prev[0] = 1;                                     // m = 0 blocks
        long fact = 1, ans = 0;
        for (int m = 1; m <= n; m++) {
            fact = fact * m % MOD;
            pre[0] = 0;
            for (int i = 0; i <= n; i++) pre[i + 1] = (pre[i] + prev[i]) % MOD;
            for (int i = 0; i <= n; i++) {
                long v = i >= 1 ? prev[i - 1] : 0;       // last run has length 1
                if (i >= 2) v += 2 * pre[i - 1];          // last run length ≥ 2: two orientations
                cur[i] = v % MOD;
            }
            long term = cur[n] * fact % MOD;
            ans = ((n - m) % 2 == 0) ? (ans + term) % MOD : (ans - term + MOD) % MOD;
            long[] t = prev; prev = cur; cur = t;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n block counts, each one pass over n lengths.',
        gain: 'Groups 2ⁿ subsets by just two numbers: length covered and blocks used.',
      },
    ],
    edgeCases: ['n = 1 → 1', 'n = 2 and n = 3 → 0', 'Keep the alternating sum non-negative'],
    related: ['cses-1717', 'cses-2228', 'cses-2421', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2429',
    gist: 'Fill an n × n grid (n ≤ 500, some cells already A or B) so every row and column has exactly one A and one B. Count the completions modulo 10^9 + 7.',
    example: 'The sample 5 × 5 grid with four letters given has 16 completions.',
    intuition:
      'The A’s form a permutation and the B’s form another; the only link between them is that a cell cannot hold both. So count pairs of permutations that fit the given letters and never use the same cell, by inclusion–exclusion on “both letters in the same cell”. A clash can only happen in three kinds of places: an empty cell whose row and column miss both letters, a given A whose row and column still miss B, or a given B whose row and column still miss A. These three kinds never share rows or columns with each other, so choosing x, y, z clashes of each kind splits into simple binomials, and the remaining A’s and B’s are free factorials.',
    pattern: { name: 'Two permutations with a “not equal” link → inclusion–exclusion on clashes', signals: ['Each row and column needs exactly one of something', 'Two independent structures that must not overlap', 'Clash positions fall into independent groups'] },
    dryRun: {
      input: 'n = 2, empty grid',
      steps: [
        { note: 'a = b = 2 missing A’s and B’s; all 4 cells are type 1 (r0 = c0 = 2).', state: 'no given letters' },
        { note: 'x = 0 clashes: 2! · 2! = 4.', state: '+4' },
        { note: 'x = 1: choose 2 · 2 · 1! = 4 cells, then 1! · 1! = 1.', state: '−4' },
        { note: 'x = 2: choose 1 · 1 · 2! = 2 placements, then 0! · 0! = 1.', state: '+2 → total 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try all pairs of permutations',
        idea: 'Enumerate A placements and B placements that match the grid, and reject clashes.',
        code: java`
for (int[] a : permsMatching('A')) for (int[] b : permsMatching('B'))
    if (noRowWithSameColumn(a, b)) ans++;`,
        tc: 'O((n!)² · n)',
        sc: 'O(n)',
        why: 'Only n ≤ 6.',
      },
      {
        level: 'better',
        name: 'Fix A, count B as constrained permutations',
        idea: 'For each A placement, B is a permutation avoiding some cells: a rook polynomial per A placement.',
        code: java`
for (int[] a : permsMatching('A')) ans += countBAvoiding(a);`,
        tc: 'O(n! · n²)',
        sc: 'O(n²)',
        why: 'Still a factorial over A placements.',
        gain: 'Shows that the A placement only matters through which cells it blocks.',
      },
      {
        level: 'optimal',
        name: 'Inclusion–exclusion split into three independent sums',
        idea: 'Answer = Σ_x (−1)^x C(r0,x) C(c0,x) x! · [Σ_z (−1)^z C(q,z) (a−x−z)!] · [Σ_y (−1)^y C(p,y) (b−x−y)!].',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;
    static long[] f, iv;

    static long C(int a, int b) { return b < 0 || b > a ? 0 : f[a] * iv[b] % MOD * iv[a - b] % MOD; }
${POW}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        char[][] g = new char[n][];
        for (int i = 0; i < n; i++) g[i] = br.readLine().trim().toCharArray();
        boolean[] rA = new boolean[n], rB = new boolean[n], cA = new boolean[n], cB = new boolean[n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                if (g[i][j] == 'A') { rA[i] = true; cA[j] = true; }
                if (g[i][j] == 'B') { rB[i] = true; cB[j] = true; }
            }
        int a = n, b = n, r0 = 0, c0 = 0, p = 0, q = 0;
        for (int i = 0; i < n; i++) {
            if (rA[i]) a--;
            if (rB[i]) b--;
            if (!rA[i] && !rB[i]) r0++;
            if (!cA[i] && !cB[i]) c0++;
        }
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                if (g[i][j] == 'A' && !rB[i] && !cB[j]) p++;   // B could clash with a given A
                if (g[i][j] == 'B' && !rA[i] && !cA[j]) q++;   // A could clash with a given B
            }
        f = new long[n + 1]; iv = new long[n + 1];
        f[0] = 1;
        for (int i = 1; i <= n; i++) f[i] = f[i - 1] * i % MOD;
        iv[n] = pow(f[n], MOD - 2);
        for (int i = n; i > 0; i--) iv[i - 1] = iv[i] * i % MOD;
        long ans = 0;
        for (int x = 0; x <= Math.min(r0, c0); x++) {
            long sa = 0, sb = 0;
            for (int z = 0; z <= q && a - x - z >= 0; z++) {
                long t = C(q, z) * f[a - x - z] % MOD;
                sa = (z % 2 == 0) ? (sa + t) % MOD : (sa - t + MOD) % MOD;
            }
            for (int y = 0; y <= p && b - x - y >= 0; y++) {
                long t = C(p, y) * f[b - x - y] % MOD;
                sb = (y % 2 == 0) ? (sb + t) % MOD : (sb - t + MOD) % MOD;
            }
            long term = C(r0, x) * C(c0, x) % MOD * f[x] % MOD * sa % MOD * sb % MOD;
            ans = (x % 2 == 0) ? (ans + term) % MOD : (ans - term + MOD) % MOD;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n²) for the grid',
        why: 'The triple sum factors into an outer loop with two inner sums.',
        gain: 'Independent clash groups turn a 3D sum into products.',
      },
    ],
    edgeCases: ['A full valid grid → 1', 'Clashes on empty cells need the row and column to miss both letters', 'Factorials with negative arguments are skipped'],
    related: ['cses-1717', 'cses-1075', 'cses-2228', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2421',
    gist: 'Count the distinct rearrangements of a string (n ≤ 5000) in which no two neighbouring letters are equal, modulo 10^9 + 7.',
    example: 'aabc → 6 (like abac, caba).',
    intuition:
      'Gluing is easier to count than separating. Let each letter with c copies be split into g non-empty blocks of equal letters (C(c − 1, g − 1) ways). Arranging all blocks freely counts strings where those blocks sit next to each other; inclusion–exclusion with sign (−1)^(c − g) per letter cancels every string that has a repeated neighbour. Blocks of the same letter are identical, so the number of arrangements of G blocks is a multinomial G! / Π g!. Multiply one small polynomial per letter (coefficient for g blocks) and finish with G!.',
    pattern: { name: 'Inclusion–exclusion by block splits + polynomial product', signals: ['“No two equal neighbours” with repeated letters', 'Multinomial over identical items', 'Each letter contributes an independent factor'] },
    dryRun: {
      input: 'aab',
      steps: [
        { note: 'a (c = 2): g = 2 → +C(1,1)/2! = 1/2; g = 1 → −C(1,0)/1! = −1.', state: 'P_a = −x + x²/2' },
        { note: 'b (c = 1): g = 1 → +1.', state: 'P_b = x' },
        { note: 'Product −x² + x³/2. Multiply each coefficient by G!.', state: '−1 · 2! + 1/2 · 3! = −2 + 3 = 1' },
        { note: 'Only aba works.', state: '1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All distinct permutations',
        idea: 'Generate unique rearrangements and check neighbours.',
        code: java`
for (String t : distinctPermutations(s)) if (noEqualNeighbours(t)) ans++;`,
        tc: 'O(n! · n)',
        sc: 'O(n!)',
        why: 'Only n ≤ 10.',
      },
      {
        level: 'better',
        name: 'DP over letters and “bad gaps”',
        idea: 'Insert letters group by group, tracking how many equal-neighbour gaps exist.',
        code: java`
// dp[bad] after each letter; inserting c copies into some bad gaps fixes them
// works but has heavier transitions`,
        tc: 'O(n² · alphabet) with care, often more',
        sc: 'O(n)',
        why: 'Tricky transitions and easy to get wrong.',
        gain: 'A valid alternative; the inclusion–exclusion is shorter.',
      },
      {
        level: 'optimal',
        name: 'Signed block polynomial per letter',
        idea: 'P_letter(x) = Σ_g (−1)^(c−g) C(c−1, g−1) / g! · x^g; multiply them and sum coef[G] · G!.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;
${POW}

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        int[] cnt = new int[26];
        for (int i = 0; i < n; i++) cnt[s.charAt(i) - 'a']++;
        long[] f = new long[n + 1], iv = new long[n + 1];
        f[0] = 1;
        for (int i = 1; i <= n; i++) f[i] = f[i - 1] * i % MOD;
        iv[n] = pow(f[n], MOD - 2);
        for (int i = n; i > 0; i--) iv[i - 1] = iv[i] * i % MOD;
        long[] poly = {1};
        for (int c : cnt) {
            if (c == 0) continue;
            long[] q = new long[c + 1];
            for (int g = 1; g <= c; g++) {
                long v = f[c - 1] * iv[g - 1] % MOD * iv[c - g] % MOD * iv[g] % MOD;
                q[g] = ((c - g) % 2 == 0) ? v : (MOD - v) % MOD;
            }
            long[] nxt = new long[poly.length + c];
            for (int i = 0; i < poly.length; i++) {
                if (poly[i] == 0) continue;
                for (int g = 1; g <= c; g++) nxt[i + g] = (nxt[i + g] + poly[i] * q[g]) % MOD;
            }
            poly = nxt;
        }
        long ans = 0;
        for (int G = 0; G < poly.length; G++) ans = (ans + poly[G] * f[G]) % MOD;
        System.out.println(ans);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'The product of polynomials whose degrees add to n costs at most n² multiplications.',
        gain: 'Each letter is handled once, independently.',
      },
    ],
    edgeCases: ['A letter with more than (n + 1) / 2 copies gives 0 (the formula handles it)', 'One letter only: 1 if n = 1, else 0', 'Distinct letters only: n!'],
    related: ['cses-1715', 'cses-1075', 'cses-2228', '/t/dynamic-programming'],
  },
  {
    id: 'cses-3232',
    gist: 'For every k, count the tournaments on n labelled nodes (n ≤ 500) that have exactly k strongly connected components, modulo 10^9 + 7.',
    example: 'n = 3 → 2 strongly connected (the two 3-cycles), 0 with two components, 6 with three (the transitive orders).',
    intuition:
      'Shrinking the components of a tournament leaves a tournament with no cycles, which is just a chain: one top component beats everything below it. So a tournament with k components is a choice of the top component (a strongly connected tournament on j chosen nodes) plus a tournament with k − 1 components on the rest; all edges between them point down. First count strongly connected tournaments s(m): all 2^C(m,2) tournaments minus those whose top component is smaller than m.',
    pattern: { name: 'Decompose by the first component of a chain-shaped condensation', signals: ['Count graphs by number of strong components', 'Condensation is a total order', 'Total minus “not connected” gives the connected count'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 's(1) = 1, s(2) = 2 − C(2,1)·1·1 = 0.', state: 'two nodes are never strongly connected' },
        { note: 's(3) = 8 − C(3,1)·1·2 − C(3,2)·0·1 = 2.', state: 'k = 1 → 2' },
        { note: 'k = 3: chains of three single nodes, 3! orders.', state: '6' },
        { note: 'k = 2 needs a block of size 2, which is impossible.', state: '0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All tournaments',
        idea: 'Try every edge orientation and count components.',
        code: java`
for (long mask = 0; mask < 1L << (n * (n - 1) / 2); mask++) cnt[components(mask)]++;`,
        tc: 'O(2^(n²/2) · n³)',
        sc: 'O(n²)',
        why: 'Only n ≤ 6.',
      },
      {
        level: 'better',
        name: 'Recursion on the top component, memoised by (k, m)',
        idea: 'Same idea written top-down; correct but easy to make slow with repeated work.',
        code: java`
long ways(int k, int m) { /* Σ_j C(m, j) · s(j) · ways(k − 1, m − j) */ }`,
        tc: 'O(n³) with memo',
        sc: 'O(n²)',
        why: 'Fine, but the bottom-up loop is clearer and cache-friendly.',
        gain: 'Identifies the right recurrence.',
      },
      {
        level: 'optimal',
        name: 'Bottom-up s(m) and dp[k][m]',
        idea: 's(m) = 2^C(m,2) − Σ_{j<m} C(m,j)·s(j)·2^C(m−j,2); dp[k][m] = Σ_j C(m,j)·s(j)·dp[k−1][m−j].',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long[][] C = new long[n + 1][n + 1];
        for (int i = 0; i <= n; i++) {
            C[i][0] = 1;
            for (int j = 1; j <= i; j++) C[i][j] = (C[i - 1][j - 1] + C[i - 1][j]) % MOD;
        }
        long[] T = new long[n + 1];                     // all tournaments on m nodes
        T[0] = 1;
        long p2 = 1;
        for (int m = 1; m <= n; m++) {
            T[m] = T[m - 1] * p2 % MOD;                  // 2^C(m,2) = 2^C(m−1,2) · 2^(m−1)
            p2 = p2 * 2 % MOD;
        }
        long[] s = new long[n + 1];
        for (int m = 1; m <= n; m++) {
            long v = T[m];
            for (int j = 1; j < m; j++) v = (v - C[m][j] * s[j] % MOD * T[m - j]) % MOD;
            s[m] = (v + MOD) % MOD;
        }
        long[] prev = new long[n + 1], cur = new long[n + 1];
        prev[0] = 1;
        StringBuilder sb = new StringBuilder();
        for (int k = 1; k <= n; k++) {
            java.util.Arrays.fill(cur, 0);
            for (int m = k; m <= n; m++) {
                long v = 0;
                for (int j = 1; j <= m - k + 1; j++) v = (v + C[m][j] * s[j] % MOD * prev[m - j]) % MOD;
                cur[m] = v;
            }
            sb.append(cur[n]).append('\n');
            long[] t = prev; prev = cur; cur = t;
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'About n³/6 ≈ 2·10^7 steps for n = 500.',
        gain: 'The chain shape makes “top component + the rest” a unique split.',
      },
    ],
    edgeCases: ['n = 1 → 1', 'Two nodes are never strongly connected', 'k = n → n! (a transitive tournament)'],
    related: ['cses-1682', 'cses-1683', 'cses-2415', '/t/graphs'],
  },
  {
    id: 'cses-3157',
    gist: 'For each k, count the arrays (permutations of 1..n, n ≤ 5000) that need exactly k rounds in the “collect numbers in order with left-to-right scans” game.',
    example: 'n = 3 → 1 array needs 1 round, 4 need 2, 1 needs 3.',
    intuition:
      'A new round starts exactly when number i + 1 sits to the left of number i. Write pos(v) for the index of value v; the rounds are 1 + the number of i with pos(i + 1) < pos(i), which is the number of descents of the permutation pos. pos runs over all permutations as the array does, so the answer for k is the number of permutations with k − 1 descents: the Eulerian numbers. Insert n into a permutation of n − 1: it removes nothing and adds a descent unless it goes at the end or inside an existing descent.',
    pattern: { name: 'Re-express the statistic, then a classic triangle (Eulerian numbers)', signals: ['Count permutations by a statistic over neighbours', 'Inverse permutation turns positions into values', 'Insertion of the largest element changes the count by 0 or 1'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'Start A(1) = [1].', state: '[1]' },
        { note: 'A(2,k) = (k+1)·A(1,k) + (2−k)·A(1,k−1).', state: '[1, 1]' },
        { note: 'A(3,·) from [1, 1].', state: '[1, 4, 1]' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every array',
        idea: 'Enumerate permutations and count rounds.',
        code: java`
for (int[] p : perms(n)) cnt[rounds(p)]++;`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only n ≤ 10.',
      },
      {
        level: 'better',
        name: 'Eulerian closed form per k',
        idea: 'A(n,k) = Σ_j (−1)^j C(n+1, j) (k+1−j)^n.',
        code: java`
for (int k = 0; k < n; k++)
    for (int j = 0; j <= k + 1; j++) a[k] += sign(j) * C(n + 1, j) * pow(k + 1 - j, n);`,
        tc: 'O(n² log n)',
        sc: 'O(n)',
        why: 'The extra log from powers adds up for n = 5000.',
        gain: 'Shows the answer is a known sequence.',
      },
      {
        level: 'optimal',
        name: 'Eulerian triangle, one row in place',
        idea: 'A(m,k) = (k+1)·A(m−1,k) + (m−k)·A(m−1,k−1), updated from the right so one array is enough.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long[] A = new long[n + 1];
        A[0] = 1;
        for (int m = 2; m <= n; m++)
            for (int k = m - 1; k >= 0; k--)
                A[k] = ((k + 1) * A[k] + (k > 0 ? (m - k) * A[k - 1] : 0)) % MOD;
        StringBuilder sb = new StringBuilder();
        for (int k = 0; k < n; k++) sb.append(A[k]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '1.25·10^7 updates.',
        gain: 'No powers or inverses at all.',
      },
    ],
    edgeCases: ['n = 1 → 1', 'Exactly one array needs 1 round and one needs n rounds', 'Update k from high to low so A[k − 1] is still the old value'],
    related: ['cses-2216', 'cses-2217', 'cses-2229', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2415',
    gist: 'For each k, count the functional graphs on n labelled nodes (n ≤ 5000, each node has one outgoing edge) with exactly k connected components.',
    example: 'n = 3 → 17 with one component, 9 with two, 1 with three.',
    intuition:
      'Every component of a functional graph has exactly one cycle, so components = cycles. Split the graph into the nodes that lie on cycles and the trees hanging into them. If j nodes are on cycles, those j nodes form a permutation (its cycles are the components), and the other nodes form a forest of trees rooted at those j nodes. Cayley’s generalised formula counts the forests: j · n^(n − j − 1). Permutations of j items with k cycles are the Stirling numbers of the first kind. Sum over j.',
    pattern: { name: 'Cycle nodes + Cayley forests + Stirling numbers', signals: ['Functional graphs = cycles with trees attached', 'Components correspond to cycles', 'Rooted forests with given roots: j · n^(n−j−1)'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'j = 1: C(3,1) · 1 · 3¹ = 9 forests, one 1-cycle.', state: 'k1 += 9' },
        { note: 'j = 2: C(3,2) · 2 · 3⁰ = 6; Stirling row [1, 1].', state: 'k1 += 6, k2 += 6' },
        { note: 'j = 3: weight 1; Stirling row [2, 3, 1].', state: 'k1 += 2, k2 += 3, k3 += 1' },
        { note: 'Totals.', state: '17, 9, 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All nⁿ functions',
        idea: 'Enumerate every target array and count components with union–find.',
        code: java`
for (int[] f : allFunctions(n)) cnt[components(f)]++;`,
        tc: 'O(nⁿ · n)',
        sc: 'O(n)',
        why: 'Only n ≤ 7.',
      },
      {
        level: 'better',
        name: 'Connected count + set-partition DP',
        idea: 'Count connected functional graphs c(m), then dp[k][m] by the component that contains node 1.',
        code: java`
dp[k][m] = Σ_s C(m − 1, s − 1) · c(s) · dp[k − 1][m − s]`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: '10^11 for n = 5000.',
        gain: 'Correct and a good cross-check for small n.',
      },
      {
        level: 'optimal',
        name: 'Sum over cycle-node count with a rolling Stirling row',
        idea: 'ans[k] = Σ_j C(n, j) · w(j) · S1(j, k), with w(j) = j · n^(n−j−1) (w(n) = 1). Build S1 row by row in place.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;
${POW}

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long[] f = new long[n + 1], iv = new long[n + 1], pw = new long[n + 1];
        f[0] = 1; pw[0] = 1;
        for (int i = 1; i <= n; i++) { f[i] = f[i - 1] * i % MOD; pw[i] = pw[i - 1] * n % MOD; }
        iv[n] = pow(f[n], MOD - 2);
        for (int i = n; i > 0; i--) iv[i - 1] = iv[i] * i % MOD;
        long[] s = new long[n + 1], ans = new long[n + 1];
        s[0] = 1;                                         // Stirling row for j = 0
        for (int j = 1; j <= n; j++) {
            for (int k = j; k >= 1; k--) s[k] = (s[k - 1] + (j - 1) * s[k]) % MOD;
            s[0] = 0;
            long w = f[n] * iv[j] % MOD * iv[n - j] % MOD;
            if (j < n) w = w * j % MOD * pw[n - j - 1] % MOD;
            for (int k = 1; k <= j; k++) ans[k] = (ans[k] + w * s[k]) % MOD;
        }
        StringBuilder sb = new StringBuilder();
        for (int k = 1; k <= n; k++) sb.append(ans[k]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Two passes of length j for each j: about 2.5·10^7 steps.',
        gain: 'Separates the structure into two classic counts that are each easy.',
      },
    ],
    edgeCases: ['n = 1 → 1 (a self-loop)', 'k = n → 1 (all self-loops)', 'The forest weight for j = n is 1, not n · n^(−1)'],
    related: ['cses-3232', 'cses-1750', 'cses-2228', '/t/graphs'],
  },
];
