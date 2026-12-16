import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1400, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1400_B: Lesson[] = [
  {
    id: 'cf-1830A',
    gist: 'A tree is drawn by repeated passes over its edge list; in each pass an edge draws its new end if the other end is already drawn. How many passes are needed?',
    example: 'Edges in order (3,4), (2,3), (1,2) → 3 passes: each pass reaches only one new vertex, because every edge comes before the one that unlocks it.',
    intuition:
      'Think of the tree rooted at vertex 1. A vertex v is drawn through the edge to its parent. If that edge comes later in the list than the parent\u2019s own edge, it gets drawn in the same pass as the parent, because the pass reaches it after the parent is already in. If it comes earlier, the pass has already gone by, so v waits for the next pass. So passes(v) = passes(parent), plus one when v\u2019s edge index is smaller than the parent\u2019s edge index. One BFS or DFS from vertex 1 fills this in, and the answer is the largest value.',
    pattern: { name: 'Tree DP along the edge order', signals: ['Process repeated in rounds over a fixed order', 'Something spreads from a root', 'Count how many rounds until everything is reached'] },
    dryRun: {
      input: 'Edges: #0 (2,4), #1 (2,3), #2 (1,5), #3 (1,6), #4 (4,1)',
      steps: [
        { note: 'Root 1 is drawn in pass 1, and its children are never delayed by it.', state: 'pass[1] = 1' },
        { note: 'Children of 1: 5 via #2, 6 via #3, 4 via #4. All in pass 1.', state: 'pass[4] = pass[5] = pass[6] = 1' },
        { note: 'Child of 4: 2 via #0. 0 < 4, so it needs a new pass.', state: 'pass[2] = 2' },
        { note: 'Child of 2: 3 via #1. 1 > 0, same pass as 2.', state: 'pass[3] = 2' },
        { note: 'Largest value is the answer.', state: '2' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Simulate the passes',
        idea: 'Run the drawing procedure literally until every vertex is drawn.',
        code: java`
boolean[] drawn = new boolean[n + 1];
drawn[1] = true;
int count = 1, passes = 0;
while (count < n) {
    passes++;
    for (int i = 0; i < n - 1; i++)
        if (drawn[u[i]] != drawn[v[i]]) { drawn[u[i]] = drawn[v[i]] = true; count++; }
}`,
        tc: 'O(n²) in the worst case',
        sc: 'O(n)',
        why: 'A chain listed backwards needs n − 1 passes of n − 1 edges each.',
      },
      {
        level: 'optimal',
        name: 'BFS with the parent edge index',
        idea: 'Store each vertex\u2019s parent edge index; pass[v] = pass[parent] + (idx[v] < idx[parent] ? 1 : 0).',
        gain: 'Each edge is looked at twice.',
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
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n], id = new int[2 * n];
            Arrays.fill(head, -1);
            int e = 0;
            for (int i = 0; i < n - 1; i++) {
                int u = nextInt(), v = nextInt();
                to[e] = v; id[e] = i; nxt[e] = head[u]; head[u] = e++;
                to[e] = u; id[e] = i; nxt[e] = head[v]; head[v] = e++;
            }
            int[] pass = new int[n + 1], pe = new int[n + 1];
            int[] queue = new int[n];
            int qh = 0, qt = 0, best = 1;
            pass[1] = 1;
            pe[1] = -1;
            queue[qt++] = 1;
            while (qh < qt) {
                int u = queue[qh++];
                for (int k = head[u]; k != -1; k = nxt[k]) {
                    int v = to[k];
                    if (pass[v] != 0) continue;
                    pe[v] = id[k];
                    pass[v] = pass[u] + (u != 1 && id[k] < pe[u] ? 1 : 0);
                    best = Math.max(best, pass[v]);
                    queue[qt++] = v;
                }
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'An iterative BFS avoids stack overflow on a long chain.',
      },
    ],
    edgeCases: ['Edges given in drawing order: 1 pass.', 'A chain listed backwards: n − 1 passes.', 'Edges may list the endpoints in either order.'],
    related: ['cses-1674', '/t/trees', '/t/graphs'],
  },
  {
    id: 'cf-1771B',
    gist: 'Count the segments [a, b] of a queue that contain no forbidden pair entirely inside them.',
    example: 'n = 4, forbidden (1,2) and (2,3) → 5 good segments: the four singles plus [3,4].',
    intuition:
      'Fix the right end b. A forbidden pair (x, y) with x < y blocks every segment that contains both, so once b ≥ y the left end must be above x. Let L be the largest x over all pairs whose y is at most b. Then the good segments ending at b are exactly those with a from L + 1 to b, which is b − L of them. As b moves right, L only grows, so keep a running maximum.',
    pattern: { name: 'Sweep the right end, track the leftmost allowed start', signals: ['Count subarrays with no bad pair inside', 'Constraint of the form "not both x and y"', 'Answer is a sum over right ends'] },
    dryRun: {
      input: 'n = 4, pairs (1,2), (2,3)',
      steps: [
        { note: 'Store for each y the largest x: L[2] = 1, L[3] = 2.', state: 'L = 0 1 2 0' },
        { note: 'b = 1: left = 0, add 1.', state: 'total 1' },
        { note: 'b = 2: left = 1, add 1.', state: 'total 2' },
        { note: 'b = 3: left = 2, add 1.', state: 'total 3' },
        { note: 'b = 4: left stays 2, add 2.', state: 'total 5' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Check every segment against every pair',
        idea: 'For each [a, b], test whether some pair lies inside it.',
        code: java`
long count = 0;
for (int a = 1; a <= n; a++)
    for (int b = a; b <= n; b++) {
        boolean good = true;
        for (int i = 0; i < m && good; i++)
            if (a <= Math.min(x[i], y[i]) && Math.max(x[i], y[i]) <= b) good = false;
        if (good) count++;
    }`,
        tc: 'O(n² · m)',
        sc: 'O(1)',
        why: 'n and m reach 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Running maximum of blocked starts',
        idea: 'L[y] = max x for pairs ending at y. Sweep b, keep left = max(left, L[b]), add b − left.',
        gain: 'One pass after reading the pairs.',
        code: java`
import java.io.*;

public class Main {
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
            int n = nextInt(), m = nextInt();
            int[] block = new int[n + 1];
            for (int i = 0; i < m; i++) {
                int x = nextInt(), y = nextInt();
                int lo = Math.min(x, y), hi = Math.max(x, y);
                block[hi] = Math.max(block[hi], lo);
            }
            long count = 0;
            int left = 0;
            for (int b = 1; b <= n; b++) {
                left = Math.max(left, block[b]);
                count += b - left;
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n)',
        why: 'The count reaches about 5·10⁹, so it must be a long.',
      },
    ],
    edgeCases: ['m = 0: every segment is good, n(n + 1)/2.', 'A pair may be given as (y, x); take min and max.', 'Repeated pairs change nothing.'],
    related: ['cses-1661', '/t/sliding-window', '/t/two-pointers'],
  },
  {
    id: 'cf-1759D',
    gist: 'Multiply n by some k between 1 and m so the result has the most trailing zeros; on a tie take the largest result.',
    example: 'n = 6, m = 11 → 60 (k = 10).',
    intuition:
      'Each trailing zero needs one factor 2 and one factor 5. Count how many 2s and 5s n already has. If n has more 5s, multiplying by 2 adds a zero, so multiply k by 2 while that helps and k stays within m. If n has more 2s, multiply by 5 instead. Once balanced, every extra zero costs a factor 10. After that, k is the smallest number giving the best zero count, and any multiple of k keeps at least those zeros. So take the largest multiple of k that fits, (m / k) · k, to get the largest price.',
    pattern: { name: 'Prime factor counting for trailing zeros', signals: ['Trailing zeros', 'Choose a multiplier up to a bound', 'Break ties by the largest value'] },
    dryRun: {
      input: 'n = 25, m = 10',
      steps: [
        { note: '25 = 5². Twos: 0, fives: 2.', state: 'c2 0, c5 2, k 1' },
        { note: 'Multiply by 2 while it helps: k = 2, then k = 4.', state: 'k 4' },
        { note: '4 · 10 > 10, so no extra factor 10.', state: 'k 4' },
        { note: 'Largest multiple of 4 up to 10 is 8. 25 · 8 = 200.', state: '200' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every k',
        idea: 'Count trailing zeros of n · k for each k and keep the best.',
        code: java`
long best = n, bestZeros = -1;
for (long k = 1; k <= m; k++) {
    long v = n * k, z = 0;
    while (v % 10 == 0) { v /= 10; z++; }
    if (z > bestZeros || (z == bestZeros && n * k > best)) { bestZeros = z; best = n * k; }
}`,
        tc: 'O(m · log)',
        sc: 'O(1)',
        why: 'm up to 10⁹ per test and 10⁴ tests.',
      },
      {
        level: 'optimal',
        name: 'Balance 2s and 5s, then fill with 10s',
        idea: 'Build the smallest k with the best zero count, then scale it up to the largest multiple within m.',
        gain: 'O(log m) per test.',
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
            long n = Long.parseLong(st.nextToken()), m = Long.parseLong(st.nextToken());
            long x = n;
            int twos = 0, fives = 0;
            while (x % 2 == 0) { x /= 2; twos++; }
            while (x % 5 == 0) { x /= 5; fives++; }
            long k = 1;
            while (twos < fives && k * 2 <= m) { k *= 2; twos++; }
            while (fives < twos && k * 5 <= m) { k *= 5; fives++; }
            while (k * 10 <= m) k *= 10;
            k = (m / k) * k;
            out.append(n * k).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(log n + log m) per test',
        sc: 'O(1)',
        why: 'n · k reaches 10¹⁸, which still fits in a long.',
      },
    ],
    edgeCases: ['No way to add a zero: k = m, the largest price.', 'n already ends in zeros: they count from the start.', 'Scaling k by m / k never removes zeros, since it only multiplies.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1701C',
    gist: 'Each task has a skilled worker who takes 1 hour; anyone else takes 2. Assign all tasks to finish as early as possible.',
    example: 'n = 2, tasks 1 1 1 1 → 3: worker 1 does three in 3 hours, worker 2 does one in 2.',
    intuition:
      'If everything can finish by time T, it can also finish by T + 1, so the answer can be binary searched. For a fixed T, each worker first does their own tasks, up to T of them. Tasks beyond T are extra work that must move to someone else. A worker with fewer than T own tasks has spare time T − cnt, which fits (T − cnt) / 2 moved tasks at 2 hours each. T works if the total spare capacity is at least the total extra.',
    pattern: { name: 'Binary search on the answer with a capacity check', signals: ['Minimise the finishing time', 'Feasibility is monotone in time', 'Checking a given time is a simple count'] },
    dryRun: {
      input: 'n = 2, tasks 1 1 1 1, so cnt = 4, 0',
      steps: [
        { note: 'T = 2: worker 1 has 2 extra; worker 2 fits 2 / 2 = 1.', state: 'fails' },
        { note: 'T = 3: worker 1 has 1 extra; worker 2 fits 3 / 2 = 1.', state: 'works' },
        { note: 'Binary search lands on 3.', state: '3' },
      ],
    },
    viz: 'binary',
    approaches: [
      {
        level: 'brute',
        name: 'Try every assignment',
        idea: 'Give each task to every possible worker and take the best finishing time.',
        code: java`
// n^m assignments; for each, total each worker's hours and take the maximum.`,
        tc: 'O(nᵐ · m)',
        sc: 'O(n)',
        why: 'Only works for a handful of tasks; good for checking the greedy idea.',
      },
      {
        level: 'better',
        name: 'Try every T from 1 upward',
        idea: 'Use the capacity check for T = 1, 2, 3 … until it passes.',
        gain: 'No assignments, just counts.',
        code: java`
int T = 1;
while (!ok(T)) T++;`,
        tc: 'O(m · n)',
        sc: 'O(n)',
        why: 'T can reach m, so this is up to 4·10¹⁰.',
      },
      {
        level: 'optimal',
        name: 'Binary search on T',
        idea: 'The check is monotone, so search T in [1, 2m].',
        gain: 'O(n log m).',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    static boolean ok(int[] cnt, int n, long T) {
        long spare = 0, extra = 0;
        for (int i = 1; i <= n; i++) {
            if (cnt[i] >= T) extra += cnt[i] - T;
            else spare += (T - cnt[i]) / 2;
        }
        return spare >= extra;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt();
            int[] cnt = new int[n + 1];
            for (int i = 0; i < m; i++) cnt[nextInt()]++;
            long lo = 1, hi = 2L * m;
            while (lo < hi) {
                long mid = (lo + hi) / 2;
                if (ok(cnt, n, mid)) hi = mid; else lo = mid + 1;
            }
            out.append(lo).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log m)',
        sc: 'O(n)',
        why: 'Integer division by 2 drops the odd leftover hour, which can never fit a 2-hour task.',
      },
    ],
    edgeCases: ['n = 1: the only worker does everything in m hours.', 'Every worker has exactly one task: answer 1.', 'Upper bound 2m is always feasible, so the search never fails.'],
    related: ['cf-1612C', '/t/binary-search'],
  },
  {
    id: 'cf-1714E',
    gist: 'An operation replaces x with x + (x mod 10). Can all elements be made equal?',
    example: 'a = 6 11 → YES: 6 becomes 12, 11 becomes 12.',
    intuition:
      'Look at the last digit. A number ending in 0 never changes. A number ending in 5 becomes one ending in 0 after one step and then freezes. Every other number eventually enters the cycle of last digits 2 → 4 → 8 → 6 → 2, and one full cycle adds 2 + 4 + 8 + 6 = 20. So for those numbers, push each one until it ends in 2; after that it can only grow by multiples of 20. Two such numbers can meet exactly when they are equal modulo 20. Putting it together: if any number ends in 0 or 5, all must become the same frozen value; otherwise all must agree modulo 20 once they end in 2.',
    pattern: { name: 'Normalise to a canonical form', signals: ['Repeated operation on each element independently', 'Ask whether all can become equal', 'Last digits cycle'] },
    dryRun: {
      input: 'a = 93 96 102',
      steps: [
        { note: '93 → 96 → 108 → 116 → 122.', state: '122 mod 20 = 2' },
        { note: '96 → 102.', state: '102 mod 20 = 2' },
        { note: '102 already ends in 2.', state: '102 mod 20 = 2' },
        { note: 'All agree modulo 20.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Generate reachable values',
        idea: 'For each element, list the first few hundred values it can reach and intersect the sets.',
        code: java`
Set<Long> common = null;
for (long x : a) {
    Set<Long> reach = new HashSet<>();
    for (int s = 0; s < 400; s++) { reach.add(x); x += x % 10; }
    if (common == null) common = reach; else common.retainAll(reach);
}
boolean yes = !common.isEmpty();`,
        tc: 'O(n · steps)',
        sc: 'O(steps)',
        why: 'Values can differ by up to 10⁹, so no fixed number of steps is safe.',
      },
      {
        level: 'optimal',
        name: 'Canonical form per element',
        idea: 'Ending in 5: add 5. Ending in 0: keep the value. Otherwise step until it ends in 2 and keep it modulo 20. All forms must match.',
        gain: 'At most a few steps per element.',
        code: java`
import java.io.*;

public class Main {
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
            boolean ok = true;
            long first = Long.MIN_VALUE;
            for (int i = 0; i < n; i++) {
                long x = nextInt();
                if (x % 10 == 5) x += 5;
                long key;
                if (x % 10 == 0) key = x;
                else {
                    while (x % 10 != 2) x += x % 10;
                    key = -1 - (x % 20);
                }
                if (i == 0) first = key;
                else if (key != first) ok = false;
            }
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Frozen values are stored as themselves (≥ 0) and cycling ones as a negative code, so the two kinds can never compare equal.',
      },
    ],
    edgeCases: ['A 0 and a 5: 5 becomes 10, which differs from 0, so NO.', 'Mixing a frozen number with a cycling one is always NO.', 'n = 1 is always YES.'],
    related: ['/t/arrays-hashing', '/t/greedy'],
  },
];
