import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1300, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1300_F: Lesson[] = [
  {
    id: 'cf-1285B',
    gist: 'Is the sum of the whole array strictly larger than the sum of every other contiguous block?',
    example: 'a = 7 4 −1 → NO (the block 7 4 sums to 11 > 10).',
    intuition:
      'Any block other than the whole array leaves out a prefix or a suffix (or both). The whole total beats the block exactly when the left-out parts add up to something positive. So it is enough to check that every proper prefix and every proper suffix has a positive sum: if any of them is ≤ 0, dropping it gives a block at least as good as the whole.',
    pattern: { name: 'Compare the total against prefixes and suffixes', signals: ['Whole sum versus any sub-block', 'Negative values allowed', 'Strict comparison'] },
    dryRun: {
      input: 'a = 5 −5 5',
      steps: [
        { note: 'Prefix sums of length 1, 2: 5, 0.', state: '0 is not positive' },
        { note: 'Dropping the prefix 5 −5 leaves block [5] with sum 5 = total.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every block',
        idea: 'Compute every block sum except the whole array and compare with the total.',
        code: java`
long total = sum(a);
for (int l = 0; l < n; l++) {
    long s = 0;
    for (int r = l; r < n; r++) {
        s += a[r];
        if (!(l == 0 && r == n - 1) && s >= total) return false;
    }
}
return true;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Proper prefixes and suffixes must be positive',
        idea: 'Walk prefixes of length 1 … n − 1 and suffixes of length 1 … n − 1; any sum ≤ 0 means NO.',
        gain: 'Two linear passes.',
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
            long[] a = new long[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
            boolean ok = true;
            long s = 0;
            for (int i = 0; i < n - 1 && ok; i++) { s += a[i]; if (s <= 0) ok = false; }
            s = 0;
            for (int i = n - 1; i > 0 && ok; i--) { s += a[i]; if (s <= 0) ok = false; }
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Sums reach 10¹⁴ in size, so use long.',
      },
    ],
    edgeCases: ['A prefix summing to exactly 0 already means NO (strictly greater is required).', 'All positive: YES.', 'Negative ends: NO straight away.'],
    related: ['cses-1643', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1237B',
    gist: 'Cars enter and leave a tunnel in given orders. A car is fined if it entered after some car but left before it. Count the fined cars.',
    example: 'enter 3 5 2 1 4, exit 4 3 2 5 1 → 2.',
    intuition:
      'Turn each car into its exit position. Walk the cars in entry order. A car overtook someone exactly when some car that entered earlier leaves later, that is, when the largest exit position seen so far is bigger than this car\'s exit position. Keep that running maximum.',
    pattern: { name: 'Running maximum over a mapped order', signals: ['Two orders of the same items', 'Someone earlier but later in the other order', 'Count items, not pairs'] },
    dryRun: {
      input: 'enter 3 5 2 1 4, exit 4 3 2 5 1',
      steps: [
        { note: 'Exit positions: 3 → 2, 5 → 4, 2 → 3, 1 → 5, 4 → 1.', state: '' },
        { note: 'Walk: 2 (max 2), 4 (max 4), 3 < 4 → fined.', state: '1' },
        { note: '5 (max 5), 1 < 5 → fined.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every pair',
        idea: 'For each car, look for any car that entered earlier and leaves later.',
        code: java`
int fined = 0;
for (int i = 0; i < n; i++) {
    boolean f = false;
    for (int j = 0; j < i && !f; j++) if (exitPos[a[j]] > exitPos[a[i]]) f = true;
    if (f) fined++;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Running maximum of exit positions',
        idea: 'In entry order, a car is fined when its exit position is below the maximum so far.',
        gain: 'One comparison per car.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
        int[] exitPos = new int[n + 1];
        for (int i = 0; i < n; i++) { in.nextToken(); exitPos[(int) in.nval] = i; }
        int best = -1, fined = 0;
        for (int car : a) {
            if (exitPos[car] < best) fined++;
            best = Math.max(best, exitPos[car]);
        }
        System.out.println(fined);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'A car is fined once, however many it passed.',
      },
    ],
    edgeCases: ['Same order in and out: 0.', 'Reversed order: everyone but the first car is fined.', 'Count cars, not overtakes.'],
    related: ['cf-1520D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1178B',
    gist: 'Every pair of adjacent v\'s counts as a w. Count subsequences w, o, w in the string.',
    example: 'vvvovvv → 4.',
    intuition:
      'Each "wow" is a w on the left, an o in the middle and a w on the right. So for every o, multiply the number of w\'s fully to its left by the number fully to its right, and add. A prefix count of adjacent vv pairs gives the left count, and the total minus it gives the right count.',
    pattern: { name: 'Middle-element counting with prefix counts', signals: ['Count 3-part subsequences', 'Fix the middle part', 'Left count × right count'] },
    dryRun: {
      input: 'vvvovvv',
      steps: [
        { note: 'vv pairs: positions (1,2), (2,3) before o; (5,6), (6,7) after.', state: 'total 4' },
        { note: 'The o has 2 on the left and 2 on the right.', state: '2 × 2 = 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All triples',
        idea: 'For every left w, middle o and right w in order, count one.',
        code: java`
long count = 0;
for (int w1 : wPositions)
    for (int o : oPositions)
        for (int w2 : wPositions)
            if (w1 + 1 < o && o < w2) count++;`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'Length up to 10⁶.',
      },
      {
        level: 'optimal',
        name: 'Prefix count of w, then left × right at each o',
        idea: 'Count vv pairs ending at or before each position; for each o add left · (total − left).',
        gain: 'Two passes over the string.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length();
        long[] left = new long[n];
        long w = 0;
        for (int i = 0; i < n; i++) {
            if (i > 0 && s.charAt(i) == 'v' && s.charAt(i - 1) == 'v') w++;
            left[i] = w;
        }
        long ans = 0;
        for (int i = 0; i < n; i++)
            if (s.charAt(i) == 'o') ans += left[i] * (w - left[i]);
        System.out.println(ans);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The answer can reach about 4·10¹⁶, so use long.',
      },
    ],
    edgeCases: ['A pair cannot straddle an o, because the two v\'s must be next to each other.', 'No o: 0.', 'vvv holds two overlapping w\'s.'],
    related: ['cf-1703F', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1119B',
    gist: 'A fridge of height h has two columns and shelves you can add anywhere. Find the largest k such that bottles 1 … k all fit.',
    example: 'h = 7, bottles 2 3 5 4 1 → 3.',
    intuition:
      'Each shelf level holds two bottles side by side, and its height is the taller of the two. To use the least height for a fixed set, sort the set in decreasing order and pair neighbours: the levels cost the 1st, 3rd, 5th, … largest. More bottles never need less height, so the largest k can be found by binary search (or by trying k upward).',
    pattern: { name: 'Pair sorted values, binary search the count', signals: ['Two slots per level', 'Largest prefix that fits', 'Feasibility is monotone in k'] },
    dryRun: {
      input: 'h = 7, bottles 2 3 5 4 1',
      steps: [
        { note: 'k = 3: sorted 5 3 2 → levels 5 and 2.', state: '7 ≤ 7 fits' },
        { note: 'k = 4: sorted 5 4 3 2 → levels 5 and 3.', state: '8 > 7' },
        { note: 'Answer.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pairing',
        idea: 'For each k, try every way to pair the bottles into levels and take the smallest height.',
        code: java`
// minHeight(set) = min over partner choices for the first bottle of
//   max(first, partner) + minHeight(rest)`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Good only to confirm the sorted pairing.',
      },
      {
        level: 'better',
        name: 'Try k upward, sort each time',
        idea: 'For k = 1, 2, …, sort the first k and sum every second value from the top.',
        code: java`
for (int k = 1; k <= n; k++) {
    int[] b = Arrays.copyOf(a, k);
    Arrays.sort(b);
    long need = 0;
    for (int i = k - 1; i >= 0; i -= 2) need += b[i];
    if (need > h) return k - 1;
}
return n;`,
        tc: 'O(n² log n)',
        sc: 'O(n)',
        why: 'Fast enough for n ≤ 1000, but sorts the same values again and again.',
        gain: 'The pairing is fixed, so no search over pairings.',
      },
      {
        level: 'optimal',
        name: 'Binary search on k',
        idea: 'Check a candidate k by sorting the first k bottles; keep the largest k that fits.',
        gain: 'Only log n sorts.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int[] a;
    static long h;

    static boolean fits(int k) {
        int[] b = Arrays.copyOf(a, k);
        Arrays.sort(b);
        long need = 0;
        for (int i = k - 1; i >= 0; i -= 2) need += b[i];
        return need <= h;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); h = (long) in.nval;
        a = new int[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
        int lo = 1, hi = n;
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            if (fits(mid)) lo = mid; else hi = mid - 1;
        }
        System.out.println(lo);
    }
}`,
        tc: 'O(n log² n)',
        sc: 'O(n)',
        why: 'k = 1 always fits because every bottle is at most h.',
      },
    ],
    edgeCases: ['Odd k: the smallest bottle stands alone and still costs its height.', 'All bottles fit: print n.', 'h up to 10⁹, so sums use long.'],
    related: ['cf-1612C', '/t/binary-search', '/t/sorting'],
  },
];
