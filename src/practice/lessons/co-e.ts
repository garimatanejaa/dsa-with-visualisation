import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch E. */
export const CO_E: Lesson[] = [
  {
    id: 'lc-design-circular-queue',
    gist: 'Build a fixed-size circular queue with enQueue, deQueue, Front, Rear, isEmpty and isFull. Front and Rear return −1 when empty; enQueue and deQueue return true or false. Here the first line holds the capacity k (up to 1000) and q (up to 3000), then q lines: “enQueue x”, “deQueue”, “Front”, “Rear”, “isEmpty” or “isFull”. Print each result on its own line.',
    example: 'k 3: enQueue 1, 2, 3 → true ×3, enQueue 4 → false, Rear → 3, isFull → true, deQueue → true, enQueue 4 → true, Rear → 4.',
    intuition: 'Use an array of size k with a head index and a count. The tail is (head + count) mod k. Moving with mod k lets the queue wrap round to the start of the array, so freed slots at the front are reused without shifting anything.',
    pattern: { name: 'Ring buffer', signals: ['Fixed capacity queue', 'Reuse freed slots'] },
    dryRun: {
      input: 'k 3: enQueue 1 2 3, deQueue, enQueue 4',
      steps: [
        { note: 'Slots [1 2 3], head 0, count 3.', state: 'full' },
        { note: 'deQueue: head 1, count 2.', state: '' },
        { note: 'enQueue 4 goes to (1 + 2) mod 3 = 0.', state: '[4 2 3], head 1, Rear 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'ArrayList with remove(0)', idea: 'Shift every element on deQueue.', code: java`
List<Integer> q = new ArrayList<>(); /* deQueue: q.remove(0) */`, tc: 'O(k) per deQueue', sc: 'O(k)', why: 'Shifting is wasted work.' },
      { level: 'optimal', name: 'Array, head and count', idea: 'Index arithmetic mod k.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int k = Integer.parseInt(st.nextToken()), q = Integer.parseInt(st.nextToken());
        int[] a = new int[k];
        int head = 0, count = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            String res;
            switch (op) {
                case "enQueue" -> {
                    int x = Integer.parseInt(st.nextToken());
                    if (count == k) res = "false";
                    else { a[(head + count) % k] = x; count++; res = "true"; }
                }
                case "deQueue" -> {
                    if (count == 0) res = "false";
                    else { head = (head + 1) % k; count--; res = "true"; }
                }
                case "Front" -> res = count == 0 ? "-1" : String.valueOf(a[head]);
                case "Rear" -> res = count == 0 ? "-1" : String.valueOf(a[(head + count - 1) % k]);
                case "isEmpty" -> res = String.valueOf(count == 0);
                default -> res = String.valueOf(count == k);
            }
            out.append(res).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per operation', sc: 'O(k)', why: 'No shifting.', gain: 'Every operation is constant time.' },
    ],
    edgeCases: ['Keeping a count avoids the classic head == tail ambiguity between empty and full.', 'k = 1.', 'Rear right after a wrap-around.'],
    related: ['a2z-queue-using-stacks', 'a2z-stack-using-array', 'lc-design-hit-counter'],
  },
  {
    id: 'lc-reconstruct-itinerary',
    gist: 'Given airline tickets as from-to pairs, rebuild the trip that starts at JFK and uses every ticket exactly once. If several trips work, return the one that is smallest when read as a list of airport codes. A valid trip always exists. Here the first line holds m (up to 300) and the next m lines “from to” (three capital letters each). Print the airports on one line.',
    example: 'MUC LHR, JFK MUC, SFO SJC, LHR SFO → JFK MUC LHR SFO SJC.',
    intuition: 'Using every ticket once is an Euler path in a directed graph. Hierholzer’s algorithm finds one: walk from JFK always taking the smallest unused ticket; when you get stuck at an airport, it must be the end of what is left, so add it to the answer and back up. Reversing that order gives the trip, and taking the smallest ticket first makes it the smallest trip.',
    pattern: { name: 'Hierholzer’s Euler path', signals: ['Use every edge exactly once', 'Lexicographically smallest order'] },
    dryRun: {
      input: 'JFK→SFO, JFK→ATL, SFO→ATL, ATL→JFK, ATL→SFO',
      steps: [
        { note: 'JFK → ATL (smallest) → JFK → SFO → ATL → SFO, stuck at SFO.', state: 'stack out: SFO' },
        { note: 'Back up: ATL, SFO, JFK, ATL, JFK all finish in turn.', state: '' },
        { note: 'Reverse.', state: 'JFK ATL JFK SFO ATL SFO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Backtracking over tickets', idea: 'Try smallest first; undo when stuck before using all tickets.', code: java`
static boolean go(String at, int used) { if (used == m) return true; for each unused ticket from at in order { use; if (go(to, used + 1)) return true; undo; } return false; }`, tc: 'Exponential worst case', sc: 'O(m)', why: 'Dead ends can force a lot of undoing.' },
      { level: 'optimal', name: 'Hierholzer with sorted adjacency', idea: 'Post-order of a greedy walk, reversed.', code: prog(HEAD, java`
    static Map<String, PriorityQueue<String>> adj = new HashMap<>();
    static LinkedList<String> route = new LinkedList<>();

    static void visit(String at) {
        PriorityQueue<String> pq = adj.get(at);
        while (pq != null && !pq.isEmpty()) visit(pq.poll());   // use the smallest ticket first
        route.addFirst(at);                                     // stuck: this airport comes last
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int m = Integer.parseInt(br.readLine().trim());
        for (int i = 0; i < m; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String a = st.nextToken(), b = st.nextToken();
            adj.computeIfAbsent(a, x -> new PriorityQueue<>()).add(b);
        }
        visit("JFK");
        System.out.println(String.join(" ", route));
    }
}`), tc: 'O(m log m)', sc: 'O(m)', why: 'Each ticket is polled once from a heap.', gain: 'No backtracking at all.' },
    ],
    edgeCases: ['Duplicate tickets between the same airports.', 'A greedy walk that dead-ends early is fixed by the post-order, not by undoing.', 'Recursion depth is at most m + 1.'],
    related: ['a2z-topo-sort', 'a2z-cycle-directed', 'lc-evaluate-division'],
  },
  {
    id: 'lc-furthest-building-you-can-reach',
    gist: 'Walk along buildings from index 0. Going down or level is free; climbing from height h to a taller h′ costs h′ − h bricks or one ladder. With a given number of bricks and ladders, what is the furthest index you can reach? Here the first line holds n, bricks and ladders (n up to 10⁵, bricks up to 10⁹, ladders up to n) and the second the heights (1 to 10⁶).',
    example: '4 2 7 6 9 14 12, bricks 5, ladders 1 → 4. 4 12 2 7 3 18 20 3 19, bricks 10, ladders 2 → 7.',
    intuition: 'Ladders are best spent on the biggest climbs, and bricks on the small ones. Walk forward and put every climb in a min-heap as if a ladder paid for it. When the heap holds more climbs than you have ladders, the smallest climb in it should use bricks instead: pop it and pay. When bricks run out, you are stuck.',
    pattern: { name: 'Greedy with a min-heap of the k largest', signals: ['A few free passes for the biggest costs', 'Decide as you go'] },
    viz: 'heap',
    dryRun: {
      input: '4 2 7 6 9 14 12, bricks 5, ladders 1',
      steps: [
        { note: '2 → 7: climb 5, heap {5}.', state: 'ladders cover it' },
        { note: '6 → 9: climb 3, heap {3, 5} has 2 > 1 ladder: pay 3 bricks.', state: 'bricks 2' },
        { note: '9 → 14: climb 5, heap {5, 5}: pay 5 > 2 bricks. Stop at index 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every way to assign ladders', idea: 'For each reachable index, choose which climbs get ladders.', code: java`
// for target t: sort climbs before t, ladders on the largest, check bricks; try every t`, tc: 'O(n² log n)', sc: 'O(n)', why: 'Re-sorts for each target.' },
      { level: 'better', name: 'Binary search on the answer', idea: 'Reachability is monotone; test a target by sorting its climbs.', code: java`
// lo..hi over targets, check(t): sort climbs[0..t), sum all but the largest ladders, compare with bricks`, tc: 'O(n log² n)', sc: 'O(n)', why: 'Fast enough, but the heap does it in one pass.' },
      { level: 'optimal', name: 'Min-heap of ladder climbs', idea: 'Keep the largest `ladders` climbs on ladders.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long bricks = ni();
        int ladders = ni();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = ni();
        PriorityQueue<Integer> onLadder = new PriorityQueue<>();
        int i = 0;
        for (; i < n - 1; i++) {
            int climb = h[i + 1] - h[i];
            if (climb <= 0) continue;
            onLadder.add(climb);
            if (onLadder.size() > ladders) {
                bricks -= onLadder.poll();                // the smallest ladder climb uses bricks
                if (bricks < 0) break;
            }
        }
        System.out.println(i);
    }
}`), tc: 'O(n log L)', sc: 'O(L)', why: 'The heap never holds more than ladders + 1 climbs.', gain: 'One pass, no search.' },
    ],
    edgeCases: ['No climbs at all: n − 1.', 'Zero ladders: every climb uses bricks.', 'Bricks reaching exactly 0 is fine; below 0 is not.'],
    related: ['a2z-kth-largest-stream', 'lc-maximum-number-of-events-that-can-be-attended', 'lc-gas-station'],
  },
  {
    id: 'lc-remove-all-adjacent-duplicates-in-string-ii',
    gist: 'Repeatedly remove k equal adjacent letters from a string until no such block is left, and print the result. Here the first line is the string (up to 10⁵ lowercase letters) and the second k (2 to 10⁴).',
    example: 'deeedbbcccbdaa, k 3 → aa. pbbcggttciiippooaais, k 2 → ps.',
    intuition: 'Removing a block can make its neighbours touch and form a new block, which is exactly what a stack handles. Keep a stack of (letter, run length). A letter equal to the top increases its count, and when the count reaches k the run is popped; otherwise push a new run.',
    pattern: { name: 'Stack of runs', signals: ['Removals that create new neighbours', 'Collapse equal blocks'] },
    viz: 'stack',
    dryRun: {
      input: 'deeedbbcccbdaa, k 3',
      steps: [
        { note: 'd, e×3 → pop. d joins d: d×2.', state: '[d2]' },
        { note: 'b×2, c×3 → pop. b joins: b×3 → pop.', state: '[d2]' },
        { note: 'd joins: d×3 → pop. a×2 stays.', state: 'aa' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan and rebuild until stable', idea: 'Find any k-block, remove it, start over.', code: java`
while (changed) { /* find k equal in a row, cut them out */ }`, tc: 'O(n² / k)', sc: 'O(n)', why: 'Each removal rescans the string.' },
      { level: 'optimal', name: 'Stack of (letter, count)', idea: 'One pass, collapse on count k.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        char[] ch = new char[s.length()];
        int[] cnt = new int[s.length()];
        int top = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (top > 0 && ch[top - 1] == c) {
                if (++cnt[top - 1] == k) top--;           // block complete: remove it
            } else { ch[top] = c; cnt[top] = 1; top++; }
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < top; i++) for (int t = 0; t < cnt[i]; t++) out.append(ch[i]);
        System.out.println(out);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each letter is pushed or counted once.', gain: 'Chain reactions come for free.' },
    ],
    edgeCases: ['Everything removed: empty line.', 'Runs longer than k: only k at a time disappear, the rest stays.', 'k = 2 is the classic adjacent duplicates problem.'],
    related: ['a2z-valid-parentheses', 'lc-decode-string', 'lc-string-compression'],
  },
  {
    id: 'lc-evaluate-division',
    gist: 'Given equations like a / b = 2.0, answer queries like a / c, or −1.0 if it cannot be worked out. Here the first line holds e (up to 20), then e lines “a b value”, then q (up to 20) and q lines “x y”. Variable names are lowercase words. Print each answer with 5 digits after the point.',
    example: 'a / b = 2, b / c = 3; queries a/c, b/a, a/e, a/a, x/x → 6.00000, 0.50000, −1.00000, 1.00000, −1.00000.',
    intuition: 'Turn each equation into two weighted edges: a → b with weight 2 and b → a with weight 1/2. Then x / y is the product of weights along any path from x to y. A DFS or BFS from x multiplies weights as it goes; if y is never reached, or either variable is unknown, the answer is −1.',
    pattern: { name: 'Weighted graph, multiply along a path', signals: ['Ratios that chain', 'Answer from a path between two nodes'] },
    viz: 'graph',
    dryRun: {
      input: 'a/b = 2, b/c = 3, query a/c',
      steps: [
        { note: 'Edges a→b 2, b→a 0.5, b→c 3, c→b 1/3.', state: '' },
        { note: 'DFS a → b (×2) → c (×3).', state: '6.00000' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Floyd–Warshall style closure', idea: 'Fill a ratio table for every pair through every middle variable.', code: java`
for (k) for (i) for (j) if (r[i][k] > 0 && r[k][j] > 0) r[i][j] = r[i][k] * r[k][j];`, tc: 'O(V³)', sc: 'O(V²)', why: 'Fine for tiny inputs; wasteful when queries are few.' },
      { level: 'better', name: 'Weighted union-find', idea: 'Store each node’s ratio to its root; x / y = ratio(x) / ratio(y) if same root.', code: java`
// find(x) returns root and multiplies weights along the path`, tc: 'Near O(1) per query', sc: 'O(V)', why: 'Best when there are many queries.' },
      { level: 'optimal', name: 'DFS per query', idea: 'Multiply weights along the path found.', code: prog(HEAD, java`
    static Map<String, Map<String, Double>> g = new HashMap<>();

    static double dfs(String x, String y, Set<String> seen) {
        if (x.equals(y)) return 1.0;
        seen.add(x);
        for (Map.Entry<String, Double> e : g.get(x).entrySet()) {
            if (seen.contains(e.getKey())) continue;
            double r = dfs(e.getKey(), y, seen);
            if (r > 0) return r * e.getValue();
        }
        return -1.0;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int e = Integer.parseInt(br.readLine().trim());
        for (int i = 0; i < e; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String a = st.nextToken(), b = st.nextToken();
            double v = Double.parseDouble(st.nextToken());
            g.computeIfAbsent(a, z -> new HashMap<>()).put(b, v);
            g.computeIfAbsent(b, z -> new HashMap<>()).put(a, 1.0 / v);
        }
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String x = st.nextToken(), y = st.nextToken();
            double r = (g.containsKey(x) && g.containsKey(y)) ? dfs(x, y, new HashSet<>()) : -1.0;
            out.append(String.format(Locale.ROOT, "%.5f", r)).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(q · (V + E))', sc: 'O(V + E)', why: 'Each query is one graph search.', gain: 'Simple and fast for the given sizes.' },
    ],
    edgeCases: ['x / x is 1 only if x appears in some equation; otherwise −1.', 'Variables in different components: −1.', 'Values are positive, so −1 can mark “not found”.'],
    related: ['lc-reconstruct-itinerary', 'a2z-disjoint-set', 'a2z-number-of-provinces'],
  },
  {
    id: 'lc-snapshot-array',
    gist: 'An array of length n starts at 0. set(index, val) changes a value, snap() takes a snapshot and returns its id (0, 1, 2 …), and get(index, snap_id) returns the value at that index when that snapshot was taken. Here the first line holds n and q (up to 5·10⁴ each), then q lines “set i v”, “snap” or “get i id”. Print the results of snap and get, one per line.',
    example: 'n 3: set 0 5, snap → 0, set 0 6, get 0 0 → 5.',
    intuition: 'Copying the whole array on every snap is wasteful because most cells do not change. Instead give each cell its own history of (snap id, value), appending only when it changes. get(i, id) is the last history entry with snap id ≤ id, which is a binary search.',
    pattern: { name: 'Per-cell version history plus binary search', signals: ['Many versions, few changes each', 'Query a past version'] },
    viz: 'binary',
    dryRun: {
      input: 'set 0 5, snap, set 0 6, get 0 0',
      steps: [
        { note: 'Cell 0 history: (0, 5).', state: '' },
        { note: 'snap → 0; current snap is now 1. set 0 6 adds (1, 6).', state: 'history (0,5) (1,6)' },
        { note: 'get 0 0: last entry with id ≤ 0 is (0, 5).', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy the array on snap', idea: 'Store full copies.', code: java`
snaps.add(cur.clone());`, tc: 'O(n) per snap', sc: 'O(n · snaps)', why: '5·10⁴ × 5·10⁴ cells is too much memory.' },
      { level: 'optimal', name: 'History lists per index', idea: 'Overwrite if the last entry has the current snap id, else append.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), q = Integer.parseInt(st.nextToken());
        List<int[]>[] hist = new List[n];
        for (int i = 0; i < n; i++) { hist[i] = new ArrayList<>(); hist[i].add(new int[]{0, 0}); }
        int snapId = 0;
        StringBuilder out = new StringBuilder();
        for (int t = 0; t < q; t++) {
            st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            if (op.equals("set")) {
                int i = Integer.parseInt(st.nextToken()), v = Integer.parseInt(st.nextToken());
                int[] last = hist[i].get(hist[i].size() - 1);
                if (last[0] == snapId) last[1] = v;        // same snapshot: overwrite
                else hist[i].add(new int[]{snapId, v});
            } else if (op.equals("snap")) {
                out.append(snapId++).append('\n');
            } else {
                int i = Integer.parseInt(st.nextToken()), id = Integer.parseInt(st.nextToken());
                List<int[]> h = hist[i];
                int lo = 0, hi = h.size() - 1;              // last entry with snap id <= id
                while (lo < hi) {
                    int mid = (lo + hi + 1) >>> 1;
                    if (h.get(mid)[0] <= id) lo = mid; else hi = mid - 1;
                }
                out.append(h.get(lo)[1]).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(1) set and snap, O(log s) get', sc: 'O(n + sets)', why: 'Only changes are stored.', gain: 'Memory follows the number of sets, not snaps × n.' },
    ],
    edgeCases: ['Several sets between two snaps keep only the last value.', 'get on a cell never set: 0.', 'Snapshot ids start at 0.'],
    related: ['lc-time-based-key-value-store', 'a2z-search-rotated', 'lc-design-circular-queue'],
  },
  {
    id: 'lc-palindromic-substrings',
    gist: 'Count the substrings of a string that are palindromes; equal substrings at different positions count separately. Here the input is one line with the string (up to 1000 lowercase letters).',
    example: 'abc → 3. aaa → 6.',
    intuition: 'Every palindrome has a centre: a letter (odd length) or the gap between two letters (even length). From each of the 2n − 1 centres, expand outward while the two ends match; every successful step is one more palindrome.',
    pattern: { name: 'Expand around centres', signals: ['Palindromic substrings', 'n up to a few thousand'] },
    dryRun: {
      input: 'aaa',
      steps: [
        { note: 'Centres at letters: a (1), a then aaa (2), a (1).', state: '4' },
        { note: 'Centres between letters: aa, aa.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check every substring', idea: 'O(n²) substrings, O(n) check each.', code: java`
for (int i = 0; i < n; i++) for (int j = i; j < n; j++) if (isPal(s, i, j)) c++;`, tc: 'O(n³)', sc: 'O(1)', why: '10⁹ for n = 1000.' },
      { level: 'better', name: 'DP table', idea: 'pal[i][j] = s[i] == s[j] and pal[i+1][j−1].', code: java`
boolean[][] pal = new boolean[n][n];`, tc: 'O(n²)', sc: 'O(n²)', why: 'Linear in the number of substrings, but a full table.' },
      { level: 'optimal', name: 'Expand from 2n − 1 centres', idea: 'Same time, no table.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        long count = 0;
        for (int c = 0; c < 2 * n - 1; c++) {
            int l = c / 2, r = l + c % 2;                  // odd centres when c is even
            while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { count++; l--; r++; }
        }
        System.out.println(count);
    }
}`), tc: 'O(n²)', sc: 'O(1)', why: 'Each expansion step finds one palindrome.', gain: 'No table. Manacher’s algorithm gets O(n) if needed.' },
    ],
    edgeCases: ['One letter: 1.', 'All the same letter: n(n + 1) / 2.', 'Even-length palindromes need the between-letters centres.'],
    related: ['a2z-longest-palindromic-substring', 'a2z-valid-palindrome', 'lc-reorganize-string'],
  },
  {
    id: 'lc-minimum-absolute-difference',
    gist: 'Find every pair of numbers with the smallest absolute difference in an array of distinct integers, each pair in ascending order, pairs sorted ascending. Here the first line holds n (2 to 10⁵) and the second the numbers (−10⁶ to 10⁶). Print one pair per line.',
    example: '4 2 1 3 → 1 2, 2 3, 3 4. 3 8 −10 23 19 −4 −14 27 → −14 −10, 19 23, 23 27.',
    intuition: 'After sorting, the closest pair is always next to each other, because anything in between is closer to both ends. So sort, find the smallest gap between neighbours, then print every neighbouring pair with that gap.',
    pattern: { name: 'Sort, then compare neighbours', signals: ['Closest pair in one dimension'] },
    viz: 'sort',
    dryRun: {
      input: '4 2 1 3',
      steps: [
        { note: 'Sorted 1 2 3 4, gaps 1 1 1.', state: 'min 1' },
        { note: 'Every neighbour pair has gap 1.', state: '1 2, 2 3, 3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All pairs', idea: 'Compute every difference.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) best = Math.min(best, Math.abs(a[i] - a[j]));`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Sort and scan twice', idea: 'Neighbours only.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        int best = Integer.MAX_VALUE;
        for (int i = 1; i < n; i++) best = Math.min(best, a[i] - a[i - 1]);
        StringBuilder out = new StringBuilder();
        for (int i = 1; i < n; i++)
            if (a[i] - a[i - 1] == best) out.append(a[i - 1]).append(' ').append(a[i]).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(n log n)', sc: 'O(1) extra', why: 'Sorting dominates.', gain: 'n log n instead of n².' },
    ],
    edgeCases: ['n = 2: one pair.', 'Differences fit in int since values are at most 10⁶ in size.', 'Output order comes free from the sort.'],
    related: ['a2z-merge-sort', 'a2z-two-sum', 'lc-container-with-most-water'],
  },
];
