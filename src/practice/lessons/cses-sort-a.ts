import { java } from '../../content/util';
import type { Lesson } from './types';

export const SORT_A: Lesson[] = [
  {
    id: 'cses-1621',
    gist: 'Count how many different values appear in an array.',
    example: '[2, 3, 2, 2, 3] → 2',
    intuition:
      'After sorting, equal values sit next to each other, so a new value starts exactly where a[i] differs from a[i − 1]. A hash set also works, but sorting avoids hash collisions that some judges exploit.',
    pattern: { name: 'Sort, then compare neighbours', signals: ['Count distinct or remove duplicates', 'Order of input does not matter', 'Values up to 10^9 (too big for a count array)'] },
    dryRun: {
      input: 'a = [2, 3, 2, 2, 3]',
      steps: [
        { note: 'Sort.', state: '[2, 2, 2, 3, 3]' },
        { note: 'First element is always new.', state: 'distinct = 1' },
        { note: 'i = 3: 3 ≠ 2, new value.', state: 'distinct = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check against every earlier element',
        idea: 'Count a[i] only if it did not appear before index i.',
        code: java`
int distinct(int[] a) {
    int d = 0;
    for (int i = 0; i < a.length; i++) {
        boolean seen = false;
        for (int j = 0; j < i; j++) if (a[j] == a[i]) { seen = true; break; }
        if (!seen) d++;
    }
    return d;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '4·10^10 comparisons for n = 2·10^5.',
      },
      {
        level: 'better',
        name: 'HashSet',
        idea: 'Add every value to a set and return its size.',
        code: java`
int distinct(int[] a) {
    Set<Integer> s = new HashSet<>();
    for (int x : a) s.add(x);
    return s.size();
}`,
        tc: 'O(n) expected',
        sc: 'O(n)',
        why: 'Fast on average, but boxing is slow and crafted inputs can cause collisions.',
        gain: 'Constant-time lookup instead of rescanning.',
      },
      {
        level: 'optimal',
        name: 'Sort and count changes',
        idea: 'Sort a primitive array, then count positions where the value changes.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; }
        Arrays.sort(a);
        int d = n > 0 ? 1 : 0;
        for (int i = 1; i < n; i++) if (a[i] != a[i - 1]) d++;
        System.out.println(d);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(1) extra',
        why: 'Sorting dominates; the count is one pass.',
        gain: 'Worst-case guaranteed and no boxing; this neighbour-compare trick shows up everywhere.',
      },
    ],
    edgeCases: ['All values equal gives 1.', 'Arrays.sort on int[] is a dual-pivot quicksort; for anti-quicksort tests shuffle first or sort Integer[]/long[] via a list.'],
    related: ['cses-1083', '/t/arrays-hashing', '/t/sorting'],
  },
  {
    id: 'cses-1084',
    gist: 'There are n applicants and m apartments. Each applicant wants a size close to their wish (within k either way). Give each apartment to at most one applicant and maximise how many applicants get one.',
    example: 'wishes 60 45 80 60, sizes 30 60 75, k = 5 → 2',
    intuition:
      'Sort both lists. Walk them with two pointers: if the smallest remaining apartment is too small for the current applicant, it is too small for everyone after them too, so drop it. If it is too big, this applicant can never be matched, so drop them. Otherwise match them.',
    pattern: { name: 'Greedy matching with two pointers on sorted lists', signals: ['Pair items from two lists', 'A tolerance or "at least / at most" rule', 'Maximise number of pairs'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'wishes [45, 60, 60, 80], sizes [30, 60, 75], k = 5',
      steps: [
        { note: '45 vs 30: 30 < 40, apartment too small.', state: 'drop 30' },
        { note: '45 vs 60: 60 > 50, applicant too picky.', state: 'drop 45' },
        { note: '60 vs 60: match.', state: 'matches = 1' },
        { note: '60 vs 75: too big for 60.', state: 'drop applicant 60' },
        { note: '80 vs 75: within 5, match.', state: 'matches = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Each applicant takes the first free fit',
        idea: 'For each applicant scan all apartments for an unused one in range.',
        code: java`
int match(int[] want, int[] size, int k) {
    boolean[] used = new boolean[size.length];
    int cnt = 0;
    for (int w : want)
        for (int j = 0; j < size.length; j++)
            if (!used[j] && Math.abs(size[j] - w) <= k) { used[j] = true; cnt++; break; }
    return cnt;
}`,
        tc: 'O(n · m)',
        sc: 'O(m)',
        why: 'Too slow, and unsorted greedy can even give a wrong count.',
      },
      {
        level: 'optimal',
        name: 'Sort both, two pointers',
        idea: 'Advance the apartment if too small, the applicant if the apartment is too big, both on a match.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        st.nextToken(); int k = (int) st.nval;
        long[] a = new long[n], b = new long[m];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; }
        for (int i = 0; i < m; i++) { st.nextToken(); b[i] = (long) st.nval; }
        Arrays.sort(a); Arrays.sort(b);
        int i = 0, j = 0, cnt = 0;
        while (i < n && j < m) {
            if (b[j] < a[i] - k) j++;          // apartment too small for everyone left
            else if (b[j] > a[i] + k) i++;     // applicant cannot be served
            else { cnt++; i++; j++; }
        }
        System.out.println(cnt);
    }
}`,
        tc: 'O(n log n + m log m)',
        sc: 'O(1) extra',
        why: 'Sorting dominates; each pointer only moves forward.',
        gain: 'Sorted order lets you throw away an item for good after one comparison.',
      },
    ],
    edgeCases: ['k = 0 means exact sizes only.', 'More apartments than applicants, or the other way round.'],
    related: ['cses-1090', 'cses-1640', '/t/two-pointers'],
  },
  {
    id: 'cses-1090',
    gist: 'Children with given weights ride gondolas that hold at most two children and at most weight x. Find the fewest gondolas.',
    example: 'weights 7 2 3 9, x = 10 → 3',
    intuition:
      'The heaviest child needs a gondola anyway. The best partner for them is the lightest child: if even the lightest does not fit, nobody does. So pair the lightest with the heaviest when possible, otherwise send the heaviest alone.',
    pattern: { name: 'Two pointers from both ends', signals: ['Pairs with a sum limit', 'At most two per group', 'Minimise number of groups'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'sorted [2, 3, 7, 9], x = 10',
      steps: [
        { note: '2 + 9 = 11 > 10: 9 rides alone.', state: 'gondolas = 1' },
        { note: '2 + 7 = 9 ≤ 10: pair them.', state: 'gondolas = 2' },
        { note: 'Only 3 left: alone.', state: 'gondolas = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Heaviest picks best partner by scanning',
        idea: 'For each unpaired child from heaviest, scan for the heaviest partner that still fits.',
        code: java`
int gondolas(long[] w, long x) {
    Arrays.sort(w);
    boolean[] used = new boolean[w.length];
    int g = 0;
    for (int i = w.length - 1; i >= 0; i--) {
        if (used[i]) continue;
        used[i] = true; g++;
        for (int j = i - 1; j >= 0; j--)          // heaviest partner that still fits
            if (!used[j] && w[i] + w[j] <= x) { used[j] = true; break; }
    }
    return g;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Correct but too slow for n = 2·10^5.',
      },
      {
        level: 'optimal',
        name: 'Lightest with heaviest',
        idea: 'Sort. l at the light end, r at the heavy end. If w[l] + w[r] ≤ x move both, else move only r. Count each step.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); long x = (long) st.nval;
        long[] w = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); w[i] = (long) st.nval; }
        Arrays.sort(w);
        int l = 0, r = n - 1, g = 0;
        while (l <= r) {
            if (l < r && w[l] + w[r] <= x) l++;
            r--;
            g++;
        }
        System.out.println(g);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(1) extra',
        why: 'Sort, then one pass.',
        gain: 'Exchange argument: swapping the heaviest’s partner for the lightest never makes things worse, so no search is needed.',
      },
    ],
    edgeCases: ['One child.', 'Everyone too heavy to pair gives n gondolas.', 'Check l < r so a child is not paired with themself.'],
    related: ['cses-1084', 'cses-1640', '/t/two-pointers'],
  },
  {
    id: 'cses-1091',
    gist: 'Tickets have prices. Each customer, in order, buys the most expensive ticket that costs at most their limit, or gets nothing. Print what each pays.',
    example: 'tickets 5 3 7 8 5, limits 4 8 3 → 3 8 -1',
    intuition:
      'You need "largest value ≤ limit" and then delete it, again and again. A sorted multiset does both in O(log n). In Java, TreeMap<price, count> with floorKey is the tool.',
    pattern: { name: 'Ordered multiset: floor and remove', signals: ['Largest item not exceeding a query', 'Items are used up', 'Online queries in order'] },
    dryRun: {
      input: 'tickets {3, 5, 5, 7, 8}, limits 4 8 3',
      steps: [
        { note: 'Limit 4: floor is 3.', state: 'pay 3, left {5, 5, 7, 8}' },
        { note: 'Limit 8: floor is 8.', state: 'pay 8, left {5, 5, 7}' },
        { note: 'Limit 3: no ticket ≤ 3.', state: 'print -1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan for the best ticket each time',
        idea: 'For each customer, scan all unsold tickets.',
        code: java`
int[] buy(int[] price, int[] limit) {
    boolean[] sold = new boolean[price.length];
    int[] paid = new int[limit.length];
    for (int c = 0; c < limit.length; c++) {
        int best = -1;
        for (int i = 0; i < price.length; i++)
            if (!sold[i] && price[i] <= limit[c] && (best == -1 || price[i] > price[best])) best = i;
        paid[c] = best == -1 ? -1 : price[best];
        if (best != -1) sold[best] = true;
    }
    return paid;
}`,
        tc: 'O(n · m)',
        sc: 'O(n)',
        why: '4·10^10 steps in the worst case.',
      },
      {
        level: 'optimal',
        name: 'TreeMap as a multiset',
        idea: 'floorKey(limit) finds the ticket; decrement its count and remove the key at zero.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        TreeMap<Integer, Integer> tickets = new TreeMap<>();
        for (int i = 0; i < n; i++) { st.nextToken(); tickets.merge((int) st.nval, 1, Integer::sum); }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) {
            st.nextToken(); int limit = (int) st.nval;
            Integer p = tickets.floorKey(limit);
            if (p == null) { sb.append(-1).append('\n'); continue; }
            sb.append(p).append('\n');
            if (tickets.merge(p, -1, Integer::sum) == 0) tickets.remove(p);
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log n)',
        sc: 'O(n)',
        why: 'Each insert, floor and delete is a balanced-tree operation.',
        gain: 'The tree keeps tickets sorted while they are removed, which a sorted array cannot do cheaply.',
      },
    ],
    edgeCases: ['Several tickets with the same price: keep a count.', 'Remove a price from the map when its count reaches 0, or floorKey will keep returning a sold-out price.'],
    related: ['cses-1164', 'cses-1163', '/t/heaps'],
  },
  {
    id: 'cses-1619',
    gist: 'Each customer arrives at one time and leaves at a later time. What is the largest number of customers in the restaurant at the same moment?',
    example: '(5, 8), (2, 4), (3, 9) → 2',
    intuition:
      'Only arrivals and departures change the count. Turn each customer into two events, +1 at arrival and −1 at departure, sort all events by time, and walk them while tracking the running total.',
    pattern: { name: 'Sweep line over events', signals: ['Intervals and "at the same time"', 'Maximum overlap', 'Times are large but there are few events'] },
    dryRun: {
      input: 'arrive [5, 2, 3], leave [8, 4, 9]',
      steps: [
        { note: 'Sorted arrivals 2 3 5, leaves 4 8 9.', state: 'cur=0' },
        { note: 'Time 2: arrive.', state: 'cur=1 best=1' },
        { note: 'Time 3: arrive.', state: 'cur=2 best=2' },
        { note: 'Time 4: leave.', state: 'cur=1' },
        { note: 'Time 5: arrive.', state: 'cur=2 best=2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count at every arrival',
        idea: 'For each arrival time, count customers whose interval contains it.',
        code: java`
int best(int[] a, int[] b) {
    int best = 0;
    for (int t : a) {
        int c = 0;
        for (int i = 0; i < a.length; i++) if (a[i] <= t && t < b[i]) c++;
        best = Math.max(best, c);
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'The maximum is reached at some arrival, so checking arrivals is enough, but each check is O(n).',
      },
      {
        level: 'optimal',
        name: 'Sort arrivals and departures, merge',
        idea: 'Sort both arrays. Take whichever event comes next; arrivals add 1, departures subtract 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) {
            st.nextToken(); a[i] = (int) st.nval;
            st.nextToken(); b[i] = (int) st.nval;
        }
        Arrays.sort(a); Arrays.sort(b);
        int i = 0, j = 0, cur = 0, best = 0;
        while (i < n) {
            if (a[i] < b[j]) { cur++; i++; best = Math.max(best, cur); }
            else { cur--; j++; }
        }
        System.out.println(best);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Two sorts and one merge pass.',
        gain: 'Each event is handled once instead of re-counting everyone at every time.',
      },
    ],
    edgeCases: ['All times are distinct in this problem; if not, decide whether leaving and arriving at the same time overlap.', 'One customer gives 1.'],
    related: ['cses-1164', 'cses-1629', '/t/greedy'],
  },
  {
    id: 'cses-1629',
    gist: 'Movies have start and end times. Watch as many complete movies as possible without overlaps.',
    example: '(3, 5), (4, 9), (5, 8) → 2',
    intuition:
      'Always pick the movie that ends first. Finishing early leaves the most time for everything else, and swapping any optimal first choice for the earliest-ending one never breaks the rest of the plan.',
    pattern: { name: 'Interval scheduling: earliest end first', signals: ['Maximum number of non-overlapping intervals', 'Each interval is all-or-nothing', 'Start and end times given'] },
    dryRun: {
      input: 'sorted by end: (3,5), (5,8), (4,9)',
      steps: [
        { note: 'Take (3,5).', state: 'free at 5, count=1' },
        { note: '(5,8) starts at 5: take it.', state: 'free at 8, count=2' },
        { note: '(4,9) starts before 8: skip.', state: 'count=2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset',
        idea: 'Check all 2ⁿ subsets for overlaps.',
        code: java`
int best(int[] s, int[] e) {
    int n = s.length, best = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        boolean ok = true;
        for (int i = 0; i < n && ok; i++)
            for (int j = i + 1; j < n && ok; j++)
                if ((mask >> i & 1) == 1 && (mask >> j & 1) == 1 && s[i] < e[j] && s[j] < e[i]) ok = false;
        if (ok) best = Math.max(best, Integer.bitCount(mask));
    }
    return best;
}`,
        tc: 'O(2ⁿ · n log n)',
        sc: 'O(n)',
        why: 'Only works for very small n.',
      },
      {
        level: 'optimal',
        name: 'Sort by end, take greedily',
        idea: 'Sort by end time. Take a movie if it starts at or after the last taken end.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long[] m = new long[n];
        for (int i = 0; i < n; i++) {
            st.nextToken(); long a = (long) st.nval;
            st.nextToken(); long b = (long) st.nval;
            m[i] = b << 31 | a;              // sort by end, keep start in the low bits
        }
        Arrays.sort(m);
        long free = 0; int cnt = 0;
        for (long x : m) {
            long a = x & ((1L << 31) - 1), b = x >> 31;
            if (a >= free) { cnt++; free = b; }
        }
        System.out.println(cnt);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates.',
        gain: 'A proof that the greedy choice is safe replaces the whole search.',
      },
    ],
    edgeCases: ['A movie may start exactly when the previous one ends.', 'Packing (end, start) into one long sorts primitives fast; a Comparator on int[][] also works.'],
    related: ['cses-1632', 'cses-1619', '/t/greedy'],
    viz: 'activity',
  },
  {
    id: 'cses-1640',
    viz: 'hash-complement',
    gist: 'Find two different positions whose values add up to x. Print the positions (1-based) or IMPOSSIBLE.',
    example: 'a = [2, 7, 5, 1], x = 8 → 2 4',
    intuition:
      'For each value v you need x − v somewhere before it. A hash map from value to index answers "have I seen x − v?" in O(1). Sorting with two pointers works too, but you must keep original indices.',
    pattern: { name: 'Complement lookup (two sum)', signals: ['Pair with a target sum', 'Return positions', 'One pass is enough'] },
    dryRun: {
      input: 'a = [2, 7, 5, 1], x = 8',
      steps: [
        { note: 'i=1, v=2, need 6: not seen.', state: 'seen {2:1}' },
        { note: 'i=2, v=7, need 1: not seen.', state: 'seen {2:1, 7:2}' },
        { note: 'i=3, v=5, need 3: not seen.', state: 'seen {2:1, 7:2, 5:3}' },
        { note: 'i=4, v=1, need 7: seen at 2.', state: 'answer 2 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Check every i < j.',
        code: java`
int[] pair(int[] a, long x) {
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++)
            if (a[i] + a[j] == x) return new int[]{i + 1, j + 1};
    return null;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Too slow for n = 2·10^5.',
      },
      {
        level: 'better',
        name: 'HashMap of seen values',
        idea: 'For each v, look up x − v, then store v.',
        code: java`
int[] pair(int[] a, long x) {
    Map<Long, Integer> seen = new HashMap<>();
    for (int i = 0; i < a.length; i++) {
        Integer j = seen.get(x - a[i]);
        if (j != null) return new int[]{j + 1, i + 1};
        seen.put((long) a[i], i);
    }
    return null;
}`,
        tc: 'O(n) expected',
        sc: 'O(n)',
        why: 'One pass with constant-time lookups on average.',
        gain: 'Replaces the inner loop with a hash lookup.',
      },
      {
        level: 'optimal',
        name: 'Sort with indices, two pointers',
        idea: 'Sort (value, index) pairs; move l up if the sum is small, r down if large.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); long x = (long) st.nval;
        long[] p = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); p[i] = ((long) st.nval << 20) | i; }
        Arrays.sort(p);
        int l = 0, r = n - 1;
        while (l < r) {
            long s = (p[l] >> 20) + (p[r] >> 20);
            if (s == x) {
                int i = (int) (p[l] & 0xFFFFF) + 1, j = (int) (p[r] & 0xFFFFF) + 1;
                System.out.println(Math.min(i, j) + " " + Math.max(i, j));
                return;
            }
            if (s < x) l++; else r--;
        }
        System.out.println("IMPOSSIBLE");
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates; the scan is linear.',
        gain: 'Guaranteed worst case with no hashing, and the same two-pointer step extends to 3-sum and 4-sum.',
      },
    ],
    edgeCases: ['The same position cannot be used twice, but two equal values at different positions can.', 'x up to 10^9 plus values up to 10^9: use long sums.'],
    related: ['cses-1641', 'cses-1642', '/t/two-pointers'],
  },
];
