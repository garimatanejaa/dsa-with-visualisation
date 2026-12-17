import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1200, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1200_C: Lesson[] = [
  {
    id: 'cf-1790D',
    gist: 'Nesting-doll sets contain consecutive sizes s, s + 1, …, s + m − 1. The dolls of several sets are mixed. Find the fewest sets that explain them.',
    example: 'sizes 2 2 3 4 3 1 → 2 (sets 1 2 3 4 and 2 3).',
    intuition:
      'Count each size. A set that contains size v either starts at v or continues from v − 1. At most cnt[v − 1] sets can carry on from v − 1, so at least cnt[v] − cnt[v − 1] new sets must start at v. That lower bound is also achievable: extend as many sets as possible and start the rest. So the answer is the sum over sizes of max(0, cnt[v] − cnt[v − 1]).',
    pattern: { name: 'Count chains: new starts = excess over the previous value', signals: ['Group values into consecutive runs', 'Minimise the number of runs', 'Duplicates allowed'] },
    dryRun: {
      input: 'sizes 1 1 4 4 2 3 2 3',
      steps: [
        { note: 'Count each size.', state: '1→2, 2→2, 3→2, 4→2' },
        { note: 'Size 1: nothing before it.', state: '2 new sets' },
        { note: 'Sizes 2, 3, 4: count equals the size before.', state: '0 new' },
        { note: 'Total.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Peel off chains from the smallest doll',
        idea: 'The smallest remaining doll must start a set. Try every length for that set and recurse, keeping the minimum.',
        code: java`
// best(multiset):
//   s = smallest; for each length L with s, s+1, ..., s+L-1 all present:
//     remove them, ans = min(ans, 1 + best(rest)), put them back`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Too many choices of length.',
      },
      {
        level: 'better',
        name: 'Greedy simulation with a sorted map',
        idea: 'Sort the sizes. Repeatedly take the smallest and extend the set while the next size exists, removing one of each.',
        gain: 'Always extending is safe, so there is one path to follow.',
        code: java`
// TreeMap<Integer,Integer> cnt; while not empty: s = firstKey; remove s, s+1, ... while present; sets++`,
        tc: 'O(n · sets · log n) in the worst case',
        sc: 'O(n)',
        why: 'Correct, but the formula below avoids simulating.',
      },
      {
        level: 'optimal',
        name: 'Sum of excesses',
        idea: 'Build a count map, then add max(0, cnt[v] − cnt[v − 1]) for every distinct v.',
        gain: 'One pass over distinct sizes.',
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
            in.nextToken();
            int n = (int) in.nval;
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
            Arrays.sort(a);
            long sets = 0;
            int prevValue = Integer.MIN_VALUE, prevCount = 0;
            for (int i = 0; i < n; ) {
                int j = i;
                while (j < n && a[j] == a[i]) j++;
                int count = j - i;
                int before = (prevValue == a[i] - 1) ? prevCount : 0;
                sets += Math.max(0, count - before);
                prevValue = a[i];
                prevCount = count;
                i = j;
            }
            out.append(sets).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting groups equal sizes and puts v − 1 right before v, so no hash map is needed.',
      },
    ],
    edgeCases: ['All equal: n sets of one doll each.', 'A gap in sizes starts fresh sets.', 'Values up to 10⁹ fit StreamTokenizer exactly.'],
    related: ['cf-1765M', '/t/sorting', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1742E',
    gist: 'Steps have heights aᵢ. With leg length k you climb steps in order until one is taller than k. Answer q queries: how high do you get?',
    example: 'a = 1 2 1 5, k = 4 → 4.',
    intuition:
      'You stop at the first step taller than k, which is the first index where the prefix maximum exceeds k. Prefix maximums never decrease, so binary search finds that index. The height reached is the prefix sum up to just before it.',
    pattern: { name: 'Prefix max + binary search, prefix sums for the answer', signals: ['Stop at the first value above a threshold', 'Many queries', 'Sum of everything before the stop'] },
    dryRun: {
      input: 'a = 1 2 1 5; prefix max 1 2 2 5; prefix sum 1 3 4 9',
      steps: [
        { note: 'k = 4: first prefix max > 4 is at index 4.', state: 'climb 3 steps' },
        { note: 'Height = prefix sum of 3 steps.', state: '4' },
        { note: 'k = 9: no prefix max exceeds 9.', state: 'all 4 steps, height 9' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Climb for every query',
        idea: 'For each k, add steps until one is taller than k.',
        code: java`
long climb(int[] a, int k) {
    long h = 0;
    for (int v : a) {
        if (v > k) break;
        h += v;
    }
    return h;
}`,
        tc: 'O(n · q)',
        sc: 'O(1)',
        why: '4·10¹⁰ steps at the limit.',
      },
      {
        level: 'optimal',
        name: 'Prefix max, prefix sum, upper bound',
        idea: 'Precompute pm[i] and pre[i]. For each k, find the count c of prefix maxima ≤ k with binary search and print pre[c].',
        gain: 'Each query costs O(log n) instead of O(n).',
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
            int q = (int) in.nval;
            long[] pm = new long[n];
            long[] pre = new long[n + 1];
            long mx = 0;
            for (int i = 0; i < n; i++) {
                in.nextToken();
                long v = (long) in.nval;
                mx = Math.max(mx, v);
                pm[i] = mx;
                pre[i + 1] = pre[i] + v;
            }
            for (int j = 0; j < q; j++) {
                in.nextToken();
                long k = (long) in.nval;
                int lo = 0, hi = n;
                while (lo < hi) {
                    int mid = (lo + hi) / 2;
                    if (pm[mid] <= k) lo = mid + 1; else hi = mid;
                }
                out.append(pre[lo]).append(j + 1 < q ? ' ' : '\n');
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + q log n)',
        sc: 'O(n)',
        why: 'Heights reach 2·10¹⁴, so the prefix sums are long.',
      },
    ],
    edgeCases: ['k = 0: height 0.', 'k at least every step: the total sum.', 'Use long for sums.'],
    related: ['cses-1646', 'cf-1873E', '/t/binary-search'],
  },
  {
    id: 'cf-1734C',
    gist: 'Start with {1 … n}. Paying k removes the smallest multiple of k still present. Reach the target set T for the least cost.',
    example: 'n = 7, T = 1101001 → 11.',
    intuition:
      'Each number to remove should be removed by its smallest divisor k that can reach it. k can reach m only if every multiple of k below m has already been removed, that is, none of them is in T. So go through k = 1 … n in order and walk its multiples k, 2k, 3k, …: stop at the first multiple that is in T, and every not-yet-removed multiple before that costs k. Trying small k first gives each number its cheapest divisor.',
    pattern: { name: 'Harmonic-series sweep over multiples', signals: ['Operations tied to multiples of k', 'Cost equals k', 'n up to 10⁶'] },
    dryRun: {
      input: 'n = 7, keep {1, 2, 4, 7}',
      steps: [
        { note: 'k = 1: 1 is kept.', state: 'stop at once' },
        { note: 'k = 2: 2 is kept.', state: 'stop' },
        { note: 'k = 3: remove 3 (cost 3), remove 6 (cost 3).', state: 'total 6' },
        { note: 'k = 5: remove 5 (cost 5). k = 4, 6, 7 add nothing.', state: 'total 11' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Cheapest divisor for each number',
        idea: 'For each m to remove, find the smallest divisor k with no kept multiple of k below m.',
        code: java`
long cost(String s) {
    int n = s.length();
    long total = 0;
    for (int m = 1; m <= n; m++) {
        if (s.charAt(m - 1) == '1') continue;
        for (int k = 1; k <= m; k++) {
            if (m % k != 0) continue;
            boolean ok = true;
            for (int j = k; j < m; j += k) if (s.charAt(j - 1) == '1') { ok = false; break; }
            if (ok) { total += k; break; }
        }
    }
    return total;
}`,
        tc: 'O(n² log n)',
        sc: 'O(1)',
        why: 'n = 10⁶ makes this far too slow.',
      },
      {
        level: 'optimal',
        name: 'Sweep k upward over its multiples',
        idea: 'For k = 1 … n, walk k, 2k, …; break at a kept number; charge k for each multiple not yet removed and mark it.',
        gain: 'Each k touches at most n / k numbers, so the total is n · (1 + 1/2 + … + 1/n) ≈ n ln n.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            String s = br.readLine().trim();
            boolean[] removed = new boolean[n + 1];
            long cost = 0;
            for (int k = 1; k <= n; k++) {
                for (int m = k; m <= n; m += k) {
                    if (s.charAt(m - 1) == '1') break;
                    if (!removed[m]) { removed[m] = true; cost += k; }
                }
            }
            out.append(cost).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'The cost can reach about n²/2 = 5·10¹¹, so use long.',
      },
    ],
    edgeCases: ['Nothing to remove: 0.', 'Remove everything: each number is removed by k = 1 in order, cost n.', 'Break at the first kept multiple, not just skip it.'],
    related: ['cses-1713', '/t/greedy'],
  },
  {
    id: 'cf-1729D',
    gist: 'Friend i spends xᵢ and has yᵢ. Form as many groups of at least two as possible, each with total spend ≤ total budget, no friend twice.',
    example: 'x = 8 3 9 2 4 5, y = 5 3 1 4 5 10 → 2.',
    intuition:
      'Only the surplus dᵢ = yᵢ − xᵢ matters: a group works when its surpluses sum to ≥ 0. Groups of two are always best, since a bigger valid group could be split or trimmed without losing a group. Sort the surpluses. Pair the largest with the smallest that it can cover; if even the largest cannot rescue the smallest, the smallest can never be in any group, so drop it. This is the two-pointer pattern for pairing under a sum limit.',
    pattern: { name: 'Sort + two pointers to make the most valid pairs', signals: ['Groups of two with a sum condition', 'Maximise the number of groups', 'Each person used once'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'surplus d sorted = −8, −3, −1, 0, 1, 5',
      steps: [
        { note: '−8 + 5 < 0: −8 can never pair.', state: 'drop −8' },
        { note: '−3 + 5 ≥ 0.', state: 'pair, count 1' },
        { note: '−1 + 1 ≥ 0.', state: 'pair, count 2' },
        { note: 'Pointers meet.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every pairing',
        idea: 'Recursively pick pairs with non-negative total and keep the largest count.',
        code: java`
int best(long[] d, boolean[] used) {
    int ans = 0;
    for (int i = 0; i < d.length; i++) {
        if (used[i]) continue;
        for (int j = i + 1; j < d.length; j++) {
            if (used[j] || d[i] + d[j] < 0) continue;
            used[i] = used[j] = true;
            ans = Math.max(ans, 1 + best(d, used));
            used[i] = used[j] = false;
        }
    }
    return ans;
}`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Only for tiny inputs.',
      },
      {
        level: 'optimal',
        name: 'Sort surpluses, pair from both ends',
        idea: 'i at the smallest, j at the largest. If d[i] + d[j] ≥ 0, count a pair and move both; otherwise move i.',
        gain: 'Each step either forms a pair or discards someone who can never pair.',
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
            in.nextToken();
            int n = (int) in.nval;
            long[] x = new long[n], d = new long[n];
            for (int i = 0; i < n; i++) { in.nextToken(); x[i] = (long) in.nval; }
            for (int i = 0; i < n; i++) { in.nextToken(); d[i] = (long) in.nval - x[i]; }
            Arrays.sort(d);
            int i = 0, j = n - 1, groups = 0;
            while (i < j) {
                if (d[i] + d[j] >= 0) { groups++; i++; j--; }
                else i++;
            }
            out.append(groups).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Surpluses range over ±10⁹, so their sums need long.',
      },
    ],
    edgeCases: ['Everyone negative: 0.', 'Everyone non-negative: n / 2 groups.', 'Never group three when two would do; it wastes a person.'],
    related: ['cses-1090', '/t/two-pointers', '/t/greedy'],
  },
];
