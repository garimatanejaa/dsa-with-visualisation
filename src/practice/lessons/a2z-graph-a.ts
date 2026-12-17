import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ, UNDIRECTED, GRAPH_FORMAT } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

export const A2Z_GRAPH_A: Lesson[] = [
  {
    id: 'a2z-graph-bfs',
    gist: `Print the breadth-first order of the vertices reachable from vertex 0, visiting each vertex’s neighbours in increasing order. ${GRAPH_FORMAT} n is up to 10⁵ and m up to 2·10⁵.`,
    example: 'n 5, edges 0-1, 0-2, 1-3, 2-4 → 0 1 2 3 4.',
    intuition: 'BFS explores in rings: first the start, then everything one edge away, then two edges, and so on. A queue gives that order, and marking a vertex when it is added (not when it is taken out) stops it from being queued twice.',
    pattern: { name: 'Breadth-first search', signals: ['Level by level', 'Fewest edges'] },
    viz: 'graph',
    dryRun: {
      input: '0-1, 0-2, 1-3, 2-4',
      steps: [
        { note: 'Queue 0. Take 0, add 1, 2.', state: '0' },
        { note: 'Take 1, add 3. Take 2, add 4.', state: '0 1 2' },
        { note: 'Take 3, take 4.', state: '0 1 2 3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Adjacency matrix BFS', idea: 'Check all n vertices for each dequeued vertex.', code: java`
for (int v = 0; v < n; v++) if (mat[u][v] && !seen[v]) { seen[v] = true; q.add(v); }`, tc: 'O(n²)', sc: 'O(n²)', why: 'The matrix alone is too big for 10⁵ vertices.' },
      { level: 'optimal', name: 'Adjacency lists and a queue', idea: 'Mark on enqueue.', code: prog(HEAD, READ, UNDIRECTED, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] adj = readUndirected(n, m);
        boolean[] seen = new boolean[n];
        int[] q = new int[n];
        int head = 0, tail = 0;
        q[tail++] = 0;
        seen[0] = true;
        StringBuilder sb = new StringBuilder();
        while (head < tail) {
            int u = q[head++];
            sb.append(head > 1 ? " " : "").append(u);
            for (int v : adj[u]) if (!seen[v]) { seen[v] = true; q[tail++] = v; }
        }
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each vertex and edge once.', gain: 'Marking on enqueue keeps the queue at most n long.' },
    ],
    edgeCases: ['Vertices not connected to 0 are not printed.', 'Parallel edges or self-loops do no harm.'],
    related: ['a2z-graph-dfs', 'a2z-shortest-path-unit', '/t/graphs'],
  },
  {
    id: 'a2z-graph-dfs',
    gist: `Print the depth-first order of the vertices reachable from vertex 0: go to the smallest unvisited neighbour, as deep as possible, and back up only when stuck. ${GRAPH_FORMAT} n is up to 10⁵ and m up to 2·10⁵.`,
    example: 'n 5, edges 0-1, 0-2, 1-3, 2-4 → 0 1 3 2 4.',
    intuition: 'DFS follows one path as far as it goes, then backs up to the last place with an untried edge. Recursion does that naturally, but a path of 10⁵ vertices overflows Java’s stack, so keep the stack yourself: for each vertex on it, remember which neighbour to try next.',
    pattern: { name: 'Depth-first search', signals: ['Explore fully before backing up', 'Paths, components, cycles'] },
    viz: 'graph',
    dryRun: {
      input: '0-1, 0-2, 1-3, 2-4',
      steps: [
        { note: '0 → 1 → 3, stuck. Back to 1, back to 0.', state: '0 1 3' },
        { note: '0 → 2 → 4.', state: '0 1 3 2 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursive DFS', idea: 'Visit, then recurse into each neighbour.', code: java`
void dfs(int u) { seen[u] = true; out.add(u); for (int v : adj[u]) if (!seen[v]) dfs(v); }`, tc: 'O(n + m)', sc: 'O(n) call stack', why: 'Right order, but a long path overflows the call stack.' },
      { level: 'optimal', name: 'Explicit stack with next-edge pointers', idea: 'Same order, no recursion.', code: prog(HEAD, READ, UNDIRECTED, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] adj = readUndirected(n, m);
        boolean[] seen = new boolean[n];
        int[] stack = new int[n], ptr = new int[n];   // ptr[u]: next neighbour of u to try
        int top = 0;
        stack[top++] = 0;
        seen[0] = true;
        StringBuilder sb = new StringBuilder("0");
        while (top > 0) {
            int u = stack[top - 1];
            if (ptr[u] == adj[u].length) { top--; continue; }   // nothing left: back up
            int v = adj[u][ptr[u]++];
            if (seen[v]) continue;
            seen[v] = true;
            sb.append(' ').append(v);
            stack[top++] = v;                                  // go deeper
        }
        System.out.println(sb);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each edge is tried once from each end.', gain: 'Same visit order as recursion, safe for any depth.' },
    ],
    edgeCases: ['A long path graph is exactly where recursion fails.', 'A plain stack that pushes all neighbours at once gives a different order.'],
    related: ['a2z-graph-bfs', 'a2z-connected-components', '/t/graphs'],
  },
  {
    id: 'a2z-connected-components',
    gist: `Count the connected components of an undirected graph: groups of vertices joined by paths. ${GRAPH_FORMAT} n is up to 10⁵ and m up to 2·10⁵.`,
    example: 'n 5, edges 0-1, 1-2, 3-4 → 2.',
    intuition: 'Start a search from any unvisited vertex: it marks one whole component. Each time you have to start a new search, you have found another component. Union-find does the same by merging the two ends of every edge and counting the merges.',
    pattern: { name: 'Count search starts (or union-find)', signals: ['Number of groups', 'Connectivity'] },
    viz: 'graph',
    dryRun: {
      input: '0-1, 1-2, 3-4',
      steps: [
        { note: 'Start at 0: marks 0, 1, 2.', state: '1' },
        { note: 'Start at 3: marks 3, 4.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Reachability from every vertex', idea: 'BFS from each vertex and collect distinct reachable sets.', code: java`
// for each u: reach[u] = bfs(u); count distinct sets`, tc: 'O(n (n + m))', sc: 'O(n²)', why: 'Repeats each component’s search many times.' },
      { level: 'better', name: 'BFS from each unvisited vertex', idea: 'Count how many searches start.', code: java`
for (int u = 0; u < n; u++) if (!seen[u]) { count++; bfs(u); }`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Already linear; needs adjacency lists.' },
      { level: 'optimal', name: 'Union-find over the edge list', idea: 'Each successful union removes one component.', code: prog(HEAD, READ, java`
    static int[] parent, size;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }   // path halving
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        int comps = n;
        for (int i = 0; i < m; i++) {
            int a = find(ni()), b = find(ni());
            if (a == b) continue;
            if (size[a] < size[b]) { int t = a; a = b; b = t; }
            parent[b] = a;                                  // smaller under larger
            size[a] += size[b];
            comps--;
        }
        System.out.println(comps);
    }
}`), tc: 'O((n + m) α(n))', sc: 'O(n)', why: 'Nearly constant per edge.', gain: 'No adjacency lists, and it also works when edges arrive one at a time.' },
    ],
    edgeCases: ['No edges: n components.', 'Isolated vertices count as components.'],
    related: ['a2z-number-of-provinces', 'a2z-disjoint-set', '/t/graphs'],
  },
  {
    id: 'a2z-number-of-provinces',
    gist: 'n cities are given by an n × n matrix where entry (i, j) is 1 if city i and city j are directly connected (the matrix is symmetric with 1s on the diagonal). A province is a group of cities connected directly or through others. The first line holds n (1 to 200), then the matrix rows with values separated by spaces. Print the number of provinces.',
    example: '1 1 0 / 1 1 0 / 0 0 1 → 2.',
    intuition: 'This is counting connected components, only the graph comes as a matrix. Run a search from every city not yet visited; each new start is a new province. With a matrix, the neighbours of a city are the 1s in its row.',
    pattern: { name: 'Components on an adjacency matrix', signals: ['Groups connected through others', 'Matrix input'] },
    viz: 'graph',
    dryRun: {
      input: '1 1 0 / 1 1 0 / 0 0 1',
      steps: [
        { note: 'Start at city 0: visits 0 and 1.', state: '1' },
        { note: 'City 2 is unvisited: new province.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Floyd–Warshall reachability', idea: 'Compute who reaches whom, then group.', code: java`
for (k) for (i) for (j) reach[i][j] |= reach[i][k] && reach[k][j];`, tc: 'O(n³)', sc: 'O(n²)', why: 'Far more than the question needs.' },
      { level: 'optimal', name: 'DFS over matrix rows', idea: 'One search per province.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] g = new int[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) g[i][j] = ni();
        boolean[] seen = new boolean[n];
        int[] stack = new int[n];
        int provinces = 0;
        for (int s = 0; s < n; s++) {
            if (seen[s]) continue;
            provinces++;                                    // a new group starts here
            int top = 0;
            stack[top++] = s;
            seen[s] = true;
            while (top > 0) {
                int u = stack[--top];
                for (int v = 0; v < n; v++)
                    if (g[u][v] == 1 && !seen[v]) { seen[v] = true; stack[top++] = v; }
            }
        }
        System.out.println(provinces);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Each row is scanned once; reading the matrix is already n².', gain: 'Nothing to build: the matrix is the graph.' },
    ],
    edgeCases: ['All zeros off the diagonal: n provinces.', 'All ones: 1.'],
    related: ['a2z-connected-components', 'a2z-disjoint-set', '/t/graphs'],
  },
];
