import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1300, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1300_B: Lesson[] = [
  {
    id: 'cf-1879C',
    gist: 'Delete characters from a binary string until no two neighbours are equal. Print the fewest deletions and how many ordered deletion sequences achieve it, modulo 998244353.',
    example: 's = 111 → 2 deletions, 6 sequences.',
    intuition:
      'Split the string into runs of equal characters. The final string keeps exactly one character from each run, so the fewest deletions is n minus the number of runs. Which character survives in a run of length L: L choices, independently for every run. Once we know which positions get deleted, they can be removed in any order, giving ops! orderings. Multiply the two.',
    pattern: { name: 'Runs, then count choices and orders', signals: ['Make a string alternating', 'Count optimal sequences of operations', 'Answer modulo a prime'] },
    dryRun: {
      input: 's = 10010',
      steps: [
        { note: 'Runs: 1 | 00 | 1 | 0.', state: '4 runs, n = 5' },
        { note: 'Deletions: 5 − 4.', state: '1' },
        { note: 'Choices: 1 · 2 · 1 · 1, orders: 1!.', state: '2 sequences' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every deletion sequence',
        idea: 'For d = 0, 1, …, enumerate all sequences of d indices and count those that leave an alternating string.',
        code: java`
// for d in 0..n: count sequences (i1, ..., id) of deletions that end alternating
// return the first d with a positive count`,
        tc: 'O(nᵈ · n)',
        sc: 'O(n)',
        why: 'Exponential; only useful for checking.',
      },
      {
        level: 'optimal',
        name: 'Product of run lengths times ops!',
        idea: 'Walk the runs, multiply their lengths, and multiply by the factorial of the deletion count.',
        gain: 'One pass over the string.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 998244353L;
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String s = br.readLine().trim();
            int n = s.length(), runs = 0;
            long ways = 1;
            for (int i = 0; i < n; ) {
                int j = i;
                while (j < n && s.charAt(j) == s.charAt(i)) j++;
                ways = ways * (j - i) % MOD;
                runs++;
                i = j;
            }
            int ops = n - runs;
            for (int k = 2; k <= ops; k++) ways = ways * k % MOD;
            out.append(ops).append(' ').append(ways).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Take the remainder after every multiplication.',
      },
    ],
    edgeCases: ['Already alternating: 0 1.', 'All the same character: n − 1 deletions, n · (n − 1)! = n! sequences.', 'Different positions count as different sequences even when the characters are equal.'],
    related: ['cf-1582C', '/t/greedy'],
  },
  {
    id: 'cf-1857D',
    gist: 'There is an edge u → v when aᵤ − aᵥ ≥ bᵤ − bᵥ. List every vertex that can reach all others.',
    example: 'a = 3 1 2 4, b = 4 3 2 1 → only vertex 4.',
    intuition:
      'Rearrange the edge rule: aᵤ − bᵤ ≥ aᵥ − bᵥ. Write dᵢ = aᵢ − bᵢ. Then u → v exists exactly when dᵤ ≥ dᵥ. A vertex with the largest d has a direct edge to everyone. A vertex with a smaller d can only reach vertices with d at most its own, so it can never reach a maximum. The strong vertices are exactly those with the maximum d.',
    pattern: { name: 'Rearrange the condition into one key', signals: ['Edges defined by an inequality on two arrays', 'Reachability from a vertex', 'Move terms so each side depends on one vertex'] },
    dryRun: {
      input: 'a = 1 2 4 1 2, b = 5 2 3 3 1',
      steps: [
        { note: 'd = a − b.', state: '−4 0 1 −2 1' },
        { note: 'Maximum is 1.', state: 'vertices 3 and 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build the graph and search from each vertex',
        idea: 'Add every edge that meets the rule, then run DFS from each vertex.',
        code: java`
// for u: for v: if a[u] - a[v] >= b[u] - b[v]: add u -> v
// for s: if dfs(s) reaches all n vertices: s is strong`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'The graph alone has up to n² edges.',
      },
      {
        level: 'optimal',
        name: 'Maximum of aᵢ − bᵢ',
        idea: 'Compute d, find the maximum, and print every index that reaches it.',
        gain: 'Reachability collapses into a comparison.',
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
            long[] d = new long[n];
            for (int i = 0; i < n; i++) { in.nextToken(); d[i] = (long) in.nval; }
            for (int i = 0; i < n; i++) { in.nextToken(); d[i] -= (long) in.nval; }
            long best = Long.MIN_VALUE;
            for (long v : d) best = Math.max(best, v);
            int count = 0;
            StringBuilder line = new StringBuilder();
            for (int i = 0; i < n; i++)
                if (d[i] == best) { count++; line.append(i + 1).append(' '); }
            out.append(count).append('\n').append(line.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'StreamTokenizer handles the minus sign; d fits in long.',
      },
    ],
    edgeCases: ['Ties for the maximum are all strong (they point at each other).', 'Negative values are allowed.', 'Print in increasing order, which a left-to-right scan does.'],
    related: ['cf-1433D', '/t/graphs'],
  },
  {
    id: 'cf-1794C',
    gist: 'For each prefix of a sorted array, find the longest subsequence with the highest value of (product of its elements) / d!.',
    example: 'a = 1 2 3 → 1 1 2.',
    intuition:
      'Write the score of a chosen subsequence as a product of terms sᵢ / i, after sorting it in decreasing order. Pick the largest elements first: the i-th largest is worth including exactly when it is at least i, since that term is ≥ 1. Including terms equal to 1 keeps the score and makes the subsequence longer, which is what the cost wants. So for prefix k the answer is the largest d with a[k − d + 1] ≥ d (the d largest values are the last d of the prefix). That condition is monotone in d, so binary search it.',
    pattern: { name: 'Greedy prefix of sorted values, then binary search', signals: ['Score is a product divided by a factorial', 'Array is already sorted', 'Answer needed for every prefix'] },
    dryRun: {
      input: 'a = 5 5 5 5 5',
      steps: [
        { note: 'Prefix 3: the 3 largest are 5 5 5; 5 ≥ 3.', state: 'd = 3' },
        { note: 'Prefix 5: d = 5 works since 5 ≥ 5.', state: 'd = 5' },
        { note: 'Costs.', state: '1 2 3 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subsequence of every prefix',
        idea: 'Compute each score with fractions and keep the longest best.',
        code: java`
// for k in 1..n: for each subset of a[1..k]: score = product / d!
// track the best score and the longest subset reaching it`,
        tc: 'O(2ⁿ · n²)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'better',
        name: 'Grow d one at a time per prefix',
        idea: 'For each prefix, increase d while a[k − d] ≥ d + 1.',
        code: java`
for (int k = 1; k <= n; k++) {
    int d = 0;
    while (d < k && a[k - d] >= d + 1) d++;
    print(d);
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Each prefix restarts from zero.',
        gain: 'Uses the greedy insight, so no subsets.',
      },
      {
        level: 'optimal',
        name: 'Binary search d per prefix',
        idea: 'For prefix k, find the largest d in [0, k] with a[k − d + 1] ≥ d.',
        gain: 'log n per prefix.',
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
            int[] a = new int[n + 1];
            for (int i = 1; i <= n; i++) { in.nextToken(); a[i] = (int) in.nval; }
            for (int k = 1; k <= n; k++) {
                int lo = 0, hi = k;
                while (lo < hi) {
                    int d = (lo + hi + 1) / 2;
                    if (a[k - d + 1] >= d) lo = d; else hi = d - 1;
                }
                out.append(lo).append(k == n ? '\n' : ' ');
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Larger d only makes a[k − d + 1] smaller and d bigger, so the test flips once.',
      },
    ],
    edgeCases: ['A prefix of all 1s: cost 1, since the single 1 keeps the score at 1.', 'The empty subsequence also scores 1, but a longer one wins the tie.', 'The answer never shrinks and grows by at most 1 per prefix, so a two-pointer version also works.'],
    related: ['cf-1873E', '/t/binary-search'],
  },
  {
    id: 'cf-1775B',
    gist: 'Each number is given by its set bits. Are there two different subsequences with the same OR?',
    example: 'c = {1, 2}, {2} → Yes: {1, 2} alone and both together.',
    intuition:
      'If some element has every one of its bits also present in another element, drop it from the full array: the OR stays the same, so the full array and the array without it form the pair. Conversely, if every element owns a bit that no other element has, each subsequence\'s OR tells you exactly which elements it contains, so all ORs are different. So count how often each bit appears and look for an element whose bits all have count ≥ 2.',
    pattern: { name: 'Remove one redundant element', signals: ['Two different subsets with equal OR or sum', 'Each element as a set of bits', 'Existence, not count'] },
    dryRun: {
      input: '{1, 5}, {2, 4}, {2, 3}',
      steps: [
        { note: 'Bit counts: 1 → 1, 5 → 1, 2 → 2, 4 → 1, 3 → 1.', state: '' },
        { note: 'Each element has a bit with count 1.', state: 'No' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All subsets',
        idea: 'Compute the OR of every subset and look for a repeat.',
        code: java`
// for mask in 0..2^n − 1: or = union of chosen bit sets
// if or seen before: Yes`,
        tc: 'O(2ⁿ · Σk)',
        sc: 'O(2ⁿ)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Bit counts and one check per element',
        idea: 'Count each bit across all elements, then test whether some element has only bits with count ≥ 2.',
        gain: 'Linear in the total number of listed bits.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int t = nextInt(in);
        int[] cnt = new int[200_001];
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(in);
            int[][] c = new int[n][];
            for (int i = 0; i < n; i++) {
                int k = nextInt(in);
                c[i] = new int[k];
                for (int j = 0; j < k; j++) { c[i][j] = nextInt(in); cnt[c[i][j]]++; }
            }
            boolean yes = false;
            for (int i = 0; i < n && !yes; i++) {
                boolean all = true;
                for (int p : c[i]) if (cnt[p] < 2) { all = false; break; }
                if (all) yes = true;
            }
            for (int[] row : c) for (int p : row) cnt[p] = 0;
            out.append(yes ? "Yes" : "No").append('\n');
        }
        System.out.print(out);
    }

    static int nextInt(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }
}`,
        tc: 'O(Σk)',
        sc: 'O(Σk + 2·10⁵)',
        why: 'Reset only the bits this test used, so 10⁵ small tests stay fast.',
      },
    ],
    edgeCases: ['n = 1: only one non-empty subsequence, No.', 'Two equal numbers: Yes.', 'Subsequences differ by indices, not values.'],
    related: ['cf-1420B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1703F',
    gist: 'Count pairs (i, j) with aᵢ < i < aⱼ < j.',
    example: 'a = 0 1000000000 2 → 1 pair.',
    intuition:
      'The chain splits into two independent tests plus a link. Call an index good if aᵢ < i. Both i and j must be good. The link is i < aⱼ. So for each good j, count good indices i that are smaller than aⱼ. A prefix count of good indices answers that in O(1).',
    pattern: { name: 'Split a chained inequality, then prefix counts', signals: ['Chain like aᵢ < i < aⱼ < j', 'Count pairs', 'Indices and values compared'] },
    dryRun: {
      input: 'a = 1 1 2 3 8 2 1 4',
      steps: [
        { note: 'Good indices (aᵢ < i): 2, 3, 4, 6, 7, 8.', state: 'pre: 0 1 2 3 3 4 5 6' },
        { note: 'j = 4 (a = 3): good i below 3 is index 2.', state: '1' },
        { note: 'j = 6 (a = 2): index 1 is not good.', state: '1' },
        { note: 'j = 8 (a = 4): good i below 4 are 2 and 3.', state: 'total 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Check the chain for every i and j.',
        code: java`
long count = 0;
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= n; j++)
        if (a[i] < i && i < a[j] && a[j] < j) count++;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Prefix count of good indices',
        idea: 'pre[x] = number of good indices ≤ x. For each good j, add pre[aⱼ − 1].',
        gain: 'Each j answered in O(1).',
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
            int[] pre = new int[n + 1];
            for (int i = 1; i <= n; i++) {
                in.nextToken();
                a[i] = (long) in.nval;
                pre[i] = pre[i - 1] + (a[i] < i ? 1 : 0);
            }
            long count = 0;
            for (int j = 1; j <= n; j++)
                if (a[j] < j && a[j] >= 1) count += pre[(int) a[j] - 1];
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'aⱼ < j keeps the prefix index in range; the count can reach about 2·10¹⁰.',
      },
    ],
    edgeCases: ['aⱼ = 0 or 1: no i fits, skip it.', 'Large aᵢ are never good.', 'i = j can never work, since i < aⱼ < j.'],
    related: ['cf-1520D', 'cses-1646', '/t/arrays-hashing'],
  },
];
