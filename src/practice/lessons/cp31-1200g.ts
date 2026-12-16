import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1200, seventh batch. Statements read on Codeforces; all text is our own. */
export const CP31_1200_G: Lesson[] = [
  {
    id: 'cf-1504B',
    gist: 'You may flip every bit of any prefix that has as many 0s as 1s. Can a become b?',
    example: 'a = 001, b = 000 → NO.',
    intuition:
      'A flip only touches a prefix, so the last position can only change through a flip of a prefix that reaches it. Work from the right. Keep a flag for how many flips (odd or even) cover the current position. If the current bit, after the flag, differs from b, we must flip a prefix ending exactly here, which is only allowed when this prefix is balanced. Flipping a balanced prefix keeps it balanced, so the set of balanced positions never changes.',
    pattern: { name: 'Right-to-left greedy with a flip flag', signals: ['Operations on prefixes', 'Each operation is its own inverse', 'Decide the last position first'] },
    dryRun: {
      input: 'a = 000111, b = 110100',
      steps: [
        { note: 'Balanced prefixes end at position 6 only.', state: 'bal = 6' },
        { note: 'Position 6: 1 vs 0, differs, prefix 6 balanced.', state: 'flip, flag = 1' },
        { note: 'Position 5: 1 flipped is 0 vs b 0.', state: 'ok' },
        { note: 'Position 4: 1 flipped is 0 vs b 1, differs, prefix 4 not balanced.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS over strings',
        idea: 'From a, apply every allowed flip and search until b appears.',
        code: java`
// BFS: queue of strings, edges = flip each balanced prefix
// answer YES if b is reached`,
        tc: 'O(2ⁿ · n²)',
        sc: 'O(2ⁿ)',
        why: 'Only for n up to about 15.',
      },
      {
        level: 'optimal',
        name: 'Balanced prefixes and one pass from the right',
        idea: 'Mark balanced prefix ends, then sweep right to left with a parity flag, flipping only where forced.',
        gain: 'Each position is decided once.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            String a = br.readLine().trim(), b = br.readLine().trim();
            boolean[] bal = new boolean[n];
            int diff = 0;
            for (int i = 0; i < n; i++) {
                diff += a.charAt(i) == '1' ? 1 : -1;
                bal[i] = diff == 0;
            }
            boolean flipped = false, ok = true;
            for (int i = n - 1; i >= 0 && ok; i--) {
                boolean same = (a.charAt(i) == b.charAt(i)) != flipped;
                if (!same) {
                    if (bal[i]) flipped = !flipped;
                    else ok = false;
                }
            }
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Flipping a balanced prefix keeps every prefix count balanced where it was, so bal never needs recomputing.',
      },
    ],
    edgeCases: ['a = b: YES with no flips.', 'Odd n: the full string is never balanced.', 'A mismatch at the very end needs the whole string balanced.'],
    related: ['cf-1635C', '/t/greedy'],
  },
  {
    id: 'cf-1497B',
    gist: 'Split the numbers into the fewest arrays where every two neighbours add up to a multiple of m.',
    example: 'a = 2 2 8 6 9 4, m = 4 → 3.',
    intuition:
      'Only remainders mod m matter. Two neighbours fit when their remainders r and m − r add up to m (or both are 0). So a valid array alternates r, m − r, r, …. Remainder 0 values all go in one array, and so do remainder m/2 values when m is even. For a pair (r, m − r) with counts x and y, alternate them: if |x − y| ≤ 1 one array holds them all, otherwise one array uses min + min + 1 and each leftover becomes its own array, giving |x − y| arrays.',
    pattern: { name: 'Group by remainder, pair complementary classes', signals: ['Sum divisible by m', 'Free reordering', 'Minimum number of groups'] },
    dryRun: {
      input: 'a = 2 2 8 6 9 4, m = 4',
      steps: [
        { note: 'Remainders: 2 2 0 2 1 0.', state: 'c0 = 2, c1 = 1, c2 = 3, c3 = 0' },
        { note: 'Remainder 0.', state: '1 array' },
        { note: 'Remainder 2 = m/2.', state: '1 array' },
        { note: 'Pair (1, 3): counts 1 and 0, differ by 1.', state: '1 array → total 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'Enumerate set partitions and check each part has a valid order.',
        code: java`
// for each partition of the elements:
//   if every part has a permutation with all neighbour sums divisible by m,
//   best = min(best, number of parts)`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Good only for checking the formula on tiny inputs.',
      },
      {
        level: 'optimal',
        name: 'Count remainders and apply the pair rule',
        idea: 'Count each remainder, then add 1 for class 0, 1 for class m/2, and 1 or |x − y| for each pair.',
        gain: 'One counting pass and a loop to m / 2.',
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
            int m = (int) in.nval;
            int[] cnt = new int[m];
            for (int i = 0; i < n; i++) { in.nextToken(); cnt[(int) ((long) in.nval % m)]++; }
            int ans = cnt[0] > 0 ? 1 : 0;
            for (int r = 1; r <= m / 2; r++) {
                int s = m - r;
                if (r == s) { if (cnt[r] > 0) ans++; continue; }
                int x = cnt[r], y = cnt[s];
                if (x == 0 && y == 0) continue;
                ans += Math.abs(x - y) <= 1 ? 1 : Math.abs(x - y);
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(m)',
        why: 'The sum of m over tests is bounded, so a fresh count array per test is fine.',
      },
    ],
    edgeCases: ['m = 1: every number is remainder 0, one array.', 'Even m: remainder m/2 pairs with itself.', 'Counts like 5 and 1: one array 2-1-2… leaves 3 singles, so 4 arrays.'],
    related: ['cf-1520D', '/t/arrays-hashing', '/t/greedy'],
  },
  {
    id: 'cf-1487B',
    gist: 'Cat A walks n, n − 1, …; cat B walks 1, 2, … and skips one extra spot whenever it would land on A. Where is B at hour k?',
    example: 'n = 69, k = 1337 → 65.',
    intuition:
      'If n is even, the two cats never want the same spot: their positions always have different parity. So B is at ((k − 1) mod n) + 1. If n is odd, they close the gap by 2 each hour and meet every (n − 1) / 2 hours, and each meeting pushes B one extra step. So B has taken (k − 1) + (k − 1) / ((n − 1) / 2) steps from spot 1.',
    pattern: { name: 'Find the period, then use arithmetic', signals: ['k up to 10⁹', 'Two pointers moving in a circle', 'Collisions at regular times'] },
    dryRun: {
      input: 'n = 5, k = 5',
      steps: [
        { note: 'Odd n: a meeting every 2 hours.', state: 'h = 2' },
        { note: 'Plain steps: k − 1 = 4.', state: 'extra = 4 / 2 = 2' },
        { note: 'Spot = (4 + 2) mod 5 + 1.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate hour by hour',
        idea: 'Move both cats and apply the skip rule each hour.',
        code: java`
int a = n, b = 1;
for (int h = 2; h <= k; h++) {
    a = a > 1 ? a - 1 : n;
    int nb = b < n ? b + 1 : 1;
    if (nb == a) nb = nb < n ? nb + 1 : 1;
    b = nb;
}`,
        tc: 'O(k)',
        sc: 'O(1)',
        why: 'k up to 10⁹ per test with 10⁴ tests.',
      },
      {
        level: 'optimal',
        name: 'Closed form',
        idea: 'Even n: (k − 1) mod n + 1. Odd n: add one skip per (n − 1) / 2 hours.',
        gain: 'O(1) per test.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long n = Long.parseLong(st.nextToken());
            long k = Long.parseLong(st.nextToken());
            long steps = k - 1;
            if (n % 2 == 1) steps += (k - 1) / ((n - 1) / 2);
            out.append(steps % n + 1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1)',
        sc: 'O(1)',
        why: 'Steps can reach about 2·10⁹, so keep them in long.',
      },
    ],
    edgeCases: ['n = 3: a meeting every hour, so B moves two spots each hour.', 'k = 1: always spot 1.', 'Even n never collides.'],
    related: ['/t/greedy'],
  },
  {
    id: 'cf-1433D',
    gist: 'Build n − 1 roads joining all districts so that no road joins two districts of the same gang, or say it is impossible.',
    example: 'gangs 1 1 1 → NO.',
    intuition:
      'If every district has the same gang, no road is allowed: NO. Otherwise pick district 1 and any district j0 with a different gang. Join 1 to every district whose gang differs from district 1. The districts that share district 1\'s gang cannot touch 1, so join each of them to j0 instead. That is n − 1 roads and everything is connected through 1 and j0.',
    pattern: { name: 'Star through two hubs', signals: ['Build a spanning tree', 'Edges forbidden between equal labels', 'Any valid answer accepted'] },
    dryRun: {
      input: 'gangs 1 2 2 1 3',
      steps: [
        { note: 'District 1 has gang 1; first different is district 2.', state: 'j0 = 2' },
        { note: 'Join 1 to 2, 3, 5 (gangs 2, 2, 3).', state: '3 roads' },
        { note: 'District 4 has gang 1: join it to 2.', state: '4 roads, connected' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'Try trees until one works',
        idea: 'Run a search that adds allowed edges between different components (like Kruskal over all pairs).',
        code: java`
// for every pair (i, j) with a[i] != a[j]:
//   if find(i) != find(j): union and record the road
// if fewer than n − 1 roads: NO`,
        tc: 'O(n² · α(n))',
        sc: 'O(n)',
        why: 'Fine for n ≤ 5000, but the two-hub idea needs no union-find at all.',
      },
      {
        level: 'optimal',
        name: 'Two hubs',
        idea: 'Hub 1 takes every different-gang district; hub j0 takes every same-gang district.',
        gain: 'One linear pass, no data structure.',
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
            long[] a = new long[n + 1];
            for (int i = 1; i <= n; i++) { in.nextToken(); a[i] = (long) in.nval; }
            int j0 = -1;
            for (int j = 2; j <= n; j++) if (a[j] != a[1]) { j0 = j; break; }
            if (j0 < 0) { out.append("NO").append('\n'); continue; }
            out.append("YES").append('\n');
            for (int j = 2; j <= n; j++)
                if (a[j] != a[1]) out.append(1).append(' ').append(j).append('\n');
            for (int i = 2; i <= n; i++)
                if (a[i] == a[1]) out.append(j0).append(' ').append(i).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Every road joins different gangs by construction, and the count is exactly n − 1.',
      },
    ],
    edgeCases: ['All the same gang: NO.', 'All gangs different: a star from district 1.', 'Any valid tree is accepted, so this can differ from the sample.'],
    related: ['cses-1666', '/t/graphs'],
  },
  {
    id: 'cf-1420B',
    gist: 'Count pairs i < j with aᵢ AND aⱼ ≥ aᵢ XOR aⱼ.',
    example: 'a = 6 2 5 3 → 2 pairs.',
    intuition:
      'Compare the two results at their highest bits. If aᵢ and aⱼ share the same top bit, AND keeps that bit and XOR clears it, so AND wins. If their top bits differ, XOR has the larger top bit and AND does not, so XOR wins. So a pair counts exactly when both numbers have the same highest set bit.',
    pattern: { name: 'Bit comparison decided by the top bit', signals: ['Compare AND, OR or XOR of two numbers', 'Pair counting', 'Values up to 10⁹'] },
    dryRun: {
      input: 'a = 6 2 5 3',
      steps: [
        { note: 'Top bits: 6 → 4, 2 → 2, 5 → 4, 3 → 2.', state: 'groups {6, 5}, {2, 3}' },
        { note: 'Each group of 2 gives 1 pair.', state: '1 + 1 = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Compute both values for every pair.',
        code: java`
long count = 0;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        if ((a[i] & a[j]) >= (a[i] ^ a[j])) count++;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Group by highest set bit',
        idea: 'Count numbers per top bit and add c(c − 1)/2 for each group.',
        gain: 'Turns a pair condition into equal keys.',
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
            long[] byBit = new long[32];
            for (int i = 0; i < n; i++) {
                in.nextToken();
                int v = (int) in.nval;
                byBit[31 - Integer.numberOfLeadingZeros(v)]++;
            }
            long count = 0;
            for (long c : byBit) count += c * (c - 1) / 2;
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Up to 5·10⁹ pairs, so keep the count in long.',
      },
    ],
    edgeCases: ['Equal numbers always count: AND = x, XOR = 0.', 'n = 1: 0 pairs.', 'Powers of two with different exponents never count.'],
    related: ['cf-1514B', 'cf-1520D', '/t/arrays-hashing'],
  },
];
