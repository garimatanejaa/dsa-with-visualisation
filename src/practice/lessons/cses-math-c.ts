import { java } from '../../content/util';
import type { Lesson } from './types';

const POWER = java`
    static final long MOD = 1_000_000_007L;

    static long power(long a, long b) {
        long r = 1;
        a %= MOD;
        while (b > 0) {
            if ((b & 1) == 1) r = r * a % MOD;
            a = a * a % MOD;
            b >>= 1;
        }
        return r;
    }`;

const MATMUL = java`
    static final long MOD = 1_000_000_007L;

    static long[][] mul(long[][] A, long[][] B) {
        int n = A.length;
        long[][] C = new long[n][n];
        for (int i = 0; i < n; i++)
            for (int k = 0; k < n; k++) {
                if (A[i][k] == 0) continue;
                long a = A[i][k];
                for (int j = 0; j < n; j++) C[i][j] = (C[i][j] + a * B[k][j]) % MOD;
            }
        return C;
    }

    static long[][] power(long[][] M, long e) {
        int n = M.length;
        long[][] R = new long[n][n];
        for (int i = 0; i < n; i++) R[i][i] = 1;
        while (e > 0) {
            if ((e & 1) == 1) R = mul(R, M);
            M = mul(M, M);
            e >>= 1;
        }
        return R;
    }`;

export const MATH_C: Lesson[] = [
  {
    id: 'cses-2064',
    gist: 'Count the balanced bracket sequences of length n (up to 10^6), modulo 10^9 + 7.',
    example: 'n = 6 → ((())), (()()), (())(), ()(()), ()()() → 5',
    intuition:
      'A sequence of n/2 opens and n/2 closes is valid when no prefix has more closes than opens. Count all arrangements, C(n, n/2), and subtract the bad ones. Reflection trick: take a bad sequence, find the first moment it dips to −1, and flip every bracket after that point. This turns it into a sequence with one more close than usual, and the map is reversible, so the bad ones number C(n, n/2 + 1). The result C(n, m) − C(n, m + 1) with m = n/2 is the Catalan number C(2m, m) / (m + 1).',
    pattern: { name: 'Catalan numbers (reflection principle)', signals: ['Balanced brackets, Dyck paths, valid push/pop orders', 'Paths that may not go below zero', 'Count modulo a prime'] },
    dryRun: {
      input: 'n = 6, m = 3',
      steps: [
        { note: 'All arrangements of 3 opens and 3 closes.', state: 'C(6, 3) = 20' },
        { note: 'Bad ones, by reflection.', state: 'C(6, 4) = 15' },
        { note: 'Valid = 20 − 15.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DP over position and balance',
        idea: 'ways[i][b] = sequences of length i with balance b that never went negative.',
        code: java`
long count(int n, long mod) {
    long[] w = new long[n + 2];
    w[0] = 1;
    for (int i = 0; i < n; i++) {
        long[] nw = new long[n + 2];
        for (int b = 0; b <= n; b++) {
            if (w[b] == 0) continue;
            nw[b + 1] = (nw[b + 1] + w[b]) % mod;
            if (b > 0) nw[b - 1] = (nw[b - 1] + w[b]) % mod;
        }
        w = nw;
    }
    return w[0];
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '10^12 steps for n = 10^6.',
      },
      {
        level: 'optimal',
        name: 'Catalan formula',
        idea: 'If n is odd the answer is 0. Otherwise C(2m, m) · inverse(m + 1).',
        code: java`
import java.io.*;

public class Main {
${POWER}

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        if (n % 2 == 1) { System.out.println(0); return; }
        int m = n / 2;
        long[] fact = new long[n + 1];
        fact[0] = 1;
        for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i % MOD;
        long c = fact[n] * power(fact[m], MOD - 2) % MOD * power(fact[m], MOD - 2) % MOD;
        System.out.println(c * power(m + 1, MOD - 2) % MOD);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One factorial pass and three inverses.',
        gain: 'Reflection counts the bad sequences in closed form, so nothing is enumerated.',
      },
    ],
    edgeCases: ['Odd n has no balanced sequence.', 'n = 2 has one: ().', 'The same numbers count binary tree shapes and mountain ranges.'],
    related: ['cses-2187', 'cses-1079', '/t/stacks-queues'],
  },
  {
    id: 'cses-2187',
    gist: 'Given a length n and the start of a bracket sequence, count the balanced sequences of length n that begin with that start.',
    example: 'n = 6, start "(()": completions "(()())" and "(())()" → 2',
    intuition:
      'First walk the given start: if its balance ever goes negative, nothing can fix it, so the answer is 0. Otherwise you are at balance b with r = n − k characters left, and you must finish at balance 0 without dipping below 0. You need d = (r + b) / 2 closes and u = (r − b) / 2 opens. All arrangements number C(r, d); by the same reflection trick as for Catalan numbers, the ones that dip below 0 number C(r, d + 1). The answer is C(r, d) − C(r, d + 1), or 0 if r + b is odd or b > r.',
    pattern: { name: 'Ballot / reflection with a starting height', signals: ['Brackets with a fixed prefix', 'Paths from height b to 0 that stay ≥ 0', 'Huge n, so a formula instead of DP'] },
    dryRun: {
      input: 'n = 6, start "(()"',
      steps: [
        { note: 'Balance after the start: 1, never negative.', state: 'b = 1, r = 3' },
        { note: 'Need d = (3 + 1) / 2 = 2 closes and u = 1 open.', state: '' },
        { note: 'All arrangements C(3, 2) = 3, bad ones C(3, 3) = 1.', state: '3 − 1 = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DP over the remaining characters',
        idea: 'Run the balance DP from height b for r steps and read ways ending at 0.',
        code: java`
long count(int b, int r, long mod) {
    long[] w = new long[r + b + 2];
    w[b] = 1;
    for (int i = 0; i < r; i++) {
        long[] nw = new long[w.length];
        for (int h = 0; h + 1 < w.length; h++) {
            if (w[h] == 0) continue;
            nw[h + 1] = (nw[h + 1] + w[h]) % mod;
            if (h > 0) nw[h - 1] = (nw[h - 1] + w[h]) % mod;
        }
        w = nw;
    }
    return w[0];
}`,
        tc: 'O(r · (r + b))',
        sc: 'O(r + b)',
        why: 'Quadratic in n.',
      },
      {
        level: 'optimal',
        name: 'Reflection formula C(r, d) − C(r, d + 1)',
        idea: 'Check the start, then use factorials for two binomials.',
        code: java`
import java.io.*;

public class Main {
${POWER}

    static long[] fact;

    static long C(int a, int b) {
        if (b < 0 || b > a) return 0;
        return fact[a] * power(fact[b], MOD - 2) % MOD * power(fact[a - b], MOD - 2) % MOD;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String s = br.readLine().trim();
        int b = 0;
        for (int i = 0; i < s.length(); i++) {
            b += s.charAt(i) == '(' ? 1 : -1;
            if (b < 0) { System.out.println(0); return; }
        }
        int r = n - s.length();
        if (b > r || (r + b) % 2 == 1) { System.out.println(0); return; }
        fact = new long[r + 1];
        fact[0] = 1;
        for (int i = 1; i <= r; i++) fact[i] = fact[i - 1] * i % MOD;
        int d = (r + b) / 2;
        System.out.println((C(r, d) - C(r, d + 1) + MOD) % MOD);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One pass over the start and one factorial pass.',
        gain: 'The reflection principle works from any starting height, not only from 0.',
      },
    ],
    edgeCases: ['A start that already dips below zero gives 0.', 'If the open brackets needed exceed what is left (b > r), the answer is 0.', 'A start of length n is itself the whole sequence: 1 if balanced, else 0.'],
    related: ['cses-2064', 'cses-1079', '/t/stacks-queues'],
  },
  {
    id: 'cses-1722',
    gist: 'Print the n-th Fibonacci number modulo 10^9 + 7, for n up to 10^18.',
    example: 'F(10) = 55',
    intuition:
      'One step of Fibonacci, (F(i+1), F(i)) → (F(i+2), F(i+1)), is a fixed linear map, so it is multiplication by the 2 × 2 matrix [[1, 1], [1, 0]]. Doing n steps is raising that matrix to the n-th power, and matrix powers can be computed with the same square-and-multiply trick as numbers: about 60 matrix multiplications for n = 10^18.',
    pattern: { name: 'Matrix exponentiation of a linear recurrence', signals: ['Linear recurrence with constant coefficients', 'n up to 10^18', 'Small state (a few previous terms)'] },
    dryRun: {
      input: 'n = 10',
      steps: [
        { note: 'M = [[1,1],[1,0]]. M^n = [[F(n+1), F(n)], [F(n), F(n−1)]].', state: '' },
        { note: '10 = 8 + 2: result = M^2 · M^8.', state: '' },
        { note: 'M^2 = [[2,1],[1,1]], M^8 = [[34,21],[21,13]].', state: 'product = [[89,55],[55,34]]' },
        { note: 'Read F(10).', state: '55' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Loop n times',
        idea: 'Keep two numbers and add them n times.',
        code: java`
long fib(long n, long mod) {
    long a = 0, b = 1;
    for (long i = 0; i < n; i++) { long c = (a + b) % mod; a = b; b = c; }
    return a;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: '10^18 additions.',
      },
      {
        level: 'optimal',
        name: '2 × 2 matrix power',
        idea: 'Compute [[1,1],[1,0]]^n with square and multiply and read the top-right entry.',
        code: java`
import java.io.*;

public class Main {
${MATMUL}

    public static void main(String[] args) throws IOException {
        long n = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long[][] M = { { 1, 1 }, { 1, 0 } };
        System.out.println(power(M, n)[0][1]);
    }
}`,
        tc: 'O(log n)',
        sc: 'O(1)',
        why: 'About 120 tiny matrix multiplications.',
        gain: 'Repeated steps of a linear map collapse into a matrix power.',
      },
    ],
    edgeCases: ['n = 0 gives 0 (the identity matrix has 0 top-right).', 'n = 1 gives 1.', 'Products of two values below 10^9 + 7 fit in long.'],
    related: ['cses-1096', 'cses-1723', 'cses-1095', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1096',
    gist: 'Count the ordered ways to reach a total of exactly n by throwing a die (faces 1 to 6) repeatedly, for n up to 10^18.',
    example: 'n = 8 → 125',
    intuition:
      'The usual DP is ways[n] = ways[n−1] + … + ways[n−6]. With n up to 10^18 you cannot loop, but the recurrence is linear with a state of the last 6 values. Put those 6 values in a vector; one step is multiplying by a 6 × 6 matrix whose first row is all 1s (the sum) and whose other rows shift the values down. n steps is that matrix to the n-th power.',
    pattern: { name: 'Companion matrix for a k-term recurrence', signals: ['DP where each value is a fixed combination of the previous k', 'k small (6 here)', 'n enormous'] },
    dryRun: {
      input: 'n = 8',
      steps: [
        { note: 'ways[0..6] = 1, 1, 2, 4, 8, 16, 32.', state: '' },
        { note: 'ways[7] = 32 + 16 + 8 + 4 + 2 + 1.', state: '63' },
        { note: 'ways[8] = 63 + 32 + 16 + 8 + 4 + 2.', state: '125' },
        { note: 'The matrix power does the same 8 steps in about log 8 multiplications.', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Linear DP',
        idea: 'ways[i] = sum of the previous six.',
        code: java`
long ways(int n, long mod) {
    long[] w = new long[n + 1];
    w[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int f = 1; f <= 6 && f <= i; f++) w[i] = (w[i] + w[i - f]) % mod;
    return w[n];
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Fine up to 10^7, hopeless for 10^18.',
      },
      {
        level: 'optimal',
        name: '6 × 6 matrix power',
        idea: 'M has first row all 1s and ones just below the diagonal. ways[n] = (M^n)[0][0] since the start vector is (1, 0, 0, 0, 0, 0).',
        code: java`
import java.io.*;

public class Main {
${MATMUL}

    public static void main(String[] args) throws IOException {
        long n = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long[][] M = new long[6][6];
        for (int j = 0; j < 6; j++) M[0][j] = 1;
        for (int i = 1; i < 6; i++) M[i][i - 1] = 1;
        System.out.println(power(M, n)[0][0]);
    }
}`,
        tc: 'O(6³ · log n)',
        sc: 'O(36)',
        why: 'About 60 squarings of a 6 × 6 matrix.',
        gain: 'The cost depends on log n, not n.',
      },
    ],
    edgeCases: ['ways[0] = 1 (the empty sequence) starts the recurrence.', 'Negative indices count as 0, which the start vector of zeros handles.', 'Order matters: 1 + 2 and 2 + 1 are different.'],
    related: ['cses-1633', 'cses-1722', 'cses-1723', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1723',
    gist: 'In a directed graph with up to 100 nodes, count the paths from node 1 to node n that use exactly k edges (k up to 10^9), modulo 10^9 + 7.',
    example: 'edges 1→2, 2→3, 3→1, 3→2, k = 8 → 2 paths',
    intuition:
      'Let A be the adjacency matrix: A[i][j] = number of edges from i to j. Then (A²)[i][j] = Σ A[i][x] · A[x][j] counts the two-edge walks from i to j through any middle node x. By the same argument, A^k counts walks of exactly k edges. So the answer is (A^k)[1][n], computed with fast matrix power.',
    pattern: { name: 'Adjacency matrix power counts walks', signals: ['Number of walks of exactly k steps', 'Few nodes (≤ 100)', 'k huge'] },
    dryRun: {
      input: 'edges 1→2, 2→3, 3→1, 3→2; k = 2',
      steps: [
        { note: 'A has 1s at (1,2), (2,3), (3,1), (3,2).', state: '' },
        { note: '(A²)[1][3] = Σ A[1][x] · A[x][3] = A[1][2] · A[2][3].', state: '1 (walk 1→2→3)' },
        { note: 'For k = 8 the same rule applied through A^8.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DP over steps',
        idea: 'ways[t][v] = walks of length t from 1 to v; each step pushes along every edge.',
        code: java`
long[] step(long[] ways, int[][] edges, int n, long mod) {
    long[] nw = new long[n + 1];
    for (int[] e : edges) nw[e[1]] = (nw[e[1]] + ways[e[0]]) % mod;
    return nw;
}`,
        tc: 'O(k · m)',
        sc: 'O(n)',
        why: 'k = 10^9 steps is too many.',
      },
      {
        level: 'optimal',
        name: 'Matrix power A^k',
        idea: 'Build A (counting parallel edges), raise it to k, read entry [1][n].',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${MATMUL}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        long[][] A = new long[n][n];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken()) - 1, b = Integer.parseInt(st.nextToken()) - 1;
            A[a][b]++;
        }
        System.out.println(power(A, k)[0][n - 1]);
    }
}`,
        tc: 'O(n³ · log k)',
        sc: 'O(n²)',
        why: 'About 30 · 10^6 · 2 multiply-adds for n = 100.',
        gain: 'Each squaring doubles the walk length handled.',
      },
    ],
    edgeCases: ['Walks may repeat nodes and edges; that is what A^k counts.', 'If n = 1, the answer is the number of closed walks of length k at node 1.', 'Skip zero entries in multiplication to speed up sparse graphs.'],
    related: ['cses-1724', 'cses-1096', 'cses-1722', '/t/graphs'],
  },
  {
    id: 'cses-1724',
    gist: 'In a weighted directed graph with up to 100 nodes, find the cheapest path from node 1 to node n that uses exactly k edges (k up to 10^9), or −1 if none exists.',
    example: 'k = 8 in the sample graph → 27',
    intuition:
      'Replace "+" with "min" and "×" with "+" in matrix multiplication: C[i][j] = min over x of (A[i][x] + B[x][j]). With this "min-plus" product, A² gives the cheapest two-edge walk between every pair, and A^k the cheapest k-edge walk. The product is still associative, so square-and-multiply works. Use infinity for "no walk" and never add to infinity.',
    pattern: { name: 'Min-plus matrix exponentiation', signals: ['Shortest walk with exactly k edges', 'Few nodes, huge k', 'An optimisation that composes like matrix products'] },
    dryRun: {
      input: 'edges 1→2 (5), 2→3 (4), 3→1 (1), 3→2 (2)',
      steps: [
        { note: 'A²[1][3] = min over x of A[1][x] + A[x][3] = 5 + 4.', state: '9 (1→2→3)' },
        { note: 'A³[1][2] = 9 + 2 = 11 via 1→2→3→2.', state: '' },
        { note: 'Doubling up to k = 8 and reading [1][3].', state: '27' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Bellman-Ford style, k rounds',
        idea: 'best[t][v] = cheapest walk of exactly t edges from 1 to v; relax every edge each round.',
        code: java`
long[] round(long[] best, int[][] edges, int n) {
    long[] nb = new long[n + 1];
    java.util.Arrays.fill(nb, Long.MAX_VALUE);
    for (int[] e : edges)
        if (best[e[0]] != Long.MAX_VALUE) nb[e[1]] = Math.min(nb[e[1]], best[e[0]] + e[2]);
    return nb;
}`,
        tc: 'O(k · m)',
        sc: 'O(n)',
        why: '10^9 rounds.',
      },
      {
        level: 'optimal',
        name: 'Min-plus matrix power',
        idea: 'Identity has 0 on the diagonal and infinity elsewhere; multiply with min and +.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long INF = Long.MAX_VALUE;

    static long[][] mul(long[][] A, long[][] B) {
        int n = A.length;
        long[][] C = new long[n][n];
        for (long[] row : C) Arrays.fill(row, INF);
        for (int i = 0; i < n; i++)
            for (int x = 0; x < n; x++) {
                if (A[i][x] == INF) continue;
                for (int j = 0; j < n; j++)
                    if (B[x][j] != INF) C[i][j] = Math.min(C[i][j], A[i][x] + B[x][j]);
            }
        return C;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        long[][] A = new long[n][n];
        for (long[] row : A) Arrays.fill(row, INF);
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken()) - 1, b = Integer.parseInt(st.nextToken()) - 1;
            A[a][b] = Math.min(A[a][b], Long.parseLong(st.nextToken()));
        }
        long[][] R = new long[n][n];
        for (int i = 0; i < n; i++) { Arrays.fill(R[i], INF); R[i][i] = 0; }
        while (k > 0) {
            if ((k & 1) == 1) R = mul(R, A);
            A = mul(A, A);
            k >>= 1;
        }
        System.out.println(R[0][n - 1] == INF ? -1 : R[0][n - 1]);
    }
}`,
        tc: 'O(n³ · log k)',
        sc: 'O(n²)',
        why: 'About 60 matrix products of size 100.',
        gain: 'Any operation pair that distributes like (min, +) can reuse fast exponentiation.',
      },
    ],
    edgeCases: ['Keep only the cheapest of parallel edges.', 'A finite walk costs at most 10^9 · 10^9 = 10^18, so adding two finite values stays below Long.MAX_VALUE.', 'Print −1 when the entry is still infinity.'],
    related: ['cses-1723', 'cses-1671', 'cses-1672', '/t/graphs'],
  },
];
