import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1400, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1400_A: Lesson[] = [
  {
    id: 'cf-1931E',
    gist: 'Anna reverses one number per turn, Sasha glues two numbers together. When one number is left, Sasha wins if it has more than m digits. Who wins with best play?',
    example: 'a = 14 2, m = 2 → Sasha: whatever Anna does, Sasha glues into a 3-digit number.',
    intuition:
      'Gluing never changes the total number of digits, so the only thing that matters is how many digits survive to the end. Digits can only disappear one way: reversing a number with trailing zeros drops those zeros (1580 becomes 851). Anna wants to delete as many zeros as possible. Sasha protects zeros by gluing a number with trailing zeros in front of another number, so the zeros end up in the middle where a reversal can never remove them. So it becomes a draft: Anna takes the number with the most trailing zeros and strips it, Sasha then saves the next biggest block, Anna strips the next, and so on. Sort the trailing-zero counts from largest to smallest; Anna removes the 1st, 3rd, 5th and so on. Sasha wins if the digits left are at least m + 1.',
    pattern: { name: 'Game reduced to a greedy draft', signals: ['Two players alternate', 'One move removes value, the other protects it', 'Only a total survives to the end'] },
    dryRun: {
      input: 'a = 5000 123 30 4, m = 5',
      steps: [
        { note: 'Digits: 4 + 3 + 2 + 1 = 10.', state: 'total 10' },
        { note: 'Trailing zeros: 3, 0, 1, 0. Sorted: 3 1 0 0.', state: 'zeros 3 1 0 0' },
        { note: 'Anna removes the 1st and 3rd: 3 + 0.', state: 'removed 3' },
        { note: 'Sasha saves the 1 zero of 30.', state: 'left 7' },
        { note: '7 ≥ m + 1 = 6.', state: 'Sasha' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Full game search',
        idea: 'Try every reversal and every ordered pair to glue, with memoised win and loss states.',
        code: java`
// win(state, annaToMove): Anna tries every reversal, Sasha every ordered gluing.
// The state space explodes beyond 4 or 5 numbers.`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'n up to 2·10⁵. Still useful to test the greedy on tiny inputs.',
      },
      {
        level: 'optimal',
        name: 'Count digits, sort trailing zeros',
        idea: 'Total digits minus the trailing-zero blocks at positions 1, 3, 5 … in descending order.',
        gain: 'The whole game collapses to one sort.',
        code: java`
import java.io.*;
import java.util.*;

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
            int n = nextInt(), m = nextInt();
            int[] zeros = new int[n];
            long digits = 0;
            for (int i = 0; i < n; i++) {
                int x = nextInt();
                while (x % 10 == 0) { zeros[i]++; x /= 10; }
                digits += zeros[i] + String.valueOf(x).length();
            }
            Arrays.sort(zeros);
            for (int i = n - 1; i >= 0; i -= 2) digits -= zeros[i];
            out.append(digits >= m + 1L ? "Sasha" : "Anna").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting ascending and walking from the end picks the largest, third largest and so on for Anna.',
      },
    ],
    edgeCases: ['m = 0: any final number is at least 1 = 10⁰, so Sasha always wins.', 'n = 1: Anna reverses once and the game ends.', 'Numbers with no trailing zeros keep every digit.'],
    related: ['/t/greedy', '/t/sorting'],
  },
  {
    id: 'cf-1904C',
    gist: 'Exactly k times, append |aᵢ − aⱼ| for some pair. Make the smallest element of the final array as small as possible.',
    example: 'a = 3 9 7 15 1, k = 2 → 1.',
    intuition:
      'With three or more moves the answer is always 0: make some difference d, make the same difference d again from the same pair, then subtract those two copies. So only k = 1 and k = 2 need thought. With one move, the best new value is the smallest gap between two elements, which after sorting is the smallest gap between neighbours. With two moves, the second difference can involve the first one. For every pair (i, j) make v = aᵢ − aⱼ, then find the element closest to v with binary search; |v − closest| is a candidate. Also keep the original minimum and the k = 1 answer.',
    pattern: { name: 'Small-k case split plus binary search for closest value', signals: ['k can be huge but the answer saturates quickly', 'Differences of differences', 'Sum of n² is bounded'] },
    dryRun: {
      input: 'a = 42 47 50 54 62 79, k = 2',
      steps: [
        { note: 'Sorted already. Neighbour gaps: 5 3 4 8 17, smallest 3.', state: 'best 3' },
        { note: 'Pair 79 − 42 = 37: closest elements are 42 (gap 5).', state: 'best 3' },
        { note: 'Pair 50 − 47 = 3: closest is 42, gap 39.', state: 'best 3' },
        { note: 'No pair difference lands nearer than 3 to an element.', state: 'answer 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every sequence of moves',
        idea: 'Recursively append every possible difference k times and track the minimum.',
        code: java`
static void go(List<Long> arr, int k) {
    if (k == 0) { best = Math.min(best, Collections.min(arr)); return; }
    for (int i = 0; i < arr.size(); i++)
        for (int j = i + 1; j < arr.size(); j++) {
            arr.add(Math.abs(arr.get(i) - arr.get(j)));
            go(arr, k - 1);
            arr.remove(arr.size() - 1);
        }
}`,
        tc: 'O(n^(2k))',
        sc: 'O(k)',
        why: 'k up to 10⁹. Useful to discover that k ≥ 3 always gives 0.',
      },
      {
        level: 'better',
        name: 'Case split, scan for the closest value',
        idea: 'Answer 0 for k ≥ 3. For k = 2, compare each pair difference with every element.',
        gain: 'The huge k disappears.',
        code: java`
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++) {
        long v = a[i] - a[j];
        for (int p = 0; p < n; p++) ans = Math.min(ans, Math.abs(a[p] - v));
    }`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: 'n² is 4·10⁶, so n³ is far too slow.',
      },
      {
        level: 'optimal',
        name: 'Sort, then binary search per pair',
        idea: 'On the sorted array, the closest element to v sits at the lower-bound position or just before it.',
        gain: 'The inner scan becomes O(log n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st;
        StringBuilder out = new StringBuilder();
        String line;
        StringBuilder all = new StringBuilder();
        while ((line = br.readLine()) != null) all.append(line).append(' ');
        st = new StringTokenizer(all.toString());
        int t = Integer.parseInt(st.nextToken());
        while (t-- > 0) {
            int n = Integer.parseInt(st.nextToken());
            long k = Long.parseLong(st.nextToken());
            long[] a = new long[n];
            for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
            if (k >= 3) { out.append(0).append('\n'); continue; }
            Arrays.sort(a);
            long ans = a[0];
            for (int i = 0; i + 1 < n; i++) ans = Math.min(ans, a[i + 1] - a[i]);
            if (k == 2) {
                for (int i = 0; i < n; i++)
                    for (int j = 0; j < i; j++) {
                        long v = a[i] - a[j];
                        int lo = 0, hi = n;
                        while (lo < hi) {
                            int mid = (lo + hi) >>> 1;
                            if (a[mid] < v) lo = mid + 1; else hi = mid;
                        }
                        if (lo < n) ans = Math.min(ans, a[lo] - v);
                        if (lo > 0) ans = Math.min(ans, v - a[lo - 1]);
                    }
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n² log n)',
        sc: 'O(n)',
        why: 'Values reach 10¹⁸, so read them with Long.parseLong.',
      },
    ],
    edgeCases: ['k ≥ 3 prints 0 without reading further logic.', 'Equal elements give a difference of 0 even for k = 1.', 'The original minimum can beat every difference, so start from it.'],
    related: ['cf-1612C', '/t/binary-search', '/t/sorting'],
  },
  {
    id: 'cf-1878E',
    gist: 'For each query (l, k), find the largest r such that the bitwise AND of a[l..r] is at least k, or −1.',
    example: 'a = 15 14 17 42 34, query (1, 7) → 2, since 15 & 14 = 14 but adding 17 drops it to 0.',
    intuition:
      'AND can only lose bits as the range grows, so f(l, r) never increases with r. That monotone shape means "the last r where f(l, r) ≥ k" can be found with binary search. Each check needs the AND of a range fast. AND is idempotent (x & x = x), so a sparse table answers any range by overlapping two power-of-two blocks in O(1).',
    pattern: { name: 'Monotone range operation plus sparse table', signals: ['Range AND, OR, gcd, min or max', 'Value only shrinks as the range grows', 'Many queries'] },
    dryRun: {
      input: 'a = 7 5 3 1 7, query (2, 3)',
      steps: [
        { note: 'a₂ = 5 ≥ 3, so r = 2 works.', state: 'lo 2' },
        { note: 'f(2, 3) = 5 & 3 = 1 < 3.', state: 'hi 2' },
        { note: 'Binary search settles at r = 2.', state: 'answer 2' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Extend r one by one',
        idea: 'Keep a running AND from l and remember the last r where it was at least k.',
        code: java`
int best = -1, v = -1;
for (int r = l; r < n; r++) {
    v &= a[r];
    if (v >= k) best = r + 1;
    else break;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: 'With 2·10⁵ queries this is 4·10¹⁰ steps in the worst case.',
      },
      {
        level: 'optimal',
        name: 'Sparse table and binary search',
        idea: 'Build sp[j][i] = AND of a[i .. i + 2ʲ − 1]. A range query overlaps two blocks. Binary search the largest r with f(l, r) ≥ k.',
        gain: 'Each query costs O(log n).',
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
            int n = nextInt();
            int[] lg = new int[n + 1];
            for (int i = 2; i <= n; i++) lg[i] = lg[i / 2] + 1;
            int[][] sp = new int[lg[n] + 1][n];
            for (int i = 0; i < n; i++) sp[0][i] = nextInt();
            for (int j = 1; j <= lg[n]; j++)
                for (int i = 0; i + (1 << j) <= n; i++)
                    sp[j][i] = sp[j - 1][i] & sp[j - 1][i + (1 << (j - 1))];
            int q = nextInt();
            StringBuilder line = new StringBuilder();
            while (q-- > 0) {
                int l = nextInt() - 1, k = nextInt();
                int ans = -1;
                if (sp[0][l] >= k) {
                    int lo = l, hi = n - 1;
                    while (lo < hi) {
                        int mid = (lo + hi + 1) >>> 1;
                        int j = lg[mid - l + 1];
                        int v = sp[j][l] & sp[j][mid - (1 << j) + 1];
                        if (v >= k) lo = mid; else hi = mid - 1;
                    }
                    ans = lo + 1;
                }
                line.append(ans).append(' ');
            }
            out.append(line.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n + q log n)',
        sc: 'O(n log n)',
        why: 'Overlapping blocks are safe only because AND is idempotent; a sum would double count.',
      },
    ],
    edgeCases: ['aₗ < k: answer −1 straight away.', 'r = l is always allowed, so the answer is never below l when aₗ ≥ k.', 'Several test cases: rebuild the table each time.'],
    related: ['cf-1612C', '/t/binary-search'],
  },
  {
    id: 'cf-1837D',
    gist: 'Colour each bracket so that every colour forms a regular sequence or the reverse of one. Use the fewest colours, or print −1.',
    example: 's = ))(( → 1 colour: reversed it reads (()), which is regular.',
    intuition:
      'Track the balance: +1 for "(" and −1 for ")". If the counts differ, no colouring works, since each colour needs equal counts. If the balance never goes below 0, the string is regular; if it never goes above 0, its reverse is regular. Either way one colour is enough. Otherwise split the string into stretches where the balance is above zero and stretches where it is below zero. Every "above" stretch is a regular piece and every "below" stretch is a reversed regular piece, so two colours always work: one for the positive stretches, one for the negative ones.',
    pattern: { name: 'Prefix balance sign', signals: ['Bracket sequences', 'Regular or reversed regular', 'Split into as few groups as possible'] },
    dryRun: {
      input: 's = ((())))(',
      steps: [
        { note: 'Balances after each char: 1 2 3 2 1 0 −1 0.', state: 'counts equal' },
        { note: 'Balance goes both above and below 0.', state: 'k = 2' },
        { note: 'First six chars sit in the positive stretch.', state: '1 1 1 1 1 1' },
        { note: 'The last two sit in the negative stretch: ")(" reversed is "()".', state: '1 1 1 1 1 1 2 2' },
      ],
    },
    viz: 'nge',
    approaches: [
      {
        level: 'brute',
        name: 'Try every colouring',
        idea: 'For k = 1 and 2, try every assignment and test each colour.',
        code: java`
for (int mask = 0; mask < (1 << n); mask++) {
    // colour i is 1 + ((mask >> i) & 1); check both subsequences
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Colour by the sign of the balance',
        idea: 'A bracket gets colour 1 if the balance before or after it is positive, otherwise colour 2.',
        gain: 'One pass, and it also proves the answer is at most 2.',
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
            int[] col = new int[n];
            int bal = 0;
            boolean pos = false, neg = false;
            for (int i = 0; i < n; i++) {
                int nb = bal + (s.charAt(i) == '(' ? 1 : -1);
                col[i] = (bal > 0 || nb > 0) ? 1 : 2;
                if (nb > 0) pos = true;
                if (nb < 0) neg = true;
                bal = nb;
            }
            if (bal != 0) { out.append(-1).append('\n'); continue; }
            boolean one = !(pos && neg);
            out.append(one ? 1 : 2).append('\n');
            StringBuilder line = new StringBuilder();
            for (int i = 0; i < n; i++) line.append(one ? 1 : col[i]).append(' ');
            out.append(line.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each positive stretch starts and ends at balance 0, so it is regular on its own; the same holds in reverse for negative stretches.',
      },
    ],
    edgeCases: ['Unequal counts: print −1.', 'A string like ))(( needs only one colour, because its reverse is regular.', 'Any optimal colouring is accepted.'],
    related: ['/t/stacks-queues', '/t/greedy'],
  },
];
