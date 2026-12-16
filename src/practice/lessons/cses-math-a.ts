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

export const MATH_A: Lesson[] = [
  {
    id: 'cses-1095',
    gist: 'For many pairs (a, b), compute a^b modulo 10^9 + 7, with b up to 10^9.',
    example: '3^4 = 81, 2^8 = 256',
    intuition:
      'Multiplying a by itself b times is a billion steps. But a^b can be built from squares: a^8 = ((a²)²)². Write b in binary; each bit says whether to include a^(2^i). Walk the bits from the lowest, squaring the base each step and multiplying it into the answer when the bit is 1. That takes about 30 steps for b up to 10^9. Take the remainder after every multiplication so numbers never overflow.',
    pattern: { name: 'Fast exponentiation (binary exponentiation)', signals: ['Huge exponent', 'Answer modulo a number', 'Repeated multiplication of the same thing (numbers or matrices)'] },
    dryRun: {
      input: 'a = 3, b = 4 (binary 100)',
      steps: [
        { note: 'Start: result = 1, base = 3.', state: '' },
        { note: 'Bit 0 is 0: skip; square base.', state: 'base = 9' },
        { note: 'Bit 1 is 0: skip; square base.', state: 'base = 81' },
        { note: 'Bit 2 is 1: result × base.', state: 'result = 81' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Multiply b times',
        idea: 'result = result · a mod p, repeated b times.',
        code: java`
long power(long a, long b, long p) {
    long r = 1 % p;
    for (long i = 0; i < b; i++) r = r * a % p;
    return r;
}`,
        tc: 'O(b) per pair',
        sc: 'O(1)',
        why: 'b = 10^9 for 2·10^5 pairs is hopeless.',
      },
      {
        level: 'optimal',
        name: 'Square and multiply',
        idea: 'Process b bit by bit: square the base every step, multiply into the result when the bit is set.',
        code: java`
import java.io.*;

public class Main {
${READER}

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
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        StringBuilder sb = new StringBuilder();
        while (n-- > 0) {
            long a = nextInt(), b = nextInt();
            sb.append(power(a, b)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(log b) per pair',
        sc: 'O(1)',
        why: 'About 30 squarings per pair.',
        gain: 'Each step doubles the exponent covered, so the work is the number of bits, not the size of b.',
      },
    ],
    edgeCases: ['0^0 is defined as 1; the loop gives 1 because b = 0 never multiplies.', 'a = 0 with b > 0 gives 0.', 'Products of two values below 10^9 + 7 fit in long (about 10^18).'],
    related: ['cses-1712', 'cses-2182', 'cses-1722', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-1712',
    gist: 'For many triples (a, b, c), compute a^(b^c) modulo 10^9 + 7. All three can be up to 10^9.',
    example: '3^(7^1) = 3^7 = 2187',
    intuition:
      'b^c is astronomically large, so you cannot compute it exactly. Fermat\'s little theorem helps: for a prime p and a not divisible by p, a^(p−1) = 1 (mod p). So the exponent only matters modulo p − 1. Compute e = b^c mod (p − 1) with fast power, then a^e mod p. The one trap is a = 0: there the reduction is wrong, because 0^(huge) is 0 even if e happens to be 0. Handle it directly: 0^(b^c) is 1 only when b^c = 0, which means b = 0 and c > 0.',
    pattern: { name: 'Reduce the exponent modulo p − 1 (Fermat)', signals: ['Exponent itself is a power', 'Modulus is prime', 'Base and modulus are coprime (watch the zero case)'] },
    dryRun: {
      input: 'a = 15, b = 2, c = 2',
      steps: [
        { note: 'e = 2^2 mod (10^9 + 6).', state: 'e = 4' },
        { note: '15^4 mod p.', state: '50625' },
        { note: 'For a = 0, b = 0, c = 3: b^c = 0, so 0^0.', state: '1' },
        { note: 'For a = 0, b = 10^9 + 6, c = 1: e would be 0, but the true exponent is positive.', state: '0, handled by the special case' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compute b^c first',
        idea: 'Use BigInteger for b^c, then fast power.',
        code: java`
java.math.BigInteger e = java.math.BigInteger.valueOf(b).pow((int) c);
// e has up to c · 30 bits: billions of bits for c = 10^9`,
        tc: 'Too large to store',
        sc: 'O(c log b) bits',
        why: 'b^c can have billions of digits.',
      },
      {
        level: 'optimal',
        name: 'Fermat: exponent modulo p − 1',
        idea: 'e = b^c mod (p − 1); answer a^e mod p, with a = 0 handled separately.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static final long MOD = 1_000_000_007L;

    static long power(long a, long b, long m) {
        long r = 1 % m;
        a %= m;
        while (b > 0) {
            if ((b & 1) == 1) r = r * a % m;
            a = a * a % m;
            b >>= 1;
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        StringBuilder sb = new StringBuilder();
        while (n-- > 0) {
            long a = nextInt(), b = nextInt(), c = nextInt();
            long ans;
            if (a == 0) ans = (b == 0 && c > 0) ? 1 : 0;
            else ans = power(a, power(b, c, MOD - 1), MOD);
            sb.append(ans).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(log b + log c) per triple',
        sc: 'O(1)',
        why: 'Two fast powers of about 30 steps each.',
        gain: 'Fermat lets you shrink a giant exponent to below p − 1 without changing the answer.',
      },
    ],
    edgeCases: ['Reduce modulo p − 1, not p.', 'a = 0 is the only base divisible by p here (a ≤ 10^9 < p).', 'b = 0 and c = 0 gives b^c = 1 (0^0 = 1), so a^1 = a.'],
    related: ['cses-1095', 'cses-2182', 'cses-1079', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-1713',
    gist: 'For each of many numbers x up to 10^6, print how many positive divisors x has.',
    example: '18 has divisors 1, 2, 3, 6, 9, 18 → 6',
    intuition:
      'Testing every number up to x is too slow for many queries. Testing up to √x is fine for one number but adds up. Since every x is at most 10^6, precompute the answer for all of them at once: for every d from 1 to 10^6, add 1 to every multiple of d. That is 10^6 · (1 + 1/2 + 1/3 + …) ≈ 1.4 · 10^7 steps, and then each query is a lookup.',
    pattern: { name: 'Divisor sieve (harmonic series)', signals: ['Many queries about divisors', 'Values bounded (around 10^6)', 'Precompute once, answer in O(1)'] },
    dryRun: {
      input: 'x = 18',
      steps: [
        { note: 'd = 1 marks 18.', state: 'cnt[18] = 1' },
        { note: 'd = 2, 3, 6, 9 mark 18 as a multiple.', state: 'cnt[18] = 5' },
        { note: 'd = 18 marks itself.', state: 'cnt[18] = 6' },
        { note: 'Other d (4, 5, 7, …) skip 18.', state: 'answer 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every number up to x',
        idea: 'Count d from 1 to x with x % d == 0.',
        code: java`
int divisors(int x) {
    int c = 0;
    for (int d = 1; d <= x; d++) if (x % d == 0) c++;
    return c;
}`,
        tc: 'O(x) per query',
        sc: 'O(1)',
        why: '10^5 queries × 10^6.',
      },
      {
        level: 'better',
        name: 'Pairs up to √x',
        idea: 'Divisors come in pairs d and x / d, so stop at √x.',
        code: java`
int divisors(int x) {
    int c = 0;
    for (int d = 1; (long) d * d <= x; d++)
        if (x % d == 0) c += (d * d == x) ? 1 : 2;
    return c;
}`,
        tc: 'O(√x) per query',
        sc: 'O(1)',
        why: 'About 10^8 steps in the worst case: borderline.',
        gain: 'Each divisor below √x reveals its partner.',
      },
      {
        level: 'optimal',
        name: 'Sieve over multiples',
        idea: 'For each d, add 1 to cnt of every multiple of d up to 10^6.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        final int MAX = 1_000_000;
        int[] cnt = new int[MAX + 1];
        for (int d = 1; d <= MAX; d++)
            for (int m = d; m <= MAX; m += d) cnt[m]++;
        int n = nextInt();
        StringBuilder sb = new StringBuilder();
        while (n-- > 0) sb.append(cnt[nextInt()]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(MAX log MAX + n)',
        sc: 'O(MAX)',
        why: 'About 1.4·10^7 additions once.',
        gain: 'Work is shared across all queries instead of repeated for each one.',
      },
    ],
    edgeCases: ['x = 1 has exactly 1 divisor.', 'Perfect squares have an odd number of divisors.', 'A prime has exactly 2.'],
    related: ['cses-1081', 'cses-2182', 'cses-1082', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1081',
    gist: 'From an array of numbers up to 10^6, choose two elements so that their greatest common divisor is as large as possible. Print that gcd.',
    example: '3 14 15 7 9 → gcd(14, 7) = 7',
    intuition:
      'Checking all pairs is n² gcds. Turn it around: instead of asking "what is the gcd of this pair?", ask "is g a common divisor of at least two elements?". That is true exactly when at least two array values are multiples of g. Count how many times each value appears, then try g from the largest possible value down, counting array values among the multiples of g. The first g with a count of at least 2 is the answer.',
    pattern: { name: 'Iterate the answer, count multiples (harmonic sieve)', signals: ['Values bounded (≤ 10^6)', 'Answer is a divisor', 'Pairs are too many to try'] },
    dryRun: {
      input: '3 14 15 7 9',
      steps: [
        { note: 'g = 15: multiples present: 15.', state: 'count 1' },
        { note: 'g = 14: multiples present: 14.', state: 'count 1' },
        { note: 'g = 9, 8: count at most 1.', state: '' },
        { note: 'g = 7: multiples present: 7, 14.', state: 'count 2 → answer 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Compute gcd for every pair and keep the largest.',
        code: java`
int best(int[] x) {
    int b = 0;
    for (int i = 0; i < x.length; i++)
        for (int j = i + 1; j < x.length; j++) b = Math.max(b, gcd(x[i], x[j]));
    return b;
}`,
        tc: 'O(n² log V)',
        sc: 'O(1)',
        why: '2·10^10 gcds for n = 2·10^5.',
      },
      {
        level: 'optimal',
        name: 'Count multiples of each g, from the top',
        idea: 'cnt[v] = how often v appears. For g from max down, sum cnt over multiples of g; stop at the first sum ≥ 2.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        final int MAX = 1_000_000;
        int[] cnt = new int[MAX + 1];
        for (int i = 0; i < n; i++) cnt[nextInt()]++;
        for (int g = MAX; g >= 1; g--) {
            int c = 0;
            for (int m = g; m <= MAX && c < 2; m += g) c += cnt[m];
            if (c >= 2) { System.out.println(g); return; }
        }
    }
}`,
        tc: 'O(V log V)',
        sc: 'O(V)',
        why: 'The multiples loops add up to about 1.4·10^7 steps.',
        gain: 'You test about 10^6 candidate answers cheaply instead of 2·10^10 pairs.',
      },
    ],
    edgeCases: ['Two equal values: the gcd is the value itself (count reaches 2 at g = value).', 'g = 1 always works since n ≥ 2, so the loop always prints.', 'Stop counting at 2 to save time.'],
    related: ['cses-1713', 'cses-2417', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1082',
    gist: 'Let σ(i) be the sum of the divisors of i. For n up to 10^12, compute σ(1) + σ(2) + … + σ(n) modulo 10^9 + 7.',
    example: 'n = 5: 1 + 3 + 4 + 7 + 6 = 21',
    intuition:
      'Swap the order of summation. Instead of adding the divisors of each i, ask how often each d is counted: d divides exactly floor(n / d) numbers up to n, so the total is Σ d · floor(n / d). That is still 10^12 terms, but floor(n / d) takes only about 2√n different values, and it stays the same over whole blocks of d. For a block starting at l, the value is q = n / l and the block ends at r = n / q. Add q · (l + … + r) using the arithmetic-series formula, then jump to r + 1.',
    pattern: { name: 'Swap summation + divisor blocks (floor(n / d) grouping)', signals: ['Sum over i of something about divisors of i', 'n up to 10^12', 'floor(n / d) appears'] },
    dryRun: {
      input: 'n = 5',
      steps: [
        { note: 'l = 1: q = 5, r = 5 / 5 = 1.', state: '5 · 1 = 5' },
        { note: 'l = 2: q = 2, r = 5 / 2 = 2.', state: '2 · 2 = 4, total 9' },
        { note: 'l = 3: q = 1, r = 5 / 1 = 5.', state: '1 · (3 + 4 + 5) = 12, total 21' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Add divisors of every i',
        idea: 'For each i, loop over its divisors.',
        code: java`
long total(long n) {
    long s = 0;
    for (long i = 1; i <= n; i++)
        for (long d = 1; d <= i; d++) if (i % d == 0) s += d;
    return s;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Impossible for n = 10^12.',
      },
      {
        level: 'better',
        name: 'Swap the sum',
        idea: 'Σ d · floor(n / d) for d from 1 to n.',
        code: java`
long total(long n, long mod) {
    long s = 0;
    for (long d = 1; d <= n; d++) s = (s + d % mod * ((n / d) % mod)) % mod;
    return s;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: '10^12 steps is still too many.',
        gain: 'From n² to n by counting each divisor once.',
      },
      {
        level: 'optimal',
        name: 'Blocks of equal floor(n / d)',
        idea: 'For each block [l, r] with the same q = n / l, add q · (l + r)(r − l + 1) / 2.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    // (l + ... + r) mod MOD, halving the even factor before reducing
    static long rangeSum(long l, long r) {
        long a = l + r, b = r - l + 1;
        if (a % 2 == 0) a /= 2; else b /= 2;
        return (a % MOD) * (b % MOD) % MOD;
    }

    public static void main(String[] args) throws IOException {
        long n = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long total = 0;
        for (long l = 1; l <= n; ) {
            long q = n / l, r = n / q;
            total = (total + (q % MOD) * rangeSum(l, r)) % MOD;
            l = r + 1;
        }
        System.out.println(total);
    }
}`,
        tc: 'O(√n)',
        sc: 'O(1)',
        why: 'About 2·10^6 blocks for n = 10^12.',
        gain: 'Many consecutive d share the same floor(n / d), so they are summed in one formula.',
      },
    ],
    edgeCases: ['l + r can reach 2·10^12: divide the even factor by 2 before taking the remainder, never after.', 'n = 1 gives 1.', 'Reduce q before multiplying so the product stays below about 10^18.'],
    related: ['cses-1713', 'cses-2182', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2182',
    gist: 'A number N is given by its prime factorisation (primes x with exponents k up to 10^9). Print the number of divisors, the sum of the divisors and the product of the divisors of N, each modulo 10^9 + 7.',
    example: 'N = 2² · 3 = 12: 6 divisors, sum 28, product 1728',
    intuition:
      'A divisor picks an exponent 0..k for each prime independently. So the count is Π (k + 1), and the sum is Π (1 + x + … + x^k) = Π (x^(k+1) − 1) / (x − 1). The product pairs each divisor d with N / d, so it is N^(count / 2). Computing that directly is awkward (count may be odd, and it is only known modulo p). Build it prime by prime instead: if P and C are the product and count so far, adding x^k gives P^(k+1) · (x^(k(k+1)/2))^C. Exponents can be reduced modulo p − 1 by Fermat, so keep the running count C modulo p − 1 for this step.',
    pattern: { name: 'Divisor formulas from a factorisation', signals: ['Number given as primes and exponents', 'Count, sum or product of divisors', 'Huge exponents, so Fermat reduction of exponents'] },
    dryRun: {
      input: '2^2, 3^1',
      steps: [
        { note: 'Prime 2, k = 2: count 3, sum 1 + 2 + 4 = 7, product 2^(0+1+2) = 8.', state: 'C = 3, S = 7, P = 8' },
        { note: 'Prime 3, k = 1: P = 8^2 · (3^1)^3.', state: 'P = 64 · 27 = 1728' },
        { note: 'Count 3 · 2, sum 7 · (1 + 3).', state: 'C = 6, S = 28' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build N and list divisors',
        idea: 'Multiply out N and try every divisor.',
        code: java`
// N = Π x^k can have billions of digits when k = 10^9,
// so N cannot even be stored.`,
        tc: 'Impossible',
        sc: 'Impossible',
        why: 'N itself is far too large.',
      },
      {
        level: 'optimal',
        name: 'Formulas per prime, product built incrementally',
        idea: 'Count = Π (k + 1); sum = Π geometric series; product updated with P^(k+1) · x^(C · k(k+1)/2), exponents modulo p − 1.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static final long MOD = 1_000_000_007L, PHI = MOD - 1;

    static long power(long a, long b, long m) {
        long r = 1 % m;
        a %= m;
        while (b > 0) {
            if ((b & 1) == 1) r = r * a % m;
            a = a * a % m;
            b >>= 1;
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long count = 1, countPhi = 1, sum = 1, prod = 1;
        while (n-- > 0) {
            long x = nextInt(), k = nextInt();
            long geo = (power(x, k + 1, MOD) - 1 + MOD) % MOD * power(x - 1, MOD - 2, MOD) % MOD;
            sum = sum * geo % MOD;
            long tri = (k % 2 == 0 ? (k / 2) % PHI * ((k + 1) % PHI) : (k % PHI) * (((k + 1) / 2) % PHI)) % PHI;
            prod = power(prod, k + 1, MOD) * power(power(x, tri, MOD), countPhi, MOD) % MOD;
            count = count * ((k + 1) % MOD) % MOD;
            countPhi = countPhi * ((k + 1) % PHI) % PHI;
        }
        System.out.println(count + " " + sum + " " + prod);
    }
}`,
        tc: 'O(n log p)',
        sc: 'O(1)',
        why: 'A few fast powers per prime.',
        gain: 'The divisor structure is a product over primes, so nothing ever needs N itself.',
      },
    ],
    edgeCases: ['The count used as an exponent must be kept modulo p − 1, not p.', 'k(k + 1) / 2 can be 5·10^17: halve the even factor first.', 'x − 1 is at least 1 and below p, so its inverse exists.'],
    related: ['cses-1713', 'cses-1095', 'cses-1712', '/t/arrays-hashing'],
  },
];
