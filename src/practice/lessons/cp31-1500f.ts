import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1500, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1500_F: Lesson[] = [
  {
    id: 'cf-1776L',
    gist: 'Each round shows + or −; you press a button worth a or b and add or subtract it. For each controller, can the final score be exactly 0?',
    example: 's = +-+---+-, buttons 2 and 1 → YES.',
    intuition:
      'Say there are p pluses and m minuses. If x of the pluses and y of the minuses use button a, the score is (a − b)(x − y) + b(p − m). Only d = x − y matters, and d can be any whole number from −m to p. So the score is zero when (a − b)·d = b(m − p). If a = b, that needs p = m. Otherwise d must be b(m − p) / (a − b), which must divide exactly and fall inside [−m, p].',
    pattern: { name: 'Reduce many choices to one free variable', signals: ['Each step picks one of two values', 'Only the total matters', 'Many queries on the same sequence'] },
    dryRun: {
      input: 's = +-+---+-, a = 5, b = 3',
      steps: [
        { note: 'p = 3 pluses, m = 5 minuses.', state: 'p − m = −2' },
        { note: 'Need 2·d = 3·2 = 6.', state: 'd = 3' },
        { note: '3 is within [−5, 3].', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every button choice',
        idea: 'For each controller, try all 2ⁿ ways of pressing.',
        code: java`
// 2^n combinations per controller`,
        tc: 'O(q · 2ⁿ)',
        sc: 'O(n)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'better',
        name: 'Try every d',
        idea: 'For each controller, loop d from −m to p and test the equation.',
        gain: 'Polynomial.',
        code: java`
boolean win = false;
for (long d = -m; d <= p && !win; d++)
    if ((a - b) * d + b * (p - m) == 0) win = true;`,
        tc: 'O(q · n)',
        sc: 'O(1)',
        why: '2·10¹⁰ steps at the limits.',
      },
      {
        level: 'optimal',
        name: 'Solve for d directly',
        idea: 'Compute d = b(m − p) / (a − b), check divisibility and the range.',
        gain: 'O(1) per controller.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String s = br.readLine().trim();
        long p = 0;
        for (int i = 0; i < n; i++) if (s.charAt(i) == '+') p++;
        long m = n - p;
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long a = Long.parseLong(st.nextToken()), b = Long.parseLong(st.nextToken());
            boolean win;
            if (a == b) win = p == m;
            else {
                long num = b * (m - p), den = a - b;
                win = num % den == 0 && num / den >= -m && num / den <= p;
            }
            out.append(win ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + q)',
        sc: 'O(1)',
        why: 'b(m − p) reaches 2·10¹⁴, so keep it in long.',
      },
    ],
    edgeCases: ['a = b: only balanced strings win.', 'p = m: d = 0 always works.', 'Negative numerator: Java % keeps the sign, but checking for 0 is still correct.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-976C',
    gist: 'Find any two segments where one lies inside the other, or print −1 −1.',
    example: '[2, 9] lies inside [1, 10] → 2 1.',
    intuition:
      'Sort by left end, and for equal left ends put the longer segment first. Now every earlier segment starts no later than the current one. So the current segment is nested in some earlier one exactly when its right end is at most the largest right end seen so far. Keep the index of that largest one and report the pair the moment it happens.',
    pattern: { name: 'Sort by start, track the farthest end', signals: ['Containment between intervals', 'Any one valid pair', 'Ties on the left end'] },
    dryRun: {
      input: '[1, 5], [2, 6], [6, 20]',
      steps: [
        { note: 'Sorted order is unchanged.', state: 'max end 5' },
        { note: '[2, 6]: 6 > 5, not nested.', state: 'max end 6' },
        { note: '[6, 20]: 20 > 6, not nested.', state: '−1 −1' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Check every pair',
        idea: 'Test containment for all i ≠ j.',
        code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)
    if (i != j && l[i] >= l[j] && r[i] <= r[j]) { print(i + 1, j + 1); return; }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '9·10¹⁰ pairs at n = 3·10⁵.',
      },
      {
        level: 'optimal',
        name: 'One sweep after sorting',
        idea: 'Sort by (left ascending, right descending); compare each right end with the best so far.',
        gain: 'O(n log n).',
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
        int n = nextInt();
        int[] l = new int[n], r = new int[n];
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) { l[i] = nextInt(); r[i] = nextInt(); idx[i] = i; }
        Arrays.sort(idx, (x, y) -> l[x] != l[y] ? Integer.compare(l[x], l[y]) : Integer.compare(r[y], r[x]));
        int best = -1;
        for (int i : idx) {
            if (best != -1 && r[i] <= r[best]) {
                System.out.println((i + 1) + " " + (best + 1));
                return;
            }
            if (best == -1 || r[i] > r[best]) best = i;
        }
        System.out.println("-1 -1");
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting longer first on ties makes identical segments and shared left ends work.',
      },
    ],
    edgeCases: ['Identical segments: either is inside the other.', 'Same left end: the longer one must come first.', 'n = 1: −1 −1.'],
    related: ['cf-1101C', '/t/sorting'],
  },
  {
    id: 'cf-960B',
    gist: 'Make exactly k₁ unit changes to A and k₂ to B to minimise Σ(aᵢ − bᵢ)².',
    example: 'A = 3 4, B = 14 4, k₁ = 5, k₂ = 7 → 1.',
    intuition:
      'Changing A by one or B by one both move a difference by one, so only the gaps dᵢ = |aᵢ − bᵢ| and the total k = k₁ + k₂ matter. Shrinking the largest gap lowers the sum of squares the most. So spend each move on the current largest gap. If every gap is already zero, a move must still be made, so it turns some gap into 1, and the next move can bring it back.',
    pattern: { name: 'Greedy on the largest with a max-heap', signals: ['Unit changes', 'Minimise a sum of squares', 'Exactly k moves must be used'] },
    dryRun: {
      input: 'gaps 11 and 0, k = 12',
      steps: [
        { note: 'Eleven moves shrink 11 to 0.', state: 'gaps 0 0, 1 move left' },
        { note: 'The last move must go somewhere.', state: 'gaps 1 0' },
        { note: 'Sum of squares.', state: '1' },
      ],
    },
    viz: 'heap',
    approaches: [
      {
        level: 'brute',
        name: 'Try every move sequence',
        idea: 'Branch over which element and which direction each move takes.',
        code: java`
// (2n)^k sequences`,
        tc: 'O((2n)ᵏ · n)',
        sc: 'O(n)',
        why: 'Only for tiny inputs.',
      },
      {
        level: 'better',
        name: 'Scan for the largest gap each move',
        idea: 'Find the max gap in O(n) per move.',
        gain: 'Polynomial.',
        code: java`
for (int step = 0; step < k; step++) {
    int j = 0;
    for (int i = 1; i < n; i++) if (d[i] > d[j]) j = i;
    d[j] = d[j] > 0 ? d[j] - 1 : 1;
}`,
        tc: 'O(n · k)',
        sc: 'O(n)',
        why: 'Fine here (10⁶), but the heap version scales.',
      },
      {
        level: 'optimal',
        name: 'Max-heap of gaps',
        idea: 'Pop the largest; push it minus one, or one if it was zero.',
        gain: 'O(k log n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k1 = (int) in.nval;
        in.nextToken(); int k2 = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        PriorityQueue<Long> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int i = 0; i < n; i++) { in.nextToken(); pq.add(Math.abs(a[i] - (long) in.nval)); }
        for (int step = 0; step < k1 + k2; step++) {
            long d = pq.poll();
            pq.add(d > 0 ? d - 1 : 1);
        }
        long sum = 0;
        for (long d : pq) sum += d * d;
        System.out.println(sum);
    }
}`,
        tc: 'O((n + k) log n)',
        sc: 'O(n)',
        why: 'Gaps reach 2·10⁶, so squares need long.',
      },
    ],
    edgeCases: ['k = 0: just the starting error.', 'Leftover moves after all gaps are 0: the answer is 1 if the leftover is odd, 0 if even.', 'Negative values: StreamTokenizer handles the sign.'],
    related: ['/t/heaps', '/t/greedy'],
  },
  {
    id: 'cf-891A',
    gist: 'Replace one of two neighbours with their gcd. Fewest moves to make every element 1, or −1.',
    example: '2 2 3 4 6 → 5.',
    intuition:
      'If the array already has c ones, each other element needs exactly one move from a neighbouring 1, so the answer is n − c. With no ones, first create one. The cheapest way uses the shortest stretch whose gcd is 1: a stretch of length L needs L − 1 moves to produce a 1. Then that 1 spreads to the other n − 1 elements. If the gcd of the whole array is not 1, it is impossible.',
    pattern: { name: 'Shortest subarray with gcd 1', signals: ['gcd of neighbours as an operation', 'Make everything 1', 'n small enough for O(n²)'] },
    dryRun: {
      input: 'a = 2 6 9',
      steps: [
        { note: 'No ones yet.', state: 'c = 0' },
        { note: 'Shortest gcd-1 stretch: 6 9? gcd 3. 2 6 9: gcd 1.', state: 'L = 3' },
        { note: 'Make the 1: L − 1 = 2 moves. Spread: n − 1 = 2.', state: '4' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'BFS over array states',
        idea: 'Search all reachable arrays for the all-ones state.',
        code: java`
// state space is exponential`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'Only useful to check small cases.',
      },
      {
        level: 'optimal',
        name: 'Count ones, else shortest gcd-1 window',
        idea: 'For each start, extend while the gcd is above 1; record the first length where it hits 1.',
        gain: 'O(n² log V).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int gcd(int x, int y) { return y == 0 ? x : gcd(y, x % y); }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        int ones = 0;
        for (int i = 0; i < n; i++) { a[i] = Integer.parseInt(st.nextToken()); if (a[i] == 1) ones++; }
        if (ones > 0) { System.out.println(n - ones); return; }
        int shortest = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            int g = a[i];
            for (int j = i + 1; j < n && j - i + 1 < shortest; j++) {
                g = gcd(g, a[j]);
                if (g == 1) { shortest = j - i + 1; break; }
            }
        }
        System.out.println(shortest == Integer.MAX_VALUE ? -1 : (shortest - 1) + (n - 1));
    }
}`,
        tc: 'O(n² log V)',
        sc: 'O(n)',
        why: 'n is at most 2000, so the double loop is about 2·10⁶ gcd calls.',
      },
    ],
    edgeCases: ['n = 1 and a = 1: 0 moves.', 'n = 1 and a > 1: −1.', 'Existing ones change the formula entirely.'],
    related: ['/t/sliding-window', '/t/arrays-hashing'],
  },
  {
    id: 'cf-845C',
    gist: 'Shows run from l to r. With two TVs, where a TV can start a show only after its previous show ends strictly earlier, can you watch them all?',
    example: '[1, 2], [2, 3], [2, 3], [1, 2] → NO.',
    intuition:
      'Process shows by start time. When a show starts, any TV whose last show ended strictly before it is free. If either TV is free, put the show there; since every later show starts no earlier, it does not matter which free TV you choose. If neither is free, three shows overlap at that moment and two TVs are not enough.',
    pattern: { name: 'Sweep by start with k machines', signals: ['Interval scheduling on a fixed number of machines', 'Strict end before start', 'Yes or no'] },
    dryRun: {
      input: '[1, 2], [1, 2], [2, 3], [2, 3]',
      steps: [
        { note: '[1, 2] → TV 1, [1, 2] → TV 2.', state: 'ends 2, 2' },
        { note: '[2, 3] starts at 2, not after 2 on either TV.', state: 'NO' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'Assign each show to TV 1 or TV 2 and check both lists.',
        code: java`
// 2^n splits, each checked by sorting`,
        tc: 'O(2ⁿ · n log n)',
        sc: 'O(n)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'better',
        name: 'Count overlaps with events',
        idea: 'Sweep start and end events; answer NO if three shows are ever on at once.',
        gain: 'O(n log n), with care for the strict rule.',
        code: java`
// event (l, +1) and (r, -1); at equal times put +1 first
// because a show ending at t still blocks one starting at t`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Works, but the tie rule is easy to get backwards.',
      },
      {
        level: 'optimal',
        name: 'Two end times',
        idea: 'Sort by start; place each show on a TV whose end is strictly smaller than its start.',
        gain: 'Direct and tie-safe.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static long nextLong() throws IOException {
        long r = 0;
        int b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long[] key = new long[n];
        for (int i = 0; i < n; i++) key[i] = (nextLong() << 30) | nextLong();
        Arrays.sort(key);
        long end1 = -1, end2 = -1;
        for (long k : key) {
            long l = k >> 30, r = k & ((1L << 30) - 1);
            if (l > end1) end1 = r;
            else if (l > end2) end2 = r;
            else { System.out.println("NO"); return; }
        }
        System.out.println("YES");
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Both ends are below 2³⁰, so packing start and end into one long sorts them together.',
      },
    ],
    edgeCases: ['A show ending at t and one starting at t clash.', 'n ≤ 2: always YES.', 'l can be 0.'],
    related: ['cses-1629', '/t/greedy'],
  },
  {
    id: 'cf-276C',
    gist: 'Reorder the array to maximise the total of q range sums.',
    example: 'a = 5 3 2, queries [1, 2], [2, 3], [1, 3] → 25.',
    intuition:
      'Each position j is counted once for every query that covers it. Call that count cⱼ. The total is Σ cⱼ · (value at j). To maximise it, put the biggest value where the count is biggest, which is the rearrangement inequality. Get all counts with a difference array, sort counts and values, and multiply in matching order.',
    pattern: { name: 'Coverage counts plus the rearrangement inequality', signals: ['Many range sums added together', 'Free to reorder', 'Maximise the total'] },
    dryRun: {
      input: 'a = 5 3 2, queries [1, 2], [2, 3], [1, 3]',
      steps: [
        { note: 'Coverage: position 1 → 2, 2 → 3, 3 → 2.', state: 'c = 2 3 2' },
        { note: 'Sorted c: 2 2 3. Sorted a: 2 3 5.', state: 'pair up' },
        { note: '2·2 + 2·3 + 3·5.', state: '25' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Try every order',
        idea: 'Permute the array and evaluate all queries.',
        code: java`
// n! orders × q queries`,
        tc: 'O(n! · q · n)',
        sc: 'O(n)',
        why: 'Useless past n = 8.',
      },
      {
        level: 'better',
        name: 'Count coverage naively',
        idea: 'Add 1 to every position of each query, then sort and pair.',
        gain: 'The insight is already there.',
        code: java`
for (int[] qr : queries) for (int j = qr[0]; j <= qr[1]; j++) c[j]++;`,
        tc: 'O(q · n)',
        sc: 'O(n)',
        why: '4·10¹⁰ steps at the limits.',
      },
      {
        level: 'optimal',
        name: 'Difference array, sort, pair',
        idea: 'd[l]++, d[r + 1]−− for each query; prefix sums give counts; sort both arrays.',
        gain: 'O((n + q) + n log n).',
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
        int n = nextInt(), q = nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        int[] diff = new int[n + 2];
        for (int i = 0; i < q; i++) {
            int l = nextInt(), r = nextInt();
            diff[l]++;
            diff[r + 1]--;
        }
        int[] cover = new int[n];
        int run = 0;
        for (int j = 1; j <= n; j++) { run += diff[j]; cover[j - 1] = run; }
        Arrays.sort(a);
        Arrays.sort(cover);
        long total = 0;
        for (int i = 0; i < n; i++) total += (long) a[i] * cover[i];
        System.out.println(total);
    }
}`,
        tc: 'O(n log n + q)',
        sc: 'O(n)',
        why: 'Each product reaches 4·10¹⁰, so cast before multiplying.',
      },
    ],
    edgeCases: ['Positions no query covers get the smallest values.', 'All queries identical: works the same.', 'Totals overflow int.'],
    related: ['cses-1646', '/t/sorting'],
  },
];
