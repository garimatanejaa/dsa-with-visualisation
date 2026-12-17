import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ, UNDIRECTED, DIRECTED, GRAPH_FORMAT, DIGRAPH_FORMAT } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

// Kahn's algorithm taking the smallest available vertex first; returns null if there is a cycle
const KAHN_MIN = java`
    static int[] kahn(int n, int[][] adj, int[] indeg) {
        PriorityQueue<Integer> ready = new PriorityQueue<>();
        for (int v = 0; v < n; v++) if (indeg[v] == 0) ready.add(v);
        int[] order = new int[n];
        int k = 0;
        while (!ready.isEmpty()) {
            int u = ready.poll();
            order[k++] = u;
            for (int v : adj[u]) if (--indeg[v] == 0) ready.add(v);   // last prerequisite done
        }
        return k == n ? order : null;                   // leftovers sit on a cycle
    }`;

const JOIN = java`
    static String join(int[] a) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < a.length; i++) sb.append(i > 0 ? " " : "").append(a[i]);
        return sb.toString();
    }`;

export const A2Z_GRAPH_C: Lesson[] = [
  {
    id: 'a2z-distinct-islands',
    gist: 'Count the different island shapes in a grid of 1s (land) and 0s (water), where an island is land joined up, down, left or right, and two islands have the same shape if one can be shifted onto the other (no rotating or flipping). The first line holds the rows and columns (up to 300 each), then each row as a string of 0s and 1s.',
    example: '11011 / 10000 / 00001 / 11011 → 3.',
    intuition: 'Describe each island relative to its own first cell: the list of (row − startRow, col − startCol) for its cells. Shifted copies give the same list as long as the cells are listed in the same order, and a row-by-row scan plus a BFS with a fixed direction order guarantees that. Put each description into a set and count.',
    pattern: { name: 'Canonical shape key in a hash set', signals: ['Count distinct shapes', 'Equal up to shifting'] },
    viz: 'graph',
    dryRun: {
      input: '11011 / 10000 / 00001 / 11011',
      steps: [
        { note: 'Island at (0,0): key 0,0 1,0 0,1 (L shape).', state: '1 shape' },
        { note: 'Island at (0,3): key 0,0 0,1 (a pair side by side). New.', state: '2 shapes' },
        { note: 'Island at (2,4): cells (2,4), (3,4), (3,3), key 0,0 1,0 1,-1. New.', state: '3 shapes' },
        { note: 'Island at (3,0): key 0,0 0,1, the same as (0,3).', state: '3 shapes' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare every pair of islands', idea: 'Normalise each island and compare against all earlier ones.', code: java`
for (List<int[]> a : islands) { boolean dup = false; for (List<int[]> b : unique) if (sameShape(a, b)) dup = true; if (!dup) unique.add(a); }`, tc: 'O(k² · size)', sc: 'O(nm)', why: 'Pairwise comparisons grow quickly with many islands.' },
      { level: 'optimal', name: 'BFS with relative coordinates into a set', idea: 'Same shape, same string.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        char[][] g = new char[n][];
        for (int i = 0; i < n; i++) g[i] = br.readLine().trim().toCharArray();
        int[] dr = { -1, 1, 0, 0 }, dc = { 0, 0, -1, 1 };
        int[] q = new int[n * m];
        Set<String> shapes = new HashSet<>();
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) {
                if (g[i][j] != '1') continue;
                StringBuilder key = new StringBuilder();
                int head = 0, tail = 0;
                q[tail++] = i * m + j;
                g[i][j] = '0';
                while (head < tail) {
                    int r = q[head] / m, c = q[head++] % m;
                    key.append(r - i).append(',').append(c - j).append(';');   // relative to the start
                    for (int d = 0; d < 4; d++) {
                        int nr = r + dr[d], nc = c + dc[d];
                        if (nr < 0 || nc < 0 || nr >= n || nc >= m || g[nr][nc] != '1') continue;
                        g[nr][nc] = '0';
                        q[tail++] = nr * m + nc;
                    }
                }
                shapes.add(key.toString());
            }
        System.out.println(shapes.size());
    }
}`), tc: 'O(nm)', sc: 'O(nm)', why: 'Each cell is visited once and written into one key.', gain: 'Hashing replaces pairwise comparison.' },
    ],
    edgeCases: ['Mirror images count as different here.', 'The separator in the key matters: without it, 1,12 and 11,2 could look alike.'],
    related: ['a2z-number-of-islands', '/t/arrays-hashing', '/t/graphs'],
  },
  {
    id: 'a2z-bipartite',
    gist: `Decide whether an undirected graph can be coloured with two colours so that every edge joins different colours. ${GRAPH_FORMAT} n is up to 10⁵ and m up to 2·10⁵. Print YES or NO.`,
    example: '0-1, 1-2, 2-3, 3-0 → YES. 0-1, 1-2, 2-0 → NO.',
    intuition: 'Colour a start vertex 0; then all its neighbours must be 1, theirs 0, and so on: BFS forces every colour. The only way to fail is an edge between two vertices of the same colour, which happens exactly when there is a cycle of odd length. Repeat from every uncoloured vertex, since the graph may have several components.',
    pattern: { name: 'Two-colouring by BFS', signals: ['Split into two groups', 'Odd cycle check'] },
    viz: 'graph',
    dryRun: {
      input: '0-1, 1-2, 2-0',
      steps: [
        { note: '0 gets colour 0; 1 and 2 get colour 1.', state: '' },
        { note: 'Edge 1-2 joins two colour-1 vertices.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every colouring', idea: '2ⁿ assignments.', code: java`
for (int mask = 0; mask < (1 << n); mask++) if (everyEdgeSplit(mask)) return true;`, tc: 'O(2ⁿ · m)', sc: 'O(n)', why: 'Only feasible for tiny graphs.' },
      { level: 'optimal', name: 'BFS colouring per component', idea: 'Neighbours get the opposite colour.', code: prog(HEAD, READ, UNDIRECTED, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] adj = readUndirected(n, m);
        int[] color = new int[n];
        Arrays.fill(color, -1);
        int[] q = new int[n];
        boolean ok = true;
        for (int s = 0; s < n && ok; s++) {
            if (color[s] != -1) continue;
            int head = 0, tail = 0;
            q[tail++] = s;
            color[s] = 0;
            while (head < tail && ok) {
                int u = q[head++];
                for (int v : adj[u]) {
                    if (color[v] == -1) { color[v] = 1 - color[u]; q[tail++] = v; }
                    else if (color[v] == color[u]) { ok = false; break; }   // same colour on one edge
                }
            }
        }
        System.out.println(ok ? "YES" : "NO");
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each vertex coloured once, each edge checked twice.', gain: 'Linear, and the colours are a valid split when the answer is YES.' },
    ],
    edgeCases: ['A self-loop makes the graph non-bipartite.', 'Disconnected graphs need a start in every component.'],
    related: ['a2z-cycle-undirected', 'a2z-graph-bfs', '/t/graphs'],
  },
  {
    id: 'a2z-cycle-directed',
    gist: `Decide whether a directed graph has a cycle. ${DIGRAPH_FORMAT} n is up to 10⁵ and m up to 2·10⁵. Print YES or NO.`,
    example: '0→1, 1→2, 2→0 → YES. 0→1, 0→2, 1→2 → NO.',
    intuition: 'In a directed graph, reaching a visited vertex is not enough: it might be on a different branch. A cycle means DFS reaches a vertex that is still on the current path. Kahn’s algorithm sees it from the other side: repeatedly remove vertices with no incoming edges; vertices on a cycle never get there, so if anything is left, there is a cycle.',
    pattern: { name: 'Kahn’s algorithm (or DFS path colours)', signals: ['Cycle in a directed graph', 'Dependencies that loop'] },
    viz: 'graph',
    dryRun: {
      input: '0→1, 1→2, 2→0',
      steps: [
        { note: 'In-degrees 1, 1, 1: no vertex can start.', state: '' },
        { note: 'Removed 0 of 3 vertices.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS from every vertex looking for itself', idea: 'Does any vertex reach itself?', code: java`
for (int s = 0; s < n; s++) if (reaches(s, s)) return true;`, tc: 'O(n (n + m))', sc: 'O(n)', why: 'A full search per vertex.' },
      { level: 'better', name: 'DFS with three colours', idea: 'White, on-path, finished; an edge to on-path is a cycle.', code: java`
// state[u] = 1 while u is on the path, 2 when finished; edge to state 1 → cycle`, tc: 'O(n + m)', sc: 'O(n)', why: 'Linear, but recursive DFS needs an explicit stack for deep graphs.' },
      { level: 'optimal', name: 'Kahn’s algorithm', idea: 'Count how many vertices can be removed.', code: prog(HEAD, READ, DIRECTED, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] adj = readDirected(n, m);
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int v = 0; v < n; v++) if (indeg[v] == 0) q[tail++] = v;
        while (head < tail) {
            int u = q[head++];
            for (int v : adj[u]) if (--indeg[v] == 0) q[tail++] = v;
        }
        System.out.println(tail < n ? "YES" : "NO");    // someone never reached in-degree 0
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each edge lowers an in-degree once.', gain: 'No recursion, and the same code gives a topological order.' },
    ],
    edgeCases: ['A self-loop u→u is a cycle.', 'Two edges u→v and v→u form a cycle; in an undirected graph they would not.'],
    related: ['a2z-topo-sort', 'a2z-course-schedule', 'a2z-cycle-undirected'],
  },
  {
    id: 'a2z-topo-sort',
    gist: `Order the vertices of a directed acyclic graph so that every edge goes from an earlier vertex to a later one. ${DIGRAPH_FORMAT} The graph has no cycle; n is up to 10⁵ and m up to 2·10⁵. Many orders may work; print the one that is smallest when read left to right (always take the smallest vertex that is ready).`,
    example: '5→0, 4→0, 5→2, 2→3, 3→1, 4→1 (n 6) → 4 5 0 2 3 1.',
    intuition: 'A vertex can go first once nothing points into it. Kahn’s algorithm keeps the vertices with in-degree 0 ready; taking one out removes its outgoing edges, which may make others ready. Any choice among the ready ones gives a valid order; a min-heap picks the smallest so the answer is unique.',
    pattern: { name: 'Kahn’s algorithm', signals: ['Order with prerequisites', 'Edges must point forward'] },
    viz: 'graph',
    dryRun: {
      input: '5→0, 4→0, 5→2, 2→3, 3→1, 4→1',
      steps: [
        { note: 'Ready: 4, 5. Take 4: 0 still needs 5, 1 still needs 3.', state: '4' },
        { note: 'Take 5: 0 and 2 become ready. Take 0, then 2: 3 ready.', state: '4 5 0 2' },
        { note: 'Take 3: 1 ready. Take 1.', state: '4 5 0 2 3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try permutations', idea: 'Check every order of the vertices.', code: java`
// next permutation until every edge points forward`, tc: 'O(n! · m)', sc: 'O(n)', why: 'Only for a handful of vertices.' },
      { level: 'better', name: 'DFS finish order, reversed', idea: 'A vertex finishes after everything it reaches.', code: java`
// dfs(u): visit all v in adj[u]; then push u. Reverse the pushes.`, tc: 'O(n + m)', sc: 'O(n)', why: 'Valid, but not the smallest order.' },
      { level: 'optimal', name: 'Kahn’s algorithm with a min-heap', idea: 'Smallest ready vertex first.', code: prog(HEAD, READ, DIRECTED, KAHN_MIN, JOIN, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] adj = readDirected(n, m);
        System.out.println(join(kahn(n, adj, indeg)));
    }
}`), tc: 'O((n + m) log n)', sc: 'O(n + m)', why: 'The heap adds a log factor; a plain queue makes it O(n + m) when any order is fine.', gain: 'One algorithm both sorts and detects cycles.' },
    ],
    edgeCases: ['Isolated vertices are ready from the start.', 'With a cycle, no full order exists.'],
    related: ['a2z-cycle-directed', 'a2z-course-schedule-ii', 'a2z-alien-dictionary'],
  },
  {
    id: 'a2z-course-schedule',
    gist: 'There are n courses numbered 0 to n − 1 and m prerequisite pairs “a b”, meaning course b must be taken before course a. Decide whether every course can be finished. The first line holds n and m (up to 10⁵ and 2·10⁵), then the pairs. Print YES or NO.',
    example: 'n 2, pair 1 0 → YES. n 2, pairs 1 0 and 0 1 → NO.',
    intuition: 'Draw an edge b → a for each pair. All courses can be finished exactly when this graph has no cycle, which Kahn’s algorithm checks by counting how many courses it can schedule.',
    pattern: { name: 'Cycle detection by Kahn’s algorithm', signals: ['Prerequisites', 'Can everything be done?'] },
    viz: 'graph',
    dryRun: {
      input: 'pairs 1 0 and 0 1',
      steps: [
        { note: 'Edges 0→1 and 1→0: both have in-degree 1.', state: '' },
        { note: 'Nothing can start.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate terms', idea: 'Each round, take every course whose prerequisites are done.', code: java`
// repeat: scan all pairs to find takeable courses; stop when a round adds none`, tc: 'O(n · m)', sc: 'O(n)', why: 'Rescans every pair each round.' },
      { level: 'optimal', name: 'Kahn’s algorithm', idea: 'Edge b → a; count scheduled courses.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] a = new int[m], b = new int[m], deg = new int[n], indeg = new int[n];
        for (int i = 0; i < m; i++) { a[i] = ni(); b[i] = ni(); deg[b[i]]++; indeg[a[i]]++; }
        int[][] adj = new int[n][];
        for (int v = 0; v < n; v++) adj[v] = new int[deg[v]];
        int[] fill = new int[n];
        for (int i = 0; i < m; i++) adj[b[i]][fill[b[i]]++] = a[i];   // b unlocks a
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int v = 0; v < n; v++) if (indeg[v] == 0) q[tail++] = v;
        while (head < tail) for (int v : adj[q[head++]]) if (--indeg[v] == 0) q[tail++] = v;
        System.out.println(tail == n ? "YES" : "NO");
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each pair is used once.', gain: 'The same pass would also give a valid order.' },
    ],
    edgeCases: ['A course listed as its own prerequisite: NO.', 'No pairs: YES.'],
    related: ['a2z-course-schedule-ii', 'a2z-cycle-directed', '/t/graphs'],
  },
  {
    id: 'a2z-course-schedule-ii',
    gist: 'Same courses and prerequisite pairs as Course Schedule (pair “a b” means b before a). Print an order in which all courses can be taken, choosing the smallest-numbered available course at each step, or -1 if it is impossible. The first line holds n and m (up to 10⁵ and 2·10⁵), then the pairs.',
    example: 'n 4, pairs 1 0, 2 0, 3 1, 3 2 → 0 1 2 3.',
    intuition: 'This is a topological sort of the graph with edges b → a. Kahn’s algorithm builds the order as it schedules courses; if it cannot schedule all of them there is a cycle and the answer is -1. Taking the smallest available course each time makes the order unique.',
    pattern: { name: 'Topological order', signals: ['Order of tasks with prerequisites'] },
    viz: 'graph',
    dryRun: {
      input: 'pairs 1 0, 2 0, 3 1, 3 2',
      steps: [
        { note: 'Ready: 0. Take 0: 1 and 2 ready.', state: '0' },
        { note: 'Take 1, then 2: 3 ready. Take 3.', state: '0 1 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeated scans', idea: 'Each step, scan for the smallest course whose prerequisites are done.', code: java`
// for each step: loop over courses and pairs`, tc: 'O(n · (n + m))', sc: 'O(n)', why: 'A full scan per course placed.' },
      { level: 'optimal', name: 'Kahn’s algorithm with a min-heap', idea: 'Edge b → a.', code: prog(HEAD, READ, KAHN_MIN, JOIN, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] a = new int[m], b = new int[m], deg = new int[n], indeg = new int[n];
        for (int i = 0; i < m; i++) { a[i] = ni(); b[i] = ni(); deg[b[i]]++; indeg[a[i]]++; }
        int[][] adj = new int[n][];
        for (int v = 0; v < n; v++) adj[v] = new int[deg[v]];
        int[] fill = new int[n];
        for (int i = 0; i < m; i++) adj[b[i]][fill[b[i]]++] = a[i];
        int[] order = kahn(n, adj, indeg);
        System.out.println(order == null ? "-1" : join(order));
    }
}`), tc: 'O((n + m) log n)', sc: 'O(n + m)', why: 'Heap operations for each course.', gain: 'With a plain queue it is O(n + m) when any valid order is accepted.' },
    ],
    edgeCases: ['Duplicate pairs raise the in-degree twice and are removed twice: still correct.', 'Impossible schedules print -1.'],
    related: ['a2z-course-schedule', 'a2z-topo-sort', '/t/graphs'],
  },
  {
    id: 'a2z-eventual-safe-states',
    gist: `A vertex is safe when every path starting from it ends at a vertex with no outgoing edges (so it can never get stuck in a cycle). List all safe vertices. ${DIGRAPH_FORMAT} n is up to 10⁵ and m up to 2·10⁵. Print them in increasing order, or - if there are none.`,
    example: 'n 7, edges 0→1, 0→2, 1→2, 1→3, 2→5, 3→0, 4→5 → 2 4 5 6.',
    intuition: 'Terminal vertices are safe. A vertex becomes safe once all of its out-edges lead to safe vertices. That is Kahn’s algorithm run backwards: reverse every edge and use out-degrees as the counters. Whatever gets removed is safe; whatever stays can reach a cycle.',
    pattern: { name: 'Kahn’s algorithm on the reversed graph', signals: ['Cannot reach a cycle', 'All paths end'] },
    viz: 'graph',
    dryRun: {
      input: 'edges above',
      steps: [
        { note: 'Out-degree 0: 5, 6.', state: '5 6' },
        { note: 'Removing 5 frees 2 and 4.', state: '2 4 5 6' },
        { note: '0, 1, 3 still point into the cycle 0→1→3→0.', state: '2 4 5 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search from each vertex', idea: 'DFS from every vertex looking for a reachable cycle.', code: java`
for (int s = 0; s < n; s++) if (!reachesCycle(s)) safe.add(s);`, tc: 'O(n (n + m))', sc: 'O(n)', why: 'Repeats the same exploration.' },
      { level: 'better', name: 'DFS with three colours', idea: 'A vertex on or leading into a cycle stays “on path”.', code: java`
// safe(u): state 1 while exploring; any neighbour not safe → u not safe`, tc: 'O(n + m)', sc: 'O(n)', why: 'Linear, but recursion depth can reach n.' },
      { level: 'optimal', name: 'Reverse edges, peel by out-degree', idea: 'Kahn from the terminal vertices.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[] u = new int[m], v = new int[m], out = new int[n], rdeg = new int[n];
        for (int i = 0; i < m; i++) { u[i] = ni(); v[i] = ni(); out[u[i]]++; rdeg[v[i]]++; }
        int[][] radj = new int[n][];                     // reversed edges v -> u
        for (int x = 0; x < n; x++) radj[x] = new int[rdeg[x]];
        int[] fill = new int[n];
        for (int i = 0; i < m; i++) radj[v[i]][fill[v[i]]++] = u[i];
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int x = 0; x < n; x++) if (out[x] == 0) q[tail++] = x;     // terminal vertices
        boolean[] safe = new boolean[n];
        while (head < tail) {
            int x = q[head++];
            safe[x] = true;
            for (int p : radj[x]) if (--out[p] == 0) q[tail++] = p;    // all of p's edges are safe
        }
        StringBuilder sb = new StringBuilder();
        for (int x = 0; x < n; x++) if (safe[x]) sb.append(sb.length() > 0 ? " " : "").append(x);
        System.out.println(sb.length() == 0 ? "-" : sb.toString());
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each edge is used once in reverse.', gain: 'No recursion at all.' },
    ],
    edgeCases: ['A self-loop makes its vertex unsafe.', 'A vertex with no edges is terminal, so safe.'],
    related: ['a2z-cycle-directed', 'a2z-topo-sort', '/t/graphs'],
  },
  {
    id: 'a2z-alien-dictionary',
    gist: 'An alien language uses the first k letters of the English alphabet in an unknown order. Given n words sorted in that order, find a letter order consistent with them. The first line holds n and k (k up to 26, n up to 10⁴), the second the words. Print the k letters as one string, taking the alphabetically smallest available letter whenever there is a choice, or -1 if no order fits.',
    example: 'baa abcd abca cab cad, k 4 → bdac.',
    intuition: 'Only neighbouring words carry information, and only at their first differing letter: there the earlier word’s letter comes first, which is an edge. After collecting the edges, a topological sort of the letters gives the order. Two traps: a word followed by its own proper prefix (like abc before ab) is impossible, and a cycle among letters is impossible too.',
    pattern: { name: 'Edges from adjacent pairs + topological sort', signals: ['Hidden order from sorted data', 'Precedence between symbols'] },
    viz: 'graph',
    dryRun: {
      input: 'baa abcd abca cab cad',
      steps: [
        { note: 'baa/abcd → b before a. abcd/abca → d before a. abca/cab → a before c. cab/cad → b before d.', state: '' },
        { note: 'Ready: b. Then d, then a, then c.', state: 'bdac' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all letter orders', idea: 'Check each permutation against every adjacent pair.', code: java`
// k! permutations, each checked against n − 1 pairs`, tc: 'O(k! · total length)', sc: 'O(k)', why: 'Impossible past about 10 letters.' },
      { level: 'optimal', name: 'Build edges, then Kahn with a min-heap', idea: 'One edge per adjacent pair at most.', code: prog(HEAD, KAHN_MIN, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        String[] w = br.readLine().trim().split("\\s+");
        boolean[][] edge = new boolean[k][k];
        int[] indeg = new int[k];
        for (int i = 0; i + 1 < n; i++) {
            String a = w[i], b = w[i + 1];
            int j = 0;
            while (j < a.length() && j < b.length() && a.charAt(j) == b.charAt(j)) j++;
            if (j == Math.min(a.length(), b.length())) {
                if (a.length() > b.length()) { System.out.println(-1); return; }   // longer word before its prefix
                continue;
            }
            int x = a.charAt(j) - 'a', y = b.charAt(j) - 'a';
            if (!edge[x][y]) { edge[x][y] = true; indeg[y]++; }                     // x comes before y
        }
        int[][] adj = new int[k][];
        for (int x = 0; x < k; x++) {
            int c = 0;
            for (int y = 0; y < k; y++) if (edge[x][y]) c++;
            adj[x] = new int[c];
            c = 0;
            for (int y = 0; y < k; y++) if (edge[x][y]) adj[x][c++] = y;
        }
        int[] order = kahn(k, adj, indeg);
        if (order == null) { System.out.println(-1); return; }
        StringBuilder sb = new StringBuilder();
        for (int x : order) sb.append((char) ('a' + x));
        System.out.println(sb);
    }
}`), tc: 'O(total length + k²)', sc: 'O(k²)', why: 'One pass over the words and a tiny graph of letters.', gain: 'Duplicate edges are ignored, so in-degrees stay correct.' },
    ],
    edgeCases: ['Letters that never appear in an edge can go anywhere; here the smallest-first rule places them.', 'A prefix appearing after a longer word makes the input invalid.'],
    related: ['a2z-topo-sort', 'a2z-course-schedule-ii', '/t/graphs'],
  },
];
