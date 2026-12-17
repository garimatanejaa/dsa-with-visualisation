import { java } from '../../content/util';
import type { Lesson } from './types';

const DINIC = java`
    static int[] eto, enext, ehead, level, it;
    static long[] ecap;
    static int ec;

    static void init(int n, int edges) {
        eto = new int[2 * edges]; enext = new int[2 * edges]; ecap = new long[2 * edges];
        ehead = new int[n + 1]; level = new int[n + 1]; it = new int[n + 1];
        Arrays.fill(ehead, -1);
        ec = 0;
    }

    // edge u→v with capacity c; its partner v→u starts with capacity rc
    static void addEdge(int u, int v, long c, long rc) {
        eto[ec] = v; ecap[ec] = c; enext[ec] = ehead[u]; ehead[u] = ec++;
        eto[ec] = u; ecap[ec] = rc; enext[ec] = ehead[v]; ehead[v] = ec++;
    }

    static boolean bfs(int s, int t, int n) {
        Arrays.fill(level, -1);
        int[] queue = new int[n + 1];
        int qh = 0, qt = 0;
        level[s] = 0;
        queue[qt++] = s;
        while (qh < qt) {
            int u = queue[qh++];
            for (int e = ehead[u]; e != -1; e = enext[e])
                if (ecap[e] > 0 && level[eto[e]] < 0) { level[eto[e]] = level[u] + 1; queue[qt++] = eto[e]; }
        }
        return level[t] >= 0;
    }

    static long dfs(int u, int t, long f) {
        if (u == t) return f;
        for (; it[u] != -1; it[u] = enext[it[u]]) {
            int e = it[u], v = eto[e];
            if (ecap[e] > 0 && level[v] == level[u] + 1) {
                long got = dfs(v, t, Math.min(f, ecap[e]));
                if (got > 0) { ecap[e] -= got; ecap[e ^ 1] += got; return got; }
            }
        }
        return 0;
    }

    static long maxFlow(int s, int t, int n) {
        long flow = 0;
        while (bfs(s, t, n)) {
            for (int v = 1; v <= n; v++) it[v] = ehead[v];
            long f;
            while ((f = dfs(s, t, Long.MAX_VALUE)) > 0) flow += f;
        }
        return flow;
    }`;

export const GRAPH_E: Lesson[] = [
  {
    id: 'cses-1690',
    gist: 'Count routes from city 1 to city n along one-way flights that visit every city exactly once, modulo 10^9 + 7.',
    example: 'the sample → 2 routes: 1 2 3 4 and 1 3 2 4',
    intuition:
      'With n ≤ 20, the set of cities already visited fits in a 20-bit mask. What matters for the future is only that set and the city you are standing on, not the order you visited them in. So ways[mask][v] counts routes from city 1 that visited exactly the cities in mask and stand on v. Each state is reached by dropping v from the mask and arriving from one of its incoming flights.',
    pattern: { name: 'Bitmask DP over subsets (Hamiltonian paths)', signals: ['Visit every node exactly once', 'n around 20', 'Only the visited set and current node matter'] },
    dryRun: {
      input: 'flights 1→2, 1→3, 2→3, 3→2, 2→4, 3→4',
      steps: [
        { note: 'Start: ways[{1}][1] = 1.', state: '1 state' },
        { note: '{1,2} at 2: from 1, 1 way. {1,3} at 3: from 1, 1 way.', state: '2 states' },
        { note: '{1,2,3} at 3: from 2 (1 way). At 2: from 3 (1 way).', state: '2 states' },
        { note: '{1,2,3,4} at 4: from 2 (1) + from 3 (1).', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every order of the middle cities',
        idea: 'Permute cities 2..n−1 and check every consecutive pair has a flight.',
        code: java`
// For each permutation of cities 2..n-1:
//   route = 1, perm..., n; multiply the flight counts between neighbours.
// (n - 2)! permutations: 18! is about 6 · 10^15.`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Factorial growth: hopeless past about 11 cities.',
      },
      {
        level: 'better',
        name: 'Backtracking DFS',
        idea: 'Walk flights from city 1, never revisiting, and count arrivals at n with everything visited.',
        code: java`
static long go(int u, int mask) {
    if (mask == full) return u == n - 1 ? 1 : 0;
    long total = 0;
    for (int v : out[u]) if ((mask >> v & 1) == 0) total += go(v, mask | 1 << v);
    return total % MOD;
}`,
        tc: 'O(n!) in the worst case',
        sc: 'O(n)',
        why: 'Dead ends are pruned, but a dense graph still explores every order.',
        gain: 'Only real flight sequences are explored.',
      },
      {
        level: 'optimal',
        name: 'ways[mask][v] over subsets',
        idea: 'Pull from incoming flights of v; only masks that contain city 1 matter, and city n only in the full mask.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final int MOD = 1_000_000_007;

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[][] cnt = new int[n][n];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken()) - 1, b = Integer.parseInt(st.nextToken()) - 1;
            cnt[a][b]++;
        }
        int full = (1 << n) - 1, last = 1 << (n - 1);
        int[] ways = new int[(1 << n) * n];
        ways[1 * n + 0] = 1;
        for (int mask = 3; mask <= full; mask += 2) {
            if ((mask & last) != 0 && mask != full) continue;
            for (int v = 1; v < n; v++) {
                if ((mask >> v & 1) == 0) continue;
                int prev = mask ^ (1 << v);
                long sum = 0;
                for (int u = 0; u < n; u++)
                    if (cnt[u][v] != 0 && (prev >> u & 1) == 1)
                        sum += (long) ways[prev * n + u] * cnt[u][v] % MOD;
                ways[mask * n + v] = (int) (sum % MOD);
            }
        }
        System.out.println(ways[full * n + n - 1]);
    }
}`,
        tc: 'O(2^n · n²)',
        sc: 'O(2^n · n)',
        why: 'About 2^19 useful masks × 20 × 20 steps; city n is skipped in every partial mask, which removes dead states.',
        gain: 'From n! orders to 2^n subsets: the order inside a subset no longer matters.',
      },
    ],
    edgeCases: ['n = 2: one route if a flight 1→2 exists', 'Repeated identical flights count as separate routes', 'Flights into city 1 are never used'],
    related: ['cses-1653', 'cses-1681', '/t/dynamic-programming', '/t/graphs'],
  },
  {
    id: 'cses-1689',
    gist: 'Starting from a given square, move a chess knight so it visits all 64 squares exactly once, and print the move number on each square.',
    example: 'start at column 2, row 1 → a full 8 × 8 numbering',
    intuition:
      'Plain backtracking gets lost: it fills the open middle of the board and strands corner squares that later have no way in. Warnsdorff’s rule fixes the order: always jump to the square with the fewest onward moves. Squares with few exits get used while they still have one. Keep backtracking as a safety net, but with this order it almost never needs to undo anything.',
    pattern: { name: 'Backtracking with a “most constrained first” order', signals: ['Visit every cell once', 'Huge search tree', 'Some choices are clearly riskier than others'] },
    dryRun: {
      input: 'start at column 2, row 1',
      steps: [
        { note: 'Mark the start as move 1. List the knight moves from it.', state: '3 candidates' },
        { note: 'Count onward moves from each candidate and jump to the smallest.', state: 'move 2 placed' },
        { note: 'Repeat. Corners and edges get used early because they have few exits.', state: '…' },
        { note: 'All 64 squares numbered without a dead end.', state: 'tour found' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Backtracking in a fixed move order',
        idea: 'Try the 8 knight moves in the same order everywhere and undo on dead ends.',
        code: java`
static boolean go(int r, int c, int step) {
    board[r][c] = step;
    if (step == 64) return true;
    for (int k = 0; k < 8; k++) {
        int nr = r + DR[k], nc = c + DC[k];
        if (free(nr, nc) && go(nr, nc, step + 1)) return true;
    }
    board[r][c] = 0;
    return false;
}`,
        tc: 'Exponential (up to 8^64)',
        sc: 'O(64)',
        why: 'From many starts it runs for hours before finding a tour.',
      },
      {
        level: 'optimal',
        name: 'Warnsdorff ordering with backtracking',
        idea: 'Sort candidate squares by onward-move count (ties by move order) and recurse.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final int[] DR = { -2, -1, 1, 2, 2, 1, -1, -2 };
    static final int[] DC = { 1, 2, 2, 1, -1, -2, -2, -1 };
    static int[][] board = new int[8][8];

    static boolean free(int r, int c) {
        return r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] == 0;
    }

    static int exits(int r, int c) {
        int k = 0;
        for (int d = 0; d < 8; d++) if (free(r + DR[d], c + DC[d])) k++;
        return k;
    }

    static boolean go(int r, int c, int step) {
        board[r][c] = step;
        if (step == 64) return true;
        int[] cand = new int[8], key = new int[8];
        int cnt = 0;
        for (int d = 0; d < 8; d++) {
            int nr = r + DR[d], nc = c + DC[d];
            if (!free(nr, nc)) continue;
            int e = exits(nr, nc), j = cnt++;
            while (j > 0 && key[j - 1] > e) { cand[j] = cand[j - 1]; key[j] = key[j - 1]; j--; }
            cand[j] = d;
            key[j] = e;
        }
        for (int i = 0; i < cnt; i++)
            if (go(r + DR[cand[i]], c + DC[cand[i]], step + 1)) return true;
        board[r][c] = 0;
        return false;
    }

    public static void main(String[] args) throws IOException {
        StringTokenizer st = new StringTokenizer(new BufferedReader(new InputStreamReader(System.in)).readLine());
        int x = Integer.parseInt(st.nextToken()), y = Integer.parseInt(st.nextToken());
        go(y - 1, x - 1, 1);
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < 8; r++)
            for (int c = 0; c < 8; c++) sb.append(board[r][c]).append(c == 7 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'About 64 · 8 steps in practice',
        sc: 'O(64)',
        why: 'The heuristic picks the right square almost every time, so backtracking rarely triggers.',
        gain: 'Same search, but in an order that avoids stranding squares.',
      },
    ],
    edgeCases: ['x is the column and y the row', 'Starting in a corner works too', 'Any valid tour is accepted, so yours may differ from the sample'],
    related: ['cses-1625', 'cses-1690', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-1694',
    gist: 'Directed connections have speed limits. Find the most data per second that can flow from computer 1 to computer n.',
    example: 'the sample → 6',
    intuition:
      'This is maximum flow. Keep pushing data along any route from 1 to n that still has spare capacity, and record that each push can be partly taken back later with a reverse edge. When no route with spare capacity is left, the flow is maximal. Dinic’s algorithm finds routes in batches: a BFS sorts computers into levels by distance, and a DFS pushes flow only along edges that go exactly one level deeper.',
    pattern: { name: 'Maximum flow (Dinic)', signals: ['Capacities on directed edges', 'Most total amount from a source to a sink', 'Splitting flow over many routes is allowed'] },
    dryRun: {
      input: '1→2 (3), 2→4 (2), 1→3 (4), 3→4 (5), 4→1 (3)',
      steps: [
        { note: 'Levels: 1 at 0; 2 and 3 at 1; 4 at 2.', state: 'level graph' },
        { note: 'Push 2 along 1→2→4 (limited by 2→4).', state: 'flow 2' },
        { note: 'Push 4 along 1→3→4 (limited by 1→3).', state: 'flow 6' },
        { note: 'No route with spare capacity is left.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Ford–Fulkerson with any DFS route',
        idea: 'Find any augmenting route with DFS and push its bottleneck; repeat.',
        code: java`
// while (there is a route with spare capacity, found by DFS)
//     push its bottleneck and add the reverse capacity
// With capacities up to 10^9, the number of pushes can be huge.`,
        tc: 'O(m · maxflow)',
        sc: 'O(n + m)',
        why: 'Each push can be as small as 1 unit when capacities are huge.',
      },
      {
        level: 'better',
        name: 'Edmonds–Karp',
        idea: 'Always push along the shortest route, found with BFS.',
        code: java`
// while (BFS finds a shortest route with spare capacity)
//     push its bottleneck
// At most O(n · m) pushes, each O(m).`,
        tc: 'O(n · m²)',
        sc: 'O(n + m)',
        why: 'Fine for these limits, but it finds only one route per BFS.',
        gain: 'The number of pushes no longer depends on the capacities.',
      },
      {
        level: 'optimal',
        name: 'Dinic: level graph plus blocking flows',
        idea: 'BFS levels, then DFS pushes with per-node edge pointers until the level graph is blocked.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${DINIC}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        init(n, m);
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
            addEdge(a, b, Long.parseLong(st.nextToken()), 0);
        }
        System.out.println(maxFlow(1, n, n));
    }
}`,
        tc: 'O(n² · m)',
        sc: 'O(n + m)',
        why: 'Each phase raises the distance from source to sink, so there are at most n phases, and the pointers stop edges being retried.',
        gain: 'Many routes per BFS instead of one.',
      },
    ],
    edgeCases: ['Totals reach 10^12: use long', 'Edges into computer 1 or out of n add nothing', 'Parallel connections just add their capacities'],
    related: ['cses-1695', 'cses-1696', 'cses-1711', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1695',
    gist: 'Close as few two-way streets as possible so that crossing 1 can’t reach crossing n, and list them.',
    example: 'the sample → 2 streets: 3 4 and 1 4',
    intuition:
      'The fewest streets you must cut equals the most routes from 1 to n that share no street (max-flow min-cut). Give every street capacity 1 in both directions and run max flow. Afterwards, the crossings still reachable from 1 through edges with spare capacity form one side of the cut. Every street with exactly one end on that side is saturated, and closing exactly those streets separates 1 from n.',
    pattern: { name: 'Minimum cut from the residual graph', signals: ['Fewest edges to remove to disconnect two nodes', 'Need the actual edges, not just the count', 'Max-flow min-cut'] },
    dryRun: {
      input: 'streets 1-2, 1-3, 2-3, 3-4, 1-4',
      steps: [
        { note: 'Max flow from 1 to 4 with unit streets: 1-4 and 1-3-4.', state: 'flow 2' },
        { note: 'Residual BFS from 1 reaches 1, 2, 3, but not 4.', state: 'side {1, 2, 3}' },
        { note: 'Streets crossing the side: 3-4 and 1-4.', state: '2 / 3 4 / 1 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of streets',
        idea: 'For k = 0, 1, 2, …, try every k-subset and check whether 1 and n get separated.',
        code: java`
// for k in 0..m: for each subset of k streets:
//     remove them, BFS from 1, stop if n is unreachable.
// Subsets grow like C(m, k).`,
        tc: 'O(2^m · (n + m))',
        sc: 'O(n + m)',
        why: 'With 1000 streets, the subsets are far too many.',
      },
      {
        level: 'optimal',
        name: 'Unit-capacity max flow, then the residual side',
        idea: 'Each street is one edge pair with capacity 1 both ways; after Dinic, print streets that cross the reachable side.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${DINIC}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        init(n, m);
        int[] a = new int[m], b = new int[m];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            a[i] = Integer.parseInt(st.nextToken());
            b[i] = Integer.parseInt(st.nextToken());
            addEdge(a[i], b[i], 1, 1);
        }
        long k = maxFlow(1, n, n);
        bfs(1, n, n);
        StringBuilder sb = new StringBuilder().append(k).append('\n');
        for (int i = 0; i < m; i++)
            if ((level[a[i]] >= 0) != (level[b[i]] >= 0)) sb.append(a[i]).append(' ').append(b[i]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n² · m)',
        sc: 'O(n + m)',
        why: 'The final BFS marks exactly the source side of a minimum cut, so the crossing streets number exactly k.',
        gain: 'From trying subsets to one flow computation.',
      },
    ],
    edgeCases: ['A direct street 1-n is always in the cut', 'Streets are two-way: one edge pair with capacity 1 each way is enough', 'Any minimum set is accepted'],
    related: ['cses-1694', 'cses-1711', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1696',
    gist: 'Pair boys and girls who are willing to dance together, using each person at most once, and make as many pairs as possible.',
    example: 'the sample → 2 pairs, for example 1-2 and 2-1',
    intuition:
      'Go through the boys one by one and try to give each a partner. If a girl he likes is free, take her. If she is taken, ask her current partner to move to another girl he likes, who may in turn displace someone else. That chain of moves is an augmenting path, and following it always adds one pair. When no chain exists for any boy, the matching is maximum (Berge’s theorem).',
    pattern: { name: 'Bipartite matching with augmenting paths (Kuhn)', signals: ['Two groups, pairs only across groups', 'Each person used at most once', 'Maximise the number of pairs'] },
    dryRun: {
      input: 'pairs 1-1, 1-2, 2-1, 3-1',
      steps: [
        { note: 'Boy 1 takes girl 1.', state: '1-1' },
        { note: 'Boy 2 wants girl 1. Ask boy 1 to move: he takes girl 2.', state: '1-2, 2-1' },
        { note: 'Boy 3 wants girl 1. Boy 2 has no other girl, so no chain.', state: 'still 2 pairs' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every subset of pairs',
        idea: 'Check every subset of the k possible pairs for clashes.',
        code: java`
// for each subset of the k pairs: if no boy or girl repeats, keep the biggest.
// 2^k subsets.`,
        tc: 'O(2^k · k)',
        sc: 'O(k)',
        why: 'k goes up to 1000.',
      },
      {
        level: 'better',
        name: 'Max flow through a source and a sink',
        idea: 'Source → boy (1), boy → girl (1), girl → sink (1), then max flow.',
        code: java`
// Add a source joined to every boy and every girl joined to a sink,
// all with capacity 1. The max flow is the answer; saturated boy→girl edges are the pairs.`,
        tc: 'O(√V · E) with Dinic',
        sc: 'O(V + E)',
        why: 'Correct and fast, but heavier to write than needed.',
        gain: 'Polynomial: matching becomes a flow problem.',
      },
      {
        level: 'optimal',
        name: 'Kuhn’s augmenting paths',
        idea: 'For each boy, DFS for a free girl, re-routing matched boys along the way.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static List<Integer>[] likes;
    static int[] girlOf, boyOf;
    static boolean[] seen;

    static boolean tryBoy(int b) {
        for (int g : likes[b]) {
            if (seen[g]) continue;
            seen[g] = true;
            if (boyOf[g] == 0 || tryBoy(boyOf[g])) { boyOf[g] = b; girlOf[b] = g; return true; }
        }
        return false;
    }

    @SuppressWarnings("unchecked")
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        likes = new List[n + 1];
        for (int i = 1; i <= n; i++) likes[i] = new ArrayList<>();
        for (int i = 0; i < k; i++) {
            st = new StringTokenizer(br.readLine());
            likes[Integer.parseInt(st.nextToken())].add(Integer.parseInt(st.nextToken()));
        }
        girlOf = new int[n + 1];
        boyOf = new int[m + 1];
        int pairs = 0;
        for (int b = 1; b <= n; b++) {
            seen = new boolean[m + 1];
            if (tryBoy(b)) pairs++;
        }
        StringBuilder sb = new StringBuilder().append(pairs).append('\n');
        for (int b = 1; b <= n; b++) if (girlOf[b] != 0) sb.append(b).append(' ').append(girlOf[b]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n · k)',
        sc: 'O(n + m + k)',
        why: 'Each boy runs one DFS over at most k edges; 500 × 1000 is tiny. For bigger inputs, Hopcroft–Karp brings this to O(√n · k).',
        gain: 'The same augmenting idea as flow, without building a network.',
      },
    ],
    edgeCases: ['A boy who likes nobody stays single', 'Duplicate pairs in the input are harmless', 'Any maximum set of pairs is accepted'],
    related: ['cses-1694', 'cses-1711', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1711',
    gist: 'Every day you go from room 1 to room n, and no teleporter can be used twice over the whole game. Find the most days and the route for each.',
    example: 'the sample → 2 days: 1 2 6 and 1 3 4 6',
    intuition:
      'Routes that share no teleporter are edge-disjoint paths, and their maximum number is a max flow with capacity 1 on every teleporter. Push one unit at a time along a BFS route in the residual graph; a later route may cancel an earlier choice through a reverse edge. Once the flow is maximal, each used teleporter carries one unit. Walk from room 1 along unused-so-far teleporters that carry flow to read off each route.',
    pattern: { name: 'Edge-disjoint paths via unit max flow, then path decomposition', signals: ['Each edge used at most once overall', 'Most routes from s to t', 'Must print the routes'] },
    dryRun: {
      input: '1→2, 1→3, 2→6, 3→4, 3→5, 4→6, 5→6',
      steps: [
        { note: 'BFS route 1 → 2 → 6: flow 1.', state: 'flow 1' },
        { note: 'BFS route 1 → 3 → 4 → 6: flow 2.', state: 'flow 2' },
        { note: 'Room 1 has no spare teleporter left, so stop.', state: 'max 2' },
        { note: 'Walk used teleporters from 1 twice to print the two routes.', state: '1 2 6 / 1 3 4 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Greedy shortest routes without undo',
        idea: 'Repeatedly take any route and delete its teleporters.',
        code: java`
// while (BFS finds a route from 1 to n): print it, delete its edges.
// A bad first route can block two good ones, so this can be wrong.`,
        tc: 'O(k · m)',
        sc: 'O(n + m)',
        why: 'Fast but not always maximal: it never reconsiders an earlier route.',
      },
      {
        level: 'optimal',
        name: 'Unit-capacity augmenting paths, then decomposition',
        idea: 'Edmonds–Karp style BFS augmentation with reverse edges; then follow flow-carrying teleporters from room 1.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    @SuppressWarnings("unchecked")
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] to = new int[2 * m], cap = new int[2 * m];
        List<Integer>[] adj = new List[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
            to[2 * i] = b; cap[2 * i] = 1; adj[a].add(2 * i);
            to[2 * i + 1] = a; cap[2 * i + 1] = 0; adj[b].add(2 * i + 1);
        }
        int k = 0;
        int[] parEdge = new int[n + 1], queue = new int[n];
        while (true) {
            Arrays.fill(parEdge, -1);
            parEdge[1] = -2;
            int qh = 0, qt = 0;
            queue[qt++] = 1;
            while (qh < qt && parEdge[n] == -1) {
                int u = queue[qh++];
                for (int e : adj[u])
                    if (cap[e] > 0 && parEdge[to[e]] == -1) { parEdge[to[e]] = e; queue[qt++] = to[e]; }
            }
            if (parEdge[n] == -1) break;
            for (int v = n; v != 1; v = to[parEdge[v] ^ 1]) { cap[parEdge[v]]--; cap[parEdge[v] ^ 1]++; }
            k++;
        }
        boolean[] taken = new boolean[m];
        StringBuilder sb = new StringBuilder().append(k).append('\n');
        for (int d = 0; d < k; d++) {
            List<Integer> route = new ArrayList<>();
            route.add(1);
            int cur = 1;
            while (cur != n) {
                for (int e : adj[cur])
                    if (e % 2 == 0 && cap[e] == 0 && !taken[e / 2]) { taken[e / 2] = true; cur = to[e]; break; }
                route.add(cur);
            }
            sb.append(route.size()).append('\n');
            for (int i = 0; i < route.size(); i++) sb.append(route.get(i)).append(i + 1 == route.size() ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(k · (n + m)), k ≤ n',
        sc: 'O(n + m)',
        why: 'Each BFS adds one route; reverse edges let a later route undo a bad earlier choice.',
        gain: 'Always maximal, unlike greedy deletion.',
      },
    ],
    edgeCases: ['No route at all: print 0', 'A route may pass the same room twice, as long as no teleporter repeats', 'Any valid set of routes is accepted'],
    related: ['cses-1694', 'cses-1695', 'cses-1696', '/t/graphs'],
    viz: 'graph',
  },
];
