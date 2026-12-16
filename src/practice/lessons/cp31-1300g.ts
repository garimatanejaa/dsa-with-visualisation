import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1300, seventh batch. Statements read on Codeforces; all text is our own. */
export const CP31_1300_G: Lesson[] = [
  {
    id: 'cf-1077C',
    gist: 'An array is good if one element equals the sum of all the others. List every index whose removal leaves a good array.',
    example: 'a = 8 3 5 2 → indices 1 and 4.',
    intuition:
      'After removing aⱼ, the rest sums to R = S − aⱼ. The array is good when some element x equals R − x, that is 2x = R. Since every value is positive, that element must be the largest remaining one. So check whether twice the largest remaining value equals R. The largest remaining value is the overall maximum, unless we removed the maximum itself, in which case it is the second largest.',
    pattern: { name: 'Total sum plus top-two maximum', signals: ['Remove one element and test a condition', 'Element equals the sum of the rest', 'All values positive'] },
    dryRun: {
      input: 'a = 2 5 1 2 2, S = 12',
      steps: [
        { note: 'Max 5 at index 2, second max 2.', state: '' },
        { note: 'Remove index 1: R = 10, max 5, 2 · 5 = 10.', state: 'nice' },
        { note: 'Remove index 2: R = 7, max 2.', state: 'not nice' },
        { note: 'Indices 4 and 5 behave like index 1.', state: '1 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Rebuild and scan for each removal',
        idea: 'For each j, sum the rest and look for an element with 2x = R.',
        code: java`
for (int j = 0; j < n; j++) {
    long r = 0;
    for (int i = 0; i < n; i++) if (i != j) r += a[i];
    for (int i = 0; i < n; i++) if (i != j && 2L * a[i] == r) { nice.add(j + 1); break; }
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n up to 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Total, maximum and second maximum',
        idea: 'Precompute S, the index of the maximum and the second largest value; each j is then an O(1) check.',
        gain: 'One pass to prepare, one pass to answer.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        long[] a = new long[n];
        long sum = 0;
        int top = 0;
        for (int i = 0; i < n; i++) {
            in.nextToken();
            a[i] = (long) in.nval;
            sum += a[i];
            if (a[i] > a[top]) top = i;
        }
        long second = 0;
        for (int i = 0; i < n; i++) if (i != top) second = Math.max(second, a[i]);
        StringBuilder line = new StringBuilder();
        int k = 0;
        for (int j = 0; j < n; j++) {
            long rest = sum - a[j];
            long max = j == top ? second : a[top];
            if (2 * max == rest) { k++; line.append(j + 1).append(' '); }
        }
        System.out.println(k);
        System.out.println(line.toString().trim());
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Sums reach 2·10¹¹, so keep them in long.',
      },
    ],
    edgeCases: ['Several copies of the maximum: removing one still leaves another.', 'No nice index: print 0 and an empty line.', 'Any order of indices is accepted.'],
    related: ['cf-1285B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-862B',
    gist: 'Add as many edges as possible to a tree while keeping the graph bipartite and simple.',
    example: 'A path of 5 nodes → 2 edges.',
    intuition:
      'A tree splits into two colour classes in exactly one way (up to swapping), by colouring levels alternately. A bipartite graph on that split can have at most c₀ · c₁ edges, one between every pair of opposite colours. The tree already uses n − 1 of them, so the answer is c₀ · c₁ − (n − 1).',
    pattern: { name: 'Two-colour the tree, count the cross pairs', signals: ['Tree or bipartite graph', 'Maximum edges under a constraint', 'Colour classes decide everything'] },
    dryRun: {
      input: 'path 1-2-3-4-5',
      steps: [
        { note: 'Colours: 1, 3, 5 → 0; 2, 4 → 1.', state: 'c₀ = 3, c₁ = 2' },
        { note: 'Possible cross edges: 3 · 2 = 6.', state: 'tree uses 4' },
        { note: 'Add.', state: '2' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Check every missing pair',
        idea: 'Colour the tree, then loop over all pairs and count those with different colours and no edge yet.',
        code: java`
long add = 0;
for (int u = 1; u <= n; u++)
    for (int v = u + 1; v <= n; v++)
        if (color[u] != color[v] && !hasEdge(u, v)) add++;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'c₀ · c₁ − (n − 1)',
        idea: 'Colour with an iterative DFS, count the classes, and use the formula.',
        gain: 'Linear time, no pair loop.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n];
        Arrays.fill(head, -1);
        int e = 0;
        for (int i = 0; i < n - 1; i++) {
            in.nextToken(); int u = (int) in.nval;
            in.nextToken(); int v = (int) in.nval;
            to[e] = v; nxt[e] = head[u]; head[u] = e++;
            to[e] = u; nxt[e] = head[v]; head[v] = e++;
        }
        int[] color = new int[n + 1];
        Arrays.fill(color, -1);
        color[1] = 0;
        int[] stack = new int[n];
        int top = 0;
        stack[top++] = 1;
        long c0 = 0;
        while (top > 0) {
            int u = stack[--top];
            if (color[u] == 0) c0++;
            for (int x = head[u]; x != -1; x = nxt[x])
                if (color[to[x]] < 0) { color[to[x]] = color[u] ^ 1; stack[top++] = to[x]; }
        }
        long c1 = n - c0;
        System.out.println(c0 * c1 - (n - 1));
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'c₀ · c₁ reaches 2.5·10⁹, so use long; the explicit stack avoids deep recursion on a path.',
      },
    ],
    edgeCases: ['n = 1: no edges at all, answer 0.', 'A star: every leaf already joins the centre, answer 0.', 'Edges within one colour would break bipartiteness.'],
    related: ['cses-1668', '/t/graphs', '/t/trees'],
  },
  {
    id: 'cf-808B',
    gist: 'Average the totals of every window of k consecutive days.',
    example: 'k = 2, a = 3 4 7 → (7 + 11) / 2 = 9.',
    intuition:
      'Slide a window: add the new day and drop the old one, so each window total costs O(1). Add all the window totals and divide by n − k + 1.',
    pattern: { name: 'Fixed-size sliding window sum', signals: ['Every block of k consecutive values', 'Sum or average over windows', 'n up to 2·10⁵'] },
    dryRun: {
      input: 'k = 2, a = 3 4 7',
      steps: [
        { note: 'First window 3 4.', state: '7' },
        { note: 'Slide: + 7 − 3.', state: '11' },
        { note: 'Average of 2 windows.', state: '9.0000000000' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Sum each window from scratch',
        idea: 'For every start, add k values.',
        code: java`
long total = 0;
for (int s = 0; s + k <= n; s++)
    for (int i = s; i < s + k; i++) total += a[i];`,
        tc: 'O(n · k)',
        sc: 'O(1)',
        why: 'Up to 10¹⁰ additions when k is about n/2.',
      },
      {
        level: 'optimal',
        name: 'Sliding window',
        idea: 'Keep the current window sum, update it per step, and add it to a running total.',
        gain: 'O(1) per window.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        long window = 0;
        for (int i = 0; i < k; i++) window += a[i];
        long total = window;
        for (int i = k; i < n; i++) {
            window += a[i] - a[i - k];
            total += window;
        }
        double avg = (double) total / (n - k + 1);
        System.out.println(String.format(Locale.US, "%.10f", avg));
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The total can reach about 10¹⁵, so keep it in long and divide once at the end; Locale.US forces a dot as the decimal mark.',
      },
    ],
    edgeCases: ['k = n: one window, the whole sum.', 'k = 1: the plain average.', 'Print enough decimals for the 10⁻⁶ tolerance.'],
    related: ['cf-1692E', '/t/sliding-window'],
  },
  {
    id: 'cf-665C',
    gist: 'Change as few letters as possible so that no two neighbours are equal.',
    example: 'caaab → cabab.',
    intuition:
      'Inside a run of equal letters of length L, at least ⌊L / 2⌋ letters must change, and changing every second one achieves that. So walk left to right: whenever a letter equals the one before it, replace it with a letter different from both its left neighbour and its right neighbour. Three candidate letters (a, b, c) are always enough.',
    pattern: { name: 'Greedy fix-on-conflict while scanning', signals: ['No two equal neighbours', 'Fewest changes', 'Any valid answer accepted'] },
    dryRun: {
      input: 'caaab',
      steps: [
        { note: 'Position 3 (a) equals position 2 (a); its right neighbour is a.', state: 'change it to b' },
        { note: 'Position 4 (a) now differs from b on its left.', state: 'keep' },
        { note: 'Result.', state: 'cabab, 1 change' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DP over 26 letters',
        idea: 'dp[i][c] = fewest changes for the first i letters ending in c; rebuild the string from the table.',
        code: java`
// dp[i][c] = (s[i] != c ? 1 : 0) + min over p != c of dp[i-1][p]
// trace back to build the answer`,
        tc: 'O(26² · n)',
        sc: 'O(26 · n)',
        why: 'Correct and still fast, but much more code than the greedy.',
      },
      {
        level: 'optimal',
        name: 'Greedy replacement',
        idea: 'For i from 1, if s[i] = s[i − 1], set s[i] to the first of a, b, c that differs from s[i − 1] and s[i + 1].',
        gain: 'One pass and three candidate letters.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        int n = s.length;
        for (int i = 1; i < n; i++) {
            if (s[i] != s[i - 1]) continue;
            char next = i + 1 < n ? s[i + 1] : 0;
            for (char c = 'a'; c <= 'c'; c++)
                if (c != s[i - 1] && c != next) { s[i] = c; break; }
        }
        System.out.println(new String(s));
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Avoiding the right neighbour too stops the change from creating a new conflict.',
      },
    ],
    edgeCases: ['Already simple: unchanged.', 'Changing the second letter of each pair is optimal for every run.', 'Any valid minimal answer is accepted, so it can differ from the sample.'],
    related: ['cf-1879C', '/t/greedy'],
  },
];
