import { java } from '../../content/util';
import type { Lesson } from './types';

export const INTRO_A: Lesson[] = [
  {
    id: 'cses-1068',
    gist: 'Start from n. If it is even, halve it; if it is odd, multiply by 3 and add 1. Print every value until you reach 1.',
    example: 'n = 3 → 3 10 5 16 8 4 2 1',
    intuition:
      'There is nothing to search or optimise here: the rule tells you exactly what to do next. The only traps are overflow (odd values grow past 2^31) and printing a long sequence slowly.',
    pattern: {
      name: 'Direct simulation',
      signals: ['The statement gives a rule for the next value', 'You print every intermediate state', 'Values can grow larger than the input'],
    },
    dryRun: {
      input: 'n = 6',
      steps: [
        { note: 'Print the start value.', state: 'n = 6   out: 6' },
        { note: '6 is even, halve it.', state: 'n = 3   out: 6 3' },
        { note: '3 is odd, 3·3 + 1.', state: 'n = 10  out: 6 3 10' },
        { note: '10 is even.', state: 'n = 5   out: 6 3 10 5' },
        { note: '5 is odd, 5·3 + 1.', state: 'n = 16  out: 6 3 10 5 16' },
        { note: 'Halve until 1.', state: 'n = 1   out: 6 3 10 5 16 8 4 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate with int and print each number',
        idea: 'Follow the rule and call System.out.print for every value.',
        code: java`
int n = sc.nextInt();
while (true) {
    System.out.print(n + " ");   // one system call per value: slow
    if (n == 1) break;
    n = (n % 2 == 0) ? n / 2 : 3 * n + 1;   // int overflows for some n
}`,
        tc: 'O(L)',
        sc: 'O(1)',
        why: 'L is the length of the sequence. Correct idea, but int overflows and many small prints are slow.',
      },
      {
        level: 'optimal',
        name: 'Simulate with long and one buffered print',
        idea: 'Use long so 3n + 1 never overflows, collect output in a StringBuilder and print once.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long n = Long.parseLong(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (true) {
            sb.append(n).append(' ');
            if (n == 1) break;
            n = (n % 2 == 0) ? n / 2 : 3 * n + 1;
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(L)',
        sc: 'O(L) for the output buffer',
        why: 'Same number of steps, but no overflow and one write to the console.',
        gain: 'Fixes the overflow and turns thousands of slow prints into one.',
      },
    ],
    edgeCases: ['n = 1 prints just 1.', 'Intermediate values exceed 2^31 for some n under 10^6, so use long.'],
    related: ['cses-1094', 'cses-2165'],
  },
  {
    id: 'cses-1083',
    gist: 'You get n − 1 different numbers from 1 to n. Exactly one number from that range is missing; print it.',
    example: 'n = 5, numbers 2 3 1 5 → 4',
    intuition:
      'You know what the full set adds up to: 1 + 2 + … + n = n(n + 1) / 2. Subtract what you actually got and the difference is the missing number. No need to remember which numbers you saw.',
    pattern: {
      name: 'Expected minus actual (sum or XOR)',
      signals: ['A known full range with exactly one value missing', 'Values are distinct', 'Memory is tight or you want O(1) extra space'],
    },
    dryRun: {
      input: 'n = 5, a = [2, 3, 1, 5]',
      steps: [
        { note: 'Expected total of 1..5.', state: 'expected = 5·6/2 = 15' },
        { note: 'Add the numbers you got.', state: 'actual = 2 + 3 + 1 + 5 = 11' },
        { note: 'The gap is the missing value.', state: 'missing = 15 − 11 = 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every candidate',
        idea: 'For each value 1..n, scan the array to see whether it appears.',
        code: java`
long missing(int n, int[] a) {
    for (int v = 1; v <= n; v++) {
        boolean found = false;
        for (int x : a) if (x == v) { found = true; break; }
        if (!found) return v;
    }
    return -1;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Up to n candidates, each needing a full scan. Too slow for n = 2·10^5.',
      },
      {
        level: 'better',
        name: 'Mark what you saw',
        idea: 'Tick each number in a boolean array, then find the unticked one.',
        code: java`
long missing(int n, int[] a) {
    boolean[] seen = new boolean[n + 1];
    for (int x : a) seen[x] = true;
    for (int v = 1; v <= n; v++) if (!seen[v]) return v;
    return -1;
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Two linear passes, plus an array of n flags.',
        gain: 'Replaces the inner scan with an O(1) lookup.',
      },
      {
        level: 'optimal',
        name: 'Sum formula',
        idea: 'Expected sum minus actual sum. Use long because n(n + 1)/2 overflows int.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long n = Long.parseLong(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long sum = 0;
        while (st.hasMoreTokens()) sum += Long.parseLong(st.nextToken());
        System.out.println(n * (n + 1) / 2 - sum);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'One pass to add, constant memory.',
        gain: 'Drops the n-sized array: the sum already tells you everything.',
      },
    ],
    edgeCases: ['n = 2 with one number given.', 'The missing number can be 1 or n.', 'n(n + 1)/2 is about 2·10^10 for n = 2·10^5, so int overflows. XOR of 1..n with all inputs also works and never overflows.'],
    related: ['cses-1621', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1069',
    gist: 'Given a DNA string of A, C, G and T, find the length of the longest block of the same letter repeated in a row.',
    example: 'ATTCGGGA → 3 (GGG)',
    intuition:
      'A run ends the moment the letter changes. Walk the string once, keep the length of the current run, reset it to 1 on a change, and remember the best you have seen.',
    pattern: {
      name: 'Running streak counter',
      signals: ['Longest consecutive block of equal values', 'Contiguous, not a subsequence', 'One pass is enough because a run only depends on its neighbour'],
    },
    dryRun: {
      input: 's = ATTCGGGA',
      steps: [
        { note: 'Start: first letter is a run of 1.', state: 'i=0 A  cur=1 best=1' },
        { note: 'T differs from A: reset.', state: 'i=1 T  cur=1 best=1' },
        { note: 'T equals T: extend.', state: 'i=2 T  cur=2 best=2' },
        { note: 'C breaks the run.', state: 'i=3 C  cur=1 best=2' },
        { note: 'G, G, G: the run grows to 3.', state: 'i=6 G  cur=3 best=3' },
        { note: 'A resets. Answer is 3.', state: 'i=7 A  cur=1 best=3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Extend from every start',
        idea: 'From each index, count how far the same letter continues.',
        code: java`
int longest(String s) {
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
        int j = i;
        while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
        best = Math.max(best, j - i);
    }
    return best;
}`,
        tc: 'O(n²) worst case',
        sc: 'O(1)',
        why: 'A string of one repeated letter makes each start scan to the end.',
      },
      {
        level: 'optimal',
        name: 'One pass with a streak counter',
        idea: 'Compare each letter with the previous one: same means cur++, different means cur = 1.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int best = 1, cur = 1;
        for (int i = 1; i < s.length(); i++) {
            cur = (s.charAt(i) == s.charAt(i - 1)) ? cur + 1 : 1;
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Each character is looked at once.',
        gain: 'A run starting inside an earlier run can never be longer, so restarting from every index is wasted work.',
      },
    ],
    edgeCases: ['A single character gives 1.', 'The longest run can be at the very end, so update best inside the loop, not only on a change.'],
    related: ['cses-1141', '/t/sliding-window'],
  },
  {
    id: 'cses-1094',
    gist: 'You may add 1 to any element as many times as you like. Find the fewest additions so the array never decreases from left to right.',
    example: '[3, 2, 5, 1, 7] → 5 (2 becomes 3, 1 becomes 5)',
    intuition:
      'Each element only has to reach the value just before it, and raising it more would only make later elements work harder. So greedily lift each element to exactly the previous value when it is smaller.',
    pattern: {
      name: 'Greedy left-to-right fix',
      signals: ['Only increases allowed', 'The target is sorted or non-decreasing', 'Raising something more than needed can never help later'],
    },
    dryRun: {
      input: 'a = [3, 2, 5, 1, 7]',
      steps: [
        { note: 'First element stays.', state: 'prev=3 moves=0' },
        { note: '2 < 3: lift it by 1.', state: 'a[1]→3 prev=3 moves=1' },
        { note: '5 ≥ 3: fine, it becomes the new prev.', state: 'prev=5 moves=1' },
        { note: '1 < 5: lift it by 4.', state: 'a[3]→5 prev=5 moves=5' },
        { note: '7 ≥ 5: fine.', state: 'prev=7 moves=5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Add 1 at a time',
        idea: 'Repeatedly find the first drop and add 1 to it, counting each step.',
        code: java`
long moves(int[] a) {
    long moves = 0;
    for (int i = 1; i < a.length; i++)
        while (a[i] < a[i - 1]) { a[i]++; moves++; }
    return moves;
}`,
        tc: 'O(n + answer)',
        sc: 'O(1)',
        why: 'The answer can reach about 2·10^14, so stepping one unit at a time never finishes.',
      },
      {
        level: 'optimal',
        name: 'Add the whole gap at once',
        idea: 'When a[i] < prev, add prev − a[i] to the answer and treat a[i] as prev.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long prev = Long.parseLong(st.nextToken()), moves = 0;
        for (int i = 1; i < n; i++) {
            long x = Long.parseLong(st.nextToken());
            if (x < prev) moves += prev - x;   // lift x up to prev
            else prev = x;
        }
        System.out.println(moves);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'One pass, constant work per element.',
        gain: 'The number of unit steps is just the gap, so add it in one go.',
      },
    ],
    edgeCases: ['n = 1 needs 0 moves.', 'The answer can be near n · 10^9, so it needs long.', 'An already sorted array gives 0.'],
    related: ['cses-1074', '/t/greedy'],
  },
  {
    id: 'cses-1070',
    gist: 'Arrange the numbers 1..n so that no two neighbours differ by exactly 1. Print any such order, or say it is impossible.',
    example: 'n = 5 → 2 4 1 3 5',
    intuition:
      'Two even numbers always differ by at least 2, and so do two odd numbers. So print all evens, then all odds. The only risky spot is where the two halves meet, and starting the odds from 1 after the largest even keeps them far apart once n ≥ 4.',
    pattern: {
      name: 'Construction by parity',
      signals: ['"Print any arrangement that satisfies…"', 'The constraint is about neighbouring values', 'Small cases are impossible and need special handling'],
    },
    dryRun: {
      input: 'n = 6',
      steps: [
        { note: 'All evens in order.', state: '2 4 6' },
        { note: 'Then all odds in order.', state: '2 4 6 1 3 5' },
        { note: 'Check the join: 6 next to 1, difference 5.', state: 'OK' },
        { note: 'n = 2 or 3 cannot work: try them by hand.', state: 'n=3: every order has 1-2 or 2-3 adjacent' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every permutation',
        idea: 'Backtrack over permutations and stop at the first valid one.',
        code: java`
boolean place(int[] p, boolean[] used, int pos, int n) {
    if (pos == n) return true;
    for (int v = 1; v <= n; v++) {
        if (used[v] || (pos > 0 && Math.abs(p[pos - 1] - v) == 1)) continue;
        used[v] = true; p[pos] = v;
        if (place(p, used, pos + 1, n)) return true;
        used[v] = false;
    }
    return false;
}`,
        tc: 'O(n!) worst case',
        sc: 'O(n)',
        why: 'Fine for n ≤ 10, hopeless for n = 10^6.',
      },
      {
        level: 'optimal',
        name: 'Evens, then odds',
        idea: 'Handle n = 1 and n = 2, 3 separately; otherwise print evens then odds.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        if (n == 2 || n == 3) { System.out.println("NO SOLUTION"); return; }
        StringBuilder sb = new StringBuilder();
        for (int i = 2; i <= n; i += 2) sb.append(i).append(' ');
        for (int i = 1; i <= n; i += 2) sb.append(i).append(' ');
        System.out.println(sb.toString().trim());
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) for output',
        why: 'Each number is written once.',
        gain: 'A parity argument proves the order is valid, so no search is needed.',
      },
    ],
    edgeCases: ['n = 1 prints 1.', 'n = 2 and n = 3 have no answer.', 'n = 4 gives 2 4 1 3; check the join 4-1.'],
    related: ['cses-1092', 'cses-1755'],
  },
  {
    id: 'cses-1071',
    gist: 'Numbers 1, 2, 3, … are written into an infinite grid in a zig-zag spiral of L-shaped layers. For each query (row y, column x) print the number in that cell.',
    example: 'y = 2, x = 3 → 8',
    intuition:
      'Every cell belongs to layer z = max(y, x). Layer z holds the numbers from (z − 1)² + 1 up to z², and it is filled along an L. Even layers start at the top of column z and go down then left; odd layers start at the left of row z and go right then up. So the answer is the start or end of the layer plus how far along the L you are.',
    pattern: {
      name: 'Find the structure, then a closed formula',
      signals: ['Coordinates up to 10^9: you cannot build the grid', 'Many queries, each must be O(1)', 'The picture repeats in layers'],
    },
    dryRun: {
      input: 'Grid corner:\n 1  2  9 10\n 4  3  8 11\n 5  6  7 12\n16 15 14 13',
      steps: [
        { note: 'Query (2, 3): layer z = 3, odd.', state: 'layer 3 holds 5..9' },
        { note: 'Odd layer: row z goes right, column z goes up.', state: '(3,1)=5 (3,2)=6 (3,3)=7 (2,3)=8 (1,3)=9' },
        { note: 'x = z and y ≠ z, so count down from z².', state: '9 − 2 + 1 = 8' },
        { note: 'Query (4, 2): layer 4, even, y = z.', state: '16 − 2 + 1 = 15' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build the spiral',
        idea: 'Fill a grid up to the largest coordinate and read the cell.',
        code: java`
long[][] build(int size) {
    long[][] g = new long[size + 1][size + 1];
    long v = 1;
    for (int z = 1; z <= size; z++) {
        if (z % 2 == 0) { for (int y = 1; y <= z; y++) g[y][z] = v++; for (int x = z - 1; x >= 1; x--) g[z][x] = v++; }
        else            { for (int x = 1; x <= z; x++) g[z][x] = v++; for (int y = z - 1; y >= 1; y--) g[y][z] = v++; }
    }
    return g;
}`,
        tc: 'O(Z²)',
        sc: 'O(Z²)',
        why: 'Useful for checking the formula on small grids, but Z can be 10^9.',
      },
      {
        level: 'optimal',
        name: 'Layer formula',
        idea: 'z = max(y, x). Even z: x = z gives (z−1)² + y, else z² − x + 1. Odd z: y = z gives (z−1)² + x, else z² − y + 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long y = Long.parseLong(st.nextToken()), x = Long.parseLong(st.nextToken());
            long z = Math.max(y, x), base = (z - 1) * (z - 1);
            long v;
            if (z % 2 == 0) v = (x == z) ? base + y : z * z - x + 1;
            else            v = (y == z) ? base + x : z * z - y + 1;
            sb.append(v).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(1) per query',
        sc: 'O(1)',
        why: 'Just arithmetic on y and x.',
        gain: 'Turns a grid of 10^18 cells into four lines of maths.',
      },
    ],
    edgeCases: ['(1, 1) is 1.', 'z² reaches 10^18, which fits in long but not int.', 'The corner cell (z, z) belongs to both arms; both formulas give the same value there.'],
    related: ['cses-1072'],
  },
  {
    id: 'cses-1072',
    gist: 'For every k from 1 to n, count the ways to place two identical knights on a k×k board so that they do not attack each other.',
    example: 'k = 3 → 28',
    intuition:
      'Count everything, then subtract the bad cases. Any two squares: k²(k² − 1)/2 pairs. Two knights attack each other exactly when they sit on opposite corners of a 2×3 or 3×2 rectangle. A k×k board has (k − 1)(k − 2) rectangles of each shape, and each has 2 attacking pairs, so 4(k − 1)(k − 2) bad pairs.',
    pattern: {
      name: 'Complementary counting',
      signals: ['"Count pairs that do NOT …"', 'The bad pairs have a simple shape you can count', 'Answer for each k in O(1)'],
    },
    dryRun: {
      input: 'k = 3',
      steps: [
        { note: 'All pairs of squares.', state: '9·8/2 = 36' },
        { note: '2×3 and 3×2 rectangles in a 3×3 board.', state: '(3−1)(3−2) = 2 of each shape' },
        { note: 'Each rectangle has 2 attacking pairs.', state: 'bad = 4 · 2 = 8' },
        { note: 'Subtract.', state: '36 − 8 = 28' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every pair of squares',
        idea: 'Loop over all pairs and test the knight move.',
        code: java`
long count(int k) {
    long ok = 0;
    int cells = k * k;
    for (int a = 0; a < cells; a++)
        for (int b = a + 1; b < cells; b++) {
            int dr = Math.abs(a / k - b / k), dc = Math.abs(a % k - b % k);
            if (!((dr == 1 && dc == 2) || (dr == 2 && dc == 1))) ok++;
        }
    return ok;
}`,
        tc: 'O(k⁴) per k',
        sc: 'O(1)',
        why: 'n = 10^4 makes this astronomically slow.',
      },
      {
        level: 'better',
        name: 'Count attacked squares per square',
        idea: 'For each square, count the at most 8 squares a knight there attacks; bad pairs = total / 2.',
        code: java`
long count(int k) {
    int[] dr = {1, 2, 2, 1, -1, -2, -2, -1}, dc = {2, 1, -1, -2, -2, -1, 1, 2};
    long cells = (long) k * k, attacks = 0;
    for (int r = 0; r < k; r++)
        for (int c = 0; c < k; c++)
            for (int d = 0; d < 8; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr >= 0 && nr < k && nc >= 0 && nc < k) attacks++;
            }
    return cells * (cells - 1) / 2 - attacks / 2;
}`,
        tc: 'O(k²) per k',
        sc: 'O(1)',
        why: 'Still O(n³) over all k.',
        gain: 'Each square checks 8 neighbours instead of every other square.',
      },
      {
        level: 'optimal',
        name: 'Closed formula',
        idea: 'k²(k² − 1)/2 − 4(k − 1)(k − 2).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (long k = 1; k <= n; k++) {
            long sq = k * k;
            sb.append(sq * (sq - 1) / 2 - 4 * (k - 1) * (k - 2)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(1) per k, O(n) total',
        sc: 'O(1)',
        why: 'Pure arithmetic per k.',
        gain: 'Counts the bad pairs by their shape instead of square by square.',
      },
    ],
    edgeCases: ['k = 1 gives 0 (one square, no pair).', 'k = 2 gives 6: no knight can attack on a 2×2 board.', 'k⁴ is about 10^16 for k = 10^4, so use long.'],
    related: ['cses-1071', 'cses-1624'],
  },
  {
    id: 'cses-1092',
    gist: 'Split the numbers 1..n into two groups with equal sums. Print the groups, or say it is impossible.',
    example: 'n = 7 → {7, 6, 1} and {5, 4, 3, 2}, both sum 14',
    intuition:
      'The total is n(n + 1)/2. If it is odd, no split exists. If it is even, each group needs half of it. Take numbers from n downwards and put each one into group A while it still fits; any remainder left at the end is a single small number that is still unused, so it always fits exactly.',
    pattern: {
      name: 'Greedy fill from the largest',
      signals: ['Split 1..n (consecutive numbers) into equal sums', 'Every value from 1 to the target can be made', 'Print any valid split'],
    },
    dryRun: {
      input: 'n = 7, total 28, target 14',
      steps: [
        { note: 'Take 7: fits.', state: 'A={7} need=7' },
        { note: 'Take 6: fits.', state: 'A={7,6} need=1' },
        { note: '5, 4, 3, 2 are bigger than 1: skip to B.', state: 'B={5,4,3,2}' },
        { note: 'Take 1: fits exactly.', state: 'A={7,6,1} need=0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset',
        idea: 'Check all 2^n subsets for one that sums to half.',
        code: java`
boolean split(int n) {
    long total = (long) n * (n + 1) / 2;
    if (total % 2 != 0) return false;
    for (int mask = 0; mask < (1 << n); mask++) {
        long s = 0;
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) s += i + 1;
        if (s == total / 2) return true;
    }
    return false;
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(1)',
        why: 'Only works up to n ≈ 20.',
      },
      {
        level: 'optimal',
        name: 'Greedy from n down',
        idea: 'need = total/2. For i = n..1, if i ≤ need put i in A and subtract it, otherwise put it in B.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long total = (long) n * (n + 1) / 2;
        if (total % 2 != 0) { System.out.println("NO"); return; }
        long need = total / 2;
        List<Integer> a = new ArrayList<>(), b = new ArrayList<>();
        for (int i = n; i >= 1; i--) {
            if (i <= need) { a.add(i); need -= i; } else b.add(i);
        }
        StringBuilder sb = new StringBuilder("YES\n");
        sb.append(a.size()).append('\n');
        for (int x : a) sb.append(x).append(' ');
        sb.append('\n').append(b.size()).append('\n');
        for (int x : b) sb.append(x).append(' ');
        System.out.println(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each number is placed once.',
        gain: 'Because 1..i can make every sum up to i(i + 1)/2, the greedy never gets stuck.',
      },
    ],
    edgeCases: ['Possible exactly when n mod 4 is 0 or 3.', 'n = 1 and n = 2 give NO.', 'Use long for the total.'],
    related: ['cses-1623', 'cses-1070'],
  },
  {
    id: 'cses-1617',
    gist: 'Count how many binary strings of length n exist, modulo 10^9 + 7.',
    example: 'n = 3 → 8',
    intuition: 'Each position is 0 or 1 independently, so the count is 2ⁿ. The only work is computing a big power under a modulus.',
    pattern: {
      name: 'Modular exponentiation',
      signals: ['Answer is a power that overflows', '"Print modulo 10^9 + 7"', 'n can be large'],
    },
    dryRun: {
      input: 'n = 13 (binary 1101), fast power',
      steps: [
        { note: 'Lowest bit 1: multiply result by base.', state: 'res=2   base=2' },
        { note: 'Square base, bit 0: skip.', state: 'res=2   base=4' },
        { note: 'Square base, bit 1: multiply.', state: 'res=32  base=16' },
        { note: 'Square base, bit 1: multiply.', state: 'res=8192 base=256' },
      ],
    },
    approaches: [
      {
        level: 'better',
        name: 'Multiply by 2, n times',
        idea: 'Start at 1 and double n times, taking the modulus each time.',
        code: java`
long ans = 1, MOD = 1_000_000_007L;
for (int i = 0; i < n; i++) ans = ans * 2 % MOD;`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'n is at most 10^6 here, so this already passes.',
      },
      {
        level: 'optimal',
        name: 'Fast power (binary exponentiation)',
        idea: 'Square the base and multiply it in for every 1 bit of n.',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    static long pow(long b, long e) {
        long r = 1;
        b %= MOD;
        while (e > 0) {
            if ((e & 1) == 1) r = r * b % MOD;
            b = b * b % MOD;
            e >>= 1;
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        long n = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        System.out.println(pow(2, n));
    }
}`,
        tc: 'O(log n)',
        sc: 'O(1)',
        why: 'One squaring per bit of n.',
        gain: 'Works even when n is 10^18; you will reuse this function in many maths problems.',
      },
    ],
    edgeCases: ['Take the modulus after every multiplication, or the long overflows.', 'n = 1 gives 2.'],
    related: ['cses-1618', 'cses-2205'],
  },
];
