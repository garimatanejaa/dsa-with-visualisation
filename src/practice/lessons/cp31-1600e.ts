import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1600, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1600_E: Lesson[] = [
  {
    id: 'cf-1498C',
    gist: 'A particle of decay age k is shot through n planes. Each plane lets it pass and also sends a copy of age k − 1 the other way; a copy of age 1 makes no copies. Count all particles, mod 10⁹ + 7.',
    example: 'n = 2, k = 3 → 4 particles.',
    intuition:
      'Every particle behaves the same way given just two facts: its age and how many planes are still in front of it (the rest are behind). So define dp[k][a] = particles produced by one particle of age k with a planes ahead, counting itself. When it crosses the nearest plane it leaves a copy going backwards. That copy has age k − 1, and the planes in front of the copy are exactly the n − a planes that were behind the original. The original carries on with a − 1 planes ahead. So dp[k][a] = dp[k][a − 1] + dp[k − 1][n − a].',
    pattern: { name: 'Count by state, not by simulation', signals: ['Objects that split or copy themselves', 'The count explodes but the kinds of object are few', 'Answer asked modulo a prime'] },
    dryRun: {
      input: 'n = 2, k = 3',
      steps: [
        { note: 'Base cases: age 1 never copies, so dp[1][a] = 1. No planes ahead also means dp[k][0] = 1.', state: 'dp[1][*] = 1, dp[*][0] = 1' },
        { note: 'Age 2: dp[2][1] = dp[2][0] + dp[1][1] = 2. dp[2][2] = dp[2][1] + dp[1][0] = 3.', state: 'dp[2] = 1 2 3' },
        { note: 'Age 3: dp[3][1] = dp[3][0] + dp[2][1] = 1 + 2 = 3.', state: 'dp[3][1] = 3' },
        { note: 'dp[3][2] = dp[3][1] + dp[2][0] = 3 + 1 = 4.', state: 'answer 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every particle',
        idea: 'Keep a stack of (position, direction, age) and push each copy as it is made.',
        code: java`
// pop (gap, dir, age); count it; for every plane it crosses, if age > 1 push the copy going the other way`,
        tc: 'Proportional to the answer, which is exponential',
        sc: 'Same',
        why: 'For n = 500, k = 250 the count is astronomically large.',
      },
      {
        level: 'better',
        name: 'Memoised recursion',
        idea: 'f(age, ahead) = 1 + Σ over the planes ahead of f(age − 1, planes behind that plane). Cache it.',
        gain: 'Only n · k different states.',
        code: java`
// f(k, a) = 1 + sum over j = 1..a of f(k - 1, n - a + j - 1)`,
        tc: 'O(n² · k)',
        sc: 'O(n · k)',
        why: 'The inner sum repeats work: f(k, a) already contains f(k, a − 1).',
      },
      {
        level: 'optimal',
        name: 'Peel off the nearest plane',
        idea: 'dp[k][a] = dp[k][a − 1] + dp[k − 1][n − a], filled age by age.',
        gain: 'Each state costs O(1).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        final int MOD = 1_000_000_007;
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
            int[][] dp = new int[k + 1][n + 1];
            for (int age = 1; age <= k; age++) {
                for (int a = 0; a <= n; a++) {
                    if (age == 1 || a == 0) dp[age][a] = 1;
                    else dp[age][a] = (dp[age][a - 1] + dp[age - 1][n - a]) % MOD;
                }
            }
            out.append(dp[k][n]).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n · k) per test',
        sc: 'O(n · k)',
        why: 'n · k ≤ 10⁶ over all tests.',
      },
    ],
    edgeCases: ['k = 1: the particle never copies, answer 1.', 'n = 1: each age that is above 1 adds one more particle, so the answer is 2 when k ≥ 2.', 'Take the modulo on every addition.'],
    related: ['cf-1336A', '/t/dynamic-programming'],
  },
  {
    id: 'cf-1336A',
    gist: 'Tree rooted at city 1. Make exactly k cities industrial; each industrial city earns the number of tourism cities on its path to the root. Maximise the total.',
    example: 'The sample tree with 7 cities and k = 4 → 7.',
    intuition:
      'Turning v industrial gains its depth (the cities above it would count if they stay tourism). But it also hurts: every industrial city below v loses v from its path. An exchange argument shows that in an optimal answer, if v is industrial then its whole subtree is too, because a child is always at least as good. So v costs exactly size(v) − 1 (one for each descendant that now loses it). Each city has a fixed value depth(v) − (size(v) − 1), and we take the k largest.',
    pattern: { name: 'Give each item a net value, then sort', signals: ['Choose exactly k items', 'An item’s gain is cancelled by items below it', 'Deeper choices dominate shallower ones'] },
    dryRun: {
      input: 'Edges 1–2, 1–3, 1–4, 3–5, 3–6, 4–7; k = 4',
      steps: [
        { note: 'Depths (root 0): 1:0, 2:1, 3:1, 4:1, 5:2, 6:2, 7:2.', state: 'depth' },
        { note: 'Subtree sizes: 1:7, 2:1, 3:3, 4:2, 5:1, 6:1, 7:1.', state: 'size' },
        { note: 'Values depth − (size − 1): 1:−6, 2:1, 3:−1, 4:0, 5:2, 6:2, 7:2.', state: 'values' },
        { note: 'Top four: 2 + 2 + 2 + 1 = 7.', state: 'answer 7' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of k cities',
        idea: 'For each subset, walk every industrial city up to the root and count tourism cities.',
        code: java`
// for each k-subset S: total += count of non-S nodes on path(v, root) for v in S`,
        tc: 'O(C(n, k) · n²)',
        sc: 'O(n)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Greedy by depth with recounts',
        idea: 'Repeatedly add the city with the best current gain, recomputing gains after each pick.',
        gain: 'Polynomial.',
        code: java`
// k rounds; each round recomputes every gain in O(n)`,
        tc: 'O(n · k)',
        sc: 'O(n)',
        why: 'Still up to 4 · 10¹⁰ steps.',
      },
      {
        level: 'optimal',
        name: 'depth − (size − 1), sort, take k',
        idea: 'One BFS gives depths and an order; a reverse pass gives subtree sizes.',
        gain: 'The gains never interact once written this way.',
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
        int n = nextInt(), k = nextInt();
        int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n];
        Arrays.fill(head, -1);
        for (int i = 0, e = 0; i < n - 1; i++) {
            int u = nextInt(), v = nextInt();
            to[e] = v; nxt[e] = head[u]; head[u] = e++;
            to[e] = u; nxt[e] = head[v]; head[v] = e++;
        }
        int[] order = new int[n], par = new int[n + 1], depth = new int[n + 1], size = new int[n + 1];
        order[0] = 1; par[1] = 0;
        for (int i = 0, len = 1; i < len; i++) {
            int x = order[i];
            for (int e = head[x]; e != -1; e = nxt[e]) {
                int y = to[e];
                if (y != par[x]) { par[y] = x; depth[y] = depth[x] + 1; order[len++] = y; }
            }
        }
        for (int i = n - 1; i >= 0; i--) {
            int x = order[i];
            size[x]++;
            if (par[x] != 0) size[par[x]] += size[x];
        }
        int[] val = new int[n];
        for (int v = 1; v <= n; v++) val[v - 1] = depth[v] - (size[v] - 1);
        Arrays.sort(val);
        long total = 0;
        for (int i = 0; i < k; i++) total += val[n - 1 - i];
        System.out.println(total);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One traversal and one sort.',
      },
    ],
    edgeCases: ['k = n − 1 leaves only the root as tourism; the formula still works.', 'A path graph: values depend only on how deep each city is.', 'Use long for the total.'],
    related: ['cses-1674', 'cf-1498C', '/t/trees'],
  },
  {
    id: 'cf-1305C',
    gist: 'Given n numbers and a modulus m ≤ 1000, find the product of |aᵢ − aⱼ| over all pairs i < j, modulo m.',
    example: 'm = 12, numbers 1 4 5 → (3 · 4 · 1) mod 12 = 0.',
    intuition:
      'n can be 2 · 10⁵, so all pairs is too many. But m is small. If n > m, two of the numbers share the same remainder mod m (pigeonhole). Their difference is a multiple of m, so the whole product is 0 mod m. Otherwise n ≤ m ≤ 1000, and checking all pairs is under half a million multiplications.',
    pattern: { name: 'Pigeonhole on remainders', signals: ['A small modulus and a large n', 'A product over pairs of differences', 'One zero factor kills the product'] },
    dryRun: {
      input: 'm = 7, numbers 1 4 9',
      steps: [
        { note: 'n = 3 ≤ m = 7, so loop over pairs.', state: 'small case' },
        { note: '|1 − 4| = 3, product 3.', state: '3' },
        { note: '|1 − 9| = 8, product 24 mod 7 = 3.', state: '3' },
        { note: '|4 − 9| = 5, product 15 mod 7 = 1.', state: 'answer 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair, big numbers',
        idea: 'Multiply all differences exactly, then take mod.',
        code: java`
// BigInteger product over all pairs`,
        tc: 'O(n²) with huge numbers',
        sc: 'Huge',
        why: 'The exact product has billions of digits.',
      },
      {
        level: 'better',
        name: 'Every pair, mod as you go',
        idea: 'Keep the product mod m after each multiplication.',
        gain: 'Numbers stay small.',
        code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) p = p * (Math.abs(a[i] - a[j]) % m) % m;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '2 · 10¹⁰ pairs for the largest n.',
      },
      {
        level: 'optimal',
        name: 'Pigeonhole first',
        idea: 'If n > m print 0; else run the pair loop.',
        gain: 'The pair loop only runs when n ≤ 1000.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        if (n > m) { System.out.println(0); return; }
        long[] a = new long[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
        long p = 1 % m;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                p = p * (Math.abs(a[i] - a[j]) % m) % m;
        System.out.println(p);
    }
}`,
        tc: 'O(min(n, m)²)',
        sc: 'O(n)',
        why: 'At most about 5 · 10⁵ multiplications.',
      },
    ],
    edgeCases: ['m = 1: every answer is 0, which 1 % m gives.', 'Equal numbers give a zero factor.', 'Use long so the product never overflows before the mod.'],
    related: ['cf-1349A', '/t/arrays-hashing'],
  },
];
