import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

export const A2Z_BIT_B: Lesson[] = [
  {
    id: 'a2z-min-bit-flips',
    gist: 'Count how many single-bit flips turn start into goal. Here the program reads “start goal” (both 0 to 10⁹) and prints the number of flips.',
    example: '10 (1010) to 7 (0111) → 3. 3 to 4 → 3.',
    intuition: 'A bit needs flipping exactly where the two numbers differ. XOR puts a 1 in every such place, so the answer is the number of 1 bits in start ^ goal.',
    pattern: { name: 'XOR marks the differences', signals: ['Compare two numbers bit by bit', 'Hamming distance'] },
    dryRun: {
      input: '10 7',
      steps: [
        { note: '1010 ^ 0111 = 1101.', state: '1101' },
        { note: 'Three 1 bits.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare bit by bit', idea: 'For each of 31 positions, add 1 when the bits differ.', code: java`
int c = 0;
for (int i = 0; i < 31; i++) if (((a >> i) & 1) != ((b >> i) & 1)) c++;`, tc: 'O(31)', sc: 'O(1)', why: 'Fine, just longer.' },
      { level: 'optimal', name: 'Popcount of the XOR', idea: 'Count 1s in a ^ b by clearing the lowest set bit.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
        int x = a ^ b, flips = 0;
        while (x != 0) { x &= x - 1; flips++; }
        System.out.println(flips);
    }
}`), tc: 'O(number of differing bits)', sc: 'O(1)', why: 'Only visits the bits that differ.', gain: 'Integer.bitCount(a ^ b) is the one-line version.' },
    ],
    edgeCases: ['Equal numbers: 0.', 'One of them 0: the answer is the popcount of the other.'],
    related: ['a2z-count-set-bits', 'a2z-xor-l-to-r'],
  },
  {
    id: 'a2z-xor-l-to-r',
    gist: 'Find L ^ (L + 1) ^ … ^ R. Here the program reads q queries, each “L R” with 1 ≤ L ≤ R ≤ 10¹⁸, and prints each answer on its own line.',
    example: '3 to 5 → 3 ^ 4 ^ 5 = 2. 1 to 4 → 4.',
    intuition: 'XOR from 1 to n repeats with period 4: it equals n, 1, n + 1, 0 when n % 4 is 0, 1, 2, 3. And like prefix sums, XOR(L..R) = XOR(1..R) ^ XOR(1..L − 1), because the shared part cancels itself.',
    pattern: { name: 'Prefix XOR with a closed form', signals: ['Range XOR', 'Huge bounds, so no loop'] },
    dryRun: {
      input: '1\n3 5',
      steps: [
        { note: 'f(5): 5 % 4 = 1 → 1.', state: 'f(5) = 1' },
        { note: 'f(2): 2 % 4 = 2 → 3.', state: 'f(2) = 3' },
        { note: '1 ^ 3 = 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Loop over the range', idea: 'XOR every number from L to R.', code: java`
long x = 0;
for (long v = L; v <= R; v++) x ^= v;`, tc: 'O(R − L)', sc: 'O(1)', why: 'Impossible for 10¹⁸.' },
      { level: 'optimal', name: 'f(R) ^ f(L − 1) with the period-4 rule', idea: 'Constant time per query.', code: prog(HEAD, java`
    static long f(long n) {              // 1 ^ 2 ^ ... ^ n
        switch ((int) (n % 4)) {
            case 0: return n;
            case 1: return 1;
            case 2: return n + 1;
            default: return 0;
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long l = Long.parseLong(st.nextToken()), r = Long.parseLong(st.nextToken());
            out.append(f(r) ^ f(l - 1)).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per query', sc: 'O(1)', why: 'The pattern replaces the loop.', gain: 'From linear to constant.' },
    ],
    edgeCases: ['L = 1: f(0) = 0.', 'L = R: the answer is L.', 'Why period 4: every pair 4k, 4k + 1 XORs to 1, and two such pairs cancel.'],
    related: ['a2z-min-bit-flips', 'a2z-two-odd-occurrences', 'a2z-missing-number'],
  },
  {
    id: 'a2z-two-odd-occurrences',
    gist: 'In an array where exactly two different values appear an odd number of times and every other value an even number of times, find those two. Here the program reads n and the values (non-negative, below 2³¹) and prints the two values, larger first.',
    example: '4 2 4 5 2 3 3 1 → 5 1.',
    intuition: 'XOR of everything cancels the even-count values and leaves x ^ y. Since x ≠ y, that has at least one 1 bit, a place where x and y differ. Split all numbers by that bit: x falls in one group, y in the other, and every even-count value lands wholly in one group. XOR each group to get x and y.',
    pattern: { name: 'XOR, then split by a differing bit', signals: ['Pairs cancel out', 'Two unknowns instead of one'] },
    dryRun: {
      input: '6\n2 4 2 3 4 1',
      steps: [
        { note: 'XOR all = 3 ^ 1 = 2 (binary 10).', state: 'x ^ y = 10' },
        { note: 'Lowest set bit 10. Group with that bit: 2 2 3 → 3. Group without: 4 4 1 → 1.', state: '3 and 1' },
        { note: 'Print larger first.', state: '3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count with a map', idea: 'Count each value, keep the two with odd counts.', code: java`
Map<Integer, Integer> cnt = new HashMap<>();
for (int v : a) cnt.merge(v, 1, Integer::sum);
// pick the keys whose count is odd`, tc: 'O(n)', sc: 'O(n)', why: 'Linear time but linear memory.' },
      { level: 'optimal', name: 'XOR and split', idea: 'Two passes, two variables.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        int all = 0;
        for (int i = 0; i < n; i++) { a[i] = Integer.parseInt(st.nextToken()); all ^= a[i]; }
        int bit = all & -all;                 // lowest bit where the two answers differ
        int x = 0, y = 0;
        for (int v : a) {
            if ((v & bit) != 0) x ^= v;
            else y ^= v;
        }
        System.out.println(Math.max(x, y) + " " + Math.min(x, y));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Only XORs and one mask.', gain: 'No map.' },
    ],
    edgeCases: ['all & −all isolates the lowest 1 bit.', 'An odd count can be 3 or 5, not just 1: XOR still leaves one copy.', 'One answer can be 0.'],
    related: ['a2z-single-number', 'a2z-xor-l-to-r', 'a2z-swap-two-numbers'],
  },
  {
    id: 'a2z-prime-factors',
    gist: 'List the distinct prime factors of a number in increasing order. Here the program reads n (2 ≤ n ≤ 10¹²) and prints the primes on one line.',
    example: '60 → 2 3 5. 97 → 97. 1024 → 2.',
    intuition: 'Try divisors d from 2 upward. When d divides n, d must be prime (all smaller factors were already divided out); record it and divide it out completely. You only need d up to √n: if something bigger than 1 remains after that, it is one last prime.',
    pattern: { name: 'Trial division up to √n', signals: ['Factor one number', 'n up to about 10¹²'] },
    dryRun: {
      input: '60',
      steps: [
        { note: 'd = 2 divides 60: record 2, divide out → 15.', state: '2' },
        { note: 'd = 3 divides 15: record 3 → 5. d = 4: 16 > 5, stop.', state: '2 3' },
        { note: '5 > 1 is left: it is prime.', state: '2 3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Test every number up to n', idea: 'For each d ≤ n, check if d divides n and d is prime.', code: java`
for (long d = 2; d <= n; d++) if (n % d == 0 && isPrime(d)) list.add(d);`, tc: 'O(n · √n)', sc: 'O(1)', why: 'Hopeless for 10¹².' },
      { level: 'optimal', name: 'Divide out factors, stop at √n', idea: 'd · d ≤ n on the shrinking n, then the leftover is prime.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long n = Long.parseLong(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (long d = 2; d * d <= n; d++) {
            if (n % d != 0) continue;
            out.append(out.length() > 0 ? " " : "").append(d);
            while (n % d == 0) n /= d;             // remove every copy of d
        }
        if (n > 1) out.append(out.length() > 0 ? " " : "").append(n);
        System.out.println(out);
    }
}`), tc: 'O(√n)', sc: 'O(1)', why: 'Never tries a divisor above √n of what is left.', gain: 'About 10⁶ steps for 10¹².' },
    ],
    edgeCases: ['n prime: the loop finds nothing and n itself is printed.', 'Use long for d · d.', 'Divide each prime out fully, or 4 would be reported as a factor of 8.'],
    related: ['a2z-count-primes', 'a2z-spf-factorisation', 'a2z-all-divisors'],
  },
  {
    id: 'a2z-count-primes',
    gist: 'Count the primes strictly less than n. Here the program reads n (0 ≤ n ≤ 5·10⁶) and prints the count.',
    example: '10 → 4 (2, 3, 5, 7). 2 → 0.',
    intuition: 'Testing each number separately costs √k each. The sieve does it all at once: start with everything marked prime, and for each prime p cross out p², p² + p, p² + 2p, …. Smaller multiples were already crossed out by smaller primes. Whatever stays unmarked is prime.',
    pattern: { name: 'Sieve of Eratosthenes', signals: ['All primes up to a bound', 'Bound up to about 10⁷'] },
    dryRun: {
      input: '20',
      steps: [
        { note: 'p = 2: cross 4 6 8 … 18.', state: '' },
        { note: 'p = 3: cross 9 15 (12 and 18 already gone). p = 5: 25 ≥ 20, stop.', state: '' },
        { note: 'Left: 2 3 5 7 11 13 17 19.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Trial division for each number', idea: 'isPrime(k) by testing divisors up to √k.', code: java`
int c = 0;
for (int k = 2; k < n; k++) if (isPrime(k)) c++;`, tc: 'O(n √n)', sc: 'O(1)', why: 'Repeats work across numbers.' },
      { level: 'optimal', name: 'Sieve from p²', idea: 'Cross out multiples of each prime starting at p².', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        if (n < 3) { System.out.println(0); return; }
        boolean[] composite = new boolean[n];
        int count = 0;
        for (int p = 2; p < n; p++) {
            if (composite[p]) continue;
            count++;
            for (long m = (long) p * p; m < n; m += p) composite[(int) m] = true;
        }
        System.out.println(count);
    }
}`), tc: 'O(n log log n)', sc: 'O(n)', why: 'Each composite is crossed out only by its prime factors.', gain: 'Near-linear time.' },
    ],
    edgeCases: ['n ≤ 2: 0.', 'Start at p², computed as long, to avoid int overflow.', '“Less than n”: n itself is not counted.'],
    related: ['a2z-prime-factors', 'a2z-spf-factorisation', 'a2z-check-prime'],
  },
  {
    id: 'a2z-spf-factorisation',
    gist: 'Write out the full prime factorisation of many numbers quickly. Here the program reads q (up to 10⁵) and then q numbers (2 to 10⁶), and for each prints its prime factors with repeats, in increasing order, on one line.',
    example: '12 → 2 2 3. 97 → 97. 1000000 → 2 2 2 2 2 2 5 5 5 5 5 5.',
    intuition: 'Trial division per query costs √x, too slow for 10⁵ queries. Instead build once a table spf[x] = smallest prime factor of x with a sieve. Then factor any x by repeatedly taking spf[x] and dividing: each step removes one prime, so it takes O(log x) steps.',
    pattern: { name: 'Smallest-prime-factor sieve', signals: ['Factor many numbers', 'Values bounded by ~10⁷'] },
    dryRun: {
      input: '1\n12',
      steps: [
        { note: 'spf[12] = 2 → print 2, x = 6.', state: '2' },
        { note: 'spf[6] = 2 → print 2, x = 3. spf[3] = 3 → print 3, x = 1.', state: '2 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Trial division per query', idea: 'Divide each number by d up to √x.', code: java`
for (int d = 2; (long) d * d <= x; d++) while (x % d == 0) { add(d); x /= d; }
if (x > 1) add(x);`, tc: 'O(q · √X)', sc: 'O(1)', why: '10⁵ · 1000 = 10⁸ steps.' },
      { level: 'optimal', name: 'Build spf once, then peel factors', idea: 'Sieve sets spf for every number up to the largest query.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int q = next(in);
        int[] xs = new int[q];
        int max = 2;
        for (int i = 0; i < q; i++) { xs[i] = next(in); max = Math.max(max, xs[i]); }
        int[] spf = new int[max + 1];
        for (int p = 2; p <= max; p++) {
            if (spf[p] != 0) continue;              // already has a smaller factor
            for (int m = p; m <= max; m += p) if (spf[m] == 0) spf[m] = p;
        }
        StringBuilder out = new StringBuilder();
        for (int x : xs) {
            boolean first = true;
            while (x > 1) {
                out.append(first ? "" : " ").append(spf[x]);
                first = false;
                x /= spf[x];
            }
            out.append('\n');
        }
        System.out.print(out);
    }

    static int next(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }
}`), tc: 'O(X log log X) to build, O(log x) per query', sc: 'O(X)', why: 'The table is paid once and every query becomes tiny.', gain: 'From √x to log x per number.' },
    ],
    edgeCases: ['A prime’s spf is itself.', 'Size the table to the largest query, not a fixed 10⁷.'],
    related: ['a2z-prime-factors', 'a2z-count-primes'],
  },
];
