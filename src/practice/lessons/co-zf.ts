import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';
import { TREE, TREE_FORMAT } from './a2z-tree-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZF. */
export const CO_ZF: Lesson[] = [
  {
    id: 'lc-sum-root-to-leaf-numbers',
    gist: `Each root-to-leaf path in a tree of digits spells a number. Print the sum of all those numbers. ${TREE_FORMAT} Node values are 0 to 9 and the depth is at most 10.`,
    example: '1 2 3 → 12 + 13 = 25. 4 9 0 5 1 → 495 + 491 + 40 = 1026.',
    intuition: 'Walking down a path builds the number one digit at a time: the number so far times 10 plus the new digit. Carry that value down, and when you reach a leaf, add it to the total.',
    pattern: { name: 'Carry a value down a DFS', signals: ['Path from the root builds something', 'Answer collected at leaves'] },
    viz: 'traversal',
    dryRun: {
      input: '4 9 0 5 1',
      steps: [
        { note: '4 → 49 → 495 (leaf) and 491 (leaf).', state: '986' },
        { note: '4 → 40 (leaf).', state: '1026' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect paths as strings', idea: 'Build every path string, then parse and add.', code: java`
// dfs with a StringBuilder, Integer.parseInt at each leaf`, tc: 'O(n · h)', sc: 'O(n · h)', why: 'Copies and parses strings for no reason.' },
      { level: 'optimal', name: 'Pass the number down', idea: 'value = value · 10 + digit.', code: prog(HEAD, TREE, java`
    static long sum(Node u, long cur) {
        if (u == null) return 0;
        cur = cur * 10 + u.val;
        if (u.left == null && u.right == null) return cur;
        return sum(u.left, cur) + sum(u.right, cur);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        System.out.println(sum(build(br.readLine()), 0));
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each node is visited once, and the depth is at most 10.', gain: 'No strings.' },
    ],
    edgeCases: ['A single node: its own digit.', 'A node with one child is not a leaf.', 'Leading zeros on a path are fine.'],
    related: ['a2z-root-to-node-path', 'a2z-max-path-sum', 'a2z-max-depth'],
  },
  {
    id: 'lc-range-sum-of-bst',
    gist: `Print the sum of the values in a binary search tree that fall between low and high, inclusive. ${TREE_FORMAT} The second line holds low and high; values are distinct, up to 10⁵ and the tree has up to 2·10⁴ nodes.`,
    example: '10 5 15 3 7 N 18, range 7 to 15 → 32.',
    intuition: 'The BST order lets you skip whole subtrees. If a node is below low, everything on its left is too, so only go right. If it’s above high, only go left. Otherwise count it and go both ways.',
    pattern: { name: 'Pruned DFS on a BST', signals: ['Range question on a BST', 'Skip subtrees using the order'] },
    viz: 'traversal',
    dryRun: {
      input: '10 5 15 3 7 N 18, range 7 to 15',
      steps: [
        { note: '10 in range. 5 below: skip 3, visit 7 (in range).', state: '17' },
        { note: '15 in range. 18 above, and it has no left child.', state: '32' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Visit every node', idea: 'Add each value that lies in the range.', code: java`
// full DFS: if (low <= v && v <= high) sum += v`, tc: 'O(n)', sc: 'O(h)', why: 'Ignores the BST order.' },
      { level: 'optimal', name: 'Prune with the BST order', idea: 'Go only where values can still be in range.', code: prog(HEAD, TREE, java`
    static long go(Node u, int lo, int hi) {
        long s = 0;
        ArrayDeque<Node> st = new ArrayDeque<>();
        if (u != null) st.push(u);
        while (!st.isEmpty()) {
            Node x = st.pop();
            if (x.val >= lo && x.val <= hi) s += x.val;
            if (x.left != null && x.val > lo) st.push(x.left);
            if (x.right != null && x.val < hi) st.push(x.right);
        }
        return s;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        Node root = build(br.readLine());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int lo = Integer.parseInt(st.nextToken()), hi = Integer.parseInt(st.nextToken());
        System.out.println(go(root, lo, hi));
    }
}`), tc: 'O(k + h) for k nodes in range', sc: 'O(h)', why: 'Only paths that can reach the range are opened.', gain: 'Skips whole subtrees.' },
    ],
    edgeCases: ['Range covers everything: same as a full sum.', 'No node in range: 0.', 'A skewed tree is deep, so the loop uses its own stack.'],
    related: ['a2z-search-bst', 'a2z-validate-bst', 'a2z-floor-bst'],
  },
  {
    id: 'lc-count-good-triplets-in-an-array',
    gist: 'Two arrays are both permutations of 0 to n − 1. A triplet of values is good if it appears in the same order in both arrays. Print the number of good triplets. Here the first line holds n (3 to 10⁵), then each array on its own line.',
    example: '2 0 1 3 and 0 1 2 3 → 1. 4 0 1 3 2 and 4 1 0 2 3 → 4.',
    intuition: 'Rename each value by its position in the second array; then walk the first array. A good triplet is now three positions that increase from left to right. For each middle element, count smaller positions to its left and larger ones to its right, and multiply. A Fenwick tree counts the smaller ones seen so far.',
    pattern: { name: 'Count increasing triplets with a Fenwick tree', signals: ['Same order in two permutations', 'Count pairs left and right of a middle'] },
    dryRun: {
      input: '4 0 1 3 2 and 4 1 0 2 3',
      steps: [
        { note: 'Positions in the second array, read in the first array’s order: 0 2 1 4 3.', state: '' },
        { note: 'Middles: 2 has 1 left, 2 right → 2. 1 has 1 left, 2 right → 2. Others add 0.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All triples', idea: 'Check every triple of values.', code: java`
for i < j < k: if (pos2[a[i]] < pos2[a[j]] && pos2[a[j]] < pos2[a[k]]) cnt++;`, tc: 'O(n³)', sc: 'O(n)', why: 'Far too slow.' },
      { level: 'better', name: 'Count per middle by scanning', idea: 'For each j, count smaller to the left and larger to the right.', code: java`
// O(n) scan for each middle`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ at the limit.' },
      { level: 'optimal', name: 'Fenwick tree of positions', idea: 'left smaller = query(p); right larger follows from it.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], pos = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++) pos[ni()] = i;
        int[] bit = new int[n + 1];
        long ans = 0;
        for (int i = 0; i < n; i++) {
            int p = pos[a[i]];
            int left = 0;
            for (int x = p; x > 0; x -= x & -x) left += bit[x];     // positions < p seen so far
            long right = (n - 1 - p) - (i - left);                 // positions > p not seen yet
            ans += left * right;
            for (int x = p + 1; x <= n; x += x & -x) bit[x]++;
        }
        System.out.println(ans);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Each element is one query and one update.', gain: 'From quadratic to n log n.' },
    ],
    edgeCases: ['Answer can reach about 1.7·10¹⁴: use long.', 'Identical arrays: C(n, 3).', 'Reversed arrays: 0.'],
    related: ['a2z-count-inversions', 'a2z-reverse-pairs', 'lc-count-the-number-of-inversions'],
  },
  {
    id: 'lc-cut-off-trees-for-golf-event',
    gist: 'A forest grid has 0 for blocked, 1 for open ground and numbers above 1 for trees (all different heights). Starting at the top-left, you must cut the trees from shortest to tallest, walking one step at a time. Print the total steps, or −1 if some tree can’t be reached. Here the first line holds the rows and columns (up to 50 each), then the grid.',
    example: '[[1 2 3], [0 0 4], [7 6 5]] → 6. [[1 2 3], [0 0 0], [7 6 5]] → −1.',
    intuition: 'The order of cutting is fixed by height, so the task is a chain of shortest-path questions: from where you stand to the next tree. Each one is a BFS on the grid. Cut trees become open ground, which doesn’t change the walking since trees were walkable anyway.',
    pattern: { name: 'Repeated BFS between waypoints', signals: ['Visit points in a fixed order', 'Unweighted grid moves'] },
    viz: 'graph',
    dryRun: {
      input: '[[1 2 3], [0 0 4], [7 6 5]]',
      steps: [
        { note: 'Order: 2, 3, 4, 5, 6, 7.', state: '' },
        { note: 'Steps 1, 1, 1, 1, 1, 1.', state: '6' },
      ],
    },
    approaches: [
      { level: 'better', name: 'BFS per tree with a fresh visited grid', idea: 'Sort trees by height, BFS each leg.', code: java`
// for each consecutive pair (start, tree): bfs(grid, start, tree)`, tc: 'O(T · R · C)', sc: 'O(R · C)', why: 'This is already the intended solution; the trick is spotting the fixed order.' },
      { level: 'optimal', name: 'Sorted trees and a reusable BFS', idea: 'A stamp array avoids clearing the visited grid each time.', code: prog(HEAD, READ, java`
    static int R, C;
    static int[] g, seen, q;
    static int stamp = 0;

    static int bfs(int s, int t) {
        if (s == t) return 0;
        stamp++;
        int h = 0, tl = 0;
        q[tl++] = s; seen[s] = stamp;
        int dist = 0;
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (h < tl) {
            dist++;
            for (int end = tl; h < end; h++) {
                int u = q[h], r = u / C, c = u % C;
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
                    int v = nr * C + nc;
                    if (g[v] == 0 || seen[v] == stamp) continue;
                    if (v == t) return dist;
                    seen[v] = stamp; q[tl++] = v;
                }
            }
        }
        return -1;
    }

    public static void main(String[] args) throws IOException {
        R = ni(); C = ni();
        g = new int[R * C]; seen = new int[R * C]; q = new int[R * C];
        List<int[]> trees = new ArrayList<>();
        for (int i = 0; i < R * C; i++) { g[i] = ni(); if (g[i] > 1) trees.add(new int[]{g[i], i}); }
        trees.sort((x, y) -> x[0] - y[0]);
        long total = 0;
        int at = 0;
        for (int[] tr : trees) {
            int d = bfs(at, tr[1]);
            if (d < 0) { System.out.println(-1); return; }
            total += d; at = tr[1];
        }
        System.out.println(total);
    }
}`), tc: 'O(T · R · C)', sc: 'O(R · C)', why: 'At most 2500 BFS runs on 2500 cells.', gain: 'No re-allocation between legs.' },
    ],
    edgeCases: ['The start itself may be a tree: 0 steps to it.', 'The starting cell is never blocked.', 'Any unreachable tree makes the answer −1.'],
    related: ['a2z-shortest-path-binary-matrix', 'a2z-rotting-oranges', 'a2z-zero-one-matrix'],
  },
  {
    id: 'lc-paint-house-iii',
    gist: 'Some houses are already painted. Paint the rest with colours 1 to n so that the street forms exactly target neighbourhoods (maximal runs of one colour), at least cost. Print the cost, or −1. Here the first line holds m houses, n colours and target (m up to 100, n up to 20), the second the current colours (0 for unpainted), then m lines of n costs.',
    example: 'houses 0 0 0 0 0, costs (1 10) (10 1) (10 1) (1 10) (5 1), target 3 → 9.',
    intuition: 'Going house by house, what matters is the colour of the previous house and how many neighbourhoods exist so far. So dp[colour][groups] holds the cheapest cost up to here. A house with the same colour as the last one keeps the group count; a different colour starts a new group. Painted houses have only one colour choice and cost nothing.',
    pattern: { name: 'DP on (position, last colour, groups)', signals: ['Count of runs is fixed', 'Choice at each position depends on the previous one'] },
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Best: colours 1 2 2 1 1 (costs 1 + 1 + 1 + 1 + 5).', state: '9' },
        { note: 'Groups: [1] [2 2] [1 1] = 3.', state: '3 groups' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every colouring', idea: 'nᵐ colourings.', code: java`
// recursion over colours, count groups at the end`, tc: 'O(nᵐ)', sc: 'O(m)', why: 'Astronomical.' },
      { level: 'optimal', name: 'Rolling DP with min and second min', idea: 'For a new group, use the best of the other colours.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni(), target = ni();
        int[] house = new int[m];
        for (int i = 0; i < m; i++) house[i] = ni();
        long INF = Long.MAX_VALUE / 4;
        long[][] dp = new long[n + 1][target + 1];
        for (long[] r : dp) Arrays.fill(r, INF);
        for (int i = 0; i < m; i++) {
            long[] cost = new long[n + 1];
            for (int c = 1; c <= n; c++) cost[c] = ni();
            long[][] nd = new long[n + 1][target + 1];
            for (long[] r : nd) Arrays.fill(r, INF);
            for (int c = 1; c <= n; c++) {
                if (house[i] != 0 && house[i] != c) continue;
                long pay = house[i] == 0 ? cost[c] : 0;
                if (i == 0) { nd[c][1] = pay; continue; }
                for (int k = 1; k <= target; k++) {
                    long best = dp[c][k];                                   // same colour, same group
                    for (int p = 1; p <= n; p++) if (p != c) best = Math.min(best, dp[p][k - 1]);
                    if (best < INF) nd[c][k] = best + pay;
                }
            }
            dp = nd;
        }
        long ans = INF;
        for (int c = 1; c <= n; c++) ans = Math.min(ans, dp[c][target]);
        System.out.println(ans >= INF ? -1 : ans);
    }
}`), tc: 'O(m · target · n²)', sc: 'O(n · target)', why: 'About 4·10⁶ steps at the limits.', gain: 'Polynomial, and min/second-min can cut it to O(m · target · n).' },
    ],
    edgeCases: ['Painted houses already making too many groups: −1.', 'Painted houses cost nothing.', 'target = m means no two neighbours match.'],
    related: ['lc-paint-house', 'a2z-ninja-training', 'lc-number-of-ways-to-paint-n-3-grid'],
  },
  {
    id: 'lc-strange-printer',
    gist: 'A printer prints a run of one letter at a time and can print over earlier letters. Print the fewest turns needed to print the string. Here the input is one line with the string (up to 100 lowercase letters).',
    example: 'aaabbb → 2. aba → 2. abcabc → 5.',
    intuition: 'Work on intervals. The first letter of s[i..j] needs its own turn at some point. Either it covers just itself (1 + cost of the rest), or that same turn also prints a matching letter at k further on, in which case the stretch between them is solved separately and the two ends merge: dp[i][k − 1] + dp[k][j] with the turn shared.',
    pattern: { name: 'Interval DP with a merge on equal ends', signals: ['Overwriting operations', 'Cost depends on matching characters'] },
    dryRun: {
      input: 'aba',
      steps: [
        { note: 'Print aaa in one turn.', state: 'aaa' },
        { note: 'Print b over the middle.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search over prints', idea: 'Try every run and letter each turn.', code: java`
// BFS over printed states: exponential`, tc: 'Exponential', sc: 'Exponential', why: 'Too many states.' },
      { level: 'optimal', name: 'Interval DP', idea: 'dp[i][j] = min(dp[i+1][j] + 1, dp[i+1][k−1] + dp[k][j] for s[k] = s[i]).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        int n = s.length;
        int[][] dp = new int[n + 1][n + 1];
        for (int i = n - 1; i >= 0; i--) {
            dp[i][i] = 1;
            for (int j = i + 1; j < n; j++) {
                dp[i][j] = dp[i + 1][j] + 1;
                for (int k = i + 1; k <= j; k++) {
                    if (s[k] == s[i]) {
                        int mid = k - 1 >= i + 1 ? dp[i + 1][k - 1] : 0;
                        dp[i][j] = Math.min(dp[i][j], mid + dp[k][j]);
                    }
                }
            }
        }
        System.out.println(dp[0][n - 1]);
    }
}`), tc: 'O(n³)', sc: 'O(n²)', why: 'About 10⁶ steps for 100 letters.', gain: 'Polynomial.' },
    ],
    edgeCases: ['Repeated letters in a row act like one letter.', 'One letter: 1.', 'An empty middle costs 0.'],
    related: ['a2z-burst-balloons', 'a2z-mcm', 'a2z-palindrome-partitioning-ii'],
  },
  {
    id: 'lc-minimum-cost-to-reach-city-with-discounts',
    gist: 'Highways between n cities have tolls. You hold a number of discounts, each halving one highway’s toll (rounded down). Print the cheapest cost from city 0 to city n − 1, or −1. Here the first line holds n, the highway count m and the discounts (n up to 1000, m up to 1000, discounts up to 500), then each highway as two cities and a toll.',
    example: 'n 5, highways 0-1 4, 2-1 3, 1-4 11, 3-2 3, 3-4 2, discounts 1 → 9.',
    intuition: 'The state is not just the city but also how many discounts you’ve used. Run Dijkstra on (city, used): from each state, take a highway at full toll, or at half toll if you still have a discount.',
    pattern: { name: 'Dijkstra on an expanded state', signals: ['Shortest path with a limited resource', 'A few special moves'] },
    viz: 'graph',
    dryRun: {
      input: 'the example, one discount',
      steps: [
        { note: 'Route 0 → 1 → 4 costs 4 + 11. Halving the 11 makes it 4 + 5.', state: '9' },
        { note: 'Route 0 → 1 → 2 → 3 → 4 costs 12, and halving its 4 only gets it to 10.', state: '9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try discounts on every path', idea: 'Enumerate paths and spend discounts on the most expensive edges.', code: java`
// exponential number of simple paths`, tc: 'Exponential', sc: 'O(n)', why: 'Too many paths.' },
      { level: 'optimal', name: 'Dijkstra over (city, discounts used)', idea: 'Two kinds of move from each state.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni(), D = ni();
        List<int[]>[] g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) { int a = ni(), b = ni(), w = ni(); g[a].add(new int[]{b, w}); g[b].add(new int[]{a, w}); }
        long[][] dist = new long[n][D + 1];
        for (long[] r : dist) Arrays.fill(r, Long.MAX_VALUE);
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(x[0], y[0]));
        dist[0][0] = 0;
        pq.add(new long[]{0, 0, 0});
        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            long d = cur[0]; int u = (int) cur[1], k = (int) cur[2];
            if (d > dist[u][k]) continue;
            if (u == n - 1) { System.out.println(d); return; }
            for (int[] e : g[u]) {
                int v = e[0], w = e[1];
                if (d + w < dist[v][k]) { dist[v][k] = d + w; pq.add(new long[]{d + w, v, k}); }
                if (k < D && d + w / 2 < dist[v][k + 1]) { dist[v][k + 1] = d + w / 2; pq.add(new long[]{d + w / 2, v, k + 1}); }
            }
        }
        System.out.println(-1);
    }
}`), tc: 'O((n · D + m · D) log(n · D))', sc: 'O(n · D)', why: 'Each state is settled once.', gain: 'Polynomial.' },
    ],
    edgeCases: ['No route: −1.', 'More discounts than highways on the path.', 'Halving rounds down.'],
    related: ['a2z-dijkstra', 'a2z-cheapest-flights', 'a2z-network-delay'],
  },
  {
    id: 'lc-number-of-nodes-in-the-sub-tree-with-the-same-label',
    gist: 'A tree has n nodes rooted at 0, each labelled with a letter. For every node, print how many nodes in its subtree (itself included) share its label. Here the first line holds n (up to 10⁵), the next n − 1 lines the edges, and the last line the labels as one string.',
    example: 'n 7, edges 0-1 0-2 1-4 1-5 2-3 2-6, labels abaedcd → 2 1 1 1 1 1 1.',
    intuition: 'Every subtree needs a count of 26 letters, which you could build by merging children’s counts, but that copies a lot. A neater trick: keep one global count array. When you enter a node, note the count of its letter; when you leave after visiting its subtree, the count has grown by exactly the number of matching nodes below, itself included.',
    pattern: { name: 'Enter/exit difference on a global counter', signals: ['Per-subtree counts', 'Small alphabet'] },
    viz: 'traversal',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Enter 0 (a): count[a] = 0. Its subtree adds a at 0 and at 2.', state: '' },
        { note: 'Leave 0: count[a] = 2, so the answer for 0 is 2 − 0.', state: '2' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Merge children’s count arrays', idea: 'Each node returns 26 counts, added up the tree.', code: java`
// int[26] per node, added into the parent`, tc: 'O(26 · n)', sc: 'O(26 · n)', why: 'Works, but uses a lot of arrays.' },
      { level: 'optimal', name: 'One global counter, iterative DFS', idea: 'Answer = count on exit − count on entry.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] eu = new int[n - 1], ev = new int[n - 1], deg = new int[n + 1];
        for (int i = 0; i < n - 1; i++) { eu[i] = ni(); ev[i] = ni(); deg[eu[i] + 1]++; deg[ev[i] + 1]++; }
        for (int i = 0; i < n; i++) deg[i + 1] += deg[i];
        int[] adj = new int[2 * (n - 1)], pos = deg.clone();
        for (int i = 0; i < n - 1; i++) { adj[pos[eu[i]]++] = ev[i]; adj[pos[ev[i]]++] = eu[i]; }
        int c;
        while ((c = in.read()) < 'a') { }
        int[] lab = new int[n];
        for (int i = 0; i < n; i++) { lab[i] = c - 'a'; c = in.read(); }
        int[] cnt = new int[26], enter = new int[n], ans = new int[n], par = new int[n], it = new int[n], stack = new int[n];
        int top = 0;
        stack[top++] = 0; par[0] = -1; it[0] = deg[0]; enter[0] = cnt[lab[0]]++;
        while (top > 0) {
            int u = stack[top - 1];
            if (it[u] < deg[u + 1]) {
                int v = adj[it[u]++];
                if (v == par[u]) continue;
                par[v] = u; it[v] = deg[v]; enter[v] = cnt[lab[v]]++;
                stack[top++] = v;
            } else {
                ans[u] = cnt[lab[u]] - enter[u];
                top--;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each node is entered and left once.', gain: 'One array of 26 instead of one per node.' },
    ],
    edgeCases: ['A chain of 10⁵ nodes: no recursion here.', 'Edges come in either direction.', 'All labels the same: answers are subtree sizes.'],
    related: ['lc-minimum-time-to-collect-all-apples-in-a-tree', 'a2z-max-depth', 'lc-sum-of-distances-in-tree'],
  },
];
