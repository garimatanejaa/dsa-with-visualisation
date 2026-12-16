import type { Topic } from '../lib/types';
import { java } from './util';

export const graphs: Topic = {
  slug: 'graphs',
  title: 'Graphs',
  mono: 'Gr',
  hue: 200,
  short: 'BFS, DFS, topological sort and Dijkstra on adjacency lists and grids.',
  viz: 'graph',
  concept: {
    idea:
      'A graph is nodes plus edges. Store it as an adjacency list, then pick the traversal: BFS for shortest paths in unweighted graphs and level-by-level spread, DFS for connectivity, cycles and ordering, Dijkstra for shortest paths with non-negative weights. Grids are graphs too: each cell connects to its four neighbours.',
    when: [
      'Relationships, networks, dependencies, maps.',
      'Grids: islands, flood fill, rotting oranges, shortest path in a maze.',
      'Prerequisites or build order: topological sort.',
      'Shortest path or cheapest route: BFS (unweighted) or Dijkstra (weighted).',
    ],
    patterns: [
      { name: 'BFS', signal: '"shortest", "minimum steps"', desc: 'Queue; mark visited when you enqueue. Multi-source BFS starts with several nodes in the queue.' },
      { name: 'DFS', signal: '"connected", "count components"', desc: 'Recursion or an explicit stack; mark a node before exploring its neighbours.' },
      { name: 'Topological sort', signal: '"order", "prerequisites"', desc: "Kahn's algorithm: repeatedly take nodes with in-degree 0." },
      { name: 'Dijkstra', signal: '"weighted shortest path"', desc: 'Min-heap by distance; skip stale entries; relax edges.' },
      { name: 'Union-Find', signal: '"are x and y connected", "redundant edge"', desc: 'Disjoint sets with path compression answer connectivity in near O(1).' },
    ],
    template: {
      title: 'Adjacency list + grid directions',
      code: java`
List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
for (int[] e : edges) {
    adj.get(e[0]).add(e[1]);
    adj.get(e[1]).add(e[0]);        // leave out for a directed graph
}

int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
for (int[] d : DIRS) {
    int nr = r + d[0], nc = c + d[1];
    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
    // visit (nr, nc)
}`,
    },
    pitfalls: [
      'In BFS, marking visited when you dequeue (instead of enqueue) puts the same node in the queue many times.',
      'Deep recursive DFS on a 1000×1000 grid overflows the stack. Use BFS or an explicit stack.',
      'Dijkstra is wrong with negative edge weights. Use Bellman-Ford.',
      'Forgetting disconnected parts: loop over every node as a possible start.',
    ],
    java: [
      'ArrayDeque for queues and stacks. PriorityQueue<int[]> for Dijkstra.',
      'Encode a grid cell as r * cols + c to store it in one int.',
    ],
  },
  problems: [
    {
      id: 'number-of-islands',
      title: 'Number of Islands',
      difficulty: 'Medium',
      statement: "Count the islands in a grid of '1' (land) and '0' (water). Land connects up, down, left and right.",
      example: 'grid = [["1","1","0"],["1","0","0"],["0","0","1"]]  →  2',
      approaches: [
        {
          level: 'better',
          name: 'DFS flood fill',
          idea: 'Scan the grid. Each unvisited land cell starts a new island; sink all of it with DFS so it is not counted again.',
          code: java`
public int numIslands(char[][] grid) {
    int count = 0;
    for (int r = 0; r < grid.length; r++)
        for (int c = 0; c < grid[0].length; c++)
            if (grid[r][c] == '1') {
                count++;
                sink(grid, r, c);
            }
    return count;
}
private void sink(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';                       // mark visited
    sink(g, r + 1, c);
    sink(g, r - 1, c);
    sink(g, r, c + 1);
    sink(g, r, c - 1);
}`,
          tc: 'O(m·n)',
          sc: 'O(m·n) recursion in the worst case',
          why: 'Each cell is sunk once. One giant island makes the recursion as deep as the grid.',
        },
        {
          level: 'optimal',
          name: 'BFS flood fill',
          idea: 'Same idea with a queue, so there is no risk of stack overflow.',
          code: java`
public int numIslands(char[][] grid) {
    int rows = grid.length, cols = grid[0].length, count = 0;
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] != '1') continue;
            count++;
            Queue<int[]> q = new ArrayDeque<>();
            q.offer(new int[]{r, c});
            grid[r][c] = '0';                         // mark when enqueued
            while (!q.isEmpty()) {
                int[] cur = q.poll();
                for (int[] d : dirs) {
                    int nr = cur[0] + d[0], nc = cur[1] + d[1];
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] == '1') {
                        grid[nr][nc] = '0';
                        q.offer(new int[]{nr, nc});
                    }
                }
            }
        }
    return count;
}`,
          tc: 'O(m·n)',
          sc: 'O(min(m, n))',
          why: 'The BFS frontier of a grid is bounded by its smaller side.',
        },
      ],
      takeaway: 'Both are O(m·n) time. Say why you would pick BFS on huge inputs; that is what the interviewer wants to hear.',
    },
    {
      id: 'course-schedule',
      title: 'Course Schedule',
      difficulty: 'Medium',
      statement: 'There are n courses and prerequisite pairs [a, b] meaning b must come before a. Can you finish all courses?',
      example: 'n = 2, prerequisites = [[1, 0], [0, 1]]  →  false (a cycle)',
      approaches: [
        {
          level: 'brute',
          name: 'Can each course reach itself?',
          idea: 'Run a search from every course. If it can come back to where it started, there is a cycle.',
          code: java`
public boolean canFinish(int n, int[][] prereq) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] p : prereq) adj.get(p[1]).add(p[0]);    // p[1] before p[0]
    for (int start = 0; start < n; start++)
        if (reaches(adj, start, start, new boolean[n])) return false;
    return true;
}
private boolean reaches(List<List<Integer>> adj, int u, int target, boolean[] seen) {
    for (int v : adj.get(u)) {
        if (v == target) return true;
        if (!seen[v]) {
            seen[v] = true;
            if (reaches(adj, v, target, seen)) return true;
        }
    }
    return false;
}`,
          tc: 'O(V · (V + E))',
          sc: 'O(V + E)',
          why: 'A full traversal from every node.',
        },
        {
          level: 'better',
          name: 'DFS with three colours',
          idea: 'Mark nodes as unvisited, on the current path, or done. Meeting a node that is on the current path means a cycle.',
          code: java`
public boolean canFinish(int n, int[][] prereq) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] p : prereq) adj.get(p[1]).add(p[0]);
    int[] state = new int[n];          // 0 new, 1 on path, 2 done
    for (int i = 0; i < n; i++)
        if (state[i] == 0 && hasCycle(adj, i, state)) return false;
    return true;
}
private boolean hasCycle(List<List<Integer>> adj, int u, int[] state) {
    state[u] = 1;
    for (int v : adj.get(u)) {
        if (state[v] == 1) return true;                         // back edge
        if (state[v] == 0 && hasCycle(adj, v, state)) return true;
    }
    state[u] = 2;
    return false;
}`,
          tc: 'O(V + E)',
          sc: 'O(V + E)',
          why: 'Each node and edge is processed once. Recursion depth can reach V.',
        },
        {
          level: 'optimal',
          name: "Kahn's topological sort (BFS)",
          idea: 'Take every course with no remaining prerequisites, then lower the in-degree of what it unlocks. Courses never taken sit on a cycle.',
          code: java`
public boolean canFinish(int n, int[][] prereq) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[n];
    for (int[] p : prereq) {
        adj.get(p[1]).add(p[0]);
        indeg[p[0]]++;
    }
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    int taken = 0;
    while (!q.isEmpty()) {
        int u = q.poll();
        taken++;
        for (int v : adj.get(u))
            if (--indeg[v] == 0) q.offer(v);    // all its prerequisites are done
    }
    return taken == n;
}`,
          tc: 'O(V + E)',
          sc: 'O(V + E)',
          why: 'Linear, iterative, and the poll order is a valid course order (Course Schedule II).',
        },
      ],
    },
    {
      id: 'network-delay',
      title: 'Network Delay Time',
      difficulty: 'Medium',
      statement: 'Directed edges times[i] = [u, v, w] with nodes 1..n. A signal starts at k. How long until every node receives it? Return -1 if some never do.',
      example: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2  →  2',
      approaches: [
        {
          level: 'brute',
          name: 'Bellman-Ford',
          idea: 'Relax every edge n - 1 times. After round i, all shortest paths with up to i edges are correct.',
          code: java`
public int networkDelayTime(int[][] times, int n, int k) {
    int INF = Integer.MAX_VALUE;
    int[] dist = new int[n + 1];
    Arrays.fill(dist, INF);
    dist[k] = 0;
    for (int round = 1; round < n; round++) {
        boolean changed = false;
        for (int[] t : times) {
            if (dist[t[0]] != INF && dist[t[0]] + t[2] < dist[t[1]]) {
                dist[t[1]] = dist[t[0]] + t[2];
                changed = true;
            }
        }
        if (!changed) break;
    }
    int ans = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == INF) return -1;
        ans = Math.max(ans, dist[i]);
    }
    return ans;
}`,
          tc: 'O(V · E)',
          sc: 'O(V)',
          why: 'Up to V - 1 rounds over all E edges. It also handles negative weights.',
        },
        {
          level: 'better',
          name: 'Dijkstra with a linear scan',
          idea: 'Repeatedly finalise the closest unfinished node, found by scanning all nodes.',
          code: java`
public int networkDelayTime(int[][] times, int n, int k) {
    int INF = Integer.MAX_VALUE;
    int[][] w = new int[n + 1][n + 1];
    for (int[] row : w) Arrays.fill(row, -1);
    for (int[] t : times) w[t[0]][t[1]] = t[2];
    int[] dist = new int[n + 1];
    Arrays.fill(dist, INF);
    dist[k] = 0;
    boolean[] done = new boolean[n + 1];
    for (int iter = 0; iter < n; iter++) {
        int u = -1;
        for (int i = 1; i <= n; i++)
            if (!done[i] && dist[i] != INF && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1) break;                  // the rest is unreachable
        done[u] = true;
        for (int v = 1; v <= n; v++)
            if (w[u][v] >= 0 && dist[u] + w[u][v] < dist[v]) dist[v] = dist[u] + w[u][v];
    }
    int ans = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == INF) return -1;
        ans = Math.max(ans, dist[i]);
    }
    return ans;
}`,
          tc: 'O(V²)',
          sc: 'O(V²) matrix',
          why: 'V picks, each an O(V) scan. Actually good for very dense graphs.',
        },
        {
          level: 'optimal',
          name: 'Dijkstra with a min-heap',
          idea: 'A heap gives the closest node in O(log V). Push a new entry when a distance improves and skip stale ones.',
          code: java`
public int networkDelayTime(int[][] times, int n, int k) {
    List<List<int[]>> adj = new ArrayList<>();
    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
    for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});
    int[] dist = new int[n + 1];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[k] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
    pq.offer(new int[]{k, 0});
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int u = top[0];
        if (top[1] > dist[u]) continue;            // stale entry
        for (int[] e : adj.get(u)) {
            int v = e[0], nd = dist[u] + e[1];
            if (nd < dist[v]) {
                dist[v] = nd;
                pq.offer(new int[]{v, nd});
            }
        }
    }
    int ans = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == Integer.MAX_VALUE) return -1;
        ans = Math.max(ans, dist[i]);
    }
    return ans;
}`,
          tc: 'O(E log V)',
          sc: 'O(V + E)',
          why: 'Each edge can push one heap entry; every heap operation is O(log E) = O(log V).',
        },
      ],
      takeaway: 'Unweighted: BFS. Non-negative weights: Dijkstra. Negative weights: Bellman-Ford.',
    },
  ],
};

export const greedy: Topic = {
  slug: 'greedy',
  title: 'Greedy',
  mono: 'Gd',
  hue: 95,
  short: 'Take the locally best choice, but only when you can prove it is safe.',
  viz: 'activity',
  concept: {
    idea:
      'A greedy algorithm makes the locally best choice and never looks back. It is fast and simple, but only correct when an exchange argument holds: any optimal solution can be changed to include the greedy choice without getting worse. Most greedy problems start by sorting by the right key.',
    when: [
      'Intervals and scheduling: maximise meetings, minimise removals, merge overlaps.',
      '"Can you reach the end", "minimum jumps", "minimum arrows".',
      'Choosing by a ratio or deadline.',
      'When DP looks possible but the choice at each step is obviously dominant.',
    ],
    patterns: [
      { name: 'Sort by end time', signal: '"max non-overlapping"', desc: 'Earliest finish leaves the most room for the rest.' },
      { name: 'Sort by start and merge', signal: '"merge", "insert interval"', desc: 'Compare each interval with the last merged one.' },
      { name: 'Farthest reach', signal: '"jump game"', desc: 'Track the farthest index reachable so far.' },
      { name: 'Reset on failure', signal: '"gas station", "start index"', desc: 'When the running balance goes negative, no start in that stretch works; restart after it.' },
    ],
    template: {
      title: 'Interval scheduling',
      code: java`
Arrays.sort(iv, (a, b) -> Integer.compare(a[1], b[1]));   // earliest finish first
int count = 0, end = Integer.MIN_VALUE;
for (int[] x : iv) {
    if (x[0] >= end) {           // fits after everything chosen so far
        count++;
        end = x[1];
    }
}`,
    },
    pitfalls: [
      'Greedy without proof: coin change with coins {1, 3, 4} and amount 6 fails greedily (4+1+1 vs 3+3).',
      'Sorting by the wrong key (start instead of end for scheduling).',
      'Check whether touching intervals ([1,2] and [2,3]) count as overlapping in this problem.',
    ],
    java: [
      'Arrays.sort(int[][], comparator) sorts rows. list.toArray(new int[0][]) turns a List<int[]> back into int[][].',
    ],
  },
  problems: [
    {
      id: 'jump-game',
      title: 'Jump Game',
      difficulty: 'Medium',
      statement: 'nums[i] is the maximum jump length from index i. Starting at index 0, can you reach the last index?',
      example: 'nums = [2, 3, 1, 1, 4]  →  true,   nums = [3, 2, 1, 0, 4]  →  false',
      approaches: [
        {
          level: 'brute',
          name: 'Try every jump recursively',
          idea: 'From index i, try every jump length and see if any path reaches the end.',
          code: java`
public boolean canJump(int[] nums) {
    return from(nums, 0);
}
private boolean from(int[] nums, int i) {
    if (i >= nums.length - 1) return true;
    for (int step = nums[i]; step >= 1; step--)
        if (from(nums, i + step)) return true;
    return false;
}`,
          tc: 'O(2ⁿ)',
          sc: 'O(n) recursion',
          why: 'The same indices are explored over and over.',
        },
        {
          level: 'better',
          name: 'DP from the right',
          idea: 'good[i] is true if some index within reach of i is good. The last index is good.',
          code: java`
public boolean canJump(int[] nums) {
    int n = nums.length;
    boolean[] good = new boolean[n];
    good[n - 1] = true;
    for (int i = n - 2; i >= 0; i--) {
        for (int j = i + 1; j <= Math.min(n - 1, i + nums[i]); j++) {
            if (good[j]) { good[i] = true; break; }
        }
    }
    return good[0];
}`,
          tc: 'O(n²)',
          sc: 'O(n)',
          why: 'Each index may scan up to n targets.',
        },
        {
          level: 'optimal',
          name: 'Greedy farthest reach',
          idea: 'Track the farthest index reachable so far. If you ever stand beyond it, you are stuck.',
          code: java`
public boolean canJump(int[] nums) {
    int reach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > reach) return false;          // can't even get to i
        reach = Math.max(reach, i + nums[i]);
    }
    return true;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'One pass.',
        },
      ],
    },
    {
      id: 'non-overlapping',
      title: 'Non-overlapping Intervals',
      difficulty: 'Medium',
      statement: 'Return the minimum number of intervals to remove so the rest do not overlap (touching ends are fine).',
      example: '[[1,2], [2,3], [3,4], [1,3]]  →  1',
      approaches: [
        {
          level: 'brute',
          name: 'Keep or drop each interval',
          idea: 'After sorting by start, recursively try keeping or dropping each interval.',
          code: java`
public int eraseOverlapIntervals(int[][] iv) {
    Arrays.sort(iv, (a, b) -> Integer.compare(a[0], b[0]));
    return iv.length - maxKeep(iv, 0, Integer.MIN_VALUE);
}
private int maxKeep(int[][] iv, int i, int lastEnd) {
    if (i == iv.length) return 0;
    int skip = maxKeep(iv, i + 1, lastEnd);
    int take = iv[i][0] >= lastEnd ? 1 + maxKeep(iv, i + 1, iv[i][1]) : 0;
    return Math.max(skip, take);
}`,
          tc: 'O(2ⁿ)',
          sc: 'O(n)',
          why: 'Two branches per interval.',
        },
        {
          level: 'better',
          name: 'DP like longest increasing subsequence',
          idea: 'Sorted by end, dp[i] is the most intervals you can keep ending with interval i.',
          code: java`
public int eraseOverlapIntervals(int[][] iv) {
    int n = iv.length;
    if (n == 0) return 0;
    Arrays.sort(iv, (a, b) -> Integer.compare(a[1], b[1]));
    int[] dp = new int[n];
    int best = 0;
    for (int i = 0; i < n; i++) {
        dp[i] = 1;
        for (int j = 0; j < i; j++)
            if (iv[j][1] <= iv[i][0]) dp[i] = Math.max(dp[i], dp[j] + 1);
        best = Math.max(best, dp[i]);
    }
    return n - best;
}`,
          tc: 'O(n²)',
          sc: 'O(n)',
          why: 'Pairs of intervals.',
        },
        {
          level: 'optimal',
          name: 'Greedy by earliest end',
          idea: 'Keep the interval that ends first whenever there is a conflict; it blocks the least of the future.',
          code: java`
public int eraseOverlapIntervals(int[][] iv) {
    Arrays.sort(iv, (a, b) -> Integer.compare(a[1], b[1]));
    int kept = 0, end = Integer.MIN_VALUE;
    for (int[] x : iv) {
        if (x[0] >= end) {
            kept++;
            end = x[1];
        }
    }
    return iv.length - kept;
}`,
          tc: 'O(n log n)',
          sc: 'O(log n) for sorting',
          why: 'Sort plus one pass.',
        },
      ],
      takeaway: 'Minimum removals = total - maximum you can keep. The visualiser above shows exactly that greedy pass.',
    },
    {
      id: 'merge-intervals',
      title: 'Merge Intervals',
      difficulty: 'Medium',
      statement: 'Merge all overlapping intervals.',
      example: '[[1,3], [2,6], [8,10], [15,18]]  →  [[1,6], [8,10], [15,18]]',
      approaches: [
        {
          level: 'brute',
          name: 'Merge any overlapping pair until stable',
          idea: 'Look for any two overlapping intervals, merge them, repeat until none overlap.',
          code: java`
public int[][] merge(int[][] intervals) {
    List<int[]> list = new ArrayList<>();
    for (int[] x : intervals) list.add(x.clone());
    boolean merged = true;
    while (merged) {
        merged = false;
        outer:
        for (int i = 0; i < list.size(); i++)
            for (int j = i + 1; j < list.size(); j++) {
                int[] a = list.get(i), b = list.get(j);
                if (a[0] <= b[1] && b[0] <= a[1]) {        // overlap
                    a[0] = Math.min(a[0], b[0]);
                    a[1] = Math.max(a[1], b[1]);
                    list.remove(j);
                    merged = true;
                    break outer;
                }
            }
    }
    return list.toArray(new int[0][]);
}`,
          tc: 'O(n³)',
          sc: 'O(n)',
          why: 'Up to n merges, each found by an O(n²) scan.',
        },
        {
          level: 'optimal',
          name: 'Sort by start, sweep once',
          idea: 'After sorting by start, an interval can only overlap the last merged one.',
          code: java`
public int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> res = new ArrayList<>();
    for (int[] x : intervals) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < x[0]) {
            res.add(x);                                    // gap: start a new interval
        } else {
            int[] last = res.get(res.size() - 1);
            last[1] = Math.max(last[1], x[1]);             // overlap: extend
        }
    }
    return res.toArray(new int[0][]);
}`,
          tc: 'O(n log n)',
          sc: 'O(n)',
          why: 'Sorting dominates the linear sweep.',
        },
      ],
    },
    {
      id: 'gas-station',
      title: 'Gas Station',
      difficulty: 'Medium',
      statement: 'Stations in a circle give gas[i] and it costs cost[i] to reach the next one. Return the start index that lets you go all the way round, or -1.',
      example: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2]  →  3',
      approaches: [
        {
          level: 'brute',
          name: 'Simulate from every start',
          idea: 'Try each station and drive round until the tank goes negative.',
          code: java`
public int canCompleteCircuit(int[] gas, int[] cost) {
    int n = gas.length;
    for (int s = 0; s < n; s++) {
        int tank = 0, k = 0;
        for (; k < n; k++) {
            int i = (s + k) % n;
            tank += gas[i] - cost[i];
            if (tank < 0) break;
        }
        if (k == n) return s;
    }
    return -1;
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'Up to n steps from each of n starts.',
        },
        {
          level: 'optimal',
          name: 'One pass with reset',
          idea: 'If you run dry at i starting from s, every start between s and i also runs dry there. Restart at i + 1. A solution exists only if total gas ≥ total cost.',
          code: java`
public int canCompleteCircuit(int[] gas, int[] cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < gas.length; i++) {
        int diff = gas[i] - cost[i];
        total += diff;
        tank += diff;
        if (tank < 0) {          // nothing from start..i can work
            start = i + 1;
            tank = 0;
        }
    }
    return total >= 0 ? start : -1;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'One pass.',
        },
      ],
    },
  ],
};

export const dp: Topic = {
  slug: 'dynamic-programming',
  title: 'Dynamic Programming',
  mono: 'Dp',
  hue: 350,
  short: 'Recursion → memo → table → rolling array. The full ladder, every time.',
  viz: 'lcs',
  concept: {
    idea:
      'DP is recursion plus memory. If a brute-force recursion solves the same subproblem many times (overlapping subproblems) and the best answer is built from the best sub-answers (optimal substructure), store each subproblem once. Climb the ladder: plain recursion → memoisation → bottom-up table → space-optimised table. Always write the state in words first: "dp[i] = best answer for the first i items".',
    when: [
      '"Count the number of ways", "minimum cost", "maximum value", "is it possible".',
      'Every step offers choices that affect later steps (take or skip, go right or down).',
      'Comparing two sequences: LCS, edit distance.',
      'A capacity or target: knapsack, coin change, subset sum.',
    ],
    patterns: [
      { name: '1D linear', signal: '"stairs", "houses"', desc: 'dp[i] depends on dp[i-1] and dp[i-2]. Often reducible to two variables.' },
      { name: 'Unbounded knapsack', signal: '"coins", "unlimited use"', desc: 'dp[amount] = best over every item that fits, reusing dp of smaller amounts.' },
      { name: '2D sequences', signal: '"two strings"', desc: 'dp[i][j] for prefixes of both strings; look at the last characters.' },
      { name: 'LIS', signal: '"increasing subsequence"', desc: 'O(n²) DP or O(n log n) with patience sorting.' },
      { name: 'Grid paths', signal: '"right or down"', desc: 'dp[r][c] from the cell above and the cell to the left.' },
    ],
    template: {
      title: 'Four questions for every DP',
      code: java`
// 1. State:      dp[i] = answer for the first i elements
// 2. Base case:  dp[0] = ...
// 3. Transition: dp[i] = best of the choices, each using a smaller state
// 4. Answer:     dp[n]   (or the max over all dp[i])
int[] dp = new int[n + 1];
dp[0] = BASE;
for (int i = 1; i <= n; i++) {
    dp[i] = combine(dp[i - 1] /* , other smaller states */);
}
return dp[n];`,
    },
    pitfalls: [
      'A vague state definition is the root of most wrong DP. Say it in a sentence before coding.',
      'Filling the table in an order where a needed cell is not ready yet.',
      'Integer.MAX_VALUE + 1 overflows in min-problems. Use amount + 1 or a large constant as infinity.',
      'A memo array initialised to 0 cannot tell "computed as 0" from "not computed". Fill it with -1.',
    ],
    java: [
      'Arrays.fill(memo, -1); for 2D: for (int[] row : memo) Arrays.fill(row, -1);',
      'Counting problems often need long and % 1_000_000_007.',
    ],
  },
  problems: [
    {
      id: 'climbing-stairs',
      title: 'Climbing Stairs',
      difficulty: 'Easy',
      statement: 'You can climb 1 or 2 steps at a time. How many distinct ways are there to reach step n?',
      example: 'n = 4  →  5',
      approaches: [
        {
          level: 'brute',
          name: 'Plain recursion',
          idea: 'The last move was 1 step or 2 steps: ways(n) = ways(n-1) + ways(n-2).',
          code: java`
public int climbStairs(int n) {
    if (n <= 2) return n;
    return climbStairs(n - 1) + climbStairs(n - 2);
}`,
          tc: 'O(2ⁿ)',
          sc: 'O(n) recursion',
          why: 'The call tree doubles at every level and recomputes the same n many times.',
        },
        {
          level: 'better',
          name: 'Memoisation',
          idea: 'Cache each ways(i) the first time it is computed.',
          code: java`
public int climbStairs(int n) {
    return ways(n, new int[n + 1]);
}
private int ways(int n, int[] memo) {
    if (n <= 2) return n;
    if (memo[n] != 0) return memo[n];
    return memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Each subproblem is solved once.',
        },
        {
          level: 'optimal',
          name: 'Two variables',
          idea: 'Only the previous two answers matter, so keep just those.',
          code: java`
public int climbStairs(int n) {
    if (n <= 2) return n;
    int prev2 = 1, prev1 = 2;          // ways(1), ways(2)
    for (int i = 3; i <= n; i++) {
        int cur = prev1 + prev2;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'A loop with constant state. (It is Fibonacci.)',
        },
      ],
    },
    {
      id: 'house-robber',
      title: 'House Robber',
      difficulty: 'Medium',
      statement: 'Rob houses along a street to maximise money, but never two adjacent houses.',
      example: 'nums = [2, 7, 9, 3, 1]  →  12   (2 + 9 + 1)',
      approaches: [
        {
          level: 'brute',
          name: 'Rob or skip, recursively',
          idea: 'For house i: skip it (best of i-1) or rob it (nums[i] + best of i-2).',
          code: java`
public int rob(int[] nums) {
    return best(nums, nums.length - 1);
}
private int best(int[] nums, int i) {
    if (i < 0) return 0;
    return Math.max(best(nums, i - 1), nums[i] + best(nums, i - 2));
}`,
          tc: 'O(2ⁿ)',
          sc: 'O(n)',
          why: 'Overlapping calls are recomputed.',
        },
        {
          level: 'better',
          name: 'Bottom-up table',
          idea: 'dp[i] = best using the first i houses = max(dp[i-1], dp[i-2] + nums[i-1]).',
          code: java`
public int rob(int[] nums) {
    int n = nums.length;
    int[] dp = new int[n + 1];
    dp[1] = nums[0];
    for (int i = 2; i <= n; i++) dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i - 1]);
    return dp[n];
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'One pass over a table of n + 1 cells.',
        },
        {
          level: 'optimal',
          name: 'Rolling two values',
          idea: 'Keep only dp[i-1] and dp[i-2].',
          code: java`
public int rob(int[] nums) {
    int prev2 = 0, prev1 = 0;          // dp[i-2], dp[i-1]
    for (int x : nums) {
        int cur = Math.max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Constant state.',
        },
      ],
    },
    {
      id: 'coin-change',
      title: 'Coin Change',
      difficulty: 'Medium',
      statement: 'Given coin values (unlimited supply) and an amount, return the fewest coins that make the amount, or -1.',
      example: 'coins = [1, 2, 5], amount = 11  →  3   (5 + 5 + 1)',
      approaches: [
        {
          level: 'brute',
          name: 'Try every coin recursively',
          idea: 'fewest(a) = 1 + min over coins c of fewest(a - c).',
          code: java`
public int coinChange(int[] coins, int amount) {
    if (amount == 0) return 0;
    if (amount < 0) return -1;
    int best = Integer.MAX_VALUE;
    for (int c : coins) {
        int sub = coinChange(coins, amount - c);
        if (sub >= 0) best = Math.min(best, sub + 1);
    }
    return best == Integer.MAX_VALUE ? -1 : best;
}`,
          tc: 'O(kᵃ)  (k coins, a = amount)',
          sc: 'O(a) recursion',
          why: 'A branching factor of k at every level, depth up to the amount.',
        },
        {
          level: 'better',
          name: 'Memoised recursion',
          idea: 'There are only amount + 1 distinct subproblems. Cache them.',
          code: java`
public int coinChange(int[] coins, int amount) {
    int[] memo = new int[amount + 1];
    Arrays.fill(memo, -2);                       // -2 = not computed
    return solve(coins, amount, memo);
}
private int solve(int[] coins, int rem, int[] memo) {
    if (rem == 0) return 0;
    if (rem < 0) return -1;
    if (memo[rem] != -2) return memo[rem];
    int best = Integer.MAX_VALUE;
    for (int c : coins) {
        int sub = solve(coins, rem - c, memo);
        if (sub >= 0) best = Math.min(best, sub + 1);
    }
    return memo[rem] = (best == Integer.MAX_VALUE) ? -1 : best;
}`,
          tc: 'O(a · k)',
          sc: 'O(a)',
          why: 'Each amount is solved once with k options. Deep recursion for large amounts.',
        },
        {
          level: 'optimal',
          name: 'Bottom-up table',
          idea: 'Fill dp[0..amount] in increasing order so every smaller amount is ready.',
          code: java`
public int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);           // "infinity" that cannot overflow
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}`,
          tc: 'O(a · k)',
          sc: 'O(a)',
          why: 'Same bound as memoisation, no recursion stack, faster in practice.',
        },
      ],
      takeaway: 'Greedy (largest coin first) fails for coins like [1, 3, 4] and amount 6. That is why this needs DP.',
    },
    {
      id: 'lis',
      title: 'Longest Increasing Subsequence',
      difficulty: 'Medium',
      statement: 'Return the length of the longest strictly increasing subsequence.',
      example: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]  →  4   (2, 3, 7, 18)',
      approaches: [
        {
          level: 'brute',
          name: 'Take or skip each element',
          idea: 'Recurse with the last taken value; take the current element only if it is bigger.',
          code: java`
public int lengthOfLIS(int[] nums) {
    return lis(nums, 0, Long.MIN_VALUE);
}
private int lis(int[] nums, int i, long prev) {
    if (i == nums.length) return 0;
    int skip = lis(nums, i + 1, prev);
    int take = nums[i] > prev ? 1 + lis(nums, i + 1, nums[i]) : 0;
    return Math.max(skip, take);
}`,
          tc: 'O(2ⁿ)',
          sc: 'O(n)',
          why: 'Two choices per element.',
        },
        {
          level: 'better',
          name: 'DP: LIS ending at each index',
          idea: 'dp[i] = 1 + max dp[j] over j < i with nums[j] < nums[i].',
          code: java`
public int lengthOfLIS(int[] nums) {
    int n = nums.length, best = 0;
    int[] dp = new int[n];
    for (int i = 0; i < n; i++) {
        dp[i] = 1;
        for (int j = 0; j < i; j++)
            if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
        best = Math.max(best, dp[i]);
    }
    return best;
}`,
          tc: 'O(n²)',
          sc: 'O(n)',
          why: 'All pairs j < i.',
        },
        {
          level: 'optimal',
          name: 'Patience sorting + binary search',
          idea: 'tails[k] is the smallest possible tail of an increasing run of length k + 1. Each number replaces the first tail ≥ it, or extends the array.',
          code: java`
public int lengthOfLIS(int[] nums) {
    int[] tails = new int[nums.length];
    int size = 0;
    for (int x : nums) {
        int lo = 0, hi = size;
        while (lo < hi) {                 // first tail >= x
            int mid = (lo + hi) / 2;
            if (tails[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        tails[lo] = x;                    // replace, or extend when lo == size
        if (lo == size) size++;
    }
    return size;
}`,
          tc: 'O(n log n)',
          sc: 'O(n)',
          why: 'One binary search per element. tails is always sorted.',
        },
      ],
      takeaway: 'tails is not itself a valid subsequence; only its length is meaningful.',
    },
    {
      id: 'lcs',
      title: 'Longest Common Subsequence',
      difficulty: 'Medium',
      statement: 'Return the length of the longest subsequence common to two strings.',
      example: 'a = "abcde", b = "ace"  →  3   ("ace")',
      approaches: [
        {
          level: 'brute',
          name: 'Recursion on the last characters',
          idea: 'If the last characters match, they are in the LCS. Otherwise drop one of them and take the better result.',
          code: java`
public int longestCommonSubsequence(String a, String b) {
    return lcs(a, b, a.length(), b.length());
}
private int lcs(String a, String b, int i, int j) {
    if (i == 0 || j == 0) return 0;
    if (a.charAt(i - 1) == b.charAt(j - 1)) return 1 + lcs(a, b, i - 1, j - 1);
    return Math.max(lcs(a, b, i - 1, j), lcs(a, b, i, j - 1));
}`,
          tc: 'O(2ⁿ⁺ᵐ)',
          sc: 'O(n + m)',
          why: 'Two branches on every mismatch.',
        },
        {
          level: 'better',
          name: '2D table',
          idea: 'dp[i][j] = LCS of the first i chars of a and the first j of b. The visualiser above fills exactly this table.',
          code: java`
public int longestCommonSubsequence(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] dp = new int[n + 1][m + 1];
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                    ? dp[i - 1][j - 1] + 1
                    : Math.max(dp[i - 1][j], dp[i][j - 1]);
    return dp[n][m];
}`,
          tc: 'O(n·m)',
          sc: 'O(n·m)',
          why: 'Each cell in O(1).',
        },
        {
          level: 'optimal',
          name: 'One rolling row',
          idea: 'Row i only needs row i-1. Keep one array plus the saved diagonal value.',
          code: java`
public int longestCommonSubsequence(String a, String b) {
    int m = b.length();
    int[] dp = new int[m + 1];
    for (int i = 1; i <= a.length(); i++) {
        int prev = 0;                        // dp[i-1][j-1]
        for (int j = 1; j <= m; j++) {
            int temp = dp[j];                // dp[i-1][j] before overwrite
            if (a.charAt(i - 1) == b.charAt(j - 1)) dp[j] = prev + 1;
            else dp[j] = Math.max(dp[j], dp[j - 1]);
            prev = temp;
        }
    }
    return dp[m];
}`,
          tc: 'O(n·m)',
          sc: 'O(m)',
          why: 'Same work, one row of memory. Swap the strings to make m the shorter one.',
        },
      ],
    },
  ],
};
