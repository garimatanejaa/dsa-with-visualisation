import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }`;

export const CONS_A: Lesson[] = [
  {
    id: 'cses-2214',
    gist: 'Build a permutation of 1..n with exactly k inversions (pairs where a bigger number comes before a smaller one).',
    example: 'n = 5, k = 4 → 5 1 2 3 4 (5 is before four smaller numbers)',
    intuition:
      'Fill positions left to right. At position i there are n − i places after it. If you put the largest number still unused there, it forms an inversion with every one of those n − i later numbers; if you put the smallest unused number, it forms none. So each position offers “n − i or 0”. Taking n − i whenever k still allows it works like paying k with coins n − 1, n − 2, …, 1, and those coins can make any amount up to their total.',
    pattern: { name: 'Greedy construction with “all or nothing” choices', signals: ['Construct an object with an exact count', 'Each step can add a value from a shrinking range', 'Any valid answer is accepted'] },
    dryRun: {
      input: 'n = 5, k = 4',
      steps: [
        { note: 'Position 1: 4 later places, k = 4 ≥ 4 → put 5.', state: '5 _ _ _ _, k = 0' },
        { note: 'Positions 2..5: k is 0, so put the smallest each time.', state: '5 1 2 3 4' },
        { note: 'Count: 5 is before 1, 2, 3, 4.', state: '4 inversions ✓' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try permutations',
        idea: 'Generate permutations until one has k inversions.',
        code: java`
// next_permutation until countInversions(p) == k`,
        tc: 'O(n! · n²)',
        sc: 'O(n)',
        why: 'Only for n around 10.',
      },
      {
        level: 'better',
        name: 'Insert values one by one',
        idea: 'Insert n, n − 1, …, 1 at the front part of a list so each insertion adds a chosen number of inversions.',
        code: java`
List<Integer> p = new ArrayList<>();
for (int v = n; v >= 1; v--) {
    int add = (int) Math.min(k, p.size()); // v is smaller than everything placed
    p.add(p.size() - add, v);              // add bigger numbers go in front of it
    k -= add;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'ArrayList insertion is linear; 10^12 for n = 10^6.',
        gain: 'Always succeeds, with a simple argument.',
      },
      {
        level: 'optimal',
        name: 'Two pointers: largest or smallest',
        idea: 'At position i, if k ≥ n − i output the largest unused number and subtract n − i; otherwise output the smallest.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        int lo = 1, hi = n;
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            if (k >= n - i) { sb.append(hi--); k -= n - i; }
            else sb.append(lo++);
            sb.append(i == n ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) for the output',
        why: 'One decision per position.',
        gain: 'No data structure at all.',
      },
    ],
    edgeCases: ['k can reach about 5·10^11: read it as long', 'k = 0 gives 1 2 … n', 'k = n(n − 1)/2 gives n … 1'],
    related: ['cses-2215', 'cses-1070', 'cses-3223', '/t/greedy'],
  },
  {
    id: 'cses-2215',
    gist: 'Build a permutation of 1..n whose longest increasing or decreasing subsequence has length exactly k, or say it is impossible.',
    example: 'n = 5, k = 3 → 3 2 1 5 4; n = 5, k = 2 → IMPOSSIBLE',
    intuition:
      'The Erdős–Szekeres theorem says any sequence longer than k·k has a monotone subsequence longer than k. So k·k < n is impossible. Otherwise cut 1..n into blocks of k consecutive numbers and write each block backwards. Inside a block you can only go down (length up to k), and across blocks you can only go up, taking one number per block (at most ⌈n/k⌉ ≤ k blocks). The first block is full, so the longest monotone run is exactly k.',
    pattern: { name: 'Blocks: decreasing inside, increasing across', signals: ['Control LIS and LDS lengths together', 'Bound by a product (Erdős–Szekeres)', 'Constructive, any answer accepted'] },
    dryRun: {
      input: 'n = 5, k = 3',
      steps: [
        { note: '3·3 = 9 ≥ 5, so possible.', state: '' },
        { note: 'Blocks {1, 2, 3} and {4, 5}, each reversed.', state: '3 2 1 5 4' },
        { note: 'Longest decreasing 3 2 1; longest increasing 2 numbers (one per block).', state: 'max = 3 ✓' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search permutations',
        idea: 'Try permutations and compute LIS and LDS.',
        code: java`
// for each permutation: if (Math.max(lis(p), lds(p)) == k) print p`,
        tc: 'O(n! · n log n)',
        sc: 'O(n)',
        why: 'n goes up to 100.',
      },
      {
        level: 'better',
        name: 'Same blocks, checked with LIS',
        idea: 'Build the block permutation and confirm with an O(n log n) LIS before printing.',
        code: java`
int[] p = blocks(n, k);
if (Math.max(lis(p), lis(negate(p))) != k) System.out.println("IMPOSSIBLE");`,
        tc: 'O(n log n) per test',
        sc: 'O(n)',
        why: 'The check is not needed once you know the theorem.',
        gain: 'A clear way to convince yourself while learning.',
      },
      {
        level: 'optimal',
        name: 'Reversed blocks of size k',
        idea: 'If k·k < n print IMPOSSIBLE; else print each block of k numbers from its largest down.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), k = nextInt();
            if (k * k < n) { sb.append("IMPOSSIBLE\n"); continue; }
            for (int start = 0; start < n; start += k)
                for (int v = Math.min(start + k, n); v > start; v--)
                    sb.append(v).append(v == start + 1 && start + k >= n ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'Each number is printed once.',
        gain: 'The proof replaces the search.',
      },
    ],
    edgeCases: ['k = 1 works only for n = 1', 'k = n: the sorted order', 'The first block must be full so the decreasing run really reaches k'],
    related: ['cses-2214', 'cses-1145', '/t/dynamic-programming', '/t/greedy'],
  },
  {
    id: 'cses-3422',
    gist: 'Two permutations a and b differ at every position. Build a third permutation c that differs from both at every position, or say it is impossible.',
    example: 'a = 1 3 2 5 4, b = 4 1 3 2 5 → c = 3 2 5 4 1',
    intuition:
      'Look at the values, not the positions: σ sends a_i to b_i. Since a_i ≠ b_i, σ moves every value, so it splits into cycles of length at least 2. Writing c_i = τ(a_i), the rule becomes: τ(v) must differ from v and from σ(v). On a cycle of length 3 or more, going backwards (τ = σ⁻¹) works. Cycles of length 2 are the only trouble, since there backwards equals forwards. Two or more of them can be braided into one long cycle u1 → u2 → … → um → w1 → … → wm → u1. A single 2-cycle can be spliced into a longer cycle. Only n = 2 is truly impossible.',
    pattern: { name: 'Think in cycles of a permutation', signals: ['Two permutations compared position by position', 'Avoid fixed points or given values', 'Every value has exactly two forbidden partners'] },
    dryRun: {
      input: 'a = 1 3 2 5 4, b = 4 1 3 2 5',
      steps: [
        { note: 'σ: 1→4, 3→1, 2→3, 5→2, 4→5.', state: 'one cycle 1 4 5 2 3' },
        { note: 'Length 5, so τ goes one step backwards: 4→1, 5→4, 2→5, 3→2, 1→3.', state: '' },
        { note: 'c_i = τ(a_i).', state: '3 2 5 4 1' },
        { note: 'Check: no c_i equals a_i or b_i.', state: '✓' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Backtracking',
        idea: 'Fill c position by position with unused allowed values.',
        code: java`
// dfs(i): try every unused v with v != a[i] && v != b[i]`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'n is 10^5.',
      },
      {
        level: 'better',
        name: 'Greedy plus random repair',
        idea: 'Shuffle; while some position is bad, swap it with a random position where the swap fixes both.',
        code: java`
while (bad != -1) {
    int j = rnd.nextInt(n);
    if (c[j] != a[bad] && c[j] != b[bad] && c[bad] != a[j] && c[bad] != b[j]) swap(c, bad, j);
}`,
        tc: 'O(n) expected',
        sc: 'O(n)',
        why: 'Works in practice, but there is no simple guarantee and it is hard to reason about.',
        gain: 'Short to code.',
      },
      {
        level: 'optimal',
        name: 'Cycle construction',
        idea: 'Long cycles go backwards; 2-cycles are braided together, or one is spliced into a long cycle.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] a = new int[n], sig = new int[n + 1];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        for (int i = 0; i < n; i++) sig[a[i]] = nextInt();
        int[] tau = new int[n + 1], cyc = new int[n];
        boolean[] seen = new boolean[n + 1];
        List<int[]> two = new ArrayList<>();
        int[] longCycle = null;
        for (int v = 1; v <= n; v++) {
            if (seen[v]) continue;
            int len = 0;
            for (int u = v; !seen[u]; u = sig[u]) { seen[u] = true; cyc[len++] = u; }
            if (len == 2) { two.add(new int[] {cyc[0], cyc[1]}); continue; }
            for (int i = 0; i < len; i++) tau[cyc[i]] = cyc[(i - 1 + len) % len];
            if (longCycle == null) longCycle = Arrays.copyOf(cyc, len);
        }
        int m = two.size();
        if (m >= 2) {
            int[] seq = new int[2 * m];
            for (int i = 0; i < m; i++) { seq[i] = two.get(i)[0]; seq[m + i] = two.get(i)[1]; }
            for (int i = 0; i < 2 * m; i++) tau[seq[i]] = seq[(i + 1) % (2 * m)];
        } else if (m == 1) {
            if (longCycle == null) { System.out.println("IMPOSSIBLE"); return; }
            int u = two.get(0)[0], w = two.get(0)[1];
            int v1 = longCycle[0], v2 = longCycle[1], vL = longCycle[longCycle.length - 1];
            tau[v2] = w; tau[w] = v1; tau[v1] = u; tau[u] = vL;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(tau[a[i]]).append(i == n - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each value is visited once while finding cycles.',
        gain: 'Deterministic, with a short proof for every case.',
      },
    ],
    edgeCases: ['n = 2 is the only impossible case', 'Many 2-cycles: one braid handles them all', 'Exactly one 2-cycle: splice it into any cycle of length 3 or more'],
    related: ['cses-2214', 'cses-1070', 'cses-1751', '/t/graphs'],
  },
  {
    id: 'cses-3423',
    gist: 'Build two permutations a and b of 1..n so that every a_i + b_i is prime.',
    example: 'n = 5 → a = 1 2 3 4 5, b = 1 5 4 3 2 (sums 2 7 7 7 7)',
    intuition:
      'Keep a as 1..n and choose b. Take the largest unfinished number k and a prime p just above it (Bertrand’s postulate guarantees one with k < p ≤ 2k). Pair i with p − i for every i from p − k to k: that block is a reversal of itself, so it uses exactly the numbers p − k..k, and every sum is p. What remains is 1..p − k − 1, a smaller copy of the same problem.',
    pattern: { name: 'Pair i with p − i (reversal blocks)', signals: ['Pair numbers so each pair’s sum has a property', 'A prime always exists between k and 2k', 'Reduce to a smaller prefix'] },
    dryRun: {
      input: 'n = 5',
      steps: [
        { note: 'k = 5: smallest prime above 5 is 7. Pair 2..5 with 5..2.', state: 'b2..b5 = 5 4 3 2' },
        { note: 'k = 1 is left: prime 2, pair 1 with 1.', state: 'b1 = 1' },
        { note: 'Sums 1+1, 2+5, 3+4, 4+3, 5+2.', state: '2 7 7 7 7, all prime' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search b',
        idea: 'Backtrack over b with a prime check for each sum.',
        code: java`
// dfs(i): try unused v with isPrime[i + v]`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Hopeless for 10^5.',
      },
      {
        level: 'better',
        name: 'Bipartite matching',
        idea: 'Connect i to v when i + v is prime and find a perfect matching.',
        code: java`
// Hopcroft–Karp on edges (i, v) with isPrime[i + v]`,
        tc: 'O(E √n), E large',
        sc: 'O(E)',
        why: 'There are about n²/ln n edges.',
        gain: 'Polynomial, and it proves a solution exists when it finds one.',
      },
      {
        level: 'optimal',
        name: 'Prime reversal blocks',
        idea: 'Repeatedly take the largest k, a prime p in (k, 2k], set b_i = p − i on [p − k, k], then continue with k = p − k − 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int lim = 2 * n + 5;
        boolean[] composite = new boolean[lim + 1];
        composite[0] = composite[1] = true;
        for (int i = 2; (long) i * i <= lim; i++)
            if (!composite[i]) for (int j = i * i; j <= lim; j += i) composite[j] = true;
        int[] b = new int[n + 1];
        int k = n;
        while (k >= 1) {
            int p = k + 1;
            while (composite[p]) p++;
            for (int i = p - k; i <= k; i++) b[i] = p - i;
            k = p - k - 1;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(i).append(i == n ? '\n' : ' ');
        for (int i = 1; i <= n; i++) sb.append(b[i]).append(i == n ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n log log n)',
        sc: 'O(n)',
        why: 'A sieve, then each number is paired once.',
        gain: 'Never impossible, and no search at all.',
      },
    ],
    edgeCases: ['n = 1: 1 + 1 = 2 is prime', 'The sieve only needs to reach 2n', 'The block [p − k, k] is never empty because p ≤ 2k'],
    related: ['cses-2214', 'cses-3422', 'cses-1713', '/t/greedy'],
  },
  {
    id: 'cses-1697',
    gist: 'Players say how many games they want; no pair may play twice. Find games that give everyone exactly their number, or say it is impossible.',
    example: 'wishes 1 3 2 0 2 → games 2–3, 2–5, 2–1, 3–5',
    intuition:
      'This asks for a simple graph with given degrees. The Havel–Hakimi rule: take the player who still needs the most games, say d, and pair them with the d other players who still need the most. Pairing with the most demanding players is never worse, because those are the hardest to satisfy later. If there are not d players left, no schedule exists. A priority queue keeps the players ordered by remaining need.',
    pattern: { name: 'Havel–Hakimi with a priority queue', signals: ['Build a graph with given degrees', 'No repeated edges', 'Greedy “serve the neediest first”'] },
    dryRun: {
      input: 'wishes 1 3 2 0 2',
      steps: [
        { note: 'Player 2 needs 3: pair with 3, 5, 1 (needs 2, 2, 1).', state: 'left: 3 needs 1, 5 needs 1' },
        { note: 'Player 3 needs 1: pair with 5.', state: 'nobody left' },
        { note: 'Games 2–3, 2–5, 2–1, 3–5.', state: '4 games' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try edge sets',
        idea: 'Search over subsets of all pairs.',
        code: java`
// 2^(n(n-1)/2) subsets`,
        tc: 'Exponential',
        sc: 'O(n²)',
        why: 'Only for a handful of players.',
      },
      {
        level: 'better',
        name: 'Havel–Hakimi with sorting',
        idea: 'Sort by remaining need every round, pair the top player with the next d.',
        code: java`
while (true) {
    sort(players by need, descending);
    int d = need[top];
    if (d == 0) break;
    if (d > others) impossible;
    for (int j = 1; j <= d; j++) { addGame(top, p[j]); need[p[j]]--; }
    need[top] = 0;
}`,
        tc: 'O(n² log n)',
        sc: 'O(n)',
        why: 'Re-sorting each round is wasteful.',
        gain: 'Correct greedy order.',
      },
      {
        level: 'optimal',
        name: 'Havel–Hakimi with a heap',
        idea: 'Pop the neediest player, pop the next d, record games, push back those that still need more.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        final int MAXD = 1 << 18;
        PriorityQueue<Long> pq = new PriorityQueue<>();
        for (int i = 1; i <= n; i++) {
            int d = nextInt();
            if (d > 0) pq.add((long) (MAXD - d) << 20 | i); // smaller key = more games needed, then lower id
        }
        StringBuilder sb = new StringBuilder();
        int games = 0;
        long[] taken = new long[n];
        while (!pq.isEmpty()) {
            long top = pq.poll();
            int v = (int) (top & ((1 << 20) - 1)), d = MAXD - (int) (top >> 20);
            if (d > pq.size()) { System.out.println("IMPOSSIBLE"); return; }
            for (int j = 0; j < d; j++) taken[j] = pq.poll();
            for (int j = 0; j < d; j++) {
                int u = (int) (taken[j] & ((1 << 20) - 1)), du = MAXD - (int) (taken[j] >> 20);
                sb.append(v).append(' ').append(u).append('\n');
                games++;
                if (du - 1 > 0) pq.add((long) (MAXD - du + 1) << 20 | u);
            }
        }
        System.out.print(games + "\n" + sb);
    }
}`,
        tc: 'O((n + S) log n), S = sum of wishes',
        sc: 'O(n + S)',
        why: 'Each game costs a couple of heap operations.',
        gain: 'No re-sorting: the heap keeps the order.',
      },
    ],
    edgeCases: ['An odd total of wishes is impossible, and the greedy finds that on its own', 'A wish of n or more is impossible', 'Players with 0 wishes never enter the heap'],
    related: ['cses-1696', 'cses-1691', '/t/graphs', '/t/heaps'],
  },
  {
    id: 'cses-2423',
    gist: 'For each grid size n × m, decide whether L-shaped trominoes can cover it exactly, and if so print a covering with letters where touching cells share a letter only when they share a piece.',
    example: '4 × 6 → YES (eight pieces); 4 × 7 → NO (28 is not a multiple of 3)',
    intuition:
      'Three things make a grid impossible: a side of length 1, an area not divisible by 3, or one side equal to 3 with the other side odd. Every other grid can be cut into a few standard blocks. Two L pieces make a 2 × 3 or 3 × 2 rectangle. A side divisible by 6 lets you split the other side into strips of width 2 and 3. The last case, both sides odd, is handled with one hand-made 9 × 5 block plus easy rectangles. Finally, colour the pieces greedily: each piece touches at most 8 others, so 26 letters are always enough.',
    pattern: { name: 'Tiling by decomposition into known blocks', signals: ['Cover a grid with fixed shapes', 'Divisibility conditions on the sides', 'A few small special blocks cover the odd cases'] },
    dryRun: {
      input: '9 × 7',
      steps: [
        { note: 'Area 63 is a multiple of 3; no side is 1; the side 3 rule does not apply.', state: 'possible' },
        { note: 'Both sides odd: place the 9 × 5 block on the left.', state: '15 pieces' },
        { note: 'The rest is 9 × 2: three 3 × 2 rectangles.', state: '6 more pieces' },
        { note: 'Colour each piece with the first letter none of its earlier neighbours uses.', state: '21 pieces, letters A to about E' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Backtracking',
        idea: 'Cover the first empty cell with each of the four L shapes and recurse.',
        code: java`
// find first empty cell; try 4 orientations; undo on failure`,
        tc: 'Exponential',
        sc: 'O(nm)',
        why: 'Fine up to about 9 × 9, hopeless for 100 × 100.',
      },
      {
        level: 'better',
        name: 'Profile DP',
        idea: 'Row-by-row DP over which cells of the next two rows are already covered.',
        code: java`
// state: coverage bitmask of the boundary, transitions place pieces cell by cell`,
        tc: 'O(n · m · 4^m)',
        sc: 'O(4^m)',
        why: 'Width 100 makes the state space astronomically large.',
        gain: 'Decides small widths exactly.',
      },
      {
        level: 'optimal',
        name: 'Block decomposition plus greedy colouring',
        idea: 'Recursively split into 2 × 3, 3 × 2 and one 9 × 5 block; give each piece the smallest letter not used by a touching earlier piece.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static final String[] B95 = {"AABBC", "ADBCC", "EDDFF", "EEGFH", "IGGHH", "IIJJK", "LLJKK", "LMNNO", "MMNOO"};
    static int n, m, pieces;
    static int[][] g;
    static int[] pr = new int[3 * 3400], pc = new int[3 * 3400];

    static void put(int r1, int c1, int r2, int c2, int r3, int c3) {
        int p = pieces++;
        pr[3 * p] = r1; pc[3 * p] = c1; pr[3 * p + 1] = r2; pc[3 * p + 1] = c2; pr[3 * p + 2] = r3; pc[3 * p + 2] = c3;
        g[r1][c1] = g[r2][c2] = g[r3][c3] = p;
    }

    static void b23(int r, int c) { put(r, c, r, c + 1, r + 1, c); put(r + 1, c + 1, r + 1, c + 2, r, c + 2); }
    static void b32(int r, int c) { put(r, c, r + 1, c, r, c + 1); put(r + 1, c + 1, r + 2, c + 1, r + 2, c); }

    static void b95(int r, int c, boolean transpose) {
        for (int id = 0; id < 15; id++) {
            int[] rr = new int[3], cc = new int[3];
            int t = 0;
            for (int i = 0; i < 9; i++)
                for (int j = 0; j < 5; j++)
                    if (B95[i].charAt(j) - 'A' == id) {
                        rr[t] = transpose ? r + j : r + i;
                        cc[t] = transpose ? c + i : c + j;
                        t++;
                    }
            put(rr[0], cc[0], rr[1], cc[1], rr[2], cc[2]);
        }
    }

    static void fill(int r, int c, int h, int w) {
        if (h == 0 || w == 0) return;
        if (h % 2 == 0 && w % 3 == 0) {
            for (int i = r; i < r + h; i += 2) for (int j = c; j < c + w; j += 3) b23(i, j);
        } else if (h % 3 == 0 && w % 2 == 0) {
            for (int i = r; i < r + h; i += 3) for (int j = c; j < c + w; j += 2) b32(i, j);
        } else if (h % 6 == 0) {
            int j = c, rem = w;
            if (rem % 2 == 1) { fill(r, j, h, 3); j += 3; rem -= 3; }
            while (rem > 0) { fill(r, j, h, 2); j += 2; rem -= 2; }
        } else if (w % 6 == 0) {
            int i = r, rem = h;
            if (rem % 2 == 1) { fill(i, c, 3, w); i += 3; rem -= 3; }
            while (rem > 0) { fill(i, c, 2, w); i += 2; rem -= 2; }
        } else if (h % 3 == 0) { // h ≥ 9 odd, w ≥ 5 odd
            b95(r, c, false);
            fill(r, c + 5, 9, w - 5);
            fill(r + 9, c, h - 9, w);
        } else {                 // w ≥ 9 odd, h ≥ 5 odd
            b95(r, c, true);
            fill(r + 5, c, h - 5, 9);
            fill(r, c + 9, h, w - 9);
        }
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (t-- > 0) {
            n = nextInt(); m = nextInt();
            if (n == 1 || m == 1 || n * m % 3 != 0 || (n == 3 && m % 2 == 1) || (m == 3 && n % 2 == 1)) {
                sb.append("NO\n");
                continue;
            }
            g = new int[n][m];
            pieces = 0;
            fill(0, 0, n, m);
            int[] col = new int[pieces];
            for (int p = 0; p < pieces; p++) {
                boolean[] used = new boolean[26];
                for (int s = 3 * p; s < 3 * p + 3; s++)
                    for (int d = 0; d < 4; d++) {
                        int r = pr[s] + dr[d], c = pc[s] + dc[d];
                        if (r >= 0 && r < n && c >= 0 && c < m && g[r][c] < p) used[col[g[r][c]]] = true;
                    }
                int letter = 0;
                while (used[letter]) letter++;
                col[p] = letter;
            }
            sb.append("YES\n");
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < m; j++) sb.append((char) ('A' + col[g[i][j]]));
                sb.append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n·m) per test',
        sc: 'O(n·m)',
        why: 'Each cell belongs to one block and is coloured once.',
        gain: 'Works for any size up to 100 × 100 in linear time.',
      },
    ],
    edgeCases: ['3 × odd is impossible even though the area is a multiple of 3', 'Odd × odd, like 9 × 5, needs the special block', 'Different pieces that touch must get different letters'],
    related: ['cses-2181', 'cses-1652', '/t/recursion-backtracking', '/t/greedy'],
  },
];
