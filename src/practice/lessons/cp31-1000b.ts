import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1000, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1000_B: Lesson[] = [
  {
    id: 'cf-1704B',
    gist: 'Luke eats piles in order. He can eat pile i only if |v − aᵢ| ≤ x, and may change his integer v any time; each change counts. Fewest changes?',
    example: 'x = 3, a = 3 10 9 8 7 → 1.',
    intuition:
      'One value of v can cover a stretch of piles exactly when the biggest and smallest pile in that stretch differ by at most 2x (then v is roughly in the middle). So go left to right, keeping the min and max of the current stretch. When a new pile would push max − min above 2x, start a new stretch there: that is one change. Stretching each block as far as it goes is never worse.',
    pattern: { name: 'Greedy segmentation by a running min and max', signals: ['Split a sequence into as few blocks as possible', 'Each block must fit inside a window of width 2x', 'Order is fixed'] },
    dryRun: {
      input: 'x = 2, a = 2 4 6 8 6 4 12 14',
      steps: [
        { note: '2 4 6: range 4.', state: 'fits' },
        { note: 'Add 8: range 6 > 4.', state: 'change 1, new block 8' },
        { note: '8 6 4: range 4.', state: 'fits' },
        { note: 'Add 12: range 8.', state: 'change 2, block 12 14' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DP over block starts',
        idea: 'dp[i] = fewest blocks covering the first i piles. For each j < i, if piles j..i − 1 fit, dp[i] = min(dp[j] + 1).',
        code: java`
int changes(int[] a, long x) {
    int n = a.length;
    int[] dp = new int[n + 1];
    Arrays.fill(dp, Integer.MAX_VALUE); dp[0] = 0;
    for (int i = 1; i <= n; i++) {
        long lo = Long.MAX_VALUE, hi = Long.MIN_VALUE;
        for (int j = i - 1; j >= 0; j--) {
            lo = Math.min(lo, a[j]); hi = Math.max(hi, a[j]);
            if (hi - lo > 2 * x) break;
            dp[i] = Math.min(dp[i], dp[j] + 1);
        }
    }
    return dp[n] - 1;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Correct, but n = 2 · 10⁵ makes it slow. Greedy works because extending a block never hurts later blocks.',
      },
      {
        level: 'optimal',
        name: 'Extend each block as far as it goes',
        idea: 'Keep lo and hi. If a new pile makes hi − lo > 2x, count a change and reset lo = hi = that pile.',
        gain: 'One pass with two numbers.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); long x = (long) st.nval;
            st.nextToken(); long lo = (long) st.nval, hi = lo;
            int changes = 0;
            for (int i = 1; i < n; i++) {
                st.nextToken(); long v = (long) st.nval;
                long nlo = Math.min(lo, v), nhi = Math.max(hi, v);
                if (nhi - nlo > 2 * x) { changes++; lo = hi = v; }
                else { lo = nlo; hi = nhi; }
            }
            out.append(changes).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: '2x reaches 2 · 10⁹, so use long.',
      },
    ],
    edgeCases: ['The starting choice of v is free, so one block means 0 changes.', '2x overflows int: use long.', 'Equal piles never force a change.'],
    related: ['cf-1690D', '/t/greedy'],
  },
  {
    id: 'cf-1690D',
    gist: 'A stripe of W and B cells. Fewest W cells to paint black so that some k consecutive cells are all black.',
    example: 'k = 3, BBWBW → 1.',
    intuition:
      'For any window of k cells, the cost is the number of W in it. So the answer is the smallest W count over all windows of length k. Slide the window: when it moves one step, add the cell that enters and remove the cell that leaves.',
    pattern: { name: 'Fixed-size sliding window', signals: ['Exactly k consecutive cells', 'Count something in each window', 'Minimise over windows'] },
    dryRun: {
      input: 'k = 3, BBWBW',
      steps: [
        { note: 'Window BBW.', state: '1 white' },
        { note: 'Slide: BWB.', state: '1 white' },
        { note: 'Slide: WBW.', state: '2 white' },
        { note: 'Smallest.', state: '1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count each window from scratch',
        idea: 'For every start, count W in the next k cells.',
        code: java`
int paint(String s, int k) {
    int best = k;
    for (int i = 0; i + k <= s.length(); i++) {
        int w = 0;
        for (int j = i; j < i + k; j++) if (s.charAt(j) == 'W') w++;
        best = Math.min(best, w);
    }
    return best;
}`,
        tc: 'O(n · k)',
        sc: 'O(1)',
        why: 'k near n/2 makes this about 10¹⁰.',
      },
      {
        level: 'optimal',
        name: 'Slide the window',
        idea: 'Count W in the first k cells, then for each step add the new cell and remove the old one.',
        gain: 'Each step costs O(1) instead of O(k).',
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
            int n = Integer.parseInt(tk.nextToken()), k = Integer.parseInt(tk.nextToken());
            String s = br.readLine().trim();
            int w = 0;
            for (int i = 0; i < k; i++) if (s.charAt(i) == 'W') w++;
            int best = w;
            for (int i = k; i < n; i++) {
                if (s.charAt(i) == 'W') w++;
                if (s.charAt(i - k) == 'W') w--;
                best = Math.min(best, w);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1) beyond the string',
        why: 'Two checks per step.',
      },
    ],
    edgeCases: ['k = n: the only window is the whole stripe.', 'Already k blacks in a row: 0.'],
    related: ['cses-1660', 'cf-1704B', '/t/sliding-window'],
    viz: 'window',
  },
  {
    id: 'cf-1659A',
    gist: 'Arrange r R and b B (b < r) in a row so the longest run of equal letters is as short as possible.',
    example: 'r = 6, b = 4 → RRBRBRBRBR (longest run 2).',
    intuition:
      'There are more R than B, so the longest run is a run of R. The b letters B split the row into b + 1 gaps for the R. Spread the R as evenly as you can: each gap gets r / (b + 1), and the first r mod (b + 1) gaps get one more. The longest run is then ⌈r / (b + 1)⌉, and no arrangement can do better because some gap must hold at least that many.',
    pattern: { name: 'Spread evenly into gaps (pigeonhole)', signals: ['Minimise the largest group', 'Separators split items into gaps', 'Any optimal arrangement accepted'] },
    dryRun: {
      input: 'r = 9, b = 2',
      steps: [
        { note: 'Gaps.', state: 'b + 1 = 3' },
        { note: '9 / 3.', state: '3 each, remainder 0' },
        { note: 'Build.', state: 'RRRBRRRBRRR' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every arrangement',
        idea: 'Choose the b positions for B in every possible way and keep the arrangement with the shortest longest run.',
        code: java`
String best(int r, int b) {
    int n = r + b, bestRun = Integer.MAX_VALUE; String ans = null;
    for (int mask = 0; mask < 1 << n; mask++) {
        if (Integer.bitCount(mask) != b) continue;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append((mask >> i & 1) == 1 ? 'B' : 'R');
        int run = 0, longest = 0;
        for (int i = 0; i < n; i++) {
            run = i > 0 && sb.charAt(i) == sb.charAt(i - 1) ? run + 1 : 1;
            longest = Math.max(longest, run);
        }
        if (longest < bestRun) { bestRun = longest; ans = sb.toString(); }
    }
    return ans;
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'n reaches 100.',
      },
      {
        level: 'optimal',
        name: 'Even split into b + 1 gaps',
        idea: 'q = r / (b + 1), rem = r mod (b + 1). Write b + 1 blocks of R (the first rem have q + 1), with a B between blocks.',
        gain: 'Direct construction, and the pigeonhole argument proves it is best.',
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
            tk.nextToken();
            int r = Integer.parseInt(tk.nextToken()), b = Integer.parseInt(tk.nextToken());
            int q = r / (b + 1), rem = r % (b + 1);
            for (int g = 0; g <= b; g++) {
                if (g > 0) out.append('B');
                out.append("R".repeat(q + (g < rem ? 1 : 0)));
            }
            out.append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Writes each letter once.',
      },
    ],
    edgeCases: ['b = r − 1: perfect alternation RBRB…R.', 'b = 1: two nearly equal halves.', 'Any optimal string is accepted.'],
    related: ['cf-1606A', '/t/greedy'],
  },
  {
    id: 'cf-1632B',
    gist: 'Order 0 … n − 1 so the largest XOR of neighbours is as small as possible.',
    example: 'n = 5 → 3 2 1 0 4 (largest neighbour XOR 4).',
    intuition:
      'Let h be the highest power of two that is at most n − 1. Numbers below h and numbers from h up must touch somewhere, and any such pair has XOR at least h, because the high bit differs. So the cost is at least h. It is exactly h if the meeting point is 0 next to h (0 XOR h = h), the small numbers are in any order among themselves (their XOR stays below h), and the big ones too (their XOR also stays below h). Writing h − 1 down to 0, then h up to n − 1, does that.',
    pattern: { name: 'Lower bound from the highest bit, then match it', signals: ['Minimise the largest XOR', 'Permutation of 0 … n − 1', 'Powers of two split the range'] },
    dryRun: {
      input: 'n = 10',
      steps: [
        { note: 'Highest power of two ≤ 9.', state: 'h = 8' },
        { note: 'Small part down to 0.', state: '7 6 5 4 3 2 1 0' },
        { note: 'Then h up.', state: '8 9' },
        { note: 'Cost.', state: '0 XOR 8 = 8, the bound' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every permutation',
        idea: 'Generate all orders of 0 … n − 1 and keep the one with the smallest largest neighbour XOR.',
        code: java`
int bestCost = Integer.MAX_VALUE;
void permute(int[] p, int i) {
    if (i == p.length) {
        int cost = 0;
        for (int j = 0; j + 1 < p.length; j++) cost = Math.max(cost, p[j] ^ p[j + 1]);
        bestCost = Math.min(bestCost, cost);
        return;
    }
    for (int j = i; j < p.length; j++) {
        int tmp = p[i]; p[i] = p[j]; p[j] = tmp;
        permute(p, i + 1);
        tmp = p[i]; p[i] = p[j]; p[j] = tmp;
    }
}`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only up to n ≈ 10. Use it to confirm the cost is always h.',
      },
      {
        level: 'optimal',
        name: 'h − 1 down to 0, then h up to n − 1',
        idea: 'Find h, print h − 1, …, 0, h, h + 1, …, n − 1.',
        gain: 'Linear output, and it meets the lower bound.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            int h = Integer.highestOneBit(n - 1);
            for (int v = h - 1; v >= 0; v--) out.append(v).append(' ');
            for (int v = h; v < n; v++) out.append(v).append(v + 1 < n ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1) beyond output',
        why: 'Integer.highestOneBit finds h in one step.',
      },
    ],
    edgeCases: ['n = 2: h = 1, output 0 1.', 'n − 1 a power of two: the high part is just h itself.', 'Any optimal permutation is accepted.'],
    related: ['cf-1475A', 'cf-1559A', '/t/greedy'],
  },
];
