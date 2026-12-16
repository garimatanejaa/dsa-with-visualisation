import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1000, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1000_A: Lesson[] = [
  {
    id: 'cf-1876A',
    gist: 'Tell all n residents some news. You can tell anyone directly for p each. Resident i, once told, can tell up to aᵢ others for bᵢ each. Find the cheapest total.',
    example: 'p = 3, a = 2 3 2 1 1 3, b = 4 3 2 6 3 6 → 16.',
    intuition:
      'The first person must be told directly (p). After that, each of the other n − 1 people is told either by you for p, or by someone already told for their bᵢ. Use the cheapest sharers first: sort residents by bᵢ, and while bᵢ is cheaper than p, let them share with as many as they can. Anyone still left is told directly. Sharers who are told first can always be the earliest ones, so the order works out.',
    pattern: { name: 'Greedy: cheapest supplier first, capped by capacity', signals: ['Each source has a price and a limit', 'A fallback with a fixed price', 'Minimise total cost'] },
    dryRun: {
      input: 'p = 3, (b, a) sorted: (2,2) (3,3) (3,1) (4,2) …',
      steps: [
        { note: 'Tell one person directly.', state: 'cost 3, need 5' },
        { note: 'b = 2 shares with 2.', state: 'cost 7, need 3' },
        { note: 'b = 3 is not cheaper than p = 3.', state: 'stop' },
        { note: 'Tell the last 3 directly.', state: 'cost 16' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every share count',
        idea: 'For every way to choose how many each resident shares with (within aᵢ, total n − 1 or less), add the cost and the direct cost for the rest.',
        code: java`
long best;
void go(int i, int[] a, int[] b, long p, int need, long cost) {
    if (i == a.length) { best = Math.min(best, cost + need * p); return; }
    for (int take = 0; take <= Math.min(a[i], need); take++)
        go(i + 1, a, b, p, need - take, cost + (long) take * b[i]);
}
// best = Long.MAX_VALUE; go(0, a, b, p, n - 1, p);`,
        tc: 'Exponential',
        sc: 'O(n) stack',
        why: 'n reaches 10⁵. It shows that only how many each person shares matters, not who.',
      },
      {
        level: 'optimal',
        name: 'Sort by sharing price',
        idea: 'Start with p. Sort by bᵢ. While bᵢ < p and people are left, take min(aᵢ, left) at bᵢ each. Pay p for the rest.',
        gain: 'Each unit is bought at the cheapest available price.',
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
            st.nextToken(); long p = (long) st.nval;
            long[][] r = new long[n][2];
            for (int i = 0; i < n; i++) { st.nextToken(); r[i][1] = (long) st.nval; }
            for (int i = 0; i < n; i++) { st.nextToken(); r[i][0] = (long) st.nval; }
            Arrays.sort(r, (x, y) -> Long.compare(x[0], y[0]));
            long need = n - 1, cost = p;
            for (int i = 0; i < n && need > 0 && r[i][0] < p; i++) {
                long take = Math.min(r[i][1], need);
                cost += take * r[i][0];
                need -= take;
            }
            out.append(cost + need * p).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates.',
      },
    ],
    edgeCases: ['n = 1: just p.', 'Every bᵢ ≥ p: tell everyone directly, n · p.', 'Costs reach 10¹⁰: use long.'],
    related: ['cf-1440B', '/t/greedy', '/t/sorting'],
  },
  {
    id: 'cf-1831B',
    gist: 'Merge two arrays by repeatedly taking the front of either one. What is the longest block of equal values the merged array can contain?',
    example: 'a = 1 2 2 2 2, b = 2 1 1 1 1 → 5.',
    intuition:
      'A block of equal values v in the merged array is made of one run of v from a and one run of v from b, placed next to each other (you can pause one array while you take from the other). Runs from the same array cannot join, because the values between them come with them. So for each value v, take its longest run in a plus its longest run in b.',
    pattern: { name: 'Per-value best from each side', signals: ['Interleave two sequences keeping order', 'Longest block of equal values', 'Values are small (up to 2n)'] },
    dryRun: {
      input: 'a = 1 2 2 2 2, b = 2 1 1 1 1',
      steps: [
        { note: 'Longest runs in a.', state: '1: 1, 2: 4' },
        { note: 'Longest runs in b.', state: '1: 4, 2: 1' },
        { note: 'Add per value.', state: '1: 5, 2: 5' },
        { note: 'Answer.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every merge',
        idea: 'Choose which n of the 2n positions come from a, build c, and measure its longest run.',
        code: java`
int best(int[] a, int[] b) {
    int n = a.length, best = 0;
    for (int mask = 0; mask < 1 << (2 * n); mask++) {
        if (Integer.bitCount(mask) != n) continue;
        int[] c = new int[2 * n];
        for (int i = 0, ia = 0, ib = 0; i < 2 * n; i++)
            c[i] = (mask >> i & 1) == 1 ? a[ia++] : b[ib++];
        for (int i = 0, run = 0; i < 2 * n; i++) {
            run = i > 0 && c[i] == c[i - 1] ? run + 1 : 1;
            best = Math.max(best, run);
        }
    }
    return best;
}`,
        tc: 'O(4ⁿ · n)',
        sc: 'O(n)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Longest run per value in each array',
        idea: 'Count the longest run of each value in a and in b. Answer max over v of bestA[v] + bestB[v].',
        gain: 'Two linear scans and an array indexed by value.',
        code: java`
import java.io.*;

public class Main {
    static int[] runs(StreamTokenizer st, int n) throws IOException {
        int[] best = new int[2 * n + 1];
        int prev = -1, run = 0;
        for (int i = 0; i < n; i++) {
            st.nextToken(); int v = (int) st.nval;
            run = v == prev ? run + 1 : 1;
            prev = v;
            best[v] = Math.max(best[v], run);
        }
        return best;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int[] ra = runs(st, n), rb = runs(st, n);
            int ans = 0;
            for (int v = 1; v <= 2 * n; v++) ans = Math.max(ans, ra[v] + rb[v]);
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Values are at most 2n, so an array works as the map.',
      },
    ],
    edgeCases: ['A value that appears in only one array: just its longest run there.', 'Allocate the count array per test, sized by that test, to stay within memory.'],
    related: ['cf-1690D', '/t/arrays-hashing', '/t/two-pointers'],
  },
  {
    id: 'cf-1744C',
    gist: 'A traffic light repeats a colour string s. You see colour c but not where in the cycle you are. How long must you wait to be sure of reaching green?',
    example: 'c = r, s = rggry → 3.',
    intuition:
      'For every position where s shows c, find how far ahead the next g is, wrapping around. You must be safe in the worst case, so take the largest of those waits. Wrapping is easy if you look at s written twice: s + s. Walking it from the right, keep the index of the nearest g.',
    pattern: { name: 'Double the string for a cycle; next-occurrence from the right', signals: ['A repeating cycle', 'Distance to the next marker', 'Worst case over unknown start'] },
    dryRun: {
      input: 'c = y, s = yrrgy',
      steps: [
        { note: 'Doubled: yrrgyyrrgy.', state: '' },
        { note: 'y at 0: next g at 3.', state: 'wait 3' },
        { note: 'y at 4: next g at 8.', state: 'wait 4' },
        { note: 'Worst case.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk forward from each c',
        idea: 'For each position with colour c, step forward (mod n) until you hit g.',
        code: java`
int wait(String s, char c) {
    int n = s.length(), best = 0;
    for (int i = 0; i < n; i++) {
        if (s.charAt(i) != c) continue;
        int d = 0;
        while (s.charAt((i + d) % n) != 'g') d++;
        best = Math.max(best, d);
    }
    return best;
}`,
        tc: 'O(n²) in the worst case',
        sc: 'O(1)',
        why: 'A long stretch of c before a single g makes every walk long.',
      },
      {
        level: 'optimal',
        name: 'Next g on the doubled string',
        idea: 'Scan s + s from right to left keeping the last g seen. For each c in the first copy, wait = nextG − i.',
        gain: 'Each position is visited twice in total.',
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
            int n = Integer.parseInt(tk.nextToken());
            char c = tk.nextToken().charAt(0);
            String s = br.readLine().trim();
            if (c == 'g') { out.append(0).append('\n'); continue; }
            int best = 0, next = -1;
            for (int i = 2 * n - 1; i >= 0; i--) {
                char ch = s.charAt(i % n);
                if (ch == 'g') next = i;
                else if (i < n && ch == c) best = Math.max(best, next - i);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1) beyond the string',
        why: 'i % n reads the doubled string without building it.',
      },
    ],
    edgeCases: ['c = g: answer 0.', 'The only g comes before every c: the wait wraps around the end.', 'Read the colour as a separate token from n.'],
    related: ['cf-1690D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1715B',
    gist: 'Build n non-negative numbers with total s whose values of ⌊aᵢ / k⌋ add up to exactly b, or print −1.',
    example: 'n = 3, k = 6, b = 3, s = 19 → 0 0 19.',
    intuition:
      'The beauty b needs at least b·k of total, so s ≥ b·k. Each number can carry up to k − 1 extra without changing its floor, so s ≤ b·k + n·(k − 1). Inside that range, build it: put b·k into the last number plus up to k − 1 extra, then hand out the remaining extra, at most k − 1 to each other number.',
    pattern: { name: 'Find the reachable range, then construct greedily', signals: ['Construct an array with two exact totals', 'Floor division', 'Output −1 if impossible'] },
    dryRun: {
      input: 'n = 5, k = 4, b = 7, s = 38',
      steps: [
        { note: 'Range.', state: '28 ≤ 38 ≤ 28 + 5·3 = 43' },
        { note: 'Last = 28 + 3.', state: 'extra left 7' },
        { note: 'Give 3, 3, 1, 0.', state: '3 3 1 0 31' },
        { note: 'Check: floors 0+0+0+0+7.', state: 'b = 7, sum 38' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every array',
        idea: 'Enumerate every n-tuple with sum s and test the floors.',
        code: java`
long[] found;
boolean go(long[] a, int i, long left, long k, long b) {
    if (i == a.length - 1) {
        a[i] = left;
        long beauty = 0;
        for (long v : a) beauty += v / k;
        if (beauty == b) { found = a.clone(); return true; }
        return false;
    }
    for (long v = 0; v <= left; v++) { a[i] = v; if (go(a, i + 1, left - v, k, b)) return true; }
    return false;
}`,
        tc: 'O(sⁿ)',
        sc: 'O(n)',
        why: 's reaches 10¹⁸.',
      },
      {
        level: 'optimal',
        name: 'Check the range, fill the extras',
        idea: 'If s < bk or s > bk + n(k − 1), print −1. Otherwise put bk + min(extra, k − 1) last, and give min(extra, k − 1) to each of the others in turn.',
        gain: 'Linear time, and the bounds explain exactly when it is impossible.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String line = br.readLine();
            while (line.trim().isEmpty()) line = br.readLine();
            StringTokenizer tk = new StringTokenizer(line);
            int n = Integer.parseInt(tk.nextToken());
            long k = Long.parseLong(tk.nextToken());
            long b = Long.parseLong(tk.nextToken());
            long s = Long.parseLong(tk.nextToken());
            long bk = b * k;
            if (s < bk || s - bk > n * (k - 1)) { out.append(-1).append('\n'); continue; }
            long extra = s - bk;
            long[] a = new long[n];
            long give = Math.min(extra, k - 1);
            a[n - 1] = bk + give; extra -= give;
            for (int i = 0; i < n - 1; i++) { give = Math.min(extra, k - 1); a[i] = give; extra -= give; }
            for (int i = 0; i < n; i++) out.append(a[i]).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'b·k ≤ 10¹⁸ fits in a long, and n·(k − 1) ≤ 10¹⁴.',
      },
    ],
    edgeCases: ['k = 1: every number is its own floor, so s must equal b.', 'Compare s − bk with n(k − 1) instead of adding, to stay inside long range.', 'Any valid array is accepted, so yours can differ from the sample.'],
    related: ['cf-1471A', '/t/greedy'],
  },
];
