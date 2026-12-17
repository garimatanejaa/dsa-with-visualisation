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
    }

    static int nextChar() throws IOException {
        int b = in.read();
        while (b <= ' ') b = in.read();
        return b;
    }`;

export const ADV_A: Lesson[] = [
  {
    id: 'cses-1628',
    gist: 'Count the subsets of up to 40 numbers whose sum is exactly x.',
    example: 'For 1 2 3 2 and x = 5 there are 3 subsets: 3 with the first 2, 3 with the second 2, and 1 + 2 + 2.',
    intuition:
      '2^40 subsets is a trillion, too many. But 2^20 is only a million. Split the array into two halves, list every subset sum of each half, and a subset of the whole array is just a choice from the left half plus a choice from the right half. So count pairs (a from the left list, b from the right list) with a + b = x: sort both lists and walk two pointers from opposite ends.',
    pattern: { name: 'Meet in the middle', signals: ['n around 40: 2^n too big, 2^(n/2) fine', 'Count or find subsets with a target', 'The answer splits into two independent halves'] },
    dryRun: {
      input: 'a = 1 2 3 2, x = 5',
      steps: [
        { note: 'Left half 1 2: sums 0 1 2 3.', state: 'L = 0 1 2 3' },
        { note: 'Right half 3 2: sums 0 2 3 5, sorted.', state: 'R = 0 2 3 5' },
        { note: 'Pairs adding to 5: 0 + 5, 2 + 3, 3 + 2. 1 needs 4, which is not in R.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subset',
        idea: 'Loop over all 2^n bitmasks.',
        code: java`
for (long mask = 0; mask < (1L << n); mask++) {
    long s = 0;
    for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) s += a[i];
    if (s == x) cnt++;
}`,
        tc: 'O(2^n · n)',
        sc: 'O(1)',
        why: '2^40 · 40 is far too much.',
      },
      {
        level: 'better',
        name: 'Halves with a hash map',
        idea: 'Store left sums in a HashMap of counts; for each right sum add count(x − sum).',
        code: java`
Map<Long, Integer> cnt = new HashMap<>();
for (long s : left) cnt.merge(s, 1, Integer::sum);
for (long s : right) ans += cnt.getOrDefault(x - s, 0);`,
        tc: 'O(2^(n/2)) expected',
        sc: 'O(2^(n/2))',
        why: 'A million boxed Longs in a HashMap is slow and memory-heavy in Java.',
        gain: 'From 2^40 to 2·2^20.',
      },
      {
        level: 'optimal',
        name: 'Halves, sorted, two pointers',
        idea: 'Build each half’s sums in a long array, sort, then match from opposite ends, multiplying runs of equal values.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static long[] sums(int[] a, int from, int to) {
        long[] s = new long[1 << (to - from)];
        int size = 1;
        for (int i = from; i < to; i++) {                // every old sum, with and without a[i]
            for (int j = 0; j < size; j++) s[size + j] = s[j] + a[i];
            size <<= 1;
        }
        return s;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long x = nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        long[] L = sums(a, 0, n / 2), R = sums(a, n / 2, n);
        Arrays.sort(L);
        Arrays.sort(R);
        int i = 0, j = R.length - 1;
        long cnt = 0;
        while (i < L.length && j >= 0) {
            long s = L[i] + R[j];
            if (s < x) i++;
            else if (s > x) j--;
            else {                                       // count equal runs on both sides
                long lv = L[i], rv = R[j], cl = 0, cr = 0;
                while (i < L.length && L[i] == lv) { cl++; i++; }
                while (j >= 0 && R[j] == rv) { cr++; j--; }
                cnt += cl * cr;
            }
        }
        System.out.println(cnt);
    }
}`,
        tc: 'O(2^(n/2) · n)',
        sc: 'O(2^(n/2))',
        why: 'Sorting a million longs and one linear walk.',
        gain: 'Primitive arrays only, no hashing.',
      },
    ],
    edgeCases: [
      'Many equal numbers (all 1s): sums repeat a lot, so count runs, not single matches. The answer can reach C(40,20) ≈ 1.4·10^11.',
      'The empty subset has sum 0 and x ≥ 1, so it never counts.',
      'Sums reach 4·10^10: use long.',
    ],
    related: ['cses-1093', 'cses-2136', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-2136',
    gist: 'Given up to 2·10^4 bit strings of length at most 30, find the smallest number of differing positions between any two of them.',
    example: '101000 and 001000 differ only in the first position, so the answer is 1.',
    intuition:
      'A string of 30 bits fits in one int. Then the Hamming distance of two strings is just the number of 1 bits in a XOR b, which the processor counts in a single instruction (Integer.bitCount). So the simple all-pairs loop is 2·10^8 very cheap steps, which is fast enough. Packing bits into machine words is the whole trick.',
    pattern: { name: 'Bit packing: XOR + popcount', signals: ['Short bit strings (≤ 64)', 'Compare many pairs position by position', 'Count differing or common positions'] },
    dryRun: {
      input: '110111, 001000, 100001, 101000, 101110',
      steps: [
        { note: 'Store each as an int: 55, 8, 33, 40, 46.', state: '' },
        { note: '40 XOR 8 = 32 = 100000.', state: 'bitCount = 1' },
        { note: 'No pair can beat 1 unless two strings are equal, and none are.', state: 'answer 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compare characters',
        idea: 'For every pair, walk all k positions.',
        code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) {
    int d = 0;
    for (int p = 0; p < k; p++) if (s[i].charAt(p) != s[j].charAt(p)) d++;
    best = Math.min(best, d);
}`,
        tc: 'O(n²·k)',
        sc: 'O(n·k)',
        why: '6·10^9 character comparisons.',
      },
      {
        level: 'better',
        name: 'BFS over bit flips',
        idea: 'Multi-source BFS over all 2^k masks from every string; the first time two searches meet gives the distance.',
        code: java`
// start a BFS from every string at once; flipping one bit is one step
for (int b = 0; b < k; b++) { int y = x ^ (1 << b); if (owner[y] == -1) { owner[y] = owner[x]; dist[y] = dist[x] + 1; queue.add(y); } else if (owner[y] != owner[x]) best = Math.min(best, dist[x] + dist[y] + 1); }`,
        tc: 'O(2^k · k)',
        sc: 'O(2^k)',
        why: '2^30 states is a gigabyte of memory; only good when k is about 20.',
        gain: 'Independent of n.',
      },
      {
        level: 'optimal',
        name: 'All pairs with XOR and bitCount',
        idea: 'Each pair is one XOR and one popcount.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) {
            int x = 0;
            for (int p = 0; p < k; p++) x = (x << 1) | (nextChar() - '0');
            v[i] = x;
        }
        int best = k;
        outer:
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++) {
                int d = Integer.bitCount(v[i] ^ v[j]);
                if (d < best) { best = d; if (best == 0) break outer; }
            }
        }
        System.out.println(best);
    }
}`,
        tc: 'O(n²), about 2·10^8 cheap steps',
        sc: 'O(n)',
        why: 'XOR and bitCount are single machine instructions.',
        gain: 'A factor of k faster than comparing characters.',
      },
    ],
    edgeCases: [
      'Two equal strings give 0, and you can stop right away.',
      'k = 1: the answer is 0 or 1.',
      'Read each character separately; the strings have no spaces between bits.',
    ],
    related: ['cses-2137', 'cses-1628', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3360',
    gist: 'For each of the first k letters, say whether some rectangle (at least 2 by 2) in an n × n letter grid has that letter in all four corners.',
    example: 'In the grid AAAA / CBBC / CBBE / AAAA, A has rows 1 and 4, B has rows 2 and 3, but C has only column 1 in two rows, so A YES, B YES, C NO.',
    intuition:
      'A rectangle is two rows that share two columns with the letter. Go row by row, and for every pair of columns (c1, c2) in the current row that hold the letter, remember that pair. If a pair has already been seen in an earlier row, we found the rectangle. The key fact: each column pair can be stored only once before we stop, so the total work is at most about n²/2 pairs per letter, no matter how dense the grid is.',
    pattern: { name: 'Pigeonhole on column pairs', signals: ['Rectangle with equal corners', 'Two rows sharing two columns', 'Stop at the first repeat, so the work is bounded'] },
    dryRun: {
      input: 'letter C in AAAA / CBBC / CBBE / AAAA',
      steps: [
        { note: 'Row 2 has C in columns 1 and 4: store the pair (1,4).', state: 'seen {(1,4)}' },
        { note: 'Row 3 has C only in column 1: no pairs.', state: '' },
        { note: 'No pair repeats.', state: 'C: NO' },
        { note: 'For A, row 1 stores all 6 pairs and row 4 repeats (1,2) at once.', state: 'A: YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair of rows',
        idea: 'For each letter and each pair of rows, count columns where both have the letter.',
        code: java`
for (int r1 = 0; r1 < n; r1++) for (int r2 = 0; r2 < r1; r2++) {
    int common = 0;
    for (int j = 0; j < n; j++) if (g[r1][j] == c && g[r2][j] == c) common++;
    if (common >= 2) return true;
}`,
        tc: 'O(k·n³)',
        sc: 'O(n²)',
        why: '26 · 2.7·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Row pairs with bitsets',
        idea: 'Store each row’s letter positions as a bitset and AND row pairs.',
        code: java`
for (int r1 = 0; r1 < n; r1++) for (int r2 = 0; r2 < r1; r2++)
    if (commonBits(bits[c][r1], bits[c][r2]) >= 2) return true;`,
        tc: 'O(k·n³/64)',
        sc: 'O(k·n²/64)',
        why: 'About 10^10 word operations in the worst case.',
        gain: '64 columns per step.',
      },
      {
        level: 'optimal',
        name: 'Mark column pairs, stop at the first repeat',
        idea: 'A byte per column pair holds which letter last marked it, so the table is reused for every letter.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[][] cols = new int[n][];                     // each row's columns, grouped by letter
        int[][] start = new int[n][27];
        for (int r = 0; r < n; r++) {
            byte[] row = new byte[n];
            int[] cnt = new int[27];
            for (int j = 0; j < n; j++) { row[j] = (byte) (nextChar() - 'A'); cnt[row[j] + 1]++; }
            for (int c = 0; c < 26; c++) cnt[c + 1] += cnt[c];
            System.arraycopy(cnt, 0, start[r], 0, 27);
            int[] order = new int[n];
            for (int j = 0; j < n; j++) order[cnt[row[j]]++] = j;   // stable, so columns stay sorted
            cols[r] = order;
        }
        byte[] seen = new byte[n * n];                   // seen[c1*n + c2] = letter + 1 that marked it
        StringBuilder sb = new StringBuilder();
        for (int c = 0; c < k; c++) {
            byte stamp = (byte) (c + 1);
            boolean found = false;
            search:
            for (int r = 0; r < n; r++) {
                int from = start[r][c], to = start[r][c + 1];
                int[] cs = cols[r];
                for (int a = from; a < to; a++) {
                    int base = cs[a] * n;
                    for (int b = a + 1; b < to; b++) {
                        int p = base + cs[b];
                        if (seen[p] == stamp) { found = true; break search; }
                        seen[p] = stamp;
                    }
                }
            }
            sb.append(found ? "YES" : "NO").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n² + k·n²)',
        sc: 'O(n²)',
        why: 'Every pair is marked at most once per letter before a repeat ends the search.',
        gain: 'A dense letter ends almost at once; a sparse one has few pairs to mark.',
      },
    ],
    edgeCases: [
      'n = 1: no rectangle is possible, every letter is NO.',
      'A letter that does not appear at all: NO.',
      'Use a stamp per letter instead of clearing the n² table 26 times.',
    ],
    related: ['cses-2137', 'cses-1652', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2137',
    gist: 'In an n × n black and white grid, count the rectangles (at least 2 by 2) whose four corners are black.',
    example: 'In the sample grid, rows 2 and 4 (11111 and 11001) share black columns 1, 2 and 5, which gives 3 rectangles, and rows 2 and 3 give 1 more, so 4.',
    intuition:
      'Fix two rows. If they are both black in c columns, any 2 of those columns make a rectangle, so this pair of rows gives c·(c − 1)/2. So the answer is a sum over row pairs, and the only work is finding c fast. Store each row as a bitset of 64-bit words: c is the popcount of the AND of two rows, 64 columns per instruction.',
    pattern: { name: 'Bitset AND + popcount over row pairs', signals: ['n around 3000: n³ too slow, n³/64 fine', 'Count common 1s between pairs of rows', 'Rectangles with fixed corners'] },
    dryRun: {
      input: '00010 / 11111 / 00110 / 11001 / 00010',
      steps: [
        { note: 'Rows 2 and 4: 11111 AND 11001 = 11001, c = 3.', state: '+3' },
        { note: 'Rows 2 and 3: 11111 AND 00110 = 00110, c = 2.', state: '+1 → 4' },
        { note: 'Every other pair has c ≤ 1, which gives nothing.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair of rows, every column',
        idea: 'Count common black columns directly.',
        code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) {
    long c = 0;
    for (int x = 0; x < n; x++) if (g[i][x] == 1 && g[j][x] == 1) c++;
    total += c * (c - 1) / 2;
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: '1.35·10^10 steps for n = 3000.',
      },
      {
        level: 'better',
        name: 'Column pairs per row',
        idea: 'For each row, add 1 to every pair of its black columns; the answer is the sum of C(count, 2) over pairs.',
        code: java`
for (int[] row : blackCols)
    for (int a = 0; a < row.length; a++) for (int b = a + 1; b < row.length; b++) pair[row[a]][row[b]]++;`,
        tc: 'O(n · (blacks per row)²)',
        sc: 'O(n²)',
        why: 'Great for sparse grids, but a full grid is n³/2 again.',
        gain: 'Fast when rows have few black cells.',
      },
      {
        level: 'optimal',
        name: 'Bitsets: 64 columns at a time',
        idea: 'c = Σ bitCount(row_i[w] & row_j[w]) over the n/64 words.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), W = (n + 63) >> 6;
        long[][] row = new long[n][W];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (nextChar() == '1') row[i][j >> 6] |= 1L << (j & 63);
        long total = 0;
        for (int i = 0; i < n; i++) {
            long[] a = row[i];
            for (int j = 0; j < i; j++) {
                long[] b = row[j];
                long c = 0;
                for (int w = 0; w < W; w++) c += Long.bitCount(a[w] & b[w]);
                total += c * (c - 1) / 2;
            }
        }
        System.out.println(total);
    }
}`,
        tc: 'O(n³ / 64)',
        sc: 'O(n² / 64)',
        why: 'About 2·10^8 AND-and-popcount steps for n = 3000.',
        gain: '64 times less work than the plain triple loop.',
      },
    ],
    edgeCases: [
      'An all-black 3000 grid gives C(3000,2)² ≈ 2·10^13: use long.',
      'n = 1: there are no row pairs, the answer is 0.',
      'The last word of a row has unused high bits; they stay 0, so they never count.',
    ],
    related: ['cses-3360', 'cses-2136', 'cses-1652'],
  },
  {
    id: 'cses-2138',
    gist: 'In a DAG, for every node count how many nodes it can reach, itself included.',
    example: 'With edges 1→2, 1→3, 1→4, 2→3, 3→5, 4→5, node 1 reaches all 5, node 2 reaches {2,3,5}, and node 5 only itself.',
    intuition:
      'Counts can’t simply be added: 1 reaches 5 through both 3 and 4, and adding would count 5 twice. We need the actual sets, and a set of n nodes is a bitset: reach(v) = {v} OR the reach of every child, computed in reverse topological order. n bitsets of n bits would be 300 MB, so handle the targets 64 at a time: one long per node says which of the current 64 targets it reaches. 782 rounds of O(n + m) each.',
    pattern: { name: 'Bitset DP on a DAG, in blocks of 64', signals: ['Reachability counts or sets in a DAG', 'Overlapping paths make plain DP double count', 'n around 5·10^4: n²/64 fits in time but not as one big table'] },
    dryRun: {
      input: 'edges 1→2, 1→3, 1→4, 2→3, 3→5, 4→5',
      steps: [
        { note: 'Reverse topological order: 5, 3, 4, 2, 1.', state: '' },
        { note: 'reach(5) = {5}; reach(3) = {3,5}; reach(4) = {4,5}.', state: '' },
        { note: 'reach(2) = {2} ∪ reach(3) = {2,3,5}.', state: '' },
        { note: 'reach(1) = {1} ∪ {2,3,5} ∪ {3,5} ∪ {4,5}: 5 is shared but counted once.', state: '5 3 2 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DFS from every node',
        idea: 'Run a fresh search from each node and count what it visits.',
        code: java`
for (int s = 1; s <= n; s++) { Arrays.fill(vis, false); ans[s] = dfsCount(s); }`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: '7.5·10^9 steps.',
      },
      {
        level: 'better',
        name: 'One bitset per node',
        idea: 'reach[v] as a long array of n/64 words, OR children in reverse topological order.',
        code: java`
for (int v : reverseTopo) { set(reach[v], v); for (int u : adj[v]) or(reach[v], reach[u]); }`,
        tc: 'O((n + m) · n / 64)',
        sc: 'O(n² / 64), about 300 MB',
        why: 'Fast enough but too much memory.',
        gain: 'Shared descendants are merged, not double counted.',
      },
      {
        level: 'optimal',
        name: 'Same DP, 64 target nodes per round',
        idea: 'One long per node per round, then add its bit count to that node’s answer.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] ea = new int[m], eb = new int[m], head = new int[n + 1], indeg = new int[n];
        for (int i = 0; i < m; i++) { ea[i] = nextInt() - 1; eb[i] = nextInt() - 1; head[ea[i] + 1]++; indeg[eb[i]]++; }
        for (int i = 0; i < n; i++) head[i + 1] += head[i];
        int[] adj = new int[m], pos = head.clone();
        for (int i = 0; i < m; i++) adj[pos[ea[i]]++] = eb[i];

        int[] order = new int[n];                         // Kahn's topological order
        int qh = 0, qt = 0;
        for (int v = 0; v < n; v++) if (indeg[v] == 0) order[qt++] = v;
        while (qh < qt) {
            int v = order[qh++];
            for (int e = head[v]; e < head[v + 1]; e++) if (--indeg[adj[e]] == 0) order[qt++] = adj[e];
        }

        long[] reach = new long[n];
        int[] ans = new int[n];
        for (int base = 0; base < n; base += 64) {        // targets base .. base+63
            for (int t = n - 1; t >= 0; t--) {
                int v = order[t];
                long x = (v >= base && v < base + 64) ? 1L << (v - base) : 0;
                for (int e = head[v]; e < head[v + 1]; e++) x |= reach[adj[e]];
                reach[v] = x;
                ans[v] += Long.bitCount(x);
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 0; v < n; v++) sb.append(ans[v]).append(v + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) · n / 64)',
        sc: 'O(n + m)',
        why: 'About 782 rounds of 1.5·10^5 steps each.',
        gain: 'Same time as one-bitset-per-node, with memory back to O(n + m).',
      },
    ],
    edgeCases: [
      'Duplicate edges do no harm: OR is idempotent.',
      'Every node counts itself, so isolated nodes print 1.',
      'Build the adjacency as flat arrays; lists of objects are slow for 782 passes.',
    ],
    related: ['cses-2143', 'cses-1681', '/t/graphs'],
  },
  {
    id: 'cses-2143',
    gist: 'Answer up to 10^5 queries "can node a reach node b?" in a directed graph that may have cycles.',
    example: 'With edges 1→2, 2→3, 3→1, 4→3: 1 reaches 3 (same cycle), 1 can’t reach 4, and 4 reaches 1 through 3.',
    intuition:
      'Inside a strongly connected component every node reaches every other, so shrink each component to one node. What is left is a DAG, and reachability on a DAG is the bitset DP from Reachable Nodes. Again a full table is too big, so do it 64 target components at a time, and answer each query in the round that holds its target b. Tarjan’s algorithm conveniently numbers components so that every edge goes from a higher number to a lower one.',
    pattern: { name: 'SCC condensation + bitset reachability', signals: ['Reachability with cycles', 'Many offline queries', 'n around 5·10^4'] },
    dryRun: {
      input: 'edges 1→2, 2→3, 3→1, 4→3; queries (1,3) (1,4) (4,1)',
      steps: [
        { note: 'Components: {1,2,3} = C0, {4} = C1, with the edge C1 → C0.', state: '' },
        { note: '(1,3): same component.', state: 'YES' },
        { note: '(1,4): reach(C0) = {C0}, no C1.', state: 'NO' },
        { note: '(4,1): reach(C1) = {C1, C0}.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS per query',
        idea: 'Search from a and check whether b is found.',
        code: java`
for (int[] qu : queries) out.append(bfs(qu[0], qu[1]) ? "YES" : "NO").append('\n');`,
        tc: 'O(q·(n + m))',
        sc: 'O(n + m)',
        why: '1.5·10^10 steps.',
      },
      {
        level: 'better',
        name: 'BFS from each distinct source',
        idea: 'Group queries by a and search once per distinct a.',
        code: java`
for (int a : distinctSources) { bfsFrom(a); for (int b : targetsOf[a]) answer(a, b, visited[b]); }`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: 'Still 7.5·10^9 when the sources are all different.',
        gain: 'Shared sources are searched once.',
      },
      {
        level: 'optimal',
        name: 'Tarjan SCC, then bitset DP over 64 components at a time',
        idea: 'Queries are grouped by the round of their target component.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), q = nextInt();
        int[] ea = new int[m], eb = new int[m], head = new int[n + 1];
        for (int i = 0; i < m; i++) { ea[i] = nextInt() - 1; eb[i] = nextInt() - 1; head[ea[i] + 1]++; }
        for (int i = 0; i < n; i++) head[i + 1] += head[i];
        int[] adj = new int[m], pos = head.clone();
        for (int i = 0; i < m; i++) adj[pos[ea[i]]++] = eb[i];

        // Iterative Tarjan: components come out sinks first, so edges go from higher to lower ids.
        int[] idx = new int[n], low = new int[n], comp = new int[n], it = new int[n], st = new int[n], cs = new int[n];
        boolean[] on = new boolean[n];
        Arrays.fill(idx, -1);
        int time = 0, sp = 0, cc = 0;
        for (int s = 0; s < n; s++) {
            if (idx[s] != -1) continue;
            int csp = 0;
            cs[csp++] = s; idx[s] = low[s] = time++; st[sp++] = s; on[s] = true; it[s] = head[s];
            while (csp > 0) {
                int v = cs[csp - 1];
                if (it[v] < head[v + 1]) {
                    int u = adj[it[v]++];
                    if (idx[u] == -1) { idx[u] = low[u] = time++; st[sp++] = u; on[u] = true; it[u] = head[u]; cs[csp++] = u; }
                    else if (on[u]) low[v] = Math.min(low[v], idx[u]);
                } else {
                    csp--;
                    if (csp > 0) low[cs[csp - 1]] = Math.min(low[cs[csp - 1]], low[v]);
                    if (low[v] == idx[v]) {
                        int w;
                        do { w = st[--sp]; on[w] = false; comp[w] = cc; } while (w != v);
                        cc++;
                    }
                }
            }
        }

        int[] qa = new int[q], qb = new int[q], qhead = new int[(cc + 63) / 64 + 1];
        for (int i = 0; i < q; i++) { qa[i] = comp[nextInt() - 1]; qb[i] = comp[nextInt() - 1]; qhead[(qb[i] >> 6) + 1]++; }
        for (int i = 0; i + 1 < qhead.length; i++) qhead[i + 1] += qhead[i];
        int[] qlist = new int[q], qpos = qhead.clone();
        for (int i = 0; i < q; i++) qlist[qpos[qb[i] >> 6]++] = i;

        int[] byComp = new int[n], chead = new int[cc + 1];     // nodes grouped by component
        for (int v = 0; v < n; v++) chead[comp[v] + 1]++;
        for (int c = 0; c < cc; c++) chead[c + 1] += chead[c];
        int[] cpos = chead.clone();
        for (int v = 0; v < n; v++) byComp[cpos[comp[v]]++] = v;

        boolean[] ans = new boolean[q];
        long[] reach = new long[cc];
        for (int blk = 0; blk * 64 < cc; blk++) {
            if (qhead[blk] == qhead[blk + 1]) continue;  // no query targets this round
            int base = blk * 64;
            for (int c = 0; c < cc; c++) {              // successors always have smaller ids
                long x = (c >= base && c < base + 64) ? 1L << (c - base) : 0;
                for (int k = chead[c]; k < chead[c + 1]; k++) {
                    int v = byComp[k];
                    for (int e = head[v]; e < head[v + 1]; e++) { int d = comp[adj[e]]; if (d != c) x |= reach[d]; }
                }
                reach[c] = x;
            }
            for (int k = qhead[blk]; k < qhead[blk + 1]; k++) {
                int i = qlist[k];
                ans[i] = (reach[qa[i]] >> (qb[i] - base) & 1) == 1;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) sb.append(ans[i] ? "YES" : "NO").append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) · n / 64 + q)',
        sc: 'O(n + m + q)',
        why: 'Tarjan is linear; each round is one pass over the condensed graph.',
        gain: 'Rounds with no query targets are skipped entirely.',
      },
    ],
    edgeCases: [
      'a = b: always YES, since a node reaches itself.',
      'A big cycle makes everything one component, and every query is YES.',
      'Recursive Tarjan can overflow the stack on a 5·10^4 node chain, so keep it iterative.',
    ],
    related: ['cses-2138', 'cses-1683', 'cses-1682'],
  },
];
