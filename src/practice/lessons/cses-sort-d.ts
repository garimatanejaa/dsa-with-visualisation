import { java } from '../../content/util';
import type { Lesson } from './types';

export const SORT_D: Lesson[] = [
  {
    id: 'cses-2169',
    gist: 'Given n distinct ranges, print for each one how many other ranges it contains, and how many other ranges contain it.',
    example: '[1,6] [2,4] [4,8] [3,6] → 2 0 0 0 / 0 1 0 1',
    intuition:
      'This is Nested Ranges Check with counts instead of yes or no. Sort by left end ascending, ties by right end descending, so every container comes before what it contains. Range i is contained in exactly the earlier ranges whose right end is at least its own, and contains exactly the later ranges whose right end is at most its own. Counting “how many seen so far have right end ≤ v” is a Fenwick tree query over compressed right ends.',
    pattern: { name: 'Sort one coordinate, count the other with a Fenwick tree', signals: ['Count pairs with x_i ≤ x_j and y_j ≤ y_i', 'Sorting fixes one inequality', 'Prefix counts over compressed values settle the other'] },
    dryRun: {
      input: '[1,6] [2,4] [4,8] [3,6]',
      steps: [
        { note: 'Sorted: [1,6] [2,4] [3,6] [4,8].', state: '' },
        { note: 'Back to front, count later right ends ≤ own: [4,8] 0, [3,6] 0, [2,4] 0, [1,6] has 4 and 6 → 2.', state: 'contains 2 0 0 0' },
        { note: 'Front to back, count earlier right ends ≥ own: [2,4] 1, [3,6] 1 (the [1,6]), [4,8] 0.', state: 'inside 0 1 0 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count over every pair',
        idea: 'For each pair test containment and add to both counters.',
        code: java`
int[][] count(int[] x, int[] y) {
    int n = x.length;
    int[] contains = new int[n], inside = new int[n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (i != j && x[i] <= x[j] && y[j] <= y[i]) { contains[i]++; inside[j]++; }
    return new int[][] { contains, inside };
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Too slow for 2 · 10^5 ranges.',
      },
      {
        level: 'optimal',
        name: 'Sort plus two Fenwick sweeps',
        idea: 'Compress right ends; sweep back to front for “contains” and front to back for “inside”.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int m;
    static int[] bit;

    static void add(int i) { for (; i <= m; i += i & -i) bit[i]++; }
    static int sum(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] x = new int[n], y = new int[n];
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            x[i] = Integer.parseInt(st.nextToken());
            y[i] = Integer.parseInt(st.nextToken());
            idx[i] = i;
        }
        int[] ys = Arrays.stream(y).sorted().distinct().toArray();
        m = ys.length;
        int[] ry = new int[n];
        for (int i = 0; i < n; i++) ry[i] = Arrays.binarySearch(ys, y[i]) + 1;
        Arrays.sort(idx, (a, b) -> x[a] != x[b] ? Integer.compare(x[a], x[b]) : Integer.compare(y[b], y[a]));
        int[] contains = new int[n], inside = new int[n];
        bit = new int[m + 1];
        for (int t = n - 1; t >= 0; t--) {
            int i = idx[t];
            contains[i] = sum(ry[i]);
            add(ry[i]);
        }
        bit = new int[m + 1];
        for (int t = 0; t < n; t++) {
            int i = idx[t];
            inside[i] = t - sum(ry[i] - 1);
            add(ry[i]);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(contains[i]).append(i == n - 1 ? '\n' : ' ');
        for (int i = 0; i < n; i++) sb.append(inside[i]).append(i == n - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One sort and 2n Fenwick operations.',
        gain: 'The sort removes one inequality, and the Fenwick tree counts the other in O(log n).',
      },
    ],
    edgeCases: ['Equal left ends: the longer range must be processed as the container, so sort right ends descending.', 'Earlier ranges with a right end equal to yours do contain you: count y ≥ own, that is t − (count of y < own).', 'Right ends go up to 10^9, so compress them.'],
    related: ['cses-2168', 'cses-1144', '/t/sorting'],
  },
  {
    id: 'cses-1631',
    gist: 'Two people must each read every one of n books, but never the same book at the same time. Find the shortest time until both are done.',
    example: '2 8 3 → 16',
    intuition:
      'Each person needs at least the total reading time S. Also, the longest book M has to be read twice, one after the other, and while one person reads it the other must be busy with the remaining books, which only take S − M. If S − M ≥ M, both can work without waiting and the answer is S. Otherwise the other person runs out of books and must wait, and the answer is 2M. So the answer is max(S, 2M).',
    pattern: { name: 'Lower bound that you can also reach', signals: ['Scheduling with two workers', 'Find two simple lower bounds', 'Show a schedule meets the larger one'] },
    dryRun: {
      input: '2 8 3',
      steps: [
        { note: 'Total S = 13, longest M = 8.', state: '' },
        { note: 'Other books take 5 < 8, so someone waits.', state: '' },
        { note: 'Answer = max(13, 16) = 16.', state: '16' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate a schedule',
        idea: 'Person A reads in order; person B starts with the longest book; check by hand for small cases.',
        code: java`
long time(long[] t) {
    // Without the insight you would try orders and simulate both readers;
    // the number of orders grows like n!, so this does not scale.
    long s = 0, m = 0;
    for (long v : t) { s += v; m = Math.max(m, v); }
    return Math.max(s, 2 * m);
}`,
        tc: 'O(n! · n) if orders are tried',
        sc: 'O(n)',
        why: 'Trying orders is hopeless; the bound below answers it directly.',
      },
      {
        level: 'optimal',
        name: 'max(total, 2 · longest)',
        idea: 'Sum and maximum in one pass.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long sum = 0, max = 0;
        for (int i = 0; i < n; i++) {
            long v = Long.parseLong(st.nextToken());
            sum += v;
            max = Math.max(max, v);
        }
        System.out.println(Math.max(sum, 2 * max));
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'A single pass.',
        gain: 'Proving which bound is tight turns a scheduling search into arithmetic.',
      },
    ],
    edgeCases: ['One book: both read it in turn, so the answer is 2t.', 'The sum reaches 2 · 10^14: use long.', 'Many equal books: S ≥ 2M and the answer is S.'],
    related: ['cses-1630', 'cses-1090', '/t/greedy'],
  },
  {
    id: 'cses-1642',
    gist: 'Find four different positions whose values add up to x (n up to 1000), or say IMPOSSIBLE.',
    example: 'x = 15, 3 2 5 8 1 3 2 3 → 1 2 4 7 (3 + 2 + 8 + 2)',
    intuition:
      'Split the four positions into two pairs: (i, k) and (j, l) with i < k < j < l. Sweep j from left to right. Before you add pairs ending at j, the map holds sums of all pairs (i, k) with k < j. For each l after j, look up x − a[j] − a[l] in the map. Then add every pair (i, j) for i < j. Because the stored pair always ends before j, the four positions are distinct.',
    pattern: { name: 'Meet in the middle on pair sums', signals: ['k-sum with small n', 'Pair sums in a hash map', 'Order the indices so the halves never overlap'] },
    dryRun: {
      input: 'x = 15, 3 2 5 8 1 3 2 3',
      steps: [
        { note: 'Positions are 0-based in the sweep. After j = 2 the map holds 3+2 = 5, 3+5 = 8, 2+5 = 7.', state: 'sums 5, 8, 7' },
        { note: 'j = 3 (value 8): l = 4 needs 6, l = 5 needs 4, l = 6 (value 2) needs 5, which is pair (0, 1).', state: 'found' },
        { note: 'Print 1-based positions 1 2 4 7.', state: '1 2 4 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Four loops',
        idea: 'Try every quadruple of positions.',
        code: java`
int[] find(int[] a, long x) {
    int n = a.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                for (int l = k + 1; l < n; l++)
                    if ((long) a[i] + a[j] + a[k] + a[l] == x) return new int[] { i + 1, j + 1, k + 1, l + 1 };
    return null;
}`,
        tc: 'O(n⁴)',
        sc: 'O(1)',
        why: 'About 4 · 10^10 checks at n = 1000.',
      },
      {
        level: 'optimal',
        name: 'Sweep with a map of earlier pair sums',
        idea: 'Check pairs (j, l), then insert pairs (i, j).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long x = Long.parseLong(st.nextToken());
        long[] a = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        HashMap<Long, Integer> pairs = new HashMap<>();
        for (int j = 0; j < n; j++) {
            for (int l = j + 1; l < n; l++) {
                Integer p = pairs.get(x - a[j] - a[l]);
                if (p != null) {
                    System.out.println((p / n + 1) + " " + (p % n + 1) + " " + (j + 1) + " " + (l + 1));
                    return;
                }
            }
            for (int i = 0; i < j; i++) pairs.putIfAbsent(a[i] + a[j], i * n + j);
        }
        System.out.println("IMPOSSIBLE");
    }
}`,
        tc: 'O(n²) expected',
        sc: 'O(n²)',
        why: 'About 5 · 10^5 pairs are inserted and looked up.',
        gain: 'Two pairs meet in a hash map instead of four nested loops.',
      },
    ],
    edgeCases: ['n < 4 is always IMPOSSIBLE.', 'Sums reach 4 · 10^9: use long.', 'Inserting pairs only after the lookups for j keeps the two pairs from sharing a position.'],
    related: ['cses-1641', 'cses-1640', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1645',
    gist: 'For each position of an array, print the nearest position to its left holding a smaller value, or 0 if none.',
    example: '2 5 1 4 8 3 2 5 → 0 1 0 3 4 3 3 7',
    intuition:
      'Keep a stack of positions whose values increase from bottom to top. For a new value v, pop every position with value ≥ v: they can never be the answer for anything to the right, because v is closer and no larger. What is left on top is the answer for v. Then push v. Each position is pushed and popped once.',
    pattern: { name: 'Monotonic stack', signals: ['Nearest smaller or larger element', 'Elements that are dominated can be thrown away', 'Each index pushed and popped once'] },
    dryRun: {
      input: '2 5 1 4 8 3 2 5',
      steps: [
        { note: '2 → 0, 5 → 1. Value 1 pops 5 and 2 → 0.', state: 'stack [3]' },
        { note: '4 → 3, 8 → 4. Value 3 pops 8 and 4 → 3.', state: 'stack [3, 6]' },
        { note: 'Value 2 pops 3 → 3. Value 5 → 7.', state: '0 1 0 3 4 3 3 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan left from each position',
        idea: 'Walk left until a smaller value appears.',
        code: java`
int[] nearest(int[] a) {
    int n = a.length;
    int[] ans = new int[n];
    for (int i = 0; i < n; i++)
        for (int j = i - 1; j >= 0; j--)
            if (a[j] < a[i]) { ans[i] = j + 1; break; }
    return ans;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Increasing then flat arrays make every scan long.',
      },
      {
        level: 'optimal',
        name: 'Increasing stack of positions',
        idea: 'Pop while top value ≥ current; the top is the answer; push.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n], stack = new int[n];
        int top = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            a[i] = Integer.parseInt(st.nextToken());
            while (top > 0 && a[stack[top - 1]] >= a[i]) top--;
            sb.append(top == 0 ? 0 : stack[top - 1] + 1).append(i == n - 1 ? '\n' : ' ');
            stack[top++] = i;
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each position is pushed and popped once.',
        gain: 'Dominated positions are discarded for good instead of being rescanned.',
      },
    ],
    edgeCases: ['Equal values are not smaller, so pop them too (≥).', 'The first position always prints 0.', 'Output positions are 1-based.'],
    related: ['cses-1142', 'cses-1643', '/t/stacks-queues'],
  },
  {
    id: 'cses-2428',
    gist: 'Count the subarrays that contain at most k distinct values (n up to 2 · 10^5).',
    example: 'k = 2, 1 2 3 1 1 → 10',
    intuition:
      'If a window has at most k distinct values, every shorter window inside it does too. So for each right end r there is a smallest valid left end L(r), and it never moves left as r grows. Keep counts of values in the window and the number of distinct ones. Add a[r]; while there are more than k distinct values, drop a[L] and move L right. Then all left ends from L to r work: add r − L + 1.',
    pattern: { name: 'Two pointers with a frequency map', signals: ['At most k distinct', 'Count subarrays, not just the longest', 'Window can only shrink from the left'] },
    dryRun: {
      input: 'k = 2, 1 2 3 1 1',
      steps: [
        { note: 'r = 0, 1: windows [1], [1 2] → 1 + 2.', state: 'total 3' },
        { note: 'r = 2: 3 distinct, drop 1 → [2 3], add 2.', state: 'total 5' },
        { note: 'r = 3: drop 2 → [3 1], add 2. r = 4: [3 1 1], add 3.', state: 'total 10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Grow from every left end',
        idea: 'For each l, extend r with a set until the set exceeds k values.',
        code: java`
long count(int[] a, int k) {
    long total = 0;
    for (int l = 0; l < a.length; l++) {
        java.util.Set<Integer> s = new java.util.HashSet<>();
        for (int r = l; r < a.length; r++) {
            s.add(a[r]);
            if (s.size() > k) break;
            total++;
        }
    }
    return total;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'With k = n every window is valid, so this is quadratic.',
      },
      {
        level: 'optimal',
        name: 'Sliding window with counts',
        idea: 'Shrink while distinct > k; add the window length for each r.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        int[] a = new int[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        HashMap<Integer, Integer> cnt = new HashMap<>();
        long total = 0;
        int left = 0, distinct = 0;
        for (int r = 0; r < n; r++) {
            if (cnt.merge(a[r], 1, Integer::sum) == 1) distinct++;
            while (distinct > k) {
                if (cnt.merge(a[left], -1, Integer::sum) == 0) distinct--;
                left++;
            }
            total += r - left + 1;
        }
        System.out.println(total);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each element enters and leaves the window once.',
        gain: 'The left pointer only moves forward, so all windows are counted in one pass.',
      },
    ],
    edgeCases: ['A count dropping to 0 must lower the distinct count.', 'Totals reach about 2 · 10^10: use long.', 'k = 1 counts runs of equal values.'],
    related: ['cses-3420', 'cses-1141', '/t/sliding-window'],
  },
  {
    id: 'cses-1632',
    gist: 'n movies with start and end times; k club members each watch movies that do not overlap. Find the most movies watched in total.',
    example: 'k = 2, movies (1,5) (8,10) (3,6) (2,5) (6,9) → 4',
    intuition:
      'With one person, the classic greedy takes movies by earliest end. With k people, still go by earliest end, but now choose who watches it. Among members who are free by the movie’s start, give it to the one who became free latest. That keeps the members who were free earlier available for movies that start sooner. Keep the members’ free times in a sorted multiset; if nobody is free, skip the movie.',
    pattern: { name: 'Greedy by end time with a multiset of free times', signals: ['Interval scheduling with k machines', 'Earliest end first', 'Best fit: the latest free time that still works'] },
    dryRun: {
      input: 'k = 2: (1,5) (2,5) (3,6) (6,9) (8,10) sorted by end',
      steps: [
        { note: 'Free times {0, 0}. (1,5) → {0, 5}. (2,5) → {5, 5}.', state: '2 movies' },
        { note: '(3,6): nobody free by 3, skip.', state: '' },
        { note: '(6,9) → {5, 9}. (8,10): free by 8 is 5 → {9, 10}.', state: '4 movies' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every assignment',
        idea: 'Give each movie to a member or skip it; check each member’s movies do not overlap.',
        code: java`
int best(int[][] mv, int k, int i, java.util.List<java.util.List<int[]>> who) {
    if (i == mv.length) return 0;
    int res = best(mv, k, i + 1, who);
    for (java.util.List<int[]> list : who) {
        boolean ok = true;
        for (int[] m : list) if (m[0] < mv[i][1] && mv[i][0] < m[1]) ok = false;
        if (ok) { list.add(mv[i]); res = Math.max(res, 1 + best(mv, k, i + 1, who)); list.remove(list.size() - 1); }
    }
    return res;
}`,
        tc: 'O((k + 1)^n · n)',
        sc: 'O(n)',
        why: 'Only for a handful of movies.',
      },
      {
        level: 'optimal',
        name: 'Earliest end, give to the latest free member',
        idea: 'TreeMap of free times; floorKey(start) picks the member.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        int[][] mv = new int[n][2];
        for (int i = 0; i < n; i++) {
            st = new StringTokenizer(br.readLine());
            mv[i][0] = Integer.parseInt(st.nextToken());
            mv[i][1] = Integer.parseInt(st.nextToken());
        }
        Arrays.sort(mv, (p, q) -> p[1] != q[1] ? Integer.compare(p[1], q[1]) : Integer.compare(p[0], q[0]));
        TreeMap<Integer, Integer> free = new TreeMap<>();
        free.put(0, k);
        int watched = 0;
        for (int[] m : mv) {
            Integer t = free.floorKey(m[0]);
            if (t == null) continue;
            if (free.merge(t, -1, Integer::sum) == 0) free.remove(t);
            free.merge(m[1], 1, Integer::sum);
            watched++;
        }
        System.out.println(watched);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'A sort and one TreeMap step per movie.',
        gain: 'Best fit keeps the most flexible members free, so the greedy stays optimal with k people.',
      },
    ],
    edgeCases: ['A movie may start exactly when another ends (floorKey allows equality).', 'Several members share a free time: the TreeMap stores counts.', 'k ≥ number of movies means every movie is watched.'],
    related: ['cses-1629', 'cses-1084', '/t/greedy'],
  },
  {
    id: 'cses-1644',
    gist: 'Find the largest sum of a contiguous subarray whose length is between a and b.',
    example: 'a = 1, b = 2, -1 3 -2 5 3 -5 2 2 → 8',
    intuition:
      'With prefix sums P, the subarray ending at i has sum P[i] − P[j] where j ranges over [i − b, i − a]. To maximise it, take the smallest P[j] in that window. As i moves right, the window slides by one, so a monotonic deque gives the window minimum in O(1) amortised.',
    pattern: { name: 'Prefix sums with a sliding-window minimum', signals: ['Best subarray with length limits', 'Sum = P[i] − P[j] over a window of j', 'Monotonic deque for the window minimum'] },
    dryRun: {
      input: 'a = 1, b = 2: P = 0 -1 2 0 5 8 3 5 7',
      steps: [
        { note: 'i = 4: j ∈ [2, 3], min P = 0 → 5.', state: 'best 5' },
        { note: 'i = 5: j ∈ [3, 4], min P = 0 → 8.', state: 'best 8' },
        { note: 'Later windows give 3 − 5, 5 − 3, 7 − 3 = 4: best stays 8.', state: '8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every allowed length at every end',
        idea: 'For each end i and length L in [a, b], compute the sum with prefix sums.',
        code: java`
long best(long[] x, int a, int b) {
    int n = x.length;
    long[] p = new long[n + 1];
    for (int i = 0; i < n; i++) p[i + 1] = p[i] + x[i];
    long best = Long.MIN_VALUE;
    for (int i = a; i <= n; i++)
        for (int len = a; len <= b && len <= i; len++) best = Math.max(best, p[i] - p[i - len]);
    return best;
}`,
        tc: 'O(n · (b − a))',
        sc: 'O(n)',
        why: 'With b − a near n this is quadratic.',
      },
      {
        level: 'optimal',
        name: 'Monotonic deque over prefix sums',
        idea: 'Before using i, push j = i − a; drop j < i − b from the front; front is the minimum.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
        long[] p = new long[n + 1];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) p[i + 1] = p[i] + Long.parseLong(st.nextToken());
        int[] dq = new int[n + 1];
        int head = 0, tail = 0;
        long best = Long.MIN_VALUE;
        for (int i = a; i <= n; i++) {
            int j = i - a;
            while (tail > head && p[dq[tail - 1]] >= p[j]) tail--;
            dq[tail++] = j;
            while (dq[head] < i - b) head++;
            best = Math.max(best, p[i] - p[dq[head]]);
        }
        System.out.println(best);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each index enters and leaves the deque once.',
        gain: 'The window minimum costs O(1) amortised instead of a scan over b − a values.',
      },
    ],
    edgeCases: ['All values negative: the answer is negative, so start best at Long.MIN_VALUE.', 'a = b fixes the length: the deque holds one index.', 'Sums reach 2 · 10^14: use long.'],
    related: ['cses-1643', 'cses-1645', '/t/sliding-window'],
  },
];
