import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1100, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1100_C: Lesson[] = [
  {
    id: 'cf-1826B',
    gist: 'Find the largest x such that taking every element modulo x makes the array a palindrome. Print 0 if x can be as large as you like.',
    example: 'a = 100 1 1000000000 → 999999900.',
    intuition:
      'Only mirrored pairs matter: we need aᵢ mod x = aⱼ mod x for each pair (i, n − 1 − i). Two numbers have the same remainder exactly when x divides their difference. So x must divide every difference |aᵢ − aⱼ|, and the largest such x is their gcd. If every difference is 0, the array is already a palindrome and any x works, which the problem asks to print as 0. Conveniently, gcd of all zeros is 0.',
    pattern: { name: 'Same remainder ⇔ divides the difference ⇒ gcd', signals: ['"mod x" equal for pairs', 'Maximise x', 'Differences up to 10⁹'] },
    dryRun: {
      input: 'a = 3 0 1 2 0 3 2 1',
      steps: [
        { note: 'Pairs (3,1), (0,2), (1,3), (2,0).', state: 'differences 2, 2, 2, 2' },
        { note: 'gcd of all differences.', state: '2' },
        { note: 'Check: mod 2 gives 1 0 1 0 0 1 0 1.', state: 'a palindrome → answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every x from the top',
        idea: 'For x = max + 1 down to 1, build the remainders and test for a palindrome.',
        code: java`
long largest(long[] a) {
    if (isPal(a, Long.MAX_VALUE)) return 0;
    long mx = 0;
    for (long v : a) mx = Math.max(mx, v);
    for (long x = mx; x >= 1; x--) if (isPal(a, x)) return x;
    return 1;
}
boolean isPal(long[] a, long x) {
    for (int i = 0, j = a.length - 1; i < j; i++, j--)
        if (a[i] % x != a[j] % x) return false;
    return true;
}`,
        tc: 'O(n · max a)',
        sc: 'O(1)',
        why: 'max a reaches 10⁹.',
      },
      {
        level: 'optimal',
        name: 'gcd of mirrored differences',
        idea: 'Fold gcd over |aᵢ − aₙ₋₁₋ᵢ| for the first half. Print the result; it is 0 when every pair is already equal.',
        gain: 'Turns a search over x into one pass, because "same remainder" is the same as "x divides the difference".',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StreamTokenizer in = new StreamTokenizer(br);
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            long[] a = new long[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
            long g = 0;
            for (int i = 0, j = n - 1; i < j; i++, j--) g = gcd(g, Math.abs(a[i] - a[j]));
            out.append(g).append('\n');
        }
        System.out.print(out);
    }

    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
}`,
        tc: 'O(n log max a)',
        sc: 'O(n)',
        why: 'gcd(0, d) = d, so starting from 0 needs no special case.',
      },
    ],
    edgeCases: ['n = 1: no pairs, answer 0.', 'Already a palindrome: answer 0, not 1.', 'Differences up to 10⁹ fit in int, but long is safer.'],
    related: ['cf-1765M', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1821B',
    gist: 'An array a became a′ by sorting one subarray. Find the longest subarray [l, r] whose sorting gives a′.',
    example: 'a = 6 7 3 4 4 6 5, a′ = 6 3 4 4 7 6 5 → 2 5.',
    intuition:
      'Positions where a and a′ differ must be inside the sorted segment, so they give the smallest possible [L, R]. Outside that, the segment can grow as long as a′ stays sorted: a sorted run in a′ that touches the segment could have been part of it, since sorting an already sorted piece changes nothing. So stretch L left while a′[L − 1] ≤ a′[L], and R right while a′[R + 1] ≥ a′[R].',
    pattern: { name: 'Find the core, then grow it greedily', signals: ['Compare an array with its changed version', 'Longest valid segment', 'Sortedness can extend a segment'] },
    dryRun: {
      input: 'a = 6 7 3 4 4 6 5, a′ = 6 3 4 4 7 6 5',
      steps: [
        { note: 'First and last differences (1-based).', state: 'L = 2, R = 5' },
        { note: 'Grow left: a′[1] = 6 > a′[2] = 3.', state: 'stop, L = 2' },
        { note: 'Grow right: a′[6] = 6 < a′[5] = 7.', state: 'stop, R = 5' },
        { note: 'Answer.', state: '2 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every segment',
        idea: 'For each (l, r), sort a copy of that segment and compare with a′; keep the longest match.',
        code: java`
int[] best(int[] a, int[] b) {
    int n = a.length, bl = -1, br = -1;
    for (int l = 0; l < n; l++)
        for (int r = l; r < n; r++) {
            int[] c = a.clone();
            Arrays.sort(c, l, r + 1);
            if (Arrays.equals(c, b) && (bl < 0 || r - l > br - bl)) { bl = l; br = r; }
        }
    return new int[]{bl + 1, br + 1};
}`,
        tc: 'O(n³ log n)',
        sc: 'O(n)',
        why: 'n up to 2·10⁵ rules this out.',
      },
      {
        level: 'optimal',
        name: 'Differences, then extend along sorted runs',
        idea: 'Find the first and last mismatch, then extend each end while a′ stays non-decreasing.',
        gain: 'Two linear scans, because extra elements are allowed only where a′ is already sorted.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StreamTokenizer in = new StreamTokenizer(br);
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            int[] a = new int[n], b = new int[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
            for (int i = 0; i < n; i++) { in.nextToken(); b[i] = (int) in.nval; }
            int l = 0, r = n - 1;
            while (a[l] == b[l]) l++;
            while (a[r] == b[r]) r--;
            while (l > 0 && b[l - 1] <= b[l]) l--;
            while (r < n - 1 && b[r + 1] >= b[r]) r++;
            out.append(l + 1).append(' ').append(r + 1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each index is passed at most twice.',
      },
    ],
    edgeCases: ['Equal values: use ≤ and ≥ when extending, since ties are still sorted.', 'The whole array may be the answer.', 'a ≠ a′ is guaranteed, so the mismatch loops always stop.'],
    related: ['cses-1621', '/t/two-pointers', '/t/sorting'],
  },
  {
    id: 'cf-1820B',
    gist: 'Row k of an n × n table is the binary string s rotated right by k. Find the largest rectangle made only of 1s.',
    example: 's = 011110 → 6.',
    intuition:
      'Each row is the row above shifted right by one. So a run of L ones (going around the end, since the string is cyclic) appears in every row, one step further right each time. A rectangle w wide fits in L − w + 1 consecutive rows before the run slides past it, so its area is w · (L − w + 1). That is largest when w is about half of L, giving ⌈(L + 1)/2⌉ · ⌊(L + 1)/2⌋. If s is all ones, the whole table is ones: n².',
    pattern: { name: 'Reduce a 2D grid to one number (longest cyclic run)', signals: ['Rows are shifts of one string', 'Largest all-ones rectangle', 'n up to 2·10⁵, so no real grid'] },
    dryRun: {
      input: 's = 011110',
      steps: [
        { note: 'Longest cyclic run of 1s (look at s + s).', state: 'L = 4' },
        { note: 'Try widths: 1·4, 2·3, 3·2, 4·1.', state: '4, 6, 6, 4' },
        { note: 'Best.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build the table, try every rectangle',
        idea: 'Make all n rows and check every rectangle for all ones.',
        code: java`
long maxRect(String s) {
    int n = s.length();
    char[][] g = new char[n][];
    for (int k = 0; k < n; k++) g[k] = (s.substring(n - k) + s.substring(0, n - k)).toCharArray();
    long best = 0;
    for (int x1 = 0; x1 < n; x1++)
        for (int y1 = 0; y1 < n; y1++)
            for (int x2 = x1; x2 < n; x2++)
                for (int y2 = y1; y2 < n; y2++) {
                    boolean ok = true;
                    for (int i = x1; i <= x2 && ok; i++)
                        for (int j = y1; j <= y2 && ok; j++) ok = g[i][j] == '1';
                    if (ok) best = Math.max(best, (long) (x2 - x1 + 1) * (y2 - y1 + 1));
                }
    return best;
}`,
        tc: 'O(n⁶)',
        sc: 'O(n²)',
        why: 'Even the table alone is 4·10¹⁰ cells for the largest n.',
      },
      {
        level: 'better',
        name: 'Longest run, try every width',
        idea: 'Find the longest cyclic run L once, then take the best w · (L − w + 1) over w = 1 … L.',
        gain: 'No table at all: O(n).',
        code: java`
// L = longest run of '1' in s + s (cap at n)
// best = max over w in [1, L] of w * (L - w + 1)`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Already fast enough; the formula below just skips the width loop.',
      },
      {
        level: 'optimal',
        name: 'Longest cyclic run, closed form',
        idea: 'If s has no 0, print n². Otherwise scan s + s for the longest run L and print ((L + 1) / 2) · ((L + 2) / 2).',
        gain: 'The product w · (L + 1 − w) peaks at the middle width.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String s = br.readLine().trim();
            long n = s.length();
            if (s.indexOf('0') < 0) { out.append(n * n).append('\n'); continue; }
            String d = s + s;
            long run = 0, longest = 0;
            for (int i = 0; i < d.length(); i++) {
                run = d.charAt(i) == '1' ? run + 1 : 0;
                longest = Math.max(longest, run);
            }
            out.append(((longest + 1) / 2) * ((longest + 2) / 2)).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Because s has a 0, no run in s + s can be longer than n − 1, so doubling is safe.',
      },
    ],
    edgeCases: ['All ones: n², which needs long for n = 2·10⁵.', 'All zeros: 0.', 'A run that wraps from the end to the start counts as one run.'],
    related: ['cf-1859B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1797B',
    gist: 'Flip exactly k cells (repeats allowed) of an n × n 0/1 grid so it equals its 180° rotation. Possible?',
    example: 'n = 4, k = 0 with mismatched pairs → NO.',
    intuition:
      'Cell (i, j) must match cell (n − 1 − i, n − 1 − j). Count the mismatched pairs m: each needs exactly one flip, so k must be at least m. Leftover flips must be wasted without breaking anything. Flipping one cell twice wastes 2, so an even leftover is always fine. An odd leftover needs a cell that is its own partner, the centre, which exists only when n is odd; flipping it changes nothing about the match.',
    pattern: { name: 'Minimum moves, then parity of the leftover', signals: ['Exactly k operations', 'Repeats allowed', 'Symmetry under rotation or reflection'] },
    dryRun: {
      input: 'n = 4, k = 3, grid 1011 / 1000 / 0101 / 1101',
      steps: [
        { note: 'Compare each cell with its rotated partner; count pairs once.', state: 'm = 1' },
        { note: 'k ≥ m, leftover 2.', state: 'even → YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every sequence of k flips',
        idea: 'Track every grid reachable with exactly k flips and see if one is symmetric.',
        code: java`
// reachable = {grid}
// repeat k times: reachable = every grid from reachable with one cell flipped
// answer = any grid in reachable equals its 180° rotation`,
        tc: 'O(2^(n²) · n² · k)',
        sc: 'O(2^(n²))',
        why: 'Only usable for tiny grids, like the checks we ran.',
      },
      {
        level: 'optimal',
        name: 'Count mismatched pairs, check parity',
        idea: 'm = mismatches / 2. Answer YES if k ≥ m and either n is odd or k − m is even.',
        gain: 'The parity argument replaces any search.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int t = next(in);
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = next(in), k = next(in);
            int[][] g = new int[n][n];
            for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) g[i][j] = next(in);
            long mismatched = 0;
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (g[i][j] != g[n - 1 - i][n - 1 - j]) mismatched++;
            long m = mismatched / 2;
            boolean ok = k >= m && (n % 2 == 1 || (k - m) % 2 == 0);
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }

    static int next(DataInputStream in) throws IOException {
        int c = in.read();
        while (c < '0' || c > '9') c = in.read();
        int r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return r;
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n²)',
        why: 'n² is at most 10⁶ cells, so a fast reader matters more than the logic.',
      },
    ],
    edgeCases: ['n = 1: the only cell is the centre, so any k works.', 'k = 0: YES only if already symmetric.', 'Count each pair once: every mismatch is seen from both cells.'],
    related: ['cf-1826B', '/t/arrays-hashing'],
  },
];
