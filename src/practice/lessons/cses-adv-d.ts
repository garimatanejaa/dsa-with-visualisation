import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        int r = 0;
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }`;

// Number theoretic transform with two primes and the Chinese remainder theorem:
// exact products as long as every coefficient of the result is below M1 · M2 ≈ 1.6·10^17.
const NTT = java`
    static final long M1 = 998244353L, M2 = 167772161L;      // both have primitive root 3

    static long power(long b, long e, long m) {
        long r = 1;
        b %= m;
        while (e > 0) {
            if ((e & 1) == 1) r = r * b % m;
            b = b * b % m;
            e >>= 1;
        }
        return r;
    }

    static void ntt(long[] a, boolean invert, long mod) {
        int n = a.length;
        for (int i = 1, j = 0; i < n; i++) {                  // bit-reversal order
            int bit = n >> 1;
            for (; (j & bit) != 0; bit >>= 1) j ^= bit;
            j ^= bit;
            if (i < j) { long t = a[i]; a[i] = a[j]; a[j] = t; }
        }
        for (int len = 2; len <= n; len <<= 1) {
            long w = power(3, (mod - 1) / len, mod);
            if (invert) w = power(w, mod - 2, mod);
            int half = len >> 1;
            long[] ws = new long[half];
            ws[0] = 1;
            for (int i = 1; i < half; i++) ws[i] = ws[i - 1] * w % mod;
            for (int i = 0; i < n; i += len) {
                for (int j = 0; j < half; j++) {
                    long u = a[i + j], v = a[i + j + half] * ws[j] % mod;
                    a[i + j] = u + v < mod ? u + v : u + v - mod;
                    a[i + j + half] = u - v >= 0 ? u - v : u - v + mod;
                }
            }
        }
        if (invert) {
            long inv = power(n, mod - 2, mod);
            for (int i = 0; i < n; i++) a[i] = a[i] * inv % mod;
        }
    }

    static long[] convolveMod(long[] a, long[] b, int size, long mod) {
        long[] fa = Arrays.copyOf(a, size), fb = Arrays.copyOf(b, size);
        ntt(fa, false, mod);
        ntt(fb, false, mod);
        for (int i = 0; i < size; i++) fa[i] = fa[i] * fb[i] % mod;
        ntt(fa, true, mod);
        return fa;
    }

    static long[] convolve(long[] a, long[] b) {               // inputs must be below M2
        int need = a.length + b.length - 1, size = 1;
        while (size < need) size <<= 1;
        long[] r1 = convolveMod(a, b, size, M1), r2 = convolveMod(a, b, size, M2);
        long inv = power(M1 % M2, M2 - 2, M2);
        long[] c = new long[need];
        for (int i = 0; i < need; i++) {
            long t = ((r2[i] - r1[i] % M2) % M2 + M2) % M2 * inv % M2;
            c[i] = r1[i] + M1 * t;                              // the unique value below M1·M2
        }
        return c;
    }`;

export const ADV_D: Lesson[] = [
  {
    id: 'cses-2111',
    gist: 'Every apple and banana has a weight from 1 to k. For each total w from 2 to 2k, count the (apple, banana) pairs whose weights add up to w.',
    example: 'k = 5, apples 5 2 5, bananas 4 3 2 3: the counts for w = 2..10 are 0 0 1 2 1 2 4 2 0.',
    intuition:
      'Only the weights matter, so count them: A[x] apples weigh x, B[y] bananas weigh y. The answer for w is the sum of A[x]·B[w − x] over x. That is exactly the coefficient of t^w when you multiply the polynomials ΣA[x]t^x and ΣB[y]t^y. Multiplying polynomials directly is O(k²), but a fast Fourier transform (here its exact integer version, the number theoretic transform) does it in O(k log k).',
    pattern: { name: 'Convolution with FFT / NTT', signals: ['For every total w, sum f(x)·g(w − x)', 'Counting pairs by their sum', 'k up to about 10^5 or 10^6, so k² is too slow'] },
    dryRun: {
      input: 'k = 5; apples 5 2 5; bananas 4 3 2 3',
      steps: [
        { note: 'Counts: A[2] = 1, A[5] = 2; B[2] = 1, B[3] = 2, B[4] = 1.', state: 'A = (x² + 2x⁵), B = (x² + 2x³ + x⁴)' },
        { note: 'Multiply: x⁴ + 2x⁵ + x⁶ + 2x⁷ + 4x⁸ + 2x⁹.', state: '' },
        { note: 'Read the coefficients for w = 2..10.', state: '0 0 1 2 1 2 4 2 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair',
        idea: 'Loop over all apples and bananas.',
        code: java`
for (int x : apples) for (int y : bananas) cnt[x + y]++;`,
        tc: 'O(n·m)',
        sc: 'O(k)',
        why: '4·10^10 pairs.',
      },
      {
        level: 'better',
        name: 'Weight counts, then all weight pairs',
        idea: 'Group equal weights first.',
        code: java`
for (int x = 1; x <= k; x++) if (A[x] > 0) for (int y = 1; y <= k; y++) cnt[x + y] += A[x] * B[y];`,
        tc: 'O(k²)',
        sc: 'O(k)',
        why: 'Still 4·10^10 when all weights are different.',
        gain: 'Independent of n and m.',
      },
      {
        level: 'optimal',
        name: 'Number theoretic transform',
        idea: 'Multiply the two count polynomials with NTT modulo two primes and rebuild the exact counts with the Chinese remainder theorem.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${NTT}

    public static void main(String[] args) throws IOException {
        int k = nextInt(), n = nextInt(), m = nextInt();
        long[] A = new long[k + 1], B = new long[k + 1];
        for (int i = 0; i < n; i++) A[nextInt()]++;
        for (int i = 0; i < m; i++) B[nextInt()]++;
        long[] c = convolve(A, B);
        StringBuilder sb = new StringBuilder();
        for (int w = 2; w <= 2 * k; w++) sb.append(c[w]).append(w < 2 * k ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(k log k)',
        sc: 'O(k)',
        why: 'Each transform is O(size log size), with size the next power of two above 2k.',
        gain: 'From 4·10^10 to about 4·10^7 steps.',
      },
    ],
    edgeCases: [
      'A count can reach 4·10^10, more than one prime: that is why two primes and CRT are used.',
      'k = 1: only w = 2 is printed.',
      'Weights that nobody has just stay zero in the count arrays.',
    ],
    related: ['cses-2112', 'cses-2113', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2112',
    gist: 'Given a 0/1 string, for each distance k from 1 to n − 1 count the pairs of positions that both hold a 1 and are exactly k apart.',
    example: 'For 1001011010 the counts for k = 1..9 are 1 2 3 0 2 1 0 1 0.',
    intuition:
      'The count for distance d is Σ a[i]·a[i + d]. Reverse a copy of the string into b, so b[j] = a[n − 1 − j]. Then the product polynomial c = a · b has c[t] = Σ a[i]·a[n − 1 − t + i], and the gap between the two positions is n − 1 − t. So one convolution gives every distance at once: the answer for d is c[n − 1 − d]. This trick, reversing one side to turn a “difference” into a “sum”, is the standard way to use FFT for correlations.',
    pattern: { name: 'Correlation = convolution with a reversed array', signals: ['Answer for every shift or distance', 'Σ a[i]·b[i + d]', 'n around 2·10^5'] },
    dryRun: {
      input: '1001011010 (ones at 0, 3, 5, 6, 8)',
      steps: [
        { note: 'Distance 1: only (5, 6).', state: '1' },
        { note: 'Distance 3: (0, 3), (3, 6), (5, 8).', state: '3' },
        { note: 'Convolution of the string with its reverse gives all distances together.', state: '1 2 3 0 2 1 0 1 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs of ones',
        idea: 'Check each pair of positions.',
        code: java`
for (int i = 0; i < n; i++) if (s[i] == '1') for (int j = i + 1; j < n; j++) if (s[j] == '1') cnt[j - i]++;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '2·10^10 checks for an all-ones string.',
      },
      {
        level: 'better',
        name: 'Bitset shifts',
        idea: 'For each d, popcount(bits AND (bits shifted by d)).',
        code: java`
for (int d = 1; d < n; d++) cnt[d] = bits.and(bits.shiftRight(d)).cardinality();`,
        tc: 'O(n²/64)',
        sc: 'O(n)',
        why: 'About 6·10^8 word operations: too slow for 1 second.',
        gain: '64 positions per machine word.',
      },
      {
        level: 'optimal',
        name: 'Convolution with the reversed string',
        idea: 'One NTT product gives the answer for every distance.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${NTT}

    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        StringBuilder s = new StringBuilder();
        int ch = in.read();
        while (ch != '0' && ch != '1') ch = in.read();
        while (ch == '0' || ch == '1') { s.append((char) ch); ch = in.read(); }
        int n = s.length();
        long[] a = new long[n], b = new long[n];
        for (int i = 0; i < n; i++) {
            a[i] = s.charAt(i) - '0';
            b[n - 1 - i] = a[i];                                // reversed copy
        }
        long[] c = convolve(a, b);
        StringBuilder sb = new StringBuilder();
        for (int d = 1; d < n; d++) sb.append(c[n - 1 - d]).append(d < n - 1 ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Three transforms per prime on arrays of about 2^19.',
        gain: 'All n − 1 answers in one product.',
      },
    ],
    edgeCases: [
      'All zeros: every count is 0.',
      'n = 2: one answer, 1 only if both are ones.',
      'Counts fit in one prime here, but the shared two-prime code is still correct.',
    ],
    related: ['cses-2111', 'cses-2113', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2113',
    gist: 'Slide a mask of m numbers across a signal of n numbers, from the first position where they overlap to the last. At every position, print the sum of products of the overlapping values.',
    example: 'Signal 1 3 2 1 4 and mask 1 2 3 give 3 11 13 10 16 9 4.',
    intuition:
      'At the first position only the mask’s last value touches the signal’s first value. In general the value at position t pairs signal[i] with mask[m − 1 − (t − i)]. If you reverse the mask into r, that is Σ signal[i]·r[t − i], a plain convolution of the signal with the reversed mask. So the whole answer is one polynomial product of length n + m − 1.',
    pattern: { name: 'Sliding dot product = convolution', signals: ['Slide a pattern over a sequence', 'Sum of products at every offset', 'Both lengths up to about 10^5'] },
    dryRun: {
      input: 'signal 1 3 2 1 4; mask 1 2 3',
      steps: [
        { note: 'Reversed mask: 3 2 1.', state: '' },
        { note: 't = 0: 1·3 = 3. t = 1: 1·2 + 3·3 = 11. t = 2: 1·1 + 3·2 + 2·3 = 13.', state: '3 11 13' },
        { note: 'Continue to t = 6: 4·1 = 4.', state: '3 11 13 10 16 9 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Direct sliding',
        idea: 'For each position, add up the overlapping products.',
        code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) out[i + (m - 1 - j)] += a[i] * b[j];`,
        tc: 'O(n·m)',
        sc: 'O(n + m)',
        why: '4·10^10 multiplications.',
      },
      {
        level: 'better',
        name: 'Karatsuba multiplication',
        idea: 'Split each polynomial in halves and use three half-size products instead of four.',
        code: java`
// (aL + aH x^h)(bL + bH x^h) = aLbL + ((aL+aH)(bL+bH) − aLbL − aHbH) x^h + aHbH x^2h`,
        tc: 'O(n^1.585)',
        sc: 'O(n)',
        why: 'About 2.5·10^8 operations for 2·10^5: borderline.',
        gain: 'Sub-quadratic with exact integers.',
      },
      {
        level: 'optimal',
        name: 'NTT with a reversed mask',
        idea: 'One exact product of the signal and the reversed mask.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${NTT}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        long[] a = new long[n], r = new long[m];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        for (int j = 0; j < m; j++) r[m - 1 - j] = nextInt();  // store the mask reversed
        long[] c = convolve(a, r);
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < n + m - 1; t++) sb.append(c[t]).append(t < n + m - 2 ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log(n + m))',
        sc: 'O(n + m)',
        why: 'A constant number of transforms of size about 2^19.',
        gain: 'From 4·10^10 to about 10^7 steps per transform.',
      },
    ],
    edgeCases: [
      'Sums reach 2·10^5 · 100 · 100 = 2·10^9, above int: keep long.',
      'n = m = 1: a single product.',
      'The mask may be longer than the signal; the formula does not care.',
    ],
    related: ['cses-2111', 'cses-2112', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2133',
    gist: 'A graph starts with some edges, then edges are added and removed one at a time. Print the number of connected components before the first event and after each event.',
    example: 'Nodes 1..5 with edges 1–4, 2–3, 3–5: 2 components. Add 2–5: still 2. Remove 3–5: still 2. Add 1–2: 1.',
    intuition:
      'Union-find handles adding edges, but it cannot undo a union. Since we know all events in advance, turn every edge into a time interval during which it exists. Build a segment tree over time and put each edge into the O(log k) nodes that cover its interval. Then walk the tree depth-first: entering a node, union its edges; at a leaf, the component count is the answer for that moment; leaving a node, undo exactly the unions it made. Undoing works if the union-find uses union by size and no path compression, because then each union changes just one parent pointer, which a stack can restore.',
    pattern: { name: 'Offline dynamic connectivity (segment tree over time + rollback DSU)', signals: ['Edges added and removed', 'All queries known in advance', 'Only connectivity questions'] },
    dryRun: {
      input: '1–4, 2–3, 3–5; +2–5, −3–5, +1–2',
      steps: [
        { note: 'Intervals over states 0..3: 1–4 [0,3], 2–3 [0,3], 3–5 [0,1], 2–5 [1,3], 1–2 [3,3].', state: '' },
        { note: 'Root [0,3] unions 1–4 and 2–3: 3 components.', state: '3' },
        { note: 'Left half [0,1] adds 3–5: 2. Its leaves: state 0 = 2; state 1 also adds 2–5 (same set): 2.', state: '2 2' },
        { note: 'Undo 3–5, go right [2,3], add 2–5: 2. Leaf 2 = 2; leaf 3 adds 1–2: 1.', state: '2 2 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Rebuild after every event',
        idea: 'Run a fresh union-find over the current edge set.',
        code: java`
for (int t = 0; t <= k; t++) { apply(event[t]); reset(); for (long e : current) union(e); print(comps); }`,
        tc: 'O(k·(n + m))',
        sc: 'O(n + m)',
        why: '2·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Blocks of √k events',
        idea: 'Edges not touched in a block are unioned once; each query in the block adds only the few touched edges, with rollback.',
        code: java`
// per block: base DSU from untouched edges; per event: add the at most √k touched edges alive now, answer, roll back`,
        tc: 'O((m + k)·√k·log n)',
        sc: 'O(n + m + k)',
        why: 'About 10^8 or more: slow in Java.',
        gain: 'Reuses most of the work inside a block.',
      },
      {
        level: 'optimal',
        name: 'Segment tree over time with rollback union-find',
        idea: 'Each edge lives in O(log k) nodes; a DFS unions on the way down and undoes on the way up.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static int[] par, size, stack;
    static int top = 0, comps;
    static int[] head, nxt, eu, ev;
    static int cnt = 0;
    static long[] ans;

    static int find(int x) { while (par[x] != x) x = par[x]; return x; }

    static void union(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return;
        if (size[a] < size[b]) { int t = a; a = b; b = t; }
        par[b] = a; size[a] += size[b]; stack[top++] = b; comps--;
    }

    static void rollback(int to) {
        while (top > to) {
            int b = stack[--top], a = par[b];
            size[a] -= size[b]; par[b] = b; comps++;
        }
    }

    static void addEdge(int node, int l, int r, int ql, int qr, int u, int v) {
        if (qr < l || r < ql) return;
        if (ql <= l && r <= qr) {
            if (cnt == nxt.length) { nxt = Arrays.copyOf(nxt, cnt * 2); eu = Arrays.copyOf(eu, cnt * 2); ev = Arrays.copyOf(ev, cnt * 2); }
            eu[cnt] = u; ev[cnt] = v; nxt[cnt] = head[node]; head[node] = cnt++;
            return;
        }
        int mid = (l + r) >> 1;
        addEdge(2 * node, l, mid, ql, qr, u, v);
        addEdge(2 * node + 1, mid + 1, r, ql, qr, u, v);
    }

    static void dfs(int node, int l, int r) {
        int snap = top;
        for (int e = head[node]; e != -1; e = nxt[e]) union(eu[e], ev[e]);
        if (l == r) ans[l] = comps;
        else {
            int mid = (l + r) >> 1;
            dfs(2 * node, l, mid);
            dfs(2 * node + 1, mid + 1, r);
        }
        rollback(snap);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), k = nextInt();
        int total = m + k;
        int[] U = new int[total], V = new int[total], L = new int[total], R = new int[total];
        HashMap<Long, Integer> open = new HashMap<>();
        int ids = 0;
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            U[ids] = a; V[ids] = b; L[ids] = 0; R[ids] = k;
            open.put((long) Math.min(a, b) * (n + 1) + Math.max(a, b), ids++);
        }
        for (int t = 1; t <= k; t++) {
            int type = nextInt(), a = nextInt(), b = nextInt();
            long key = (long) Math.min(a, b) * (n + 1) + Math.max(a, b);
            if (type == 1) {
                U[ids] = a; V[ids] = b; L[ids] = t; R[ids] = k;
                open.put(key, ids++);
            } else {
                R[open.remove(key)] = t - 1;                   // alive up to the state before removal
            }
        }
        head = new int[4 * (k + 1)];
        Arrays.fill(head, -1);
        nxt = new int[1 << 16]; eu = new int[1 << 16]; ev = new int[1 << 16];
        for (int i = 0; i < ids; i++) addEdge(1, 0, k, L[i], R[i], U[i], V[i]);
        par = new int[n + 1]; size = new int[n + 1]; stack = new int[n + 1];
        for (int i = 1; i <= n; i++) { par[i] = i; size[i] = 1; }
        comps = n;
        ans = new long[k + 1];
        dfs(1, 0, k);
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t <= k; t++) sb.append(ans[t]).append(t < k ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((m + k) log k log n)',
        sc: 'O((m + k) log k)',
        why: 'Every edge is unioned in O(log k) nodes, each union costs O(log n) without path compression.',
        gain: 'Turns deletions into undo operations, which union-find supports.',
      },
    ],
    edgeCases: [
      'An edge may be written as a b when added and b a when removed: store it by (min, max).',
      'An edge can be removed and later added again: each addition starts a new interval.',
      'Path compression would make rollback impossible, so it is left out on purpose.',
    ],
    related: ['cses-2101', 'cses-1676', '/t/graphs'],
  },
];
