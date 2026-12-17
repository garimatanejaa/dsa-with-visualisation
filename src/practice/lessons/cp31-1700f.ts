import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1700, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1700_F: Lesson[] = [
  {
    id: 'cf-1557C',
    gist: 'Count arrays of n numbers, each below 2ᵏ, where the AND of all of them is at least their XOR. Answer mod 10⁹ + 7.',
    example: 'n = 3, k = 1 → 5.',
    intuition:
      'Compare AND and XOR bit by bit from the top: the first bit where they differ decides. In one bit, the AND is 1 only if every number has a 1 there. If n is odd, all ones also makes the XOR 1, so AND can never beat XOR in any bit; we need every bit equal. Ways for a bit to be equal: all ones (1 way) or an even number of ones that is not all (2ⁿ⁻¹ ways), so the answer is (2ⁿ⁻¹ + 1)ᵏ. If n is even, all ones gives AND 1 and XOR 0: Moamen wins right there, and every lower bit is free (2ⁿ ways each). Otherwise the bit must be equal: an even count of ones but not all, 2ⁿ⁻¹ − 1 ways. Build the count from the lowest bit up: f(i) = (2ⁿ⁻¹ − 1) · f(i − 1) + (2ⁿ)ⁱ⁻¹.',
    pattern: { name: 'Decide bit by bit from the top', signals: ['Compare two bitwise results', 'Count arrays, not find one', 'Parity of n changes the answer'] },
    dryRun: {
      input: 'n = 2, k = 1',
      steps: [
        { note: 'n is even. One bit: two numbers, each 0 or 1.', state: '4 arrays' },
        { note: 'All ones (1, 1): AND 1, XOR 0, win. That is 1 way, with 2⁰ ways for the bits below.', state: '+1' },
        { note: 'Equal bits with an even number of ones, not all: (0, 0). 2¹ − 1 = 1 way.', state: '+1' },
        { note: 'Total 2.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every array',
        idea: 'Compute AND and XOR for all (2ᵏ)ⁿ arrays.',
        code: java`
// for each array: if (and >= xor) count++`,
        tc: 'O(2ᵏⁿ · n)',
        sc: 'O(n)',
        why: 'k and n reach 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Sum over the first deciding bit',
        idea: 'For n even, ans = eᵏ + Σⱼ eʲ · (2ⁿ)ᵏ⁻¹⁻ʲ with e = 2ⁿ⁻¹ − 1, using fast power for each term.',
        gain: 'Polynomial.',
        code: java`
for (int j = 0; j < k; j++) ans += pow(e, j) * pow(full, k - 1 - j);`,
        tc: 'O(k log k)',
        sc: 'O(1)',
        why: 'Fine, but the recurrence avoids the repeated powers.',
      },
      {
        level: 'optimal',
        name: 'Recurrence from the lowest bit',
        idea: 'n odd: (2ⁿ⁻¹ + 1)ᵏ. n even: f(0) = 1, f(i) = e · f(i − 1) + (2ⁿ)ⁱ⁻¹.',
        gain: 'O(k) with one running power.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    static long power(long b, long e) {
        long r = 1;
        b %= MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
            long half = power(2, n - 1);
            long ans;
            if (n % 2 == 1) ans = power(half + 1, k);
            else {
                long e = (half - 1 + MOD) % MOD, full = power(2, n), lower = 1;
                ans = 1;
                for (int i = 1; i <= k; i++) {
                    ans = (e * ans + lower) % MOD;
                    lower = lower * full % MOD;
                }
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(k + log n)',
        sc: 'O(1)',
        why: 'One loop over the bits.',
      },
    ],
    edgeCases: ['k = 0: only the all-zero array, answer 1.', 'n = 1: AND equals XOR always, answer 2ᵏ.', 'n even: a bit where every number has a 1 is exactly where AND beats XOR.'],
    related: ['cf-1879D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1528B',
    gist: 'Pair up 2n points on a line so that any two segments are either nested or the same length. Count such pairings mod 998244353.',
    example: 'n = 3 → 6.',
    intuition:
      'Look at the segments that are not inside any other segment. No two of them are nested, so they must all have the same length. There are two cases. First, their endpoints use up every point: then the points split into equal blocks, each pairing i with i + L, which works exactly when L divides n. That gives d(n) pairings, the number of divisors of n. Second, some points in the middle are not their endpoints: then the outer segments must be c parallel ones, [1, 2n − c + 1], [2, 2n − c + 2], …, [c, 2n], wrapped around a smaller good pairing of n − c pairs. Every smaller size from 1 to n − 1 can sit in the middle, so this case gives dp[1] + … + dp[n − 1]. Together: dp[n] = (dp[1] + … + dp[n − 1]) + d(n).',
    pattern: { name: 'Prefix-sum DP plus a divisor count', signals: ['Count structures that nest or repeat', 'A small case gives a sequence 1, 3, 6, …', 'n up to 10⁶ needs O(n log n)'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'dp[1] = d(1) = 1.', state: 'dp 1' },
        { note: 'dp[2] = dp[1] + d(2) = 1 + 2 = 3.', state: 'dp 1 3' },
        { note: 'dp[3] = dp[1] + dp[2] + d(3) = 4 + 2 = 6.', state: 'dp 1 3 6' },
        { note: 'Answer 6.', state: 'answer 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pairing',
        idea: 'Generate all perfect matchings and check every pair of segments.',
        code: java`
// (2n - 1)!! matchings, each checked in O(n²)`,
        tc: 'O((2n)!! · n²)',
        sc: 'O(n)',
        why: 'Only works for n ≤ 6 or so.',
      },
      {
        level: 'better',
        name: 'DP with divisors counted by trial division',
        idea: 'Same recurrence, but count d(i) by testing every number up to √i.',
        gain: 'Polynomial.',
        code: java`
for (int i = 1; i <= n; i++) { int d = countDivisors(i); dp[i] = (prefix + d) % MOD; prefix += dp[i]; }`,
        tc: 'O(n √n)',
        sc: 'O(n)',
        why: '10⁹ steps for n = 10⁶ in one second is too slow.',
      },
      {
        level: 'optimal',
        name: 'Divisor sieve + prefix sum',
        idea: 'Add 1 to every multiple of every i to get d(·) for all numbers, then run the recurrence.',
        gain: 'O(n log n).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        final long MOD = 998244353L;
        int[] d = new int[n + 1];
        for (int i = 1; i <= n; i++) for (int j = i; j <= n; j += i) d[j]++;
        long prefix = 0, dp = 0;
        for (int i = 1; i <= n; i++) {
            dp = (prefix + d[i]) % MOD;
            prefix = (prefix + dp) % MOD;
        }
        System.out.println(dp);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'About 1.4 · 10⁷ sieve steps.',
      },
    ],
    edgeCases: ['n = 1: one pairing.', 'Take the modulo on the prefix sum, not only on dp.', 'd(n) counts the "all the same length" pairings, one per divisor.'],
    related: ['cses-1633', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1516C',
    gist: 'Remove as few elements as possible so the array cannot be split into two groups with equal sums. Print how many and which.',
    example: 'a = 6 3 9 12 → remove 1 element: index 2 (the 3).',
    intuition:
      'If the total is odd, or no subset reaches half the total (a subset-sum check), the array is already good: remove nothing. Otherwise one removal is always enough. Divide every number by the largest power of two that divides all of them; this does not change whether a split exists. Now at least one number is odd. The total is even (it splits), so removing an odd number leaves an odd total, which can never split. Picking the element with the fewest factors of two does exactly that without dividing anything.',
    pattern: { name: 'Subset sum + a parity trick', signals: ['"Cannot be split into two equal halves"', 'Small n and small values', 'An odd total can never split evenly'] },
    viz: 'dp-table',
    dryRun: {
      input: 'a = 6 3 9 12',
      steps: [
        { note: 'Total 30, half 15: 6 + 9 = 15, so it splits.', state: 'not good' },
        { note: 'Factors of two: 6 → 1, 3 → 0, 9 → 0, 12 → 2.', state: 'min 0' },
        { note: 'Remove the first with the fewest: index 2 (value 3).', state: 'remove 3' },
        { note: 'Remaining total 27 is odd, so no split exists.', state: 'answer 1, index 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of removals',
        idea: 'For r = 0, 1, 2, …, try every set of r removals and test splittability.',
        code: java`
// for r = 0..n: for each r-subset removed: if (!canSplit(rest)) answer`,
        tc: 'Exponential in the worst case',
        sc: 'O(n · sum)',
        why: 'Fine if one removal always works, which we have not shown yet.',
      },
      {
        level: 'better',
        name: 'Try each single removal',
        idea: 'Knowing one removal is enough, test each element by rerunning subset sum.',
        gain: 'Polynomial.',
        code: java`
for (int i = 0; i < n; i++) if (!canSplit(without(i))) return i;`,
        tc: 'O(n² · sum)',
        sc: 'O(sum)',
        why: 'About 2 · 10⁹ steps at the limits.',
      },
      {
        level: 'optimal',
        name: 'One subset sum, then the fewest factors of two',
        idea: 'Check splittability once with a subset-sum table; if it splits, remove the element with the lowest trailing-zero count.',
        gain: 'One subset sum and one pass.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        int sum = 0;
        for (int i = 0; i < n; i++) { a[i] = Integer.parseInt(st.nextToken()); sum += a[i]; }
        boolean splits = false;
        if (sum % 2 == 0) {
            boolean[] reach = new boolean[sum + 1];
            reach[0] = true;
            for (int x : a)
                for (int s = sum - x; s >= 0; s--)
                    if (reach[s]) reach[s + x] = true;
            splits = reach[sum / 2];
        }
        if (!splits) { System.out.println(0); return; }
        int best = 0;
        for (int i = 1; i < n; i++) if (Integer.numberOfTrailingZeros(a[i]) < Integer.numberOfTrailingZeros(a[best])) best = i;
        System.out.println(1);
        System.out.println(best + 1);
    }
}`,
        tc: 'O(n · sum)',
        sc: 'O(sum)',
        why: 'sum ≤ 2 · 10⁵, so at most 2 · 10⁷ steps.',
      },
    ],
    edgeCases: ['Odd total: already good, print 0.', 'All equal and n even: every element has the same factors of two; removing any one works.', 'Any valid index is accepted.'],
    related: ['cses-1745', '/t/dynamic-programming'],
  },
];
