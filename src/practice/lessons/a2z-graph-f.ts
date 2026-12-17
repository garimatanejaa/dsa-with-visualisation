import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ, DIRECTED, GRAPH_FORMAT, DIGRAPH_FORMAT } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const DSU = java`
    static int[] par, sz;

    static void init(int n) {
        par = new int[n]; sz = new int[n];
        for (int i = 0; i < n; i++) { par[i] = i; sz[i] = 1; }
    }

    static int find(int x) {
        while (par[x] != x) { par[x] = par[par[x]]; x = par[x]; }
        return x;
    }

    static boolean union(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
        par[b] = a; sz[a] += sz[b];
        return true;
    }`;

// undirected edges with ids: edge e and e ^ 1 are the two directions of input edge e / 2
const EDGE_IDS = java`
    static int[] head, nxt, to;

    static void readEdges(int n, int m) throws IOException {
        head = new int[n]; nxt = new int[2 * m]; to = new int[2 * m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int u = ni(), v = ni();
            to[2 * i] = v; nxt[2 * i] = head[u]; head[u] = 2 * i;
            to[2 * i + 1] = u; nxt[2 * i + 1] = head[v]; head[v] = 2 * i + 1;
        }
    }`;

export const A2Z_GRAPH_F: Lesson[] = [
  {
    id: 'a2z-most-stones-removed',
    gist: 'Stones sit on distinct grid points. You may remove a stone if another stone remains in its row or its column. Find the most stones you can remove. The first line holds n (up to 10⁴), then n lines “x y” with coordinates 0 to 10⁴.',
    example: '(0,0) (0,1) (1,0) (1,2) (2,1) (2,2) → 5.',
    intuition: 'Stones that share a row or column, directly or through other stones, form a group. Inside a group you can always remove stones one by one until a single stone is left, starting from the far ends. So the answer is n minus the number of groups. Join each stone’s row with its column in union–find, treating rows and columns as separate nodes.',
    pattern: { name: 'Union rows with columns', signals: ['Shared row or column connects', 'Remove all but one per group'] },
    viz: 'graph',
    dryRun: {
      input: 'six stones',
      steps: [
        { note: 'Rows 0, 1, 2 and columns 0, 1, 2 all end up joined: one group.', state: '' },
        { note: '6 − 1.', state: '5' },
      ],
    },
    approaches: [
      { level: 'better', name: 'DFS over stones', idea: 'Two stones are linked when they share x or y; count components.', code: java`
// O(n^2) pairs to build the links`, tc: 'O(n²)', sc: 'O(n²)', why: 'Pairwise checks are slow for 10⁴ stones.' },
      { level: 'optimal', name: 'Union–find on rows and columns', idea: 'Node x for the row, node 10001 + y for the column.', code: prog(HEAD, READ, DSU, java`

    public static void main(String[] args) throws IOException {
        int n = ni();
        final int OFF = 10001;
        init(2 * OFF);
        boolean[] used = new boolean[2 * OFF];
        for (int i = 0; i < n; i++) {
            int x = ni(), y = ni();
            used[x] = used[OFF + y] = true;
            union(x, OFF + y);                              // the stone links its row and column
        }
        int groups = 0;
        for (int v = 0; v < 2 * OFF; v++) if (used[v] && find(v) == v) groups++;
        System.out.println(n - groups);
    }
}`), tc: 'O((n + C) · α)', sc: 'O(C)', why: 'C = 2·10⁴ coordinate nodes.', gain: 'Linear instead of quadratic.' },
    ],
    edgeCases: ['A single stone: 0.', 'Count only rows and columns that hold a stone.'],
    related: ['a2z-disjoint-set', 'a2z-accounts-merge', 'a2z-network-connected'],
  },
  {
    id: 'a2z-accounts-merge',
    gist: 'Each account is a name followed by email addresses. Two accounts belong to the same person if they share any email (the name is then the same). Merge them. The first line holds n (up to 1000), then n lines “name k email1 … emailk” with k up to 10. Print the merged accounts, one per line, as the name followed by its emails in sorted order; list the accounts in order of their smallest email.',
    example: 'John a b / John b c / Mary d / John e → “John a b c”, “Mary d”, “John e”.',
    intuition: 'Accounts are nodes; a shared email is an edge. Union–find over account indices: remember the first account that owned each email, and join any later account with the same email to it. Then gather every email under its group’s root and sort.',
    pattern: { name: 'Union–find keyed by a shared value', signals: ['Merge records that share an id'] },
    viz: 'graph',
    dryRun: {
      input: 'four accounts',
      steps: [
        { note: 'Email b is in accounts 0 and 1: join them.', state: '{0,1} {2} {3}' },
        { note: 'Group {0,1} has a, b, c.', state: 'John a b c' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Graph of emails plus DFS', idea: 'Link each account’s emails together, then find components.', code: java`
// Map<String, List<String>> graph; DFS per unseen email`, tc: 'O(E log E)', sc: 'O(E)', why: 'Same complexity with more maps.' },
      { level: 'optimal', name: 'Union–find on accounts', idea: 'Map email → first owner.', code: prog(HEAD, DSU, java`

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] name = new String[n];
        List<List<String>> mails = new ArrayList<>();
        Map<String, Integer> owner = new HashMap<>();
        init(n);
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            name[i] = st.nextToken();
            int k = Integer.parseInt(st.nextToken());
            List<String> list = new ArrayList<>();
            for (int j = 0; j < k; j++) {
                String e = st.nextToken();
                list.add(e);
                Integer o = owner.putIfAbsent(e, i);
                if (o != null) union(o, i);                 // shared email: same person
            }
            mails.add(list);
        }
        Map<Integer, TreeSet<String>> groups = new HashMap<>();
        for (int i = 0; i < n; i++) groups.computeIfAbsent(find(i), r -> new TreeSet<>()).addAll(mails.get(i));
        List<Map.Entry<Integer, TreeSet<String>>> out = new ArrayList<>(groups.entrySet());
        out.sort((a, b) -> a.getValue().first().compareTo(b.getValue().first()));
        StringBuilder sb = new StringBuilder();
        for (Map.Entry<Integer, TreeSet<String>> g : out) {
            sb.append(name[g.getKey()]);
            for (String e : g.getValue()) sb.append(' ').append(e);
            sb.append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(E log E)', sc: 'O(E)', why: 'E emails; sorting dominates.', gain: 'One hash map and one union–find.' },
    ],
    edgeCases: ['Two different people can share a name: only emails decide.', 'An email repeated inside one account is printed once.'],
    related: ['a2z-disjoint-set', 'a2z-most-stones-removed', 'a2z-connected-components'],
  },
  {
    id: 'a2z-islands-ii',
    gist: 'A rows × cols grid starts as all water. q times, a cell is turned into land; after each step print the number of islands (groups of land joined up, down, left or right). The first line holds rows and cols (rows × cols up to 10⁵) and q (up to 10⁵), then q lines “r c”. The same cell may be given again.',
    example: '3 × 3: (0,0) → 1, (0,1) → 1, (1,2) → 2, (2,1) → 3, (1,1) → 1.',
    intuition: 'Recounting islands after every step is too slow. Instead keep a running count: a new land cell adds one island, and each union with a neighbouring land cell that was in a different island removes one. Union–find tells whether two cells are already in the same island.',
    pattern: { name: 'Online union–find', signals: ['Connectivity after each addition'] },
    viz: 'graph',
    dryRun: {
      input: '3 × 3',
      steps: [
        { note: '(1,2) has no land neighbour: count 2. (2,1) the same: 3.', state: '1 1 2 3' },
        { note: '(1,1) touches three different islands: 3 + 1 − 3.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recount with BFS each step', idea: 'Flood fill the whole grid after every addition.', code: java`
for (each query) { add(cell); print(countIslands()); }`, tc: 'O(q · rows · cols)', sc: 'O(rows · cols)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Union–find with a counter', idea: '+1 per new cell, −1 per successful union.', code: prog(HEAD, READ, DSU, java`

    public static void main(String[] args) throws IOException {
        int R = ni(), C = ni(), q = ni();
        init(R * C);
        boolean[] land = new boolean[R * C];
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        int count = 0;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int r = ni(), c = ni(), id = r * C + c;
            if (!land[id]) {
                land[id] = true;
                count++;
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr < 0 || nc < 0 || nr >= R || nc >= C || !land[nr * C + nc]) continue;
                    if (union(id, nr * C + nc)) count--;    // two islands became one
                }
            }
            sb.append(count).append(q > 0 ? " " : "\n");
        }
        System.out.print(sb);
    }
}`), tc: 'O((rows · cols + q) · α)', sc: 'O(rows · cols)', why: 'Four unions per query.', gain: 'From quadratic to near linear.' },
    ],
    edgeCases: ['A repeated cell changes nothing.', 'Without a repeat check the count goes wrong.'],
    related: ['a2z-number-of-islands', 'a2z-disjoint-set', 'a2z-largest-island'],
  },
  {
    id: 'a2z-largest-island',
    gist: 'In an n × n grid of 0s and 1s, you may change at most one 0 to 1. Find the size of the largest island (1s joined up, down, left or right) you can get. The first line holds n (up to 500), then the grid with values separated by spaces.',
    example: '1 0 / 0 1 → 3. 1 1 / 1 1 → 4.',
    intuition: 'Label every island once and record its size. Then for each 0, the new island is 1 plus the sizes of the distinct islands around it; the distinct part matters because two neighbours may belong to the same island. If there is no 0, the whole grid is the answer.',
    pattern: { name: 'Label components, then try each gap', signals: ['Flip one cell', 'Join neighbouring groups'] },
    viz: 'graph',
    dryRun: {
      input: '1 0 / 0 1',
      steps: [
        { note: 'Islands: A = {(0,0)} size 1, B = {(1,1)} size 1.', state: '' },
        { note: 'Flip (0,1): touches A and B → 1 + 1 + 1.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Flip each 0 and flood fill', idea: 'n² flips × n² fill.', code: java`
for (each 0) { set to 1; best = max(best, biggestIsland()); reset; }`, tc: 'O(n⁴)', sc: 'O(n²)', why: '6·10¹⁰ for n = 500.' },
      { level: 'optimal', name: 'Size per island, then sum distinct neighbours', idea: 'One labelling pass, one scoring pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] g = new int[n * n];
        for (int i = 0; i < n * n; i++) g[i] = ni();
        int[] id = new int[n * n];                          // 0 = water or unlabelled
        List<Integer> size = new ArrayList<>();
        size.add(0);
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        int[] stack = new int[n * n];
        for (int s = 0; s < n * n; s++) {
            if (g[s] == 0 || id[s] != 0) continue;
            int label = size.size(), cnt = 0, top = 0;
            id[s] = label; stack[top++] = s;
            while (top > 0) {
                int u = stack[--top]; cnt++;
                for (int d = 0; d < 4; d++) {
                    int r = u / n + dr[d], c = u % n + dc[d];
                    if (r < 0 || c < 0 || r >= n || c >= n) continue;
                    int v = r * n + c;
                    if (g[v] == 1 && id[v] == 0) { id[v] = label; stack[top++] = v; }
                }
            }
            size.add(cnt);
        }
        int best = 0;
        for (int i = 1; i < size.size(); i++) best = Math.max(best, size.get(i));
        for (int u = 0; u < n * n; u++) {
            if (g[u] == 1) continue;
            int[] seen = new int[4];
            int k = 0, total = 1;
            for (int d = 0; d < 4; d++) {
                int r = u / n + dr[d], c = u % n + dc[d];
                if (r < 0 || c < 0 || r >= n || c >= n || id[r * n + c] == 0) continue;
                int l = id[r * n + c];
                boolean dup = false;
                for (int x = 0; x < k; x++) if (seen[x] == l) dup = true;
                if (!dup) { seen[k++] = l; total += size.get(l); }   // each island counted once
            }
            best = Math.max(best, total);
        }
        System.out.println(best);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Each cell labelled once and scored once.', gain: 'Union–find with sizes works the same way.' },
    ],
    edgeCases: ['All 1s: n².', 'All 0s: 1.'],
    related: ['a2z-number-of-islands', 'a2z-islands-ii', 'a2z-disjoint-set'],
  },
  {
    id: 'a2z-swim-rising-water',
    gist: 'An n × n grid holds every number from 0 to n² − 1 once, as heights. At time t the water is at level t, and you can swim between neighbouring cells (up, down, left, right) when both heights are at most t. Find the earliest time you can reach the bottom-right cell from the top-left. The first line holds n (up to 300), then the grid with values separated by spaces.',
    example: '0 2 / 1 3 → 3. 0 1 2 3 4 / 24 23 22 21 5 / 12 13 14 15 16 / 11 17 18 19 20 / 10 9 8 7 6 → 16.',
    intuition: 'A route works at time t when its highest cell is at most t, so you want the route whose highest cell is lowest. That is a bottleneck path: Dijkstra where a route’s cost is its maximum, or add cells in increasing height and stop when start and end become connected.',
    pattern: { name: 'Minimise the maximum on a path', signals: ['Earliest time when everything on the route is ready'] },
    viz: 'graph',
    dryRun: {
      input: '0 2 / 1 3',
      steps: [
        { note: 'Any route must end on 3, so the time is at least 3.', state: '' },
        { note: 'At time 3 every cell is open.', state: '3' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Binary search on t', idea: 'BFS through cells ≤ t.', code: java`
// lo = grid[0][0], hi = n*n - 1; check(t) by BFS`, tc: 'O(n² log n)', sc: 'O(n²)', why: 'Works; a log factor more.' },
      { level: 'optimal', name: 'Dijkstra on the maximum', idea: 'Cost to enter a cell is max(cost so far, its height).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] h = new int[n * n];
        for (int i = 0; i < n * n; i++) h[i] = ni();
        int[] best = new int[n * n];
        Arrays.fill(best, Integer.MAX_VALUE);
        best[0] = h[0];
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        pq.add(new int[] { h[0], 0 });
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int u = top[1];
            if (top[0] > best[u]) continue;
            if (u == n * n - 1) break;
            for (int d = 0; d < 4; d++) {
                int r = u / n + dr[d], c = u % n + dc[d];
                if (r < 0 || c < 0 || r >= n || c >= n) continue;
                int v = r * n + c, t = Math.max(top[0], h[v]);
                if (t < best[v]) { best[v] = t; pq.add(new int[] { t, v }); }
            }
        }
        System.out.println(best[n * n - 1]);
    }
}`), tc: 'O(n² log n)', sc: 'O(n²)', why: 'Each cell settled once.', gain: 'Same idea as the minimum-effort path.' },
    ],
    edgeCases: ['n = 1: the single height.', 'The start height counts too.'],
    related: ['a2z-min-effort-path', 'a2z-dijkstra', 'a2z-disjoint-set'],
  },
  {
    id: 'a2z-bridges',
    gist: `Find every bridge of an undirected graph: an edge whose removal disconnects some part of the graph. ${GRAPH_FORMAT} n and m are up to 10⁵ and no edge repeats. Print the number of bridges, then each as “u v” with u < v, in sorted order.`,
    example: 'n 4: 0-1, 1-2, 2-0, 1-3 → 1 bridge: 1 3.',
    intuition: 'Number the vertices in DFS order (tin). low[v] is the smallest tin reachable from v’s subtree using one back edge. Edge parent–child is a bridge when the child’s subtree cannot reach the parent or above any other way, which is low[child] > tin[parent]. This is Tarjan’s method; the code runs it with an explicit stack so deep graphs do not overflow.',
    pattern: { name: 'DFS low-link values', signals: ['Critical connections', 'Edges whose removal splits the graph'] },
    viz: 'graph',
    dryRun: {
      input: '0-1, 1-2, 2-0, 1-3',
      steps: [
        { note: 'DFS 0 → 1 → 2, back edge 2-0 gives low = 0 for 2 and 1.', state: 'tin 0 1 2' },
        { note: '3 is reached from 1 with tin 3 and no back edge: low 3 > tin[1] = 1.', state: 'bridge 1-3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remove each edge, test connectivity', idea: 'm BFS runs.', code: java`
for (each edge) { remove; if (components grow) bridge; restore; }`, tc: 'O(m · (n + m))', sc: 'O(n + m)', why: '10¹⁰ for the limits.' },
      { level: 'optimal', name: 'Tarjan’s bridges, iterative', idea: 'Skip only the edge you came in on, not the parent vertex.', code: prog(HEAD, READ, EDGE_IDS, java`

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        readEdges(n, m);
        int[] tin = new int[n], low = new int[n], pe = new int[n], par = new int[n], ptr = new int[n], stack = new int[n];
        Arrays.fill(tin, -1);
        int timer = 0;
        List<int[]> res = new ArrayList<>();
        for (int s = 0; s < n; s++) {
            if (tin[s] != -1) continue;
            int top = 0;
            stack[top++] = s; tin[s] = low[s] = timer++; pe[s] = -1; par[s] = -1; ptr[s] = head[s];
            while (top > 0) {
                int u = stack[top - 1];
                if (ptr[u] != -1) {
                    int e = ptr[u]; ptr[u] = nxt[e];
                    if ((e ^ 1) == pe[u]) continue;         // the edge we arrived by
                    int v = to[e];
                    if (tin[v] == -1) {
                        tin[v] = low[v] = timer++; pe[v] = e; par[v] = u; ptr[v] = head[v];
                        stack[top++] = v;
                    } else low[u] = Math.min(low[u], tin[v]);
                } else {
                    top--;
                    int p = par[u];
                    if (p != -1) {
                        low[p] = Math.min(low[p], low[u]);
                        if (low[u] > tin[p]) res.add(new int[] { Math.min(p, u), Math.max(p, u) });
                    }
                }
            }
        }
        res.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        StringBuilder sb = new StringBuilder().append(res.size()).append('\n');
        for (int[] b : res) sb.append(b[0]).append(' ').append(b[1]).append('\n');
        System.out.print(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'One DFS.', gain: 'Skipping the edge id (not the parent) also handles parallel edges correctly.' },
    ],
    edgeCases: ['Disconnected graphs: start a DFS from every unvisited vertex.', 'A tree: every edge is a bridge.'],
    related: ['a2z-articulation-points', 'a2z-kosaraju', '/t/graphs'],
  },
  {
    id: 'a2z-articulation-points',
    gist: `Find every articulation point of an undirected graph: a vertex whose removal disconnects some part of the graph. ${GRAPH_FORMAT} n and m are up to 10⁵ and no edge repeats. Print the points in increasing order on one line, or -1 if there are none.`,
    example: 'n 5: 0-1, 1-2, 2-0, 1-3, 3-4 → 1 3.',
    intuition: 'Same tin and low as for bridges. A non-root vertex p is a cut vertex when some child’s subtree cannot climb above p, which is low[child] ≥ tin[p]; the equals sign matters, because reaching p itself does not help once p is removed. The DFS root is a cut vertex only when it has two or more DFS children.',
    pattern: { name: 'DFS low-link values', signals: ['Critical vertices', 'Single points of failure'] },
    viz: 'graph',
    dryRun: {
      input: '0-1, 1-2, 2-0, 1-3, 3-4',
      steps: [
        { note: 'Child 3 of 1 has low 3 ≥ tin[1]: 1 is a cut vertex.', state: '1' },
        { note: 'Child 4 of 3 has low 4 ≥ tin[3]: 3 is a cut vertex. Root 0 has one child.', state: '1 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remove each vertex, count components', idea: 'n BFS runs.', code: java`
for (each v) { hide v; if (components grow) cut; }`, tc: 'O(n · (n + m))', sc: 'O(n + m)', why: 'Too slow at 10⁵.' },
      { level: 'optimal', name: 'Tarjan’s cut vertices, iterative', idea: 'low[child] ≥ tin[p] for non-roots, two children for the root.', code: prog(HEAD, READ, EDGE_IDS, java`

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        readEdges(n, m);
        int[] tin = new int[n], low = new int[n], pe = new int[n], par = new int[n], ptr = new int[n], stack = new int[n], kids = new int[n];
        boolean[] cut = new boolean[n];
        Arrays.fill(tin, -1);
        int timer = 0;
        for (int s = 0; s < n; s++) {
            if (tin[s] != -1) continue;
            int top = 0;
            stack[top++] = s; tin[s] = low[s] = timer++; pe[s] = -1; par[s] = -1; ptr[s] = head[s];
            while (top > 0) {
                int u = stack[top - 1];
                if (ptr[u] != -1) {
                    int e = ptr[u]; ptr[u] = nxt[e];
                    if ((e ^ 1) == pe[u]) continue;
                    int v = to[e];
                    if (tin[v] == -1) {
                        tin[v] = low[v] = timer++; pe[v] = e; par[v] = u; ptr[v] = head[v]; kids[u]++;
                        stack[top++] = v;
                    } else low[u] = Math.min(low[u], tin[v]);
                } else {
                    top--;
                    int p = par[u];
                    if (p != -1) {
                        low[p] = Math.min(low[p], low[u]);
                        if (par[p] != -1 && low[u] >= tin[p]) cut[p] = true;   // non-root rule
                    }
                }
            }
            if (kids[s] > 1) cut[s] = true;                 // root rule
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 0; v < n; v++) if (cut[v]) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(sb.length() == 0 ? "-1" : sb.toString());
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'One DFS.', gain: 'Explicit stack avoids recursion limits on long chains.' },
    ],
    edgeCases: ['A single edge: no cut vertex.', 'A star: only the centre.'],
    related: ['a2z-bridges', 'a2z-kosaraju', '/t/graphs'],
  },
  {
    id: 'a2z-kosaraju',
    gist: `Count the strongly connected components of a directed graph: maximal groups where every vertex can reach every other. ${DIGRAPH_FORMAT} n and m are up to 10⁵.`,
    example: 'n 5: 1→0, 0→2, 2→1, 0→3, 3→4 → 3 ({0,1,2}, {3}, {4}).',
    intuition: 'First DFS records vertices by finish time. The vertex that finishes last lies in a component with no incoming edges from other components. Reverse every edge, then explore in decreasing finish time: each search stays inside one component, because the edges that used to lead out of it now lead in. Each new search is one more component.',
    pattern: { name: 'Two-pass DFS (Kosaraju)', signals: ['Strongly connected components', 'Condense a directed graph'] },
    viz: 'graph',
    dryRun: {
      input: 'example graph',
      steps: [
        { note: 'Pass 1 from 0: finish order 1, 2, 4, 3, 0.', state: '' },
        { note: 'Reversed graph from 0: reaches 1, 2. Then 3 alone, then 4 alone.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Reachability from every vertex', idea: 'u and v together when each reaches the other.', code: java`
// n BFS runs, then group by mutual reachability`, tc: 'O(n · (n + m))', sc: 'O(n²)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Kosaraju, iterative', idea: 'Finish order, then the reversed graph.', code: prog(HEAD, READ, DIRECTED, java`

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] adj = readDirected(n, m);
        int[] rdeg = new int[n];
        for (int[] a : adj) for (int v : a) rdeg[v]++;
        int[][] radj = new int[n][];
        for (int v = 0; v < n; v++) radj[v] = new int[rdeg[v]];
        int[] fill = new int[n];
        for (int u = 0; u < n; u++) for (int v : adj[u]) radj[v][fill[v]++] = u;
        // pass 1: finish order
        int[] order = new int[n], ptr = new int[n], stack = new int[n];
        boolean[] seen = new boolean[n];
        int k = 0;
        for (int s = 0; s < n; s++) {
            if (seen[s]) continue;
            int top = 0;
            stack[top++] = s; seen[s] = true;
            while (top > 0) {
                int u = stack[top - 1];
                if (ptr[u] < adj[u].length) {
                    int v = adj[u][ptr[u]++];
                    if (!seen[v]) { seen[v] = true; stack[top++] = v; }
                } else { top--; order[k++] = u; }       // u finished
            }
        }
        // pass 2: reversed graph, latest finish first
        boolean[] done = new boolean[n];
        int comps = 0;
        for (int i = n - 1; i >= 0; i--) {
            int s = order[i];
            if (done[s]) continue;
            comps++;
            int top = 0;
            stack[top++] = s; done[s] = true;
            while (top > 0) {
                int u = stack[--top];
                for (int v : radj[u]) if (!done[v]) { done[v] = true; stack[top++] = v; }
            }
        }
        System.out.println(comps);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Two linear passes.', gain: 'Tarjan’s SCC does it in one pass with low-links.' },
    ],
    edgeCases: ['A DAG: n components.', 'Self-loops do not change the count.'],
    related: ['a2z-topo-sort', 'a2z-bridges', 'cses-1683'],
  },
];
