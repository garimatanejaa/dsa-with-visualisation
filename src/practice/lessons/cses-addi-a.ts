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

export const ADDI_A: Lesson[] = [
  {
    id: 'cses-1087',
    gist: 'Given a DNA string over A, C, G and T, find a shortest DNA string that is not a subsequence of it.',
    example: 'For ACGTACGT every string of length 2 appears as a subsequence, but some string of length 3 does not, such as AAA.',
    intuition:
      'Cut the string greedily into blocks, where each block is the shortest piece that contains all four letters. Build the answer by taking, from each block, its last letter: that letter appeared for the first time at the very end of the block, so any match of the answer so far must use up the whole block before it. After the last complete block, the leftover tail is missing at least one letter; append that letter and the answer can never be matched. With k full blocks the answer has length k + 1, and no shorter string can work because every string of length k fits one letter per block.',
    pattern: { name: 'Greedy blocks that contain the whole alphabet', signals: ['Shortest string that is not a subsequence', 'Small alphabet', 'Each “complete” block can match any one letter'] },
    dryRun: {
      input: 'ACGTACGT',
      steps: [
        { note: 'Block 1: A C G T, completed by T.', state: 'answer T' },
        { note: 'Block 2: A C G T, completed by T.', state: 'answer TT' },
        { note: 'Nothing left, so the empty tail misses A.', state: 'TTA' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try all strings by length',
        idea: 'For L = 1, 2, …, test every DNA string of length L with a subsequence check.',
        code: java`
for (int L = 1; ; L++) for (String s : allStrings(L)) if (!isSubsequence(s, text)) return s;`,
        tc: 'O(4^L·n)',
        sc: 'O(L)',
        why: 'L can reach n / 4, so 4^L explodes.',
      },
      {
        level: 'better',
        name: 'DP on positions',
        idea: 'best[i] = shortest missing string starting from position i, using next-occurrence tables.',
        code: java`
best[i] = 1 + min over letters c of best[next[c][i] + 1]   // best[n] = 1`,
        tc: 'O(4n)',
        sc: 'O(4n)',
        why: 'Fast too, but needs a 4·n table.',
        gain: 'Linear time.',
      },
      {
        level: 'optimal',
        name: 'One greedy pass',
        idea: 'Collect letters until all four are seen; record the closing letter and reset.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        String s = br.readLine().trim();
        String letters = "ACGT";
        StringBuilder ans = new StringBuilder();
        int seen = 0;
        for (int i = 0; i < s.length(); i++) {
            seen |= 1 << letters.indexOf(s.charAt(i));
            if (seen == 15) { ans.append(s.charAt(i)); seen = 0; }   // block complete
        }
        for (int c = 0; c < 4; c++)
            if ((seen >> c & 1) == 0) { ans.append(letters.charAt(c)); break; }   // missing from the tail
        System.out.println(ans);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) for the answer',
        why: 'A single scan with a 4-bit mask.',
        gain: 'No table at all.',
      },
    ],
    edgeCases: [
      'A string missing a letter entirely: the answer is that single letter.',
      'The tail after the last block may be empty: any letter works then.',
      'Read up to 10^6 characters with a buffered reader.',
    ],
    related: ['cses-1070', '/t/greedy', '/t/two-pointers'],
  },
  {
    id: 'cses-3150',
    gist: 'For every subarray, count how many different values it holds, and add all those counts up.',
    example: 'For 1 2 3 1 1 the total over all 15 subarrays is 29.',
    intuition:
      'Turn it around: instead of asking each subarray how many values it has, ask each position how many subarrays it is the first copy of its value in. Position i (1-based) is the first copy in subarray [a, b] exactly when the previous copy of the same value is before a and i ≤ b. With prev[i] the previous position of that value (0 if none), there are (i − prev[i]) choices for a and (n − i + 1) for b. Summing those products gives the answer.',
    pattern: { name: 'Contribution technique', signals: ['Sum of a count over all subarrays', 'Count each element where it is the first occurrence', 'Previous occurrence via a hash map'] },
    dryRun: {
      input: '1 2 3 1 1',
      steps: [
        { note: 'prev = 0, 0, 0, 1, 4.', state: '' },
        { note: 'Contributions (i − prev)·(n − i + 1): 5, 8, 9, 6, 1.', state: '' },
        { note: 'Add them.', state: '29' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count every subarray',
        idea: 'Extend each start with a set.',
        code: java`
for (int a = 0; a < n; a++) { set.clear(); for (int b = a; b < n; b++) { set.add(x[b]); total += set.size(); } }`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '4·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Sweep the right end with a Fenwick tree',
        idea: 'Keep a 1 only at the last copy of each value; the count for [a, b] is a range sum.',
        code: java`
// for each b: move value x[b]'s 1 to position b, then add sum over a of (ones in [a, b])`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Works, but heavier than needed.',
        gain: 'Handles range-query versions too.',
      },
      {
        level: 'optimal',
        name: 'Contribution of each first occurrence',
        idea: 'Add (i − prev[i])·(n − i + 1).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        HashMap<Integer, Integer> last = new HashMap<>();
        long total = 0;
        for (int i = 1; i <= n; i++) {
            int x = nextInt();
            int prev = last.getOrDefault(x, 0);
            total += (long) (i - prev) * (n - i + 1);
            last.put(x, i);
        }
        System.out.println(total);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One pass with a hash map.',
        gain: 'No data structure beyond the map.',
      },
    ],
    edgeCases: [
      'The total reaches about n³ / 6 ≈ 1.3·10^15: use long.',
      'Cast before multiplying, since both factors fit in int but the product does not.',
      'All values equal: the answer is n·(n + 1) / 2.',
    ],
    related: ['cses-2428', 'cses-1141', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3190',
    gist: 'Count the ways to cut an array into contiguous pieces so that no piece contains the same value twice, modulo 10^9 + 7.',
    example: 'For 1 2 1 3 there are 6 ways, such as [1 2] [1 3] or [1] [2 1 3].',
    intuition:
      'Let dp[i] be the number of valid ways to cut the first i elements. The last piece ends at i and starts somewhere after j, and it must have no repeats. The valid starts form an interval: if [j + 1, i] has no repeat, any shorter piece doesn’t either. The leftmost allowed start L(i) only moves right as i grows, so two pointers find it. Then dp[i] is the sum of dp[j] for j from L(i) − 1 to i − 1, which prefix sums give in O(1).',
    pattern: { name: 'Partition DP with a sliding window and prefix sums', signals: ['Count ways to cut an array', 'Each piece must satisfy a window property', 'Valid starts form an interval'] },
    dryRun: {
      input: '1 2 1 3',
      steps: [
        { note: 'dp[0] = 1. i = 1: piece [1], dp = 1. i = 2: starts 1 or 2, dp = 1 + 1 = 2.', state: 'dp 1 1 2' },
        { note: 'i = 3: the 1 repeats, so the start must be ≥ 2: dp = dp[1] + dp[2] = 3.', state: 'dp 1 1 2 3' },
        { note: 'i = 4: start ≥ 2 still: dp = 1 + 2 + 3 = 6.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of cuts',
        idea: '2^(n−1) ways to cut, check each piece.',
        code: java`
for (int mask = 0; mask < 1 << (n - 1); mask++) if (allPiecesDistinct(mask)) count++;`,
        tc: 'O(2^n·n)',
        sc: 'O(n)',
        why: 'Only for tiny arrays.',
      },
      {
        level: 'better',
        name: 'Quadratic DP',
        idea: 'For each i, walk j backwards until a repeat appears.',
        code: java`
for (int i = 1; i <= n; i++) { set.clear(); for (int j = i; j >= 1 && set.add(x[j]); j--) dp[i] += dp[j - 1]; }`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'An array of distinct values makes every walk long.',
        gain: 'Polynomial.',
      },
      {
        level: 'optimal',
        name: 'Two pointers plus prefix sums',
        idea: 'L(i) never moves left, and the dp sum is a prefix-sum difference.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        int n = nextInt();
        HashMap<Integer, Integer> last = new HashMap<>();
        long[] pre = new long[n + 2];                          // pre[k] = dp[0] + ... + dp[k - 1]
        pre[1] = 1;                                            // dp[0] = 1
        int L = 1;                                             // leftmost allowed start of the last piece
        long dp = 1;
        for (int i = 1; i <= n; i++) {
            int x = nextInt();
            Integer p = last.get(x);
            if (p != null) L = Math.max(L, p + 1);
            last.put(x, i);
            dp = (pre[i] - pre[L - 1] + MOD) % MOD;           // sum of dp[L - 1 .. i - 1]
            pre[i + 1] = (pre[i] + dp) % MOD;
        }
        System.out.println(dp);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each step is O(1) besides the hash map.',
        gain: 'From quadratic to linear.',
      },
    ],
    edgeCases: [
      'Keep the subtraction of prefix sums non-negative with + MOD.',
      'L must never move left: take the max with the previous L.',
      'A single element has exactly one way.',
    ],
    related: ['cses-1141', 'cses-3150', '/t/sliding-window'],
  },
  {
    id: 'cses-1670',
    gist: 'A 3×3 grid holds 1 to 9. One move swaps two side-by-side cells. Find the fewest moves to reach 1 2 3 / 4 5 6 / 7 8 9.',
    example: 'The sample grid 2 1 3 / 7 5 9 / 8 4 6 needs 4 swaps.',
    intuition:
      'There are only 9! = 362,880 grids, and every move costs one, so breadth-first search over grids finds the fewest moves. The work is making states cheap. Write the grid as a 9-digit number in base 9 (values 0 to 8). Swapping two cells is just two digit changes with precomputed powers of 9, and a bitset of 9^9 bits (about 48 MB) marks the visited states. There are 12 possible swaps per state.',
    pattern: { name: 'BFS over puzzle states', signals: ['Fewest moves between configurations', 'Small total number of states', 'Encode a state as an integer'] },
    dryRun: {
      input: '2 1 3 / 7 5 9 / 8 4 6',
      steps: [
        { note: 'Level 0: the start grid.', state: '1 state' },
        { note: 'Level 1: 12 neighbours, one per swap. Each new grid is marked in the bitset.', state: '12 states' },
        { note: 'The target first appears at level 4.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every move sequence',
        idea: 'Depth-limited search over all swap sequences.',
        code: java`
for (int depth = 0; ; depth++) if (dfs(grid, depth)) return depth;`,
        tc: 'O(12^d)',
        sc: 'O(d)',
        why: 'Answers can be around 20 moves.',
      },
      {
        level: 'better',
        name: 'BFS with strings in a HashMap',
        idea: 'Store each grid as a String key.',
        code: java`
HashMap<String, Integer> dist = new HashMap<>();   // 362,880 strings`,
        tc: 'O(9!·12·9)',
        sc: 'O(9!·9)',
        why: 'Correct, but string building and hashing are slow for a 1 s limit.',
        gain: 'Every state visited once.',
      },
      {
        level: 'optimal',
        name: 'BFS with base-9 integers and a bitset',
        idea: 'A swap changes two digits: add (b − a)·9^i + (a − b)·9^j.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int[] pw = new int[9];
        pw[0] = 1;
        for (int i = 1; i < 9; i++) pw[i] = pw[i - 1] * 9;
        int start = 0, target = 0;
        for (int i = 0; i < 9; i++) { start += (nextInt() - 1) * pw[i]; target += i * pw[i]; }
        int[][] swaps = new int[12][];
        int k = 0;
        for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) {
            int p = 3 * r + c;
            if (c < 2) swaps[k++] = new int[]{p, p + 1};
            if (r < 2) swaps[k++] = new int[]{p, p + 3};
        }
        long[] seen = new long[(pw[8] * 9 >> 6) + 1];
        int[] cur = new int[362880], next = new int[362880];
        int cn = 0, steps = 0;
        cur[cn++] = start; seen[start >> 6] |= 1L << (start & 63);
        while (true) {
            int nn = 0;
            for (int i = 0; i < cn; i++) {
                int s = cur[i];
                if (s == target) { System.out.println(steps); return; }
                for (int[] sw : swaps) {
                    int a = s / pw[sw[0]] % 9, b = s / pw[sw[1]] % 9;
                    int t = s + (b - a) * pw[sw[0]] + (a - b) * pw[sw[1]];
                    if ((seen[t >> 6] >> (t & 63) & 1) == 0) { seen[t >> 6] |= 1L << (t & 63); next[nn++] = t; }
                }
            }
            int[] tmp = cur; cur = next; next = tmp; cn = nn; steps++;
        }
    }
}`,
        tc: 'O(9!·12)',
        sc: 'O(9^9 bits + 9!)',
        why: 'Each state is expanded once with integer arithmetic.',
        gain: 'No strings or hashing.',
      },
    ],
    edgeCases: [
      'Already sorted: answer 0.',
      'Every arrangement is reachable, since adjacent swaps generate all permutations.',
      'Store digits as value − 1 so they fit in base 9.',
    ],
    related: ['cses-1192', 'cses-1194', '/t/graphs'],
  },
  {
    id: 'cses-3175',
    gist: 'Build the lexicographically smallest arrangement of 1..n in which no two neighbours differ by exactly 1, or say none exists.',
    example: 'For n = 5 the answer is 1 3 5 2 4; for n = 3 there is no solution.',
    intuition:
      'Build it from the left, always trying the smallest unused number that is not ±1 from the last one, and back up when stuck. Backtracking sounds exponential, but almost every greedy choice works; trouble only shows up in the last few numbers, so the search backs up just a few steps. Keep the unused numbers in a sorted doubly linked list. Removing and putting back a number is O(1), and when we back up we resume the scan just after the number we undid, which is exactly the next candidate in order.',
    pattern: { name: 'Lexicographic DFS with dancing links', signals: ['Smallest arrangement under a local rule', 'Greedy nearly always works', 'Undo in reverse order: linked-list remove and restore'] },
    dryRun: {
      input: 'n = 7',
      steps: [
        { note: 'Greedy: 1, 3, 5, 2, 4, 6. Only 7 is left and 6–7 differ by 1.', state: 'stuck' },
        { note: 'Undo 6; after 4 the next candidate is 7 (5 and 3 are used): 1 3 5 2 4 7, then 6 is stuck.', state: 'stuck' },
        { note: 'Undo back to after 2: try 6, then 4, then 7.', state: '1 3 5 2 6 4 7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All permutations in order',
        idea: 'Generate permutations lexicographically and return the first valid one.',
        code: java`
do { if (beautiful(p)) return p; } while (nextPermutation(p));`,
        tc: 'O(n!·n)',
        sc: 'O(n)',
        why: 'Hopeless beyond n = 10.',
      },
      {
        level: 'better',
        name: 'DFS scanning from 1 each time',
        idea: 'Same backtracking, but look for the next unused number with a boolean array.',
        code: java`
for (int c = 1; c <= n; c++) if (!used[c] && Math.abs(c - last) != 1) { ... }`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Each scan starts from 1, so 10^12 steps for n = 10^6.',
        gain: 'Correct order of tries.',
      },
      {
        level: 'optimal',
        name: 'DFS over a linked list of unused numbers',
        idea: 'Scan from the list head, skipping at most two neighbours of the last value.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int[] nx = new int[n + 2], pv = new int[n + 2], res = new int[n];
        for (int v = 0; v <= n + 1; v++) { nx[v] = v + 1; pv[v] = v - 1; }   // 0 and n + 1 are sentinels
        int d = 0, cur = nx[0];
        while (d < n) {
            int last = d > 0 ? res[d - 1] : -5;
            int c = cur;
            while (c != n + 1 && Math.abs(c - last) == 1) c = nx[c];
            if (c == n + 1) {                                    // stuck: undo the previous choice
                if (d == 0) { System.out.println("NO SOLUTION"); return; }
                int v = res[--d];
                nx[pv[v]] = v; pv[nx[v]] = v;
                cur = nx[v];                                     // next candidate after v
                continue;
            }
            nx[pv[c]] = nx[c]; pv[nx[c]] = pv[c];
            res[d++] = c;
            cur = nx[0];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(res[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n) in practice (a handful of back-ups at the end)',
        sc: 'O(n)',
        why: 'Each placement costs O(1) and failures only happen near the end.',
        gain: 'Exact lexicographic order at linear speed.',
      },
    ],
    edgeCases: [
      'n = 1: just 1.',
      'n = 2 and n = 3: NO SOLUTION.',
      'n = 4: 2 4 1 3, the only case that cannot start with 1.',
    ],
    related: ['cses-1070', 'cses-2165', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-2422',
    gist: 'Find the middle value of the n×n multiplication table (n odd) after sorting all its entries.',
    example: 'For n = 3 the sorted entries are 1 2 2 3 3 4 6 6 9, and the middle is 3.',
    intuition:
      'Sorting n² entries is too much, but counting is easy: row i holds i, 2i, …, ni, so it has min(n, ⌊x / i⌋) entries that are at most x. Adding that over all rows counts the entries ≤ x in O(n). The count only grows with x, so binary search for the smallest x whose count reaches the middle position (n² + 1) / 2.',
    pattern: { name: 'Binary search on the answer with a counting check', signals: ['k-th smallest in a huge implicit table', 'Easy to count entries ≤ x', 'Monotone count'] },
    viz: 'binary',
    dryRun: {
      input: 'n = 3, need count ≥ 5',
      steps: [
        { note: 'x = 3: rows give 3, 1, 1.', state: 'count 5 ≥ 5' },
        { note: 'x = 2: rows give 2, 1, 0.', state: 'count 3 < 5' },
        { note: 'Smallest x with enough entries.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build and sort',
        idea: 'Write all n² products and sort.',
        code: java`
long[] all = new long[n * n]; /* fill */ Arrays.sort(all); return all[n * n / 2];`,
        tc: 'O(n² log n)',
        sc: 'O(n²)',
        why: '10^12 entries.',
      },
      {
        level: 'better',
        name: 'Merge rows with a heap',
        idea: 'Pop the smallest entry (n² + 1) / 2 times from a heap of row heads.',
        code: java`
for (int t = 0; t < (n * n + 1) / 2; t++) { long[] top = pq.poll(); /* push next in its row */ }`,
        tc: 'O(n² log n)',
        sc: 'O(n)',
        why: 'Still about 5·10^11 pops.',
        gain: 'Linear memory.',
      },
      {
        level: 'optimal',
        name: 'Binary search with row counting',
        idea: 'count(x) = Σ min(n, x / i).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        long n = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long need = (n * n + 1) / 2, lo = 1, hi = n * n;
        while (lo < hi) {
            long mid = (lo + hi) / 2, count = 0;
            for (long i = 1; i <= n; i++) count += Math.min(n, mid / i);
            if (count >= need) hi = mid; else lo = mid + 1;
        }
        System.out.println(lo);
    }
}`,
        tc: 'O(n log n²)',
        sc: 'O(1)',
        why: 'About 40 rounds of an O(n) count.',
        gain: 'No table at all.',
      },
    ],
    edgeCases: [
      'n² reaches 10^12: use long everywhere.',
      'Search for the smallest x with count ≥ need; that x is always in the table.',
      'n = 1: the answer is 1.',
    ],
    related: ['cses-1620', 'cses-1085', '/t/binary-search'],
  },
];
