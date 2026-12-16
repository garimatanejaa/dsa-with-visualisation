import { java } from '../../content/util';
import type { Lesson } from './types';

export const GRAPH_A: Lesson[] = [
  {
    id: 'cses-1192',
    gist: 'A map is a grid of floor (.) and walls (#). Count the rooms: groups of floor cells joined up, down, left or right.',
    example: '3 rooms in a small map with two walls splitting the floor',
    intuition:
      'Treat every floor cell as a node joined to its floor neighbours. A room is a connected component. Scan the grid; each time you hit floor you have not visited, that is a new room, and a flood fill marks all of it.',
    pattern: { name: 'Flood fill = count connected components', signals: ['Grid of open and blocked cells', 'Count regions / islands', '4-directional moves'] },
    dryRun: {
      input: '########\n#..#...#\n####.#.#\n#..#...#\n########',
      steps: [
        { note: 'Scan row 1: (1,1) is new floor. Fill it.', state: 'rooms = 1, filled (1,1), (1,2)' },
        { note: '(1,4) is new floor. Fill: reaches (2,4), (3,4..6), (2,6), (1,5..6).', state: 'rooms = 2' },
        { note: 'Row 3: (3,1) is new floor. Fill (3,1), (3,2).', state: 'rooms = 3' },
        { note: 'Every other floor cell is already marked.', state: 'answer 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursive DFS',
        idea: 'Mark the cell, recurse into its four neighbours.',
        code: java`
void fill(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '.') return;
    g[r][c] = '#';
    fill(g, r + 1, c); fill(g, r - 1, c); fill(g, r, c + 1); fill(g, r, c - 1);
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m) stack',
        why: 'Right complexity, but a 1000×1000 room recurses a million deep and overflows Java\'s stack.',
      },
      {
        level: 'optimal',
        name: 'Iterative flood fill',
        idea: 'Same fill, with your own array as the stack.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] nm = br.readLine().trim().split(" ");
        int n = Integer.parseInt(nm[0]), m = Integer.parseInt(nm[1]);
        char[][] g = new char[n][];
        for (int i = 0; i < n; i++) g[i] = br.readLine().toCharArray();
        int[] stack = new int[n * m];
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        int rooms = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) {
                if (g[i][j] != '.') continue;
                rooms++;
                int top = 0;
                stack[top++] = i * m + j;
                g[i][j] = '#';
                while (top > 0) {
                    int cell = stack[--top], r = cell / m, c = cell % m;
                    for (int d = 0; d < 4; d++) {
                        int nr = r + dr[d], nc = c + dc[d];
                        if (nr >= 0 && nc >= 0 && nr < n && nc < m && g[nr][nc] == '.') {
                            g[nr][nc] = '#';
                            stack[top++] = nr * m + nc;
                        }
                    }
                }
            }
        System.out.println(rooms);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m)',
        why: 'Each cell is pushed once.',
        gain: 'An explicit stack removes the recursion depth limit; marking cells when you push them stops duplicates.',
      },
    ],
    edgeCases: ['Mark a cell when you push it, not when you pop it, or the stack can hold the same cell many times.', 'A grid with no floor has 0 rooms.'],
    related: ['cses-1193', 'cses-1666', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1193',
    gist: 'In a grid maze, find a shortest path from A to B moving up, down, left or right. Print its length and the moves (L, R, U, D), or NO.',
    example: 'A two steps left of B around a wall → YES, then the moves',
    intuition:
      'Every move costs the same, so breadth-first search from A reaches each cell first by a shortest route. Remember which move brought you into each cell; when B is reached, walk those moves backwards from B to A and reverse them.',
    pattern: { name: 'BFS on a grid with parent pointers', signals: ['Shortest path, all steps cost 1', 'Need the path itself, not only its length', 'Grid moves'] },
    dryRun: {
      input: '########\n#.A#...#\n#.##.#B#\n#......#\n########',
      steps: [
        { note: 'Start BFS at A (1,2).', state: 'queue [(1,2)]' },
        { note: 'Distance 1: (1,1) by L.', state: 'came[(1,1)] = L' },
        { note: 'Distance 2-3: down the left column.', state: '(2,1) by D, (3,1) by D' },
        { note: 'Distance 4-8: along the bottom row.', state: '(3,2)…(3,6) by R' },
        { note: 'Distance 9: (2,6) = B by U.', state: 'walk back: U R R R R R D D L' },
        { note: 'Reverse it.', state: 'LDDRRRRRU, length 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DFS over every path',
        idea: 'Try all simple paths from A, keep the shortest one that reaches B.',
        code: java`
int best = Integer.MAX_VALUE;
void dfs(char[][] g, int r, int c, int len, boolean[][] seen) {
    if (g[r][c] == 'B') { best = Math.min(best, len); return; }
    seen[r][c] = true;
    int[][] d = {{1,0},{-1,0},{0,1},{0,-1}};
    for (int[] v : d) {
        int nr = r + v[0], nc = c + v[1];
        if (g[nr][nc] != '#' && !seen[nr][nc]) dfs(g, nr, nc, len + 1, seen);
    }
    seen[r][c] = false;
}`,
        tc: 'Exponential',
        sc: 'O(n · m)',
        why: 'The number of simple paths explodes in open areas.',
      },
      {
        level: 'optimal',
        name: 'BFS, store the incoming move',
        idea: 'BFS from A; for each new cell store the direction used; rebuild the path from B.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] nm = br.readLine().trim().split(" ");
        int n = Integer.parseInt(nm[0]), m = Integer.parseInt(nm[1]);
        char[][] g = new char[n][];
        int start = 0, end = 0;
        for (int i = 0; i < n; i++) {
            g[i] = br.readLine().toCharArray();
            for (int j = 0; j < m; j++) {
                if (g[i][j] == 'A') start = i * m + j;
                if (g[i][j] == 'B') end = i * m + j;
            }
        }
        int[] dr = {0, 0, -1, 1}, dc = {-1, 1, 0, 0};
        char[] name = {'L', 'R', 'U', 'D'};
        byte[] came = new byte[n * m];
        java.util.Arrays.fill(came, (byte) -1);
        int[] q = new int[n * m];
        int head = 0, tail = 0;
        q[tail++] = start;
        came[start] = 4;
        while (head < tail && came[end] < 0) {
            int cell = q[head++], r = cell / m, c = cell % m;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= n || nc >= m || g[nr][nc] == '#') continue;
                int nx = nr * m + nc;
                if (came[nx] >= 0) continue;
                came[nx] = (byte) d;
                q[tail++] = nx;
            }
        }
        if (came[end] < 0) { System.out.println("NO"); return; }
        StringBuilder path = new StringBuilder();
        for (int cell = end; cell != start; ) {
            int d = came[cell];
            path.append(name[d]);
            cell = (cell / m - dr[d]) * m + (cell % m - dc[d]);
        }
        System.out.println("YES\n" + path.length() + "\n" + path.reverse());
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m)',
        why: 'Each cell is enqueued once.',
        gain: 'BFS reaches every cell by a shortest route the first time, so you never compare paths. Storing one move per cell (a byte) is enough to rebuild the route.',
      },
    ],
    edgeCases: ['Rebuild the path by stepping backwards from B, then reverse it.', 'Stop as soon as B is reached; the rest of the maze does not matter.'],
    related: ['cses-1192', 'cses-1667', 'cses-1194'],
    viz: 'graph',
  },
  {
    id: 'cses-1666',
    gist: 'Cities are joined by some roads. Add the fewest new roads so every city can reach every other, and list them.',
    example: '4 cities, roads 1–2 and 3–4 → 1 new road: 1 3',
    intuition:
      'Within a connected group nothing is missing. If there are k groups, you need exactly k − 1 new roads, one linking each group to the next. A union-find (DSU) tells you which group each city belongs to.',
    pattern: { name: 'Count components with DSU (or BFS)', signals: ['Make a graph connected', 'Minimum number of new edges', 'Only connectivity matters'] },
    dryRun: {
      input: 'n = 4; roads 1–2, 3–4',
      steps: [
        { note: 'Union the given roads.', state: 'groups {1,2}, {3,4}' },
        { note: 'City 2: same group as 1.', state: 'no road' },
        { note: 'City 3: different group. Add 1–3 and union.', state: 'groups {1,2,3,4}' },
        { note: 'City 4: now same group.', state: '1 road: 1 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from each unvisited city',
        idea: 'Find components with BFS; join the first city of each to city 1.',
        code: java`
List<int[]> roads(List<Integer>[] adj, int n) {
    boolean[] seen = new boolean[n + 1];
    List<int[]> out = new ArrayList<>();
    for (int s = 1; s <= n; s++) {
        if (seen[s]) continue;
        if (s > 1) out.add(new int[]{1, s});
        Deque<Integer> q = new ArrayDeque<>(List.of(s));
        seen[s] = true;
        while (!q.isEmpty()) for (int v : adj[q.poll()]) if (!seen[v]) { seen[v] = true; q.add(v); }
    }
    return out;
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Already linear. It needs an adjacency list.',
      },
      {
        level: 'optimal',
        name: 'Union-find',
        idea: 'Union every road, then link city 1 to each city in a different set.',
        code: java`
import java.io.*;

public class Main {
    static int[] p;
    static int find(int x) {
        while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
        return x;
    }
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        p = new int[n + 1];
        for (int i = 1; i <= n; i++) p[i] = i;
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            p[find(a)] = find(b);
        }
        StringBuilder sb = new StringBuilder();
        int k = 0;
        for (int i = 2; i <= n; i++) {
            if (find(i) != find(1)) {
                p[find(i)] = find(1);
                sb.append(1).append(' ').append(i).append('\n');
                k++;
            }
        }
        System.out.print(k + "\n" + sb);
    }
}`,
        tc: 'O((n + m) α(n))',
        sc: 'O(n)',
        why: 'Near-constant time per union and find.',
        gain: 'No adjacency list to build, and the same structure answers "are these connected?" as roads arrive.',
      },
    ],
    edgeCases: ['Already connected → print 0 and nothing else.', 'Path compression (p[x] = p[p[x]]) keeps the trees flat.'],
    related: ['cses-1676', 'cses-1192', 'cses-1675'],
  },
  {
    id: 'cses-1667',
    gist: 'Computers are linked by cables. Find a route from computer 1 to computer n through the fewest computers, and print it, or IMPOSSIBLE.',
    example: 'links 1–2, 1–3, 1–4, 2–3, 5–4 → 3 computers: 1 4 5',
    intuition:
      'Every link costs the same, so BFS from computer 1 gives the fewest hops. Store each computer\'s parent (who reached it first) and walk back from n.',
    pattern: { name: 'BFS shortest path in an unweighted graph', signals: ['Fewest edges', 'Unweighted, undirected', 'Print the route'] },
    dryRun: {
      input: '5 computers; 1–2, 1–3, 1–4, 2–3, 5–4',
      steps: [
        { note: 'Start at 1.', state: 'queue [1]' },
        { note: 'Visit 2, 3, 4 from 1.', state: 'parent 2,3,4 = 1' },
        { note: 'From 2 and 3: nothing new.', state: 'queue [4]' },
        { note: 'From 4: visit 5.', state: 'parent 5 = 4' },
        { note: 'Walk back 5 → 4 → 1.', state: 'route 1 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DFS for every route',
        idea: 'Try every simple path from 1 to n and keep the shortest.',
        code: java`
void dfs(List<Integer>[] adj, int u, int n, List<Integer> path, boolean[] on, List<Integer>[] best) {
    if (u == n) { if (best[0] == null || path.size() < best[0].size()) best[0] = new ArrayList<>(path); return; }
    for (int v : adj[u]) if (!on[v]) {
        on[v] = true; path.add(v);
        dfs(adj, v, n, path, on, best);
        path.remove(path.size() - 1); on[v] = false;
    }
}`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'There can be exponentially many simple paths.',
      },
      {
        level: 'optimal',
        name: 'BFS with parents',
        idea: 'BFS from 1, then follow parents from n.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        List<Integer>[] adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); adj[b].add(a);
        }
        int[] par = new int[n + 1];
        par[1] = -1;
        int[] q = new int[n];
        int head = 0, tail = 0;
        q[tail++] = 1;
        while (head < tail) {
            int u = q[head++];
            for (int v : adj[u]) if (par[v] == 0) { par[v] = u; q[tail++] = v; }
        }
        if (par[n] == 0) { System.out.println("IMPOSSIBLE"); return; }
        List<Integer> route = new ArrayList<>();
        for (int v = n; v != -1; v = par[v]) route.add(v);
        Collections.reverse(route);
        StringBuilder sb = new StringBuilder().append(route.size()).append('\n');
        for (int i = 0; i < route.size(); i++) sb.append(route.get(i)).append(i + 1 < route.size() ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each computer and link is handled once.',
        gain: 'The first time BFS reaches a node is along a shortest route, so one pass settles every node.',
      },
    ],
    edgeCases: ['Use a sentinel (−1) for the start\'s parent so the walk back stops.', 'The answer counts computers, which is links + 1.'],
    related: ['cses-1193', 'cses-1671', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1668',
    gist: 'Split pupils into two teams so that no two friends share a team. Print each pupil\'s team (1 or 2), or IMPOSSIBLE.',
    example: 'friends 1–2, 1–3, 4–5 → 1 2 2 1 2',
    intuition:
      'Colour a pupil with team 1; then every friend must be team 2, every friend of those must be team 1, and so on. The only way this fails is a friendship between two pupils forced to the same colour, which means an odd cycle.',
    pattern: { name: 'Bipartite check by 2-colouring', signals: ['Split into two groups', 'Neighbours must differ', 'Odd cycle means impossible'] },
    dryRun: {
      input: 'n = 5; 1–2, 1–3, 4–5',
      steps: [
        { note: 'Pupil 1 → team 1.', state: 'team [1, -, -, -, -]' },
        { note: 'Friends 2, 3 → team 2.', state: 'team [1, 2, 2, -, -]' },
        { note: 'Pupil 4 is uncoloured → team 1.', state: 'team [1, 2, 2, 1, -]' },
        { note: 'Friend 5 → team 2.', state: '1 2 2 1 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'Check all 2^n team assignments.',
        code: java`
int[] split(int n, int[][] edges) {
    for (int mask = 0; mask < (1 << n); mask++) {
        boolean ok = true;
        for (int[] e : edges) if ((mask >> (e[0] - 1) & 1) == (mask >> (e[1] - 1) & 1)) { ok = false; break; }
        if (ok) { int[] t = new int[n]; for (int i = 0; i < n; i++) t[i] = (mask >> i & 1) + 1; return t; }
    }
    return null;
}`,
        tc: 'O(2^n · m)',
        sc: 'O(n)',
        why: 'Only works for about 20 pupils.',
      },
      {
        level: 'optimal',
        name: 'BFS 2-colouring',
        idea: 'Colour each new component from any pupil; a friend with the same colour means IMPOSSIBLE.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        List<Integer>[] adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); adj[b].add(a);
        }
        int[] team = new int[n + 1];
        int[] q = new int[n];
        for (int s = 1; s <= n; s++) {
            if (team[s] != 0) continue;
            team[s] = 1;
            int head = 0, tail = 0;
            q[tail++] = s;
            while (head < tail) {
                int u = q[head++];
                for (int v : adj[u]) {
                    if (team[v] == 0) { team[v] = 3 - team[u]; q[tail++] = v; }
                    else if (team[v] == team[u]) { System.out.println("IMPOSSIBLE"); return; }
                }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(team[i]).append(i < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each pupil and friendship is seen once (twice for undirected edges).',
        gain: 'The first pupil\'s colour forces every other colour in its group, so there is nothing to search.',
      },
    ],
    edgeCases: ['The graph may have several groups; start a new colouring from every uncoloured pupil.', '3 − team flips between 1 and 2.'],
    related: ['cses-1669', 'cses-1667', '/t/graphs'],
  },
  {
    id: 'cses-1669',
    gist: 'In an undirected road network, find any round trip: a route that starts and ends in the same city, uses at least two other cities and never repeats a road or city along the way.',
    example: 'roads 1–2, 2–3, 3–1, 3–4 → 4 cities: 3 2 1 3',
    intuition:
      'Run a DFS and remember each city\'s parent. If, from city u, you see an already visited city v that is not u\'s parent, then v is an ancestor of u and the DFS path v → … → u plus the road u–v is a cycle.',
    pattern: { name: 'Cycle detection in an undirected graph (DFS back edge)', signals: ['Find any cycle', 'Undirected graph', 'Must print the cycle'] },
    dryRun: {
      input: 'roads 1–2, 2–3, 3–1, 3–4',
      steps: [
        { note: 'Enter 1.', state: 'path [1]' },
        { note: 'Enter 2 (parent 1).', state: 'path [1, 2]' },
        { note: 'Enter 3 (parent 2).', state: 'path [1, 2, 3]' },
        { note: 'From 3, see 1: visited and not the parent.', state: 'back edge 3–1' },
        { note: 'Walk parents 3 → 2 → 1, then close with 3.', state: '3 2 1 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Remove each road and test',
        idea: 'For each road u–v, remove it and BFS: if u still reaches v, that path plus the road is a cycle.',
        code: java`
// for each edge (u, v):
//   BFS from u ignoring this edge, recording parents
//   if v is reached: print v, ..., u, v from the parents
// O(m · (n + m)) in total`,
        tc: 'O(m · (n + m))',
        sc: 'O(n + m)',
        why: 'One BFS per road is far too slow for 2·10^5 roads.',
      },
      {
        level: 'optimal',
        name: 'Iterative DFS with parents',
        idea: 'Explore with an explicit stack; stop at the first visited non-parent neighbour.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        List<Integer>[] adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); adj[b].add(a);
        }
        int[] par = new int[n + 1], idx = new int[n + 1], stack = new int[n];
        boolean[] seen = new boolean[n + 1];
        for (int s = 1; s <= n; s++) {
            if (seen[s]) continue;
            int top = 0;
            stack[top++] = s;
            seen[s] = true;
            while (top > 0) {
                int u = stack[top - 1];
                if (idx[u] == adj[u].size()) { top--; continue; }
                int v = adj[u].get(idx[u]++);
                if (v == par[u] || par[v] == u) continue;
                if (seen[v]) {
                    List<Integer> cyc = new ArrayList<>();
                    for (int x = u; x != v; x = par[x]) cyc.add(x);
                    cyc.add(v);
                    cyc.add(u);
                    StringBuilder sb = new StringBuilder().append(cyc.size()).append('\n');
                    for (int i = 0; i < cyc.size(); i++) sb.append(cyc.get(i)).append(i + 1 < cyc.size() ? " " : "\n");
                    System.out.print(sb);
                    return;
                }
                seen[v] = true;
                par[v] = u;
                stack[top++] = v;
            }
        }
        System.out.println("IMPOSSIBLE");
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each road is looked at a constant number of times.',
        gain: 'In an undirected DFS every non-tree edge leads to an ancestor, so the first one you meet already gives the cycle.',
      },
    ],
    edgeCases: ['Skip the road back to your own parent, or every road looks like a 2-city cycle.', 'Recursion would overflow at 10^5 cities, hence the explicit stack.'],
    related: ['cses-1678', 'cses-1668', '/t/graphs'],
  },
  {
    id: 'cses-1671',
    gist: 'One-way flights have prices. Find the cheapest price from city 1 to every city.',
    example: 'flights 1→2 (6), 1→3 (2), 3→2 (3), 1→3 (4) → 0 5 2',
    intuition:
      'Prices are never negative, so the closest unfinished city can never be improved later: any other route goes through a city at least as far away. Dijkstra repeatedly finishes the closest city with a min-heap and relaxes its flights.',
    pattern: { name: "Dijkstra's algorithm", signals: ['Single source, weighted edges', 'All weights ≥ 0', 'Shortest distance to every node'] },
    dryRun: {
      input: '1→2 (6), 1→3 (2), 3→2 (3), 1→3 (4)',
      steps: [
        { note: 'dist[1] = 0.', state: 'heap {(0,1)}' },
        { note: 'Finish 1: relax 2 → 6, 3 → 2.', state: 'heap {(2,3), (6,2)}' },
        { note: 'Finish 3: relax 2 → 2 + 3 = 5.', state: 'heap {(5,2), (6,2)}' },
        { note: 'Finish 2 at 5; skip the stale (6,2).', state: 'dist 0 5 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Bellman-Ford',
        idea: 'Relax every flight n − 1 times.',
        code: java`
long[] dist(int n, int[][] e) {
    long[] d = new long[n + 1];
    Arrays.fill(d, Long.MAX_VALUE); d[1] = 0;
    for (int it = 1; it < n; it++)
        for (int[] f : e)
            if (d[f[0]] != Long.MAX_VALUE && d[f[0]] + f[2] < d[f[1]]) d[f[1]] = d[f[0]] + f[2];
    return d;
}`,
        tc: 'O(n · m)',
        sc: 'O(n)',
        why: '10^5 × 2·10^5 is far too slow, though it does handle negative prices.',
      },
      {
        level: 'optimal',
        name: 'Dijkstra with a min-heap',
        idea: 'Pop the closest city; skip stale entries; relax its flights.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        int[] head = new int[n + 1], next = new int[m], to = new int[m];
        long[] w = new long[m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); to[i] = (int) st.nval;
            st.nextToken(); w[i] = (long) st.nval;
            next[i] = head[a]; head[a] = i;
        }
        long[] dist = new long[n + 1];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[1] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        pq.add(new long[]{0, 1});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            int u = (int) top[1];
            if (top[0] > dist[u]) continue;
            for (int e = head[u]; e != -1; e = next[e])
                if (dist[u] + w[e] < dist[to[e]]) {
                    dist[to[e]] = dist[u] + w[e];
                    pq.add(new long[]{dist[to[e]], to[e]});
                }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(dist[i]).append(i < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log m)',
        sc: 'O(n + m)',
        why: 'Each flight can push one heap entry.',
        gain: 'Non-negative prices let you finish each city once, instead of relaxing every flight n times.',
      },
    ],
    edgeCases: ['Skip heap entries whose distance is larger than the current best (stale entries).', 'Distances reach 10^14: use long.', 'Repeated flights between the same cities are allowed.'],
    related: ['cses-1672', 'cses-1195', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1672',
    gist: 'Given two-way roads with lengths and many queries, answer the shortest distance between any two cities (−1 if none). Up to 500 cities.',
    example: 'roads 1–2 (5), 1–3 (9), 2–3 (3); query 1 3 → 8',
    intuition:
      'With only 500 cities but up to 10^5 queries, compute every pair once. Floyd-Warshall asks, for each city k in turn, "is going through k shorter?" After allowing every k, all distances are final.',
    pattern: { name: 'All-pairs shortest paths (Floyd-Warshall)', signals: ['Many queries between arbitrary pairs', 'n ≤ about 500', 'Weights non-negative (negative also fine without negative cycles)'] },
    dryRun: {
      input: 'd[1][2] = 5, d[1][3] = 9, d[2][3] = 3',
      steps: [
        { note: 'k = 1: no improvements.', state: 'd[1][3] = 9' },
        { note: 'k = 2: d[1][3] vs d[1][2] + d[2][3] = 8.', state: 'd[1][3] = 8' },
        { note: 'k = 3, 4: nothing shorter.', state: 'answer for (1, 3) = 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Dijkstra per query',
        idea: 'Run Dijkstra for each query.',
        code: java`
// for each query (a, b): run Dijkstra from a, print dist[b]
// q · (n + m) log m with q = 10^5 and m up to n² / 2 is too slow`,
        tc: 'O(q · m log m)',
        sc: 'O(n + m)',
        why: '10^5 queries over a dense graph.',
      },
      {
        level: 'optimal',
        name: 'Floyd-Warshall once',
        idea: 'd[i][j] = min(d[i][j], d[i][k] + d[k][j]) for every k, then answer each query in O(1).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        st.nextToken(); int q = (int) st.nval;
        final long INF = Long.MAX_VALUE / 4;
        long[][] d = new long[n + 1][n + 1];
        for (long[] row : d) Arrays.fill(row, INF);
        for (int i = 1; i <= n; i++) d[i][i] = 0;
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            st.nextToken(); long c = (long) st.nval;
            if (c < d[a][b]) { d[a][b] = c; d[b][a] = c; }
        }
        for (int k = 1; k <= n; k++)
            for (int i = 1; i <= n; i++) {
                if (d[i][k] == INF) continue;
                for (int j = 1; j <= n; j++)
                    if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
            }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            sb.append(d[a][b] == INF ? -1 : d[a][b]).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n³ + q)',
        sc: 'O(n²)',
        why: '1.25·10^8 simple updates, then constant-time answers.',
        gain: 'All the work happens once; each query is a table lookup.',
      },
    ],
    edgeCases: ['Keep only the cheapest of several roads between the same pair.', 'k must be the outer loop.', 'Use an INF small enough that INF + INF does not overflow.'],
    related: ['cses-1671', 'cses-1667', '/t/graphs'],
  },
  {
    id: 'cses-1679',
    gist: 'Some courses must come before others. Print an order to take all courses, or IMPOSSIBLE if the requirements loop.',
    example: '1 before 2, 3 before 1, 4 before 5 → 3 4 1 5 2',
    intuition:
      'A course with no unmet requirement can be taken now. Taking it may free other courses. Keep a queue of free courses (Kahn\'s algorithm); if some courses are never freed, there is a cycle.',
    pattern: { name: 'Topological sort (Kahn\'s algorithm)', signals: ['"A must come before B"', 'Order all items', 'Detect a loop of requirements'] },
    dryRun: {
      input: 'n = 5; 1→2, 3→1, 4→5',
      steps: [
        { note: 'In-degrees: 1:1, 2:1, 5:1.', state: 'queue [3, 4]' },
        { note: 'Take 3: course 1 is now free.', state: 'order [3], queue [4, 1]' },
        { note: 'Take 4: course 5 is free.', state: 'order [3, 4], queue [1, 5]' },
        { note: 'Take 1: course 2 is free.', state: 'order [3, 4, 1], queue [5, 2]' },
        { note: 'Take 5, then 2.', state: '3 4 1 5 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Repeatedly scan for a free course',
        idea: 'Each round, scan all courses for one whose requirements are all taken.',
        code: java`
List<Integer> order(int n, List<Integer>[] need) {
    boolean[] done = new boolean[n + 1];
    List<Integer> out = new ArrayList<>();
    for (int round = 0; round < n; round++) {
        int pick = -1;
        for (int c = 1; c <= n && pick < 0; c++)
            if (!done[c] && need[c].stream().allMatch(p -> done[p])) pick = c;
        if (pick < 0) return null;
        done[pick] = true; out.add(pick);
    }
    return out;
}`,
        tc: 'O(n · (n + m))',
        sc: 'O(n + m)',
        why: 'Each round rescans everything.',
      },
      {
        level: 'optimal',
        name: "Kahn's algorithm",
        idea: 'Queue courses with in-degree 0; taking one lowers its successors\' in-degrees.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        List<Integer>[] adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        int[] indeg = new int[n + 1];
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); indeg[b]++;
        }
        int[] q = new int[n];
        int head = 0, tail = 0;
        for (int i = 1; i <= n; i++) if (indeg[i] == 0) q[tail++] = i;
        while (head < tail) {
            int u = q[head++];
            for (int v : adj[u]) if (--indeg[v] == 0) q[tail++] = v;
        }
        if (tail < n) { System.out.println("IMPOSSIBLE"); return; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(q[i]).append(i + 1 < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each course and requirement is handled once.',
        gain: 'In-degree counters tell you the moment a course becomes free, so no rescanning.',
      },
    ],
    edgeCases: ['If fewer than n courses come out, the leftovers form a cycle.', 'The queue array itself is the answer order.'],
    related: ['cses-1680', 'cses-1681', 'cses-1678'],
  },
  {
    id: 'cses-1680',
    gist: 'One-way flights form a graph with no cycles. Find a route from city 1 to city n that visits as many cities as possible, and print it, or IMPOSSIBLE.',
    example: '1→2, 2→5, 1→3, 3→4, 4→5 → 4 cities: 1 3 4 5',
    intuition:
      'Longest path is hard in general but easy on a DAG: process cities in topological order, so every flight into a city is settled before you leave it. best[v] = max best[u] + 1 over flights u → v, starting only from city 1.',
    pattern: { name: 'DP on a DAG in topological order', signals: ['No cycles (stated or implied)', 'Longest / count / best over paths', 'Need the path too'] },
    dryRun: {
      input: '1→2, 2→5, 1→3, 3→4, 4→5',
      steps: [
        { note: 'Topological order: 1 2 3 4 5.', state: 'best[1] = 1, others unreachable' },
        { note: 'From 1: best[2] = 2, best[3] = 2.', state: 'parent 2,3 = 1' },
        { note: 'From 2: best[5] = 3.', state: 'parent 5 = 2' },
        { note: 'From 3: best[4] = 3. From 4: best[5] = 4.', state: 'parent 5 = 4' },
        { note: 'Walk back 5 → 4 → 3 → 1.', state: '1 3 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every route',
        idea: 'DFS every path from 1 to n and keep the longest.',
        code: java`
int longest(List<Integer>[] adj, int u, int n) {
    if (u == n) return 1;
    int best = -1;
    for (int v : adj[u]) {
        int r = longest(adj, v, n);
        if (r > 0) best = Math.max(best, r + 1);
    }
    return best;
}`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Paths through the same city are recomputed.',
      },
      {
        level: 'optimal',
        name: 'Kahn order + DP with parents',
        idea: 'Compute a topological order, then relax best[] along it.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        List<Integer>[] adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        int[] indeg = new int[n + 1];
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); indeg[b]++;
        }
        int[] order = new int[n];
        int head = 0, tail = 0;
        for (int i = 1; i <= n; i++) if (indeg[i] == 0) order[tail++] = i;
        while (head < tail) for (int v : adj[order[head++]]) if (--indeg[v] == 0) order[tail++] = v;
        int[] best = new int[n + 1], par = new int[n + 1];
        best[1] = 1;
        for (int i = 0; i < n; i++) {
            int u = order[i];
            if (best[u] == 0) continue;
            for (int v : adj[u]) if (best[u] + 1 > best[v]) { best[v] = best[u] + 1; par[v] = u; }
        }
        if (best[n] == 0) { System.out.println("IMPOSSIBLE"); return; }
        int[] path = new int[best[n]];
        for (int v = n, k = best[n] - 1; k >= 0; v = par[v], k--) path[k] = v;
        StringBuilder sb = new StringBuilder().append(best[n]).append('\n');
        for (int i = 0; i < path.length; i++) sb.append(path[i]).append(i + 1 < path.length ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'One topological sort and one pass over the flights.',
        gain: 'Topological order guarantees each city\'s best value is final before it is used, so each city is solved once.',
      },
    ],
    edgeCases: ['Ignore cities that city 1 cannot reach (best = 0), or routes may start elsewhere.', 'Count cities, not flights.'],
    related: ['cses-1679', 'cses-1681', '/t/dynamic-programming'],
  },
  {
    id: 'cses-1675',
    gist: 'Each road has a repair cost. Repair a set of roads so every city is connected, as cheaply as possible, or say IMPOSSIBLE.',
    example: '5 cities, 6 roads → 14',
    intuition:
      'Take roads from cheapest to most expensive, and keep a road only if it joins two cities that are not yet connected. A cheaper road that closes a loop is useless, and a road that bridges two groups is always safe to take at its cost (the cut property). That is Kruskal\'s algorithm.',
    pattern: { name: "Minimum spanning tree (Kruskal + DSU)", signals: ['Connect all nodes', 'Minimise total edge weight', 'Undirected weighted graph'] },
    dryRun: {
      input: '1–2 (3), 2–3 (5), 2–4 (2), 3–4 (8), 5–1 (7), 5–4 (4)',
      steps: [
        { note: 'Sort: 2–4 (2), 1–2 (3), 5–4 (4), 2–3 (5), 5–1 (7), 3–4 (8).', state: 'cost 0' },
        { note: 'Take 2–4, 1–2, 5–4.', state: 'cost 9, groups {1,2,4,5}, {3}' },
        { note: 'Take 2–3.', state: 'cost 14, all connected' },
        { note: 'Skip 5–1 and 3–4: same group.', state: 'answer 14' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Prim with an adjacency matrix',
        idea: 'Grow one tree, each step scanning all cities for the cheapest connection.',
        code: java`
long prim(long[][] w, int n) {
    long[] best = new long[n + 1];
    boolean[] in = new boolean[n + 1];
    Arrays.fill(best, Long.MAX_VALUE); best[1] = 0;
    long cost = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int v = 1; v <= n; v++) if (!in[v] && (u < 0 || best[v] < best[u])) u = v;
        if (best[u] == Long.MAX_VALUE) return -1;
        in[u] = true; cost += best[u];
        for (int v = 1; v <= n; v++) if (w[u][v] > 0) best[v] = Math.min(best[v], w[u][v]);
    }
    return cost;
}`,
        tc: 'O(n²)',
        sc: 'O(n²)',
        why: 'A 10^5 × 10^5 matrix does not fit in memory.',
      },
      {
        level: 'optimal',
        name: 'Kruskal with union-find',
        idea: 'Sort roads by cost; take a road when its ends are in different sets.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int[] p;
    static int find(int x) {
        while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
        return x;
    }
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        int[][] e = new int[m][];
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            st.nextToken(); int c = (int) st.nval;
            e[i] = new int[]{c, a, b};
        }
        Arrays.sort(e, (x, y) -> Integer.compare(x[0], y[0]));
        p = new int[n + 1];
        for (int i = 1; i <= n; i++) p[i] = i;
        long cost = 0;
        int used = 0;
        for (int[] r : e) {
            int a = find(r[1]), b = find(r[2]);
            if (a == b) continue;
            p[a] = b;
            cost += r[0];
            used++;
        }
        System.out.println(used == n - 1 ? String.valueOf(cost) : "IMPOSSIBLE");
    }
}`,
        tc: 'O(m log m)',
        sc: 'O(n + m)',
        why: 'Sorting dominates; DSU work is nearly constant per road.',
        gain: 'Sorting once plus DSU avoids the n² scan and works on sparse graphs.',
      },
    ],
    edgeCases: ['If fewer than n − 1 roads are taken, the graph is disconnected: IMPOSSIBLE.', 'The total can exceed int: use long.'],
    related: ['cses-1666', 'cses-1676', '/t/greedy'],
  },
  {
    id: 'cses-1676',
    gist: 'Roads are built one at a time. After each, print the number of connected groups of cities and the size of the largest group.',
    example: 'n = 5; roads 1–2, 1–3, 4–5 → (4, 2), (3, 3), (2, 3)',
    intuition:
      'Each road either joins two different groups (count drops by one, sizes add up) or lands inside one group (nothing changes). Union-find with group sizes answers each step in nearly constant time, and the largest size only ever grows.',
    pattern: { name: 'Online connectivity with DSU + sizes', signals: ['Edges added over time', 'Ask about components after each', 'No deletions'] },
    dryRun: {
      input: 'n = 5; 1–2, 1–3, 4–5',
      steps: [
        { note: 'Start.', state: '5 groups, largest 1' },
        { note: '1–2 joins two groups.', state: '4 groups, largest 2' },
        { note: '1–3 joins {1,2} and {3}.', state: '3 groups, largest 3' },
        { note: '4–5 joins two singletons.', state: '2 groups, largest 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS after every road',
        idea: 'Rebuild the components from scratch after each addition.',
        code: java`
// after adding road i:
//   run BFS over all cities to count components and the largest size
// O(m · (n + m)) in total`,
        tc: 'O(m · (n + m))',
        sc: 'O(n + m)',
        why: 'm = 10^5 rebuilds of a 10^5-node graph.',
      },
      {
        level: 'optimal',
        name: 'Union by size',
        idea: 'Attach the smaller tree under the larger; update count and maximum on each real union.',
        code: java`
import java.io.*;

public class Main {
    static int[] p, sz;
    static int find(int x) {
        while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
        return x;
    }
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int m = (int) st.nval;
        p = new int[n + 1]; sz = new int[n + 1];
        for (int i = 1; i <= n; i++) { p[i] = i; sz[i] = 1; }
        int groups = n, largest = 1;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) {
            st.nextToken(); int a = find((int) st.nval);
            st.nextToken(); int b = find((int) st.nval);
            if (a != b) {
                if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
                p[b] = a;
                sz[a] += sz[b];
                groups--;
                largest = Math.max(largest, sz[a]);
            }
            sb.append(groups).append(' ').append(largest).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(m α(n))',
        sc: 'O(n)',
        why: 'Near-constant work per road.',
        gain: 'Each road touches only the two groups it joins instead of the whole graph.',
      },
    ],
    edgeCases: ['A road inside an existing group changes nothing, but you still print a line.', 'The largest group never shrinks, so a running max is enough.'],
    related: ['cses-1666', 'cses-1675', '/t/graphs'],
  },
];
