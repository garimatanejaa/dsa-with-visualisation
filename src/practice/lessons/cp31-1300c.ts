import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1300, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1300_C: Lesson[] = [
  {
    id: 'cf-1676G',
    gist: 'In a rooted tree with white and black vertices, count subtrees with as many white as black vertices.',
    example: 'A path B W B W B W B W rooted at the first vertex → 4.',
    intuition:
      'Score white as +1 and black as −1. A subtree is balanced when its total score is 0. Each subtree total is the vertex\'s own score plus its children\'s totals. Parents always have smaller numbers than their children here, so walking i from n down to 2 and adding each total into its parent finishes every child before its parent, with no recursion.',
    pattern: { name: 'Subtree sums bottom-up', signals: ['Property of every subtree', 'Parent index smaller than child', 'Counts combine by adding'] },
    dryRun: {
      input: 'n = 7, parents 1 1 2 3 3 5, colours W B B W W B W',
      steps: [
        { note: 'Scores: +1 −1 −1 +1 +1 −1 +1.', state: 'sub = scores' },
        { note: 'i = 7 → 5, i = 6 → 3, i = 5 → 3.', state: 'sub[5] = 2, sub[3] = 0' },
        { note: 'i = 4 → 2, i = 3 → 1, i = 2 → 1.', state: 'sub[2] = 0, sub[1] = 1' },
        { note: 'Zeros at vertices 2 and 3.', state: '2' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Recount every subtree',
        idea: 'For each vertex, walk its whole subtree and count colours.',
        code: java`
int count = 0;
for (int u = 1; u <= n; u++) if (total(u) == 0) count++;

int total(int u) {
    int s = color[u] == 'W' ? 1 : -1;
    for (int v : children[u]) s += total(v);
    return s;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'A long path recounts the same vertices again and again; deep recursion can also overflow the stack.',
      },
      {
        level: 'optimal',
        name: 'Push totals to the parent in reverse order',
        idea: 'Start with each vertex\'s score, then for i = n … 2 add sub[i] into sub[parent[i]]. Count zeros.',
        gain: 'Each vertex is added once; no recursion.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            int[] parent = new int[n + 1];
            StringTokenizer st = new StringTokenizer(br.readLine());
            for (int i = 2; i <= n; i++) parent[i] = Integer.parseInt(st.nextToken());
            String s = br.readLine().trim();
            int[] sub = new int[n + 1];
            for (int i = 1; i <= n; i++) sub[i] = s.charAt(i - 1) == 'W' ? 1 : -1;
            for (int i = n; i >= 2; i--) sub[parent[i]] += sub[i];
            int count = 0;
            for (int i = 1; i <= n; i++) if (sub[i] == 0) count++;
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Works because every parent index is smaller than its child.',
      },
    ],
    edgeCases: ['A leaf is never balanced on its own.', 'The whole tree counts as the root\'s subtree.', 'Odd-sized subtrees can never balance.'],
    related: ['cses-1674', '/t/trees'],
  },
  {
    id: 'cf-1669H',
    gist: 'You may turn on at most k bits across the array. Maximise the AND of all elements.',
    example: 'a = 2 1 1, k = 2 → 2.',
    intuition:
      'A higher bit is worth more than all lower bits together, so decide bits from the highest down. Bit j can be in the AND only if every element has it; the cost is the number of elements missing it. If that fits in what is left of k, pay it and keep the bit. Paying for a high bit never hurts lower bits, because the bits are independent.',
    pattern: { name: 'Greedy from the highest bit', signals: ['Maximise an AND or OR value', 'Budget of bit changes', 'Higher bit beats all lower ones'] },
    dryRun: {
      input: 'a = 3 1 3 1, k = 4',
      steps: [
        { note: 'Bit 30: all 4 elements lack it, cost 4 ≤ 4.', state: 'take, k = 0' },
        { note: 'Bits 29 … 1: costs 4 or 2, no budget left.', state: 'skip' },
        { note: 'Bit 0: every element has it, cost 0.', state: 'take' },
        { note: 'Answer 2³⁰ + 1.', state: '1073741825' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of operations',
        idea: 'Enumerate up to k (element, bit) choices and take the best AND.',
        code: java`
// for each set of at most k pairs (i, j): set bit j of a[i]
// best = max(best, AND of all)`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Only for checking tiny cases.',
      },
      {
        level: 'optimal',
        name: 'Bit by bit from 30 down to 0',
        idea: 'Count elements missing the bit; if that count is within k, subtract it and set the bit in the answer.',
        gain: '31 passes over the array.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken(); int n = (int) in.nval;
            in.nextToken(); long k = (long) in.nval;
            int[] have = new int[31];
            for (int i = 0; i < n; i++) {
                in.nextToken();
                long v = (long) in.nval;
                for (int b = 0; b < 31; b++) if ((v >> b & 1) == 1) have[b]++;
            }
            long ans = 0;
            for (int b = 30; b >= 0; b--) {
                long cost = n - have[b];
                if (cost <= k) { k -= cost; ans |= 1L << b; }
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(31 · n)',
        sc: 'O(1)',
        why: 'Counting bits once replaces scanning the array per bit.',
      },
    ],
    edgeCases: ['k = 0: the plain AND.', 'Bit 31 is not allowed; only bits 0 to 30.', 'Values below 2³¹ fit a double exactly, so StreamTokenizer is safe.'],
    related: ['cf-1420B', 'cf-1514B', '/t/greedy'],
  },
  {
    id: 'cf-1612C',
    gist: 'Messages carry 1, 2, …, k, …, 2, 1 emotes. You are banned the moment your running total reaches x. How many messages get posted?',
    example: 'k = 4, x = 7 → 4 messages (1 + 2 + 3 + 4 reaches 10 ≥ 7).',
    intuition:
      'The running total only grows, so "total after m messages ≥ x" is false for small m and true from some point on. Binary search that point. The total after m messages has a closed form: the triangle number for m ≤ k, and for m > k the full rising half plus the first m − k terms of the falling half.',
    pattern: { name: 'Binary search on a monotone running total', signals: ['First moment a sum reaches x', 'Counts up to 2·10⁹', 'Sum has a formula'] },
    dryRun: {
      input: 'k = 3, x = 7',
      steps: [
        { note: 'Totals: 1, 3, 6, 8, 9.', state: 'search m in [1, 5]' },
        { note: 'm = 3: 6 < 7.', state: 'go right' },
        { note: 'm = 4: 8 ≥ 7.', state: 'answer 4' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Add message by message',
        idea: 'Walk the 2k − 1 messages, stop when the total reaches x.',
        code: java`
long total = 0;
for (long m = 1; m <= 2 * k - 1; m++) {
    total += m <= k ? m : 2 * k - m;
    if (total >= x) return m;
}
return 2 * k - 1;`,
        tc: 'O(k)',
        sc: 'O(1)',
        why: 'k up to 10⁹ with 10⁴ tests.',
      },
      {
        level: 'optimal',
        name: 'Binary search with the closed-form total',
        idea: 'f(m) = m(m + 1)/2 for m ≤ k; otherwise k(k + 1)/2 + (k − 1)k/2 − (k − 1 − r)(k − r)/2 with r = m − k.',
        gain: 'About 31 evaluations per test.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static long k;

    static long total(long m) {
        if (m <= k) return m * (m + 1) / 2;
        long r = m - k;
        return k * (k + 1) / 2 + (k - 1) * k / 2 - (k - 1 - r) * (k - r) / 2;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            k = Long.parseLong(st.nextToken());
            long x = Long.parseLong(st.nextToken());
            long last = 2 * k - 1;
            if (total(last) < x) { out.append(last).append('\n'); continue; }
            long lo = 1, hi = last;
            while (lo < hi) {
                long mid = (lo + hi) / 2;
                if (total(mid) >= x) hi = mid; else lo = mid + 1;
            }
            out.append(lo).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(log k)',
        sc: 'O(1)',
        why: 'k² is about 10¹⁸, which still fits in long; x needs Long.parseLong.',
      },
    ],
    edgeCases: ['x larger than k²: never banned, print 2k − 1.', 'x = 1: banned on the first message.', 'k = 1: only one message.'],
    related: ['cf-1873E', '/t/binary-search'],
  },
  {
    id: 'cf-1601A',
    gist: 'An operation picks k elements and subtracts their AND from each. For which fixed k can the array reach all zeros?',
    example: 'a = 13 7 25 19 → k = 1 or 2.',
    intuition:
      'Look at one bit. The AND has that bit only when all k chosen elements have it, and subtracting it clears the bit in exactly those k elements. So the number of elements holding each bit can only drop by k at a time, and must reach 0: k must divide every bit\'s count. That is also enough, because we can clear bits one at a time in groups of k. So the valid k are the divisors of the gcd of all bit counts, and every k from 1 to n works when the array is already zero.',
    pattern: { name: 'Per-bit counts and their gcd', signals: ['Operation uses AND across chosen elements', 'Fixed group size', 'Find all valid sizes'] },
    dryRun: {
      input: 'a = 13 7 25 19',
      steps: [
        { note: 'Bit counts: bit 0 → 4, bit 1 → 2, bit 2 → 2, bit 3 → 2, bit 4 → 2.', state: 'gcd = 2' },
        { note: 'Divisors of 2 up to n.', state: '1 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search states for each k',
        idea: 'For each k, run BFS over arrays reachable by operations.',
        code: java`
// for k in 1..n: BFS from a over all choices of k indices
// k is valid if the zero array is reached`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'Only for very small arrays.',
      },
      {
        level: 'optimal',
        name: 'gcd of bit counts',
        idea: 'Count each of the 30 bits, take the gcd, and print every k ≤ n that divides it (gcd 0 means all k).',
        gain: 'The per-bit argument removes all search.',
        code: java`
import java.io.*;

public class Main {
    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            int[] bits = new int[30];
            for (int i = 0; i < n; i++) {
                in.nextToken();
                int v = (int) in.nval;
                for (int b = 0; b < 30; b++) if ((v >> b & 1) == 1) bits[b]++;
            }
            int g = 0;
            for (int c : bits) g = gcd(g, c);
            StringBuilder line = new StringBuilder();
            for (int k = 1; k <= n; k++)
                if (g % k == 0) line.append(k).append(' ');
            out.append(line.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(30 · n)',
        sc: 'O(1)',
        why: 'gcd(0, c) = c, so bits that appear nowhere do not restrict k, and g = 0 lets every k through.',
      },
    ],
    edgeCases: ['All zeros: every k from 1 to n.', 'k = 1 always works.', 'A single element: only k = 1, and it always works.'],
    related: ['cf-1669H', '/t/greedy'],
  },
];
