import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1200, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1200_F: Lesson[] = [
  {
    id: 'cf-1541B',
    gist: 'Distinct values aᵢ ≤ 2n. Count pairs i < j (1-based) with aᵢ · aⱼ = i + j.',
    example: 'a = 3 1 5 9 2 → 3 pairs.',
    intuition:
      'Fix i. For the equation to hold, i + j must be a multiple of aᵢ, so j can only be one of the values that make i + j divisible by aᵢ: they are spaced aᵢ apart. Also i + j ≤ 2n, so there are at most 2n / aᵢ candidates. Summed over all i, that is a harmonic series, about n log n checks.',
    pattern: { name: 'Divisibility jumps (harmonic sum)', signals: ['Product equals a sum of indices', 'Values bounded by a multiple of n', 'n up to 10⁵ rules out all pairs'] },
    dryRun: {
      input: 'a = 3 1 5 9 2',
      steps: [
        { note: 'i = 1, a₁ = 3: j must make 1 + j a multiple of 3, so j = 2, 5.', state: '3·1 = 3 = 1 + 2 ✓; 3·2 = 6 = 1 + 5 ✓' },
        { note: 'i = 2, a₂ = 1: every j > 2 is a candidate.', state: 'j = 3: 1·5 = 5 = 2 + 3 ✓' },
        { note: 'i = 3, a₃ = 5: j = 7 is past n.', state: 'none' },
        { note: 'Total.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Check every i < j.',
        code: java`
long count = 0;
for (int i = 1; i <= n; i++)
    for (int j = i + 1; j <= n; j++)
        if ((long) a[i] * a[j] == i + j) count++;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '10¹⁰ checks is too slow.',
      },
      {
        level: 'optimal',
        name: 'Jump j by aᵢ',
        idea: 'Start at the first j > i with (i + j) divisible by aᵢ, then step by aᵢ while j ≤ n.',
        gain: 'Only about 2n / aᵢ candidates per i; distinct values make the sum n log n.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            long[] a = new long[n + 1];
            for (int i = 1; i <= n; i++) { in.nextToken(); a[i] = (long) in.nval; }
            long count = 0;
            for (int i = 1; i <= n; i++) {
                long ai = a[i];
                long j = ai - i;
                while (j <= i) j += ai;
                for (; j <= n; j += ai)
                    if (ai * a[(int) j] == i + j) count++;
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Distinct values mean each aᵢ appears once, so the step sizes form a harmonic series.',
      },
    ],
    edgeCases: ['Indices are 1-based in the equation.', 'aᵢ = 1 makes every later j a candidate, but only one value is 1.', 'Start j above i, not at i.'],
    related: ['cf-1520D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1539C',
    gist: 'Split levels into groups where sorted neighbours differ by at most x. You may add up to k students of any level. Minimise the number of groups.',
    example: 'a = 1 1 5 8 12 13 20 22, k = 2, x = 3 → 2.',
    intuition:
      'Sort the levels. Each gap d > x between neighbours splits a group. Bridging it needs (d − 1) / x extra students. Every bridged gap saves exactly one group, no matter how expensive, so bridge the cheapest gaps first until k runs out.',
    pattern: { name: 'Sort the costs, buy cheapest first', signals: ['Each fix saves the same amount', 'Fixes have different costs', 'Limited budget'] },
    dryRun: {
      input: 'sorted 1 1 5 8 12 13 20 22, x = 3, k = 2',
      steps: [
        { note: 'Gaps over 3: 1→5 (4), 8→12 (4), 13→20 (7).', state: 'groups = 4' },
        { note: 'Costs: (4 − 1)/3 = 1, 1, (7 − 1)/3 = 2.', state: 'sorted 1 1 2' },
        { note: 'Bridge cost 1 twice.', state: 'k = 0, groups = 2' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of gaps to bridge',
        idea: 'For each subset of gaps, check that its cost fits in k and keep the best.',
        code: java`
// for mask in 0..2^g − 1: cost = sum of chosen gap costs
// if cost <= k: best = min(best, g + 1 − bits(mask))`,
        tc: 'O(2^g · g)',
        sc: 'O(g)',
        why: 'Exponential in the number of gaps.',
      },
      {
        level: 'optimal',
        name: 'Greedy on sorted gap costs',
        idea: 'Collect (d − 1) / x for every gap d > x, sort, and bridge from the cheapest while k allows.',
        gain: 'All gaps are worth the same, so cheapest-first is clearly best.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        long x = Long.parseLong(st.nextToken());
        long[] a = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        Arrays.sort(a);
        long[] need = new long[n];
        int g = 0;
        for (int i = 1; i < n; i++) {
            long d = a[i] - a[i - 1];
            if (d > x) need[g++] = (d - 1) / x;
        }
        Arrays.sort(need, 0, g);
        int groups = g + 1;
        for (int i = 0; i < g; i++) {
            if (need[i] > k) break;
            k -= need[i];
            groups--;
        }
        System.out.println(groups);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Values up to 10¹⁸, so read with Long.parseLong.',
      },
    ],
    edgeCases: ['k = 0: count the big gaps plus one.', 'Equal levels make a gap of 0.', 'A gap of exactly x needs nothing.'],
    related: ['cf-1671C', '/t/greedy', '/t/sorting'],
  },
  {
    id: 'cf-1536B',
    gist: 'Find the shortest string that is not a substring of s; among ties, the alphabetically smallest.',
    example: 'cleanairactbd → f.',
    intuition:
      'A string of length n has at most n substrings of each length. There are 26 one-letter strings, 676 two-letter and 17,576 three-letter ones. With n ≤ 1000, some three-letter string must be missing, so the answer has length at most 3. Try lengths 1, 2, 3 in order, and within a length try strings alphabetically.',
    pattern: { name: 'Pigeonhole bounds the answer, then enumerate', signals: ['Shortest missing substring', 'Small n against a big alphabet', 'Lexicographic tie break'] },
    dryRun: {
      input: 'aannttoonn',
      steps: [
        { note: 'Length 1: is a present? yes.', state: 'try b' },
        { note: 'b is missing.', state: 'answer b' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate with String.contains',
        idea: 'Build candidates by length and order; stop at the first not found with contains.',
        code: java`
String mex(String s) {
    for (int len = 1; ; len++) {
        // generate all strings of this length in order, return first with !s.contains(t)
    }
}`,
        tc: 'O(26³ · n)',
        sc: 'O(1)',
        why: 'Fine for one test but repeats the substring scan for each candidate.',
      },
      {
        level: 'optimal',
        name: 'Mark seen substrings of length 1, 2, 3',
        idea: 'Encode every substring of length up to 3 as a number, mark it, then scan the codes in order.',
        gain: 'One pass over s, then a scan of at most 18,278 codes.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            br.readLine();
            String s = br.readLine().trim();
            int n = s.length();
            boolean[] s1 = new boolean[26], s2 = new boolean[26 * 26], s3 = new boolean[26 * 26 * 26];
            for (int i = 0; i < n; i++) {
                int c0 = s.charAt(i) - 'a';
                s1[c0] = true;
                if (i + 1 < n) {
                    int c1 = s.charAt(i + 1) - 'a';
                    s2[c0 * 26 + c1] = true;
                    if (i + 2 < n) s3[(c0 * 26 + c1) * 26 + s.charAt(i + 2) - 'a'] = true;
                }
            }
            String ans = null;
            for (int c = 0; c < 26 && ans == null; c++)
                if (!s1[c]) ans = "" + (char) ('a' + c);
            for (int c = 0; c < 26 * 26 && ans == null; c++)
                if (!s2[c]) ans = "" + (char) ('a' + c / 26) + (char) ('a' + c % 26);
            for (int c = 0; c < 26 * 26 * 26 && ans == null; c++)
                if (!s3[c]) ans = "" + (char) ('a' + c / 676) + (char) ('a' + c / 26 % 26) + (char) ('a' + c % 26);
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + 26³)',
        sc: 'O(26³)',
        why: 'Numbers in base 26 keep the alphabetical order, so the first unmarked code is the answer.',
      },
    ],
    edgeCases: ['Shorter beats alphabetically smaller: "z" beats "aa".', 'All 26 letters present forces length 2 or more.', 'Never print the empty string.'],
    related: ['cf-1582C', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1520D',
    gist: 'Count pairs i < j with aⱼ − aᵢ = j − i.',
    example: 'a = 1 6 3 4 5 6 → 10 pairs.',
    intuition:
      'Move the terms around: aⱼ − j = aᵢ − i. So each element only matters through bᵢ = aᵢ − i, and the question is how many pairs share the same b. A group of size m gives m(m − 1) / 2 pairs.',
    pattern: { name: 'Rearrange to a key, then count equal keys', signals: ['Condition mixes values and indices', 'Pair counting', 'Move i-terms to one side'] },
    dryRun: {
      input: 'a = 1 6 3 4 5 6 (1-based)',
      steps: [
        { note: 'b = aᵢ − i.', state: '0 4 0 0 0 0' },
        { note: 'Key 0 appears 5 times.', state: '5·4/2 = 10' },
        { note: 'Key 4 appears once.', state: '0' },
        { note: 'Total.', state: '10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Check aⱼ − aᵢ == j − i for every pair.',
        code: java`
long count = 0;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        if (a[j] - a[i] == j - i) count++;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Count equal aᵢ − i on the fly',
        idea: 'Walk left to right; each element pairs with every earlier element of the same key, then bump that key.',
        gain: 'One pass with a counting array.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            int[] seen = new int[2 * n + 1];
            long count = 0;
            for (int i = 1; i <= n; i++) {
                in.nextToken();
                int key = (int) in.nval - i + n;
                count += seen[key];
                seen[key]++;
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'aᵢ − i lies in [1 − n, n − 1], so shift by n to index an array; the count needs long.',
      },
    ],
    edgeCases: ['Sorted 1 … n: all pairs count.', 'The answer can reach about 2·10¹⁰, so use long.', 'A new array per test keeps the total memory tied to the sum of n.'],
    related: ['cf-1541B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1514B',
    gist: 'Count arrays of n numbers in [0, 2ᵏ) whose AND is 0 and whose sum is as large as possible. Answer modulo 10⁹ + 7.',
    example: 'n = 2, k = 2 → 4.',
    intuition:
      'Look at each bit on its own. For the AND to be 0, at least one element must have this bit off. To make the sum largest, exactly one element has it off and the rest have it on. So for each of the k bits we only choose which element switches it off: n choices, independently. The count is nᵏ.',
    pattern: { name: 'Bits are independent: multiply choices', signals: ['Bitwise AND or OR across an array', 'Maximise the sum', 'Count arrays modulo a prime'] },
    dryRun: {
      input: 'n = 2, k = 2',
      steps: [
        { note: 'Bit 0: element 1 or 2 has it off.', state: '2 ways' },
        { note: 'Bit 1: same.', state: '2 ways' },
        { note: 'Multiply.', state: '4: (0,3) (1,2) (2,1) (3,0)' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate every array',
        idea: 'Try all (2ᵏ)ⁿ arrays, keep those with AND 0, and count those with the largest sum.',
        code: java`
// for each array in [0, 2^k)^n: if AND == 0, track best sum and its count`,
        tc: 'O(2^(nk) · n)',
        sc: 'O(n)',
        why: 'Only for tiny n and k; useful to confirm nᵏ.',
      },
      {
        level: 'optimal',
        name: 'nᵏ by repeated multiplication',
        idea: 'Multiply n into the answer k times, taking the remainder each time.',
        gain: 'The per-bit argument removes all search.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        final long MOD = 1_000_000_007L;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long n = Long.parseLong(st.nextToken());
            int k = Integer.parseInt(st.nextToken());
            long ans = 1;
            for (int i = 0; i < k; i++) ans = ans * n % MOD;
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(k)',
        sc: 'O(1)',
        why: 'k ≤ 20, so a plain loop is enough; fast power would also work.',
      },
    ],
    edgeCases: ['n = 1: the only array is [0], and 1ᵏ = 1.', 'Take the remainder after every multiplication.', 'Bits never interact, which is why the counts multiply.'],
    related: ['/t/greedy', '/t/recursion-backtracking'],
  },
];
