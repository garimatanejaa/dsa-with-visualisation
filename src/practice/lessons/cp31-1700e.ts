import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }`;

/** CP-31, rating 1700, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1700_E: Lesson[] = [
  {
    id: 'cf-1709D',
    gist: 'A grid where column i has its bottom aᵢ cells blocked. A robot moves exactly k cells per command. For each query, can it go from one cell to another?',
    example: 'From (5, 3) to (11, 5) with k = 2 → YES; with k = 3 → NO.',
    intuition:
      'Every move changes one coordinate by exactly k, so both the row difference and the column difference must be multiples of k. If they are, the safe plan is: go as high as possible in the start column (the top cell reachable by steps of k), walk sideways there, then come straight down. Going up never hits a block, and coming down in the finish column is safe because the finish cell is free and everything above it in that column is free. The only danger is the sideways walk: the row must be above every blocked cell in the columns between. So check that the tallest block in that column range is lower than the highest reachable row. A sparse table answers the range maximum in O(1).',
    pattern: { name: 'Reduce to "go high, cross, come down" + range max', signals: ['Fixed step length', 'Obstacles only rise from the bottom', 'Many queries on a static array'] },
    dryRun: {
      input: 'n = 11, blocks 9 0 0 10 3 4 8 11 10 8; query (5, 3) → (11, 5), k = 2',
      steps: [
        { note: 'Row difference 6 and column difference 2 are both multiples of 2.', state: 'parity ✓' },
        { note: 'Highest reachable row in column 3: 5 + 2 · ⌊(11 − 5) / 2⌋ = 11.', state: 'top = 11' },
        { note: 'Tallest block in columns 3..5: max(0, 10, 3) = 10.', state: 'max = 10' },
        { note: '10 < 11, so the robot crosses at row 11 and comes down: YES.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS on cells',
        idea: 'Search the grid with moves of k cells.',
        code: java`
// BFS from the start, a move is valid only if all k cells on the way are free`,
        tc: 'O(n · m · k) per query',
        sc: 'O(n · m)',
        why: 'n reaches 10⁹.',
      },
      {
        level: 'better',
        name: 'Same idea, scan the columns',
        idea: 'Use the "go high" plan but scan the columns between with a loop.',
        gain: 'O(m) per query.',
        code: java`
int mx = 0; for (int c = lo; c <= hi; c++) mx = Math.max(mx, a[c]);`,
        tc: 'O(q · m)',
        sc: 'O(m)',
        why: '4 · 10¹⁰ steps at the limits.',
      },
      {
        level: 'optimal',
        name: 'Sparse table for the tallest block',
        idea: 'Build a range-max table once, then each query is two divisibility checks and one O(1) lookup.',
        gain: 'O(1) per query.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] lg = new int[m + 1];
        for (int i = 2; i <= m; i++) lg[i] = lg[i / 2] + 1;
        int[][] sp = new int[lg[m] + 1][m];
        for (int i = 0; i < m; i++) sp[0][i] = nextInt();
        for (int j = 1; j <= lg[m]; j++)
            for (int i = 0; i + (1 << j) <= m; i++)
                sp[j][i] = Math.max(sp[j - 1][i], sp[j - 1][i + (1 << (j - 1))]);
        int q = nextInt();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int xs = nextInt(), ys = nextInt(), xf = nextInt(), yf = nextInt(), k = nextInt();
            boolean ok = Math.abs(xs - xf) % k == 0 && Math.abs(ys - yf) % k == 0;
            if (ok) {
                long top = xs + (long) (n - xs) / k * k;
                int lo = Math.min(ys, yf) - 1, hi = Math.max(ys, yf) - 1;
                int j = lg[hi - lo + 1];
                int mx = Math.max(sp[j][lo], sp[j][hi - (1 << j) + 1]);
                ok = mx < top;
            }
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(m log m + q)',
        sc: 'O(m log m)',
        why: 'Fast for 2 · 10⁵ queries.',
      },
    ],
    edgeCases: ['Same column: no sideways walk, but the formula still works (the range is one column whose block is below the start).', 'k = 1: only the block heights matter.', 'The top row is n, not n + 1: the robot may not leave the grid.'],
    related: ['cf-2050F', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1695C',
    gist: 'A grid of 1s and −1s. Moving only right or down from the top-left to the bottom-right, is there a path whose sum is exactly 0?',
    example: 'Row 1 −1 1 −1 → YES.',
    intuition:
      'Every path visits n + m − 1 cells. If that is odd, the sum is odd and can never be 0. Otherwise, compute the smallest and largest possible path sums with two easy DPs. Changing one path into another by swapping a single "down then right" corner for "right then down" changes the sum by −2, 0 or +2. So walking from the minimum path to the maximum path one corner at a time passes through every even value between them. The answer is YES exactly when min ≤ 0 ≤ max.',
    pattern: { name: 'Min and max are enough when steps are small', signals: ['"Is there a path with sum exactly X?"', 'Neighbouring paths differ by a small fixed amount', 'Grid paths with right and down moves'] },
    dryRun: {
      input: '3 × 4 grid: 1 −1 −1 −1 / −1 1 1 −1 / 1 1 1 −1',
      steps: [
        { note: 'Path length 3 + 4 − 1 = 6, even.', state: 'parity ✓' },
        { note: 'Minimum path sum (all along the top, then down) is −4.', state: 'min −4' },
        { note: 'Maximum path sum (down first, then along the middle row) is 2.', state: 'max 2' },
        { note: '−4 ≤ 0 ≤ 2: YES.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every path',
        idea: 'Enumerate every right/down sequence.',
        code: java`
// C(n + m - 2, n - 1) paths, sum each`,
        tc: 'Exponential',
        sc: 'O(n + m)',
        why: 'Astronomically many paths.',
      },
      {
        level: 'better',
        name: 'Reachable sums per cell',
        idea: 'For each cell, keep the set of sums reachable there.',
        gain: 'Polynomial.',
        code: java`
// reach[i][j] = (reach[i-1][j] ∪ reach[i][j-1]) shifted by a[i][j]`,
        tc: 'O(n · m · (n + m))',
        sc: 'O(n · m · (n + m))',
        why: 'Up to 2 · 10⁹ for a 1000 × 1000 grid.',
      },
      {
        level: 'optimal',
        name: 'Min DP and max DP',
        idea: 'mn[i][j] = a[i][j] + min(up, left), mx likewise; check parity and min ≤ 0 ≤ max.',
        gain: 'The in-between sums come for free.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + b - '0'; b = in.read(); }
        return neg ? -r : r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt();
            int[] mn = new int[m], mx = new int[m];
            for (int i = 0; i < n; i++)
                for (int j = 0; j < m; j++) {
                    int v = nextInt();
                    if (i == 0 && j == 0) { mn[j] = v; mx[j] = v; }
                    else if (i == 0) { mn[j] = mn[j - 1] + v; mx[j] = mx[j - 1] + v; }
                    else if (j == 0) { mn[j] += v; mx[j] += v; }
                    else { mn[j] = Math.min(mn[j], mn[j - 1]) + v; mx[j] = Math.max(mx[j], mx[j - 1]) + v; }
                }
            boolean ok = (n + m - 1) % 2 == 0 && mn[m - 1] <= 0 && 0 <= mx[m - 1];
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(m)',
        why: 'One pass with a rolling row.',
      },
    ],
    edgeCases: ['1 × 1 grid: one cell, sum ±1, always NO.', 'Odd path length: NO without any DP.', 'Read the −1s with a reader that handles minus signs.'],
    related: ['cses-1638', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1692H',
    gist: 'Pick a number a and a range of rounds [l, r]. Each round where the die shows a doubles your money; every other round halves it. Maximise the final money and print a, l and r.',
    example: 'Rolls 4 4 3 4 4 → a = 4, rounds 1 to 5.',
    intuition:
      'Money is 2 to the power (hits − misses), so maximise hits − misses. For a fixed a, rounds showing a are +1 and all others −1: a maximum-subarray problem. Running Kadane once per value is too slow, but the only interesting positions for value a are where a appears, and the stretch between two of them is just a block of −1s whose length we know. So for each value, run Kadane over its own list of positions, subtracting the gap each time. Every position belongs to exactly one value, so the total work is O(n) after grouping.',
    pattern: { name: 'Kadane on a sparse list per value', signals: ['Best subarray for some chosen value', '+1 for matches, −1 otherwise', 'Grouping positions by value keeps total work linear'] },
    dryRun: {
      input: 'Rolls 8 8 8 9 9 6 6 9 6 6, value 6',
      steps: [
        { note: 'Positions of 6: 6, 7, 9, 10.', state: 'list 6 7 9 10' },
        { note: 'Start at 6: score 1. Position 7, gap 0: score 2.', state: '2' },
        { note: 'Position 9, gap 1 (the 9 at round 8): 2 − 1 + 1 = 2. Position 10, gap 0: 3.', state: '3 on rounds 6..10' },
        { note: 'Value 8 also reaches 3 on rounds 1..3, but 6 is checked first in sorted order and only a strictly better score replaces it.', state: 'answer 6 6 10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every a, l, r',
        idea: 'Score every triple.',
        code: java`
for (int a : distinct) for (int l = 0; l < n; l++) for (int r = l; r < n; r++) best = max(best, score(a, l, r));`,
        tc: 'O(n³) or worse',
        sc: 'O(n)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Kadane per distinct value over the whole array',
        idea: 'For each distinct a, run Kadane on ±1 values.',
        gain: 'O(n) per value.',
        code: java`
for (int a : distinct) { int cur = 0; for (int x : rolls) { cur = Math.max(x == a ? 1 : -1, cur + (x == a ? 1 : -1)); } }`,
        tc: 'O(n · distinct)',
        sc: 'O(n)',
        why: 'Up to 4 · 10¹⁰ when all values differ.',
      },
      {
        level: 'optimal',
        name: 'Kadane over each value\u2019s positions',
        idea: 'Sort positions by (value, index). Within a value, cur = cur − gap + 1, or restart at 1 if that drops below 1.',
        gain: 'Each position is visited once.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] x = new int[n];
            long[] key = new long[n];
            for (int i = 0; i < n; i++) { x[i] = nextInt(); key[i] = ((long) x[i] << 18) | i; }
            Arrays.sort(key);
            int best = 0, bestA = 0, bestL = 0, bestR = 0;
            int i = 0;
            while (i < n) {
                int j = i;
                long value = key[i] >> 18;
                while (j < n && (key[j] >> 18) == value) j++;
                int cur = 0, start = 0, prev = -1;
                for (int s = i; s < j; s++) {
                    int p = (int) (key[s] & ((1 << 18) - 1));
                    if (s == i || cur - (p - prev - 1) + 1 < 1) { cur = 1; start = p; }
                    else cur = cur - (p - prev - 1) + 1;
                    prev = p;
                    if (cur > best) { best = cur; bestA = x[p]; bestL = start + 1; bestR = p + 1; }
                }
                i = j;
            }
            out.append(bestA).append(' ').append(bestL).append(' ').append(bestR).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'The sort dominates; the scan is linear.',
      },
    ],
    edgeCases: ['n = 1: answer is that value on round 1 alone.', 'All values different: every best score is 1, any single round works.', 'Any optimal triple is accepted; this code prints the first best it finds.'],
    related: ['cses-1643', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1690F',
    gist: 'Apply a permutation to a string over and over. After how many applications does the string first return to the original?',
    example: 's = ababa, p = 2 1 4 5 3 → 6.',
    intuition:
      'The permutation splits positions into cycles, and each cycle just rotates its own letters. A cycle of length L returns to its starting letters after d steps, where d is the smallest shift that leaves its letter string unchanged under rotation (d divides L, and may be less than L when the letters repeat). The whole string is back when every cycle is back at the same time, so the answer is the lcm of all those d values.',
    pattern: { name: 'Cycles of a permutation + lcm', signals: ['Apply a permutation repeatedly', '"First time it returns"', 'Repeated letters can make a cycle return early'] },
    dryRun: {
      input: 's = ababa, p = 2 1 4 5 3',
      steps: [
        { note: 'Cycles: (1 2) with letters "ab", and (3 4 5) with letters "aba".', state: 'two cycles' },
        { note: '"ab" rotated by 1 is "ba", by 2 is "ab": d = 2.', state: 'd₁ = 2' },
        { note: '"aba" needs a full rotation of 3: d = 3.', state: 'd₂ = 3' },
        { note: 'lcm(2, 3) = 6.', state: 'answer 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate',
        idea: 'Apply p until the string matches.',
        code: java`
do { s = apply(s, p); k++; } while (!s.equals(original));`,
        tc: 'O(answer · n)',
        sc: 'O(n)',
        why: 'The answer can be astronomically large (an lcm of many cycle lengths).',
      },
      {
        level: 'better',
        name: 'lcm of cycle lengths',
        idea: 'Each cycle returns after L steps for sure.',
        gain: 'Fast, but not always minimal.',
        code: java`
ans = lcm(ans, cycleLength);`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Repeated letters can make a cycle return sooner, as in "aa".',
      },
      {
        level: 'optimal',
        name: 'Smallest self-rotation per cycle, then lcm',
        idea: 'For each cycle try shifts d = 1..L (divisors of L) and take the first that leaves its letters unchanged.',
        gain: 'Exact and still tiny for n ≤ 200.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static long gcd(long a, long b) { while (b != 0) { long t = a % b; a = b; b = t; } return a; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            String s = br.readLine().trim();
            StringTokenizer st = new StringTokenizer(br.readLine());
            int[] p = new int[n];
            for (int i = 0; i < n; i++) p[i] = Integer.parseInt(st.nextToken()) - 1;
            boolean[] seen = new boolean[n];
            long ans = 1;
            for (int i = 0; i < n; i++) {
                if (seen[i]) continue;
                StringBuilder cyc = new StringBuilder();
                for (int j = i; !seen[j]; j = p[j]) { seen[j] = true; cyc.append(s.charAt(j)); }
                String c = cyc.toString();
                int len = c.length(), d = len;
                for (int shift = 1; shift < len; shift++)
                    if (len % shift == 0 && (c.substring(shift) + c.substring(0, shift)).equals(c)) { d = shift; break; }
                ans = ans / gcd(ans, d) * d;
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n²) per test',
        sc: 'O(n)',
        why: 'n ≤ 200.',
      },
    ],
    edgeCases: ['Identity permutation: every cycle has length 1, answer 1.', 'A cycle of identical letters returns after 1 step.', 'The lcm can be large, so keep it in long.'],
    related: ['cf-1983D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1625C',
    gist: 'Speed signs on a road set the minutes per km until the next sign. You may remove up to k signs (never the first). Minimise the travel time to the end.',
    example: 'Signs at 0 3 4 8 with limits 5 8 3 6, k = 2 → 38.',
    intuition:
      'Removing signs means choosing which ones to keep. Think of the kept signs as a chain: from each kept sign p you drive at a[p] until the next kept sign i. So let dp[i][j] be the least time to reach sign i, keeping it, having removed j signs so far. To reach i, the previous kept sign is some p < i, and the signs between them (i − p − 1 of them) are all removed. Add a fake sign at the end of the road and the answer is the best dp at that fake sign with at most k removals.',
    pattern: { name: 'DP over "previous kept item" with a removal budget', signals: ['Remove up to k items', 'Cost depends on consecutive kept items', 'n around 500, so O(n³) fits'] },
    dryRun: {
      input: 'd = 0 3 4 8, a = 5 8 3 6, ℓ = 10, k = 2',
      steps: [
        { note: 'Keeping all: 5·3 + 8·1 + 3·4 + 6·2 = 47.', state: '47 with 0 removed' },
        { note: 'Remove the sign at 3 (limit 8): 5·4 + 3·4 + 6·2 = 44.', state: '44 with 1 removed' },
        { note: 'Also remove the sign at 8 (limit 6): 5·4 + 3·6 = 38.', state: '38 with 2 removed' },
        { note: 'No better choice exists, so the answer is 38.', state: 'answer 38' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every set of removals',
        idea: 'Try all subsets of at most k signs.',
        code: java`
// for each subset R of size <= k: compute the time`,
        tc: 'O(C(n, k) · n)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'better',
        name: 'Memoised recursion on (sign, budget)',
        idea: 'From kept sign p with budget j, choose the next kept sign.',
        gain: 'Polynomial.',
        code: java`
// f(p, j) = min over i > p with i - p - 1 <= j of a[p] * (d[i] - d[p]) + f(i, j - (i - p - 1))`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Same cost as the table; recursion depth is fine for n = 500.',
      },
      {
        level: 'optimal',
        name: 'Bottom-up DP over the previous kept sign',
        idea: 'dp[i][j] = min over p < i of dp[p][j − (i − p − 1)] + a[p] · (d[i] − d[p]).',
        gain: 'Simple loops, about 2 · 10⁷ updates for n = 500.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), len = nextInt(), k = nextInt();
        int[] d = new int[n + 1], a = new int[n];
        for (int i = 0; i < n; i++) d[i] = nextInt();
        d[n] = len;
        for (int i = 0; i < n; i++) a[i] = nextInt();
        final long INF = Long.MAX_VALUE / 4;
        long[][] dp = new long[n + 1][n + 1];
        for (long[] row : dp) Arrays.fill(row, INF);
        dp[0][0] = 0;
        for (int i = 1; i <= n; i++)
            for (int p = 0; p < i; p++) {
                int removed = i - p - 1;
                long step = (long) a[p] * (d[i] - d[p]);
                for (int j = removed; j <= n; j++)
                    if (dp[p][j - removed] < INF) dp[i][j] = Math.min(dp[i][j], dp[p][j - removed] + step);
            }
        long ans = INF;
        for (int j = 0; j <= k; j++) ans = Math.min(ans, dp[n][j]);
        System.out.println(ans);
    }
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Fits in 3 seconds for n = 500.',
      },
    ],
    edgeCases: ['k = 0: keep every sign.', 'The first sign can never be removed, which dp[0][0] = 0 enforces.', 'The fake sign at ℓ is always "kept", so its removals are not counted.'],
    related: ['cses-1158', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1598D',
    gist: 'Problems have a topic and a difficulty (no two share both). Count triples where the topics are all different or the difficulties are all different.',
    example: 'Problems (2,4) (3,4) (2,1) (1,3) → 3.',
    intuition:
      'Count the bad triples and subtract from C(n, 3). A triple is bad when some two share a topic and some two share a difficulty. Since no two problems share both, a bad triple always looks like a corner: a centre problem (a, b), one other problem with topic a, and one other with difficulty b. Each bad triple has exactly one such centre. So bad = Σ over problems of (problems with the same topic − 1) · (problems with the same difficulty − 1).',
    pattern: { name: 'Count the complement around a centre', signals: ['"At least one of two conditions" over triples', 'Pairs share at most one attribute', 'Counts per value are easy to get'] },
    dryRun: {
      input: '(2,4) (3,4) (2,1) (1,3)',
      steps: [
        { note: 'Topic counts: 2→2, 3→1, 1→1. Difficulty counts: 4→2, 1→1, 3→1.', state: 'counts' },
        { note: 'Centre (2,4): (2 − 1) · (2 − 1) = 1. All others give 0.', state: 'bad = 1' },
        { note: 'C(4, 3) = 4 triples in total.', state: 'total 4' },
        { note: '4 − 1 = 3.', state: 'answer 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every triple',
        idea: 'Check each triple directly.',
        code: java`
for (i < j < l) if (distinct(a[i], a[j], a[l]) || distinct(b[i], b[j], b[l])) ans++;`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Every pair as a possible corner',
        idea: 'For each pair sharing a topic, count third problems sharing a difficulty with one of them.',
        gain: 'Fewer cases.',
        code: java`
// loop over pairs with the same topic, look up difficulty counts`,
        tc: 'O(n²) worst case',
        sc: 'O(n)',
        why: 'All problems on one topic makes this quadratic.',
      },
      {
        level: 'optimal',
        name: 'Total minus Σ (cntA − 1)(cntB − 1)',
        idea: 'Count per topic and per difficulty, then one pass over problems.',
        gain: 'Linear.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] a = new int[n], b = new int[n];
            long[] ca = new long[n + 1], cb = new long[n + 1];
            for (int i = 0; i < n; i++) { a[i] = nextInt(); b[i] = nextInt(); ca[a[i]]++; cb[b[i]]++; }
            long total = (long) n * (n - 1) * (n - 2) / 6;
            for (int i = 0; i < n; i++) total -= (ca[a[i]] - 1) * (cb[b[i]] - 1);
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Two linear passes.',
      },
    ],
    edgeCases: ['All topics different: no bad triples.', 'n · (n − 1) · (n − 2) overflows int, so use long.', 'The "no two share both" rule is what makes the centre unique.'],
    related: ['cf-1735D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1594D',
    gist: 'Imposters always lie and crewmates always tell the truth. Given comments "i says j is X", find the most imposters possible, or −1 if the comments contradict each other.',
    example: 'Comments 1 says 2 is imposter, 2 says 3 is crewmate → 2.',
    intuition:
      'If i says j is an imposter, then i and j have different roles (a truthful i means j lies; a lying i means j is honest). If i says j is a crewmate, they have the same role. So every comment is a "same" or "different" edge. Colour each connected component with two colours following those rules; a clash means −1. Inside a component, the two colour classes are the two possible ways to assign roles, and either colour can be the imposters, so take the larger class. Sum over components.',
    pattern: { name: 'Same/different constraints → two-colouring', signals: ['Truth-tellers and liars', 'Statements about another person\u2019s type', 'Maximise one side per component'] },
    dryRun: {
      input: 'n = 3: 1 says 2 imposter, 2 says 3 crewmate',
      steps: [
        { note: '1 and 2 differ; 2 and 3 are the same.', state: 'edges 1≠2, 2=3' },
        { note: 'Colour 1 → 0, 2 → 1, 3 → 1.', state: 'classes {1}, {2, 3}' },
        { note: 'No clash. The larger class has 2 players.', state: 'max 2' },
        { note: 'One component, so the answer is 2.', state: 'answer 2' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'Try every role assignment',
        idea: 'Check all 2ⁿ assignments against the comments.',
        code: java`
// for each mask: every comment consistent? keep the most imposters`,
        tc: 'O(2ⁿ · m)',
        sc: 'O(n)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Fix one player per component, propagate',
        idea: 'Try both roles for one player and propagate; check for clashes.',
        gain: 'Polynomial.',
        code: java`
// for each component: try root = imposter, then root = crewmate`,
        tc: 'O(n + m), twice',
        sc: 'O(n + m)',
        why: 'Fine, but the two tries give the same split with the colours swapped.',
      },
      {
        level: 'optimal',
        name: 'One colouring, take the larger side',
        idea: 'Colour with parity edges (0 for same, 1 for different) and add max(class sizes).',
        gain: 'One pass and no repeated work.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int nextWord() throws IOException {
        int b = in.read();
        while (b < 'a' || b > 'z') b = in.read();
        int first = b;
        while (b >= 'a' && b <= 'z') b = in.read();
        return first == 'i' ? 1 : 0;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt();
            int[] head = new int[n + 1], nxt = new int[2 * m + 1], to = new int[2 * m + 1], w = new int[2 * m + 1];
            Arrays.fill(head, -1);
            for (int e = 0, k = 0; k < m; k++) {
                int i = nextInt(), j = nextInt(), c = nextWord();
                to[e] = j; w[e] = c; nxt[e] = head[i]; head[i] = e++;
                to[e] = i; w[e] = c; nxt[e] = head[j]; head[j] = e++;
            }
            int[] col = new int[n + 1];
            Arrays.fill(col, -1);
            int[] stack = new int[n];
            long total = 0;
            boolean ok = true;
            for (int s = 1; s <= n && ok; s++) {
                if (col[s] != -1) continue;
                int sp = 0;
                stack[sp++] = s;
                col[s] = 0;
                int[] cnt = new int[2];
                while (sp > 0 && ok) {
                    int x = stack[--sp];
                    cnt[col[x]]++;
                    for (int e = head[x]; e != -1; e = nxt[e]) {
                        int y = to[e], want = col[x] ^ w[e];
                        if (col[y] == -1) { col[y] = want; stack[sp++] = y; }
                        else if (col[y] != want) { ok = false; break; }
                    }
                }
                total += Math.max(cnt[0], cnt[1]);
            }
            out.append(ok ? total : -1).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each vertex and edge is handled once.',
      },
    ],
    edgeCases: ['No comments: everyone can be an imposter, answer n.', 'The same comment repeated is harmless.', 'Two comments with opposite claims on the same pair give −1.'],
    related: ['cses-1668', 'cf-1931F', '/t/graphs'],
  },
];
