import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

// reads q, then q numbers (one per line or space separated), applies f, prints one result per line
const MANY = (body: string) => prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder all = new StringBuilder();
        for (String line; (line = br.readLine()) != null; ) all.append(line).append(' ');
        StringTokenizer st = new StringTokenizer(all.toString());
        int q = Integer.parseInt(st.nextToken());
        StringBuilder out = new StringBuilder();
        for (int t = 0; t < q; t++) {
            long x = Long.parseLong(st.nextToken());`, body, java`
        }
        System.out.print(out);
    }`);

export const A2Z_BIT_A: Lesson[] = [
  {
    id: 'a2z-ith-bit',
    gist: 'Say whether bit i of a non-negative number n is 1, counting bits from 0 at the lowest. Here the program reads “n i” (n < 2³¹, 0 ≤ i ≤ 30) and prints true or false.',
    example: 'n = 13 (binary 1101), i = 2 → true. i = 1 → false.',
    intuition: '1 << i is a number with only bit i set. AND keeps a bit only where both numbers have it, so n & (1 << i) is non-zero exactly when n has bit i. Shifting the other way works too: (n >> i) & 1 brings bit i down to position 0.',
    pattern: { name: 'Mask with a shifted 1', signals: ['Read or test a single bit', 'Flags packed in an integer'] },
    dryRun: {
      input: '13 2',
      steps: [
        { note: '13 = 1101. 1 << 2 = 0100.', state: '1101 & 0100' },
        { note: 'AND = 0100 = 4, not zero.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Divide by 2, i times', idea: 'Drop the low bit i times with n / 2, then look at n % 2.', code: java`
long m = n;
for (int k = 0; k < i; k++) m /= 2;
System.out.println(m % 2 == 1);`, tc: 'O(i)', sc: 'O(1)', why: 'A loop where one instruction will do.' },
      { level: 'optimal', name: 'One AND with a mask', idea: 'n & (1 << i) != 0.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), i = Integer.parseInt(st.nextToken());
        System.out.println((n & (1 << i)) != 0);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'One shift and one AND.', gain: 'No loop.' },
    ],
    edgeCases: ['Compare with != 0, not == 1: the AND gives 1 << i, not 1.', 'For bit 31 or 63 use long and 1L << i.'],
    related: ['a2z-count-set-bits', 'a2z-set-rightmost-unset-bit', 'a2z-odd-even-bit'],
  },
  {
    id: 'a2z-odd-even-bit',
    gist: 'Say whether each number is odd or even without using %. Here the program reads q (up to 10⁵) and then q whole numbers (between −10¹⁸ and 10¹⁸), and prints odd or even for each, one per line.',
    example: '7 → odd, 10 → even, −3 → odd, 0 → even.',
    intuition: 'In binary every bit except the lowest stands for an even amount (2, 4, 8 …), so only bit 0 decides odd or even. x & 1 reads that bit. Java stores negatives in two’s complement, where the lowest bit still means the same thing, so −3 & 1 is 1.',
    pattern: { name: 'Lowest bit decides parity', signals: ['Odd or even', 'Avoid division'] },
    dryRun: {
      input: '3\n7 10 -3',
      steps: [
        { note: '7 = …0111, & 1 = 1.', state: 'odd' },
        { note: '10 = …1010, & 1 = 0.', state: 'even' },
        { note: '−3 = …11101 in two’s complement, & 1 = 1.', state: 'odd' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remainder', idea: 'x % 2 != 0 means odd (careful: −3 % 2 is −1 in Java).', code: java`
out.append(x % 2 != 0 ? "odd" : "even").append('\n');`, tc: 'O(1)', sc: 'O(1)', why: 'Works, but x % 2 == 1 is a classic bug for negatives.' },
      { level: 'optimal', name: 'AND with 1', idea: 'x & 1 is 1 for odd, 0 for even, for every sign.', code: prog(MANY(java`
            out.append((x & 1) == 1 ? "odd" : "even").append('\n');`), '}'), tc: 'O(1) per number', sc: 'O(1)', why: 'One AND, no sign trap.', gain: 'Correct for negatives without thinking about it.' },
    ],
    edgeCases: ['Negative numbers: x % 2 can be −1.', '0 is even.'],
    related: ['a2z-ith-bit', 'a2z-power-of-two'],
  },
  {
    id: 'a2z-power-of-two',
    gist: 'Say whether a number is a power of two (1, 2, 4, 8, …). Here the program reads q and then q integers (any 32-bit value, including 0 and negatives), and prints true or false for each, one per line.',
    example: '1 → true, 16 → true, 6 → false, 0 → false, −8 → false.',
    intuition: 'A power of two has exactly one 1 bit. Subtracting 1 turns that bit off and every bit below it on (1000 − 1 = 0111), so n & (n − 1) is 0 exactly when n had a single 1 bit. Zero and negatives are never powers of two, so check n > 0 first.',
    pattern: { name: 'n & (n − 1) clears the lowest set bit', signals: ['Exactly one bit set', 'Power of two test'] },
    dryRun: {
      input: '2\n16 6',
      steps: [
        { note: '16 = 10000, 15 = 01111, AND = 0.', state: 'true' },
        { note: '6 = 110, 5 = 101, AND = 100 ≠ 0.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Keep halving', idea: 'While n is even, halve it; a power of two ends at 1.', code: java`
if (n <= 0) return false;
while (n % 2 == 0) n /= 2;
return n == 1;`, tc: 'O(log n)', sc: 'O(1)', why: 'A loop of up to 31 steps.' },
      { level: 'better', name: 'Count the bits', idea: 'Integer.bitCount(n) == 1 for positive n.', code: java`
return n > 0 && Integer.bitCount(n) == 1;`, tc: 'O(1)', sc: 'O(1)', why: 'Uses a library popcount.' },
      { level: 'optimal', name: 'n > 0 and n & (n − 1) == 0', idea: 'One subtraction and one AND.', code: prog(MANY(java`
            int n = (int) x;
            out.append(n > 0 && (n & (n - 1)) == 0).append('\n');`), '}'), tc: 'O(1)', sc: 'O(1)', why: 'Constant time with plain operators.', gain: 'No loop, no library call.' },
    ],
    edgeCases: ['n = 0: 0 & −1 = 0, so the n > 0 check is required.', 'Integer.MIN_VALUE has one bit set but is negative: false.'],
    related: ['a2z-count-set-bits', 'a2z-set-rightmost-unset-bit', 'a2z-ith-bit'],
  },
  {
    id: 'a2z-count-set-bits',
    gist: 'Count how many 1 bits a non-negative number has. Here the program reads q and then q numbers (0 to 2³¹ − 1) and prints each count on its own line.',
    example: '13 (1101) → 3. 0 → 0. 2147483647 → 31.',
    intuition: 'Checking all 31 bits one by one works. Faster: n & (n − 1) removes the lowest 1 bit, so repeat it until n is 0 and count the steps. That loops once per 1 bit, not once per bit position.',
    pattern: { name: 'Clear the lowest set bit (Kernighan)', signals: ['Count 1 bits', 'Work proportional to set bits'] },
    dryRun: {
      input: '1\n13',
      steps: [
        { note: '1101 & 1100 = 1100. count 1.', state: '1100' },
        { note: '1100 & 1011 = 1000. count 2.', state: '1000' },
        { note: '1000 & 0111 = 0. count 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Test every bit', idea: 'Add (n >> i) & 1 for i from 0 to 30.', code: java`
int c = 0;
for (int i = 0; i < 31; i++) c += (n >> i) & 1;`, tc: 'O(31)', sc: 'O(1)', why: 'Always 31 steps, even for small n.' },
      { level: 'optimal', name: 'Clear lowest set bit until zero', idea: 'n &= n − 1 once per 1 bit.', code: prog(MANY(java`
            long n = x;
            int c = 0;
            while (n != 0) { n &= n - 1; c++; }
            out.append(c).append('\n');`), '}'), tc: 'O(number of 1 bits)', sc: 'O(1)', why: 'Skips over runs of zeros.', gain: 'Integer.bitCount does the same in one CPU instruction.' },
    ],
    edgeCases: ['0 has no set bits.', 'For negatives use >>> or bitCount; the loop above handles them with long input as written.'],
    related: ['a2z-power-of-two', 'a2z-min-bit-flips', 'a2z-ith-bit'],
  },
  {
    id: 'a2z-set-rightmost-unset-bit',
    gist: 'Turn on the lowest 0 bit of a non-negative number and leave the rest as it is. Here the program reads q and then q numbers (0 to 10⁹) and prints each result on its own line.',
    example: '6 (110) → 7 (111). 7 (111) → 15 (1111). 0 → 1.',
    intuition: 'Adding 1 flips the trailing 1s to 0 and the lowest 0 to 1: 0111 + 1 = 1000. OR-ing that with the original puts the trailing 1s back, so n | (n + 1) has exactly the lowest 0 bit turned on.',
    pattern: { name: 'n | (n + 1)', signals: ['Set the lowest unset bit', 'Trailing-ones tricks'] },
    dryRun: {
      input: '1\n11',
      steps: [
        { note: '11 = 1011. 12 = 1100.', state: '' },
        { note: '1011 | 1100 = 1111 = 15. Bit 2 was the lowest 0.', state: '15' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Find the first 0 bit with a loop', idea: 'Scan bits from 0 until one is 0, then set it.', code: java`
int i = 0;
while (((n >> i) & 1) == 1) i++;
return n | (1L << i);`, tc: 'O(log n)', sc: 'O(1)', why: 'A loop over the trailing ones.' },
      { level: 'optimal', name: 'n | (n + 1)', idea: 'The +1 carries through the trailing ones into the lowest 0.', code: prog(MANY(java`
            out.append(x | (x + 1)).append('\n');`), '}'), tc: 'O(1)', sc: 'O(1)', why: 'Addition does the scan for you.', gain: 'One add and one OR.' },
    ],
    edgeCases: ['All ones like 7: the new bit is above the old top bit.', '0 → 1.'],
    related: ['a2z-power-of-two', 'a2z-ith-bit', 'a2z-count-set-bits'],
  },
  {
    id: 'a2z-swap-two-numbers',
    gist: 'Swap two integers without a third variable. Here the program reads “a b” (any 32-bit values) and prints “b a” after swapping them in place.',
    example: '5 9 → 9 5.',
    intuition: 'XOR is its own undo: x ^ y ^ y = x. After a = a ^ b, a holds both values mixed. Then b = a ^ b gives the old a, and a = a ^ b gives the old b. Nothing overflows because XOR never carries.',
    pattern: { name: 'XOR cancels itself', signals: ['Swap without temp', 'x ^ x = 0, x ^ 0 = x'] },
    dryRun: {
      input: '5 9',
      steps: [
        { note: 'a = 0101 ^ 1001 = 1100.', state: 'a 12, b 9' },
        { note: 'b = 1100 ^ 1001 = 0101 = 5.', state: 'a 12, b 5' },
        { note: 'a = 1100 ^ 0101 = 1001 = 9.', state: 'a 9, b 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Temporary variable', idea: 't = a; a = b; b = t.', code: java`
int t = a; a = b; b = t;`, tc: 'O(1)', sc: 'O(1)', why: 'Clearest in real code; the puzzle forbids it.' },
      { level: 'better', name: 'Add and subtract', idea: 'a = a + b; b = a − b; a = a − b.', code: java`
a = a + b; b = a - b; a = a - b;`, tc: 'O(1)', sc: 'O(1)', why: 'Works in Java because int overflow wraps, but it reads as a bug in other languages.' },
      { level: 'optimal', name: 'Three XORs', idea: 'No carries, so no overflow question at all.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
        a ^= b;
        b ^= a;   // b ^ (a ^ b) = a
        a ^= b;   // (a ^ b) ^ a = b
        System.out.println(a + " " + b);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'Pure bit operations, safe for any values.', gain: 'No overflow reasoning.' },
    ],
    edgeCases: ['Swapping a variable with itself (a[i], a[i] with the same i) zeroes it: guard for that in arrays.', 'Equal values: still fine when they are two different variables.'],
    related: ['a2z-two-odd-occurrences', 'a2z-single-number'],
  },
  {
    id: 'a2z-divide-two-integers',
    gist: 'Divide two 32-bit integers without using *, / or %, rounding toward zero; if the answer does not fit in 32 bits, return 2³¹ − 1. Here the program reads “dividend divisor” (divisor ≠ 0) and prints the quotient.',
    example: '10 3 → 3. 7 −3 → −2. −2147483648 −1 → 2147483647.',
    intuition: 'Subtracting the divisor one at a time is too slow for 2³¹ / 1. Instead subtract the biggest doubled divisor that fits: double the divisor (shift left) while it still fits, subtract it, and add the matching power of two to the answer. Work with positive longs and fix the sign at the end.',
    pattern: { name: 'Doubling with shifts (binary long division)', signals: ['Division without /', 'Repeated subtraction is too slow'] },
    dryRun: {
      input: '43 5',
      steps: [
        { note: 'Biggest 5·2^k ≤ 43: 40 (k = 3). Answer 8, left 3.', state: 'q 8, r 3' },
        { note: '5 > 3, stop.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeated subtraction', idea: 'Subtract the divisor until the dividend is smaller.', code: java`
long a = Math.abs((long) x), b = Math.abs((long) y), q = 0;
while (a >= b) { a -= b; q++; }`, tc: 'O(dividend / divisor), up to 2³¹', sc: 'O(1)', why: 'Far too slow when the divisor is 1.' },
      { level: 'optimal', name: 'Subtract shifted divisors from the top bit down', idea: 'For k from 31 down to 0: if (b << k) ≤ a, subtract it and add 1 << k.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int x = Integer.parseInt(st.nextToken()), y = Integer.parseInt(st.nextToken());
        if (x == Integer.MIN_VALUE && y == -1) { System.out.println(Integer.MAX_VALUE); return; }
        boolean negative = (x < 0) ^ (y < 0);
        long a = Math.abs((long) x), b = Math.abs((long) y), q = 0;
        for (int k = 31; k >= 0; k--) {
            if ((b << k) <= a) {          // b·2^k still fits in what is left
                a -= b << k;
                q += 1L << k;
            }
        }
        System.out.println(negative ? -q : q);
    }
}`), tc: 'O(32)', sc: 'O(1)', why: 'Each bit of the quotient is decided once.', gain: 'From up to 2³¹ steps to 32.' },
    ],
    edgeCases: ['MIN_VALUE / −1 overflows: return MAX_VALUE.', 'Use long so abs(MIN_VALUE) fits.', 'Rounding toward zero: −7 / 3 is −2.'],
    related: ['a2z-pow-x-n', 'a2z-ith-bit'],
  },
];
