import { java } from '../../content/util';
import type { Lesson } from './types';

const POW = java`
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

export const MATH_F: Lesson[] = [
  {
    id: 'cses-2210',
    gist: 'Count the black-and-white colourings of an n × n grid (n up to 10^9), where grids that are rotations of each other count once. Answer modulo 10^9 + 7.',
    example: 'n = 4 → 16456',
    intuition:
      'Burnside again, with 4 symmetries: rotations by 0°, 90°, 180° and 270°. Each one splits the cells into cycles, and it fixes 2^(number of cycles) colourings. Rotation 0° leaves all n² cells alone. 180° pairs cells up, leaving the centre alone when n is odd: ⌈n²/2⌉ cycles. 90° and 270° group cells in fours, plus the centre for odd n: ⌈n²/4⌉ cycles. The answer is (2^(n²) + 2 · 2^⌈n²/4⌉ + 2^⌈n²/2⌉) / 4.',
    pattern: { name: 'Burnside on a square', signals: ['Count grids or boards up to rotation', 'Each rotation has a simple cycle count', 'Huge n, so exponents go into fast power'] },
    dryRun: {
      input: 'n = 4',
      steps: [
        { note: '0°: 2^16 = 65536.', state: '' },
        { note: '90° and 270°: 16 / 4 = 4 cycles, 2^4 = 16 each.', state: '' },
        { note: '180°: 8 cycles, 2^8 = 256.', state: '' },
        { note: '(65536 + 32 + 256) / 4.', state: '16456' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Canonical form of every grid',
        idea: 'For each of the 2^(n²) grids, take the smallest of its 4 rotations and count distinct ones.',
        code: java`
int count(int n) {
    java.util.Set<Long> seen = new java.util.HashSet<>();
    for (long g = 0; g < (1L << (n * n)); g++) {
        long best = g, cur = g;
        for (int r = 0; r < 3; r++) {
            long rot = 0;
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if ((cur >> (i * n + j) & 1) == 1) rot |= 1L << (j * n + (n - 1 - i));
            cur = rot;
            best = Math.min(best, cur);
        }
        seen.add(best);
    }
    return seen.size();
}`,
        tc: 'O(2^(n²) · n²)',
        sc: 'O(2^(n²))',
        why: 'Only n ≤ 4 is feasible.',
      },
      {
        level: 'optimal',
        name: 'Burnside formula',
        idea: 'Three fast powers and one inverse of 4.',
        code: java`
import java.util.*;

public class Main {
${POW}

    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        long cells = n * n;
        long all = power(2, cells);
        long quarter = power(2, (cells + 3) / 4);
        long half = power(2, (cells + 1) / 2);
        long sum = (all + 2 * quarter + half) % MOD;
        System.out.println(sum * power(4, MOD - 2) % MOD);
    }
}`,
        tc: 'O(log n)',
        sc: 'O(1)',
        why: 'n² is up to 10^18, which still fits in long.',
        gain: 'Burnside turns a search over 2^(10^18) grids into three powers.',
      },
    ],
    edgeCases: ['(n² + 3) / 4 is ⌈n²/4⌉ for both odd and even n, because n² mod 4 is 0 or 1.', 'n = 1 gives 2.', 'Exponents up to 10^18 are fine for square-and-multiply.'],
    related: ['cses-2209', 'cses-1095', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3396',
    gist: 'For up to 20 numbers n ≤ 10^12, print the smallest prime strictly greater than n.',
    example: '42 → 43, 1337 → 1361',
    intuition:
      'Primes are dense: around 10^12 about one number in 28 is prime, and gaps stay in the hundreds. So just try n + 1, n + 2, … and test each. Trial division up to √n (10^6) is fine for one candidate but adds up. Miller–Rabin is the standard fast test: with the bases 2, 3, 5, 7, 11, 13 it never makes a mistake for numbers below 3.4 · 10^12, and each test is a handful of fast powers.',
    pattern: { name: 'Primality testing (Miller–Rabin)', signals: ['Need to test large numbers for primality', 'Numbers up to 10^12 or 10^18', 'Few queries, small expected gaps'] },
    dryRun: {
      input: 'n = 1337',
      steps: [
        { note: '1338 even, 1339 = 13 · 103, 1340 even, …', state: '' },
        { note: '1359 = 3 · 453, 1360 even.', state: '' },
        { note: '1361 passes every base.', state: '1361' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Trial division up to √x',
        idea: 'Test candidates by dividing by 2, 3, 5, 7, … up to √x.',
        code: java`
boolean isPrime(long x) {
    if (x < 2) return false;
    if (x % 2 == 0) return x == 2;
    for (long d = 3; d * d <= x; d += 2) if (x % d == 0) return false;
    return true;
}`,
        tc: 'O(gap · √n)',
        sc: 'O(1)',
        why: 'Works here, but about 5 · 10^5 divisions for each prime found.',
      },
      {
        level: 'optimal',
        name: 'Miller–Rabin with fixed bases',
        idea: 'Write x − 1 = d · 2^s and check each base; mulmod splits b to avoid overflow.',
        code: java`
import java.util.*;

public class Main {
    static long mulmod(long a, long b, long m) {
        long hi = (a * (b >> 20)) % m;
        return ((hi << 20) % m + a * (b & ((1 << 20) - 1))) % m;
    }

    static long powmod(long a, long e, long m) {
        long r = 1;
        a %= m;
        while (e > 0) {
            if ((e & 1) == 1) r = mulmod(r, a, m);
            a = mulmod(a, a, m);
            e >>= 1;
        }
        return r;
    }

    static boolean isPrime(long x) {
        if (x < 2) return false;
        long[] bases = { 2, 3, 5, 7, 11, 13 };
        for (long p : bases) if (x % p == 0) return x == p;
        long d = x - 1;
        int s = 0;
        while (d % 2 == 0) { d /= 2; s++; }
        for (long a : bases) {
            long y = powmod(a, d, x);
            if (y == 1 || y == x - 1) continue;
            boolean ok = false;
            for (int i = 1; i < s && !ok; i++) {
                y = mulmod(y, y, x);
                if (y == x - 1) ok = true;
            }
            if (!ok) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int t = in.nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long x = in.nextLong() + 1;
            while (!isPrime(x)) x++;
            sb.append(x).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(gap · log n) per query',
        sc: 'O(1)',
        why: 'Each candidate costs about 6 fast powers.',
        gain: 'A few modular powers replace a million divisions.',
      },
    ],
    edgeCases: ['n = 1 → 2, and n = 2 → 3: small primes are caught by the base check.', 'mulmod is safe because numbers stay below 2^40, so each partial product stays below 2^61.', 'These bases are only proven correct up to about 3.4 · 10^12; larger inputs need more bases.'],
    related: ['cses-1713', 'cses-1095', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3397',
    gist: 'Answer queries on permutations of 1..n (n ≤ 20) in lexicographic order: print the k-th permutation, or print the position of a given permutation.',
    example: 'k = 42 for n = 5 → 2 4 5 3 1',
    intuition:
      'Lexicographic order groups permutations by their first element: each choice of first element covers (n − 1)! permutations. So the first element of the k-th permutation is the ((k − 1) / (n − 1)!)-th smallest unused number, and the remainder picks the rest the same way. Going backwards: for each position, count unused numbers smaller than the one placed there and add that count times the factorial of the positions left. This is the factorial number system.',
    pattern: { name: 'Factorial number system (permutation ranking)', signals: ['k-th permutation in sorted order', 'Index of a given permutation', 'n small but n! huge'] },
    dryRun: {
      input: 'n = 5, k = 42',
      steps: [
        { note: 'k − 1 = 41. 4! = 24: 41 / 24 = 1, so the second smallest of {1..5}.', state: '2' },
        { note: 'Remainder 17. 3! = 6: 17 / 6 = 2, third of {1,3,4,5}.', state: '4' },
        { note: 'Remainder 5. 2! = 2: 5 / 2 = 2, third of {1,3,5}.', state: '5' },
        { note: 'Remainder 1. 1! = 1: second of {1,3}, then 1.', state: '2 4 5 3 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Step through next_permutation',
        idea: 'Start from the sorted order and call next permutation k − 1 times.',
        code: java`
void next(int[] a) {
    int i = a.length - 2;
    while (i >= 0 && a[i] > a[i + 1]) i--;
    int j = a.length - 1;
    while (a[j] < a[i]) j--;
    int t = a[i]; a[i] = a[j]; a[j] = t;
    for (int l = i + 1, r = a.length - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
}`,
        tc: 'O(k · n)',
        sc: 'O(n)',
        why: 'k can be 20! ≈ 2.4 · 10^18.',
      },
      {
        level: 'optimal',
        name: 'Factorial digits',
        idea: 'Divide by factorials to pick each element; count smaller unused values to rank.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long[] f = new long[21];
        f[0] = 1;
        for (int i = 1; i <= 20; i++) f[i] = f[i - 1] * i;
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int type = Integer.parseInt(st.nextToken()), n = Integer.parseInt(st.nextToken());
            boolean[] used = new boolean[n + 1];
            if (type == 1) {
                long k = Long.parseLong(st.nextToken()) - 1;
                for (int pos = 0; pos < n; pos++) {
                    long idx = k / f[n - 1 - pos];
                    k %= f[n - 1 - pos];
                    for (int v = 1; v <= n; v++) {
                        if (used[v]) continue;
                        if (idx-- == 0) { used[v] = true; sb.append(v).append(pos == n - 1 ? '\n' : ' '); break; }
                    }
                }
            } else {
                long k = 0;
                for (int pos = 0; pos < n; pos++) {
                    int v = Integer.parseInt(st.nextToken());
                    int smaller = 0;
                    for (int u = 1; u < v; u++) if (!used[u]) smaller++;
                    k += smaller * f[n - 1 - pos];
                    used[v] = true;
                }
                sb.append(k + 1).append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n²) per query',
        sc: 'O(n)',
        why: '400 steps per query.',
        gain: 'Each position is decided in one division instead of walking through permutations.',
      },
    ],
    edgeCases: ['k is 1-based, so subtract 1 before dividing.', '20! = 2 432 902 008 176 640 000 still fits in long.', 'smaller * f[...] is long because f is long.'],
    related: ['cses-3398', 'cses-1622', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-3398',
    gist: 'Apply a permutation p over and over to the sorted array 1..n (n up to 2 · 10^5). After how many rounds is it sorted again? Answer modulo 10^9 + 7.',
    example: 'p = 5 3 2 6 4 1 8 7 → 4',
    intuition:
      'Split the permutation into cycles. Elements of a cycle of length L return to place every L rounds, and never in between. The whole array is sorted when every cycle is back at once, which is the least common multiple of all cycle lengths. That LCM can be astronomically large, so you cannot compute it directly and reduce later. Instead, factor each cycle length, keep the highest power of each prime seen, and multiply those prime powers modulo 10^9 + 7.',
    pattern: { name: 'Cycle decomposition plus LCM by prime powers', signals: ['Repeat a permutation until it returns', 'Answer is an LCM', 'LCM too big, so build it from prime exponents'] },
    dryRun: {
      input: 'p = 5 3 2 6 4 1 8 7',
      steps: [
        { note: 'Cycles: 1→5→4→6→1 (length 4), 2→3→2 (2), 7→8→7 (2).', state: '' },
        { note: 'Prime powers: 4 = 2², 2 = 2¹. Highest power of 2 is 2².', state: '' },
        { note: 'LCM = 4.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate rounds',
        idea: 'Apply p until the array is sorted again.',
        code: java`
long rounds(int[] p) {
    int n = p.length;
    int[] a = new int[n];
    for (int i = 0; i < n; i++) a[i] = i + 1;
    long r = 0;
    while (true) {
        int[] b = new int[n];
        for (int i = 0; i < n; i++) b[p[i] - 1] = a[i];
        a = b;
        r++;
        boolean sorted = true;
        for (int i = 0; i < n; i++) if (a[i] != i + 1) sorted = false;
        if (sorted) return r;
    }
}`,
        tc: 'O(answer · n)',
        sc: 'O(n)',
        why: 'The answer can have hundreds of digits.',
      },
      {
        level: 'optimal',
        name: 'Cycle lengths, prime exponents, product',
        idea: 'Smallest-prime-factor sieve to factor each length; keep max exponents; multiply.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] p = new int[n + 1];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 1; i <= n; i++) p[i] = Integer.parseInt(st.nextToken());
        int[] spf = new int[n + 1];
        for (int i = 2; i <= n; i++)
            if (spf[i] == 0)
                for (int j = i; j <= n; j += i) if (spf[j] == 0) spf[j] = i;
        int[] best = new int[n + 1];
        boolean[] seen = new boolean[n + 1];
        for (int i = 1; i <= n; i++) {
            if (seen[i]) continue;
            int len = 0;
            for (int j = i; !seen[j]; j = p[j]) { seen[j] = true; len++; }
            while (len > 1) {
                int q = spf[len], e = 0;
                while (len % q == 0) { len /= q; e++; }
                best[q] = Math.max(best[q], e);
            }
        }
        long ans = 1;
        for (int q = 2; q <= n; q++)
            for (int e = 0; e < best[q]; e++) ans = ans * q % MOD;
        System.out.println(ans);
    }
}`,
        tc: 'O(n log log n)',
        sc: 'O(n)',
        why: 'One sieve and one pass over the cycles.',
        gain: 'Taking the LCM through prime exponents keeps everything inside long.',
      },
    ],
    edgeCases: ['For the identity permutation every cycle has length 1, so the answer is 1.', 'Never take LCM modulo the prime step by step with gcd; gcd of reduced values is meaningless.', 'Cycle lengths are at most n, so the sieve up to n is enough.'],
    related: ['cses-3397', 'cses-1713', '/t/graphs'],
  },
  {
    id: 'cses-3154',
    gist: 'Solve n linear equations in m unknowns (both up to 500), with all arithmetic modulo the prime 10^9 + 7. Print any solution, or −1 if there is none.',
    example: 'the sample system has the unique solution 2, 10^9 + 6, 3',
    intuition:
      'Gaussian elimination works over any field, and numbers modulo a prime form a field: every non-zero value has an inverse, found with Fermat (a^(p−2)). For each column, find a row with a non-zero entry, swap it up, scale it so the pivot is 1, and clear that column from every other row. When done, a row that reads 0 = non-zero means no solution. Otherwise set every free variable to 0 and read each pivot variable straight from its row.',
    pattern: { name: 'Gaussian elimination modulo a prime', signals: ['System of linear equations', 'Arithmetic modulo a prime (a field)', 'Sizes in the hundreds, so O(n³) fits'] },
    dryRun: {
      input: 'rows (2 0 1 | 7), (1 2 0 | 0), (1 3 1 | 2)',
      steps: [
        { note: 'Column 1: pivot row 1, scale by 1/2, clear rows 2 and 3.', state: '' },
        { note: 'Column 2 and 3 the same way, using inverses modulo p.', state: '' },
        { note: 'Reduced form is the identity, so x is the right-hand side.', state: 'x = (2, p − 1, 3)' },
        { note: 'Check: 1·2 + 2·(−1) = 0 and 2·2 + 3 = 7.', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every assignment',
        idea: 'Only meaningful for a tiny modulus: loop over all values for every unknown.',
        code: java`
boolean solve(long[][] a, long[] x, int i, long mod) {
    int m = x.length;
    if (i == m) {
        for (long[] row : a) {
            long s = 0;
            for (int j = 0; j < m; j++) s = (s + row[j] * x[j]) % mod;
            if (s != row[m] % mod) return false;
        }
        return true;
    }
    for (long v = 0; v < mod; v++) { x[i] = v; if (solve(a, x, i + 1, mod)) return true; }
    return false;
}`,
        tc: 'O(p^m · n · m)',
        sc: 'O(m)',
        why: 'With p = 10^9 + 7 this is hopeless even for one unknown.',
      },
      {
        level: 'optimal',
        name: 'Reduced row echelon form',
        idea: 'Eliminate column by column, check for 0 = non-zero, set free variables to 0.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${POW}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        long[][] a = new long[n][m + 1];
        for (int i = 0; i < n; i++) {
            st = new StringTokenizer(br.readLine());
            for (int j = 0; j <= m; j++) a[i][j] = Long.parseLong(st.nextToken());
        }
        int[] pivotCol = new int[n];
        int row = 0;
        for (int col = 0; col < m && row < n; col++) {
            int sel = -1;
            for (int i = row; i < n; i++) if (a[i][col] != 0) { sel = i; break; }
            if (sel == -1) continue;
            long[] tmp = a[sel]; a[sel] = a[row]; a[row] = tmp;
            long inv = power(a[row][col], MOD - 2);
            for (int j = col; j <= m; j++) a[row][j] = a[row][j] * inv % MOD;
            for (int i = 0; i < n; i++) {
                if (i == row || a[i][col] == 0) continue;
                long f = a[i][col];
                for (int j = col; j <= m; j++) a[i][j] = ((a[i][j] - f * a[row][j]) % MOD + MOD) % MOD;
            }
            pivotCol[row++] = col;
        }
        for (int i = row; i < n; i++)
            if (a[i][m] != 0) { System.out.println(-1); return; }
        long[] x = new long[m];
        for (int i = 0; i < row; i++) x[pivotCol[i]] = a[i][m];
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < m; j++) sb.append(x[j]).append(j == m - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n · m · min(n, m))',
        sc: 'O(n · m)',
        why: 'About 10^8 multiply-and-mod steps at the largest size.',
        gain: 'Modular inverses make division exact, so there is no rounding error at all.',
      },
    ],
    edgeCases: ['A row of all-zero coefficients with a non-zero constant makes the system impossible.', 'Free variables can take any value; 0 is the simplest choice.', 'Skip rows whose entry in the pivot column is already 0 to save time.'],
    related: ['cses-1095', 'cses-1723', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3355',
    gist: 'Write each n (up to 10^7, total of all n at most 10^7) as a sum of four squares a² + b² + c² + d². Any valid answer is accepted.',
    example: '5 = 0² + 0² + 1² + 2²',
    intuition:
      'Lagrange proved every non-negative integer is a sum of four squares, so a search always succeeds. Make the search fast by precomputing, for every number up to the largest n, one way to write it as c² + d² (or none). Then try small a and b: the first time n − a² − b² is a sum of two squares, you are done. Most numbers are already a sum of three squares, so the search ends after a few steps.',
    pattern: { name: 'Precompute a smaller sub-answer, then search briefly', signals: ['Existence is guaranteed by a theorem', 'Combine two "sum of two squares" pieces', 'Total input size is bounded, so a table up to max n is affordable'] },
    dryRun: {
      input: 'n = 30',
      steps: [
        { note: 'a = 0, b = 0: is 30 = c² + d²? No.', state: '' },
        { note: 'a = 0, b = 1: 29 = 2² + 5². Yes.', state: '' },
        { note: 'Print 0 1 2 5: 0 + 1 + 4 + 25 = 30.', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Three nested loops',
        idea: 'Loop a, b, c and check whether the remainder is a perfect square.',
        code: java`
long[] four(long n) {
    for (long a = 0; a * a <= n; a++)
        for (long b = 0; a * a + b * b <= n; b++)
            for (long c = 0; a * a + b * b + c * c <= n; c++) {
                long r = n - a * a - b * b - c * c;
                long d = (long) Math.sqrt(r);
                while (d * d > r) d--;
                while ((d + 1) * (d + 1) <= r) d++;
                if (d * d == r) return new long[] { a, b, c, d };
            }
    return null;
}`,
        tc: 'O(n^1.5) worst case',
        sc: 'O(1)',
        why: 'Usually quick, but with no table each check costs a square root and the loops can run long.',
      },
      {
        level: 'optimal',
        name: 'Two-square table plus a short search',
        idea: 'rep[x] = smallest c with x = c² + d²; search a, b until rep[n − a² − b²] exists.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        int[] qs = new int[t];
        int max = 0;
        for (int i = 0; i < t; i++) { qs[i] = Integer.parseInt(br.readLine().trim()); max = Math.max(max, qs[i]); }
        int[] rep = new int[max + 1];
        Arrays.fill(rep, -1);
        for (int c = 0; c * c <= max; c++)
            for (int d = c; c * c + d * d <= max; d++)
                if (rep[c * c + d * d] < 0) rep[c * c + d * d] = c;
        StringBuilder sb = new StringBuilder();
        for (int n : qs) {
            boolean done = false;
            for (int a = 0; a * a <= n && !done; a++)
                for (int b = 0; a * a + b * b <= n && !done; b++) {
                    int r = n - a * a - b * b;
                    if (rep[r] < 0) continue;
                    int c = rep[r];
                    int d = (int) Math.round(Math.sqrt(r - c * c));
                    sb.append(a).append(' ').append(b).append(' ').append(c).append(' ').append(d).append('\n');
                    done = true;
                }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(max n) to build, then a few steps per query',
        sc: 'O(max n)',
        why: 'The table holds about 3 · 10^6 sums of two squares; numbers of the form 4^k(8m + 7) need a ≥ 1, which is found quickly.',
        gain: 'The table answers the inner two-square question in O(1).',
      },
    ],
    edgeCases: ['n = 0 is 0 0 0 0.', 'Any valid quadruple is accepted, so the sample output may differ from yours.', 'Math.round(Math.sqrt(...)) is exact here because the value is a perfect square below 10^7.'],
    related: ['cses-3406', 'cses-1713', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3406',
    gist: 'Find the fewest triangle numbers (1, 3, 6, 10, …) that add up to n, for n up to 10^12.',
    example: '42 = 21 + 21 → 2; 1337 → 3',
    intuition:
      'Gauss proved every positive integer is a sum of at most three triangle numbers, so the answer is 1, 2 or 3. It is 1 if n itself is triangular: 8n + 1 must be a perfect square. It is 2 if n = T_i + T_j for some i ≤ j. There are only about √(2n) ≈ 1.4 · 10^6 triangle numbers up to 10^12, so a two-pointer sweep, one from the smallest and one from the largest, checks all pairs in linear time. Otherwise it is 3.',
    pattern: { name: 'Use a theorem to bound the answer, then check the small cases', signals: ['Minimum count of special numbers summing to n', 'A classical result caps the count', 'Check 1 and 2 directly'] },
    dryRun: {
      input: 'n = 42',
      steps: [
        { note: '8 · 42 + 1 = 337, not a square, so not 1.', state: '' },
        { note: 'Two pointers over 1, 3, 6, 10, 15, 21, 28, 36: 21 + 21 = 42.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Coin-change DP',
        idea: 'dp[x] = fewest triangle numbers summing to x, over all triangle numbers ≤ x.',
        code: java`
int minTri(int n) {
    int[] dp = new int[n + 1];
    java.util.Arrays.fill(dp, Integer.MAX_VALUE);
    dp[0] = 0;
    for (int x = 1; x <= n; x++)
        for (int k = 1; k * (k + 1) / 2 <= x; k++)
            dp[x] = Math.min(dp[x], dp[x - k * (k + 1) / 2] + 1);
    return dp[n];
}`,
        tc: 'O(n √n)',
        sc: 'O(n)',
        why: 'n up to 10^12.',
      },
      {
        level: 'optimal',
        name: 'Check 1, then pairs with two pointers, else 3',
        idea: 'Perfect-square test for 1; sweep i up and j down for 2.',
        code: java`
import java.util.*;

public class Main {
    static boolean isSquare(long x) {
        long r = (long) Math.sqrt((double) x);
        while (r * r > x) r--;
        while ((r + 1) * (r + 1) <= x) r++;
        return r * r == x;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int t = in.nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long n = in.nextLong();
            int ans = 3;
            if (isSquare(8 * n + 1)) ans = 1;
            else {
                long i = 1, j = (long) Math.sqrt(2.0 * n) + 1;
                while (j * (j + 1) / 2 > n) j--;
                while (i <= j) {
                    long s = i * (i + 1) / 2 + j * (j + 1) / 2;
                    if (s == n) { ans = 2; break; }
                    if (s < n) i++; else j--;
                }
            }
            sb.append(ans).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(√n) per query',
        sc: 'O(1)',
        why: 'About 1.4 million steps for n = 10^12.',
        gain: 'Gauss’s theorem removes any search beyond pairs.',
      },
    ],
    edgeCases: ['n = 2 = 1 + 1 needs both pointers on the same triangle number, so allow i = j.', 'Fix floating-point square roots with the two while loops.', 'Triangle numbers here start at 1; 0 is not allowed.'],
    related: ['cses-3355', 'cses-1640', '/t/two-pointers'],
  },
];
