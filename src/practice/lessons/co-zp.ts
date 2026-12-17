import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZP. */
export const CO_ZP: Lesson[] = [
  {
    id: 'lc-maximum-total-beauty-of-the-gardens',
    gist: 'Gardens hold some flowers; a garden with at least target flowers is complete. You may plant up to newFlowers more. Beauty = full × (complete gardens) + partial × (fewest flowers among incomplete gardens, or 0 if none). Print the largest beauty. The first line holds n, newFlowers, target, full, partial; the second the flowers.',
    example: '1 3 1 1, new 7, target 6, full 12, partial 1 → 14. 2 4 5 3, new 10, target 5, full 2, partial 6 → 30.',
    intuition: 'Sort the gardens. If you complete some of them, it should be the fullest ones, since they cost least to finish. So try every count of complete gardens from the right. Whatever is left goes into raising the smallest incomplete gardens to a common level, capped at target − 1 so they stay incomplete.',
    pattern: { name: 'Try every split, binary search the level', signals: ['Two kinds of reward from one budget', 'Raise the minimum as high as possible'] },
    dryRun: {
      input: '2 4 5 3, new 10, target 5, full 2, partial 6',
      steps: [
        { note: 'Sorted 2 3 4 5. One garden already complete.', state: '' },
        { note: 'Keep 3 incomplete: raise all to 4 costs 3. Leftover 7 can’t pass 4.', state: '2 · 1 + 6 · 4 = 26' },
        { note: 'Complete 4 too (cost 1): raise 2 3 to 4 costs 3.', state: '2 · 2 + 6 · 4 = 28' },
        { note: 'Complete 3 too (cost 2): 7 left raises 2 to 4.', state: '2 · 3 + 6 · 4 = 30' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every way to plant', idea: 'Try each distribution of the new flowers.', code: java`
// distribute newFlowers among n gardens`, tc: 'huge', sc: 'O(n)', why: 'newFlowers can be 10¹⁰.' },
      { level: 'optimal', name: 'Suffix completes, prefix level', idea: 'For i incomplete gardens, find the largest j ≤ i with a[j − 1] · j − pre[j] ≤ rest, then level = min((rest + pre[j]) / j, target − 1).', code: prog(HEAD, READ, java`
    static long nl() throws IOException {
        int b = in.read();
        while (b < '0') b = in.read();
        long r = 0;
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long nf = nl(), target = nl(), full = nl(), partial = nl();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = Math.min(nl(), target);
        Arrays.sort(a);
        long[] pre = new long[n + 1];
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
        long best = 0, cost = 0;
        for (int i = n; i >= 0; i--) {
            if (i < n) {
                cost += target - a[i];
                if (cost > nf) break;
            }
            long rest = nf - cost, value = full * (n - i);
            if (i > 0 && a[i - 1] < target) {
                int lo = 1, hi = i;
                while (lo < hi) {
                    int mid = (lo + hi + 1) / 2;
                    if (a[mid - 1] * mid - pre[mid] <= rest) lo = mid; else hi = mid - 1;
                }
                long level = Math.min((rest + pre[lo]) / lo, target - 1);
                value += partial * level;
            } else if (i > 0) continue;
            best = Math.max(best, value);
        }
        System.out.println(best);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort and a binary search per split.', gain: 'Capping every garden at target first means already-complete gardens cost 0 to “complete”.' },
    ],
    edgeCases: ['All gardens already complete: full × n.', 'If an incomplete garden is left at the cutoff, its prefix must stay below target.', 'Big budgets: values reach about 10¹⁵, so use long.'],
    related: ['a2z-koko-bananas', 'a2z-aggressive-cows', 'a2z-assign-cookies'],
  },
  {
    id: 'lc-find-building-where-alice-and-bob-can-meet',
    gist: 'You can move from building i to j if i < j and heights[i] < heights[j]. For each query (a, b), print the leftmost building where Alice (at a) and Bob (at b) can both be, or −1. The first line holds n and q, the second the heights, then q queries.',
    example: 'heights 6 4 8 5 2 7, queries (0,1) (0,3) (2,4) (3,4) (2,2) → 2 5 −1 5 2.',
    intuition: 'Say a < b. If a = b, or heights[a] < heights[b], they meet at b. Otherwise both need a building after b taller than heights[a]. Answer those offline from the right with a stack of “next greater” buildings, and binary search it for the first height above heights[a].',
    pattern: { name: 'Offline queries plus monotonic stack', signals: ['First index to the right above a value', 'Many queries'] },
    dryRun: {
      input: 'heights 6 4 8 5 2 7, query (0, 3)',
      steps: [
        { note: 'heights[0] = 6 ≥ heights[3] = 5.', state: '' },
        { note: 'Stack after 3 holds 5 (7). 7 > 6.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan right from b', idea: 'Check each j ≥ b.', code: java`
// for j = b; j < n; j++: check both can reach j`, tc: 'O(n · q)', sc: 'O(1)', why: '2.5 · 10⁹ steps at the top end.' },
      { level: 'optimal', name: 'Sort queries by b, stack from the right', idea: 'Before index b is pushed, the stack holds the chain of rising heights after b.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), q = ni();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = ni();
        int[] ans = new int[q];
        List<int[]>[] at = new List[n];
        for (int i = 0; i < n; i++) at[i] = new ArrayList<>();
        for (int i = 0; i < q; i++) {
            int a = ni(), b = ni();
            if (a > b) { int t = a; a = b; b = t; }
            if (a == b || h[a] < h[b]) ans[i] = b;
            else at[b].add(new int[] { h[a], i });
        }
        int[] st = new int[n];
        int top = 0;
        for (int i = n - 1; i >= 0; i--) {
            for (int[] qu : at[i]) {
                int lo = 0, hi = top - 1, pos = -1;
                while (lo <= hi) {
                    int mid = (lo + hi) / 2;
                    if (h[st[mid]] > qu[0]) { pos = mid; lo = mid + 1; } else hi = mid - 1;
                }
                ans[qu[1]] = pos == -1 ? -1 : st[pos];
            }
            while (top > 0 && h[st[top - 1]] <= h[i]) top--;
            st[top++] = i;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) sb.append(ans[i]).append(i + 1 < q ? " " : "\n");
        System.out.print(sb);
    }
}`), tc: 'O((n + q) log n)', sc: 'O(n + q)', why: 'Heights fall from the bottom of the stack to the top, so the last one above the value is the nearest.', gain: 'Each query is a binary search instead of a scan.' },
    ],
    edgeCases: ['a = b: that building.', 'Equal heights cannot move into each other.', 'Nothing taller to the right: −1.'],
    related: ['a2z-next-greater-element', 'a2z-online-stock-span', 'a2z-binary-search'],
  },
  {
    id: 'lc-sum-of-remoteness-of-all-cells',
    gist: 'An n × n grid holds −1 (blocked) or positive values. For each open cell, its remoteness is the sum of values of open cells it cannot reach (moving up, down, left, right through open cells). Print the total over all open cells. The first line holds n (up to 300), then the grid.',
    example: '[−1 1 −1] [5 −1 4] [−1 3 −1] → 39. [−1 3 4] [−1 −1 −1] [3 −1 −1] → 13. [1] → 0.',
    intuition: 'Cells in the same region can all reach each other, so they share one remoteness: total minus the region’s own sum. A region with c cells and sum s adds c · (total − s).',
    pattern: { name: 'Components, then a formula', signals: ['Per-cell answer depends only on its region', 'Grid connectivity'] },
    viz: 'traversal',
    dryRun: {
      input: '[−1 1 −1] [5 −1 4] [−1 3 −1]',
      steps: [
        { note: 'Four lone cells: 1, 5, 4, 3. Total 13.', state: '' },
        { note: '(13 − 1) + (13 − 5) + (13 − 4) + (13 − 3).', state: '39' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search from every cell', idea: 'Flood fill from each open cell.', code: java`
// for each cell: BFS, sum the unreached`, tc: 'O(n⁴)', sc: 'O(n²)', why: '8 · 10⁹ steps at n 300.' },
      { level: 'optimal', name: 'One flood fill per region', idea: 'Find each region’s size and sum once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] g = new int[n][n];
        long total = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) { g[i][j] = ni(); if (g[i][j] > 0) total += g[i][j]; }
        boolean[][] seen = new boolean[n][n];
        int[] dr = { 1, -1, 0, 0 }, dc = { 0, 0, 1, -1 };
        int[] qr = new int[n * n], qc = new int[n * n];
        long ans = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                if (g[i][j] < 0 || seen[i][j]) continue;
                int head = 0, tail = 0;
                qr[tail] = i; qc[tail++] = j; seen[i][j] = true;
                long sum = 0;
                while (head < tail) {
                    int r = qr[head], c = qc[head++];
                    sum += g[r][c];
                    for (int d = 0; d < 4; d++) {
                        int nr = r + dr[d], nc = c + dc[d];
                        if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc] || g[nr][nc] < 0) continue;
                        seen[nr][nc] = true;
                        qr[tail] = nr; qc[tail++] = nc;
                    }
                }
                ans += tail * (total - sum);
            }
        System.out.println(ans);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Every cell is visited once.', gain: 'A queue avoids deep recursion on a 300 × 300 grid.' },
    ],
    edgeCases: ['One region: answer 0.', 'All blocked: 0.', 'Totals reach about 10¹⁶: use long.'],
    related: ['a2z-number-of-islands', 'a2z-flood-fill', 'a2z-connected-components'],
  },
  {
    id: 'lc-number-of-paths-with-max-score',
    gist: 'A square board has E at the top-left, S at the bottom-right, X for obstacles and digits elsewhere. Moving only up, left or up-left from S to E, collect the digits. Print the best total and how many paths reach it (mod 10⁹ + 7), or 0 0 if E is unreachable. The first line holds n, then n rows.',
    example: 'E23 2X2 12S → 7 1. E12 1X1 21S → 4 2. E11 XXX 11S → 0 0.',
    intuition: 'Each cell’s best score comes from its three neighbours below, right and below-right. Keep two numbers per cell: the best score and how many paths give it. When two neighbours tie for best, add their counts.',
    pattern: { name: 'Grid DP with (best, count)', signals: ['Max path sum and number of best paths', 'Fixed move directions'] },
    dryRun: {
      input: 'E12 1X1 21S',
      steps: [
        { note: 'From S, best routes collect 1 + 1 + 2 or 1 + 2 + 1.', state: '' },
        { note: 'Both total 4.', state: '4 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All paths', idea: 'DFS every path from S to E.', code: java`
// up to 3^(2n) paths`, tc: 'exponential', sc: 'O(n)', why: 'n is up to 100.' },
      { level: 'optimal', name: 'DP from the bottom-right', idea: 'best[i][j] = digit + max of the three neighbours; ways adds the tied ones.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        char[][] b = new char[n][];
        for (int i = 0; i < n; i++) b[i] = br.readLine().trim().toCharArray();
        final int MOD = 1_000_000_007;
        int[][] best = new int[n + 1][n + 1];
        long[][] ways = new long[n + 1][n + 1];
        for (int[] row : best) Arrays.fill(row, -1);
        best[n - 1][n - 1] = 0;
        ways[n - 1][n - 1] = 1;
        int[][] from = { { 1, 0 }, { 0, 1 }, { 1, 1 } };
        for (int i = n - 1; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                if (b[i][j] == 'X' || (i == n - 1 && j == n - 1)) continue;
                int top = -1;
                long cnt = 0;
                for (int[] f : from) {
                    int v = best[i + f[0]][j + f[1]];
                    if (v > top) { top = v; cnt = ways[i + f[0]][j + f[1]]; }
                    else if (v == top && v >= 0) cnt = (cnt + ways[i + f[0]][j + f[1]]) % MOD;
                }
                if (top < 0) continue;
                best[i][j] = top + (b[i][j] == 'E' ? 0 : b[i][j] - '0');
                ways[i][j] = cnt;
            }
        System.out.println(best[0][0] < 0 ? "0 0" : best[0][0] + " " + ways[0][0]);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Three neighbours per cell.', gain: 'The extra row and column of −1 handle the edges.' },
    ],
    edgeCases: ['E unreachable: 0 0.', 'Ties from two or three neighbours add their counts.', 'Scores are below 10⁴ for n 100, so int is fine.'],
    related: ['a2z-unique-paths-ii', 'a2z-minimum-path-sum', 'a2z-min-falling-path'],
  },
  {
    id: 'lc-smallest-substring-with-identical-characters-i',
    gist: 'A binary string may have up to numOps characters flipped. Print the smallest possible length of its longest run of equal characters. The first line holds s (length up to 1000), the second numOps.',
    example: '000001, 1 → 2. 0000, 2 → 1. 0101, 0 → 1.',
    intuition: 'Check a target length L. For L = 1 the string must alternate, so count mismatches against 0101… and 1010…. For L ≥ 2, a run of length r needs floor(r / (L + 1)) flips: flip every (L + 1)-th character. Bigger L needs fewer flips, so binary search for the smallest L that fits.',
    pattern: { name: 'Binary search on the answer', signals: ['Minimise a maximum', 'Easy check for a fixed limit'] },
    dryRun: {
      input: '000001, 1',
      steps: [
        { note: 'L = 1: mismatches 3 and 3. Too many.', state: '' },
        { note: 'L = 2: run 5 needs 5 / 3 = 1 flip.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every set of flips', idea: 'Flip each subset of up to numOps positions.', code: java`
// C(n, numOps) sets`, tc: 'exponential', sc: 'O(n)', why: 'Far too many sets.' },
      { level: 'optimal', name: 'Special case 1, then binary search', idea: 'need(L) = Σ run / (L + 1) for L ≥ 2.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        int ops = Integer.parseInt(br.readLine().trim()), n = s.length;
        int mis = 0;
        for (int i = 0; i < n; i++) if (s[i] - '0' != i % 2) mis++;
        if (Math.min(mis, n - mis) <= ops) { System.out.println(1); return; }
        List<Integer> runs = new ArrayList<>();
        for (int i = 0; i < n; ) {
            int j = i;
            while (j < n && s[j] == s[i]) j++;
            runs.add(j - i);
            i = j;
        }
        int lo = 2, hi = n;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            long need = 0;
            for (int r : runs) need += r / (mid + 1);
            if (need <= ops) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Each check walks the runs.', gain: 'Version II has the same code with n up to 10⁵.' },
    ],
    edgeCases: ['numOps = 0: the longest run as it is.', 'Length 1 needs its own check, since the run formula assumes L ≥ 2.', 'A single character: 1.'],
    related: ['a2z-koko-bananas', 'a2z-bouquets', 'a2z-split-array-largest-sum'],
  },
  {
    id: 'lc-smallest-substring-with-identical-characters-ii',
    gist: 'Same as version I: flip up to numOps characters of a binary string to make its longest run as short as possible. Now s can be 10⁵ long.',
    example: '000001, 1 → 2. 0000, 2 → 1. 0101, 0 → 1.',
    intuition: 'The version I method already runs in O(n log n). For limit L ≥ 2, a run of r needs r / (L + 1) flips; for L = 1, compare against both alternating patterns. Binary search L between 2 and n.',
    pattern: { name: 'Binary search with a greedy check', signals: ['Monotone feasibility', 'Large n'] },
    dryRun: {
      input: '0000, 2',
      steps: [
        { note: 'Against 0101: 2 mismatches. Fits.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every L', idea: 'Check each L from 1 up.', code: java`
// for L = 1..n: check`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ steps for a long string of one letter.' },
      { level: 'optimal', name: 'Binary search over L', idea: 'Same check, log n times.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        int ops = Integer.parseInt(br.readLine().trim()), n = s.length;
        int mis = 0;
        for (int i = 0; i < n; i++) if (s[i] - '0' != i % 2) mis++;
        if (Math.min(mis, n - mis) <= ops) { System.out.println(1); return; }
        int[] runs = new int[n];
        int k = 0;
        for (int i = 0; i < n; ) {
            int j = i;
            while (j < n && s[j] == s[i]) j++;
            runs[k++] = j - i;
            i = j;
        }
        int lo = 2, hi = n;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            long need = 0;
            for (int t = 0; t < k; t++) need += runs[t] / (mid + 1);
            if (need <= ops) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'About 1.7 million steps.', gain: 'From n² to n log n.' },
    ],
    edgeCases: ['Flipping in the middle of a run can split it into two short ones.', 'Why L = 1 is special: a flip there also touches its neighbours’ runs.', 'numOps ≥ n / 2 always gives 1.'],
    related: ['a2z-aggressive-cows', 'a2z-koko-bananas', 'a2z-binary-search'],
  },
  {
    id: 'lc-minimum-operations-to-form-subsequence-with-target-sum',
    gist: 'nums holds powers of two. One operation splits an element greater than 1 into two halves. Print the fewest operations so that some subsequence sums to target, or −1. The first line holds n (up to 1000) and target (below 2³¹), the second the numbers.',
    example: '1 2 8, target 7 → 1. 1 32 1 2, target 12 → 2. 1 32 1, target 35 → −1.',
    intuition: 'Go bit by bit from the lowest. If target needs this bit and you have a piece of that size, use it. If not, split the smallest bigger piece down to this size, paying one operation per halving; this leaves one spare piece of each size on the way. Unused pieces pair up and move up a bit for free.',
    pattern: { name: 'Greedy over bits with carrying', signals: ['Powers of two', 'Split cost per halving'] },
    dryRun: {
      input: '1 32 1 2, target 12',
      steps: [
        { note: 'Bits 0 and 1 are not needed. The two 1s pair into a 2, and the two 2s pair into a 4.', state: '' },
        { note: 'Bit 2 needed: use that 4.', state: '' },
        { note: 'Bit 3 needed: split 32 to 16, then to 8.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search over multisets', idea: 'BFS over the multiset of pieces.', code: java`
// BFS state = counts per power`, tc: 'exponential', sc: 'large', why: 'Too many states.' },
      { level: 'optimal', name: 'Low to high with spares', idea: 'cnt[i] pieces per bit. Needed bit: use one or split the nearest bigger. Then cnt[i + 1] += cnt[i] / 2.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long target = ni();
        long[] cnt = new long[40];
        long sum = 0;
        for (int i = 0; i < n; i++) {
            int v = ni();
            sum += v;
            cnt[Integer.numberOfTrailingZeros(v)]++;
        }
        if (sum < target) { System.out.println(-1); return; }
        int ops = 0;
        for (int i = 0; i < 32; i++) {
            if ((target >> i & 1) == 1) {
                if (cnt[i] > 0) cnt[i]--;
                else {
                    int j = i + 1;
                    while (cnt[j] == 0) j++;
                    cnt[j]--;
                    for (int t = i; t < j; t++) cnt[t]++;
                    ops += j - i;
                }
            }
            cnt[i + 1] += cnt[i] / 2;
        }
        System.out.println(ops);
    }
}`), tc: 'O(n + 32²)', sc: 'O(32)', why: 'Each bit is handled once.', gain: 'Once the total is at least target, a bigger piece always exists when needed.' },
    ],
    edgeCases: ['Total below target: −1.', 'target already a subset sum: 0.', 'Spare pieces must carry up before higher bits are checked.'],
    related: ['a2z-count-set-bits', 'a2z-power-of-two', 'a2z-min-coins-greedy'],
  },
  {
    id: 'lc-maximum-deletions-on-a-string',
    gist: 'In one operation, delete the whole string, or delete its first i letters if they equal the next i letters. Print the most operations needed to delete s completely. The input holds s (up to 4000 letters).',
    example: 'abcabcdabc → 2. aaabaab → 4. aaaaa → 5.',
    intuition: 'After deleting a prefix, the rest is a suffix of s. So let dp[i] be the most operations for the suffix starting at i. It is 1 (delete everything), or 1 + dp[i + l] for every l where the l letters at i equal the l letters at i + l. A longest-common-prefix table answers “equal?” in O(1).',
    pattern: { name: 'Suffix DP with LCP', signals: ['Remove a repeated prefix', 'Compare substrings many times'] },
    dryRun: {
      input: 'aaabaab',
      steps: [
        { note: 'Delete a (a = a): aabaab.', state: '1' },
        { note: 'Delete aab (aab = aab): aab.', state: '2' },
        { note: 'Delete a: ab. Then delete ab.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare directly', idea: 'Same DP, comparing substrings letter by letter.', code: java`
// dp[i] = max over l of 1 + dp[i+l] if s[i..i+l) == s[i+l..i+2l)`, tc: 'O(n³)', sc: 'O(n)', why: 'About 10¹⁰ letter checks.' },
      { level: 'optimal', name: 'DP with two LCP rows', idea: 'lcp[i][j] = s[i] = s[j] ? lcp[i + 1][j + 1] + 1 : 0, built from the back one row at a time.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = s.length;
        int[] dp = new int[n + 1];
        int[] next = new int[n + 2], cur = new int[n + 2];
        for (int i = n - 1; i >= 0; i--) {
            for (int j = n - 1; j > i; j--) cur[j] = s[i] == s[j] ? next[j + 1] + 1 : 0;
            dp[i] = 1;
            for (int l = 1; i + 2 * l <= n; l++)
                if (cur[i + l] >= l) dp[i] = Math.max(dp[i], dp[i + l] + 1);
            int[] t = next; next = cur; cur = t;
        }
        System.out.println(dp[0]);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Each pair (i, j) is filled once.', gain: 'Two rows instead of a 4000 × 4000 table.' },
    ],
    edgeCases: ['All letters equal: n operations.', 'No repeated prefix: 1.', 'Taking the longest matching prefix is not always best, so try every l.'],
    related: ['a2z-z-function', 'a2z-longest-happy-prefix', 'a2z-longest-common-substring'],
  },
];
