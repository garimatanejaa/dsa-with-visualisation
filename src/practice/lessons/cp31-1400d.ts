import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1400, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1400_D: Lesson[] = [
  {
    id: 'cf-1519C',
    gist: 'Each university sends its strongest students in teams of k, dropping the leftover. For every k from 1 to n, total the skill of all students sent.',
    example: 'One university with skills 9 9 7 7 6 5: k = 4 sends 9 9 7 7 = 32.',
    intuition:
      'For one university with s students sorted from strongest, team size k sends the top ⌊s / k⌋ · k of them, so its contribution is a prefix sum. A university with s students contributes nothing once k > s, so it only needs to be looked at for k = 1 … s. Adding over all universities, the total work is the sum of their sizes, which is n.',
    pattern: { name: 'Group, sort, prefix sums; loop only to each group size', signals: ['Answer needed for every k', 'Groups contribute nothing beyond their size', 'Take the best prefix of each group'] },
    dryRun: {
      input: 'u = 1 2 1 2 1 2 1, s = 6 8 3 1 5 1 5',
      steps: [
        { note: 'University 1 sorted: 6 5 5 3, prefix 6 11 16 19.', state: 'k = 1, 2, 3, 4 keeps 4, 4, 3, 4 → 19 19 16 19' },
        { note: 'University 2 sorted: 8 1 1, prefix 8 9 10.', state: 'k = 1, 2, 3 keeps 3, 2, 3 → 10 9 10' },
        { note: 'Add them up for k = 1 … 7.', state: '29 28 26 19 0 0 0' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Recompute every university for every k',
        idea: 'For each k, walk every university and sum its kept students.',
        code: java`
for (int k = 1; k <= n; k++) {
    long total = 0;
    for (List<Long> uni : groups) {
        int keep = uni.size() / k * k;
        for (int i = 0; i < keep; i++) total += uni.get(i);
    }
    ans[k] = total;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Prefix sums, k only up to the group size',
        idea: 'Sort each university descending, build prefix sums, and add pre[⌊s/k⌋·k] to ans[k] for k ≤ s.',
        gain: 'Total work is the sum of group sizes plus sorting.',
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
            int n = nextInt();
            int[] u = new int[n];
            long[] s = new long[n];
            int[] size = new int[n + 2];
            for (int i = 0; i < n; i++) { u[i] = nextInt(); size[u[i]]++; }
            for (int i = 0; i < n; i++) s[i] = nextInt();
            int[] start = new int[n + 2];
            for (int g = 1; g <= n; g++) start[g + 1] = start[g] + size[g];
            int[] fill = start.clone();
            long[] byUni = new long[n];
            for (int i = 0; i < n; i++) byUni[fill[u[i]]++] = s[i];
            long[] ans = new long[n + 1];
            for (int g = 1; g <= n; g++) {
                int lo = start[g], sz = size[g];
                if (sz == 0) continue;
                Arrays.sort(byUni, lo, lo + sz);
                long[] pre = new long[sz + 1];
                for (int i = 0; i < sz; i++) pre[i + 1] = pre[i] + byUni[lo + sz - 1 - i];
                for (int k = 1; k <= sz; k++) ans[k] += pre[sz / k * k];
            }
            StringBuilder line = new StringBuilder();
            for (int k = 1; k <= n; k++) line.append(ans[k]).append(' ');
            out.append(line.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting ascending and reading from the end gives the strongest first without a comparator on boxed values.',
      },
    ],
    edgeCases: ['k larger than every university: 0.', 'A university with one student only counts for k = 1.', 'Totals reach 2·10¹⁴, so use long.'],
    related: ['cses-1646', '/t/sorting', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1513B',
    gist: 'Count orderings of the array where, at every split, the AND of the left part equals the AND of the right part. Answer modulo 10⁹ + 7.',
    example: 'a = 0 2 0 3 0 → 36.',
    intuition:
      'Let A be the AND of the whole array. At the first split the left part is just the first element, so it must equal the AND of the rest, and then the first element ANDed with that is A, so the first element must be A itself. The same argument at the last split forces the last element to be A. Conversely, if both ends equal A, every prefix and every suffix already has AND exactly A, so all splits work. Count the c elements equal to A. Pick the first and last in c · (c − 1) ways and arrange the remaining n − 2 freely in (n − 2)! ways.',
    pattern: { name: 'Force the ends, count the middle freely', signals: ['Condition on every prefix and suffix', 'AND, OR or gcd of everything', 'Counting permutations modulo a prime'] },
    dryRun: {
      input: 'a = 0 2 0 3 0',
      steps: [
        { note: 'AND of all = 0.', state: 'A = 0' },
        { note: 'Elements equal to 0: three of them.', state: 'c = 3' },
        { note: 'Ends: 3 · 2 = 6 ways. Middle: 3! = 6.', state: '6 · 6' },
        { note: 'Total.', state: '36' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every permutation',
        idea: 'Generate each ordering and test all n − 1 splits.',
        code: java`
// for each permutation p: for every i, AND(p[0..i-1]) must equal AND(p[i..n-1]).`,
        tc: 'O(n! · n²)',
        sc: 'O(n)',
        why: 'Only feasible for n ≤ 8; handy to spot that both ends must be the global AND.',
      },
      {
        level: 'optimal',
        name: 'Count copies of the global AND',
        idea: 'Answer = c · (c − 1) · (n − 2)! modulo 10⁹ + 7, or 0 if c < 2.',
        gain: 'Linear time.',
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
        final long MOD = 1_000_000_007L;
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] a = new int[n];
            int all = -1;
            for (int i = 0; i < n; i++) { a[i] = nextInt(); all &= a[i]; }
            long c = 0;
            for (int x : a) if (x == all) c++;
            long ans = c * (c - 1) % MOD;
            for (int i = 1; i <= n - 2; i++) ans = ans * i % MOD;
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'When c < 2, c · (c − 1) is 0 by itself, so no special case is needed.',
      },
    ],
    edgeCases: ['All elements equal: every permutation works, n!.', 'Only one copy of the AND: 0.', 'n = 2: (n − 2)! = 1.'],
    related: ['/t/arrays-hashing', '/t/greedy'],
  },
  {
    id: 'cf-1475C',
    gist: 'Given k boy–girl pairs, count ways to choose two pairs that share neither the boy nor the girl.',
    example: 'Pairs (1,2) (1,3) (2,2) (3,4) → 4.',
    intuition:
      'Fix one pair (a, b). Among the other k − 1 pairs, the ones that clash with it either use boy a or use girl b. There are deg(a) − 1 others with boy a and deg(b) − 1 others with girl b, and no other pair uses both, since each pair appears once. So (a, b) can be matched with k − deg(a) − deg(b) + 1 pairs. Summing this over every pair counts each valid choice twice, so halve it.',
    pattern: { name: 'Count complements using degrees', signals: ['Count compatible pairs of items', 'Incompatibility comes from sharing an attribute', 'Divide by two for unordered pairs'] },
    dryRun: {
      input: 'Pairs (1,2) (1,3) (2,2) (3,4), k = 4',
      steps: [
        { note: 'Boy degrees: 1→2, 2→1, 3→1. Girl degrees: 2→2, 3→1, 4→1.', state: 'degrees' },
        { note: '(1,2): 4 − 2 − 2 + 1 = 1. (1,3): 4 − 2 − 1 + 1 = 2.', state: '3' },
        { note: '(2,2): 4 − 1 − 2 + 1 = 2. (3,4): 4 − 1 − 1 + 1 = 3.', state: '8' },
        { note: 'Each choice counted twice.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every two pairs',
        idea: 'Compare each pair with every later one.',
        code: java`
long count = 0;
for (int i = 0; i < k; i++)
    for (int j = i + 1; j < k; j++)
        if (boy[i] != boy[j] && girl[i] != girl[j]) count++;`,
        tc: 'O(k²)',
        sc: 'O(1)',
        why: 'k up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Degrees and a halved sum',
        idea: 'Count how often each boy and each girl appears, then add k − deg(a) − deg(b) + 1 per pair and divide by 2.',
        gain: 'Linear time.',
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
            int a = nextInt(), b = nextInt(), k = nextInt();
            int[] boy = new int[k], girl = new int[k];
            int[] degA = new int[a + 1], degB = new int[b + 1];
            for (int i = 0; i < k; i++) { boy[i] = nextInt(); degA[boy[i]]++; }
            for (int i = 0; i < k; i++) { girl[i] = nextInt(); degB[girl[i]]++; }
            long sum = 0;
            for (int i = 0; i < k; i++) sum += k - degA[boy[i]] - degB[girl[i]] + 1;
            out.append(sum / 2).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(a + b + k)',
        sc: 'O(a + b + k)',
        why: 'The sum reaches about 4·10¹⁰, so it must be a long.',
      },
    ],
    edgeCases: ['k = 1: no second pair, 0.', 'All pairs share one boy: 0.', 'Pairs never repeat, which is what makes the +1 correction exact.'],
    related: ['/t/arrays-hashing'],
  },
  {
    id: 'cf-1374D',
    gist: 'x starts at 0 and grows by 1 every move; once per index you may add the current x to aᵢ. Fewest moves to make every aᵢ divisible by k.',
    example: 'a = 1 2 1 3, k = 3 → 6.',
    intuition:
      'Element aᵢ needs to receive an x with x ≡ rᵢ (mod k), where rᵢ = (k − aᵢ mod k) mod k. Elements with rᵢ = 0 need nothing. If c elements need the same remainder r, they must use different x values r, r + k, r + 2k, …, so the last of them uses r + (c − 1)·k. The process has to run one move past the largest x used. So the answer is the largest r + (c − 1)·k + 1 over all remainders, or 0 if nothing needs fixing.',
    pattern: { name: 'Group by remainder, the busiest group decides', signals: ['Counter that only increases', 'Each target needs a value with a fixed remainder', 'Values can be used once'] },
    dryRun: {
      input: 'a = 1 2 1 3, k = 3',
      steps: [
        { note: 'Needs: 2, 1, 2, 0.', state: 'r = 2 1 2 0' },
        { note: 'Remainder 2 appears twice: uses x = 2 and 5.', state: '5 + 1 = 6' },
        { note: 'Remainder 1 once: x = 1.', state: '1 + 1 = 2' },
        { note: 'Largest wins.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate greedily',
        idea: 'Step x up and, at each x, use it on any unused element that it fixes.',
        code: java`
long x = 0;
int left = count of elements not divisible by k;
while (left > 0) {
    // if some unused i has (a[i] + x) % k == 0, use it and left--
    x++;
}
long moves = x;`,
        tc: 'O(answer · n)',
        sc: 'O(n)',
        why: 'The answer can reach about 2·10¹⁴ when k is large.',
      },
      {
        level: 'optimal',
        name: 'Count each needed remainder',
        idea: 'Hash map from remainder to count; answer = max of (count − 1)·k + r + 1.',
        gain: 'One pass and a hash map.',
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
            int n = nextInt();
            long k = nextInt();
            HashMap<Long, Integer> cnt = new HashMap<>();
            long best = 0;
            for (int i = 0; i < n; i++) {
                long a = nextInt();
                long r = (k - a % k) % k;
                if (r == 0) continue;
                int c = cnt.merge(r, 1, Integer::sum);
                best = Math.max(best, (c - 1) * k + r + 1);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Updating the best as each count grows avoids a second pass over the map.',
      },
    ],
    edgeCases: ['Everything already divisible: 0.', 'k = 1: every number is divisible, 0.', 'Many copies of one remainder dominate: use long for (c − 1) · k.'],
    related: ['/t/arrays-hashing', '/t/greedy'],
  },
];
