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

export const ADV_C: Lesson[] = [
  {
    id: 'cses-2084',
    gist: 'n levels, each with a monster. Killing monster i costs its strength times your current skill factor, and then your factor becomes f_i. You may skip any monster except the last. Strengths go up and factors go down along the levels. Minimise the total time.',
    example: 'With x = 100, strengths 20 30 30 50 90 and factors 90 60 20 20 10, the best total is 4800.',
    intuition:
      'Let dp[i] be the least time to reach and kill monster i. If the last kill before it was monster j, the cost is dp[j] + s_i · f_j (j = 0 means no kill yet, factor x). For a fixed j that is a straight line in s_i with slope f_j and intercept dp[j]. So dp[i] is the lowest of many lines at the point s_i: a convex hull trick. Here the slopes only decrease as lines are added and the query points only increase, so a deque and a pointer that never moves back answer each query in amortised O(1).',
    pattern: { name: 'Convex hull trick (monotone, minimum)', signals: ['dp[i] = min over j of (a_j · x_i + b_j)', 'Slopes added in sorted order', 'Queries in sorted order'] },
    dryRun: {
      input: 'x = 100; s = 20 30 30 50 90; f = 90 60 20 20 10',
      steps: [
        { note: 'Line from the start: 100·s + 0. dp1 = 2000.', state: 'dp1 = 2000' },
        { note: 'dp2 = min(100·30, 2000 + 90·30) = 3000.', state: 'dp2 = 3000' },
        { note: 'dp3 = min(3000, 2000 + 2700, 3000 + 60·30 = 4800) = 3000.', state: 'dp3 = 3000' },
        { note: 'dp4 = min(5000, 2000 + 4500, 3000 + 3000, 3000 + 20·50 = 4000) = 4000.', state: 'dp4 = 4000' },
        { note: 'dp5 = min(9000, ..., 3000 + 20·90 = 4800, 4000 + 20·90 = 5800) = 4800.', state: '4800' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain DP',
        idea: 'Try every previous kill j.',
        code: java`
dp[0] = 0; fs[0] = x;
for (int i = 1; i <= n; i++) {
    dp[i] = Long.MAX_VALUE;
    for (int j = 0; j < i; j++) dp[i] = Math.min(dp[i], dp[j] + s[i] * fs[j]);
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '2·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Li Chao tree',
        idea: 'Insert each line and query the minimum at s_i in O(log C).',
        code: java`
add(x, 0);
for (int i = 1; i <= n; i++) { dp[i] = query(s[i]); add(f[i], dp[i]); }`,
        tc: 'O(n log C)',
        sc: 'O(C)',
        why: 'Fast enough, but ignores that everything here is sorted.',
        gain: 'From O(n²) to O(n log C).',
      },
      {
        level: 'optimal',
        name: 'Monotone hull with a moving pointer',
        idea: 'Keep only lines that are lowest somewhere; drop a middle line when its neighbours meet below it. The 128-bit compare avoids overflow.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long[] K, B;
    static int size = 0, ptr = 0;

    // compare a·b with c·d exactly, using 128-bit products
    static int cmp(long a, long b, long c, long d) {
        long h1 = Math.multiplyHigh(a, b), h2 = Math.multiplyHigh(c, d);
        if (h1 != h2) return Long.compare(h1, h2);
        return Long.compareUnsigned(a * b, c * d);
    }

    // slopes k1 > k2 > k3: the middle line is never strictly lowest
    static boolean useless(int i1, int i2, long k3, long b3) {
        return cmp(B[i2] - B[i1], K[i1] - k3, b3 - B[i1], K[i1] - K[i2]) >= 0;
    }

    static void add(long k, long b) {
        if (size > 0 && K[size - 1] == k) {
            if (B[size - 1] <= b) return;               // same slope, keep the lower one
            size--;
        }
        while (size >= 2 && useless(size - 2, size - 1, k, b)) size--;
        K[size] = k; B[size] = b; size++;
        if (ptr >= size) ptr = size - 1;
    }

    static long query(long x) {                          // x never decreases
        while (ptr + 1 < size && K[ptr + 1] * x + B[ptr + 1] <= K[ptr] * x + B[ptr]) ptr++;
        return K[ptr] * x + B[ptr];
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long x = nextInt();
        long[] s = new long[n], f = new long[n];
        for (int i = 0; i < n; i++) s[i] = nextInt();
        for (int i = 0; i < n; i++) f[i] = nextInt();
        K = new long[n + 1]; B = new long[n + 1];
        add(x, 0);
        long dp = 0;
        for (int i = 0; i < n; i++) {
            dp = query(s[i]);
            add(f[i], dp);
        }
        System.out.println(dp);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Every line enters and leaves the hull once; the pointer only moves forward.',
        gain: 'No log factor, thanks to the sorted input.',
      },
    ],
    edgeCases: [
      'Answers reach about 2·10^17, and the hull test multiplies two such sizes: compare in 128 bits (Math.multiplyHigh).',
      'Equal slopes: keep the line with the smaller intercept.',
      'When the back of the hull is popped, pull the pointer back inside the hull.',
    ],
    related: ['cses-2085', 'cses-3427', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2085',
    gist: 'The same monster game, but strengths and factors come in any order. Minimise the total time.',
    example: 'With x = 100, strengths 50 20 30 90 30 and factors 60 20 20 10 90, killing monsters 2 and 5 costs 100·20 + 20·30 = 2600.',
    intuition:
      'The DP is unchanged: dp[i] = min over earlier j of dp[j] + s_i · f_j, a minimum of lines at the point s_i. Without sorted slopes or sorted queries the deque trick breaks, but a Li Chao tree doesn’t care about order. Its x range is the possible strengths 1..10^6. Each node keeps the line that is lowest at its middle, and the other line can only win on one side, so it moves down that side.',
    pattern: { name: 'Li Chao tree (minimum of lines, any order)', signals: ['dp[i] = min over j of (a_j · x_i + b_j)', 'Slopes and query points unsorted', 'Integer query range up to about 10^6'] },
    dryRun: {
      input: 'x = 100; s = 50 20 30 90 30; f = 60 20 20 10 90',
      steps: [
        { note: 'Start line 100·s. dp1 = 5000; add 60·s + 5000.', state: 'dp1 = 5000' },
        { note: 'dp2 = min(2000, 6200) = 2000; add 20·s + 2000.', state: 'dp2 = 2000' },
        { note: 'dp3 at 30 = min(3000, 6800, 2600) = 2600.', state: 'dp3 = 2600' },
        { note: 'dp5 at 30 = min over all lines = 2000 + 20·30.', state: '2600' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain DP',
        idea: 'Try every previous kill.',
        code: java`
for (int i = 1; i <= n; i++) for (int j = 0; j < i; j++) dp[i] = Math.min(dp[i], dp[j] + s[i] * fs[j]);`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '2·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Hull rebuilt in blocks',
        idea: 'Rebuild a sorted hull every √n lines and scan the newest lines by hand.',
        code: java`
if (pending.size() == BLOCK) rebuildHull();
dp = Math.min(hullQuery(s), scanPending(s));`,
        tc: 'O(n√n)',
        sc: 'O(n)',
        why: 'About 10^8 steps and messy code.',
        gain: 'Most lines are handled by a hull.',
      },
      {
        level: 'optimal',
        name: 'Li Chao tree over strengths',
        idea: 'Insert and query in O(log C), C = 10^6.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static final int N = 1_000_000;
    static long[] K = new long[4 * N], Bv = new long[4 * N];
    static boolean[] has = new boolean[4 * N];

    static void add(long k, long b) {
        int node = 1, l = 1, r = N;
        while (true) {
            if (!has[node]) { has[node] = true; K[node] = k; Bv[node] = b; return; }
            int mid = (l + r) >> 1;
            boolean leftBetter = k * l + b < K[node] * l + Bv[node];
            boolean midBetter = k * mid + b < K[node] * mid + Bv[node];
            if (midBetter) { long t = K[node]; K[node] = k; k = t; t = Bv[node]; Bv[node] = b; b = t; }
            if (l == r) return;
            if (leftBetter != midBetter) { node = 2 * node; r = mid; }
            else { node = 2 * node + 1; l = mid + 1; }
        }
    }

    static long query(long x) {
        int node = 1, l = 1, r = N;
        long best = Long.MAX_VALUE;
        while (has[node]) {
            best = Math.min(best, K[node] * x + Bv[node]);
            if (l == r) break;
            int mid = (l + r) >> 1;
            if (x <= mid) { node = 2 * node; r = mid; } else { node = 2 * node + 1; l = mid + 1; }
        }
        return best;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long x = nextInt();
        long[] s = new long[n], f = new long[n];
        for (int i = 0; i < n; i++) s[i] = nextInt();
        for (int i = 0; i < n; i++) f[i] = nextInt();
        add(x, 0);
        long dp = 0;
        for (int i = 0; i < n; i++) {
            dp = query(s[i]);
            add(f[i], dp);
        }
        System.out.println(dp);
    }
}`,
        tc: 'O(n log C)',
        sc: 'O(C)',
        why: 'Both operations walk one root-to-leaf path of depth about 20.',
        gain: 'Order of slopes and queries no longer matters.',
      },
    ],
    edgeCases: [
      'A node without a line has no lines below it either, so a query can stop there.',
      'Values stay under about 2·10^17, so plain long evaluation is safe here.',
      'n = 1: you must kill the only monster with factor x.',
    ],
    related: ['cses-2084', 'cses-3429', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2086',
    gist: 'Split an array of positive numbers into exactly k contiguous parts so that the sum of the squares of the part sums is as small as possible.',
    example: '2 3 1 2 2 3 4 1 into 3 parts: (2 3 1 2)(2 3)(4 1) costs 64 + 25 + 25 = 114, but (2 3 1)(2 2 3)(4 1) costs 36 + 49 + 25 = 110, the best.',
    intuition:
      'Let dp[t][i] be the best cost for the first i numbers in t parts: dp[t][i] = min over j of dp[t−1][j] + (P[i] − P[j])². That is O(k·n²). The best split point opt(i) never moves left when i moves right, because squared sums punish big parts more and more (the cost satisfies the quadrangle inequality). So compute the middle i first, then the left half only needs j ≤ opt(mid) and the right half only j ≥ opt(mid): divide and conquer brings each layer to O(n log n).',
    pattern: { name: 'Divide and conquer DP optimisation', signals: ['dp[t][i] = min over j < i of dp[t−1][j] + cost(j, i)', 'Best j moves right as i moves right', 'n·k up to about 10^7'] },
    dryRun: {
      input: '2 3 1 2 2 3 4 1, k = 3',
      steps: [
        { note: 'Prefix sums 0 2 5 6 8 10 13 17 18.', state: '' },
        { note: 'Layer 1: dp1[i] = P[i]².', state: '4 25 36 64 100 169 289 324' },
        { note: 'Layer 2 at the middle i = 5: best j = 3 (6² + 4² = 52). Left half only looks at j ≤ 3, right half at j ≥ 3.', state: '' },
        { note: 'Layer 3 at i = 8: best j = 6, dp2[6] = 36 + 49 = 85, plus (18 − 13)² = 25.', state: '110' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Full layered DP',
        idea: 'Every layer tries every split point.',
        code: java`
for (int t = 2; t <= k; t++)
    for (int i = t; i <= n; i++)
        for (int j = t - 1; j < i; j++)
            cur[i] = Math.min(cur[i], prev[j] + sq(P[i] - P[j]));`,
        tc: 'O(k·n²)',
        sc: 'O(n)',
        why: '2.7·10^10 steps for n = k = 3000.',
      },
      {
        level: 'better',
        name: 'Convex hull trick per layer',
        idea: '(P[i] − P[j])² = P[i]² − 2P[i]P[j] + P[j]², a line in P[i] for each j.',
        code: java`
// line: slope −2P[j], intercept prev[j] + P[j]²; query at increasing P[i]`,
        tc: 'O(k·n)',
        sc: 'O(n)',
        why: 'Fastest here, but it only works because this cost is a square.',
        gain: 'Each layer in linear time.',
      },
      {
        level: 'optimal',
        name: 'Divide and conquer optimisation',
        idea: 'solve(l, r, optL, optR): find the best j for mid, recurse with the narrowed ranges. It works for any cost with monotone split points.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long[] P, prev, cur;

    static void solve(int l, int r, int optL, int optR) {
        if (l > r) return;
        int mid = (l + r) >>> 1, best = optL;
        long bestVal = Long.MAX_VALUE;
        for (int j = optL; j <= Math.min(mid - 1, optR); j++) {
            long d = P[mid] - P[j], v = prev[j] + d * d;
            if (v < bestVal) { bestVal = v; best = j; }
        }
        cur[mid] = bestVal;
        solve(l, mid - 1, optL, best);
        solve(mid + 1, r, best, optR);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        P = new long[n + 1];
        for (int i = 1; i <= n; i++) P[i] = P[i - 1] + nextInt();
        prev = new long[n + 1]; cur = new long[n + 1];
        for (int i = 1; i <= n; i++) prev[i] = P[i] * P[i];      // one part
        for (int t = 2; t <= k; t++) {
            solve(t, n, t - 1, n - 1);                   // t parts need at least t numbers
            long[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(prev[n]);
    }
}`,
        tc: 'O(k·n log n)',
        sc: 'O(n)',
        why: 'Each recursion level scans O(n) split points in total, and there are O(log n) levels.',
        gain: 'From n² to n log n per layer, for any cost with monotone split points.',
      },
    ],
    edgeCases: [
      'k = n: every number alone, the answer is the sum of squares.',
      'k = 1: the whole sum squared, up to (3·10^8)² ≈ 9·10^16, still within long.',
      'Restrict layer t to i ≥ t so no part is empty.',
    ],
    related: ['cses-2087', 'cses-2088', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2087',
    gist: 'n houses in a row with c_i children each. Place k schools in houses so the total walking distance of all children to their nearest school is minimal.',
    example: 'Houses with 2 7 1 4 6 4 children and k = 2: schools at houses 2 and 5 give 2·1 + 1·1 + 4·1 + 4·1 = 11.',
    intuition:
      'Each school serves a contiguous block of houses, so this is “split the row into k blocks”. One school for a block belongs at the weighted median, the house where half of the block’s children are on each side, and its cost comes from prefix sums. Precompute cost(l, r) for every block, then dp[t][i] = min over j of dp[t − 1][j] + cost(j, i − 1). The best j is monotone in i, so the same divide and conquer trick as in Subarray Squares gives O(k·n log n).',
    pattern: { name: 'Partition DP with divide and conquer optimisation', signals: ['Split a line into k groups, one facility per group', 'Group cost from a median and prefix sums', 'Monotone split points'] },
    dryRun: {
      input: '2 7 1 4 6 4, k = 2',
      steps: [
        { note: 'Block houses 1..3 (2 7 1): median is house 2, cost 2 + 1 = 3.', state: 'cost(1,3) = 3' },
        { note: 'Block houses 4..6 (4 6 4): median is house 5, cost 4 + 4 = 8.', state: 'cost(4,6) = 8' },
        { note: 'Other splits cost more, for example 1..2 and 3..6 gives 2 + (1·2 + 4·1 + 4·1) = 12.', state: '' },
        { note: 'Best total.', state: '11' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every block and every school spot',
        idea: 'cost(l, r) by trying each school position, inside the full DP.',
        code: java`
for (int p = l; p <= r; p++) { long c = 0; for (int i = l; i <= r; i++) c += cnt[i] * Math.abs(i - p); best = Math.min(best, c); }`,
        tc: 'O(k·n² · n²)',
        sc: 'O(n)',
        why: 'Hopeless beyond tiny n.',
      },
      {
        level: 'better',
        name: 'Precomputed costs, plain DP',
        idea: 'cost(l, r) for all blocks in O(n²) using a moving median, then the O(k·n²) DP.',
        code: java`
for (int t = 2; t <= k; t++) for (int i = t; i <= n; i++) for (int j = t - 1; j < i; j++)
    cur[i] = Math.min(cur[i], prev[j] + cost[j][i - 1]);`,
        tc: 'O(n² + k·n²)',
        sc: 'O(n²)',
        why: '2.7·10^10 for n = k = 3000.',
        gain: 'Each block cost is O(1).',
      },
      {
        level: 'optimal',
        name: 'Precomputed costs + divide and conquer optimisation',
        idea: 'Median pointer for costs, then O(n log n) per layer.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long[][] cost;
    static long[] prev, cur;

    static void solve(int l, int r, int optL, int optR) {
        if (l > r) return;
        int mid = (l + r) >>> 1, best = optL;
        long bestVal = Long.MAX_VALUE;
        for (int j = optL; j <= Math.min(mid - 1, optR); j++) {
            long v = prev[j] + cost[j][mid - 1];          // last block is houses j .. mid-1
            if (v < bestVal) { bestVal = v; best = j; }
        }
        cur[mid] = bestVal;
        solve(l, mid - 1, optL, best);
        solve(mid + 1, r, best, optR);
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long[] C = new long[n + 1], W = new long[n + 1];  // prefix of children, and of index·children
        for (int i = 0; i < n; i++) { long c = nextInt(); C[i + 1] = C[i] + c; W[i + 1] = W[i] + c * i; }
        cost = new long[n][n];
        for (int l = 0; l < n; l++) {
            int p = l;                                   // weighted median moves right as r grows
            for (int r = l; r < n; r++) {
                long total = C[r + 1] - C[l];
                while (2 * (C[p + 1] - C[l]) < total) p++;
                long left = p * (C[p + 1] - C[l]) - (W[p + 1] - W[l]);
                long right = (W[r + 1] - W[p + 1]) - p * (C[r + 1] - C[p + 1]);
                cost[l][r] = left + right;
            }
        }
        prev = new long[n + 1]; cur = new long[n + 1];
        for (int i = 1; i <= n; i++) prev[i] = cost[0][i - 1];
        for (int t = 2; t <= k; t++) {
            solve(t, n, t - 1, n - 1);
            long[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(prev[n]);
    }
}`,
        tc: 'O(n² + k·n log n)',
        sc: 'O(n²)',
        why: 'The cost table is filled with one moving median per start; each layer is divide and conquer.',
        gain: 'From 2.7·10^10 to about 10^8 steps.',
      },
    ],
    edgeCases: [
      'k = n: a school in every house, total 0.',
      'Children up to 10^9 and distances up to 3000 over 3000 houses stay under 10^16 in long.',
      'The cost table is 3000 × 3000 longs, about 72 MB, which fits the 512 MB limit.',
    ],
    related: ['cses-2086', 'cses-2088', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2088',
    gist: 'Repeatedly split an array until every piece has one element; each split costs the sum of the piece being split. Find the minimum total cost.',
    example: 'For 2 7 3 2 5 the cheapest plan costs 43.',
    intuition:
      'Read the process backwards: it is an interval DP. dp[l][r] = sum(l..r) + min over the cut k of dp[l][k] + dp[k+1][r]. That is O(n³). Knuth’s observation: the best cut opt[l][r] lies between opt[l][r−1] and opt[l+1][r], because the cost (an interval sum) is monotone and satisfies the quadrangle inequality. Scanning only that window makes the total work telescope to O(n²).',
    pattern: { name: 'Knuth optimisation for interval DP', signals: ['dp[l][r] = min over k of dp[l][k] + dp[k+1][r] + w(l, r)', 'w is an interval sum or similar', 'n around 5000: n² fine, n³ not'] },
    dryRun: {
      input: '2 7 3 2 5',
      steps: [
        { note: 'Length 2: dp = the pair’s sum, e.g. dp[2..3] = 10, dp[3..4] = 5.', state: '' },
        { note: 'Length 3: dp[3..5] = 10 + min(0 + 7, 5 + 0) = 15.', state: '' },
        { note: 'Each new interval only tries cuts between the best cuts of its two shorter neighbours.', state: '' },
        { note: 'Whole array: 19 + best split (2 7)(3 2 5): 9 + 15.', state: '43' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Interval DP over all cuts',
        idea: 'Try every cut for every interval.',
        code: java`
for (int len = 2; len <= n; len++) for (int l = 0; l + len - 1 < n; l++) {
    int r = l + len - 1;
    for (int k = l; k < r; k++) dp[l][r] = Math.min(dp[l][r], dp[l][k] + dp[k + 1][r]);
    dp[l][r] += P[r + 1] - P[l];
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: '2·10^10 steps for n = 5000.',
      },
      {
        level: 'better',
        name: 'Garsia–Wachs',
        idea: 'This is an optimal alphabetic tree, which a special greedy merging algorithm solves.',
        code: java`
// repeatedly merge the leftmost pair a[k-1], a[k] with a[k-1] <= a[k+1], then move the sum left`,
        tc: 'O(n²) simple, O(n log n) with care',
        sc: 'O(n)',
        why: 'Fast, but a special-purpose algorithm that is hard to prove or remember.',
        gain: 'Linear memory.',
      },
      {
        level: 'optimal',
        name: 'Knuth optimisation',
        idea: 'Cut window [opt[l][r−1], opt[l+1][r]]; store opt as short to save memory.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] P = new long[n + 1];
        for (int i = 0; i < n; i++) P[i + 1] = P[i] + nextInt();
        long[] dp = new long[n * n];                     // dp[l*n + r]
        short[] opt = new short[n * n];
        for (int l = 0; l < n; l++) opt[l * n + l] = (short) l;
        for (int len = 2; len <= n; len++) {
            for (int l = 0; l + len - 1 < n; l++) {
                int r = l + len - 1;
                int lo = opt[l * n + r - 1], hi = Math.min(opt[(l + 1) * n + r], r - 1);
                long best = Long.MAX_VALUE;
                int arg = lo;
                for (int k = lo; k <= hi; k++) {
                    long v = dp[l * n + k] + dp[(k + 1) * n + r];
                    if (v < best) { best = v; arg = k; }
                }
                dp[l * n + r] = best + P[r + 1] - P[l];
                opt[l * n + r] = (short) arg;
            }
        }
        System.out.println(dp[n - 1]);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n²): about 200 MB for dp, 50 MB for opt',
        why: 'For a fixed length, the cut windows overlap only at their ends, so each length costs O(n).',
        gain: 'From 2·10^10 to about 2.5·10^7 steps.',
      },
    ],
    edgeCases: [
      'n = 1: no split at all, cost 0.',
      'Costs reach about 5000 · 5·10^12: long is needed.',
      'Clamp the window’s top to r − 1 so both parts are non-empty.',
    ],
    related: ['cses-2086', 'cses-1097', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2101',
    gist: 'Roads are built one per day. For each query (a, b), print the first day after which a and b are connected, or −1 if they never are.',
    example: 'Roads 1–2, 2–3, 1–3, 2–5 on days 1 to 4: cities 1 and 3 connect on day 2, 3 and 5 on day 4, and 4 never connects.',
    intuition:
      'Union-find merges components, but we need when two particular cities joined. Use union by size without path compression, and on each merge remember the day on the edge from the smaller root to the larger root. This tree has depth O(log n), and days only increase going up. Two cities became connected exactly when the largest day on the tree path between them was reached, which we find by climbing from the endpoint whose parent edge is older.',
    pattern: { name: 'Union-find tree with merge times', signals: ['When did two nodes first become connected', 'Edges only added, in time order', 'Many offline or online queries'] },
    dryRun: {
      input: 'days: 1–2, 2–3, 1–3, 2–5; query (3, 5)',
      steps: [
        { note: 'Day 1: 2 joins under 1, time 1. Day 2: 3 joins under 1, time 2. Day 3: already together.', state: '' },
        { note: 'Day 4: 5 joins under 1, time 4.', state: 'parents 2→1 (1), 3→1 (2), 5→1 (4)' },
        { note: 'Climb from 3 (time 2) then 5 (time 4); both reach 1. Largest time seen is 4.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Replay the days for each query',
        idea: 'Union day by day until the two cities join.',
        code: java`
for (int[] q : queries) { reset(); int ans = -1; for (int d = 1; d <= m; d++) { union(ea[d], eb[d]); if (find(q[0]) == find(q[1])) { ans = d; break; } } }`,
        tc: 'O(q·m)',
        sc: 'O(n)',
        why: '4·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Parallel binary search',
        idea: 'Binary search each query’s day, all queries together: each round replays the days once.',
        code: java`
// log m rounds; in each, sort queries by their middle day and replay unions in day order`,
        tc: 'O((m + q) log m · α)',
        sc: 'O(n + q)',
        why: 'Fast, but heavier code than needed.',
        gain: 'Shares the replay among all queries.',
      },
      {
        level: 'optimal',
        name: 'Union by size with merge times',
        idea: 'Without path compression the tree keeps the history; a query climbs O(log n) steps.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), q = nextInt();
        int[] par = new int[n + 1], size = new int[n + 1], time = new int[n + 1];
        for (int i = 1; i <= n; i++) { par[i] = i; size[i] = 1; time[i] = Integer.MAX_VALUE; }
        for (int d = 1; d <= m; d++) {
            int a = nextInt(), b = nextInt();
            while (par[a] != a) a = par[a];              // no path compression: keep the history
            while (par[b] != b) b = par[b];
            if (a == b) continue;
            if (size[a] < size[b]) { int t = a; a = b; b = t; }
            par[b] = a; size[a] += size[b]; time[b] = d;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int a = nextInt(), b = nextInt();
            int ra = a, rb = b;
            while (par[ra] != ra) ra = par[ra];
            while (par[rb] != rb) rb = par[rb];
            if (ra != rb) { sb.append(-1).append('\n'); continue; }
            int ans = 0;
            while (a != b) {                             // climb the side whose parent edge is older
                if (time[a] < time[b]) { ans = Math.max(ans, time[a]); a = par[a]; }
                else { ans = Math.max(ans, time[b]); b = par[b]; }
            }
            sb.append(ans).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((m + q) log n)',
        sc: 'O(n)',
        why: 'Union by size keeps every tree path O(log n) long.',
        gain: 'Online and simple: no sorting of queries.',
      },
    ],
    edgeCases: [
      'a = b: connected from the start, print 0.',
      'A road inside one component changes nothing; skip it.',
      'Roots get time “infinity” so the climb never steps above a root.',
    ],
    related: ['cses-1676', 'cses-2133', '/t/graphs'],
  },
];
