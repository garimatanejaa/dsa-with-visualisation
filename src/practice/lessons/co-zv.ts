import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZV. */
export const CO_ZV: Lesson[] = [
  {
    id: 'lc-implement-router',
    gist: 'A router holds at most memoryLimit packets (source, destination, timestamp), arriving with non-decreasing timestamps. "add s d t" stores a packet unless an identical one is stored (print true/false), evicting the oldest when full. "forward" removes and prints the oldest packet, or "-". "count d a b" prints how many stored packets go to d with a ≤ timestamp ≤ b. Input: memoryLimit, q, then q commands.',
    example: 'limit 3: add 1 4 90 → true, add 2 5 90 → true, add 1 4 90 → false, add 3 5 95 → true, add 4 5 105 → true (evicts 1 4 90), forward → 2 5 90, add 5 2 110 → true, count 5 100 110 → 1.',
    intuition: 'Packets leave in arrival order, so a queue holds them and a hash set catches duplicates. For counts, keep a list of timestamps per destination. Those lists only ever lose their front element (the oldest packet for that destination is always the first to leave), so a start pointer plus binary search on the sorted list answers each count.',
    pattern: { name: 'Queue plus per-key sorted lists', signals: ['FIFO removal', 'Range counts by key'] },
    dryRun: {
      input: 'the example above',
      steps: [
        { note: 'After four adds the queue is full: (2,5,90) (3,5,95) (4,5,105) after evicting (1,4,90).', state: 'dest 5: [90, 95, 105]' },
        { note: 'forward pops (2,5,90); dest 5’s start pointer moves past 90.', state: 'dest 5: [95, 105]' },
        { note: 'count 5 in [100, 110]: binary search finds only 105.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan the queue for counts', idea: 'Walk every stored packet for each count query.', code: java`
// O(limit) per count`, tc: 'O(q · limit)', sc: 'O(limit)', why: '10⁵ × 10⁵ at the limits.' },
      { level: 'optimal', name: 'Queue, set, and per-destination lists', idea: 'Removing a packet advances its destination’s start pointer; counting is two binary searches from that pointer.', code: prog(HEAD, java`
    static ArrayDeque<long[]> q = new ArrayDeque<>();
    static HashSet<String> keys = new HashSet<>();
    static HashMap<Integer, ArrayList<Integer>> times = new HashMap<>();
    static HashMap<Integer, Integer> start = new HashMap<>();

    static void removeOldest() {
        long[] p = q.poll();
        keys.remove(p[0] + "," + p[1] + "," + p[2]);
        start.merge((int) p[1], 1, Integer::sum);
    }

    static int lower(ArrayList<Integer> a, int lo, int x) {
        int hi = a.size();
        while (lo < hi) { int m = (lo + hi) >>> 1; if (a.get(m) < x) lo = m + 1; else hi = m; }
        return lo;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int limit = Integer.parseInt(br.readLine().trim());
        int ops = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < ops; i++) {
            String[] p = br.readLine().trim().split(" ");
            if (p[0].equals("add")) {
                int s = Integer.parseInt(p[1]), d = Integer.parseInt(p[2]), t = Integer.parseInt(p[3]);
                String key = s + "," + d + "," + t;
                if (keys.contains(key)) { sb.append("false\n"); continue; }
                if (q.size() == limit) removeOldest();
                q.add(new long[] {s, d, t});
                keys.add(key);
                times.computeIfAbsent(d, x -> new ArrayList<>()).add(t);
                start.putIfAbsent(d, 0);
                sb.append("true\n");
            } else if (p[0].equals("forward")) {
                if (q.isEmpty()) { sb.append("-\n"); continue; }
                long[] f = q.peek();
                removeOldest();
                sb.append(f[0]).append(' ').append(f[1]).append(' ').append(f[2]).append('\n');
            } else {
                int d = Integer.parseInt(p[1]), a = Integer.parseInt(p[2]), b = Integer.parseInt(p[3]);
                ArrayList<Integer> list = times.get(d);
                if (list == null) { sb.append("0\n"); continue; }
                int st = start.get(d);
                sb.append(lower(list, st, b + 1) - lower(list, st, a)).append('\n');
            }
        }
        System.out.print(sb);
    }
}`), tc: 'O(1) per add or forward, O(log n) per count', sc: 'O(total adds)', why: 'Each list is sorted because timestamps arrive in order.', gain: 'Counts no longer scan the router.' },
    ],
    edgeCases: ['A duplicate is checked before eviction, so it never evicts anything.', 'A packet that was forwarded can be added again later.', 'count on an unknown destination is 0.'],
    related: ['a2z-queue-using-array', 'a2z-lru-cache', 'a2z-lower-bound'],
  },
  {
    id: 'lc-design-movie-rental-system',
    gist: 'Shops stock movies at prices. "search m" prints up to 5 shops with an unrented copy of m, cheapest first, ties by shop. "rent s m" and "drop s m" rent or return a copy. "report" prints up to 5 rented copies as shop:movie, cheapest first, ties by shop then movie. Input: n e, then e lines "shop movie price", then q commands. Print "-" for an empty list.',
    example: 'entries (0,1,5) (0,2,6) (0,3,7) (1,1,4) (1,2,7) (2,1,5). search 1 → 1 0 2; rent 0 1; rent 1 2; report → 0:1 1:2; drop 1 2; search 2 → 0 1.',
    intuition: 'Each question wants the cheapest few items under one ordering, while items move between “available” and “rented”. Ordered sets do exactly that: one per movie for available copies ordered by (price, shop), and one global set of rented copies ordered by (price, shop, movie). Rent and drop move one entry between them.',
    pattern: { name: 'Ordered sets as live leaderboards', signals: ['Top 5 under a fixed order', 'Items change state'] },
    dryRun: {
      input: 'search 1, rent 0 1, rent 1 2, report',
      steps: [
        { note: 'Movie 1 available: (4, shop 1), (5, shop 0), (5, shop 2).', state: '1 0 2' },
        { note: 'rent 0 1: move (5, 0) from movie 1’s set to the rented set.', state: 'rented {(5,0,1)}' },
        { note: 'rent 1 2: move (7, 1). Report reads the first two.', state: '0:1 1:2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort on each query', idea: 'Filter all entries and sort for every search and report.', code: java`
// O(e log e) per query`, tc: 'O(q · e log e)', sc: 'O(e)', why: '10⁵ queries over 10⁵ entries.' },
      { level: 'optimal', name: 'TreeSets per movie and for rentals', idea: 'Price lookup by (shop, movie); rent removes from the movie’s set and adds to rented; drop does the reverse.', code: prog(HEAD, READ, java`
    static long key(long shop, long movie) { return shop * 100001L + movie; }

    public static void main(String[] args) throws IOException {
        int n = ni(), e = ni();
        HashMap<Long, Integer> price = new HashMap<>();
        HashMap<Integer, TreeSet<long[]>> avail = new HashMap<>();
        Comparator<long[]> byPriceShop = (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]);
        TreeSet<long[]> rented = new TreeSet<>((a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : a[1] != b[1] ? Long.compare(a[1], b[1]) : Long.compare(a[2], b[2]));
        for (int i = 0; i < e; i++) {
            int s = ni(), m = ni(), p = ni();
            price.put(key(s, m), p);
            avail.computeIfAbsent(m, x -> new TreeSet<>(byPriceShop)).add(new long[] {p, s});
        }
        int q = ni();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int c = in.read();
            while (c < 'a' || c > 'z') c = in.read();
            int first = c, wordLen = 0;
            while (c > ' ') { wordLen++; c = in.read(); }
            if (first == 's') {
                int m = ni();
                TreeSet<long[]> set = avail.get(m);
                StringBuilder line = new StringBuilder();
                if (set != null) { int k = 0; for (long[] x : set) { if (k++ == 5) break; if (line.length() > 0) line.append(' '); line.append(x[1]); } }
                sb.append(line.length() == 0 ? "-" : line).append('\n');
            } else if (first == 'r' && wordLen == 4) {
                int s = ni(), m = ni();
                long p = price.get(key(s, m));
                avail.get(m).remove(new long[] {p, s});
                rented.add(new long[] {p, s, m});
            } else if (first == 'd') {
                int s = ni(), m = ni();
                long p = price.get(key(s, m));
                rented.remove(new long[] {p, s, m});
                avail.get(m).add(new long[] {p, s});
            } else {
                StringBuilder line = new StringBuilder();
                int k = 0;
                for (long[] x : rented) { if (k++ == 5) break; if (line.length() > 0) line.append(' '); line.append(x[1]).append(':').append(x[2]); }
                sb.append(line.length() == 0 ? "-" : line).append('\n');
            }
        }
        System.out.print(sb);
    }
}`), tc: 'O(log e) per rent or drop, O(5 + log e) per search or report', sc: 'O(e)', why: 'Each change touches two trees; reading the top 5 walks five nodes.', gain: 'No sorting at query time.' },
    ],
    edgeCases: ['A shop has at most one copy of each movie, so (shop, movie) finds its price.', 'Fewer than 5 results: print what there is.', 'report orders ties by shop, then movie.'],
    related: ['a2z-kth-largest-stream', 'a2z-lru-cache', 'a2z-heap-implementation'],
  },
  {
    id: 'lc-design-excel-sum-formula',
    gist: 'A sheet has rows 1…H and columns A…W. "set r c v" writes a number (and clears any formula). "get r c" prints the value. "sum r c k refs…" makes the cell a formula over k references, each a cell like A1 or a range like A1:B2 (cells can repeat), and prints its value. Formulas update when the cells they use change. Input: H W, q, then q commands.',
    example: '3 × C: set 1 A 2; sum 3 C 2 A1 A1:B2 → 4; set 2 B 2; get 3 C → 6.',
    intuition: 'A formula is just a multiset of cells it adds up. Instead of pushing updates, evaluate lazily: a cell’s value is its number, or the weighted sum of its referenced cells’ values. The references form a DAG (no cycles), so a memo per get makes each cell computed once.',
    pattern: { name: 'Lazy evaluation over a DAG', signals: ['Cells depend on cells', 'Updates must show through'] },
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'C3 = A1 + (A1 + B1 + A2 + B2): A1 counted twice. A1 = 2, others 0.', state: '4' },
        { note: 'set B2 = 2. C3 re-evaluates: 2 · 2 + 2.', state: '6' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Push updates to dependants', idea: 'On every set, walk all formulas that depend on the cell and adjust.', code: java`
// needs reverse links and careful propagation`, tc: 'O(cells) per set', sc: 'O(cells²)', why: 'Correct but a lot of bookkeeping.' },
      { level: 'optimal', name: 'Formula as weighted cell list, memoised get', idea: 'Store per cell either a number or a map cell → count. get(r, c) = number, or Σ count × get(ref), with a per-call memo.', code: prog(HEAD, java`
    static int H, W;
    static long[][] val;
    static HashMap<Integer, Integer>[][] f;
    static HashMap<Integer, Long> memo;

    static long get(int r, int c) {
        if (f[r][c] == null) return val[r][c];
        int id = r * 32 + c;
        Long m = memo.get(id);
        if (m != null) return m;
        long s = 0;
        for (Map.Entry<Integer, Integer> e : f[r][c].entrySet()) s += e.getValue() * get(e.getKey() / 32, e.getKey() % 32);
        memo.put(id, s);
        return s;
    }

    @SuppressWarnings("unchecked")
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] hw = br.readLine().trim().split(" ");
        H = Integer.parseInt(hw[0]); W = hw[1].charAt(0) - 'A' + 1;
        val = new long[H + 1][W];
        f = new HashMap[H + 1][W];
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String[] p = br.readLine().trim().split(" ");
            int r = Integer.parseInt(p[1]), c = p[2].charAt(0) - 'A';
            if (p[0].equals("set")) { f[r][c] = null; val[r][c] = Long.parseLong(p[3]); continue; }
            if (p[0].equals("sum")) {
                HashMap<Integer, Integer> refs = new HashMap<>();
                int k = Integer.parseInt(p[3]);
                for (int j = 0; j < k; j++) {
                    String ref = p[4 + j];
                    String[] ends = ref.split(":");
                    int c1 = ends[0].charAt(0) - 'A', r1 = Integer.parseInt(ends[0].substring(1));
                    int c2 = c1, r2 = r1;
                    if (ends.length == 2) { c2 = ends[1].charAt(0) - 'A'; r2 = Integer.parseInt(ends[1].substring(1)); }
                    for (int a = r1; a <= r2; a++) for (int b = c1; b <= c2; b++) refs.merge(a * 32 + b, 1, Integer::sum);
                }
                f[r][c] = refs;
            }
            memo = new HashMap<>();
            sb.append(get(r, c)).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(cells · refs) per get', sc: 'O(cells · refs)', why: 'The memo stops a shared cell from being summed again and again.', gain: 'set is O(1); there is nothing to propagate.' },
    ],
    edgeCases: ['A cell listed twice counts twice.', 'set on a formula cell turns it back into a plain number.', 'Without the memo, deep chains of overlapping ranges blow up exponentially.'],
    related: ['a2z-topo-sort', 'a2z-cycle-directed', 'a2z-lru-cache'],
  },
  {
    id: 'lc-lowest-common-ancestor-of-a-binary-tree-iv',
    gist: 'A binary tree with distinct values comes in level order ("null" for gaps). Given a list of node values, print the value of their lowest common ancestor. Input: the level-order line, then the target values on one line.',
    example: 'Tree 3 5 1 6 2 0 8 null null 7 4. Targets 4 7 → 2. Targets 1 → 1. Targets 7 6 2 4 → 5.',
    intuition: 'Count how many targets sit in each subtree. The nodes whose count equals the number of targets form a path down from the root, and the LCA is the deepest one. In breadth-first order deeper nodes come later, so it is the last node in that order with a full count.',
    pattern: { name: 'Subtree counts in reverse BFS', signals: ['LCA of a set', 'Avoid deep recursion'] },
    dryRun: {
      input: 'targets 7 6 2 4',
      steps: [
        { note: 'Counts bottom up: 7 → 1, 4 → 1, 2 → 3, 6 → 1, 5 → 4, 3 → 4.', state: 'full count 4' },
        { note: 'Nodes with 4: 3 and 5. The later one in BFS order is 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Pairwise LCA folding', idea: 'LCA(a, b), then LCA(result, c), and so on.', code: java`
// k tree walks`, tc: 'O(k · n)', sc: 'O(h)', why: 'k walks over the tree.' },
      { level: 'optimal', name: 'One count pass', idea: 'Build the tree with BFS indices, add counts from children to parents in reverse order, pick the last index with a full count.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] tok = br.readLine().trim().split("\\s+");
        String[] tg = br.readLine().trim().split("\\s+");
        int[] valOf = new int[tok.length];
        int[] par = new int[tok.length];
        int nodes = 0;
        par[0] = -1;
        valOf[nodes++] = Integer.parseInt(tok[0]);
        int qi = 0, ti = 1;
        while (ti < tok.length) {
            for (int side = 0; side < 2 && ti < tok.length; side++, ti++) {
                if (tok[ti].equals("null")) continue;
                valOf[nodes] = Integer.parseInt(tok[ti]);
                par[nodes] = qi;
                nodes++;
            }
            qi++;
        }
        HashSet<Integer> want = new HashSet<>();
        for (String t : tg) want.add(Integer.parseInt(t));
        int[] cnt = new int[nodes];
        for (int i = nodes - 1; i >= 0; i--) {
            if (want.contains(valOf[i])) cnt[i]++;
            if (i > 0) cnt[par[i]] += cnt[i];
        }
        int ans = 0;
        for (int i = 0; i < nodes; i++) if (cnt[i] == want.size()) ans = i;
        System.out.println(valOf[ans]);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass to build, one to count.', gain: 'No recursion, so a long chain cannot overflow the stack.' },
    ],
    edgeCases: ['One target: the answer is that node.', 'A target that is an ancestor of the others is the answer.', 'In level order each real node takes the next two tokens as its children, in BFS order.'],
    related: ['a2z-lca-bt', 'a2z-level-order', 'a2z-serialize-tree'],
  },
  {
    id: 'lc-flatten-a-multilevel-doubly-linked-list',
    gist: 'A doubly linked list where some nodes also have a child list, which can have children of its own. Flatten it so each child list sits right after its parent node, before the parent’s next node, and print the values in order. Input: n, then n lines "value next child" with indices (−1 for none); node 0 is the head.',
    example: '1-2-3-4-5-6 where 3 has child 7-8-9-10 and 8 has child 11-12 → 1 2 3 7 8 11 12 9 10 4 5 6.',
    intuition: 'This is a depth-first walk: whenever a node has a child, go into the child first, and remember the node’s next to come back to. A stack of “where to resume” gives exactly that order without recursion.',
    pattern: { name: 'DFS with an explicit stack', signals: ['Nested lists', 'Child before next'] },
    viz: 'traversal',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Visit 1, 2, 3. 3 has child 7: push 4, go to 7.', state: 'stack [4]' },
        { note: 'Visit 7, 8. 8 has child 11: push 9, go to 11.', state: 'stack [4, 9]' },
        { note: 'Visit 11, 12, end: pop 9. Visit 9, 10, end: pop 4. Visit 4, 5, 6.', state: 'done' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Recursive splice', idea: 'Flatten each child recursively and splice it in.', code: java`
// recursion depth = nesting depth`, tc: 'O(n)', sc: 'O(depth)', why: 'Fine, but deep nesting risks the stack.' },
      { level: 'optimal', name: 'Iterative DFS', idea: 'At each node: print it; if it has a child, push next (if any) and go to the child; else go to next, or pop the stack when next is missing.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] v = new int[n], nx = new int[n], ch = new int[n];
        for (int i = 0; i < n; i++) { v[i] = ni(); nx[i] = ni(); ch[i] = ni(); }
        StringBuilder sb = new StringBuilder();
        int[] st = new int[n];
        int top = 0, cur = n > 0 ? 0 : -1;
        while (cur != -1) {
            sb.append(v[cur]).append(' ');
            if (ch[cur] != -1) {
                if (nx[cur] != -1) st[top++] = nx[cur];
                cur = ch[cur];
            } else if (nx[cur] != -1) cur = nx[cur];
            else cur = top > 0 ? st[--top] : -1;
        }
        System.out.println(sb.toString().trim());
    }
}`), tc: 'O(n)', sc: 'O(depth)', why: 'Each node is visited once; the stack holds one entry per open level.', gain: 'No recursion and no list surgery needed to read the order.' },
    ],
    edgeCases: ['Empty list prints an empty line.', 'A child at the last node: nothing to come back to.', 'In the real problem you would also fix prev pointers and clear child links while walking.'],
    related: ['a2z-flatten-ll', 'a2z-flatten-tree', 'a2z-reverse-dll'],
  },
  {
    id: 'lc-binary-tree-upside-down',
    gist: 'In this binary tree every right node is a leaf with a left sibling. Turn it upside down: the leftmost leaf becomes the root, each old left child takes its old parent as its right child and the old right sibling as its left child. Input and output in level order with "null" for gaps (trailing nulls dropped).',
    example: '1 2 3 4 5 → 4 5 2 null null 3 1. A single node 1 → 1.',
    intuition: 'Walk down the left spine. At each node you need three things from the step above: the previous node (which becomes your right child) and the previous node’s right child (which becomes your left child). Swap the links as you go, just like reversing a linked list.',
    pattern: { name: 'Pointer reversal down a spine', signals: ['Only left links matter', 'Same idea as reversing a list'] },
    viz: 'reverse',
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'At 1: left = null, right = null. prev = 1, prevRight = 3.', state: 'next 2' },
        { note: 'At 2: left = 3, right = 1. prev = 2, prevRight = 5.', state: 'next 4' },
        { note: 'At 4: left = 5, right = 2. 4 is the new root.', state: '4 5 2 null null 3 1' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Recursive flip', idea: 'Flip the left subtree, then hang the current node off its old left child.', code: java`
// depth = spine length`, tc: 'O(n)', sc: 'O(n)', why: 'Recursion as deep as the left spine.' },
      { level: 'optimal', name: 'Iterative reversal', idea: 'next = cur.left; cur.left = prevRight; prevRight = cur.right; cur.right = prev; prev = cur; cur = next.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String line = new BufferedReader(new InputStreamReader(System.in)).readLine();
        String[] tok = line == null ? new String[0] : line.trim().split("\\s+");
        if (tok.length == 0 || tok[0].isEmpty() || tok[0].equals("null")) { System.out.println(); return; }
        int m = tok.length;
        int[] val = new int[m], L = new int[m], R = new int[m];
        Arrays.fill(L, -1); Arrays.fill(R, -1);
        int nodes = 0;
        val[nodes++] = Integer.parseInt(tok[0]);
        int qi = 0, ti = 1;
        while (ti < m) {
            for (int side = 0; side < 2 && ti < m; side++, ti++) {
                if (tok[ti].equals("null")) continue;
                val[nodes] = Integer.parseInt(tok[ti]);
                if (side == 0) L[qi] = nodes; else R[qi] = nodes;
                nodes++;
            }
            qi++;
        }
        int cur = 0, prev = -1, prevRight = -1;
        while (cur != -1) {
            int next = L[cur];
            L[cur] = prevRight;
            prevRight = R[cur];
            R[cur] = prev;
            prev = cur;
            cur = next;
        }
        ArrayList<String> out = new ArrayList<>();
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.add(prev);
        out.add(String.valueOf(val[prev]));
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int c : new int[] {L[u], R[u]}) {
                if (c == -1) out.add("null");
                else { out.add(String.valueOf(val[c])); q.add(c); }
            }
        }
        int end = out.size();
        while (end > 0 && out.get(end - 1).equals("null")) end--;
        System.out.println(String.join(" ", out.subList(0, end)));
    }
}`), tc: 'O(n)', sc: 'O(n) for the arrays', why: 'One walk down the spine does all the rewiring.', gain: 'No recursion; the flip itself uses O(1) extra space.' },
    ],
    edgeCases: ['Empty tree: empty output.', 'A spine with no right leaves becomes a right-leaning chain.', 'Level-order output keeps inner nulls but drops trailing ones.'],
    related: ['a2z-reverse-ll', 'a2z-level-order', 'a2z-serialize-tree'],
  },
  {
    id: 'lc-number-of-valid-move-combinations-on-chessboard',
    gist: 'Up to 4 pieces (rook, queen, bishop) stand on an 8 × 8 board. Each picks a destination along its directions, or stays. All move at once, one square per second, and stop at their destinations. A combination is invalid if two pieces are ever on the same square at the same second. Count valid combinations. Input: n, then n lines "type row col" (1-indexed).',
    example: 'rook at (1,1) → 15. queen at (1,1) → 22. bishop at (4,3) → 12. rooks at (1,1) and (8,8) → 223.',
    intuition: 'The numbers are tiny: a queen has at most 28 moves plus staying, so four pieces give under 30⁴ ≈ 8 · 10⁵ combinations, each checked in at most 7 seconds. So enumerate a (direction, distance) for each piece and simulate.',
    pattern: { name: 'Enumerate and simulate', signals: ['Very few pieces', 'Collision only at equal times'] },
    dryRun: {
      input: 'rooks at (1,1) and (8,8)',
      steps: [
        { note: 'Each rook has 15 choices, so 225 pairs.', state: '225' },
        { note: 'Rook 1 → (1,8) and rook 2 → (1,8): same square at the end.', state: 'invalid' },
        { note: 'Rook 1 → (8,1) and rook 2 → (8,1): also invalid. 225 − 2 = 223.', state: '223' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Enumerate destinations, then search paths', idea: 'Same as below but recompute every path per pair.', code: java`
// same order, more work`, tc: 'O(29⁴ · 7 · n²)', sc: 'O(1)', why: 'Already fast; the clean version just organises it.' },
      { level: 'optimal', name: 'Backtracking over moves with a time check', idea: 'Choose (dx, dy, steps) per piece recursively; at the end, for t = 1…7 compare positions of every pair.', code: prog(HEAD, java`
    static int n;
    static int[] r0, c0, dx, dy, len;
    static int[][] dirs;
    static long count = 0;
    static int[][] ROOK = {{1,0},{-1,0},{0,1},{0,-1}}, BISHOP = {{1,1},{1,-1},{-1,1},{-1,-1}};
    static int[][] QUEEN = {{1,0},{-1,0},{0,1},{0,-1},{1,1},{1,-1},{-1,1},{-1,-1}};
    static int[][][] opts;

    static boolean valid() {
        for (int t = 1; t <= 7; t++)
            for (int i = 0; i < n; i++)
                for (int j = i + 1; j < n; j++) {
                    int ti = Math.min(t, len[i]), tj = Math.min(t, len[j]);
                    if (r0[i] + dx[i] * ti == r0[j] + dx[j] * tj && c0[i] + dy[i] * ti == c0[j] + dy[j] * tj) return false;
                }
        return true;
    }

    static void go(int i) {
        if (i == n) { if (valid()) count++; return; }
        dx[i] = 0; dy[i] = 0; len[i] = 0;
        go(i + 1);
        for (int[] d : opts[i]) {
            for (int s = 1; ; s++) {
                int r = r0[i] + d[0] * s, c = c0[i] + d[1] * s;
                if (r < 1 || r > 8 || c < 1 || c > 8) break;
                dx[i] = d[0]; dy[i] = d[1]; len[i] = s;
                go(i + 1);
            }
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        n = Integer.parseInt(br.readLine().trim());
        r0 = new int[n]; c0 = new int[n]; dx = new int[n]; dy = new int[n]; len = new int[n];
        opts = new int[n][][];
        for (int i = 0; i < n; i++) {
            String[] p = br.readLine().trim().split(" ");
            opts[i] = p[0].equals("rook") ? ROOK : p[0].equals("bishop") ? BISHOP : QUEEN;
            r0[i] = Integer.parseInt(p[1]); c0[i] = Integer.parseInt(p[2]);
        }
        go(0);
        System.out.println(count);
    }
}`), tc: 'O(29⁴ · 7 · n²)', sc: 'O(n)', why: 'About 3 · 10⁷ simple checks at worst.', gain: 'Clear and exact; no clever pruning needed at this size.' },
    ],
    edgeCases: ['Staying put counts once, not once per direction.', 'Pieces may pass through each other between seconds; only same square at the same second is a clash.', 'A stopped piece still blocks its square for later seconds.'],
    related: ['a2z-n-queens', 'a2z-subsets', 'a2z-m-coloring'],
  },
  {
    id: 'lc-string-transformation',
    gist: 'One operation cuts a non-empty proper suffix off s and puts it in front. Count the ways to turn s into t using exactly k operations, modulo 10⁹ + 7. n up to 5 · 10⁵, k up to 10¹⁵. Input: s, t, k.',
    example: 's abcd, t cdab, k 2 → 2. s ababab, t ababab, k 1 → 2.',
    intuition: 'Each operation is a rotation by some amount from 1 to n − 1, so only the total shift mod n matters. Two facts finish it. First, which total shifts turn s into t: the places where t occurs in s + s, found with KMP. Second, how many sequences of k shifts (each 1 … n − 1) total r mod n: by symmetry it is ((n − 1)^k − (−1)^k) / n for r ≠ 0 and ((n − 1)^k + (n − 1)(−1)^k) / n for r = 0.',
    pattern: { name: 'String matching plus a counting formula', signals: ['Rotations', 'Huge k with a symmetric step'] },
    dryRun: {
      input: 'abcd → cdab, k 2',
      steps: [
        { note: 't appears in s + s at index 2 only: shift 2.', state: 'r = 2' },
        { note: 'Ways for r ≠ 0: (3² − 1) / 4 = 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DP over the shift', idea: 'ways[r] for each step, k times, each step summing n − 1 options.', code: java`
// O(k · n²)`, tc: 'O(k · n²)', sc: 'O(n)', why: 'k reaches 10¹⁵.' },
      { level: 'optimal', name: 'KMP plus closed form', idea: 'Count matches of t in s + s (excluding the last copy), split into shift 0 and others, multiply by the two formulas using fast power and the inverse of n.', code: prog(HEAD, java`
    static final long MOD = 1_000_000_007L;

    static long pw(long b, long e) {
        long r = 1;
        b %= MOD;
        if (b < 0) b += MOD;
        while (e > 0) { if ((e & 1) == 1) r = r * b % MOD; b = b * b % MOD; e >>= 1; }
        return r;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        long k = Long.parseLong(br.readLine().trim());
        int n = s.length();
        int[] fail = new int[n];
        for (int i = 1, j = 0; i < n; i++) {
            while (j > 0 && t.charAt(i) != t.charAt(j)) j = fail[j - 1];
            if (t.charAt(i) == t.charAt(j)) j++;
            fail[i] = j;
        }
        long zero = 0, other = 0;
        String ss = s + s;
        for (int i = 0, j = 0; i < 2 * n - 1; i++) {
            while (j > 0 && ss.charAt(i) != t.charAt(j)) j = fail[j - 1];
            if (ss.charAt(i) == t.charAt(j)) j++;
            if (j == n) {
                int start = i - n + 1;
                if (start == 0) zero++; else other++;
                j = fail[j - 1];
            }
        }
        long inv = pw(n, MOD - 2);
        long a = pw(n - 1, k), sign = (k % 2 == 0) ? 1 : MOD - 1;
        long fz = (a + (long) (n - 1) % MOD * sign) % MOD * inv % MOD;
        long fo = ((a - sign) % MOD + MOD) % MOD * inv % MOD;
        System.out.println((zero * fz + other % MOD * fo) % MOD);
    }
}`), tc: 'O(n + log k)', sc: 'O(n)', why: 'One linear match and two fast powers.', gain: 'The symmetric step turns k rounds into a formula.' },
    ],
    edgeCases: ['Only start indices 0 … n − 1 count; skip the copy at n.', 'If t is not a rotation of s, the answer is 0.', 'Divide by n with a modular inverse, since 10⁹ + 7 is prime.'],
    related: ['a2z-kmp', 'a2z-rotate-string', 'a2z-pow-x-n'],
  },
];
