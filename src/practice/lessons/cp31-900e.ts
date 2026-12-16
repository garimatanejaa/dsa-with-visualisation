import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 900, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_900_E: Lesson[] = [
  {
    id: 'cf-1543A',
    gist: 'Two bets a and b. Each move adds 1 to both or takes 1 from both (never below 0). Make gcd(a, b) as large as possible in the fewest moves. If it can be infinite, print 0 0.',
    example: '8 5 → 3 1 (move to 9 6, gcd 3).',
    intuition:
      'Moves never change the difference d = |a − b|. Any common divisor of a and b also divides d, so the gcd can never beat d. And d is reachable: make a a multiple of d, and b follows because it differs by d. The nearest multiple is either a − (a mod d) or a + (d − a mod d), so the moves are min(r, d − r). If a = b, d is 0 and gcd(0, 0)-style growth is unbounded: 0 0.',
    pattern: { name: 'Find the invariant', signals: ['Both values change by the same amount', 'gcd of the pair', 'The difference never changes'] },
    dryRun: {
      input: '3 9',
      steps: [
        { note: 'Difference.', state: 'd = 6' },
        { note: 'a mod d.', state: 'r = 3' },
        { note: 'Go down 3 or up 3.', state: 'moves = 3' },
        { note: 'Answer.', state: '6 3 (6 and 12, or 0 and 6)' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every shift',
        idea: 'For each shift m from −min(a, b) up to some bound, compute gcd(a + m, b + m) and keep the best.',
        code: java`
long[] best(long a, long b, long bound) {
    long g = 0, moves = 0;
    for (long m = -Math.min(a, b); m <= bound; m++) {
        long cur = gcd(a + m, b + m);
        if (cur > g || (cur == g && Math.abs(m) < moves)) { g = cur; moves = Math.abs(m); }
    }
    return new long[]{g, moves};
}`,
        tc: 'O(range · log)',
        sc: 'O(1)',
        why: 'Values go up to 10¹⁸, and you cannot know the bound until you see the invariant.',
      },
      {
        level: 'optimal',
        name: 'gcd is at most the difference',
        idea: 'd = |a − b|, r = a mod d, answer d and min(r, d − r).',
        gain: 'The invariant tells you the answer and the target directly.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            long a = Long.parseLong(tk.nextToken());
            long b = Long.parseLong(tk.nextToken());
            if (a == b) { out.append("0 0\n"); continue; }
            long d = Math.abs(a - b), r = a % d;
            out.append(d).append(' ').append(Math.min(r, d - r)).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'One subtraction and one remainder.',
      },
    ],
    edgeCases: ['a = b: infinite, print 0 0.', 'One value is 0: gcd(x, 0) = x, so 0 moves.', 'Going down is always allowed here: the lower multiple of d is at least 0.', 'Values up to 10¹⁸: read with Long.parseLong.'],
    related: ['cf-1624B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1537B',
    gist: 'Anton stands at (i, j) in an n × m grid. Place two yo-yos so that his walk to pick both up and come back is as long as possible.',
    example: '2 3 1 1 → 1 1 2 3 (any optimal answer is accepted).',
    intuition:
      'Any closed walk through two cells is at least the distance around the rectangle they span, and it can be at most twice the half-perimeter of the whole grid: 2 · ((n − 1) + (m − 1)). Putting the yo-yos in two opposite corners reaches that maximum from every starting cell, because any route from (1, 1) to (n, m) and back already covers that much, and Anton is somewhere inside.',
    pattern: { name: 'Extremes are at the corners', signals: ['Maximise a Manhattan distance', 'Grid', 'Any valid answer accepted'] },
    dryRun: {
      input: '3 5 2 2',
      steps: [
        { note: 'Corners.', state: '(1, 1) and (3, 5)' },
        { note: 'Walk: (2,2) → (1,1) → (3,5) → (2,2).', state: '2 + 6 + 4 = 12' },
        { note: 'Upper bound 2 · (2 + 4).', state: '12, reached' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every pair of cells',
        idea: 'For each pair of cells, compute |start − p| + |p − q| + |q − start| and keep the largest.',
        code: java`
int[] best(int n, int m, int i, int j) {
    int bestD = -1; int[] ans = null;
    for (int x1 = 1; x1 <= n; x1++) for (int y1 = 1; y1 <= m; y1++)
        for (int x2 = 1; x2 <= n; x2++) for (int y2 = 1; y2 <= m; y2++) {
            int d = Math.abs(i - x1) + Math.abs(j - y1) + Math.abs(x1 - x2)
                  + Math.abs(y1 - y2) + Math.abs(x2 - i) + Math.abs(y2 - j);
            if (d > bestD) { bestD = d; ans = new int[]{x1, y1, x2, y2}; }
        }
    return ans;
}`,
        tc: 'O((nm)²)',
        sc: 'O(1)',
        why: 'n and m reach 10⁹. Run it on small grids to see that corners always win.',
      },
      {
        level: 'optimal',
        name: 'Opposite corners',
        idea: 'Print 1 1 n m.',
        gain: 'A short argument replaces the whole search.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String n = tk.nextToken(), m = tk.nextToken();
            out.append("1 1 ").append(n).append(' ').append(m).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'The start cell does not even matter.',
      },
    ],
    edgeCases: ['1 × 1 grid: both yo-yos on the only cell, distance 0.', 'A single row or column: the two ends.', 'Your output can differ from the sample and still be right.'],
    related: ['cf-1862B', '/t/greedy'],
  },
  {
    id: 'cf-1475A',
    gist: 'Does n (up to 10¹⁴) have an odd divisor greater than 1?',
    example: '6 → YES (3). 4 → NO.',
    intuition:
      'Keep dividing n by 2. Whatever is left is the odd part of n. If it is bigger than 1, it is an odd divisor. It is exactly 1 only when n is a power of two. A power of two has a single 1 bit, so n & (n − 1) is 0 exactly for those.',
    pattern: { name: 'Powers of two have one set bit', signals: ['Divisibility by 2', 'n too large to factor by trial division', 'Yes or no about odd factors'] },
    dryRun: {
      input: '1099511627776',
      steps: [
        { note: 'This is 2⁴⁰.', state: 'one set bit' },
        { note: 'n & (n − 1).', state: '0' },
        { note: 'Answer.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every odd number',
        idea: 'Check 3, 5, 7, … up to n for a divisor.',
        code: java`
boolean hasOdd(long n) {
    for (long d = 3; d <= n; d += 2) if (n % d == 0) return true;
    return false;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'n reaches 10¹⁴.',
      },
      {
        level: 'better',
        name: 'Strip the factors of 2',
        idea: 'While n is even, halve it. YES if what is left is above 1.',
        gain: 'At most 47 halvings.',
        code: java`
boolean hasOdd(long n) {
    while (n % 2 == 0) n /= 2;
    return n > 1;
}`,
        tc: 'O(log n)',
        sc: 'O(1)',
        why: 'Already fast enough; the bit trick just says the same thing in one step.',
      },
      {
        level: 'optimal',
        name: 'Power-of-two test',
        idea: 'NO if (n & (n − 1)) == 0, otherwise YES.',
        gain: 'One operation.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            out.append((n & (n - 1)) == 0 ? "NO" : "YES").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'A single AND.',
      },
    ],
    edgeCases: ['n = 2: a power of two, NO.', 'Any odd n ≥ 3 is its own odd divisor: YES.', 'n up to 10¹⁴ needs long.'],
    related: ['cf-1559A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1471A',
    gist: 'You may merge neighbouring elements into their sum as often as you like. Beauty is the sum of ceil(element / x). Find the smallest and largest possible beauty.',
    example: 'x = 3, [6 4 11] → 7 8.',
    intuition:
      'Rounding up can only add a little: ceil(p / x) + ceil(q / x) is never less than ceil((p + q) / x). So merging never increases beauty. Merging everything gives the smallest value, ceil(total / x), and merging nothing gives the largest, the sum of ceil(aᵢ / x).',
    pattern: { name: 'Look at the two extremes', signals: ['Operations that merge elements', 'Min and max of a rounded sum', 'Rounding up is subadditive'] },
    dryRun: {
      input: 'x = 3, a = 6 4 11',
      steps: [
        { note: 'Total 21.', state: 'min = ceil(21/3) = 7' },
        { note: 'No merges.', state: '2 + 2 + 4' },
        { note: 'Answer.', state: '7 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every way to cut',
        idea: 'Each of the n − 1 gaps is either merged or not: 2ⁿ⁻¹ arrays. Compute each beauty.',
        code: java`
long[] minMax(long[] a, long x) {
    int n = a.length; long lo = Long.MAX_VALUE, hi = 0;
    for (int mask = 0; mask < 1 << (n - 1); mask++) {
        long beauty = 0, cur = a[0];
        for (int i = 1; i < n; i++) {
            if ((mask >> (i - 1) & 1) == 1) cur += a[i];
            else { beauty += (cur + x - 1) / x; cur = a[i]; }
        }
        beauty += (cur + x - 1) / x;
        lo = Math.min(lo, beauty); hi = Math.max(hi, beauty);
    }
    return new long[]{lo, hi};
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(1)',
        why: 'n reaches 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Merge all or merge nothing',
        idea: 'min = ceil(sum / x), max = Σ ceil(aᵢ / x).',
        gain: 'The rounding inequality removes every choice in between.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); long x = (long) st.nval;
            long sum = 0, hi = 0;
            for (int i = 0; i < n; i++) {
                st.nextToken(); long v = (long) st.nval;
                sum += v;
                hi += (v + x - 1) / x;
            }
            out.append((sum + x - 1) / x).append(' ').append(hi).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One pass.',
      },
    ],
    edgeCases: ['Sum reaches 10¹⁴: use long.', 'Ceiling with integers: (v + x − 1) / x.', 'x = 1: min and max are both the sum.'],
    related: ['cf-1582B', '/t/greedy'],
  },
  {
    id: 'cf-1440B',
    gist: 'Split a sorted list of n·k numbers into k groups of n. The median of a group is its ⌈n/2⌉-th smallest. Maximise the sum of the k medians.',
    example: 'n = 2, k = 4, [0 24 34 58 62 64 69 78] → 165.',
    intuition:
      'In each group, the median has n − ⌈n/2⌉ numbers above it. To make a median big, those numbers above it must be even bigger. So build groups from the top: take the n/2 largest unused numbers as the "above" part (rounded down), then the next one is the median. Fill the small numbers at the bottom with the smallest leftovers. Each median sits n/2 + 1 places below the previous one.',
    pattern: { name: 'Greedy from the top, with a fixed step', signals: ['Sorted input', 'Maximise medians or k-th elements', 'Groups of equal size'] },
    dryRun: {
      input: 'n = 2, k = 4, step = 2',
      steps: [
        { note: 'Index 6 (0-based).', state: 'median 69' },
        { note: 'Index 4.', state: 'median 62' },
        { note: 'Index 2.', state: 'median 34' },
        { note: 'Index 0.', state: 'median 0, total 165' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'Try all ways to put the n·k numbers into k groups and sum the medians.',
        code: java`
long best = 0;

// size[g] counts how many numbers group g holds so far.
void place(long[] a, int i, int n, int k, int[] size, long sum) {
    if (i == a.length) { best = Math.max(best, sum); return; }
    int medPos = (n + 1) / 2;               // 1-based position of the median
    for (int g = 0; g < k; g++) {
        if (size[g] == n) continue;
        size[g]++;
        boolean isMed = size[g] == medPos;  // a is sorted, so the medPos-th added is the median
        place(a, i + 1, n, k, size, sum + (isMed ? a[i] : 0));
        size[g]--;
    }
}`,
        tc: 'Exponential',
        sc: 'O(nk)',
        why: 'Only useful to check the greedy on tiny inputs.',
      },
      {
        level: 'optimal',
        name: 'Step back n/2 + 1 from the end',
        idea: 'Start at index nk − (n/2 + 1), add it, step back by n/2 + 1, k times.',
        gain: 'One pass over k positions.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int k = (int) st.nval;
            long[] a = new long[n * k];
            for (int i = 0; i < n * k; i++) { st.nextToken(); a[i] = (long) st.nval; }
            int step = n / 2 + 1, idx = n * k - step;
            long sum = 0;
            for (int g = 0; g < k; g++) { sum += a[idx]; idx -= step; }
            out.append(sum).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(nk) to read, O(k) to answer',
        sc: 'O(nk)',
        why: 'The input is already sorted, so no sorting is needed.',
      },
    ],
    edgeCases: ['n = 1: every number is a median, so the answer is the total.', 'n = 2: the median is the smaller of the pair, step 2.', 'Sum reaches 10⁹ · 1000: use long.'],
    related: ['cses-1084', '/t/greedy', '/t/sorting'],
  },
];
