import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1700, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1700_B: Lesson[] = [
  {
    id: 'cf-1983D',
    gist: 'Two arrays of distinct numbers. One move swaps two positions in a and, at the same time, two positions the same distance apart in b. Can the arrays be made equal?',
    example: 'a = 1 2 3, b = 1 3 2 → NO.',
    intuition:
      'First they must hold the same numbers. Then think about parity. Every move is one swap in a and one swap in b, so both arrays flip their permutation parity together, and the difference in parity never changes. If the parities start different, it is impossible. If they are the same, it is always possible. Sort a with neighbour swaps, pairing each one with a swap of b’s first two cells. Then sort b with neighbour swaps, pairing each with a swap of a’s first two cells. b still has the same parity as the now sorted a, so it needs an even number of swaps, and a gets its first two cells swapped an even number of times, ending sorted again. So the answer is: same numbers and same inversion parity.',
    pattern: { name: 'Look for an invariant: permutation parity', signals: ['Moves are swaps', 'Two things change together', 'Reachability rather than counting moves'] },
    dryRun: {
      input: 'a = 1 2 3, b = 1 3 2',
      steps: [
        { note: 'Same numbers in both arrays.', state: 'multiset ✓' },
        { note: 'a has 0 inversions (even).', state: 'a even' },
        { note: 'b has 1 inversion (3 before 2), odd.', state: 'b odd' },
        { note: 'Each move flips both parities, so they stay different forever.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS over pairs of arrays',
        idea: 'Search every state reachable by allowed moves.',
        code: java`
// state = (a, b); neighbours = all (l, r, p) with r - l = q - p`,
        tc: 'O((n!)² · n³)',
        sc: 'O((n!)²)',
        why: 'Only works for n ≤ 4.',
      },
      {
        level: 'better',
        name: 'Count inversions directly',
        idea: 'Check the multiset, then count inversions of each array with two loops.',
        gain: 'Uses the invariant.',
        code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (a[i] > a[j]) inv ^= 1;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '10¹⁰ for n = 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Parity from cycles',
        idea: 'Map each value to its rank. A permutation with c cycles has parity (n − c) mod 2.',
        gain: 'O(n log n) with no Fenwick tree to reset between tests.',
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

    static int parity(int[] x, int[] sorted) {
        int n = x.length;
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = Arrays.binarySearch(sorted, x[i]);
        boolean[] seen = new boolean[n];
        int cycles = 0;
        for (int i = 0; i < n; i++) {
            if (seen[i]) continue;
            cycles++;
            for (int j = i; !seen[j]; j = p[j]) seen[j] = true;
        }
        return (n - cycles) & 1;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] a = new int[n], b = new int[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            for (int i = 0; i < n; i++) b[i] = nextInt();
            int[] sa = a.clone(), sb = b.clone();
            Arrays.sort(sa);
            Arrays.sort(sb);
            boolean ok = Arrays.equals(sa, sb) && parity(a, sa) == parity(b, sa);
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates.',
      },
    ],
    edgeCases: ['Different numbers in the two arrays: NO at once.', 'n = 1: YES if the single values match.', 'Arrays already equal: YES with zero moves.'],
    related: ['cf-1798D', '/t/sorting'],
  },
  {
    id: 'cf-1982D',
    gist: 'A grid of heights, each cell snowy (0) or not (1). You may add any integer c to every cell of any k × k square, any number of times. Can the snowy total equal the non-snowy total?',
    example: 'Sample 1 → YES.',
    intuition:
      'Only the difference D = (snowy sum) − (other sum) matters. Adding c to a k × k square changes D by c · (zeros − ones in that square). Call that count w for each square. So the question is whether D can be cancelled by an integer combination of the w values. By Bézout, the combinations of a set of integers are exactly the multiples of their gcd. So: YES if D = 0, or if g = gcd of all |w| is nonzero and divides D. A 2D prefix sum gives every w in O(1).',
    pattern: { name: 'Bézout: integer combinations = multiples of the gcd', signals: ['Add any integer amount, any number of times', 'Only one total matters', 'Several fixed step sizes'] },
    dryRun: {
      input: '2 × 2 grid 3 4 / 6 7, all snowy, k = 2',
      steps: [
        { note: 'D = 3 + 4 + 6 + 7 − 0 = 20.', state: 'D = 20' },
        { note: 'The only 2 × 2 square has 4 zeros and 0 ones: w = 4.', state: 'g = 4' },
        { note: '20 is a multiple of 4: subtract 5 from every cell.', state: 'YES' },
        { note: 'All cells become negative, which the rules allow.', state: '✓' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search over operations',
        idea: 'Try small c on every square and see if D reaches 0.',
        code: java`
// BFS over reachable values of D`,
        tc: 'Unbounded',
        sc: 'Unbounded',
        why: 'No limit on how many operations or how big c is.',
      },
      {
        level: 'better',
        name: 'gcd, counting each square directly',
        idea: 'For every k × k square, count zeros and ones by looping inside it.',
        gain: 'Correct, using Bézout.',
        code: java`
for (each top-left (i, j)) for (x, y inside) w += lab[x][y] == '0' ? 1 : -1;`,
        tc: 'O(n · m · k²)',
        sc: 'O(1)',
        why: 'k can be 500.',
      },
      {
        level: 'optimal',
        name: '2D prefix sums for w',
        idea: 'Prefix sums of +1 (snowy) and −1 (not snowy) give each square\u2019s w in O(1).',
        gain: 'Linear in the grid size.',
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

    static int nextBit() throws IOException {
        int b = in.read();
        while (b != '0' && b != '1') b = in.read();
        return b - '0';
    }

    static long gcd(long a, long b) { while (b != 0) { long t = a % b; a = b; b = t; } return a; }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt(), k = nextInt();
            long[][] h = new long[n][m];
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) h[i][j] = nextInt();
            int[][] pre = new int[n + 1][m + 1];
            long d = 0;
            for (int i = 0; i < n; i++)
                for (int j = 0; j < m; j++) {
                    int s = nextBit() == 0 ? 1 : -1;
                    d += s * h[i][j];
                    pre[i + 1][j + 1] = pre[i][j + 1] + pre[i + 1][j] - pre[i][j] + s;
                }
            long g = 0;
            for (int i = k; i <= n; i++)
                for (int j = k; j <= m; j++)
                    g = gcd(g, Math.abs(pre[i][j] - pre[i - k][j] - pre[i][j - k] + pre[i - k][j - k]));
            boolean ok = d == 0 || (g != 0 && d % g == 0);
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n · m · log)',
        sc: 'O(n · m)',
        why: 'Sum of n · m is 2.5 · 10⁵.',
      },
    ],
    edgeCases: ['Every square has as many zeros as ones: g = 0, so YES only if D is already 0.', 'Only one label on the grid: the other sum counts as 0.', 'D can reach 2.5 · 10¹⁴, so use long.'],
    related: ['cf-2050F', 'cses-1652', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1948D',
    gist: 'A string of letters and ?. Replace each ? with a letter to make the longest substring whose first half equals its second half. Print that length.',
    example: 'code?????s → 10 (the whole string, as code? matched with ????s).',
    intuition:
      'Fix the half-length L. A tandem repeat of length 2L starting at i needs s[j] and s[j + L] to match for L positions in a row, where "match" means equal or either is a ?. So for each L, walk j from 0 and keep a running count of consecutive matching positions; if it reaches L, a repeat of length 2L exists. Try L from the largest down and stop at the first that works.',
    pattern: { name: 'Fix the shift, then count runs', signals: ['Compare a string with itself shifted by L', 'Wildcards that match anything', 'n up to a few thousand, so O(n²) is fine'] },
    dryRun: {
      input: 'zaabaabz',
      steps: [
        { note: 'L = 4: compare s[j] with s[j + 4]: z–a ✗, a–a ✓, a–b ✗, b–z ✗. Longest run 1 < 4.', state: 'L = 4 ✗' },
        { note: 'L = 3: z–b ✗, a–a ✓, a–a ✓, b–b ✓ → run 3 = L.', state: 'L = 3 ✓' },
        { note: 'The repeat is aab|aab at positions 1 to 6.', state: 'length 6' },
        { note: 'Answer 2 · 3 = 6.', state: 'answer 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every substring, check directly',
        idea: 'For each even-length substring compare its halves with wildcards.',
        code: java`
for (int i = 0; i < n; i++) for (int len = 2; i + len <= n; len += 2) if (halvesMatch(i, len)) best = Math.max(best, len);`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: '1.25 · 10¹¹ / 2 for n = 5000.',
      },
      {
        level: 'better',
        name: 'Same, but largest first',
        idea: 'Try lengths from longest to shortest and stop at the first hit.',
        gain: 'Often fast.',
        code: java`
for (int len = n - n % 2; len >= 2; len -= 2) for (int i = 0; i + len <= n; i++) if (halvesMatch(i, len)) return len;`,
        tc: 'O(n³) worst case',
        sc: 'O(1)',
        why: 'A string with no repeats still checks everything.',
      },
      {
        level: 'optimal',
        name: 'Running count per shift',
        idea: 'For each L, one pass over j counts consecutive matches of s[j] and s[j + L].',
        gain: 'Each shift costs O(n).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            char[] s = br.readLine().trim().toCharArray();
            int n = s.length, ans = 0;
            for (int len = n / 2; len >= 1 && ans == 0; len--) {
                int run = 0;
                for (int j = 0; j + len < n; j++) {
                    if (s[j] == s[j + len] || s[j] == '?' || s[j + len] == '?') {
                        if (++run == len) { ans = 2 * len; break; }
                    } else run = 0;
                }
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '1.25 · 10⁷ steps for n = 5000.',
      },
    ],
    edgeCases: ['Length 1: no even substring, answer 0.', 'All ?: the answer is the largest even number ≤ n.', 'No two equal letters and no ?: answer 0.'],
    related: ['cf-1781C', '/t/sliding-window'],
  },
];
