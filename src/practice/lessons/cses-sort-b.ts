import { java } from '../../content/util';
import type { Lesson } from './types';

export const SORT_B: Lesson[] = [
  {
    id: 'cses-1074',
    gist: 'Sticks have different lengths. Changing a length by 1 costs 1. Find the cheapest total cost to make every stick the same length.',
    example: '[2, 3, 1, 5, 2] → 5 (make them all 2)',
    intuition:
      'Picture the lengths as points on a line and a target x you slide around. Moving x right by 1 makes every point on the left 1 more expensive and every point on the right 1 cheaper. The total stops falling once the two sides balance, which happens at the median.',
    pattern: { name: 'Minimise sum of absolute differences → median', signals: ['Cost is |a_i − x| summed', 'You choose one common target', 'Only the order of values matters, not their size'] },
    dryRun: {
      input: 'p = [2, 3, 1, 5, 2]',
      steps: [
        { note: 'Sort the lengths.', state: '[1, 2, 2, 3, 5]' },
        { note: 'Take the middle element as target.', state: 'x = p[2] = 2' },
        { note: 'Add |p_i − x| for every stick.', state: '1 + 0 + 0 + 1 + 3 = 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every stick as the target',
        idea: 'The best target is one of the given lengths, so try each and sum the costs.',
        code: java`
long cheapest(int[] p) {
    long best = Long.MAX_VALUE;
    for (int x : p) {
        long cost = 0;
        for (int v : p) cost += Math.abs(v - x);
        best = Math.min(best, cost);
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n targets, n sticks each.',
      },
      {
        level: 'optimal',
        name: 'Sort and use the median',
        idea: 'Sort, pick the middle value, sum the distances to it.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long[] p = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); p[i] = (long) st.nval; }
        Arrays.sort(p);
        long x = p[n / 2], cost = 0;
        for (long v : p) cost += Math.abs(v - x);
        System.out.println(cost);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates; one pass sums the cost.',
        gain: 'The balance argument tells you the answer directly, so you stop trying targets.',
      },
    ],
    edgeCases: ['With an even count, any value between the two middle elements is optimal; either middle works.', 'The total can reach about 2·10^14, so sum in long.'],
    related: ['cses-1630', 'cses-1621', '/t/sorting'],
  },
  {
    id: 'cses-2183',
    gist: 'You have coins with given values. Find the smallest positive sum you cannot pay exactly using some of them.',
    example: '[2, 9, 1, 2, 7] → 6',
    intuition:
      'Suppose, after sorting, the coins so far can pay every sum from 1 to r − 1. The next coin c either fits (c ≤ r) and stretches the range to r + c − 1, or it is bigger than r and nothing can ever make r, because every later coin is even bigger.',
    pattern: { name: 'Greedy reachable range', signals: ['Smallest value you cannot form', 'Positive items, any subset allowed', 'Sorting turns it into a running total'] },
    dryRun: {
      input: 'coins = [2, 9, 1, 2, 7]',
      steps: [
        { note: 'Sort the coins.', state: '[1, 2, 2, 7, 9], r = 1' },
        { note: 'c = 1 ≤ r, extend.', state: 'can make 1..1, r = 2' },
        { note: 'c = 2 ≤ r, extend.', state: 'can make 1..3, r = 4' },
        { note: 'c = 2 ≤ r, extend.', state: 'can make 1..5, r = 6' },
        { note: 'c = 7 > 6. Sum 6 is impossible.', state: 'answer 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Subset-sum table',
        idea: 'Mark every reachable sum with a 0/1 knapsack and find the first unmarked one.',
        code: java`
long missing(int[] c) {
    int total = 0; for (int v : c) total += v;
    boolean[] can = new boolean[total + 2];
    can[0] = true;
    for (int v : c)
        for (int s = total; s >= v; s--) can[s] |= can[s - v];
    int s = 1; while (can[s]) s++;
    return s;
}`,
        tc: 'O(n · sum)',
        sc: 'O(sum)',
        why: 'The sum can be 2·10^14, far too large for a table.',
      },
      {
        level: 'optimal',
        name: 'Sort and grow the range',
        idea: 'Keep r = smallest sum not yet makeable. Stop at the first coin larger than r.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long[] c = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); c[i] = (long) st.nval; }
        Arrays.sort(c);
        long r = 1;
        for (long v : c) {
            if (v > r) break;
            r += v;
        }
        System.out.println(r);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sort once, scan once.',
        gain: 'You only track the edge of the reachable range instead of every sum.',
      },
    ],
    edgeCases: ['If the smallest coin is bigger than 1, the answer is 1.', 'If every coin fits, the answer is the total + 1, which needs long.'],
    related: ['cses-1745', 'cses-1621', '/t/greedy'],
  },
  {
    id: 'cses-2216',
    gist: 'The array is a permutation of 1..n. In each round you sweep left to right and pick up numbers in increasing order. How many rounds collect them all?',
    example: '[4, 2, 1, 5, 3] → 3',
    intuition:
      'A sweep can take x + 1 right after x only if x + 1 sits to the right of x. Every time x + 1 sits to the left, you need a new round. So count the "breaks" between consecutive values.',
    pattern: { name: 'Position array', signals: ['Permutation of 1..n', 'Order of values versus order of positions', 'Count how often the order flips'] },
    dryRun: {
      input: 'a = [4, 2, 1, 5, 3]',
      steps: [
        { note: 'Record where each value sits.', state: 'pos: 1→3, 2→2, 3→5, 4→1, 5→4' },
        { note: 'x = 1: pos[2] = 2 < 3, break.', state: 'rounds = 2' },
        { note: 'x = 2: pos[3] = 5 > 2, fine.', state: 'rounds = 2' },
        { note: 'x = 3: pos[4] = 1 < 5, break.', state: 'rounds = 3' },
        { note: 'x = 4: pos[5] = 4 > 1, fine.', state: 'rounds = 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate the sweeps',
        idea: 'Repeatedly scan the array, collecting the next needed number whenever you meet it.',
        code: java`
int rounds(int[] a) {
    int need = 1, r = 0;
    while (need <= a.length) {
        r++;
        for (int v : a) if (v == need) need++;
    }
    return r;
}`,
        tc: 'O(n · rounds), up to O(n²)',
        sc: 'O(1)',
        why: 'A reversed array needs n rounds.',
      },
      {
        level: 'optimal',
        name: 'Count breaks with positions',
        idea: 'rounds = 1 + number of x with pos[x + 1] < pos[x].',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] pos = new int[n + 1];
        for (int i = 0; i < n; i++) { st.nextToken(); pos[(int) st.nval] = i; }
        int rounds = 1;
        for (int x = 1; x < n; x++) if (pos[x + 1] < pos[x]) rounds++;
        System.out.println(rounds);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One pass to fill positions, one pass to count.',
        gain: 'Instead of replaying sweeps, you look only at where each value sits relative to the next.',
      },
    ],
    edgeCases: ['n = 1 needs one round.', 'Already sorted array needs exactly one round.'],
    related: ['cses-2217', 'cses-1083'],
  },
  {
    id: 'cses-1141',
    gist: 'Given a list of songs (by ID), find the longest stretch of consecutive songs with no ID repeated.',
    example: '[1, 2, 1, 3, 2, 7, 4, 2] → 5',
    intuition:
      'Keep a window with no duplicates. When the next song is already inside the window, slide the left edge just past its last copy. Remembering where each ID was last seen lets the left edge jump instead of creeping.',
    pattern: { name: 'Sliding window, longest with distinct elements', signals: ['Longest contiguous part', 'Condition: no repeats', 'Condition breaks only when something new enters'] },
    dryRun: {
      input: 'a = [1, 2, 1, 3, 2, 7, 4, 2]',
      steps: [
        { note: 'i = 0..1: 1, 2 are new.', state: 'window [1, 2], best 2' },
        { note: 'i = 2: 1 seen at 0, left → 1.', state: 'window [2, 1], best 2' },
        { note: 'i = 3: 3 new.', state: 'window [2, 1, 3], best 3' },
        { note: 'i = 4: 2 seen at 1, left → 2.', state: 'window [1, 3, 2], best 3' },
        { note: 'i = 5, 6: 7, 4 new.', state: 'window [1, 3, 2, 7, 4], best 5' },
        { note: 'i = 7: 2 seen at 4, left → 5.', state: 'window [7, 4, 2], best 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Grow from every start',
        idea: 'From each start, extend right with a set until a repeat appears.',
        code: java`
int longest(int[] a) {
    int best = 0;
    for (int i = 0; i < a.length; i++) {
        Set<Integer> s = new HashSet<>();
        int j = i;
        while (j < a.length && s.add(a[j])) j++;
        best = Math.max(best, j - i);
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Each start rescans most of the array.',
      },
      {
        level: 'optimal',
        name: 'Window with last-seen index',
        idea: 'left = max(left, last[a[i]] + 1); answer = max(i − left + 1).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; }
        HashMap<Integer, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int i = 0; i < n; i++) {
            Integer j = last.get(a[i]);
            if (j != null && j >= left) left = j + 1;
            last.put(a[i], i);
            best = Math.max(best, i - left + 1);
        }
        System.out.println(best);
    }
}`,
        tc: 'O(n) expected',
        sc: 'O(n)',
        why: 'Each element enters the window once; left only moves forward.',
        gain: 'The left edge jumps straight past the duplicate instead of restarting from each position.',
      },
    ],
    edgeCases: ['An old last-seen index that is already left of the window must be ignored (the j >= left check).', 'All songs equal → answer 1.'],
    related: ['/t/sliding-window', 'cses-2428', 'cses-1660'],
    viz: 'window',
  },
  {
    id: 'cses-1073',
    gist: 'Cubes arrive in order. Each cube goes on top of a tower whose top cube is strictly bigger, or starts a new tower. Find the fewest towers.',
    example: '[3, 8, 2, 1, 5] → 2',
    intuition:
      'Place each cube on the tower whose top is the smallest value still bigger than it. That keeps big tops free for big cubes later. You only need the multiset of tower tops.',
    pattern: { name: 'Greedy with an ordered multiset (upper bound)', signals: ['Assign each item to a bucket by a strict order rule', 'Want fewest buckets', 'Need "smallest value greater than x" quickly'] },
    dryRun: {
      input: 'k = [3, 8, 2, 1, 5]',
      steps: [
        { note: '3: no top > 3, new tower.', state: 'tops {3}' },
        { note: '8: no top > 8, new tower.', state: 'tops {3, 8}' },
        { note: '2: smallest top > 2 is 3, replace.', state: 'tops {2, 8}' },
        { note: '1: smallest top > 1 is 2, replace.', state: 'tops {1, 8}' },
        { note: '5: smallest top > 5 is 8, replace.', state: 'tops {1, 5}, 2 towers' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan all tops',
        idea: 'Keep tops in a list; for each cube, scan for the smallest top that is bigger.',
        code: java`
int towers(int[] k) {
    List<Integer> tops = new ArrayList<>();
    for (int c : k) {
        int best = -1;
        for (int i = 0; i < tops.size(); i++)
            if (tops.get(i) > c && (best < 0 || tops.get(i) < tops.get(best))) best = i;
        if (best < 0) tops.add(c); else tops.set(best, c);
    }
    return tops.size();
}`,
        tc: 'O(n · towers), up to O(n²)',
        sc: 'O(n)',
        why: 'Every cube rescans every tower.',
      },
      {
        level: 'better',
        name: 'TreeMap as a multiset',
        idea: 'higherKey(c) finds the right tower in O(log n).',
        code: java`
int towers(int[] k) {
    TreeMap<Integer, Integer> tops = new TreeMap<>();
    int count = 0;
    for (int c : k) {
        Integer t = tops.higherKey(c);
        if (t == null) count++;
        else if (tops.merge(t, -1, Integer::sum) == 0) tops.remove(t);
        tops.merge(c, 1, Integer::sum);
    }
    return count;
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Each cube does one search, one removal and one insertion.',
        gain: 'The ordered map answers "smallest top bigger than c" without a scan.',
      },
      {
        level: 'optimal',
        name: 'Sorted tops with binary search',
        idea: 'Tops stay sorted after each step, so keep them in an array and binary search for the first top > c.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] tops = new int[n];
        int len = 0;
        for (int i = 0; i < n; i++) {
            st.nextToken(); int c = (int) st.nval;
            int lo = 0, hi = len;
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (tops[mid] > c) hi = mid; else lo = mid + 1;
            }
            tops[lo] = c;
            if (lo == len) len++;
        }
        System.out.println(len);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One binary search per cube.',
        gain: 'Replacing the first top > c keeps the array sorted, so a plain array beats a TreeMap on constants. This is the same trick as longest increasing subsequence.',
      },
    ],
    edgeCases: ['Equal sizes cannot stack (strictly bigger), so search for > c, not ≥ c.', 'A strictly decreasing input needs just one tower.'],
    related: ['cses-1145', 'cses-1091', '/t/binary-search'],
  },
  {
    id: 'cses-1620',
    gist: 'Machine i makes one product every k_i seconds, all working in parallel. Find the shortest time to make t products.',
    example: 'k = [3, 2, 5], t = 7 → 8',
    intuition:
      'You cannot easily compute the time directly, but checking a guess is easy: in T seconds the machines make Σ ⌊T / k_i⌋ products. That count only grows with T, so binary search on T.',
    pattern: { name: 'Binary search on the answer', signals: ['"Minimum time / capacity such that…"', 'Checking a guess is easy', 'More time never hurts (monotone)'] },
    dryRun: {
      input: 'k = [3, 2, 5], t = 7',
      steps: [
        { note: 'Range: 1 to min(k)·t = 14.', state: 'lo = 1, hi = 14' },
        { note: 'T = 7: 2 + 3 + 1 = 6 < 7.', state: 'lo = 8' },
        { note: 'T = 11: 3 + 5 + 2 = 10 ≥ 7.', state: 'hi = 11' },
        { note: 'T = 9: 3 + 4 + 1 = 8 ≥ 7.', state: 'hi = 9' },
        { note: 'T = 8: 2 + 4 + 1 = 7 ≥ 7.', state: 'hi = 8, answer 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every time',
        idea: 'Increase T from 1 until the machines make t products.',
        code: java`
long minTime(int[] k, long t) {
    for (long T = 1; ; T++) {
        long made = 0;
        for (int x : k) made += T / x;
        if (made >= t) return T;
    }
}`,
        tc: 'O(answer · n)',
        sc: 'O(1)',
        why: 'The answer can be 10^18.',
      },
      {
        level: 'optimal',
        name: 'Binary search on T',
        idea: 'Find the smallest T where Σ ⌊T / k_i⌋ ≥ t. Cap the count at t to avoid overflow.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); long t = (long) st.nval;
        long[] k = new long[n];
        long minK = Long.MAX_VALUE;
        for (int i = 0; i < n; i++) { st.nextToken(); k[i] = (long) st.nval; minK = Math.min(minK, k[i]); }
        long lo = 1, hi = minK * t;
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2, made = 0;
            for (long x : k) {
                made += mid / x;
                if (made >= t) break;
            }
            if (made >= t) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`,
        tc: 'O(n log(min(k) · t))',
        sc: 'O(n)',
        why: 'About 60 checks, each O(n).',
        gain: 'You test about 60 guesses instead of every possible time.',
      },
    ],
    edgeCases: ['hi = min(k) · t is always enough: the fastest machine alone does it.', 'Stop adding once the count reaches t, or the sum overflows long.'],
    related: ['cses-1085', '/t/binary-search', 'cses-1632'],
    viz: 'binary',
  },
  {
    id: 'cses-1630',
    gist: 'Each task has a duration and a deadline. Doing a task that finishes at time f earns deadline − f (which can be negative). Do all tasks in some order to maximise total reward.',
    example: '(6,10), (8,15), (5,12) → 2',
    intuition:
      'The deadlines add up to the same total whatever the order. So you only need to make the sum of finishing times as small as possible, which means doing short tasks first.',
    pattern: { name: 'Shortest job first', signals: ['Every item must be done', 'Cost depends on completion time', 'A term is constant across all orders'] },
    dryRun: {
      input: '(6,10), (8,15), (5,12)',
      steps: [
        { note: 'Sort by duration.', state: '5, 6, 8' },
        { note: 'Finish times.', state: '5, 11, 19 (sum 35)' },
        { note: 'Deadlines sum.', state: '10 + 15 + 12 = 37' },
        { note: 'Reward.', state: '37 − 35 = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every order',
        idea: 'Permute tasks and keep the best reward.',
        code: java`
long best(int[][] t, boolean[] used, long time, int left) {
    if (left == 0) return 0;
    long best = Long.MIN_VALUE;
    for (int i = 0; i < t.length; i++) if (!used[i]) {
        used[i] = true;
        long f = time + t[i][0];
        best = Math.max(best, t[i][1] - f + best(t, used, f, left - 1));
        used[i] = false;
    }
    return best;
}`,
        tc: 'O(n!)',
        sc: 'O(n)',
        why: 'Only works for about 10 tasks.',
      },
      {
        level: 'optimal',
        name: 'Sort by duration',
        idea: 'reward = Σ deadlines − Σ finish times, with tasks in increasing duration.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long[] a = new long[n];
        long reward = 0;
        for (int i = 0; i < n; i++) {
            st.nextToken(); a[i] = (long) st.nval;
            st.nextToken(); reward += (long) st.nval;
        }
        Arrays.sort(a);
        long time = 0;
        for (long d : a) { time += d; reward -= time; }
        System.out.println(reward);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sort plus one pass.',
        gain: 'Splitting the reward into a fixed part and a part that depends on order removes the search.',
      },
    ],
    edgeCases: ['Rewards can be negative; that is fine, you still must do every task.', 'Totals reach about 4·10^16, so use long.'],
    related: ['cses-1629', 'cses-1074', '/t/greedy'],
  },
  {
    id: 'cses-1643',
    gist: 'Find the largest sum of a non-empty contiguous subarray.',
    example: '[−1, 3, −2, 5, 3, −5, 2, 2] → 9',
    intuition:
      'Walk left to right keeping the best sum of a subarray that ends here. If that running sum ever drops below zero, carrying it forward only hurts, so start fresh at the current element.',
    pattern: { name: "Kadane's algorithm", signals: ['Contiguous subarray', 'Maximise a sum', 'Negative numbers present'] },
    dryRun: {
      input: 'a = [−1, 3, −2, 5, 3, −5, 2, 2]',
      steps: [
        { note: '−1: start here.', state: 'cur = −1, best = −1' },
        { note: '3: −1 + 3 < 3, restart.', state: 'cur = 3, best = 3' },
        { note: '−2: extend.', state: 'cur = 1, best = 3' },
        { note: '5: extend.', state: 'cur = 6, best = 6' },
        { note: '3: extend.', state: 'cur = 9, best = 9' },
        { note: '−5, 2, 2: extend.', state: 'cur = 8, best = 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray',
        idea: 'Fix the start, extend the end, keep a running sum.',
        code: java`
long maxSum(int[] a) {
    long best = Long.MIN_VALUE;
    for (int i = 0; i < a.length; i++) {
        long s = 0;
        for (int j = i; j < a.length; j++) { s += a[j]; best = Math.max(best, s); }
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n starts times n ends.',
      },
      {
        level: 'optimal',
        name: "Kadane's scan",
        idea: 'cur = max(a[i], cur + a[i]); best = max(best, cur).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long cur = 0, best = Long.MIN_VALUE;
        for (int i = 0; i < n; i++) {
            st.nextToken(); long x = (long) st.nval;
            cur = Math.max(x, cur + x);
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'One pass, two variables.',
        gain: 'The best subarray ending at i depends only on the one ending at i − 1, so you never revisit starts.',
      },
    ],
    edgeCases: ['All numbers negative: the answer is the largest single element, not 0.', 'Sums reach 2·10^14, so use long.'],
    related: ['/t/arrays-hashing', 'cses-1644', 'cses-1661'],
    viz: 'kadane',
  },
  {
    id: 'cses-1660',
    gist: 'All numbers are positive. Count the contiguous subarrays whose sum is exactly x.',
    example: '[2, 4, 1, 2, 7], x = 7 → 3',
    intuition:
      'Because every number is positive, growing a window raises its sum and shrinking it lowers the sum. So a window that is too big can only get fixed by moving the left edge, and you never need to move either edge backwards.',
    pattern: { name: 'Two pointers on positive numbers', signals: ['Exact or bounded subarray sum', 'All values positive', 'Count or find windows'] },
    dryRun: {
      input: 'a = [2, 4, 1, 2, 7], x = 7',
      steps: [
        { note: 'Add 2, 4, 1.', state: 'window [2,4,1] = 7, count 1' },
        { note: 'Add 2 → 9, drop 2 → 7.', state: 'window [4,1,2] = 7, count 2' },
        { note: 'Add 7 → 14, drop 4, 1, 2.', state: 'window [7] = 7, count 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray',
        idea: 'Fix the start, extend the end, count sums equal to x.',
        code: java`
long count(int[] a, long x) {
    long c = 0;
    for (int i = 0; i < a.length; i++) {
        long s = 0;
        for (int j = i; j < a.length; j++) { s += a[j]; if (s == x) c++; }
    }
    return c;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n = 2·10^5 means 2·10^10 steps.',
      },
      {
        level: 'optimal',
        name: 'Sliding window',
        idea: 'Add a[r]; while sum > x drop a[l]; if sum == x count it.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); long x = (long) st.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; }
        long sum = 0, count = 0;
        int l = 0;
        for (int r = 0; r < n; r++) {
            sum += a[r];
            while (sum > x) sum -= a[l++];
            if (sum == x) count++;
        }
        System.out.println(count);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each element is added once and removed at most once.',
        gain: 'Positivity makes the window sum monotone, so the left edge never moves back.',
      },
    ],
    edgeCases: ['This window trick breaks if any number can be zero or negative; use prefix sums then (Subarray Sums II).', 'A single element equal to x counts.'],
    related: ['cses-1661', 'cses-1141', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'cses-1661',
    gist: 'Numbers can be negative. Count the contiguous subarrays whose sum is exactly x.',
    example: '[2, −1, 3, 5, −2], x = 7 → 2',
    intuition:
      'A subarray sum is a difference of two prefix sums: sum(l..r) = P[r+1] − P[l]. So for each prefix P you just need to know how many earlier prefixes equal P − x. A hash map of prefix counts answers that.',
    pattern: { name: 'Prefix sums + hash map of counts', signals: ['Exact subarray sum', 'Negative values allowed (window trick fails)', 'Count, not just find'] },
    viz: 'prefix-sum',
    dryRun: {
      input: 'a = [2, −1, 3, 5, −2], x = 7',
      steps: [
        { note: 'Start with prefix 0 seen once.', state: 'seen {0:1}' },
        { note: 'P = 2, need −5.', state: 'count 0, seen {0,2}' },
        { note: 'P = 1, need −6.', state: 'count 0, seen {0,2,1}' },
        { note: 'P = 4, need −3.', state: 'count 0, seen {0,2,1,4}' },
        { note: 'P = 9, need 2: seen once.', state: 'count 1' },
        { note: 'P = 7, need 0: seen once.', state: 'count 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray',
        idea: 'Same double loop as for positive numbers.',
        code: java`
long count(int[] a, long x) {
    long c = 0;
    for (int i = 0; i < a.length; i++) {
        long s = 0;
        for (int j = i; j < a.length; j++) { s += a[j]; if (s == x) c++; }
    }
    return c;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Too slow for 2·10^5.',
      },
      {
        level: 'optimal',
        name: 'Prefix-sum counts',
        idea: 'For each prefix P add seen[P − x], then record P.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); long x = (long) st.nval;
        HashMap<Long, Integer> seen = new HashMap<>();
        seen.put(0L, 1);
        long p = 0, count = 0;
        for (int i = 0; i < n; i++) {
            st.nextToken(); p += (long) st.nval;
            count += seen.getOrDefault(p - x, 0);
            seen.merge(p, 1, Integer::sum);
        }
        System.out.println(count);
    }
}`,
        tc: 'O(n) expected',
        sc: 'O(n)',
        why: 'One map lookup and one update per element.',
        gain: 'Turning "sum of a range" into "difference of two prefixes" lets one lookup count every matching start at once.',
      },
    ],
    edgeCases: ['Seed the map with prefix 0, or subarrays starting at index 0 are missed.', 'The count can exceed int range: n² / 2 ≈ 2·10^10, so use long.'],
    related: ['cses-1660', 'cses-1662', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1662',
    gist: 'Count the contiguous subarrays whose sum is divisible by n, where n is the array length.',
    example: '[3, 1, 2, 7, 4] → 1',
    intuition:
      'sum(l..r) is divisible by n exactly when the two prefix sums around it leave the same remainder mod n. So group prefixes by remainder; every pair inside a group is one valid subarray.',
    pattern: { name: 'Prefix sums modulo k', signals: ['Subarray sum divisible by k', 'Remainders are small (0..k−1)', 'Pairs with equal value'] },
    viz: 'prefix-sum',
    dryRun: {
      input: 'a = [3, 1, 2, 7, 4], n = 5',
      steps: [
        { note: 'Prefix 0 has remainder 0.', state: 'cnt[0] = 1' },
        { note: 'Prefixes 3, 4, 6, 13, 17.', state: 'remainders 3, 4, 1, 3, 2' },
        { note: 'Remainder 3 appears twice.', state: '1 pair' },
        { note: 'That pair is a[1..3] = 1 + 2 + 7 = 10.', state: 'answer 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray',
        idea: 'Check each subarray sum mod n.',
        code: java`
long count(int[] a) {
    int n = a.length; long c = 0;
    for (int i = 0; i < n; i++) {
        long s = 0;
        for (int j = i; j < n; j++) { s += a[j]; if (s % n == 0) c++; }
    }
    return c;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Too slow for 2·10^5.',
      },
      {
        level: 'optimal',
        name: 'Count remainders',
        idea: 'Before recording a remainder r, add cnt[r] to the answer.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long[] cnt = new long[n];
        cnt[0] = 1;
        long p = 0, ans = 0;
        for (int i = 0; i < n; i++) {
            st.nextToken();
            p = ((p + (long) st.nval) % n + n) % n;
            ans += cnt[(int) p];
            cnt[(int) p]++;
        }
        System.out.println(ans);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'An array of n counters, no hashing needed.',
        gain: 'Remainders fit in a plain array, so this is faster and safer than a hash map.',
      },
    ],
    edgeCases: ['Java % can be negative for negative numbers; add n and take mod again.', 'Seed cnt[0] = 1 for subarrays starting at index 0.'],
    related: ['cses-1661', 'cses-1660', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1085',
    gist: 'Split the array into k contiguous parts so that the largest part sum is as small as possible.',
    example: '[2, 4, 7, 3, 5], k = 3 → 8',
    intuition:
      'Guess a limit S. Greedily fill parts left to right, starting a new part only when adding the next number would exceed S. If that uses at most k parts, S is feasible. Feasibility only improves as S grows, so binary search S.',
    pattern: { name: 'Binary search on the answer (minimise the maximum)', signals: ['"Minimise the largest…"', 'Contiguous parts', 'Greedy check for a fixed limit'] },
    dryRun: {
      input: 'a = [2, 4, 7, 3, 5], k = 3',
      steps: [
        { note: 'Range: max = 7 to total = 21.', state: 'lo = 7, hi = 21' },
        { note: 'S = 14: [2,4,7] [3,5] → 2 parts.', state: 'hi = 14' },
        { note: 'S = 10: [2,4] [7,3] [5] → 3 parts.', state: 'hi = 10' },
        { note: 'S = 8: [2,4] [7] [3,5] → 3 parts.', state: 'hi = 8' },
        { note: 'S = 7: [2,4] [7] [3] [5] → 4 parts.', state: 'lo = 8, answer 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every limit',
        idea: 'Increase S from max(a) until the greedy split fits in k parts.',
        code: java`
long minMax(int[] a, int k) {
    long S = 0; for (int v : a) S = Math.max(S, v);
    while (parts(a, S) > k) S++;
    return S;
}
int parts(int[] a, long S) {
    int p = 1; long cur = 0;
    for (int v : a) { if (cur + v > S) { p++; cur = 0; } cur += v; }
    return p;
}`,
        tc: 'O(n · sum)',
        sc: 'O(1)',
        why: 'The sum reaches 2·10^14.',
      },
      {
        level: 'optimal',
        name: 'Binary search the limit',
        idea: 'Smallest S in [max, total] where the greedy split needs at most k parts.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int k = (int) st.nval;
        long[] a = new long[n];
        long lo = 0, hi = 0;
        for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; lo = Math.max(lo, a[i]); hi += a[i]; }
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2, cur = 0;
            int parts = 1;
            for (long v : a) {
                if (cur + v > mid) { parts++; cur = 0; }
                cur += v;
            }
            if (parts <= k) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`,
        tc: 'O(n log sum)',
        sc: 'O(n)',
        why: 'About 50 greedy passes.',
        gain: 'Each check is linear and you need only log(sum) of them.',
      },
    ],
    edgeCases: ['The low end must be max(a): no part can be smaller than its largest element.', 'Using fewer than k parts is fine, since you can always split further without raising the maximum.'],
    related: ['cses-1620', '/t/binary-search', 'cses-1632'],
    viz: 'binary',
  },
  {
    id: 'cses-1164',
    gist: 'Customers stay from arrival day to departure day (inclusive). Two customers can share a room only if one leaves before the other arrives. Find the fewest rooms and give each customer a room.',
    example: '(1,2), (2,4), (4,4) → 2 rooms: 1 2 1',
    intuition:
      'Handle customers by arrival. When someone arrives, the best room to reuse is the one that freed up earliest. A min-heap keyed by departure day gives you that room instantly; if even it is still busy, open a new room.',
    pattern: { name: 'Interval partitioning with a min-heap', signals: ['Assign intervals to resources', 'Fewest resources', 'Need "who frees up first"'] },
    dryRun: {
      input: '(1,2), (2,4), (4,4)',
      steps: [
        { note: 'Customer 1 arrives day 1: no rooms.', state: 'room 1, heap {(2, r1)}' },
        { note: 'Customer 2 arrives day 2: r1 busy until 2.', state: 'room 2, heap {(2, r1), (4, r2)}' },
        { note: 'Customer 3 arrives day 4: r1 free since 2.', state: 'room 1, heap {(4, r1), (4, r2)}' },
        { note: 'Rooms used: 2.', state: 'answer 2, rooms 1 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan rooms for a free one',
        idea: 'Keep each room\'s last departure; give the customer the first room that is free.',
        code: java`
int[] assign(int[][] c, Integer[] order) {
    List<Integer> freeAfter = new ArrayList<>();
    int[] room = new int[c.length];
    for (int i : order) {
        int r = -1;
        for (int j = 0; j < freeAfter.size(); j++)
            if (freeAfter.get(j) < c[i][0]) { r = j; break; }
        if (r < 0) { r = freeAfter.size(); freeAfter.add(0); }
        freeAfter.set(r, c[i][1]);
        room[i] = r + 1;
    }
    return room;
}`,
        tc: 'O(n · rooms)',
        sc: 'O(n)',
        why: 'Up to n rooms scanned per customer.',
      },
      {
        level: 'optimal',
        name: 'Sort by arrival, heap of departures',
        idea: 'If the earliest departure is before today, reuse that room; otherwise open a new one.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        long[] arr = new long[n];
        int[] dep = new int[n];
        for (int i = 0; i < n; i++) {
            st.nextToken(); arr[i] = ((long) st.nval << 20) | i;
            st.nextToken(); dep[i] = (int) st.nval;
        }
        Arrays.sort(arr);
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        int[] room = new int[n];
        int rooms = 0;
        for (long e : arr) {
            int i = (int) (e & 0xFFFFF);
            long day = e >> 20;
            int r;
            if (!pq.isEmpty() && pq.peek()[0] < day) r = (int) pq.poll()[1];
            else r = ++rooms;
            room[i] = r;
            pq.add(new long[]{dep[i], r});
        }
        StringBuilder sb = new StringBuilder().append(rooms).append('\n');
        for (int i = 0; i < n; i++) sb.append(room[i]).append(i + 1 < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting plus one heap operation per customer.',
        gain: 'The heap always shows the room that frees up first, so no scan is needed.',
      },
    ],
    edgeCases: ['Departure day is inclusive: a room freed on day d can be reused only from day d + 1, hence the strict <.', 'Print rooms in the original customer order, not sorted order.'],
    related: ['cses-1619', 'cses-1629', '/t/heaps'],
    viz: 'heap',
  },
  {
    id: 'cses-1163',
    gist: 'A street runs from 0 to x. Traffic lights are added one at a time. After each, report the longest stretch of street with no light.',
    example: 'x = 8, lights 3, 6, 2 → 5 3 3',
    intuition:
      'A new light splits exactly one gap into two. Find its neighbours with an ordered set, remove the old gap length, add the two new ones, and read the largest length from an ordered multiset of lengths.',
    pattern: { name: 'Ordered set + multiset of gaps', signals: ['Points inserted one by one', 'Query the largest gap after each', 'Each insert affects only its neighbours'] },
    dryRun: {
      input: 'x = 8, add 3, 6, 2',
      steps: [
        { note: 'Start.', state: 'points {0, 8}, gaps {8}' },
        { note: 'Add 3: splits 8 into 3 and 5.', state: 'gaps {3, 5}, max 5' },
        { note: 'Add 6: splits 5 into 3 and 2.', state: 'gaps {3, 3, 2}, max 3' },
        { note: 'Add 2: splits 3 into 2 and 1.', state: 'gaps {2, 1, 3, 2}, max 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Rescan after each light',
        idea: 'Keep lights sorted in a list and recompute every gap after each insert.',
        code: java`
int[] longest(int x, int[] p) {
    List<Integer> pts = new ArrayList<>(List.of(0, x));
    int[] out = new int[p.length];
    for (int i = 0; i < p.length; i++) {
        int at = Collections.binarySearch(pts, p[i]);
        pts.add(-at - 1, p[i]);
        int best = 0;
        for (int j = 1; j < pts.size(); j++) best = Math.max(best, pts.get(j) - pts.get(j - 1));
        out[i] = best;
    }
    return out;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Each step rescans every gap.',
      },
      {
        level: 'better',
        name: 'TreeSet + TreeMap',
        idea: 'TreeSet finds neighbours; a TreeMap counts gap lengths; lastKey() is the answer.',
        code: java`
int[] longest(int x, int[] p) {
    TreeSet<Integer> pts = new TreeSet<>(List.of(0, x));
    TreeMap<Integer, Integer> gaps = new TreeMap<>(Map.of(x, 1));
    int[] out = new int[p.length];
    for (int i = 0; i < p.length; i++) {
        int lo = pts.lower(p[i]), hi = pts.higher(p[i]);
        if (gaps.merge(hi - lo, -1, Integer::sum) == 0) gaps.remove(hi - lo);
        gaps.merge(p[i] - lo, 1, Integer::sum);
        gaps.merge(hi - p[i], 1, Integer::sum);
        pts.add(p[i]);
        out[i] = gaps.lastKey();
    }
    return out;
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'A few log-time operations per light.',
        gain: 'Only the one split gap changes, so you update three counts instead of rescanning.',
      },
      {
        level: 'optimal',
        name: 'Reverse it: remove lights offline',
        idea: 'Add all lights first, then remove them in reverse. Removing only merges gaps, so the maximum only grows and a linked list over sorted positions is enough.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int x = (int) st.nval;
        st.nextToken(); int n = (int) st.nval;
        int[] p = new int[n];
        for (int i = 0; i < n; i++) { st.nextToken(); p[i] = (int) st.nval; }
        int[] s = new int[n + 2];
        s[0] = 0; s[n + 1] = x;
        for (int i = 0; i < n; i++) s[i + 1] = p[i];
        Arrays.sort(s);
        int[] prev = new int[n + 2], next = new int[n + 2];
        int best = 0;
        for (int i = 0; i < n + 2; i++) {
            prev[i] = i - 1; next[i] = i + 1;
            if (i > 0) best = Math.max(best, s[i] - s[i - 1]);
        }
        int[] ans = new int[n];
        for (int i = n - 1; i >= 0; i--) {
            ans[i] = best;
            int k = Arrays.binarySearch(s, p[i]);
            int a = prev[k], b = next[k];
            next[a] = b; prev[b] = a;
            best = Math.max(best, s[b] - s[a]);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(ans[i]).append(i + 1 < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting and binary searches dominate; each removal is O(1).',
        gain: 'Running time backwards turns "split and track a max" into "merge and the max only grows", which needs no balanced tree.',
      },
    ],
    edgeCases: ['Positions are distinct, so binary search finds each light uniquely.', 'Count the edges 0 and x as fixed points.'],
    related: ['cses-1619', 'cses-1164', '/t/heaps'],
  },
  {
    id: 'cses-1641',
    gist: 'Find three different positions whose values add up to x, or say IMPOSSIBLE.',
    example: '[2, 7, 5, 1], x = 8 → 1 3 4',
    intuition:
      'Fix the smallest of the three. What is left is a two-sum on the part to its right, and on a sorted array two-sum is a two-pointer sweep. So sort once (keeping original positions) and run a sweep for each fixed element.',
    pattern: { name: 'Sort + fix one + two pointers (3-sum)', signals: ['Triple with a target sum', 'n up to a few thousand', 'Two-sum already known'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'a = [2, 7, 5, 1], x = 8',
      steps: [
        { note: 'Sort with positions.', state: '1(4), 2(1), 5(3), 7(2)' },
        { note: 'Fix 1, l = 2, r = 7: 10 > 8.', state: 'r moves to 5' },
        { note: 'Fix 1, l = 2, r = 5: 8.', state: 'positions 4, 1, 3 → 1 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every triple',
        idea: 'Three nested loops.',
        code: java`
int[] triple(int[] a, long x) {
    int n = a.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if ((long) a[i] + a[j] + a[k] == x) return new int[]{i + 1, j + 1, k + 1};
    return null;
}`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: 'n = 5000 means about 2·10^10 triples.',
      },
      {
        level: 'optimal',
        name: 'Sort, fix one, sweep two',
        idea: 'For each i, move l and r inward depending on whether the sum is too small or too large.',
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
        for (int i = 0; i < n; i++) {
            int l = i + 1, r = n - 1;
            while (l < r) {
                long s = (p[i] >> 20) + (p[l] >> 20) + (p[r] >> 20);
                if (s == x) {
                    int[] q = {(int) (p[i] & 0xFFFFF) + 1, (int) (p[l] & 0xFFFFF) + 1, (int) (p[r] & 0xFFFFF) + 1};
                    Arrays.sort(q);
                    System.out.println(q[0] + " " + q[1] + " " + q[2]);
                    return;
                }
                if (s < x) l++; else r--;
            }
        }
        System.out.println("IMPOSSIBLE");
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n sweeps of O(n) each: 2.5·10^7 steps.',
        gain: 'The inner two loops collapse into one linear sweep because the array is sorted.',
      },
    ],
    edgeCases: ['Values up to 10^9 times three overflow int; use long.', 'Equal values at different positions are allowed.'],
    related: ['cses-1640', 'cses-1642', '/t/two-pointers'],
  },
];
