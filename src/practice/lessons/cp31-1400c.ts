import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1400, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1400_C: Lesson[] = [
  {
    id: 'cf-1692G',
    gist: 'Count windows of k + 1 consecutive elements where a₀·2⁰ < a₁·2¹ < … < aₖ·2ᵏ.',
    example: 'a = 20 22 19 84, k = 2 → 2: both windows work.',
    intuition:
      'Compare two neighbours inside a window: 2ʲ·aᵢ < 2ʲ⁺¹·aᵢ₊₁. Divide both sides by 2ʲ and the condition becomes aᵢ < 2·aᵢ₊₁, which no longer depends on the position in the window. So mark each adjacent pair as good or bad once. A window of k + 1 elements is valid when its k adjacent pairs are all good, which means counting positions where the current run of good pairs is at least k long.',
    pattern: { name: 'Simplify the condition, then count runs', signals: ['Weights that grow with position', 'Condition on every adjacent pair in a window', 'Fixed window length'] },
    dryRun: {
      input: 'a = 22 12 16 4 3 22 12, k = 2',
      steps: [
        { note: 'Pairs: 22<24 ✓, 12<32 ✓, 16<8 ✗, 4<6 ✓, 3<44 ✓, 22<24 ✓.', state: 'good 1 1 0 1 1 1' },
        { note: 'Run lengths: 1 2 0 1 2 3.', state: 'runs' },
        { note: 'Positions with run ≥ 2: three of them.', state: 'answer 3' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Check every window with powers of two',
        idea: 'For each start, compare the weighted values one by one.',
        code: java`
int count = 0;
for (int i = 0; i + k < n; i++) {
    boolean ok = true;
    for (int j = 0; j < k && ok; j++)
        if (a[i + j] >= 2L * a[i + j + 1]) ok = false;
    if (ok) count++;
}`,
        tc: 'O(n · k)',
        sc: 'O(1)',
        why: 'Already uses the simplified check, but k can be close to n.',
      },
      {
        level: 'optimal',
        name: 'Run length of good pairs',
        idea: 'Walk the pairs once, extend the run on a good pair, reset on a bad one, and count when the run reaches k.',
        gain: 'Each pair is looked at once.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), k = nextInt();
            long prev = nextInt();
            int run = 0, count = 0;
            for (int i = 1; i < n; i++) {
                long cur = nextInt();
                run = prev < 2 * cur ? run + 1 : 0;
                if (run >= k) count++;
                prev = cur;
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: '2 · aᵢ can reach 2·10⁹, so compare in long.',
      },
    ],
    edgeCases: ['k = n − 1: only one window, the whole array.', 'Equal neighbours are always good, since a < 2a.', 'The window has k + 1 elements but only k pairs.'],
    related: ['cf-808B', '/t/sliding-window'],
  },
  {
    id: 'cf-1648A',
    gist: 'Sum the grid distance |r₁ − r₂| + |c₁ − c₂| over every pair of cells with the same colour.',
    example: 'Grid 1 2 3 / 3 2 1 → 7.',
    intuition:
      'The distance splits into a row part and a column part, and the two can be added up separately. For one colour, the row part is the sum of |rᵢ − rⱼ| over all pairs of its cells. If the rows are visited in increasing order, each new cell at row r adds r · (cells seen so far) − (sum of their rows). Doing this for every colour at once just needs a count and a running sum per colour. Then repeat for columns, visiting columns in increasing order.',
    pattern: { name: 'Split Manhattan distance; pairwise sums with prefix totals', signals: ['Sum of |x − y| over all pairs', 'Manhattan distance', 'Grouped by a key such as a colour'] },
    dryRun: {
      input: 'Grid 1 2 3 / 3 2 1',
      steps: [
        { note: 'Colour 1 at (0,0) and (1,2): rows 0,1 → 1; columns 0,2 → 2.', state: '3' },
        { note: 'Colour 2 at (0,1) and (1,1): rows → 1, columns → 0.', state: '1' },
        { note: 'Colour 3 at (0,2) and (1,0): rows → 1, columns → 2.', state: '3' },
        { note: 'Total.', state: '7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair of cells',
        idea: 'Compare every two cells and add their distance if the colours match.',
        code: java`
long sum = 0;
for (int a = 0; a < n * m; a++)
    for (int b = a + 1; b < n * m; b++)
        if (c[a / m][a % m] == c[b / m][b % m])
            sum += Math.abs(a / m - b / m) + Math.abs(a % m - b % m);`,
        tc: 'O((nm)²)',
        sc: 'O(1)',
        why: 'nm up to 10⁵ means 5·10⁹ pairs.',
      },
      {
        level: 'optimal',
        name: 'Rows and columns separately with running sums',
        idea: 'Scan row by row keeping count and row-sum per colour, then column by column doing the same.',
        gain: 'Each cell is touched twice.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[][] c = new int[n][m];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) c[i][j] = nextInt();
        long total = 0;
        long[] cnt = new long[100001], sum = new long[100001];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) {
                int col = c[i][j];
                total += i * cnt[col] - sum[col];
                cnt[col]++;
                sum[col] += i;
            }
        cnt = new long[100001];
        sum = new long[100001];
        for (int j = 0; j < m; j++)
            for (int i = 0; i < n; i++) {
                int col = c[i][j];
                total += j * cnt[col] - sum[col];
                cnt[col]++;
                sum[col] += j;
            }
        System.out.println(total);
    }
}`,
        tc: 'O(nm)',
        sc: 'O(nm + C)',
        why: 'Visiting rows (then columns) in order means every earlier cell is at or before the current one, so the absolute value is just the difference.',
      },
    ],
    edgeCases: ['A colour with one cell adds nothing.', 'The answer can exceed 2³¹, so use long.', 'A single row: the row part is 0.'],
    related: ['cses-1646', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1634B',
    gist: 'Alice starts at x and Bob at x + 3. Each applies, for every aᵢ in order, either + aᵢ or XOR aᵢ. Exactly one of them can end at y. Who?',
    example: 'x = 7, a = 2, y = 9 → Alice: 7 + 2 = 9.',
    intuition:
      'Look only at the last bit. Adding aᵢ and XOR-ing with aᵢ change the parity in exactly the same way: both flip it when aᵢ is odd and keep it when aᵢ is even. So the final parity does not depend on any choice, only on the start: it is the parity of start + sum(a). Alice and Bob start 3 apart, so they always finish with different parities. Whoever matches the parity of y is the one, and the problem promises one of them actually reaches it.',
    pattern: { name: 'Parity invariant', signals: ['Too many choices to search', 'Operations + and XOR', 'Promise that exactly one answer is valid'] },
    dryRun: {
      input: 'x = 0, a = 1 2 3 4, y = 1',
      steps: [
        { note: 'Sum of a = 10, even.', state: 'sum parity 0' },
        { note: 'Alice: 0 + 10 is even.', state: 'Alice ends even' },
        { note: 'y = 1 is odd.', state: 'Bob' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every choice sequence',
        idea: 'Track the set of reachable values from x and from x + 3.',
        code: java`
Set<Long> s = new HashSet<>(List.of(start));
for (long v : a) {
    Set<Long> next = new HashSet<>();
    for (long d : s) { next.add(d + v); next.add(d ^ v); }
    s = next;
}
boolean reaches = s.contains(y);`,
        tc: 'O(2ⁿ)',
        sc: 'O(2ⁿ)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Compare parities',
        idea: 'Alice wins exactly when (x + sum) and y have the same parity.',
        gain: 'One pass to sum the array.',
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
            int n = Integer.parseInt(st.nextToken());
            long x = Long.parseLong(st.nextToken()), y = Long.parseLong(st.nextToken());
            st = new StringTokenizer(br.readLine());
            long parity = x & 1;
            for (int i = 0; i < n; i++) parity ^= Long.parseLong(st.nextToken()) & 1;
            out.append(parity == (y & 1) ? "Alice" : "Bob").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'y reaches 10¹⁵, so read it as a long.',
      },
    ],
    edgeCases: ['All aᵢ even: parity stays that of the start.', 'aᵢ = 0 does nothing either way.', 'The promise matters: parity alone cannot prove reachability.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1520E',
    gist: 'Sheep (*) move one cell at a time into empty cells. Find the fewest moves to gather all sheep into one block.',
    example: '*.*...*.** → 9.',
    intuition:
      'In the final block the sheep keep their left-to-right order, and the sheep in the middle never needs to move far. A neat trick: if sheep i (0-indexed) sits at position pᵢ, set qᵢ = pᵢ − i. A block starting at s needs sheep i at s + i, which costs |pᵢ − (s + i)| = |qᵢ − s|. So the total is the sum of |qᵢ − s|, and that sum is smallest when s is the median of the q values. Each move shifts one sheep by one cell, so this distance sum is exactly the number of moves.',
    pattern: { name: 'Median minimises the sum of absolute distances', signals: ['Gather items to one place', 'Cost is total distance moved', 'Order is preserved'] },
    dryRun: {
      input: '*.*...*.**',
      steps: [
        { note: 'Sheep at 0, 2, 6, 8, 9.', state: 'p = 0 2 6 8 9' },
        { note: 'Subtract the index: q = 0 1 4 5 5.', state: 'q' },
        { note: 'Median of q is 4.', state: 's = 4' },
        { note: 'Distances 4 + 3 + 0 + 1 + 1.', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every block start',
        idea: 'For each start s, add up |qᵢ − s|.',
        code: java`
long best = Long.MAX_VALUE;
for (int s = 0; s + k <= n; s++) {
    long cost = 0;
    for (int i = 0; i < k; i++) cost += Math.abs(p[i] - (s + i));
    best = Math.min(best, cost);
}`,
        tc: 'O(n · k)',
        sc: 'O(k)',
        why: 'n up to 10⁶ with many sheep.',
      },
      {
        level: 'optimal',
        name: 'Gather around the median',
        idea: 'q is already sorted, so its middle element is the median; sum the distances to it.',
        gain: 'Linear time.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            String s = br.readLine().trim();
            int[] q = new int[n];
            int k = 0;
            for (int i = 0; i < n; i++) if (s.charAt(i) == '*') { q[k] = i - k; k++; }
            long moves = 0;
            if (k > 0) {
                int med = q[k / 2];
                for (int i = 0; i < k; i++) moves += Math.abs(q[i] - med);
            }
            out.append(moves).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'With 5·10⁵ sheep on each side the total passes 2³¹, so keep it in long.',
      },
    ],
    edgeCases: ['No sheep: 0 moves.', 'Already one block: every q is equal, cost 0.', 'Even count: either middle q gives the same total.'],
    related: ['/t/greedy', '/t/sorting'],
  },
];
