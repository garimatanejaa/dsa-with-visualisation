import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1600, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1600_A: Lesson[] = [
  {
    id: 'cf-1920C',
    gist: 'For each divisor k of n, cut the array into blocks of length k. Score a point if some m ≥ 2 makes all blocks equal after taking every value mod m.',
    example: '1 3 1 1 3 1 → 4 points.',
    intuition:
      'All blocks equal means aᵢ ≡ aᵢ₊ₖ (mod m) for every i. Two numbers match mod m exactly when m divides their difference. So m must divide every |aᵢ − aᵢ₊ₖ|, which means m divides their gcd. Some m ≥ 2 exists unless that gcd is exactly 1. A gcd of 0 means the blocks already match, and any m works.',
    pattern: { name: 'Equal mod m means m divides the difference', signals: ['Values equal after a modulus', 'Choose the modulus freely', 'Repeat over every divisor of n'] },
    dryRun: {
      input: 'a = 1 2 1 4',
      steps: [
        { note: 'k = 1: differences 1, 1, 3. gcd 1.', state: 'no point' },
        { note: 'k = 2: differences |1 − 1| = 0, |2 − 4| = 2. gcd 2.', state: 'point' },
        { note: 'k = 4: nothing to compare, gcd 0.', state: 'point' },
        { note: 'Total.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every m',
        idea: 'For each k and each m from 2 upward, reduce and compare blocks.',
        code: java`
for (int k : divisors(n))
    for (int m = 2; m <= 2 * n; m++)
        if (blocksMatch(a, k, m)) { points++; break; }`,
        tc: 'O(d(n) · n²)',
        sc: 'O(n)',
        why: 'Far too slow at n = 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'gcd of shifted differences',
        idea: 'For each divisor k, fold gcd over |aᵢ − aᵢ₊ₖ|; score when it is not 1.',
        gain: 'O(d(n) · n log n).',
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

    static int gcd(int x, int y) { return y == 0 ? x : gcd(y, x % y); }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            int points = 0;
            for (int k = 1; k <= n; k++) {
                if (n % k != 0) continue;
                int g = 0;
                for (int i = 0; i + k < n && g != 1; i++) g = gcd(g, Math.abs(a[i] - a[i + k]));
                if (g != 1) points++;
            }
            out.append(points).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(d(n) · n log n)',
        sc: 'O(n)',
        why: 'Stopping as soon as the gcd hits 1 saves time on the many divisors that fail.',
      },
    ],
    edgeCases: ['k = n always scores.', 'gcd 0: the blocks are already equal.', 'n = 1: one divisor, one point.'],
    related: ['cf-891A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1907E',
    gist: 'Count ordered triples (a, b, c) with a + b + c = n whose digit sums add up to the digit sum of n.',
    example: 'n = 11 → 9.',
    intuition:
      'Adding numbers loses digit sum every time a carry happens: each carry turns 10 in one column into 1 in the next. So the digit sums match exactly when the addition a + b + c has no carries. Then every column works on its own: the three digits must add up to n\u2019s digit d there. Three non-negative digits summing to d can be chosen in C(d + 2, 2) ways. Multiply over the digits of n.',
    pattern: { name: 'No carries means digits split independently', signals: ['Digit sums', 'Count ways to split n', 'Answer far too large to enumerate'] },
    dryRun: {
      input: 'n = 3141',
      steps: [
        { note: 'Digit 3 → C(5, 2) = 10.', state: '10' },
        { note: 'Digit 1 → C(3, 2) = 3.', state: '30' },
        { note: 'Digit 4 → C(6, 2) = 15.', state: '450' },
        { note: 'Digit 1 → 3.', state: '1350' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every pair (a, b)',
        idea: 'c = n − a − b; compare digit sums.',
        code: java`
for (int a = 0; a <= n; a++)
    for (int b = 0; a + b <= n; b++)
        if (ds(a) + ds(b) + ds(n - a - b) == ds(n)) count++;`,
        tc: 'O(n² · log n)',
        sc: 'O(1)',
        why: 'n up to 10⁷ and 10⁴ tests.',
      },
      {
        level: 'optimal',
        name: 'Product of C(d + 2, 2)',
        idea: 'For each digit d of n multiply (d + 1)(d + 2) / 2.',
        gain: 'O(digits).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String n = br.readLine().trim();
            long ways = 1;
            for (int i = 0; i < n.length(); i++) {
                long d = n.charAt(i) - '0';
                ways *= (d + 1) * (d + 2) / 2;
            }
            out.append(ways).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(log n) per test',
        sc: 'O(1)',
        why: 'The largest answer is 55⁷ ≈ 1.5·10¹², so use long.',
      },
    ],
    edgeCases: ['n = 0: only (0, 0, 0).', 'A zero digit contributes factor 1.', 'Order matters, so (1, 0, 0) and (0, 1, 0) differ.'],
    related: ['/t/arrays-hashing'],
  },
  {
    id: 'cf-1886C',
    gist: 'Delete one character at a time, each time making the smallest possible string, and glue all strings together. Report the character at position pos.',
    example: 'cab, pos 6 → b (cab + ab + a = "cababa").',
    intuition:
      'First find which string pos lands in: the strings have lengths n, n − 1, n − 2, …, so subtract lengths until pos fits. Say that string comes after d deletions. The smallest string after one deletion removes the first character that is bigger than the one after it, or the last character if none is. Doing this d times is the classic monotonic stack: push characters, and pop the top while it is bigger than the new character and deletions remain. If deletions remain at the end, drop them from the back.',
    pattern: { name: 'Monotonic stack for smallest string after deletions', signals: ['Remove characters to get the lexicographically smallest result', 'Repeated greedy deletions', 'Large length, so no simulation'] },
    dryRun: {
      input: 'abcd, pos 9',
      steps: [
        { note: 'Lengths 4, 3: pos 9 → 5 → 2 in the third string.', state: 'd = 2' },
        { note: 'Push a, b, c, d: nothing is bigger than the next.', state: 'stack abcd' },
        { note: 'Two deletions left: drop from the back.', state: 'ab' },
        { note: 'Position 2.', state: 'b' },
      ],
    },
    viz: 'nge',
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every deletion',
        idea: 'Try every deletion each step and keep the smallest string.',
        code: java`
String cur = s;
while (cur.length() > 1) {
    String best = null;
    for (int i = 0; i < cur.length(); i++) {
        String c = cur.substring(0, i) + cur.substring(i + 1);
        if (best == null || c.compareTo(best) < 0) best = c;
    }
    cur = best;
}`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'n up to 10⁶.',
      },
      {
        level: 'optimal',
        name: 'Stack with a deletion budget',
        idea: 'Find d from pos, run the stack with at most d pops, trim the rest from the end.',
        gain: 'O(n).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String s = br.readLine().trim();
            long pos = Long.parseLong(br.readLine().trim());
            int n = s.length();
            long len = n;
            int deletions = 0;
            while (pos > len) { pos -= len; len--; deletions++; }
            char[] stack = new char[n];
            int top = 0;
            for (int i = 0; i < n; i++) {
                char c = s.charAt(i);
                while (deletions > 0 && top > 0 && stack[top - 1] > c) { top--; deletions--; }
                stack[top++] = c;
            }
            out.append(stack[(int) pos - 1]);
        }
        System.out.println(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Leftover deletions remove from the end, but pos is always inside the kept part, so we never need to shrink top.',
      },
    ],
    edgeCases: ['pos in the first string: no deletions.', 'Sorted strings: deletions always come from the end.', 'pos needs long: it reaches about 5·10¹¹.'],
    related: ['/t/stacks-queues', '/t/greedy'],
  },
  {
    id: 'cf-1856C',
    gist: 'You may add 1 to aᵢ only when aᵢ ≤ aᵢ₊₁. With at most k additions, how large can the maximum get?',
    example: 'a = 1 3 4 5 1, k = 6 → 7.',
    intuition:
      'Fix the position i that becomes the maximum, with target x. To raise aᵢ to x, aᵢ₊₁ must reach at least x − 1, then aᵢ₊₂ at least x − 2, and so on. The chain stops at the first j already high enough, where aⱼ ≥ x − (j − i). The cost is the sum of the shortfalls before it. If no j stops it, the target is impossible. Larger x never costs less, so binary search x for each i.',
    pattern: { name: 'Binary search the answer, check by a chain', signals: ['Maximise a value with a budget', 'Raising one element depends on its neighbour', 'Small n, large values'] },
    dryRun: {
      input: 'a = 1 3 4 5 1, k = 6, try i = 2 (value 3), x = 7',
      steps: [
        { note: 'a₂ needs 7: shortfall 4.', state: 'cost 4' },
        { note: 'a₃ needs 6: shortfall 2.', state: 'cost 6' },
        { note: 'a₄ needs 5: already 5, chain stops.', state: 'cost 6 ≤ 6' },
        { note: 'x = 8 would cost 9.', state: 'answer 7' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Try every target linearly',
        idea: 'For each i, try x = aᵢ, aᵢ + 1, … until the chain fails.',
        code: java`
for (int i = 0; i < n; i++)
    for (long x = a[i]; cost(i, x) <= k; x++) best = Math.max(best, x);`,
        tc: 'O(n² · k)',
        sc: 'O(1)',
        why: 'k up to 10⁸.',
      },
      {
        level: 'optimal',
        name: 'Binary search per position',
        idea: 'For each i, binary search the largest x whose chain cost fits in k.',
        gain: 'O(n² log V).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static long[] a;
    static int n;

    static boolean fits(int i, long x, long k) {
        long cost = 0;
        for (int j = i; j < n; j++) {
            long need = x - (j - i);
            if (a[j] >= need) return cost <= k;
            cost += need - a[j];
            if (cost > k) return false;
        }
        return false;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            n = Integer.parseInt(st.nextToken());
            long k = Long.parseLong(st.nextToken());
            a = new long[n];
            st = new StringTokenizer(br.readLine());
            long best = 0;
            for (int i = 0; i < n; i++) { a[i] = Long.parseLong(st.nextToken()); best = Math.max(best, a[i]); }
            for (int i = 0; i < n; i++) {
                long lo = a[i], hi = best + k;
                while (lo < hi) {
                    long mid = (lo + hi + 1) / 2;
                    if (fits(i, mid, k)) lo = mid; else hi = mid - 1;
                }
                best = Math.max(best, lo);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n² log(V + k))',
        sc: 'O(n)',
        why: 'The last element can never be raised, so a chain that runs off the end fails.',
      },
    ],
    edgeCases: ['The last element cannot increase.', 'The current maximum is always reachable at cost 0.', 'Stop adding cost once it passes k, to avoid overflow and waste.'],
    related: ['cf-1701C', '/t/binary-search'],
  },
];
