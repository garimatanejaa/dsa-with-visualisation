import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }`;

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

export const MATH_B: Lesson[] = [
  {
    id: 'cses-2185',
    gist: 'Given n up to 10^18 and up to 20 distinct primes, count the integers from 1 to n divisible by at least one of the primes.',
    example: 'n = 20, primes 2 and 5 → 10 + 4 − 2 = 12',
    intuition:
      'Multiples of 2 number floor(n / 2), multiples of 5 number floor(n / 5), but multiples of 10 were counted twice. Inclusion-exclusion fixes this in general: over every non-empty subset of primes, add floor(n / product) when the subset has odd size and subtract it when even. With 20 primes there are about 10^6 subsets, which is fine. The only trap is overflow: a product can pass 10^18, and once it is larger than n it contributes 0, so stop multiplying.',
    pattern: { name: 'Inclusion-exclusion over subsets', signals: ['"Divisible by at least one of"', 'Few base items (k ≤ 20)', 'Overlaps are intersections that are easy to count'] },
    dryRun: {
      input: 'n = 20, primes {2, 5}',
      steps: [
        { note: '{2}: odd size, add 20 / 2.', state: '+10' },
        { note: '{5}: odd size, add 20 / 5.', state: '+4, total 14' },
        { note: '{2, 5}: even size, subtract 20 / 10.', state: '−2, total 12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Test every number',
        idea: 'For each i from 1 to n, check divisibility by any prime.',
        code: java`
long count(long n, long[] p) {
    long c = 0;
    for (long i = 1; i <= n; i++)
        for (long q : p) if (i % q == 0) { c++; break; }
    return c;
}`,
        tc: 'O(n · k)',
        sc: 'O(1)',
        why: 'n = 10^18 cannot be looped over.',
      },
      {
        level: 'optimal',
        name: 'Inclusion-exclusion with overflow guard',
        idea: 'For each subset mask, multiply its primes (stop when the product exceeds n) and add or subtract n / product by parity.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        long n = Long.parseLong(st.nextToken());
        int k = Integer.parseInt(st.nextToken());
        long[] p = new long[k];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < k; i++) p[i] = Long.parseLong(st.nextToken());
        long total = 0;
        for (int mask = 1; mask < (1 << k); mask++) {
            long prod = 1;
            boolean tooBig = false;
            for (int i = 0; i < k && !tooBig; i++)
                if ((mask >> i & 1) == 1) {
                    if (prod > n / p[i]) tooBig = true;
                    else prod *= p[i];
                }
            if (tooBig) continue;
            if (Integer.bitCount(mask) % 2 == 1) total += n / prod;
            else total -= n / prod;
        }
        System.out.println(total);
    }
}`,
        tc: 'O(2^k · k)',
        sc: 'O(k)',
        why: 'About 2·10^7 steps for k = 20.',
        gain: 'Each overlap is counted with one division instead of walking the numbers.',
      },
    ],
    edgeCases: ['Check prod > n / p before multiplying; prod · p can overflow long.', 'A product larger than n contributes 0, so skipping it is correct.', 'n itself can be one of the primes.'],
    related: ['cses-2417', 'cses-1713', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-2417',
    gist: 'Given up to 10^5 numbers up to 10^6, count the pairs whose gcd is 1.',
    example: '5 4 20 1 16 17 5 15 → 19 coprime pairs',
    intuition:
      'Count the opposite: pairs that share a factor, using inclusion-exclusion over common divisors. Let cnt[d] be how many numbers are divisible by d; then C(cnt[d], 2) pairs share the divisor d. Adding these for every d overcounts pairs with several common primes, and the Möbius function μ is exactly the sign that fixes it: coprime pairs = Σ μ(d) · C(cnt[d], 2) over all d. μ(1) = 1 gives all pairs, μ(prime) = −1 removes pairs sharing that prime, μ(pq) = +1 adds back pairs sharing both, and μ(d) = 0 when d has a squared prime.',
    pattern: { name: 'Möbius inversion over common divisors', signals: ['Count pairs with gcd = 1 (or gcd = g)', 'Values bounded (≤ 10^6)', '"Divisible by d" counts are easy with a harmonic sieve'] },
    dryRun: {
      input: '5 4 20 1 16 17 5 15',
      steps: [
        { note: 'd = 1: all 8 numbers, μ = 1.', state: '+C(8,2) = +28' },
        { note: 'd = 2: 4, 20, 16, μ = −1.', state: '−3, total 25' },
        { note: 'd = 5: 5, 20, 5, 15, μ = −1.', state: '−6, total 19' },
        { note: 'd = 10: only 20; d = 4: μ = 0; others have cnt ≤ 1.', state: 'answer 19' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check all pairs',
        idea: 'Compute gcd for every pair.',
        code: java`
long count(int[] x) {
    long c = 0;
    for (int i = 0; i < x.length; i++)
        for (int j = i + 1; j < x.length; j++) if (gcd(x[i], x[j]) == 1) c++;
    return c;
}`,
        tc: 'O(n² log V)',
        sc: 'O(1)',
        why: '5·10^9 gcds for n = 10^5.',
      },
      {
        level: 'optimal',
        name: 'Möbius sieve + multiples count',
        idea: 'Sieve μ(d) up to 10^6, count multiples of each d, sum μ(d) · cnt(cnt − 1) / 2.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        final int MAX = 1_000_000;
        int[] freq = new int[MAX + 1];
        for (int i = 0; i < n; i++) freq[nextInt()]++;
        int[] mu = new int[MAX + 1];
        boolean[] composite = new boolean[MAX + 1];
        int[] primes = new int[80000];
        int pc = 0;
        mu[1] = 1;
        for (int i = 2; i <= MAX; i++) {
            if (!composite[i]) { primes[pc++] = i; mu[i] = -1; }
            for (int j = 0; j < pc && (long) i * primes[j] <= MAX; j++) {
                int m = i * primes[j];
                composite[m] = true;
                if (i % primes[j] == 0) { mu[m] = 0; break; }
                mu[m] = -mu[i];
            }
        }
        long total = 0;
        for (int d = 1; d <= MAX; d++) {
            if (mu[d] == 0) continue;
            long c = 0;
            for (int m = d; m <= MAX; m += d) c += freq[m];
            total += mu[d] * (c * (c - 1) / 2);
        }
        System.out.println(total);
    }
}`,
        tc: 'O(V log V)',
        sc: 'O(V)',
        why: 'A linear sieve plus about 1.4·10^7 multiple steps.',
        gain: 'Pairs are counted by shared divisor in bulk; Möbius signs make each pair count exactly once.',
      },
    ],
    edgeCases: ['1 is coprime with everything, including another 1.', 'Equal numbers greater than 1 are never coprime.', 'The answer can reach about 5·10^9: use long.'],
    related: ['cses-1081', 'cses-2185', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1079',
    gist: 'Answer up to 10^5 questions "what is C(a, b) modulo 10^9 + 7?" with a up to 10^6.',
    example: 'C(5, 3) = 10, C(9, 5) = 126',
    intuition:
      'C(a, b) = a! / (b! · (a − b)!). Division is not allowed directly under a modulus, but multiplying by an inverse is. Because the modulus p is prime, the inverse of x is x^(p−2) (Fermat). Precompute fact[i] for all i up to 10^6, then invFact[MAX] with one fast power, and walk down with invFact[i − 1] = invFact[i] · i. After that every query is two multiplications.',
    pattern: { name: 'Factorials and inverse factorials modulo a prime', signals: ['Many binomial coefficients', 'Prime modulus', 'Arguments up to about 10^6'] },
    dryRun: {
      input: 'C(5, 3)',
      steps: [
        { note: 'fact[5] = 120, fact[3] = 6, fact[2] = 2.', state: '' },
        { note: 'invFact[3] · invFact[2] stands for 1 / 12.', state: '' },
        { note: '120 · (1 / 12) modulo p.', state: '10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Pascal\'s triangle',
        idea: 'C(a, b) = C(a−1, b−1) + C(a−1, b), filled as a table.',
        code: java`
long[][] pascal(int N, long mod) {
    long[][] c = new long[N + 1][N + 1];
    for (int a = 0; a <= N; a++) {
        c[a][0] = 1;
        for (int b = 1; b <= a; b++) c[a][b] = (c[a - 1][b - 1] + c[a - 1][b]) % mod;
    }
    return c;
}`,
        tc: 'O(N²)',
        sc: 'O(N²)',
        why: '10^12 cells for N = 10^6.',
      },
      {
        level: 'optimal',
        name: 'fact[] and invFact[]',
        idea: 'C(a, b) = fact[a] · invFact[b] · invFact[a − b] mod p.',
        code: java`
import java.io.*;

public class Main {
${READER}
${POWER}

    public static void main(String[] args) throws IOException {
        final int MAX = 1_000_000;
        long[] fact = new long[MAX + 1], inv = new long[MAX + 1];
        fact[0] = 1;
        for (int i = 1; i <= MAX; i++) fact[i] = fact[i - 1] * i % MOD;
        inv[MAX] = power(fact[MAX], MOD - 2);
        for (int i = MAX; i > 0; i--) inv[i - 1] = inv[i] * i % MOD;
        int n = nextInt();
        StringBuilder sb = new StringBuilder();
        while (n-- > 0) {
            int a = nextInt(), b = nextInt();
            sb.append(fact[a] * inv[b] % MOD * inv[a - b] % MOD).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(MAX + n)',
        sc: 'O(MAX)',
        why: 'One pass up, one fast power, one pass down.',
        gain: 'A single modular inverse is spread over all factorials by walking down.',
      },
    ],
    edgeCases: ['C(a, 0) = C(a, a) = 1.', 'Multiply in two steps and reduce between them to stay below about 10^18.', 'This needs a prime modulus; for a composite one Fermat\'s inverse does not apply.'],
    related: ['cses-1716', 'cses-1715', 'cses-1095', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1715',
    gist: 'Count the distinct strings you can make by rearranging the letters of a given string (length up to 10^6), modulo 10^9 + 7.',
    example: 'aabac → 5! / (3! · 1! · 1!) = 20',
    intuition:
      'If all letters were different there would be n! orderings. Swapping two equal letters gives the same string, so each distinct string was counted once for every way to permute its equal letters among themselves. Divide by cnt[c]! for each letter: answer = n! / Π cnt[c]!. Use modular inverses for the division.',
    pattern: { name: 'Multinomial coefficient', signals: ['Count distinct arrangements with repeated items', 'Large n, answer modulo a prime'] },
    dryRun: {
      input: 'aabac',
      steps: [
        { note: 'Letter counts.', state: 'a = 3, b = 1, c = 1' },
        { note: 'n! = 5!.', state: '120' },
        { note: 'Divide by 3! · 1! · 1!.', state: '120 / 6 = 20' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Generate all permutations',
        idea: 'Produce every arrangement and store them in a set.',
        code: java`
void gen(char[] s, int i, java.util.Set<String> seen) {
    if (i == s.length) { seen.add(new String(s)); return; }
    for (int j = i; j < s.length; j++) { swap(s, i, j); gen(s, i + 1, seen); swap(s, i, j); }
}`,
        tc: 'O(n! · n)',
        sc: 'O(n! · n)',
        why: 'Only works for about 10 letters.',
      },
      {
        level: 'optimal',
        name: 'n! divided by each letter\'s count factorial',
        idea: 'Precompute factorials up to n and multiply by the inverse factorial of each count.',
        code: java`
import java.io.*;

public class Main {
${POWER}

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        int[] cnt = new int[26];
        for (int i = 0; i < n; i++) cnt[s.charAt(i) - 'a']++;
        long[] fact = new long[n + 1];
        fact[0] = 1;
        for (int i = 1; i <= n; i++) fact[i] = fact[i - 1] * i % MOD;
        long ans = fact[n];
        for (int c : cnt) ans = ans * power(fact[c], MOD - 2) % MOD;
        System.out.println(ans);
    }
}`,
        tc: 'O(n + 26 log p)',
        sc: 'O(n)',
        why: 'One factorial pass and 26 inverses.',
        gain: 'Counting replaces listing, and equal letters are divided out at once.',
      },
    ],
    edgeCases: ['All letters equal gives 1.', 'All letters different gives n!.', 'Read the string with a BufferedReader; it can be 10^6 characters.'],
    related: ['cses-1079', 'cses-1622', 'cses-1716', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-1716',
    gist: 'Count the ways to hand out m identical apples to n children (a child may get none), modulo 10^9 + 7.',
    example: '3 children, 2 apples → 6 ways',
    intuition:
      'Picture the m apples in a row and n − 1 dividers that split them into n groups. Every distribution is one arrangement of m apples and n − 1 dividers, so the count is the number of ways to choose which of the n + m − 1 positions are apples: C(n + m − 1, m). This is "stars and bars".',
    pattern: { name: 'Stars and bars', signals: ['Identical items into distinct boxes', 'Boxes may be empty', 'Count, do not list'] },
    dryRun: {
      input: 'n = 3, m = 2',
      steps: [
        { note: 'Positions: 2 apples + 2 dividers = 4.', state: '' },
        { note: 'Choose the 2 apple positions.', state: 'C(4, 2) = 6' },
        { note: 'For example **|| = (2,0,0) and *|*| = (1,1,0).', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DP over children',
        idea: 'ways[i][j] = ways to give j apples to the first i children = Σ ways[i−1][j−t] over t.',
        code: java`
long ways(int n, int m, long mod) {
    long[] w = new long[m + 1];
    w[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++) w[j] = (w[j] + w[j - 1]) % mod; // prefix-sum form
    return w[m];
}`,
        tc: 'O(n · m)',
        sc: 'O(m)',
        why: '10^12 steps for n = m = 10^6.',
      },
      {
        level: 'optimal',
        name: 'C(n + m − 1, m) with factorials',
        idea: 'Factorials up to n + m − 1 and two inverses.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${POWER}

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int top = n + m - 1;
        long[] fact = new long[top + 1];
        fact[0] = 1;
        for (int i = 1; i <= top; i++) fact[i] = fact[i - 1] * i % MOD;
        long ans = fact[top] * power(fact[m], MOD - 2) % MOD * power(fact[n - 1], MOD - 2) % MOD;
        System.out.println(ans);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'A factorial pass of about 2·10^6.',
        gain: 'A clever picture turns the DP into one binomial coefficient.',
      },
    ],
    edgeCases: ['n = 1: one way, the only child gets everything.', 'n + m − 1 can reach 2·10^6, so size the factorial array for that.', 'If every child had to get at least one apple, it would be C(m − 1, n − 1) instead.'],
    related: ['cses-1079', 'cses-1715', 'cses-1633', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1717',
    gist: 'n children each bring a gift. Count the ways to give each child a gift brought by someone else (modulo 10^9 + 7).',
    example: 'n = 4 → 9 ways',
    intuition:
      'This is counting derangements: permutations with no fixed point. Look at who gets child 1\'s gift, say child k (n − 1 choices). Either k gets child 1\'s gift in return, leaving n − 2 children to derange: D(n − 2). Or k does not, and then k behaves like a child who must not get "their own" gift (gift 1), which leaves a derangement of n − 1: D(n − 1). So D(n) = (n − 1)(D(n − 1) + D(n − 2)), with D(1) = 0 and D(2) = 1.',
    pattern: { name: 'Derangement recurrence', signals: ['Nobody may get their own item', 'Count permutations with no fixed points', 'Linear DP with a two-term recurrence'] },
    dryRun: {
      input: 'n = 4',
      steps: [
        { note: 'D(1) = 0, D(2) = 1.', state: '' },
        { note: 'D(3) = 2 · (1 + 0).', state: '2' },
        { note: 'D(4) = 3 · (2 + 1).', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every permutation',
        idea: 'Generate permutations and count those with no p[i] = i.',
        code: java`
int count(int[] p, int i, boolean[] used) {
    if (i == p.length) return 1;
    int c = 0;
    for (int g = 0; g < p.length; g++)
        if (!used[g] && g != i) { used[g] = true; c += count(p, i + 1, used); used[g] = false; }
    return c;
}`,
        tc: 'O(n!)',
        sc: 'O(n)',
        why: 'Only works for about 10 children.',
      },
      {
        level: 'optimal',
        name: 'Recurrence D(n) = (n − 1)(D(n − 1) + D(n − 2))',
        idea: 'Iterate from 3 to n keeping the last two values.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        final long MOD = 1_000_000_007L;
        long a = 0, b = 1; // D(1), D(2)
        if (n == 1) { System.out.println(0); return; }
        for (int i = 3; i <= n; i++) {
            long c = (i - 1) * ((a + b) % MOD) % MOD;
            a = b;
            b = c;
        }
        System.out.println(b);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'One loop up to 10^6.',
        gain: 'Splitting on whether the swap is mutual reduces the count to two smaller cases.',
      },
    ],
    edgeCases: ['n = 1 has no valid way: print 0.', 'n = 2 has exactly one way: swap.', 'The ratio D(n) / n! tends to 1/e, a nice check for intuition.'],
    related: ['cses-1716', 'cses-1079', '/t/dynamic-programming'],
  },
];
