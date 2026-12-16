import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1600, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1600_B: Lesson[] = [
  {
    id: 'cf-1833E',
    gist: 'People stand in circles of at least two. Each remembers one neighbour. Find the fewest and the most circles consistent with that.',
    example: 'a = 2 1 4 3 6 5 → between 1 and 3 circles.',
    intuition:
      'Draw an edge from each person to the neighbour they remember, merging duplicates. Each connected piece is either a closed loop, where everyone already has two different neighbours, or an open chain, which has an end. A closed loop must be its own circle. Open chains can stay separate or be joined end to end into one big circle. So the most circles is the number of pieces, and the fewest is the number of loops plus one if any chain exists.',
    pattern: { name: 'Components: closed cycles versus open chains', signals: ['Each node gives one neighbour', 'Partial information about cycles', 'Minimum and maximum count'] },
    dryRun: {
      input: 'a = 2 3 2 5 6 5 8 9 8',
      steps: [
        { note: 'Edges 1–2, 2–3, 4–5, 5–6, 7–8, 8–9.', state: 'three pieces' },
        { note: 'Each piece has an end (degree 1).', state: '3 chains, 0 loops' },
        { note: 'Max keeps them apart; min joins them.', state: '1 3' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'Try every arrangement',
        idea: 'Enumerate successor permutations that respect what everyone remembers.',
        code: java`
// n! permutations, each checked against a`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only for tiny n.',
      },
      {
        level: 'optimal',
        name: 'DSU plus distinct-neighbour degrees',
        idea: 'Union each i with aᵢ, count unique edges per node, classify each component.',
        gain: 'Near-linear.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int[] parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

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
            int[] a = new int[n + 1], deg = new int[n + 1];
            parent = new int[n + 1];
            for (int i = 1; i <= n; i++) parent[i] = i;
            for (int i = 1; i <= n; i++) a[i] = nextInt();
            for (int i = 1; i <= n; i++) {
                int j = a[i];
                if (a[j] == i && j < i) continue;   // the same edge, already counted from j
                deg[i]++;
                deg[j]++;
                parent[find(i)] = find(j);
            }
            boolean[] open = new boolean[n + 1], isRoot = new boolean[n + 1];
            for (int i = 1; i <= n; i++) {
                int r = find(i);
                isRoot[r] = true;
                if (deg[i] != 2) open[r] = true;
            }
            int loops = 0, chains = 0;
            for (int i = 1; i <= n; i++) if (isRoot[i]) { if (open[i]) chains++; else loops++; }
            out.append(loops + (chains > 0 ? 1 : 0)).append(' ').append(loops + chains).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n α(n))',
        sc: 'O(n)',
        why: 'A mutual pair i ↔ j is one edge, so each has degree 1 and the pair counts as an open chain.',
      },
    ],
    edgeCases: ['A pair that remembers each other: open, can join others.', 'Everything one big loop: 1 1.', 'Duplicate edges must not raise degrees to 2.'],
    related: ['cf-1139C', '/t/graphs'],
  },
  {
    id: 'cf-1798D',
    gist: 'The array sums to 0. Reorder it so every subarray sum has absolute value strictly below max − min, or say No.',
    example: '3 4 −2 −5 → Yes, e.g. 3 −2 −5 4.',
    intuition:
      'Every subarray sum is a difference of two prefix sums, so it is enough to keep all prefix sums inside a band narrower than max − min. Greedy: while the running sum is ≤ 0, add a positive number; while it is positive, add a non-positive one. The sum then always stays between min and max − 1 or so, and its spread stays below max − min. The only failure is an array of all zeros, where max − min is 0.',
    pattern: { name: 'Balance the running sum around zero', signals: ['Total sum is zero', 'Bound every subarray sum', 'Free to reorder'] },
    dryRun: {
      input: '3 4 −2 −5',
      steps: [
        { note: 'Sum 0 → take positive 3.', state: 'sum 3' },
        { note: 'Positive → take −2.', state: 'sum 1' },
        { note: 'Positive → take −5.', state: 'sum −4' },
        { note: 'Take 4. Prefix sums 0 3 1 −4 0: spread 7 < 9.', state: 'Yes' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every order',
        idea: 'Permute and compute max prefix minus min prefix.',
        code: java`
// n! orders, O(n) check each`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'n up to 3·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Greedy sign balancing',
        idea: 'Two lists: positives and the rest. Pick from positives when the sum is ≤ 0, otherwise from the rest.',
        gain: 'O(n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            long[] pos = new long[n], rest = new long[n];
            int p = 0, r = 0;
            boolean allZero = true;
            for (int i = 0; i < n; i++) {
                in.nextToken();
                long x = (long) in.nval;
                if (x != 0) allZero = false;
                if (x > 0) pos[p++] = x; else rest[r++] = x;
            }
            if (allZero) { out.append("No\n"); continue; }
            out.append("Yes\n");
            long sum = 0;
            int i = 0, j = 0;
            for (int k = 0; k < n; k++) {
                long x;
                if ((sum <= 0 && i < p) || j == r) x = pos[i++];
                else x = rest[j++];
                sum += x;
                out.append(x).append(k + 1 < n ? ' ' : '\n');
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'A positive sum means positives were used, so a non-positive is always left while the sum is positive.',
      },
    ],
    edgeCases: ['All zeros: No.', 'n = 1 with a 0: No.', 'Use long for the running sum.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1795D',
    gist: 'The graph is n/3 separate triangles with weighted edges. Colour exactly half the vertices red to maximise the weight of two-coloured edges. Count the best colourings mod 998244353.',
    example: 'Triangles (1, 3, 3), (7, 8, 5), (2, 2, 2), (2, 4, 2) → 36.',
    intuition:
      'In any triangle, at most two edges can join different colours: one vertex differs from the other two. The best choice drops the cheapest edge, so the odd vertex is the one opposite it. If several edges tie for cheapest, each gives a best choice. Half the triangles must be mostly red and half mostly blue to balance the count, which is C(n/3, n/6) ways. Multiply by each triangle\u2019s number of cheapest edges.',
    pattern: { name: 'Independent groups, then combinations to balance', signals: ['Graph splits into small identical parts', 'Global balance constraint', 'Count optimal configurations mod p'] },
    dryRun: {
      input: 'Triangles (1, 3, 3), (7, 8, 5), (2, 2, 2), (2, 4, 2)',
      steps: [
        { note: 'Cheapest edge counts: 1, 1, 3, 2.', state: 'product 6' },
        { note: 'Four triangles, two of each majority colour: C(4, 2).', state: '6' },
        { note: 'Multiply.', state: '36' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every balanced colouring',
        idea: 'Enumerate C(n, n/2) colourings and keep the best weight\u2019s count.',
        code: java`
// C(n, n/2) colourings`,
        tc: 'O(C(n, n/2) · n)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'optimal',
        name: 'Count ties times a binomial',
        idea: 'Multiply min-edge counts; multiply by C(n/3, n/6) from precomputed factorials.',
        gain: 'O(n).',
        code: java`
import java.io.*;

public class Main {
    static final long MOD = 998244353L;

    static long power(long b, long e) {
        long r = 1;
        b %= MOD;
        while (e > 0) {
            if ((e & 1) == 1) r = r * b % MOD;
            b = b * b % MOD;
            e >>= 1;
        }
        return r;
    }

    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long ans = 1;
        for (int g = 0; g < n / 3; g++) {
            int x = nextInt(), y = nextInt(), z = nextInt();
            int lo = Math.min(x, Math.min(y, z));
            int ties = (x == lo ? 1 : 0) + (y == lo ? 1 : 0) + (z == lo ? 1 : 0);
            ans = ans * ties % MOD;
        }
        int m = n / 3, h = n / 6;
        long[] fact = new long[m + 1];
        fact[0] = 1;
        for (int i = 1; i <= m; i++) fact[i] = fact[i - 1] * i % MOD;
        long binom = fact[m] * power(fact[h] * fact[m - h] % MOD, MOD - 2) % MOD;
        System.out.println(ans * binom % MOD);
    }
}`,
        tc: 'O(n + log MOD)',
        sc: 'O(n)',
        why: 'The modulus is prime, so the inverse comes from Fermat\u2019s little theorem.',
      },
    ],
    edgeCases: ['All three edges equal: 3 choices.', 'Two cheapest tie: 2 choices.', 'n = 6: C(2, 1) = 2.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1781C',
    gist: 'Change as few characters as possible so every letter that appears does so the same number of times. Print the count and one result.',
    example: 'hello → 1 change, e.g. helao.',
    intuition:
      'The final string uses some number k of distinct letters, each exactly n / k times, so k must divide n and be at most 26. For a fixed k it is best to keep the k most frequent letters. Each kept letter can keep up to n / k of its positions; everything else must change. Try every valid k and take the cheapest. To build the string, keep allowed positions and fill the rest with letters that are still short.',
    pattern: { name: 'Try every target count, keep the most frequent', signals: ['Make frequencies equal', 'Minimise changes', 'Small alphabet'] },
    dryRun: {
      input: 's = hello (n = 5)',
      steps: [
        { note: 'k = 1: keep 2 l\u2019s, change 3.', state: '3' },
        { note: 'k = 5: letters l, e, h, o, a, each once: keep 4.', state: '1' },
        { note: 'Second l becomes a.', state: 'helao' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every target string',
        idea: 'Enumerate all strings of length n and keep the closest balanced one.',
        code: java`
// 26^n strings`,
        tc: 'O(26ⁿ · n)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'optimal',
        name: 'Loop k over divisors, keep the top k letters',
        idea: 'Cost(k) = n − Σ over the top k letters of min(count, n / k); then rebuild.',
        gain: 'O(26 · 26 + n).',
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
            char[] s = br.readLine().trim().toCharArray();
            int[] cnt = new int[26];
            for (char c : s) cnt[c - 'a']++;
            Integer[] order = new Integer[26];
            for (int i = 0; i < 26; i++) order[i] = i;
            Arrays.sort(order, (x, y) -> cnt[y] != cnt[x] ? cnt[y] - cnt[x] : x - y);
            int bestCost = Integer.MAX_VALUE, bestK = 1;
            for (int k = 1; k <= 26; k++) {
                if (n % k != 0) continue;
                int f = n / k, keep = 0;
                for (int i = 0; i < k; i++) keep += Math.min(cnt[order[i]], f);
                if (n - keep < bestCost) { bestCost = n - keep; bestK = k; }
            }
            int f = n / bestK;
            boolean[] chosen = new boolean[26];
            for (int i = 0; i < bestK; i++) chosen[order[i]] = true;
            int[] have = new int[26];
            List<Integer> free = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                int c = s[i] - 'a';
                if (chosen[c] && have[c] < f) have[c]++;
                else free.add(i);
            }
            int idx = 0;
            for (int i = 0; i < bestK; i++) {
                int c = order[i];
                for (int r = have[c]; r < f; r++) s[free.get(idx++)] = (char) ('a' + c);
            }
            out.append(bestCost).append('\n').append(s).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + 26²) per test',
        sc: 'O(n)',
        why: 'Ties in the sort are broken by letter so the output is the same every run.',
      },
    ],
    edgeCases: ['Already balanced: 0 changes.', 'n > 26 limits k to divisors up to 26.', 'New letters not in s may be needed when k is large.'],
    related: ['/t/arrays-hashing', '/t/greedy'],
  },
  {
    id: 'cf-1778C',
    gist: 'You may rewrite positions of a, but the set of original letters you change can have at most k kinds. Maximise the number of substrings where a matches b.',
    example: 'a = abcd, b = axcb, k = 1 → 6.',
    intuition:
      'Once a letter is in the allowed set, you may fix every position holding it, and fixing never hurts. So the whole choice is which letters to allow. a has at most 10 distinct letters, so try every subset of size min(k, distinct). For a subset, a position matches if a and b already agree or its letter is allowed. A run of L matching positions contributes L(L + 1)/2 substrings, which you can add up on the fly by adding the current run length at each step.',
    pattern: { name: 'Brute force over a small set of choices', signals: ['At most 10 distinct letters', 'Pick up to k of them', 'Count matching substrings'] },
    dryRun: {
      input: 'a = abcd, b = axcb, k = 1, allow b',
      steps: [
        { note: 'Matches: a ✓, b allowed ✓, c ✓, d ✗.', state: 'runs: 3' },
        { note: 'Run of 3 gives 1 + 2 + 3.', state: '6' },
        { note: 'Allowing d instead: a ✓, b ✗, c ✓, d ✓ gives 1 + 1 + 2 = 4.', state: 'best 6' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Every subset, every substring',
        idea: 'For each subset, compare all substrings.',
        code: java`
// subsets × n² substrings × n compare`,
        tc: 'O(2¹⁰ · n³)',
        sc: 'O(n)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Every subset, one linear scan',
        idea: 'Map letters to bits; for masks with the right popcount, sum run lengths.',
        gain: 'O(C(10, k) · n).',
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
            int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
            String a = br.readLine().trim(), b = br.readLine().trim();
            int[] bit = new int[26];
            Arrays.fill(bit, -1);
            int d = 0;
            for (int i = 0; i < n; i++) if (bit[a.charAt(i) - 'a'] < 0) bit[a.charAt(i) - 'a'] = d++;
            int pick = Math.min(k, d);
            long best = 0;
            for (int mask = 0; mask < (1 << d); mask++) {
                if (Integer.bitCount(mask) != pick) continue;
                long total = 0, run = 0;
                for (int i = 0; i < n; i++) {
                    char x = a.charAt(i);
                    if (x == b.charAt(i) || (mask >> bit[x - 'a'] & 1) == 1) { run++; total += run; }
                    else run = 0;
                }
                best = Math.max(best, total);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(C(10, k) · n)',
        sc: 'O(1)',
        why: 'At most 252 masks have the right size, so about 2.5·10⁷ steps.',
      },
    ],
    edgeCases: ['k = 0: only existing matches count.', 'k ≥ distinct letters: everything matches.', 'Totals exceed int for long runs.'],
    related: ['/t/recursion-backtracking', '/t/sliding-window'],
  },
  {
    id: 'cf-1775C',
    gist: 'Find the smallest m ≥ n with n & (n + 1) & … & m = x, or −1.',
    example: 'n = 10, x = 8 → 12.',
    intuition:
      'The AND of a range keeps only the common binary prefix of n and m, with zeros below it. As m grows, that result only changes when m crosses a power-of-two boundary that clears some low bits of n. The smallest m that clears every bit below position b is n rounded up to the next multiple of 2ᵇ. So the candidates are m = n and m = ((n >> b) + 1) << b for each b. Check each candidate\u2019s AND and keep the smallest that gives x.',
    pattern: { name: 'Range AND is the common prefix', signals: ['AND over a range of consecutive numbers', 'Find the smallest endpoint', 'Values up to 10¹⁸'] },
    dryRun: {
      input: 'n = 20 (10100₂), x = 16',
      steps: [
        { note: 'm = 20: AND 20.', state: 'no' },
        { note: 'b = 3: m = 24 (11000₂). Common prefix of 10100 and 11000 is 1.', state: 'AND 16' },
        { note: 'Smaller candidates give 20.', state: '24' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Extend m one by one',
        idea: 'Keep ANDing until the value reaches x or drops below it.',
        code: java`
long acc = n;
for (long m = n; ; m++) {
    acc &= m;
    if (acc == x) return m;
    if (acc < x) return -1;
}`,
        tc: 'O(answer − n)',
        sc: 'O(1)',
        why: 'The answer can be near 10¹⁸.',
      },
      {
        level: 'optimal',
        name: 'Check about 63 candidates',
        idea: 'Candidates are n and n rounded up to each power of two; compute each range AND by common prefix.',
        gain: 'O(log² V).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static long rangeAnd(long n, long m) {
        int shift = 0;
        while (n != m) { n >>= 1; m >>= 1; shift++; }
        return n << shift;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long n = Long.parseLong(st.nextToken()), x = Long.parseLong(st.nextToken());
            long best = -1;
            for (int b = -1; b < 63; b++) {
                long m = b < 0 ? n : ((n >> b) + 1) << b;
                if (m < n) continue;
                if (rangeAnd(n, m) == x && (best == -1 || m < best)) best = m;
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(63²) per test',
        sc: 'O(1)',
        why: 'n is below 2⁶⁰, so the largest candidate 2⁶² still fits in a signed long.',
      },
    ],
    edgeCases: ['x = n: answer n.', 'x has a bit n lacks: −1.', 'x = 0 may need the next power of two above n.'],
    related: ['cf-1338A', '/t/greedy'],
  },
];
