import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 900, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_900_B: Lesson[] = [
  {
    id: 'cf-1855B',
    gist: 'Find the longest run of consecutive positive integers l, l+1, …, r that all divide n (n up to 10¹⁸). Print its length.',
    example: 'n = 12 → 4 (1, 2, 3, 4 all divide 12).',
    intuition:
      'Among any m consecutive integers, one is a multiple of 2, one of 3, …, one of m. So if m consecutive numbers all divide n, then 1, 2, …, m all divide n too. That means the best run can always start at 1: answer = (first i that does not divide n) − 1. Since lcm(1..i) passes 10¹⁸ quickly, i stays below about 45.',
    pattern: { name: 'Shift the window to start at 1', signals: ['Consecutive integers and divisibility', 'Huge n, so no factorising', 'Answer bounded by a small number'] },
    dryRun: {
      input: 'n = 12',
      steps: [
        { note: '1, 2, 3, 4 divide 12.', state: 'run so far 4' },
        { note: '5 does not.', state: 'stop' },
        { note: 'Answer.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every start l',
        idea: 'For each l, extend while l, l+1, … divide n.',
        code: java`
long longest(long n) {
    long best = 0;
    for (long l = 1; l <= Math.min(n, 1_000_000); l++) {
        long r = l;
        while (n % r == 0) r++;
        best = Math.max(best, r - l);
    }
    return best;
}`,
        tc: 'O(L · run) for the starts you try',
        sc: 'O(1)',
        why: 'You cannot try every l up to 10¹⁸, and there is no clear place to stop.',
      },
      {
        level: 'optimal',
        name: 'Start at 1',
        idea: 'i = 1; while n % i == 0, i++. Print i − 1.',
        gain: 'The consecutive-multiples argument says starting at 1 is always as good as anywhere.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            long i = 1;
            while (n % i == 0) i++;
            out.append(i - 1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(43) per test at most',
        sc: 'O(1)',
        why: 'lcm(1..43) is already bigger than 10¹⁸.',
      },
    ],
    edgeCases: ['Odd n: 2 fails, answer 1.', 'n = 1: answer 1.', 'Read n with Long.parseLong; it can be 10¹⁸.'],
    related: ['cf-1766A', 'cf-1789A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1850D',
    gist: 'Delete as few problems as possible, then order the rest so neighbouring difficulties differ by at most k. How many must you delete?',
    example: 'k = 1, difficulties 1 2 4 5 6 → 2 (keep 4 5 6).',
    intuition:
      'Once sorted, the best order for any kept set is sorted order. So kept problems form a block of the sorted list where each step is at most k. Find the longest such block; delete everything else.',
    pattern: { name: 'Sort, then longest valid run', signals: ['You may reorder freely', 'A condition on neighbours', 'Keep as many as possible'] },
    dryRun: {
      input: 'k = 3, 17 3 1 20 12 5 17 12',
      steps: [
        { note: 'Sort.', state: '1 3 5 12 12 17 17 20' },
        { note: 'Runs where each gap ≤ 3.', state: '[1 3 5] [12 12] [17 17 20]' },
        { note: 'Longest run has 3.', state: 'delete 8 − 3 = 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset',
        idea: 'For each subset, sort and test the gaps.',
        code: java`
int best(int[] a, int k) {
    int n = a.length, keep = 0;
    for (int mask = 1; mask < 1 << n; mask++) {
        java.util.List<Integer> s = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) s.add(a[i]);
        java.util.Collections.sort(s);
        boolean ok = true;
        for (int i = 1; i < s.size(); i++) if (s.get(i) - s.get(i - 1) > k) ok = false;
        if (ok) keep = Math.max(keep, s.size());
    }
    return n - keep;
}`,
        tc: 'O(2ⁿ · n log n)',
        sc: 'O(n)',
        why: 'n goes to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sort and scan',
        idea: 'Sort; track the current run length, reset when a gap exceeds k. Answer n − longest run.',
        gain: 'Sorting turns the subset search into one pass.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); long k = (long) st.nval;
            long[] a = new long[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; }
            Arrays.sort(a);
            int run = 1, best = 1;
            for (int i = 1; i < n; i++) {
                run = a[i] - a[i - 1] <= k ? run + 1 : 1;
                best = Math.max(best, run);
            }
            out.append(n - best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n) per test',
        sc: 'O(n)',
        why: 'Sorting dominates.',
      },
    ],
    edgeCases: ['n = 1: delete nothing.', 'Equal values always fit together.', 'Arrays.sort on a primitive array can be made slow by crafted tests on Codeforces. Shuffle the array first, or sort an Integer[], if you hit a time limit.'],
    related: ['cses-1090', 'cf-1829B', '/t/sorting'],
    viz: 'sort',
  },
  {
    id: 'cf-1837B',
    gist: 'A string of < and > says how each neighbour pair in an array must compare. What is the smallest number of different values such an array can use?',
    example: '<<>> → 3. >>>>> → 6.',
    intuition:
      'A stretch of m equal signs, like <<<, forces m + 1 values that strictly increase (or decrease), so you need at least m + 1 distinct values. And you can always reuse values across stretches by going up and down, so that is also enough. Answer = longest run of the same sign + 1.',
    pattern: { name: 'Longest run decides', signals: ['A string of relations between neighbours', 'Minimise distinct values', 'A strict chain forces distinct values'] },
    dryRun: {
      input: '>><<',
      steps: [
        { note: 'Runs.', state: '>> (2), << (2)' },
        { note: 'Longest run 2, so 3 values.', state: '3 2 1 2 3' },
        { note: 'Answer.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Assign heights by walking',
        idea: 'Build an actual array: start at 0, go up or down by 1, then shift to the lowest value. That works but does not minimise values directly.',
        code: java`
int distinctByWalk(String s) {
    int h = 0, lo = 0, hi = 0;
    for (char c : s.toCharArray()) { h += c == '<' ? 1 : -1; lo = Math.min(lo, h); hi = Math.max(hi, h); }
    return hi - lo + 1;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Wrong: for <<><< the walk climbs to 3 and uses 4 values, but 1 2 3 1 2 3 fits with only 3. After a drop you can jump all the way back down instead of stepping by 1.',
      },
      {
        level: 'optimal',
        name: 'Longest same-sign run plus one',
        idea: 'Scan once, track the current run of equal characters, answer best + 1.',
        gain: 'Captures the real constraint: only a run of equal signs forces new values.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            br.readLine();
            String s = br.readLine().trim();
            int run = 1, best = 1;
            for (int i = 1; i < s.length(); i++) {
                run = s.charAt(i) == s.charAt(i - 1) ? run + 1 : 1;
                best = Math.max(best, run);
            }
            out.append(best + 1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One scan.',
      },
    ],
    edgeCases: ['Alternating signs: 2.', 'All the same sign: n + 1.', 'n = 1: 2.'],
    related: ['cf-1829B', 'cf-1791C', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1807D',
    gist: 'For each query (l, r, k), pretend every element from l to r is replaced by k. Is the total sum then odd? Queries do not change the array.',
    example: 'a = 2 2 1 3 2, query (2, 3, 3) → 2 + 3 + 3 + 3 + 2 = 13, odd → YES.',
    intuition:
      'New sum = total − (sum of a[l..r]) + k · (r − l + 1). Prefix sums give the block sum in O(1), so each query is a constant-time formula, and only its parity matters.',
    pattern: { name: 'Prefix sums for range queries', signals: ['Many queries over ranges', 'Each query is independent', 'Need a block sum fast'] },
    viz: 'prefix-sum',
    dryRun: {
      input: 'a = 2 2 1 3 2, query (1, 4, 9)',
      steps: [
        { note: 'Prefix sums.', state: '0 2 4 5 8 10' },
        { note: 'Block sum a[1..4] = pre[4] − pre[0].', state: '8' },
        { note: 'New total = 10 − 8 + 9 · 4.', state: '38' },
        { note: 'Even.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Rebuild the sum each query',
        idea: 'Loop over the whole array, using k inside [l, r].',
        code: java`
boolean odd(long[] a, int l, int r, long k) {
    long s = 0;
    for (int i = 1; i < a.length; i++) s += (i >= l && i <= r) ? k : a[i];
    return s % 2 == 1;
}`,
        tc: 'O(n) per query, O(n · q) total',
        sc: 'O(1)',
        why: '2·10⁵ × 2·10⁵ is 4·10¹⁰.',
      },
      {
        level: 'optimal',
        name: 'Prefix sums',
        idea: 'pre[i] = a[1] + … + a[i]. New sum = pre[n] − (pre[r] − pre[l − 1]) + k · (r − l + 1).',
        gain: 'Each query becomes O(1).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int q = (int) st.nval;
            long[] pre = new long[n + 1];
            for (int i = 1; i <= n; i++) { st.nextToken(); pre[i] = pre[i - 1] + (long) st.nval; }
            while (q-- > 0) {
                st.nextToken(); int l = (int) st.nval;
                st.nextToken(); int r = (int) st.nval;
                st.nextToken(); long k = (long) st.nval;
                long s = pre[n] - (pre[r] - pre[l - 1]) + k * (r - l + 1);
                out.append(s % 2 == 1 ? "YES" : "NO").append('\n');
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + q) per test',
        sc: 'O(n)',
        why: 'Sums reach about 2·10¹⁴, so long is needed.',
      },
    ],
    edgeCases: ['Range covering the whole array: sum is k · n.', 'Overflow: k · (r − l + 1) can be 2·10¹⁴.', 'Build output with a StringBuilder; printing per line is slow.'],
    related: ['cses-1646', 'cf-1788A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1794B',
    gist: 'You may add 1 to any element, using at most 2n additions in total. Make the array so no element is divisible by the one before it, and print it.',
    example: '1 2 3 → 2 3 4 works.',
    intuition:
      'A 1 divides everything, so first turn every 1 into a 2. Then walk left to right: if aᵢ is divisible by aᵢ₋₁, add 1 to aᵢ. Since aᵢ₋₁ ≥ 2, aᵢ + 1 cannot also be a multiple of it. Each element gets at most 2 additions, within the 2n budget.',
    pattern: { name: 'Constructive left-to-right fix', signals: ['A rule between each element and the previous one', 'Small per-element budget', 'Any valid result accepted'] },
    dryRun: {
      input: '2 4 3 6',
      steps: [
        { note: 'No 1s.', state: '2 4 3 6' },
        { note: '4 % 2 = 0: add 1.', state: '2 5 3 6' },
        { note: '3 % 5 ≠ 0.', state: 'keep' },
        { note: '6 % 3 = 0: add 1.', state: '2 5 3 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Repeat until no element is divisible',
        idea: 'While some aᵢ is divisible by aᵢ₋₁, add 1 to aᵢ.',
        code: java`
void fix(long[] a) {
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int i = 1; i < a.length; i++)
            if (a[i] % a[i - 1] == 0) { a[i]++; changed = true; }
    }
}`,
        tc: 'Unbounded: a 1 in front makes every step fail again',
        sc: 'O(1)',
        why: 'If a₁ = 1, every number is divisible by it and the loop never ends.',
      },
      {
        level: 'optimal',
        name: 'Remove 1s, then one pass',
        idea: 'Turn 1s into 2s, then for i = 2..n add 1 to aᵢ if aᵢ₋₁ divides it.',
        gain: 'Handles the 1 trap and finishes in one pass with at most 2 additions per element.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long[] a = new long[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; if (a[i] == 1) a[i] = 2; }
            for (int i = 1; i < n; i++) if (a[i] % a[i - 1] == 0) a[i]++;
            for (int i = 0; i < n; i++) out.append(a[i]).append(i + 1 < n ? " " : "\n");
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'One pass after reading.',
      },
    ],
    edgeCases: ['Every element 1: becomes 2 3 2 3 …', 'n = 1: anything works.', 'Your output may differ from the sample and still be accepted.'],
    related: ['cf-1862B', 'cf-1783A', '/t/greedy'],
  },
];
