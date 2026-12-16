import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1400, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1400_E: Lesson[] = [
  {
    id: 'cf-1362C',
    gist: 'Add up the number of differing bits between i and i + 1 for every i from 0 to n − 1.',
    example: 'n = 5 → 1 + 2 + 1 + 3 + 1 = 8.',
    intuition:
      'Count bit by bit instead of pair by pair. Going from i to i + 1, bit 0 always flips, so it contributes n. Bit 1 flips every second step, so it flips ⌊n / 2⌋ times. Bit b flips once every 2ᵇ steps, giving ⌊n / 2ᵇ⌋. The answer is n + ⌊n/2⌋ + ⌊n/4⌋ + … until the term reaches 0.',
    pattern: { name: 'Contribution of each bit', signals: ['Sum of a bit quantity over a huge range', 'Counting up from 0', 'n up to 10¹⁸'] },
    dryRun: {
      input: 'n = 11',
      steps: [
        { note: 'Bit 0 flips 11 times.', state: '11' },
        { note: 'Bit 1: ⌊11/2⌋ = 5.', state: '16' },
        { note: 'Bit 2: 2. Bit 3: 1.', state: '19' },
        { note: 'Bit 4: 0, stop.', state: '19' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count each pair',
        idea: 'Bits that differ between i and i + 1 are the set bits of i XOR (i + 1).',
        code: java`
long total = 0;
for (long i = 0; i < n; i++) total += Long.bitCount(i ^ (i + 1));`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'n up to 10¹⁸.',
      },
      {
        level: 'optimal',
        name: 'Sum of n halved repeatedly',
        idea: 'Bit b flips ⌊n / 2ᵇ⌋ times, so keep halving n and adding.',
        gain: 'About 60 steps per test.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            long total = 0;
            while (n > 0) { total += n; n >>= 1; }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(log n)',
        sc: 'O(1)',
        why: 'The total is below 2n ≤ 2·10¹⁸, which fits in a long.',
      },
    ],
    edgeCases: ['n = 1: just 0 → 1, one flip.', 'n a power of two: the top bit flips once.', 'Read n as a long.'],
    related: ['/t/arrays-hashing'],
  },
  {
    id: 'cf-1350B',
    gist: 'Choose models by increasing index so each index divides the next and sizes strictly increase. Maximise how many are chosen.',
    example: 's = 1 4 2 3 6 4 9 → 3, for example indices 1, 3, 6 with sizes 1 2 4.',
    intuition:
      'This is a longest chain, so think DP: dp[i] is the longest valid chain ending at index i. The step before i must be a divisor of i with a smaller size. Instead of searching divisors of i, push forward: from each i, visit its multiples 2i, 3i, … and update them. The number of multiples over all i is n/1 + n/2 + n/3 + …, about n log n.',
    pattern: { name: 'DP over divisors using the harmonic sum', signals: ['Index i divides index j', 'Longest chain', 'n up to 10⁵'] },
    dryRun: {
      input: 's = 1 4 2 3 6 4 9',
      steps: [
        { note: 'i = 1 (size 1) updates 2..7: all bigger, dp = 2 for each.', state: 'dp = 1 2 2 2 2 2 2' },
        { note: 'i = 2 (size 4) updates 4 (3), 6 (4): 4 > 3 no, 4 = 4 no.', state: 'unchanged' },
        { note: 'i = 3 (size 2) updates 6 (4): 2 < 4, dp[6] = 3.', state: 'dp[6] = 3' },
        { note: 'Largest value.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every pair',
        idea: 'For each j, look at every earlier i that divides it.',
        code: java`
for (int j = 1; j <= n; j++)
    for (int i = 1; i < j; i++)
        if (j % i == 0 && s[i] < s[j]) dp[j] = Math.max(dp[j], dp[i] + 1);`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n up to 10⁵ gives 5·10⁹ checks.',
      },
      {
        level: 'optimal',
        name: 'Push to multiples',
        idea: 'Process i in increasing order and relax dp at every multiple of i.',
        gain: 'O(n log n) total.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] s = new int[n + 1], dp = new int[n + 1];
            for (int i = 1; i <= n; i++) { s[i] = nextInt(); dp[i] = 1; }
            int best = 1;
            for (int i = 1; i <= n; i++) {
                best = Math.max(best, dp[i]);
                for (int j = 2 * i; j <= n; j += i)
                    if (s[i] < s[j]) dp[j] = Math.max(dp[j], dp[i] + 1);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'dp[i] is final when we reach i, because every divisor of i is smaller and was processed earlier.',
      },
    ],
    edgeCases: ['One model: 1.', 'Strictly decreasing sizes: 1.', 'Equal sizes never extend a chain.'],
    related: ['cses-1637', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1215B',
    gist: 'For a list of non-zero integers, count the segments with negative product and the segments with positive product.',
    example: 'a = 5 −3 3 −1 1 → 8 negative, 7 positive.',
    intuition:
      'Only the sign matters, and the sign of a segment depends on how many negatives it holds. Let p be the parity of negatives in the prefix so far. A segment ending here is negative when the prefix before it had the opposite parity, and positive when it had the same parity. So keep counts of how many prefixes (including the empty one) had even and odd parity, and add them as you go.',
    pattern: { name: 'Prefix parity counting', signals: ['Count subarrays by a sign or parity', 'Product or XOR of a segment', 'Only two states matter'] },
    dryRun: {
      input: 'a = 5 −3 3 −1 1',
      steps: [
        { note: 'Start: even = 1, odd = 0, parity 0.', state: 'neg 0, pos 0' },
        { note: '5: parity 0. neg += odd 0, pos += even 1.', state: 'even 2' },
        { note: '−3: parity 1. neg += 2, pos += 0.', state: 'odd 1' },
        { note: '3: parity 1. neg += 2, pos += 1.', state: 'odd 2' },
        { note: '−1 then 1 add (3, 2) and (3, 3).', state: 'neg 8, pos 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every segment',
        idea: 'Grow a running sign from each left end.',
        code: java`
for (int l = 0; l < n; l++) {
    int sign = 1;
    for (int r = l; r < n; r++) {
        if (a[r] < 0) sign = -sign;
        if (sign < 0) neg++; else pos++;
    }
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Count prefix parities',
        idea: 'Two counters, one for even-parity prefixes and one for odd.',
        gain: 'Linear time, constant memory.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        long[] seen = {1, 0};
        int parity = 0;
        long neg = 0, pos = 0;
        for (int i = 0; i < n; i++) {
            in.nextToken();
            if (in.nval < 0) parity ^= 1;
            neg += seen[parity ^ 1];
            pos += seen[parity];
            seen[parity]++;
        }
        System.out.println(neg + " " + pos);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'The counts reach about 2·10¹⁰, so they must be long.',
      },
    ],
    edgeCases: ['All positive: every segment is positive.', 'One element: one count is 1, the other 0.', 'Zero never appears, so the product is never 0.'],
    related: ['cses-1661', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1195C',
    gist: 'Two rows of n students. Pick students left to right, alternating rows, with strictly increasing positions. Maximise the total height.',
    example: 'Rows 1 2 9 / 10 1 1 → 19: 10 from row 2, then 9 from row 1.',
    intuition:
      'Scan columns left to right. Keep best1 = the best total of a team whose last pick is in row 1 so far, and best2 the same for row 2. At column i, a team ending with row 1 here comes from the best team ending in row 2 earlier, plus h₁[i]. Skipping column i is also allowed, so each best only grows. Use the old values of both on the right-hand side so a column is not used twice.',
    pattern: { name: 'Two-state DP across columns', signals: ['Alternate between two rows or choices', 'Positions must increase', 'Maximise a total'] },
    dryRun: {
      input: 'Rows 9 3 5 7 3 / 5 8 1 4 5',
      steps: [
        { note: 'Column 1: best1 9, best2 5.', state: '9, 5' },
        { note: 'Column 2: best1 max(9, 5 + 3) = 9, best2 max(5, 9 + 8) = 17.', state: '9, 17' },
        { note: 'Column 3: best1 22, best2 17.', state: '22, 17' },
        { note: 'Column 4: best1 24, best2 26.', state: '24, 26' },
        { note: 'Column 5: best1 29, best2 29.', state: '29' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subset of columns, both starting rows',
        idea: 'Try each set of columns and alternate rows starting from either row.',
        code: java`
for (int mask = 1; mask < (1 << n); mask++)
    for (int start = 0; start < 2; start++) {
        long sum = 0;
        int row = start;
        for (int i = 0; i < n; i++)
            if ((mask >> i & 1) == 1) { sum += h[row][i]; row ^= 1; }
        best = Math.max(best, sum);
    }`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(1)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Two running bests',
        idea: 'new1 = max(best1, best2 + h₁[i]); new2 = max(best2, best1 + h₂[i]).',
        gain: 'One pass.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] top = new long[n], bottom = new long[n];
        for (int i = 0; i < n; i++) top[i] = nextInt();
        for (int i = 0; i < n; i++) bottom[i] = nextInt();
        long best1 = 0, best2 = 0;
        for (int i = 0; i < n; i++) {
            long n1 = Math.max(best1, best2 + top[i]);
            long n2 = Math.max(best2, best1 + bottom[i]);
            best1 = n1;
            best2 = n2;
        }
        System.out.println(Math.max(best1, best2));
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Totals reach 10¹⁴, so use long.',
      },
    ],
    edgeCases: ['n = 1: the taller of the two.', 'Skipping columns is allowed and sometimes best.', 'Update both bests from the old values.'],
    related: ['cses-1633', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1183D',
    gist: 'Choose candies so that every included type appears a different number of times. Maximise the number of candies.',
    example: 'Types 2 2 4 4 4 7 7 7 7 → 9: counts 4, 3, 2 are already distinct.',
    intuition:
      'Only the count of each type matters. Sort the counts from largest to smallest. Give the largest type all of its candies. Each next type gets as many as possible: its own count, but strictly less than what the previous type got. Once that limit hits 0, no more types can be added. Taking the biggest counts first never hurts, because a smaller count would only be squeezed further.',
    pattern: { name: 'Greedy with a strictly decreasing cap', signals: ['Counts must be distinct', 'Maximise the total', 'You may take fewer than available'] },
    dryRun: {
      input: 'Counts 5 4 4 3 (sorted)',
      steps: [
        { note: 'First type: 5.', state: 'cap 5, total 5' },
        { note: 'Next: min(4, 4) = 4.', state: 'total 9' },
        { note: 'Next: min(4, 3) = 3.', state: 'total 12' },
        { note: 'Next: min(3, 2) = 2.', state: 'total 14' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every amount per type',
        idea: 'For each type choose 0 … count, keep choices with distinct non-zero amounts.',
        code: java`
// Product of (count + 1) over all types; check distinctness for each choice.`,
        tc: 'Exponential',
        sc: 'O(types)',
        why: 'Only works for a few small types; useful to test the greedy.',
      },
      {
        level: 'optimal',
        name: 'Sort counts, take a decreasing cap',
        idea: 'cap = min(count, cap − 1) for each count in descending order; stop when cap reaches 0.',
        gain: 'O(n log n) for the sort.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int q = nextInt();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int n = nextInt();
            int[] cnt = new int[n + 1];
            for (int i = 0; i < n; i++) cnt[nextInt()]++;
            Arrays.sort(cnt);
            long total = 0;
            int cap = Integer.MAX_VALUE;
            for (int i = n; i >= 0 && cnt[i] > 0; i--) {
                cap = Math.min(cnt[i], cap - 1);
                if (cap <= 0) break;
                total += cap;
            }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting the count array ascending and walking from the end gives counts from largest down.',
      },
    ],
    edgeCases: ['All candies of one type: take them all.', 'Many types with count 1: only one of them fits.', 'The cap can drop below a type\u2019s count; take fewer candies then.'],
    related: ['/t/greedy', '/t/sorting'],
  },
];
