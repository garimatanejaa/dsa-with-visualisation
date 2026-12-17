import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch D. */
export const CO_D: Lesson[] = [
  {
    id: 'lc-trapping-rain-water-ii',
    gist: 'A grid gives the height of each cell of a block landscape. How much rain water stays trapped after it rains? Water can leave over the outer border. Here the first line holds rows and cols (up to 200 each) and the next lines the heights (0 to 2·10⁴).',
    example: '3 × 6 grid 1 4 3 1 3 2 / 3 2 1 3 2 4 / 2 3 3 2 3 1 → 4.',
    intuition: 'Water in a cell rises to the lowest wall it would have to climb over to escape. Start from the border, which holds nothing, and always expand from the lowest boundary cell (a min-heap). A neighbour lower than that wall fills up to it; then it joins the boundary at the wall’s height, because water behind it can only escape over at least that height.',
    pattern: { name: 'Dijkstra-like flood from the border', signals: ['2D trapping water', 'Lowest escape route'] },
    viz: 'heap',
    dryRun: {
      input: 'the 3 × 6 example',
      steps: [
        { note: 'All border cells go in the heap. The lowest is 1.', state: '' },
        { note: 'From a border 3, inner cell (1, 2) height 1 holds 3 − 1 = 2; inner (1, 1) holds 1, (1, 4) holds 1.', state: '' },
        { note: 'Total 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Raise the water level step by step', idea: 'For each level, flood-fill from the border and count cells below the level that the flood cannot reach.', code: java`
for (int level = 1; level <= maxH; level++) { /* BFS from border over cells < level; unreached cells < level hold one unit */ }`, tc: 'O(H · rc)', sc: 'O(rc)', why: 'Heights up to 2·10⁴ make this slow.' },
      { level: 'optimal', name: 'Min-heap from the border', idea: 'Expand from the lowest wall.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni();
        int[][] h = new int[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) h[i][j] = ni();
        boolean[][] seen = new boolean[r][c];
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++)
            if (i == 0 || j == 0 || i == r - 1 || j == c - 1) { seen[i][j] = true; pq.add(new int[]{h[i][j], i, j}); }
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        long water = 0;
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();                              // lowest wall on the boundary
            for (int d = 0; d < 4; d++) {
                int ni = cur[1] + dr[d], nj = cur[2] + dc[d];
                if (ni < 0 || nj < 0 || ni >= r || nj >= c || seen[ni][nj]) continue;
                seen[ni][nj] = true;
                water += Math.max(0, cur[0] - h[ni][nj]);
                pq.add(new int[]{Math.max(cur[0], h[ni][nj]), ni, nj});
            }
        }
        System.out.println(water);
    }
}`), tc: 'O(rc log(rc))', sc: 'O(rc)', why: 'Each cell enters the heap once.', gain: 'No dependence on the heights.' },
    ],
    edgeCases: ['Grids with fewer than 3 rows or columns hold nothing.', 'A cell joins the boundary at max(wall, its height), not its own height.', 'Flat grid: 0.'],
    related: ['a2z-trapping-rain-water', 'a2z-dijkstra', 'a2z-min-effort-path'],
  },
  {
    id: 'lc-word-search-ii',
    gist: 'Given a letter grid and a list of words, find every word that can be traced through horizontally or vertically adjacent cells without reusing a cell. Here the first line holds rows and cols (up to 12), the next lines the rows as strings, then k (up to 3·10⁴) and k distinct lowercase words (up to 10 letters). Print the found words in alphabetical order, one per line.',
    example: 'oaan / etae / ihkr / iflv with oath pea eat rain → eat, oath.',
    intuition: 'Searching each word separately repeats the same paths. Put all words in a trie and run one DFS from every cell, walking the trie alongside the grid: a path stops as soon as no word has that prefix. When the trie node ends a word, record it and clear the mark so it is reported once.',
    pattern: { name: 'Trie-guided backtracking', signals: ['Many words, one grid', 'Prune by prefix'] },
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Trie holds o-a-t-h, p-e-a, e-a-t, r-a-i-n.', state: '' },
        { note: 'From (0, 0) o → a → t → h: word oath.', state: 'oath' },
        { note: 'From (1, 3) e → a → t: word eat. No path spells pea or rain.', state: 'eat, oath' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search each word separately', idea: 'Run the single-word DFS for every word.', code: java`
for (String w : words) if (exists(board, w)) found.add(w);`, tc: 'O(k · rc · 4ᴸ)', sc: 'O(L)', why: '3·10⁴ words each search the grid again.' },
      { level: 'optimal', name: 'One trie, one DFS per cell', idea: 'Walk the trie and the grid together.', code: prog(HEAD, java`
    static int[][] next = new int[300001][26];
    static String[] word = new String[300001];
    static int nodes = 1;
    static char[][] g;
    static int R, C;
    static List<String> found = new ArrayList<>();

    static void dfs(int i, int j, int node) {
        char ch = g[i][j];
        if (ch == '#') return;                            // cell already on this path
        int nx = next[node][ch - 'a'];
        if (nx == 0) return;                              // no word has this prefix
        if (word[nx] != null) { found.add(word[nx]); word[nx] = null; }
        g[i][j] = '#';
        if (i > 0) dfs(i - 1, j, nx);
        if (j > 0) dfs(i, j - 1, nx);
        if (i + 1 < R) dfs(i + 1, j, nx);
        if (j + 1 < C) dfs(i, j + 1, nx);
        g[i][j] = ch;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        R = Integer.parseInt(st.nextToken()); C = Integer.parseInt(st.nextToken());
        g = new char[R][];
        for (int i = 0; i < R; i++) g[i] = br.readLine().trim().toCharArray();
        int k = Integer.parseInt(br.readLine().trim());
        for (int t = 0; t < k; t++) {
            String w = br.readLine().trim();
            int node = 0;
            for (char ch : w.toCharArray()) {
                if (next[node][ch - 'a'] == 0) next[node][ch - 'a'] = nodes++;
                node = next[node][ch - 'a'];
            }
            word[node] = w;
        }
        for (int i = 0; i < R; i++) for (int j = 0; j < C; j++) dfs(i, j, 0);
        Collections.sort(found);
        StringBuilder out = new StringBuilder();
        for (String w : found) out.append(w).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(rc · 4 · 3ᴸ⁻¹) worst case', sc: 'O(total letters)', why: 'Each path is explored once for all words together, and dead prefixes stop at once.', gain: 'The word count no longer multiplies the search.' },
    ],
    edgeCases: ['A word found from two places is printed once.', 'A word that is a prefix of another (eat, eats) is still reported.', 'No words found: nothing printed.'],
    related: ['a2z-generate-parentheses', 'a2z-longest-common-prefix', 'a2z-number-of-islands'],
  },
  {
    id: 'lc-russian-doll-envelopes',
    gist: 'Envelope A fits inside B when both its width and height are strictly smaller. What is the most envelopes you can nest one inside another? Here the first line holds n (up to 10⁵) and the next n lines “w h” (1 to 10⁵).',
    example: '(5,4) (6,4) (6,7) (2,3) → 3: (2,3) in (5,4) in (6,7).',
    intuition: 'Sort by width. Then the answer is a strictly increasing subsequence of heights, except that two envelopes with the same width must not both be chosen. Sorting equal widths by height descending fixes that: among equal widths the heights go down, so an increasing subsequence can take at most one of them.',
    pattern: { name: 'Sort one key, LIS on the other', signals: ['Two dimensions must both increase', 'Ties must not chain'] },
    viz: 'binary',
    dryRun: {
      input: '(5,4) (6,4) (6,7) (2,3)',
      steps: [
        { note: 'Sorted: (2,3) (5,4) (6,7) (6,4), heights 3 4 7 4.', state: '' },
        { note: 'LIS of 3 4 7 4 is 3 (3 4 7); the two 6-wide envelopes cannot both count.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DP over sorted envelopes', idea: 'dp[i] = 1 + max dp[j] for envelopes j that fit in i.', code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) if (w[j] < w[i] && h[j] < h[i]) dp[i] = Math.max(dp[i], dp[j] + 1);`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ for n = 10⁵.' },
      { level: 'optimal', name: 'Width ascending, height descending, then LIS', idea: 'Binary-search LIS on heights.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] e = new int[n][];
        for (int i = 0; i < n; i++) e[i] = new int[]{ni(), ni()};
        Arrays.sort(e, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(b[1], a[1]));
        int[] tails = new int[n];
        int len = 0;
        for (int[] env : e) {
            int x = env[1], lo = 0, hi = len;
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
            tails[lo] = x;
            if (lo == len) len++;
        }
        System.out.println(len);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sort plus one binary search each.', gain: 'From n² to n log n.' },
    ],
    edgeCases: ['Equal widths never nest, which the descending height order guarantees.', 'Identical envelopes: 1.', 'Equal heights with bigger width still do not nest (strict).'],
    related: ['a2z-lis', 'lc-maximum-profit-in-job-scheduling', 'a2z-merge-intervals'],
  },
  {
    id: 'lc-maximum-number-of-events-that-can-be-attended',
    gist: 'Each event runs from startDay to endDay inclusive, and you may attend it on any one day in that range. You can attend only one event per day. How many events can you attend? Here the first line holds n (up to 10⁵) and the next n lines “start end” (1 to 10⁵).',
    example: '[1,2] [2,3] [3,4] → 3. [1,2] [2,3] [3,4] [1,2] → 4.',
    intuition: 'Go day by day. On each day, of all events that have started and not yet ended, attend the one that ends soonest, because it has the least time left. A min-heap of end days holds the open events: add those starting today, drop those already over, and take the top.',
    pattern: { name: 'Greedy by earliest deadline with a heap', signals: ['Unit-time tasks with windows', 'One task per time slot'] },
    viz: 'heap',
    dryRun: {
      input: '[1,2] [2,3] [3,4] [1,2]',
      steps: [
        { note: 'Day 1: open ends {2, 2}; attend one, left {2}.', state: '1' },
        { note: 'Day 2: add 3; open {2, 3}; attend the one ending 2.', state: '2' },
        { note: 'Day 3: add 4; attend 3. Day 4: attend 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan all events each day', idea: 'Pick the open, unused event with the smallest end by scanning.', code: java`
for (int day = 1; day <= maxDay; day++) { int pick = -1; for (int i = 0; i < n; i++) /* open, unused, smallest end */; }`, tc: 'O(D · n)', sc: 'O(n)', why: '10¹⁰ steps at the limits.' },
      { level: 'optimal', name: 'Sort by start, heap of ends', idea: 'Each event enters and leaves the heap once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] ev = new int[n][];
        for (int i = 0; i < n; i++) ev[i] = new int[]{ni(), ni()};
        Arrays.sort(ev, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<Integer> ends = new PriorityQueue<>();
        int i = 0, count = 0;
        for (int day = 1; i < n || !ends.isEmpty(); day++) {
            if (ends.isEmpty() && i < n && ev[i][0] > day) day = ev[i][0];   // skip empty days
            while (i < n && ev[i][0] == day) ends.add(ev[i++][1]);
            while (!ends.isEmpty() && ends.peek() < day) ends.poll();        // already over
            if (!ends.isEmpty()) { ends.poll(); count++; }
        }
        System.out.println(count);
    }
}`), tc: 'O((n + D) log n)', sc: 'O(n)', why: 'Each event is pushed and popped once.', gain: 'Linearithmic.' },
    ],
    edgeCases: ['Several events on one day: only one is attended that day.', 'Events that expire unattended are dropped.', 'Gaps between events are skipped.'],
    related: ['a2z-n-meetings', 'lc-meeting-rooms-ii', 'a2z-min-platforms'],
  },
  {
    id: 'lc-minimum-operations-to-reduce-an-integer-to-0',
    gist: 'In one operation you may add or subtract any power of 2 to n. Find the fewest operations to make n zero. Here the input is n (1 to 10⁵).',
    example: '39 → 3 (39 + 1 = 40, 40 − 8 = 32, 32 − 32 = 0). 54 → 3.',
    intuition: 'Look at the bits from the bottom. A single 1 bit costs one subtraction. A run of two or more 1s is cheaper to remove by adding 1 at its bottom, which turns the run into a single 1 higher up (0111 + 1 = 1000). So: if the lowest two bits are 11, add 1; if the lowest bit is 1 alone, subtract 1; shift right on 0.',
    pattern: { name: 'Greedy on bit runs', signals: ['Add or subtract powers of two', 'Runs of 1s'] },
    dryRun: {
      input: '39 = 100111',
      steps: [
        { note: 'Ends in 11: add 1 → 101000.', state: '1 op' },
        { note: 'Shift past 0s; ...101: lowest 1 alone, subtract → 100000.', state: '2 ops' },
        { note: 'Single 1: subtract.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS over numbers', idea: 'From n, try ± every power of two up to 2n.', code: java`
// BFS: neighbours n ± 2^k, stop at 0`, tc: 'O(N log N) states', sc: 'O(N)', why: 'Correct but heavy.' },
      { level: 'better', name: 'Recursion on the two nearest powers', idea: 'f(n) = 1 + min(f(n − low), f(high − n)) for the powers just below and above.', code: java`
static int f(int n) { if ((n & (n - 1)) == 0) return n == 0 ? 0 : 1; int lo = Integer.highestOneBit(n); return 1 + Math.min(f(n - lo), f(2 * lo - n)); }`, tc: 'O(2^log n) worst case', sc: 'O(log n)', why: 'Branches twice per level.' },
      { level: 'optimal', name: 'Greedy on the lowest bits', idea: 'Add on 11, subtract on a lone 1.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        long n = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int ops = 0;
        while (n > 0) {
            if ((n & 1) == 0) n >>= 1;
            else if ((n & 3) == 3) { n += 1; ops++; }      // run of 1s: carry it up
            else { n -= 1; ops++; }                        // lone 1: remove it
        }
        System.out.println(ops);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Each step clears or shifts a bit.', gain: 'No search at all.' },
    ],
    edgeCases: ['A power of two: 1.', 'All ones like 7: add 1, then subtract 8, so 2.', 'The special case n = 3 (11): add 1 then subtract 4, also 2, same as subtracting twice.'],
    related: ['lc-reverse-bits', 'a2z-count-digits', 'a2z-power-of-two'],
  },
  {
    id: 'lc-design-hit-counter',
    gist: 'Count hits in the last 5 minutes: hit(t) records a hit at second t, and getHits(t) returns the hits in the window (t − 300, t]. Calls come in non-decreasing time order. Here the first line holds q (up to 2·10⁵) and the next q lines “hit t” or “get t” (t up to 2·10⁹). Print each get on its own line.',
    example: 'hit 1, hit 2, hit 3, get 4 → 3, hit 300, get 300 → 4, get 301 → 3.',
    intuition: 'Times only grow, so old hits can be thrown away for good. Keep hit times in a queue; before answering get(t), pop every time ≤ t − 300 from the front. What is left is exactly the window.',
    pattern: { name: 'Queue as a sliding time window', signals: ['Count events in the last T seconds', 'Timestamps arrive in order'] },
    dryRun: {
      input: 'hits 1 2 3 300, get 301',
      steps: [
        { note: 'Window is (1, 301]: pop 1.', state: 'queue 2 3 300' },
        { note: 'Three hits left.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Keep every hit and count', idea: 'Scan all stored hits on each get.', code: java`
int c = 0; for (int x : hits) if (x > t - 300) c++;`, tc: 'O(total hits) per get', sc: 'O(total)', why: 'Memory and time grow forever.' },
      { level: 'better', name: '300 buckets', idea: 'Bucket t % 300 with its last time and count; works when many hits share a second.', code: java`
int[] time = new int[300], cnt = new int[300]; /* reset a bucket when its time is old */`, tc: 'O(300) per get', sc: 'O(300)', why: 'Constant memory, fixed scan.' },
      { level: 'optimal', name: 'Queue of timestamps', idea: 'Pop expired hits; size is the answer.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int q = Integer.parseInt(br.readLine().trim());
        long[] queue = new long[q];
        int head = 0, tail = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            long t = Long.parseLong(st.nextToken());
            if (op.equals("hit")) queue[tail++] = t;
            else {
                while (head < tail && queue[head] <= t - 300) head++;    // left the window for good
                out.append(tail - head).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(1) amortised', sc: 'O(hits in window)', why: 'Each hit is added and removed once.', gain: 'Exact and amortised constant time.' },
    ],
    edgeCases: ['A hit exactly 300 seconds ago is outside the window.', 'Many hits in the same second.', 'get with no hits: 0.'],
    related: ['lc-logger-rate-limiter', 'a2z-queue-using-stacks', 'a2z-max-consecutive-ones-iii'],
  },
  {
    id: 'lc-logger-rate-limiter',
    gist: 'A logger receives messages with timestamps in non-decreasing order and should print a message only if the same text was not printed in the last 10 seconds. shouldPrint(t, msg) returns true if it prints, and then the next allowed time for that text is t + 10. Here the first line holds q (up to 2·10⁵) and the next q lines “t message” (message is a lowercase word). Print true or false for each.',
    example: '1 foo → true, 2 bar → true, 3 foo → false, 8 bar → false, 10 foo → false, 11 foo → true.',
    intuition: 'For each message text, remember the earliest time it may be printed again. A message prints when the current time has reached that value; then move the value to t + 10. A hash map from text to next allowed time is all you need.',
    pattern: { name: 'Hash map of next allowed time', signals: ['Throttle repeated keys', 'Cooldown window'] },
    dryRun: {
      input: '1 foo, 3 foo, 11 foo',
      steps: [
        { note: 'foo unseen: print, next 11.', state: 'true' },
        { note: '3 < 11: no.', state: 'false' },
        { note: '11 ≥ 11: print, next 21.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Keep every printed message', idea: 'Search the printed log for the same text in the last 10 seconds.', code: java`
for (Log l : printed) if (l.msg.equals(m) && l.t > t - 10) return false;`, tc: 'O(printed) per call', sc: 'O(total)', why: 'Grows forever.' },
      { level: 'optimal', name: 'Map text → next allowed time', idea: 'One lookup per message.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int q = Integer.parseInt(br.readLine().trim());
        Map<String, Long> nextOk = new HashMap<>();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            long t = Long.parseLong(st.nextToken());
            String m = st.nextToken();
            Long allowed = nextOk.get(m);
            if (allowed == null || t >= allowed) {
                nextOk.put(m, t + 10);
                out.append("true\n");
            } else out.append("false\n");                  // a refused message does not reset the timer
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per call', sc: 'O(distinct messages)', why: 'One hash lookup.', gain: 'Constant time.' },
    ],
    edgeCases: ['Exactly 10 seconds later prints again.', 'A refused message must not move the next allowed time.', 'Different texts are independent.'],
    related: ['lc-design-hit-counter', 'a2z-two-sum', 'lc-time-based-key-value-store'],
  },
  {
    id: 'lc-delete-and-earn',
    gist: 'Pick a number x from the array to earn x points; then every x − 1 and x + 1 is deleted. Repeat until empty. What is the most you can earn? Here the first line holds n (up to 2·10⁴) and the second the numbers (1 to 10⁴).',
    example: '3 4 2 → 6 (take 4, then 2). 2 2 3 3 3 4 → 9 (take all three 3s).',
    intuition: 'If you take one x you may as well take every x, earning x · count(x). Then the only rule is that you cannot take neighbouring values. Lay out the totals by value 1, 2, 3, … and this becomes House Robber: choose non-adjacent houses with the biggest sum.',
    pattern: { name: 'Reduce to House Robber', signals: ['Choosing x forbids x ± 1', 'Values small enough to index'] },
    dryRun: {
      input: '2 2 3 3 3 4',
      steps: [
        { note: 'Totals by value: 2 → 4, 3 → 9, 4 → 4.', state: '' },
        { note: 'Rob: best(2) 4, best(3) max(4, 9) = 9, best(4) max(9, 4 + 4) = 9.', state: '9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every choice', idea: 'Recursively pick a value, delete neighbours, recurse.', code: java`
// for each remaining value: earn it, remove x-1 and x+1, recurse`, tc: 'Exponential', sc: 'O(n)', why: 'Too many orders.' },
      { level: 'optimal', name: 'Bucket totals, then two-variable DP', idea: 'take = skip + total[v], skip = max of both.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] total = new long[10001];
        for (int i = 0; i < n; i++) { int x = ni(); total[x] += x; }
        long take = 0, skip = 0;                    // best if value v is taken / not taken
        for (int v = 1; v <= 10000; v++) {
            long t = skip + total[v];
            skip = Math.max(skip, take);
            take = t;
        }
        System.out.println(Math.max(take, skip));
    }
}`), tc: 'O(n + V)', sc: 'O(V)', why: 'V = 10⁴ values.', gain: 'Turns a puzzle into a known DP.' },
    ],
    edgeCases: ['Gaps between values: taking both sides of a gap is allowed, and the DP handles it because total is 0 in the gap.', 'One value: all copies.', 'All values the same.'],
    related: ['a2z-max-non-adjacent', 'a2z-house-robber-ii', 'a2z-climbing-stairs'],
  },
];
