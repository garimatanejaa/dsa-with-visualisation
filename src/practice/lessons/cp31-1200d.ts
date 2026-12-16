import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1200, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1200_D: Lesson[] = [
  {
    id: 'cf-1704C',
    gist: 'Houses in a circle, some infected. Each day you protect one house, then infection spreads to unprotected neighbours. Minimise the final number of infected houses.',
    example: 'n = 10, infected 3 6 8 → 7.',
    intuition:
      'The infected houses cut the circle into gaps of healthy houses. Each day, an unprotected gap loses 2 houses (one from each end). Saving a gap takes two days: protect one end, then the other, after which everything inside is safe. So save the biggest gaps first, because they lose the same 2 per day as small ones but have the most to keep. For a gap of size g handled after t days, r = g − 2t houses are still healthy. If r ≤ 0, nothing is left. If r ≤ 2, one protection saves 1 house in one day. Otherwise two days save r − 1 houses (one more is lost between the two protections).',
    pattern: { name: 'Greedy on sorted gaps against a shrinking clock', signals: ['Spreading from many sources', 'One action per time step', 'Circle split into independent segments'] },
    dryRun: {
      input: 'n = 10, infected 3 6 8 → gaps 4, 2, 1',
      steps: [
        { note: 'Gap 4 at t = 0: r = 4.', state: 'save 3, t = 2' },
        { note: 'Gap 2 at t = 2: r = −2.', state: 'already gone, stop' },
        { note: 'Infected = 10 − 3.', state: '7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every protection order',
        idea: 'Simulate the process, trying every house to protect each day, and keep the best outcome.',
        code: java`
// go(infected, protected):
//   if nothing can spread, return |infected|
//   for each free house h: p2 = protected + h; return min over h of go(spread(infected, p2), p2)`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'Only for circles of about 10 houses; we used it to check the greedy.',
      },
      {
        level: 'optimal',
        name: 'Sort gaps, save largest first',
        idea: 'Sort infected houses, build circular gaps, sort them in decreasing order, then apply the r = g − 2t rule.',
        gain: 'Each gap is decided in O(1); only the sort costs more.',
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
            long n = (long) in.nval;
            in.nextToken();
            int m = (int) in.nval;
            long[] a = new long[m];
            for (int i = 0; i < m; i++) { in.nextToken(); a[i] = (long) in.nval; }
            Arrays.sort(a);
            long[] gaps = new long[m];
            for (int i = 0; i + 1 < m; i++) gaps[i] = a[i + 1] - a[i] - 1;
            gaps[m - 1] = a[0] + n - a[m - 1] - 1;
            Arrays.sort(gaps);
            long saved = 0, days = 0;
            for (int i = m - 1; i >= 0; i--) {
                long left = gaps[i] - 2 * days;
                if (left <= 0) break;
                if (left <= 2) { saved += 1; days += 1; }
                else { saved += left - 1; days += 2; }
            }
            out.append(n - saved).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(m log m)',
        sc: 'O(m)',
        why: 'n can be 10⁹, but only the m gaps matter.',
      },
    ],
    edgeCases: ['m = 1: one gap of n − 1.', 'Every house infected: all gaps are 0.', 'The wrap-around gap from the last infected house back to the first.'],
    related: ['cf-1848B', '/t/greedy'],
  },
  {
    id: 'cf-1703E',
    gist: 'Flip the fewest cells of an n × n 0/1 grid so it looks the same after every 90° rotation.',
    example: 'grid 010 / 110 / 010 → 1.',
    intuition:
      'Rotating moves (i, j) to (j, n − 1 − i). Repeating that four times visits a group of four cells that must all end up equal. Each group is independent: with c ones among its four cells, the cheapest fix is min(c, 4 − c) flips. The centre of an odd grid is its own group and is always fine.',
    pattern: { name: 'Split into independent symmetry orbits', signals: ['Grid must equal its rotations or reflections', 'Fewest single-cell changes', 'Cells only interact within their orbit'] },
    dryRun: {
      input: '010 / 110 / 010',
      steps: [
        { note: 'Corners (0,0), (0,2), (2,2), (2,0): 0, 0, 0, 0.', state: '0 flips' },
        { note: 'Edges (0,1), (1,2), (2,1), (1,0): 1, 0, 1, 1.', state: 'min(3, 1) = 1' },
        { note: 'Centre.', state: '0 → total 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of flips',
        idea: 'For each subset of cells, flip them and check the four rotations.',
        code: java`
// for each mask over n² cells: flip, check rotations equal, keep the smallest popcount`,
        tc: 'O(2^(n²) · n²)',
        sc: 'O(n²)',
        why: 'Hopeless beyond tiny grids.',
      },
      {
        level: 'optimal',
        name: 'Count ones per orbit of four',
        idea: 'For every cell, add min(c, 4 − c) for its orbit. Every orbit of four is counted four times, so divide the total by 4.',
        gain: 'Each orbit is fixed independently in O(1).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            char[][] g = new char[n][];
            for (int i = 0; i < n; i++) g[i] = br.readLine().trim().toCharArray();
            int total = 0;
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) {
                    int c = (g[i][j] - '0') + (g[j][n - 1 - i] - '0')
                          + (g[n - 1 - i][n - 1 - j] - '0') + (g[n - 1 - j][i] - '0');
                    total += Math.min(c, 4 - c);
                }
            out.append(total / 4).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n²)',
        why: 'The centre cell gives c = 0 or 4, so it adds 0 and the division stays exact.',
      },
    ],
    edgeCases: ['n = 1: 0.', 'Odd n: the centre never needs a flip.', 'Rotation is (i, j) → (j, n − 1 − i); mixing it with a reflection gives wrong groups.'],
    related: ['cf-1797B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1692E',
    gist: 'A 0/1 array. Remove elements from either end until the remaining sum is exactly s. Fewest removals, or −1.',
    example: 'a = 0 1 0 1 1 1 0 0 1, s = 3 → 3.',
    intuition:
      'Removing from the ends leaves a middle subarray. So we want the longest subarray with sum exactly s, and the answer is n minus its length. If the total is below s, it is impossible. Otherwise the longest window with sum ≤ s can always be stretched to sum exactly s, so a standard sliding window that keeps the sum ≤ s finds the longest one.',
    pattern: { name: 'Remove from both ends = keep a middle window', signals: ['Delete from front or back only', 'Target sum of what remains', 'Non-negative values'] },
    dryRun: {
      input: 'a = 0 1 0 1 1 1 0 0 1, s = 3',
      steps: [
        { note: 'Total is 5, which is at least 3.', state: 'possible' },
        { note: 'Longest window with sum ≤ 3 is 1 1 0 0 1 plus the 0 before it.', state: 'length 6' },
        { note: 'Removals.', state: '9 − 6 = 3' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Every middle subarray',
        idea: 'Check every (l, r) whose sum is s and keep the longest.',
        code: java`
int ops(int[] a, int s) {
    int n = a.length, best = -1;
    for (int l = 0; l < n; l++) {
        int sum = 0;
        for (int r = l; r < n; r++) {
            sum += a[r];
            if (sum == s) best = Math.max(best, r - l + 1);
        }
    }
    return best < 0 ? -1 : n - best;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '4·10¹⁰ pairs at the limit.',
      },
      {
        level: 'optimal',
        name: 'Sliding window, sum at most s',
        idea: 'If the total is below s, print −1. Otherwise move r forward, add a[r], move l forward while the sum is above s, and track the longest window.',
        gain: 'Both pointers only move forward.',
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
            in.nextToken();
            int s = (int) in.nval;
            int[] a = new int[n];
            int total = 0;
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; total += a[i]; }
            if (total < s) { out.append(-1).append('\n'); continue; }
            int l = 0, sum = 0, longest = 0;
            for (int r = 0; r < n; r++) {
                sum += a[r];
                while (sum > s) sum -= a[l++];
                longest = Math.max(longest, r - l + 1);
            }
            out.append(n - longest).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Values are 0 or 1, so the window sum never jumps past s by more than one.',
      },
    ],
    edgeCases: ['Total below s: −1.', 'Total equals s: 0 removals.', 'Zeros at the ends are free to keep, so the window grows over them.'],
    related: ['cses-1660', '/t/sliding-window'],
  },
  {
    id: 'cf-1679B',
    gist: 'Process queries "set aᵢ = x" and "set every element to x", printing the total sum after each.',
    example: 'a = 1 2 3 4 5; set a₁ = 5 → 19; set all to 10 → 50.',
    intuition:
      'Resetting the whole array every time is too slow. Instead keep a running sum and remember the last "set all" value and when it happened. Each element stores its own value and when it was last set. An element\'s real value is its own value if it was set after the last global reset, otherwise the global value. A global query just updates the sum to n · x and the timestamp.',
    pattern: { name: 'Lazy global assignment with timestamps', signals: ['Point updates mixed with "assign all"', 'Need an aggregate after each query', 'n and q up to 2·10⁵'] },
    dryRun: {
      input: 'a = 1 2 3 4 5, sum 15',
      steps: [
        { note: '1 1 5: a₁ was 1.', state: 'sum 15 − 1 + 5 = 19' },
        { note: '2 10: everyone is 10.', state: 'sum 50, global time 2' },
        { note: '1 5 11: a₅ was set before time 2, so it is 10.', state: 'sum 50 − 10 + 11 = 51' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Apply every query to the array',
        idea: 'Overwrite one element or all of them, then add up the array.',
        code: java`
// type 1: a[i] = x;  type 2: fill(a, x);  then print sum(a)`,
        tc: 'O(n · q)',
        sc: 'O(n)',
        why: 'Both the fill and the sum are O(n) per query.',
      },
      {
        level: 'optimal',
        name: 'Running sum + last global time',
        idea: 'Keep val[i], when[i], globalVal, globalTime and sum. To read aᵢ, use val[i] if when[i] > globalTime, else globalVal.',
        gain: 'Each query is O(1).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        in.nextToken();
        int q = (int) in.nval;
        long[] val = new long[n + 1];
        int[] when = new int[n + 1];
        long sum = 0, globalVal = 0;
        int globalTime = -1;
        for (int i = 1; i <= n; i++) { in.nextToken(); val[i] = (long) in.nval; sum += val[i]; }
        StringBuilder out = new StringBuilder();
        for (int time = 1; time <= q; time++) {
            in.nextToken();
            int type = (int) in.nval;
            if (type == 1) {
                in.nextToken();
                int i = (int) in.nval;
                in.nextToken();
                long x = (long) in.nval;
                long current = when[i] > globalTime ? val[i] : globalVal;
                sum += x - current;
                val[i] = x;
                when[i] = time;
            } else {
                in.nextToken();
                globalVal = (long) in.nval;
                globalTime = time;
                sum = globalVal * n;
            }
            out.append(sum).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + q)',
        sc: 'O(n)',
        why: 'Starting globalTime at −1 makes the original values count until the first reset.',
      },
    ],
    edgeCases: ['Several resets in a row: only the latest matters.', 'Sums reach 2·10¹⁴: use long.', 'An element set, then reset, then read: it takes the global value.'],
    related: ['cses-1648', '/t/arrays-hashing'],
  },
];
