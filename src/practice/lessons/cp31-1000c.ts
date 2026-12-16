import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1000, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1000_C: Lesson[] = [
  {
    id: 'cf-1620B',
    gist: 'Points sit on the four sides of a w × h rectangle. Pick three, with exactly two on the same side, to make the biggest triangle. Print twice its area.',
    example: 'w = 5, h = 8 → 25.',
    intuition:
      'Two points on one side form the base; the third point is the apex. The height is the distance to the farthest side, which is always the opposite side: h for top and bottom, w for left and right. So for each side, use its two extreme points (the widest base) and multiply by the full height. Twice the area is base × height, which is an integer.',
    pattern: { name: 'Only the extremes matter', signals: ['Maximise an area or distance', 'Sorted coordinates are given', 'Choose points from groups'] },
    dryRun: {
      input: 'w = 5, h = 8; bottom 1 2, top 2 3 4, left 1 4 6, right 4 5',
      steps: [
        { note: 'Bottom: (2 − 1) · 8.', state: '8' },
        { note: 'Top: (4 − 2) · 8.', state: '16' },
        { note: 'Left: (6 − 1) · 5.', state: '25' },
        { note: 'Right: (5 − 4) · 5. Best.', state: '25' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair on a side, every apex',
        idea: 'For each side, try every pair as the base and every other point as the apex, computing the area with the cross product.',
        code: java`
// For each side s, for each pair (p, q) on s, for each point r not on s:
//   twice = |(q - p) x (r - p)|
// Keep the largest.
long twiceArea(long[] p, long[] q, long[] r) {
    return Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
}`,
        tc: 'O(k³)',
        sc: 'O(1)',
        why: 'k reaches 2 · 10⁵. The brute shows the apex can always be any point on the opposite side.',
      },
      {
        level: 'optimal',
        name: 'Widest base times full height',
        idea: 'Answer = max((last − first) · h for bottom and top, (last − first) · w for left and right).',
        gain: 'Reads each list once, keeping only its ends.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); long w = (long) st.nval;
            st.nextToken(); long h = (long) st.nval;
            long best = 0;
            for (int side = 0; side < 4; side++) {
                st.nextToken(); int k = (int) st.nval;
                long first = 0, last = 0;
                for (int i = 0; i < k; i++) {
                    st.nextToken();
                    if (i == 0) first = (long) st.nval;
                    last = (long) st.nval;
                }
                best = Math.max(best, (last - first) * (side < 2 ? h : w));
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(total points)',
        sc: 'O(1)',
        why: 'The lists come sorted, so first and last are the extremes.',
      },
    ],
    edgeCases: ['Area up to 10¹²: use long.', 'The sides come in the order bottom, top, left, right.'],
    related: ['cf-1537B', '/t/greedy'],
  },
  {
    id: 'cf-1614B',
    gist: 'Place a headquarters and n buildings at distinct integer points. Building i is visited aᵢ times, each a round trip from the headquarters. Minimise the total walking.',
    example: 'a = 1 2 3 → 14, e.g. 0 2 −1 1.',
    intuition:
      'Put the headquarters at 0. The closest free spots are ±1 (two of them), then ±2, and so on. The busiest buildings should take the closest spots. So sort buildings by visits, biggest first, and hand out 1, −1, 2, −2, … in that order. Total = Σ 2 · aᵢ · |xᵢ|.',
    pattern: { name: 'Exchange argument: pair biggest weights with smallest distances', signals: ['Weights times distances', 'Free choice of positions', 'Minimise a weighted sum'] },
    dryRun: {
      input: 'a = 3 8 10 6 1',
      steps: [
        { note: 'Order by visits.', state: '10, 8, 6, 3, 1' },
        { note: 'Spots.', state: '1, −1, 2, −2, 3' },
        { note: 'Cost 2·(10·1 + 8·1 + 6·2 + 3·2 + 1·3).', state: '78' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every assignment of spots',
        idea: 'With the headquarters at 0, try every way to assign the n closest spots to the buildings.',
        code: java`
long best = Long.MAX_VALUE;
void assign(int[] a, int[] spot, boolean[] used, int i, long cost) {
    if (i == a.length) { best = Math.min(best, cost); return; }
    for (int s = 0; s < spot.length; s++) if (!used[s]) {
        used[s] = true;
        assign(a, spot, used, i + 1, cost + 2L * a[i] * Math.abs(spot[s]));
        used[s] = false;
    }
}`,
        tc: 'O(n!)',
        sc: 'O(n)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sort by visits, alternate sides',
        idea: 'Sort indices by aᵢ descending. The r-th gets distance r/2 + 1, on the right for even r and the left for odd r.',
        gain: 'Sorting replaces the search.',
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
            long[] a = new long[n];
            Integer[] idx = new Integer[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; idx[i] = i; }
            Arrays.sort(idx, (x, y) -> Long.compare(a[y], a[x]));
            long[] x = new long[n];
            long cost = 0;
            for (int r = 0; r < n; r++) {
                long d = r / 2 + 1;
                x[idx[r]] = r % 2 == 0 ? d : -d;
                cost += 2 * a[idx[r]] * d;
            }
            out.append(cost).append('\n').append(0);
            for (int i = 0; i < n; i++) out.append(' ').append(x[i]);
            out.append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates. Integer[] uses a merge sort, so no worst-case quicksort issue.',
      },
    ],
    edgeCases: ['Ties in aᵢ: any order works.', 'aᵢ = 0: placement does not matter.', 'Cost up to about 4 · 10¹⁶: use long.'],
    related: ['cf-1876A', '/t/greedy', '/t/sorting'],
  },
  {
    id: 'cf-1567B',
    gist: 'Shortest array of non-negative integers whose MEX is a and whose XOR is b.',
    example: 'a = 2, b = 0 → 3 (for example 0 1 1).',
    intuition:
      'MEX a means 0 … a − 1 must all be there, and a must not be. Let x be the XOR of 0 … a − 1 (it has a 4-step pattern). If x = b, you are done with a numbers. Otherwise add the one number x XOR b, which fixes the XOR, unless that number is exactly a (not allowed). Then add two numbers instead, like a big number and its XOR with (x XOR b).',
    pattern: { name: 'Prefix XOR of 0 … n has a period of 4', signals: ['XOR of a range starting at 0', 'MEX forces a prefix to be present', 'Shortest length'] },
    dryRun: {
      input: 'a = 2, b = 1',
      steps: [
        { note: 'Must include 0, 1.', state: 'XOR = 1' },
        { note: 'Already b.', state: 'length 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Prefix XOR by loop',
        idea: 'XOR 0 … a − 1 in a loop, then apply the same three cases.',
        code: java`
int length(int a, int b) {
    int x = 0;
    for (int i = 0; i < a; i++) x ^= i;
    if (x == b) return a;
    return (x ^ b) == a ? a + 2 : a + 1;
}`,
        tc: 'O(a) per test',
        sc: 'O(1)',
        why: '5 · 10⁴ tests with a up to 3 · 10⁵ is about 1.5 · 10¹⁰ steps.',
      },
      {
        level: 'better',
        name: 'Precompute prefix XORs',
        idea: 'Build pre[i] = 0 ^ 1 ^ … ^ (i − 1) once, then answer each test in O(1).',
        gain: 'One loop for all tests.',
        code: java`
int[] pre = new int[300_001];
for (int i = 1; i <= 300_000; i++) pre[i] = pre[i - 1] ^ (i - 1);`,
        tc: 'O(max a + t)',
        sc: 'O(max a)',
        why: 'Fast, but the 4-step pattern needs no table at all.',
      },
      {
        level: 'optimal',
        name: 'Closed form for the prefix XOR',
        idea: 'With m = a − 1, XOR of 0 … m is m, 1, m + 1, 0 for m mod 4 = 0, 1, 2, 3.',
        gain: 'O(1) per test, no memory.',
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
            int a = Integer.parseInt(tk.nextToken()), b = Integer.parseInt(tk.nextToken());
            int m = a - 1;
            int x = m % 4 == 0 ? m : m % 4 == 1 ? 1 : m % 4 == 2 ? m + 1 : 0;
            int len = x == b ? a : (x ^ b) == a ? a + 2 : a + 1;
            out.append(len).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'A lookup on m mod 4.',
      },
    ],
    edgeCases: ['x XOR b = a: one extra number would be a itself, so you need two.', 'a = 1: only 0 is required, x = 0.'],
    related: ['cf-1559A', 'cf-1632B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1506C',
    gist: 'You may delete characters from either end of strings a and b. Fewest deletions to make them equal (empty counts).',
    example: 'hello, helo → 3 (keep "hel": 2 deletions from hello, 1 from helo).',
    intuition:
      'Deleting from both ends keeps a contiguous piece (a substring). So both strings must end up as the same substring. Keep the longest common substring, length L, and delete everything else: |a| + |b| − 2L.',
    pattern: { name: 'Longest common substring', signals: ['Delete only from the ends', 'Make two strings equal', 'Short strings'] },
    dryRun: {
      input: 'a = abcd, b = bc',
      steps: [
        { note: 'Common substrings.', state: 'b, c, bc' },
        { note: 'Longest.', state: 'L = 2' },
        { note: '4 + 2 − 4.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every substring of a, search in b',
        idea: 'For each substring of a, check b.contains it, and keep the longest that matches.',
        code: java`
int ops(String a, String b) {
    int best = 0;
    for (int i = 0; i < a.length(); i++)
        for (int j = i + 1; j <= a.length(); j++)
            if (b.contains(a.substring(i, j))) best = Math.max(best, j - i);
    return a.length() + b.length() - 2 * best;
}`,
        tc: 'O(|a|² · |a| · |b|)',
        sc: 'O(|a|)',
        why: 'Strings are at most 20 long, so this already passes. The DP is the version that scales.',
      },
      {
        level: 'optimal',
        name: 'Longest common substring DP',
        idea: 'dp[i][j] = length of the common run ending at a[i − 1] and b[j − 1]: dp[i − 1][j − 1] + 1 if the letters match, else 0. Track the largest.',
        gain: 'O(|a| · |b|) and works for much longer strings.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String a = br.readLine().trim(), b = br.readLine().trim();
            int n = a.length(), m = b.length(), best = 0;
            int[][] dp = new int[n + 1][m + 1];
            for (int i = 1; i <= n; i++)
                for (int j = 1; j <= m; j++)
                    if (a.charAt(i - 1) == b.charAt(j - 1)) {
                        dp[i][j] = dp[i - 1][j - 1] + 1;
                        best = Math.max(best, dp[i][j]);
                    }
            out.append(n + m - 2 * best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(|a| · |b|)',
        sc: 'O(|a| · |b|)',
        why: 'Each cell looks only at its diagonal neighbour.',
      },
    ],
    edgeCases: ['No letter in common: delete everything, |a| + |b|.', 'Equal strings: 0.', 'Not the same as longest common subsequence: the kept letters must be next to each other.'],
    related: ['cses-1639', '/t/dynamic-programming'],
    viz: 'lcs',
  },
  {
    id: 'cf-1485A',
    gist: 'Make a zero using two moves: a = ⌊a / b⌋, or b = b + 1. Fewest moves?',
    example: 'a = 9, b = 2 → 4 (b to 3, then 9 → 3 → 1 → 0).',
    intuition:
      'Increasing b first is always at least as good as increasing it later, because every division after that gets the bigger b. So the plan is: add k to b, then divide until a is 0. The number of divisions is tiny (about log a), so k never needs to go beyond about 30. Try every k from 0 to 30 and keep the best total. If b = 1, dividing does nothing, so k must be at least 1.',
    pattern: { name: 'Fix the number of cheap moves, simulate the rest', signals: ['Two kinds of operation', 'One operation is only useful early', 'The answer is small (logarithmic)'] },
    dryRun: {
      input: 'a = 1337, b = 1',
      steps: [
        { note: 'k = 0: b = 1 never shrinks a.', state: 'skip' },
        { note: 'k = 1, b = 2: 11 divisions.', state: '12' },
        { note: 'k = 2, b = 3: 7 divisions.', state: '9' },
        { note: 'k = 3, b = 4: 6 divisions.', state: '9, best stays 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Breadth-first search on (a, b)',
        idea: 'BFS over pairs with the two moves until a = 0.',
        code: java`
int bfs(long a, long b) {
    ArrayDeque<long[]> q = new ArrayDeque<>();
    q.add(new long[]{a, b, 0});
    Set<String> vis = new HashSet<>();
    while (!q.isEmpty()) {
        long[] s = q.poll();
        if (s[0] == 0) return (int) s[2];
        if (!vis.add(s[0] + "," + s[1])) continue;
        q.add(new long[]{s[0] / s[1], s[1], s[2] + 1});
        q.add(new long[]{s[0], s[1] + 1, s[2] + 1});
    }
    return -1;
}`,
        tc: 'Grows fast with the answer',
        sc: 'Grows fast with the answer',
        why: 'Fine for tiny inputs, but the state space explodes for a near 10⁹.',
      },
      {
        level: 'optimal',
        name: 'Try each number of increments',
        idea: 'For k = 0 … 30 (skip b + k = 1), count divisions until a = 0, total k + divisions, keep the minimum.',
        gain: 'About 30 × 30 steps per test.',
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
            long a = Long.parseLong(tk.nextToken()), b = Long.parseLong(tk.nextToken());
            long best = Long.MAX_VALUE;
            for (int k = 0; k <= 30; k++) {
                long nb = b + k;
                if (nb == 1) continue;
                long x = a, ops = k;
                while (x > 0) { x /= nb; ops++; }
                best = Math.min(best, ops);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(30 · log a) per test',
        sc: 'O(1)',
        why: 'With b = 2, a needs at most 30 divisions, so more than 30 increments can never help.',
      },
    ],
    edgeCases: ['b = 1: must increment at least once.', 'b > a: one division, answer 1.'],
    related: ['cf-1374B', '/t/greedy'],
  },
];
