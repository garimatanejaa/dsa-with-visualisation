import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZR. */
export const CO_ZR: Lesson[] = [
  {
    id: 'lc-maximum-xor-of-two-non-overlapping-subtrees',
    gist: 'A tree rooted at 0 has a value on each node. Pick two subtrees that share no node and print the largest XOR of their sums, or 0 if no such pair exists. The first line holds n (up to 5 · 10⁴), then n − 1 edges, then the values (up to 10⁹).',
    example: 'n 6, edges 0-1 0-2 1-3 1-4 2-5, values 2 8 3 6 2 5 → 24. n 3, a path, values 4 6 1 → 0.',
    intuition: 'Two subtrees are disjoint exactly when neither root is an ancestor of the other. Walk the tree in DFS order: when you enter u, every subtree that has already finished is disjoint from u’s subtree. So query a binary trie of finished sums on entry, and insert sum[u] when u finishes.',
    pattern: { name: 'DFS order plus XOR trie', signals: ['Pairs of disjoint subtrees', 'Maximise XOR'] },
    dryRun: {
      input: 'sums: 0→26, 1→16, 2→8, 3→6, 4→2, 5→5',
      steps: [
        { note: 'Finish 3, 4, then 1 (16). Enter 2: query 8 against {6, 2, 16}.', state: '8 ^ 16 = 24' },
        { note: 'Enter 5: 5 ^ 16 = 21.', state: '24' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All pairs of subtrees', idea: 'Check every pair of roots that are not on one path.', code: java`
// O(n²) pairs`, tc: 'O(n²)', sc: 'O(n)', why: '2.5 · 10⁹ pairs.' },
      { level: 'optimal', name: 'Trie over finished sums', idea: 'Enter u: ask the trie for the best XOR with sum[u]. Exit u: insert sum[u].', code: prog(HEAD, READ, java`
    static int[][] ch;
    static int cnt = 1;
    static final int B = 46;

    static void insert(long x) {
        int t = 0;
        for (int b = B; b >= 0; b--) {
            int c = (int) (x >> b & 1);
            if (ch[c][t] == 0) ch[c][t] = cnt++;
            t = ch[c][t];
        }
    }

    static long query(long x) {
        if (cnt == 1) return 0;
        int t = 0;
        long r = 0;
        for (int b = B; b >= 0; b--) {
            int c = (int) (x >> b & 1);
            if (ch[c ^ 1][t] != 0) { r |= 1L << b; t = ch[c ^ 1][t]; } else t = ch[c][t];
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] head = new int[n], nxt = new int[2 * n], to = new int[2 * n];
        Arrays.fill(head, -1);
        for (int i = 0, e = 0; i < n - 1; i++) {
            int a = ni(), b = ni();
            to[e] = b; nxt[e] = head[a]; head[a] = e++;
            to[e] = a; nxt[e] = head[b]; head[b] = e++;
        }
        long[] sum = new long[n];
        for (int i = 0; i < n; i++) sum[i] = ni();
        int[] order = new int[n], par = new int[n];
        int sz = 0;
        int[] st = new int[n];
        int top = 0;
        st[top++] = 0; par[0] = -1;
        while (top > 0) {
            int u = st[--top];
            order[sz++] = u;
            for (int e = head[u]; e >= 0; e = nxt[e]) if (to[e] != par[u]) { par[to[e]] = u; st[top++] = to[e]; }
        }
        for (int i = n - 1; i > 0; i--) sum[par[order[i]]] += sum[order[i]];
        ch = new int[2][n * (B + 1) + 2];
        long best = 0;
        int[] it = new int[n];
        for (int i = 0; i < n; i++) it[i] = head[i];
        top = 0;
        st[top++] = 0;
        best = Math.max(best, query(sum[0]));
        while (top > 0) {
            int u = st[top - 1];
            int e = it[u];
            while (e >= 0 && to[e] == par[u]) e = nxt[e];
            if (e >= 0) {
                it[u] = nxt[e];
                int v = to[e];
                best = Math.max(best, query(sum[v]));
                st[top++] = v;
            } else {
                insert(sum[u]);
                top--;
            }
        }
        System.out.println(best);
    }
}`), tc: 'O(n · 47)', sc: 'O(n · 47)', why: 'One trie walk per node.', gain: 'An explicit stack avoids deep recursion on long paths.' },
    ],
    edgeCases: ['A path: every pair overlaps, so 0.', 'Sums reach 5 · 10¹³: 47 bits.', 'Querying an empty trie gives 0.'],
    related: ['a2z-max-xor-pair', 'a2z-trie', 'a2z-diameter'],
  },
  {
    id: 'lc-maximum-genetic-difference-query',
    gist: 'A rooted tree is given by parents (−1 for the root). For each query (node, val), print the largest val XOR p over every p on the path from node up to the root (node included). The first line holds n and q, the second the parents, then q queries.',
    example: 'parents −1 0 1 1, queries (0,2) (3,2) (2,5) → 2 3 7.',
    intuition: 'Group queries by node. Walk the tree once with DFS: on entering a node, add its label to a binary trie; on leaving, remove it. While you are at a node, the trie holds exactly its ancestors, so each query is one greedy trie walk.',
    pattern: { name: 'Offline DFS with an add/remove trie', signals: ['Query over the root-to-node path', 'Maximise XOR'] },
    dryRun: {
      input: 'parents −1 0 1 1, query (3, 2)',
      steps: [
        { note: 'Path to node 3: 3, 1, 0.', state: '' },
        { note: '2 ^ 3 = 1, 2 ^ 1 = 3, 2 ^ 0 = 2.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk up per query', idea: 'Climb from the node to the root.', code: java`
// for each query: for p = node; p != -1; p = parent[p]`, tc: 'O(q · n)', sc: 'O(1)', why: '3 · 10⁹ steps on a long chain.' },
      { level: 'optimal', name: 'Trie with counts', idea: 'Each trie node counts how many labels pass through it, so removal just lowers counts.', code: prog(HEAD, READ, java`
    static final int B = 17;
    static int[][] ch;
    static int[] c;
    static int cnt = 1;

    static void add(int x, int d) {
        int t = 0;
        for (int b = B; b >= 0; b--) {
            int bit = x >> b & 1;
            if (ch[bit][t] == 0) ch[bit][t] = cnt++;
            t = ch[bit][t];
            c[t] += d;
        }
    }

    static int best(int x) {
        int t = 0, r = 0;
        for (int b = B; b >= 0; b--) {
            int bit = x >> b & 1, want = bit ^ 1;
            if (ch[want][t] != 0 && c[ch[want][t]] > 0) { r |= 1 << b; t = ch[want][t]; } else t = ch[bit][t];
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] head = new int[n], nxt = new int[n];
        Arrays.fill(head, -1);
        int root = 0;
        for (int i = 0; i < n; i++) {
            int p = ni();
            if (p < 0) root = i; else { nxt[i] = head[p]; head[p] = i; }
        }
        int[] qHead = new int[n], qNext = new int[q], qVal = new int[q], ans = new int[q];
        Arrays.fill(qHead, -1);
        for (int i = 0; i < q; i++) { int node = ni(); qVal[i] = ni(); qNext[i] = qHead[node]; qHead[node] = i; }
        ch = new int[2][n * (B + 1) + 2];
        c = new int[n * (B + 1) + 2];
        int[] st = new int[n], it = new int[n];
        int top = 0;
        st[top++] = root; it[root] = head[root]; add(root, 1);
        for (int k = qHead[root]; k >= 0; k = qNext[k]) ans[k] = best(qVal[k]);
        while (top > 0) {
            int u = st[top - 1];
            int v = it[u];
            if (v >= 0) {
                it[u] = nxt[v];
                add(v, 1);
                for (int k = qHead[v]; k >= 0; k = qNext[k]) ans[k] = best(qVal[k]);
                it[v] = head[v];
                st[top++] = v;
            } else { add(u, -1); top--; }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) sb.append(ans[i]).append(i + 1 < q ? " " : "\n");
        System.out.print(sb);
    }
}`), tc: 'O((n + q) · 18)', sc: 'O(n · 18)', why: 'Each node is added and removed once.', gain: 'The trie only ever holds the current path.' },
    ],
    edgeCases: ['The node itself counts.', 'Root queries see only the root.', 'Values up to 2 · 10⁵ need 18 bits.'],
    related: ['a2z-max-xor-queries', 'a2z-max-xor-pair', 'a2z-trie-ii'],
  },
  {
    id: 'lc-count-paths-that-can-form-a-palindrome-in-a-tree',
    gist: 'A tree rooted at 0 has a letter on each edge (s[i] is the letter on the edge from parent[i] to i). Count pairs u < v whose path letters can be rearranged into a palindrome. The first line holds n (up to 10⁵), the second the parents, the third s.',
    example: 'parents −1 0 0 1 1 2, s acaabc → 8. parents −1 0 0 0 0, s aaaaa → 10.',
    intuition: 'Letters can form a palindrome when at most one appears an odd number of times. Give each node a 26-bit mask of letter parities from the root. The path u–v has parity mask[u] XOR mask[v], since the shared part cancels. So count pairs whose masks are equal or differ in one bit.',
    pattern: { name: 'Parity masks plus a counting map', signals: ['Rearrange into a palindrome', 'Paths decompose through the root'] },
    dryRun: {
      input: 'parents −1 0 0 0 0, s aaaaa',
      steps: [
        { note: 'Masks: 0, a, a, a, a.', state: '' },
        { note: 'Every pair differs by 0 or 1 bit.', state: '10' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every pair', idea: 'Find each path and count letters.', code: java`
// O(n²) pairs, O(n) each`, tc: 'O(n³)', sc: 'O(n)', why: 'n is 10⁵.' },
      { level: 'optimal', name: 'Mask counting', idea: 'For each node in BFS order, add seen[mask] plus seen[mask ^ (1 << b)] for 26 bits, then record its mask.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] par = new int[n];
        for (int i = 0; i < n; i++) par[i] = Integer.parseInt(st.nextToken());
        String s = br.readLine().trim();
        int[] head = new int[n], nxt = new int[n];
        Arrays.fill(head, -1);
        for (int i = 1; i < n; i++) { nxt[i] = head[par[i]]; head[par[i]] = i; }
        int[] mask = new int[n], q = new int[n];
        int h = 0, t = 0;
        q[t++] = 0;
        HashMap<Integer, Integer> seen = new HashMap<>();
        long ans = 0;
        while (h < t) {
            int u = q[h++];
            int m = mask[u];
            ans += seen.getOrDefault(m, 0);
            for (int b = 0; b < 26; b++) ans += seen.getOrDefault(m ^ (1 << b), 0);
            seen.merge(m, 1, Integer::sum);
            for (int v = head[u]; v >= 0; v = nxt[v]) { mask[v] = m ^ (1 << (s.charAt(v) - 'a')); q[t++] = v; }
        }
        System.out.println(ans);
    }
}`), tc: 'O(26 · n)', sc: 'O(n)', why: '27 lookups per node.', gain: 'Counting each pair when its later node arrives counts it once.' },
    ],
    edgeCases: ['Equal masks: an even path, always fine.', 'Answers reach about 5 · 10⁹: use long.', 's[0] is not used.'],
    related: ['a2z-subarray-xor-k', 'a2z-valid-palindrome', 'a2z-lca-bt'],
  },
  {
    id: 'lc-maximum-points-after-collecting-coins-from-all-nodes',
    gist: 'A tree rooted at 0 has coins on each node. Collect nodes top-down. At each node either take coins − k, or take coins / 2 (rounded down) and halve every coin count in its subtree. Print the most points. The first line holds n and k, then n − 1 edges, then the coins (up to 10⁴).',
    example: 'path 0-1-2-3, coins 10 10 3 3, k 5 → 11. star 0-1 0-2, coins 8 4 4, k 0 → 16.',
    intuition: 'What matters at a node is how many halvings are already in force above it. Coins are at most 10⁴, so after 14 halvings every value is 0 and more halvings change nothing. dp[u][h] = best for u’s subtree when h halvings are active.',
    pattern: { name: 'Tree DP with a small extra dimension', signals: ['Choice affects the whole subtree', 'Values shrink quickly'] },
    dryRun: {
      input: 'path, coins 10 10 3 3, k 5',
      steps: [
        { note: 'Take 10 − 5 and 10 − 5.', state: '10' },
        { note: 'At 3: halving gives 1. The last node then holds 1, and halving again gives 0.', state: '11' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try both choices everywhere', idea: '2ⁿ combinations.', code: java`
// for each node: two options`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'n is 10⁵.' },
      { level: 'optimal', name: 'dp[u][h], h ≤ 14', idea: 'dp[u][h] = max((c >> h) − k + Σ dp[v][h], (c >> (h + 1)) + Σ dp[v][min(h + 1, 14)]).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] head = new int[n], nxt = new int[2 * n], to = new int[2 * n];
        Arrays.fill(head, -1);
        for (int i = 0, e = 0; i < n - 1; i++) {
            int a = ni(), b = ni();
            to[e] = b; nxt[e] = head[a]; head[a] = e++;
            to[e] = a; nxt[e] = head[b]; head[b] = e++;
        }
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = ni();
        final int H = 15;
        int[] order = new int[n], par = new int[n], st = new int[n];
        int sz = 0, top = 0;
        st[top++] = 0; par[0] = -1;
        while (top > 0) {
            int u = st[--top];
            order[sz++] = u;
            for (int e = head[u]; e >= 0; e = nxt[e]) if (to[e] != par[u]) { par[to[e]] = u; st[top++] = to[e]; }
        }
        long[][] sum = new long[n][H];
        long[][] dp = new long[n][H];
        for (int i = n - 1; i >= 0; i--) {
            int u = order[i];
            for (int h = 0; h < H; h++) {
                int nh = Math.min(h + 1, H - 1);
                long a = (coins[u] >> h) - k + sum[u][h];
                long b = (coins[u] >> (h + 1)) + sum[u][nh];
                dp[u][h] = Math.max(a, b);
            }
            if (par[u] >= 0) for (int h = 0; h < H; h++) sum[par[u]][h] += dp[u][h];
        }
        System.out.println(dp[0][0]);
    }
}`), tc: 'O(15 · n)', sc: 'O(15 · n)', why: 'Each node has 15 states.', gain: 'Children are summed into the parent, so no adjacency walk is needed after the order is fixed.' },
    ],
    edgeCases: ['k = 0: never halve.', 'Huge k: halving everywhere.', 'Points can be negative: coins − k may be below 0.'],
    related: ['a2z-max-path-sum', 'a2z-diameter', 'a2z-ninja-training'],
  },
  {
    id: 'lc-count-the-number-of-square-free-subsets',
    gist: 'Count non-empty subsets of nums whose product is square-free (no square number above 1 divides it), mod 10⁹ + 7. The first line holds n (up to 1000), the second the numbers (1 to 30).',
    example: '3 4 4 5 → 3. 1 → 1.',
    intuition: 'Numbers up to 30 use only 10 primes. A product is square-free when no prime appears twice, so give each usable number a 10-bit mask of its primes and never combine overlapping masks. Numbers with a squared factor (4, 8, 9, 12, …) can never be used.',
    pattern: { name: 'Bitmask DP over small primes', signals: ['Values at most 30', 'No repeated prime'] },
    dryRun: {
      input: '3 4 4 5',
      steps: [
        { note: '4 has a squared factor: skip both.', state: '' },
        { note: '{3}, {5}, {3, 5}.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets', idea: 'Multiply and test each subset.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(1)', why: 'n is 1000.' },
      { level: 'optimal', name: 'dp[mask] per number', idea: 'For each usable number with mask m, add dp[mask] into dp[mask | m] when they do not overlap, going down through masks.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        final long MOD = 1_000_000_007L;
        int[] primes = { 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 };
        long[] dp = new long[1 << 10];
        dp[0] = 1;
        for (int i = 0; i < n; i++) {
            int v = ni(), m = 0;
            boolean ok = true;
            for (int p = 0; p < 10 && ok; p++) {
                if (v % primes[p] == 0) {
                    if (v % (primes[p] * primes[p]) == 0) ok = false;
                    m |= 1 << p;
                }
            }
            if (!ok) continue;
            for (int mask = (1 << 10) - 1; mask >= 0; mask--)
                if ((mask & m) == 0 && dp[mask] != 0) dp[mask | m] = (dp[mask | m] + dp[mask]) % MOD;
        }
        long ans = MOD - 1;
        for (long x : dp) ans = (ans + x) % MOD;
        System.out.println(ans);
    }
}`), tc: 'O(1024 · n)', sc: 'O(1024)', why: 'One sweep of masks per number.', gain: 'Going down through masks keeps each number used at most once. The 1s have mask 0 and double every count, as they should.' },
    ],
    edgeCases: ['Ones multiply nothing, so each one doubles the count.', 'The empty subset is removed at the end.', 'A number like 6 uses two primes at once.'],
    related: ['a2z-prime-factors', 'a2z-count-subsets-sum-k', 'a2z-subsets'],
  },
  {
    id: 'lc-split-the-array-to-make-coprime-products',
    gist: 'Print the smallest index i so that the product of nums[0..i] and the product of nums[i + 1..n − 1] share no prime factor, or −1. The first line holds n (up to 10⁴), the second the numbers (up to 10⁶).',
    example: '4 7 8 15 3 5 → 2. 4 7 15 8 3 5 → −1.',
    intuition: 'A split works when every prime seen on the left never shows up again on the right. So record the last index where each prime appears. Walk left to right keeping the furthest last-index of any prime so far; the first i where that reach is i itself is the answer.',
    pattern: { name: 'Last occurrence and reach', signals: ['Split so the two sides share nothing', 'Like partition labels'] },
    dryRun: {
      input: '4 7 8 15 3 5',
      steps: [
        { note: 'Last index: 2 → 2, 7 → 1, 3 → 4, 5 → 5.', state: '' },
        { note: 'i = 0: reach 2. i = 1: reach 2. i = 2: reach 2 = i.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'GCD of products', idea: 'For each split, check gcd of the two products with big numbers.', code: java`
// BigInteger products per split`, tc: 'huge', sc: 'O(n)', why: 'Products have tens of thousands of digits.' },
      { level: 'optimal', name: 'Smallest-prime sieve, then sweep', idea: 'Factor each number with a sieve, record last positions, then sweep.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        int mx = 2;
        for (int i = 0; i < n; i++) { a[i] = ni(); mx = Math.max(mx, a[i]); }
        int[] spf = new int[mx + 1];
        for (int i = 2; i <= mx; i++)
            if (spf[i] == 0) for (int j = i; j <= mx; j += i) if (spf[j] == 0) spf[j] = i;
        int[] last = new int[mx + 1];
        for (int i = 0; i < n; i++)
            for (int x = a[i]; x > 1; ) { int p = spf[x]; last[p] = i; while (x % p == 0) x /= p; }
        int reach = 0;
        for (int i = 0; i < n - 1; i++) {
            for (int x = a[i]; x > 1; ) { int p = spf[x]; reach = Math.max(reach, last[p]); while (x % p == 0) x /= p; }
            if (reach == i) { System.out.println(i); return; }
        }
        System.out.println(-1);
    }
}`), tc: 'O(M log log M + n log M)', sc: 'O(M)', why: 'Each number has at most 7 distinct primes.', gain: 'No large products at all.' },
    ],
    edgeCases: ['The split must leave both sides non-empty: i ≤ n − 2.', 'Ones have no primes and never block.', 'n = 1: −1.'],
    related: ['a2z-prime-factors', 'a2z-count-primes', 'a2z-gcd'],
  },
  {
    id: 'lc-the-score-of-students-solving-math-expression',
    gist: 'An expression of single digits with + and * is given. Each student’s answer earns 5 points if it is correct (with * before +), or else 2 points if it equals the result of some other order of evaluation and is at most 1000. Print the total. The first line holds s, the second n, the third the answers.',
    example: '7+3*1*2, answers 20 13 42 → 7. 3+5*2, answers 13 0 10 13 13 16 16 → 19.',
    intuition: 'Every order of evaluation is a way of putting brackets. Interval DP gives the set of possible values for each range of digits, combining left and right sets at each operator. Values above 1000 never earn points, so drop them to keep the sets small.',
    pattern: { name: 'Interval DP of value sets', signals: ['All ways to bracket an expression', 'Small value cap'] },
    dryRun: {
      input: '3+5*2',
      steps: [
        { note: 'Correct: 3 + 10 = 13.', state: '' },
        { note: 'Other bracket: (3 + 5) · 2 = 16.', state: '{13, 16}' },
        { note: '13 ×3 → 15, 16 ×2 → 4.', state: '19' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursive split', idea: 'Recompute all results for each range on each call.', code: java`
// diffWaysToCompute without memo`, tc: 'Catalan(n)', sc: 'O(n)', why: 'Exponential in operators.' },
      { level: 'optimal', name: 'Memoised sets ≤ 1000', idea: 'set[i][j] for digit range i..j; combine set[i][k] and set[k+1][j] through operator k.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int d = (s.length() + 1) / 2;
        int[] dig = new int[d];
        char[] op = new char[d];
        for (int i = 0; i < d; i++) { dig[i] = s.charAt(2 * i) - '0'; if (i < d - 1) op[i] = s.charAt(2 * i + 1); }
        int correct = 0, term = dig[0];
        for (int i = 0; i < d - 1; i++) {
            if (op[i] == '*') term *= dig[i + 1];
            else { correct += term; term = dig[i + 1]; }
        }
        correct += term;
        boolean[][][] can = new boolean[d][d][1001];
        int[][][] vals = new int[d][d][];
        for (int i = 0; i < d; i++) { can[i][i][dig[i]] = true; vals[i][i] = new int[] { dig[i] }; }
        for (int len = 2; len <= d; len++)
            for (int i = 0; i + len - 1 < d; i++) {
                int j = i + len - 1;
                for (int k = i; k < j; k++)
                    for (int x : vals[i][k])
                        for (int y : vals[k + 1][j]) {
                            int v = op[k] == '+' ? x + y : x * y;
                            if (v <= 1000) can[i][j][v] = true;
                        }
                int c = 0;
                for (int v = 0; v <= 1000; v++) if (can[i][j][v]) c++;
                vals[i][j] = new int[c];
                c = 0;
                for (int v = 0; v <= 1000; v++) if (can[i][j][v]) vals[i][j][c++] = v;
            }
        long score = 0;
        for (int i = 0; i < n; i++) {
            int a = Integer.parseInt(st.nextToken());
            if (a == correct) score += 5;
            else if (a <= 1000 && can[0][d - 1][a]) score += 2;
        }
        System.out.println(score);
    }
}`), tc: 'O(d³ · V²), V ≤ 1001', sc: 'O(d² · V)', why: 'Only 16 digits, and each range keeps a list of its reachable values.', gain: 'Capping at 1000 bounds every set, and walking lists skips values that cannot happen.' },
    ],
    edgeCases: ['The correct answer also appears in the set, but earns 5, not 7.', 'Wrong-order answers above 1000 earn nothing.', 'A single digit: only one value.'],
    related: ['a2z-boolean-parenthesization', 'a2z-mcm', 'a2z-expression-add-operators'],
  },
  {
    id: 'lc-palindrome-pairs',
    gist: 'Given unique words, list every pair (i, j), i ≠ j, where words[i] + words[j] is a palindrome. Print the number of pairs, then the pairs sorted, one per line. The first line holds n, then one word per line (a word may be empty).',
    example: 'abcd dcba lls s sssll → 4 pairs: (0,1) (1,0) (2,4) (3,2). bat tab cat → (0,1) (1,0).',
    intuition: 'Cut each word into a left part and a right part. If the left part is a palindrome and the reverse of the right part is another word, that word goes in front. If the right part is a palindrome and the reverse of the left part is another word, that word goes behind. A hash map from word to index answers “is this reversed piece a word?” in O(length).',
    pattern: { name: 'Split points plus a reverse map', signals: ['Concatenations that are palindromes', 'Many words, short lengths'] },
    dryRun: {
      input: 'lls, s',
      steps: [
        { note: 'lls = ll + s: ll is a palindrome, reverse of s is s, a word.', state: '' },
        { note: 's goes in front: s + lls = slls.', state: '(3, 2)' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All pairs', idea: 'Join every pair and check.', code: java`
// O(n² · L)`, tc: 'O(n² · L)', sc: 'O(L)', why: '25 million pairs of 300 letters.' },
      { level: 'optimal', name: 'Every split of every word', idea: 'For each cut, check one side is a palindrome and look up the reversed other side.', code: prog(HEAD, java`
    static boolean pal(String s, int i, int j) {
        while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
        return true;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] w = new String[n];
        HashMap<String, Integer> idx = new HashMap<>();
        for (int i = 0; i < n; i++) { String line = br.readLine(); w[i] = line == null ? "" : line.trim(); idx.put(w[i], i); }
        TreeSet<Long> out = new TreeSet<>();
        for (int i = 0; i < n; i++) {
            String s = w[i];
            int L = s.length();
            for (int cut = 0; cut <= L; cut++) {
                if (pal(s, 0, cut - 1)) {
                    Integer j = idx.get(new StringBuilder(s.substring(cut)).reverse().toString());
                    if (j != null && j != i) out.add((long) j * n + i);
                }
                if (pal(s, cut, L - 1)) {
                    Integer j = idx.get(new StringBuilder(s.substring(0, cut)).reverse().toString());
                    if (j != null && j != i) out.add((long) i * n + j);
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        sb.append(out.size()).append('\n');
        for (long p : out) sb.append(p / n).append(' ').append(p % n).append('\n');
        System.out.print(sb);
    }
}`), tc: 'O(n · L²)', sc: 'O(n · L)', why: 'L + 1 cuts per word, O(L) work each.', gain: 'A set removes the pairs that two different cuts both find.' },
    ],
    edgeCases: ['The empty word pairs with every palindrome, both ways.', 'A word and its exact reverse pair both ways.', 'i ≠ j: a palindrome does not pair with itself.'],
    related: ['a2z-valid-palindrome', 'a2z-trie', 'a2z-longest-palindromic-substring'],
  },
];
