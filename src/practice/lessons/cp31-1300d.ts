import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1300, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1300_D: Lesson[] = [
  {
    id: 'cf-1561C',
    gist: 'A hero must beat monsters cave by cave, gaining 1 power per kill, and must beat each monster with power strictly above its armour. Choose the cave order to minimise the starting power.',
    example: 'caves [10 15 8] and [12 11] → 13.',
    intuition:
      'First boil each cave down to two numbers. To survive monster j (counting from 0) in a cave, power on entry must exceed aⱼ − j, so the cave needs entry power need = max(aⱼ − j) + 1, and it gives k extra power. Then order: visiting caves by increasing need is best, because a cave with a smaller need never blocks one with a larger need. Walking in that order, the start power must be at least need − (power gained so far) for each cave.',
    pattern: { name: 'Reduce each item to (requirement, reward), sort by requirement', signals: ['Power grows as you go', 'Choose an order', 'Minimum starting value'] },
    dryRun: {
      input: 'caves [10 15 8] and [12 11]',
      steps: [
        { note: 'Cave 1: 10 − 0, 15 − 1, 8 − 2 → max 14, need 15, gives 3.', state: '(15, 3)' },
        { note: 'Cave 2: 12 − 0, 11 − 1 → max 12, need 13, gives 2.', state: '(13, 2)' },
        { note: 'Order by need: cave 2 then cave 1.', state: 'start ≥ 13 and ≥ 15 − 2' },
        { note: 'Answer.', state: '13' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every order, every start',
        idea: 'Try all cave orders and, for each, find the smallest start by simulation.',
        code: java`
// for each permutation of caves:
//   start = smallest p that survives the whole walk (simulate)
// answer = min over permutations`,
        tc: 'O(n! · Σk)',
        sc: 'O(n)',
        why: 'Factorial in the number of caves.',
      },
      {
        level: 'optimal',
        name: 'Sort caves by need',
        idea: 'Compute (need, k) per cave, sort by need, and track the best start as max(need − gained).',
        gain: 'One sort; the order is decided by the exchange argument.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int t = nextInt(in);
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(in);
            long[][] caves = new long[n][2];
            for (int i = 0; i < n; i++) {
                int k = nextInt(in);
                long need = Long.MIN_VALUE;
                for (int j = 0; j < k; j++) need = Math.max(need, (long) nextInt(in) - j + 1);
                caves[i][0] = need;
                caves[i][1] = k;
            }
            Arrays.sort(caves, (x, y) -> Long.compare(x[0], y[0]));
            long gained = 0, ans = 0;
            for (long[] c : caves) {
                ans = Math.max(ans, c[0] - gained);
                gained += c[1];
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }

    static int nextInt(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }
}`,
        tc: 'O(Σk + n log n)',
        sc: 'O(n)',
        why: 'Up to 10⁵ tests, so the input reader must be fast.',
      },
    ],
    edgeCases: ['One monster: armour + 1.', 'Later monsters in a cave get easier by one per earlier kill.', 'Ties in need can go in any order.'],
    related: ['cf-1539C', '/t/greedy', '/t/sorting'],
  },
  {
    id: 'cf-1498B',
    gist: 'Pack rectangles of height 1 and power-of-two widths into a box of width W. Find the smallest height.',
    example: 'widths 2 8 8 2 2 8, W = 10 → 3.',
    intuition:
      'Fill one row at a time, always placing the widest rectangle that still fits. With power-of-two widths this never wastes space: any gap left after the big pieces is a multiple of the smaller widths still to place, so a smaller piece can always use it. Counting widths per power of two lets each row be filled in about 20 steps.',
    pattern: { name: 'Greedy bin filling with power-of-two sizes', signals: ['Sizes are powers of two', 'Minimise rows or bins', 'Largest first works because sizes divide each other'] },
    dryRun: {
      input: 'widths 2 8 8 2 2 8, W = 10',
      steps: [
        { note: 'Counts: 8 → 3, 2 → 3.', state: 'rows = 0' },
        { note: 'Row 1: one 8, then one 2.', state: 'left 8:2, 2:2' },
        { note: 'Row 2: one 8, one 2.', state: 'left 8:1, 2:1' },
        { note: 'Row 3: one 8, one 2.', state: '3 rows' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every assignment to rows',
        idea: 'For h = 1, 2, …, try every way to put rectangles in h rows.',
        code: java`
// for h in 1..n: for each assignment of n rectangles to h rows:
//   if every row's total width <= W: return h`,
        tc: 'O(hⁿ)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'better',
        name: 'Multiset, largest first',
        idea: 'Keep remaining widths in a TreeMap; each row repeatedly takes the largest width that fits.',
        code: java`
TreeMap<Integer, Integer> left = counts of widths;
int rows = 0;
while (!left.isEmpty()) {
    rows++;
    int space = W;
    Integer w;
    while ((w = left.floorKey(space)) != null) { space -= w; remove one w; }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Correct and fast enough, but the map is more than we need.',
        gain: 'Greedy instead of search.',
      },
      {
        level: 'optimal',
        name: 'Counts per power of two',
        idea: 'cnt[b] = number of width 2ᵇ. Each row walks b from 20 down and takes min(cnt[b], space / 2ᵇ).',
        gain: 'Each row costs about 21 steps no matter how many pieces it holds.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken(); int n = (int) in.nval;
            in.nextToken(); long W = (long) in.nval;
            long[] cnt = new long[21];
            for (int i = 0; i < n; i++) {
                in.nextToken();
                int w = (int) in.nval;
                cnt[31 - Integer.numberOfLeadingZeros(w)]++;
            }
            long left = n, rows = 0;
            while (left > 0) {
                rows++;
                long space = W;
                for (int b = 20; b >= 0; b--) {
                    long take = Math.min(cnt[b], space >> b);
                    cnt[b] -= take;
                    space -= take << b;
                    left -= take;
                }
            }
            out.append(rows).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + rows · 21)',
        sc: 'O(1)',
        why: 'Every row places at least one rectangle, so rows ≤ n.',
      },
    ],
    edgeCases: ['W not a power of two: the leftover space is simply wasted.', 'All width 1: ⌈n / W⌉ rows.', 'The widest piece always fits by the guarantee.'],
    related: ['cf-1539C', '/t/greedy'],
  },
  {
    id: 'cf-1470A',
    gist: 'Friend i accepts a present with index ≤ kᵢ (each present once) or cash c[kᵢ]. Prices are sorted. Minimise the total.',
    example: 'k = 2 3 4 3 2, c = 3 5 12 20 → 30.',
    intuition:
      'Cheap presents are best spent on friends whose cash amount is largest, because they save the most. So serve friends in decreasing kᵢ and hand out presents 1, 2, 3, … in order. Give friend i the next present j only while j < kᵢ (cheaper than their cash). Once the next present is not cheaper, that friend and every later one take cash, since their kᵢ only shrinks.',
    pattern: { name: 'Exchange argument: biggest savings first', signals: ['Each item used once', 'Fallback cost per person', 'Sorted prices'] },
    dryRun: {
      input: 'k = 4 3 3 2 2 (sorted), c = 3 5 12 20',
      steps: [
        { note: 'k = 4: present 1 (3) instead of 20.', state: 'total 3' },
        { note: 'k = 3: present 2 (5) instead of 12.', state: 'total 8' },
        { note: 'k = 3: present 3 is not below k, take cash 12.', state: 'total 20' },
        { note: 'k = 2, 2: cash 5 each.', state: 'total 30' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every assignment',
        idea: 'Try every way to give each friend a present or cash, with presents unique.',
        code: java`
// for each choice per friend in {cash, 1..k_i} with no repeated present:
//   total = sum of costs; keep the minimum`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Only for checking.',
      },
      {
        level: 'optimal',
        name: 'Sort k descending, hand out presents in order',
        idea: 'Pointer j over presents; for each friend, use c[j] if j < kᵢ (then j++), else pay c[kᵢ].',
        gain: 'One sort and one pass.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken(); int n = (int) in.nval;
            in.nextToken(); int m = (int) in.nval;
            int[] k = new int[n];
            for (int i = 0; i < n; i++) { in.nextToken(); k[i] = (int) in.nval; }
            long[] c = new long[m + 1];
            for (int j = 1; j <= m; j++) { in.nextToken(); c[j] = (long) in.nval; }
            Arrays.sort(k);
            long total = 0;
            int next = 1;
            for (int i = n - 1; i >= 0; i--) {
                if (next < k[i]) total += c[next++];
                else total += c[k[i]];
            }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n + m)',
        sc: 'O(n + m)',
        why: 'Sorting an int[] ascending and walking it backwards gives descending order.',
      },
    ],
    edgeCases: ['next = kᵢ gives the same price as cash, so either is fine.', 'Totals reach 3·10¹⁴: use long.', 'Every friend may end up taking cash when all kᵢ = 1.'],
    related: ['cf-1539C', '/t/greedy', '/t/sorting'],
  },
  {
    id: 'cf-1459B',
    gist: 'A robot moves n unit steps, turning 90° after every step. How many end points are possible?',
    example: 'n = 3 → 12.',
    intuition:
      'Steps alternate between the two axes. If n is even, each axis gets n/2 steps, and a sum of n/2 steps of ±1 can land on n/2 + 1 values, so (n/2 + 1)² points. If n is odd, one axis gets k + 1 steps and the other k, where k = n / 2. That is (k + 2)(k + 1) points, and the axis that gets the extra step can be either one; the two sets of points never overlap (their coordinates have different parities), so double it.',
    pattern: { name: 'Count reachable sums per axis', signals: ['Alternating moves', 'Count distinct end points', 'Small n but a clean formula exists'] },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'k = 1: one axis has 2 steps, the other 1.', state: '3 × 2 = 6' },
        { note: 'Either axis can have 2 steps.', state: '6 × 2 = 12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every path',
        idea: 'Track the set of (x, y, direction) after each step and count distinct (x, y) at the end.',
        code: java`
// states = {(0, 0, d) for d in 4 directions} after the first step
// each step: from (x, y, d) go left or right of d
// answer = number of distinct (x, y)`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Fine for n ≤ 1000, but the formula is instant.',
      },
      {
        level: 'optimal',
        name: 'Formula by parity',
        idea: 'Even n: (n/2 + 1)². Odd n: 2(k + 1)(k + 2) with k = n / 2.',
        gain: 'Constant time.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        long ans;
        if (n % 2 == 0) ans = (n / 2 + 1) * (n / 2 + 1);
        else {
            long k = n / 2;
            ans = 2 * (k + 1) * (k + 2);
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(1)',
        sc: 'O(1)',
        why: 'm steps of ±1 can total any of −m, −m + 2, …, m: that is m + 1 values.',
      },
    ],
    edgeCases: ['n = 1 and n = 2 both give 4.', 'Odd n: coordinates have different parity patterns, so the two cases never share a point.', 'Direction at the end does not matter.'],
    related: ['/t/recursion-backtracking'],
  },
];
