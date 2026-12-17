import { java } from '../../content/util';
import type { Lesson } from './types';

export const A2Z_BASICS_A: Lesson[] = [
  {
    id: 'a2z-count-digits',
    gist: 'Count how many digits a non-negative whole number has. Here the program reads one number n (0 ≤ n ≤ 10^18) and prints its digit count.',
    example: '12345 has 5 digits; 0 has 1 digit.',
    intuition:
      'Dividing by 10 drops the last digit, so the number of divisions until the value hits 0 is the digit count. Maths gives the same answer directly: a d-digit number lies in [10^(d−1), 10^d), so d = ⌊log10 n⌋ + 1. In Java the loop is the safer choice for very large longs, because floating-point log10 can round wrongly near powers of 10.',
    pattern: { name: 'Peel digits with % 10 and / 10', signals: ['Anything about the digits of a number', 'Count, sum or reverse digits'] },
    dryRun: {
      input: '4096',
      steps: [
        { note: '4096 / 10 = 409, one digit removed.', state: 'count 1' },
        { note: '409 / 10 = 40.', state: 'count 2' },
        { note: '40 / 10 = 4.', state: 'count 3' },
        { note: '4 / 10 = 0, stop.', state: 'count 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Convert to a string',
        idea: 'Turn the number into text and take its length.',
        code: java`
static int countDigits(long n) { return Long.toString(n).length(); }`,
        tc: 'O(d)',
        sc: 'O(d) for the string',
        why: 'Simple, but builds a string just to measure it.',
      },
      {
        level: 'better',
        name: 'Logarithm',
        idea: 'd = floor(log10(n)) + 1 for n > 0.',
        code: java`
static int countDigits(long n) { return n == 0 ? 1 : (int) Math.floor(Math.log10(n)) + 1; }`,
        tc: 'O(1)',
        sc: 'O(1)',
        why: 'Doubles hold about 15–16 significant digits, so values like 999999999999999999 can round up to 10^18 and give one digit too many.',
        gain: 'No string and no loop.',
      },
      {
        level: 'optimal',
        name: 'Divide by 10 until zero',
        idea: 'Drop one digit per step and count the steps; treat 0 as one digit.',
        code: java`
import java.util.*;

public class Main {
    static int countDigits(long n) {
        if (n == 0) return 1;
        int count = 0;
        while (n > 0) { n /= 10; count++; }   // each division drops the last digit
        return count;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(countDigits(sc.nextLong()));
    }
}`,
        tc: 'O(d), at most 19 steps for a long',
        sc: 'O(1)',
        why: 'Exact for every long, with no rounding risk.',
        gain: 'Always correct, still effectively constant time.',
      },
    ],
    edgeCases: ['n = 0 has one digit, but the loop alone would say 0.', 'Exact powers of 10 such as 1000 have 4 digits.', 'Use long, not int, for numbers above about 2·10^9.'],
    related: ['a2z-reverse-integer', 'a2z-armstrong-number', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-reverse-integer',
    gist: 'Reverse the digits of a 32-bit signed integer, keeping its sign. If the reversed value does not fit in a 32-bit int, return 0. Here the program reads x and prints the result.',
    example: '123 becomes 321, −120 becomes −21, and 1534236469 becomes 0 because 9646324351 is too large.',
    intuition:
      'Build the answer one digit at a time: rev = rev·10 + last digit. The only real difficulty is overflow. Before multiplying, check whether rev is already beyond Integer.MAX_VALUE / 10 (or below MIN_VALUE / 10); if so, the next step would overflow, so return 0. Java’s % keeps the sign of x, so negative numbers work with the same loop.',
    pattern: { name: 'Peel digits, guard overflow before it happens', signals: ['Reverse or rebuild a number from its digits', 'A 32-bit limit with “return 0 on overflow”'] },
    dryRun: {
      input: '-123',
      steps: [
        { note: 'Last digit −3; rev = 0·10 − 3.', state: 'x −12, rev −3' },
        { note: 'Last digit −2; rev = −30 − 2.', state: 'x −1, rev −32' },
        { note: 'Last digit −1; rev = −320 − 1.', state: 'x 0, rev −321' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Reverse the string',
        idea: 'Reverse the text of |x|, parse it as a long, restore the sign, then range-check.',
        code: java`
long r = Long.parseLong(new StringBuilder(Long.toString(Math.abs((long) x))).reverse().toString());
r = x < 0 ? -r : r;
return (r > Integer.MAX_VALUE || r < Integer.MIN_VALUE) ? 0 : (int) r;`,
        tc: 'O(d)',
        sc: 'O(d)',
        why: 'Works, but uses strings and a wider type, which interviewers often forbid.',
      },
      {
        level: 'better',
        name: 'Digit loop in a long',
        idea: 'Do the digit loop in a 64-bit long, then check the range once at the end.',
        code: java`
long rev = 0;
while (x != 0) { rev = rev * 10 + x % 10; x /= 10; }
return (rev > Integer.MAX_VALUE || rev < Integer.MIN_VALUE) ? 0 : (int) rev;`,
        tc: 'O(d)',
        sc: 'O(1)',
        why: 'Still leans on a 64-bit type to survive the overflow.',
        gain: 'No strings.',
      },
      {
        level: 'optimal',
        name: 'Digit loop with an early overflow check',
        idea: 'Before rev·10 + digit, stop if rev is past MAX/10 or MIN/10, or equal to it with a digit that is too big.',
        code: java`
import java.util.*;

public class Main {
    static int reverse(int x) {
        int rev = 0;
        while (x != 0) {
            int d = x % 10;   // keeps the sign of x
            x /= 10;
            if (rev > Integer.MAX_VALUE / 10 || (rev == Integer.MAX_VALUE / 10 && d > 7)) return 0;
            if (rev < Integer.MIN_VALUE / 10 || (rev == Integer.MIN_VALUE / 10 && d < -8)) return 0;
            rev = rev * 10 + d;
        }
        return rev;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(reverse(sc.nextInt()));
    }
}`,
        tc: 'O(d), d ≤ 10',
        sc: 'O(1)',
        why: 'Uses only 32-bit arithmetic and never overflows.',
        gain: 'Meets the strict “no 64-bit” version of the question.',
      },
    ],
    edgeCases: ['Trailing zeros vanish: 120 → 21.', 'Integer.MIN_VALUE reversed overflows, so the answer is 0.', 'x = 0 returns 0 without entering the loop.'],
    related: ['a2z-palindrome-number', 'a2z-count-digits', 'a2z-atoi'],
  },
  {
    id: 'a2z-palindrome-number',
    gist: 'Decide whether an integer reads the same forwards and backwards. Here the program reads x and prints true or false.',
    example: '121 is a palindrome; −121 is not (it reads 121−); 10 is not.',
    intuition:
      'Negative numbers can never be palindromes because of the minus sign, and neither can a positive number ending in 0. For the rest, reverse only the second half of the digits: keep moving the last digit of x onto rev until rev ≥ x. Then x equals rev (even length) or rev / 10 (odd length, middle digit in rev). Reversing half avoids any overflow.',
    pattern: { name: 'Reverse half the number', signals: ['Palindrome check on a number', 'Avoid overflow or extra space'] },
    dryRun: {
      input: '12321',
      steps: [
        { note: 'Move 1 across.', state: 'x 1232, rev 1' },
        { note: 'Move 2 across.', state: 'x 123, rev 12' },
        { note: 'Move 3 across; now rev ≥ x.', state: 'x 12, rev 123' },
        { note: 'Odd length: compare x with rev / 10.', state: '12 == 12 → true' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare with the reversed string',
        idea: 'Turn x into text and compare it with its reverse.',
        code: java`
String s = Integer.toString(x);
return s.equals(new StringBuilder(s).reverse().toString());`,
        tc: 'O(d)',
        sc: 'O(d)',
        why: 'Allocates two strings.',
      },
      {
        level: 'better',
        name: 'Reverse the whole number in a long',
        idea: 'Rebuild all digits in reverse with a long and compare.',
        code: java`
if (x < 0) return false;
long rev = 0; int t = x;
while (t > 0) { rev = rev * 10 + t % 10; t /= 10; }
return rev == x;`,
        tc: 'O(d)',
        sc: 'O(1)',
        why: 'Needs a long because the full reverse may overflow an int.',
        gain: 'No strings.',
      },
      {
        level: 'optimal',
        name: 'Reverse half the digits',
        idea: 'Stop once rev ≥ x, then compare the two halves.',
        code: java`
import java.util.*;

public class Main {
    static boolean isPalindrome(int x) {
        if (x < 0 || (x % 10 == 0 && x != 0)) return false;
        int rev = 0;
        while (x > rev) {   // move digits until we pass the middle
            rev = rev * 10 + x % 10;
            x /= 10;
        }
        return x == rev || x == rev / 10;   // rev / 10 drops the middle digit
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(isPalindrome(sc.nextInt()));
    }
}`,
        tc: 'O(d / 2)',
        sc: 'O(1)',
        why: 'Half the work, and rev never exceeds about 10^5, so no overflow.',
        gain: 'Pure int arithmetic.',
      },
    ],
    edgeCases: ['0 is a palindrome.', 'Numbers ending in 0 (other than 0) are not.', 'All negatives are false.'],
    related: ['a2z-reverse-integer', 'a2z-valid-palindrome', '/t/two-pointers'],
  },
  {
    id: 'a2z-gcd',
    gist: 'Find the greatest common divisor of two positive numbers, and their least common multiple. Here the program reads a and b (up to 10^9) and prints gcd and lcm.',
    example: 'For 12 and 18 the GCD is 6 and the LCM is 36.',
    intuition:
      'Any number dividing both a and b also divides a − b, and therefore a mod b. So gcd(a, b) = gcd(b, a mod b), and gcd(a, 0) = a. The remainders shrink at least as fast as Fibonacci numbers, which makes this O(log min(a, b)). Once you have the GCD, lcm = a / gcd · b (divide first to keep the product small).',
    pattern: { name: 'Euclid’s algorithm', signals: ['GCD, LCM, simplifying fractions', 'Common divisors of two numbers'] },
    dryRun: {
      input: '48 18',
      steps: [
        { note: '48 mod 18 = 12.', state: '(18, 12)' },
        { note: '18 mod 12 = 6.', state: '(12, 6)' },
        { note: '12 mod 6 = 0.', state: '(6, 0) → gcd 6' },
        { note: 'lcm = 48 / 6 · 18.', state: '144' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every candidate',
        idea: 'Check each d from min(a, b) down to 1 and return the first that divides both.',
        code: java`
for (long d = Math.min(a, b); d >= 1; d--) if (a % d == 0 && b % d == 0) return d;`,
        tc: 'O(min(a, b))',
        sc: 'O(1)',
        why: 'Up to 10^9 steps when the numbers are coprime.',
      },
      {
        level: 'better',
        name: 'Subtraction Euclid',
        idea: 'Replace the larger number by the difference until both are equal.',
        code: java`
while (a != b) { if (a > b) a -= b; else b -= a; }
return a;`,
        tc: 'O(max(a, b) / min(a, b)) in the worst case',
        sc: 'O(1)',
        why: 'gcd(10^9, 1) still takes 10^9 subtractions.',
        gain: 'Uses the shrinking idea.',
      },
      {
        level: 'optimal',
        name: 'Modulo Euclid',
        idea: 'Replace (a, b) by (b, a mod b) until b is 0.',
        code: java`
import java.util.*;

public class Main {
    static long gcd(long a, long b) {
        while (b != 0) { long t = a % b; a = b; b = t; }
        return a;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        long g = gcd(a, b);
        System.out.println(g + " " + (a / g * b));   // divide first to stay small
    }
}`,
        tc: 'O(log min(a, b))',
        sc: 'O(1)',
        why: 'Each modulo jumps over all the repeated subtractions at once.',
        gain: 'Logarithmic.',
      },
    ],
    edgeCases: ['a = b gives gcd a and lcm a.', 'One of them 1 gives gcd 1.', 'Compute the LCM as a / g · b in a long; a · b can exceed int range.'],
    related: ['a2z-all-divisors', 'cses-1081', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-armstrong-number',
    gist: 'An Armstrong number equals the sum of its digits, each raised to the power of the digit count. Here the program reads n (0 ≤ n ≤ 10^9) and prints true or false.',
    example: '153 = 1³ + 5³ + 3³ is Armstrong; 9474 = 9⁴ + 4⁴ + 7⁴ + 4⁴ is too; 10 is not.',
    intuition:
      'Two passes over the digits: first count them (k), then add each digit^k. Compare the total with n. With at most 10 digits, 9^10 · 10 fits easily in a long.',
    pattern: { name: 'Peel digits with % 10', signals: ['A property defined digit by digit'] },
    dryRun: {
      input: '153',
      steps: [
        { note: 'Count digits.', state: 'k = 3' },
        { note: 'Add 3³ = 27.', state: 'sum 27' },
        { note: 'Add 5³ = 125.', state: 'sum 152' },
        { note: 'Add 1³ = 1 and compare.', state: '153 == 153 → true' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'String digits with Math.pow',
        idea: 'Read digits from the string and add Math.pow(digit, length).',
        code: java`
String s = Long.toString(n); double sum = 0;
for (char c : s.toCharArray()) sum += Math.pow(c - '0', s.length());
return (long) sum == n;`,
        tc: 'O(d)',
        sc: 'O(d)',
        why: 'Floating-point powers can be off by one for large values.',
      },
      {
        level: 'optimal',
        name: 'Integer digit loop',
        idea: 'Count digits, then sum integer powers of each digit.',
        code: java`
import java.util.*;

public class Main {
    static long power(long b, int e) { long r = 1; while (e-- > 0) r *= b; return r; }

    static boolean isArmstrong(long n) {
        int k = Long.toString(n).length();
        long sum = 0;
        for (long t = n; t > 0; t /= 10) sum += power(t % 10, k);
        return sum == n;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(isArmstrong(sc.nextLong()));
    }
}`,
        tc: 'O(d²), with d ≤ 10',
        sc: 'O(1)',
        why: 'Exact integer arithmetic; d is tiny, so the squared term is irrelevant.',
        gain: 'No rounding errors.',
      },
    ],
    edgeCases: ['0 and every single digit 1–9 are Armstrong numbers.', 'Use long for the sum.'],
    related: ['a2z-count-digits', 'a2z-palindrome-number', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-all-divisors',
    gist: 'List every divisor of n in increasing order. Here the program reads n (1 ≤ n ≤ 10^12) and prints the divisors separated by spaces.',
    example: 'Divisors of 36: 1 2 3 4 6 9 12 18 36.',
    intuition:
      'Divisors come in pairs (d, n / d), and the smaller one of each pair is at most √n. So loop d from 1 while d·d ≤ n: when d divides n, record d and n / d (once if they are equal). Small ones arrive in increasing order; the big partners arrive in decreasing order, so print the small list, then the big list reversed.',
    pattern: { name: 'Divisor pairs up to √n', signals: ['Divisors, factors, primes of a single number', 'n up to 10^12 so O(n) is too slow'] },
    dryRun: {
      input: '36',
      steps: [
        { note: 'd = 1 divides: small [1], big [36].', state: 'small 1 | big 36' },
        { note: 'd = 2, 3, 4 divide.', state: 'small 1 2 3 4 | big 36 18 12 9' },
        { note: 'd = 6: 6·6 = 36, add only once.', state: 'small 1 2 3 4 6' },
        { note: 'Print small, then big reversed.', state: '1 2 3 4 6 9 12 18 36' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Test every number up to n',
        idea: 'For d = 1..n, keep d if n % d == 0.',
        code: java`
for (long d = 1; d <= n; d++) if (n % d == 0) out.add(d);`,
        tc: 'O(n)',
        sc: 'O(1) extra',
        why: '10^12 steps is far too slow.',
      },
      {
        level: 'better',
        name: 'Pairs up to √n, then sort',
        idea: 'Collect d and n / d for d ≤ √n, then sort everything.',
        code: java`
for (long d = 1; d * d <= n; d++) if (n % d == 0) { out.add(d); if (d != n / d) out.add(n / d); }
Collections.sort(out);`,
        tc: 'O(√n + D log D), D = number of divisors',
        sc: 'O(D)',
        why: 'The sort is unnecessary work.',
        gain: 'From 10^12 steps to 10^6.',
      },
      {
        level: 'optimal',
        name: 'Pairs up to √n, two ordered lists',
        idea: 'Small divisors are already increasing; reverse the big ones.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        List<Long> small = new ArrayList<>(), big = new ArrayList<>();
        for (long d = 1; d * d <= n; d++)
            if (n % d == 0) {
                small.add(d);
                if (d != n / d) big.add(n / d);   // the partner, skipped when d = √n
            }
        StringBuilder sb = new StringBuilder();
        for (long d : small) sb.append(d).append(' ');
        for (int i = big.size() - 1; i >= 0; i--) sb.append(big.get(i)).append(' ');
        System.out.println(sb.toString().trim());
    }
}`,
        tc: 'O(√n)',
        sc: 'O(D)',
        why: 'Every pair is found once, already in order.',
        gain: 'No sorting.',
      },
    ],
    edgeCases: ['n = 1 has the single divisor 1.', 'Perfect squares: add √n only once.', 'Use long for d·d to avoid overflow.'],
    related: ['a2z-check-prime', 'a2z-gcd', 'cses-1713'],
  },
  {
    id: 'a2z-check-prime',
    gist: 'Decide whether n is prime. Here the program reads n (1 ≤ n ≤ 10^12) and prints true or false.',
    example: '29 is prime; 1 is not prime; 91 = 7 · 13 is not.',
    intuition:
      'If n has a divisor other than 1 and n, it has one at most √n (the smaller of a pair). So test divisors only up to √n. You can halve the work by handling 2 separately and testing odd numbers only, or go further with the 6k ± 1 trick: every prime above 3 is one more or one less than a multiple of 6.',
    pattern: { name: 'Trial division up to √n', signals: ['Is one number prime?', 'n too large for a sieve but √n is small'] },
    dryRun: {
      input: '91',
      steps: [
        { note: 'Not divisible by 2 or 3.', state: 'i = 5' },
        { note: 'i = 5: 91 % 5 ≠ 0, 91 % 7 = 0.', state: 'divisor 7 found → false' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count divisors up to n',
        idea: 'n is prime when exactly two numbers in 1..n divide it.',
        code: java`
int cnt = 0; for (long d = 1; d <= n; d++) if (n % d == 0) cnt++;
return cnt == 2;`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Too slow for 10^12.',
      },
      {
        level: 'better',
        name: 'Trial division up to √n',
        idea: 'Return false at the first divisor d with 2 ≤ d ≤ √n.',
        code: java`
if (n < 2) return false;
for (long d = 2; d * d <= n; d++) if (n % d == 0) return false;
return true;`,
        tc: 'O(√n)',
        sc: 'O(1)',
        why: 'About 10^6 steps for n = 10^12.',
        gain: 'Square-root speed-up.',
      },
      {
        level: 'optimal',
        name: '6k ± 1 trial division',
        idea: 'After 2 and 3, only test i and i + 2 for i = 5, 11, 17, …',
        code: java`
import java.util.*;

public class Main {
    static boolean isPrime(long n) {
        if (n < 2) return false;
        if (n < 4) return true;
        if (n % 2 == 0 || n % 3 == 0) return false;
        for (long i = 5; i * i <= n; i += 6)
            if (n % i == 0 || n % (i + 2) == 0) return false;   // 6k − 1 and 6k + 1
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(isPrime(sc.nextLong()));
    }
}`,
        tc: 'O(√n / 3)',
        sc: 'O(1)',
        why: 'Skips every multiple of 2 and 3.',
        gain: 'About three times fewer checks.',
      },
    ],
    edgeCases: ['1 is not prime.', '2 and 3 are prime.', 'Large prime squares such as 999983² need the loop to reach exactly √n.'],
    related: ['a2z-all-divisors', 'cses-1713', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-count-frequencies',
    viz: 'hash-count',
    gist: 'Count how many times each value appears in an array. Here the program reads n and the n values (|value| ≤ 10^9) and prints each distinct value with its count, in increasing order of value.',
    example: 'For 10 5 10 15 10 5 the counts are 5 → 2, 10 → 3, 15 → 1.',
    intuition:
      'The nested-loop way counts each value by scanning the whole array again, which is O(n²). A hash map stores value → count in one pass. When you also want the output sorted by value, a TreeMap keeps keys ordered, or you can sort the array and count runs of equal values.',
    pattern: { name: 'Frequency map', signals: ['How many times does each value occur?', 'Duplicates, most frequent, anagrams'] },
    dryRun: {
      input: '6\n10 5 10 15 10 5',
      steps: [
        { note: 'Read 10, 5, 10.', state: '{10:2, 5:1}' },
        { note: 'Read 15, 10, 5.', state: '{10:3, 5:2, 15:1}' },
        { note: 'Print in key order.', state: '5 2 / 10 3 / 15 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Nested loops with a visited array',
        idea: 'For each unvisited index, count equal values to its right and mark them visited.',
        code: java`
for (int i = 0; i < n; i++) {
    if (seen[i]) continue;
    int c = 1;
    for (int j = i + 1; j < n; j++) if (a[j] == a[i]) { seen[j] = true; c++; }
    // record (a[i], c)
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '10^10 steps for n = 10^5.',
      },
      {
        level: 'better',
        name: 'HashMap, then sort keys',
        idea: 'Count with HashMap.merge, then sort the keys for printing.',
        code: java`
Map<Integer, Integer> f = new HashMap<>();
for (int x : a) f.merge(x, 1, Integer::sum);
List<Integer> keys = new ArrayList<>(f.keySet()); Collections.sort(keys);`,
        tc: 'O(n + k log k)',
        sc: 'O(k)',
        why: 'Linear counting; the sort is only needed for ordered output.',
        gain: 'From quadratic to linear counting.',
      },
      {
        level: 'optimal',
        name: 'Sort and count runs',
        idea: 'After sorting, equal values sit together; each run length is a count.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        Arrays.sort(a);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; ) {
            int j = i;
            while (j < n && a[j] == a[i]) j++;   // a[i..j-1] is one run
            sb.append(a[i]).append(' ').append(j - i).append('\n');
            i = j;
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(1) extra besides the sort',
        why: 'Sorted output falls out for free, with no map overhead. If order does not matter, a HashMap alone is O(n).',
        gain: 'Ordered output with no extra structure.',
      },
    ],
    edgeCases: ['All values equal: one line with count n.', 'Negative values sort before positives.', 'When values are small (say 1..n), a plain int array of counts beats any map.'],
    related: ['a2z-highest-lowest-frequency', 'a2z-valid-anagram', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-highest-lowest-frequency',
    viz: 'hash-count',
    gist: 'Find the value that appears most often and the value that appears least often. Here the program reads n and the values and prints the most frequent and the least frequent value; ties go to the smaller value.',
    example: 'For 10 5 10 15 10 5 the most frequent is 10 (3 times) and the least frequent is 15 (once).',
    intuition:
      'Build a frequency map in one pass, then scan its entries once, keeping the best (highest count) and worst (lowest count) seen so far. Breaking ties by the smaller value makes the answer unique.',
    pattern: { name: 'Frequency map, then one scan', signals: ['Most or least frequent element', 'Mode of an array'] },
    dryRun: {
      input: '6\n10 5 10 15 10 5',
      steps: [
        { note: 'Counts.', state: '{5:2, 10:3, 15:1}' },
        { note: 'Scan: best by count is 10, worst is 15.', state: '10 15' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count each value with a full scan',
        idea: 'For each element, count its occurrences with an inner loop and update best and worst.',
        code: java`
for (int i = 0; i < n; i++) { int c = 0; for (int j = 0; j < n; j++) if (a[j] == a[i]) c++; /* compare c */ }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Recounts the same value many times.',
      },
      {
        level: 'optimal',
        name: 'Frequency map',
        idea: 'Count once with a map, then compare entries.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        Map<Integer, Integer> f = new HashMap<>();
        for (int i = 0; i < n; i++) f.merge(Integer.parseInt(st.nextToken()), 1, Integer::sum);
        int hi = 0, hiC = -1, lo = 0, loC = Integer.MAX_VALUE;
        for (Map.Entry<Integer, Integer> e : f.entrySet()) {
            int v = e.getKey(), c = e.getValue();
            if (c > hiC || (c == hiC && v < hi)) { hi = v; hiC = c; }
            if (c < loC || (c == loC && v < lo)) { lo = v; loC = c; }
        }
        System.out.println(hi + " " + lo);
    }
}`,
        tc: 'O(n)',
        sc: 'O(k), k distinct values',
        why: 'One pass to count, one pass over distinct values.',
        gain: 'Linear time.',
      },
    ],
    edgeCases: ['One distinct value: it is both the most and least frequent.', 'Ties need a rule; here the smaller value wins.'],
    related: ['a2z-count-frequencies', 'a2z-majority-element', '/t/arrays-hashing'],
  },
];
