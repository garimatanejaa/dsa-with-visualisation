import { java } from '../../content/util';
import type { Lesson } from './types';

export const TREE_A: Lesson[] = [
  {
    id: 'cses-1674',
    gist: 'A company is a tree: employee 1 is the general director and everyone else has one direct boss. For every employee, count everyone below them (direct and indirect).',
    example: 'bosses of 2..5 = 1, 1, 2, 3 → 4 1 1 0 0',
    intuition:
      'An employee\'s subordinates are their direct reports plus all of those reports\' subordinates. So size[u] = Σ (size[child] + 1). Compute children before parents: a BFS from the root and then a pass in reverse BFS order does exactly that, with no recursion.',
    pattern: { name: 'Subtree sizes (post-order DP on a tree)', signals: ['Rooted tree given as parent array', 'Answer for each node depends on its subtree', 'n up to 2·10^5 (avoid deep recursion)'] },
    dryRun: {
      input: 'boss[2] = 1, boss[3] = 1, boss[4] = 2, boss[5] = 3',
      steps: [
        { note: 'BFS order from 1.', state: '1, 2, 3, 4, 5' },
        { note: 'Reverse: 5 and 4 are leaves.', state: 'sub[3] += 1, sub[2] += 1' },
        { note: '3: sub[1] += sub[3] + 1.', state: 'sub[1] = 2' },
        { note: '2: sub[1] += sub[2] + 1.', state: 'sub[1] = 4' },
        { note: 'Print.', state: '4 1 1 0 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Walk up from every employee',
        idea: 'For each employee, climb the boss chain and add 1 to every boss on the way.',
        code: java`
int[] count(int n, int[] boss) {
    int[] sub = new int[n + 1];
    for (int v = 2; v <= n; v++)
        for (int b = boss[v]; b != 0; b = boss[b]) sub[b]++;
    return sub;
}`,
        tc: 'O(n · depth), up to O(n²)',
        sc: 'O(n)',
        why: 'A single long chain gives n²/2 steps.',
      },
      {
        level: 'optimal',
        name: 'BFS order, then add up in reverse',
        idea: 'Children always come after their boss in BFS order, so reversing it processes children first.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int[] boss = new int[n + 1], head = new int[n + 1], next = new int[n + 1];
        java.util.Arrays.fill(head, -1);
        for (int v = 2; v <= n; v++) {
            st.nextToken(); boss[v] = (int) st.nval;
            next[v] = head[boss[v]]; head[boss[v]] = v;
        }
        int[] order = new int[n];
        int tail = 0;
        order[tail++] = 1;
        for (int i = 0; i < tail; i++)
            for (int c = head[order[i]]; c != -1; c = next[c]) order[tail++] = c;
        int[] sub = new int[n + 1];
        for (int i = n - 1; i > 0; i--) {
            int v = order[i];
            sub[boss[v]] += sub[v] + 1;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(sub[i]).append(i < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Each employee is visited twice.',
        gain: 'Each subtree total is computed once and passed up, instead of every employee climbing the whole chain.',
      },
    ],
    edgeCases: ['A chain of 2·10^5 employees overflows recursion in Java; the BFS order avoids it.', 'Do not assume a boss has a smaller number than the employee.'],
    related: ['cses-1131', 'cses-1133', '/t/trees'],
    viz: 'traversal',
  },
  {
    id: 'cses-1130',
    gist: 'In a tree, pick as many edges as possible so that no two picked edges share a node (a maximum matching).',
    example: 'edges 1–2, 1–3, 3–4, 3–5 → 2',
    intuition:
      'Look at a leaf. Its only possible partner is its parent, and matching them never hurts: any matching that uses the parent elsewhere can swap that edge for the leaf edge. So work from the bottom up and match a node with its parent whenever both are still free.',
    pattern: { name: 'Greedy from the leaves (or DP with take / skip)', signals: ['Tree', 'Pick edges or nodes with a "no two adjacent" rule', 'Maximise a count'] },
    dryRun: {
      input: '1–2, 1–3, 3–4, 3–5 (root 1)',
      steps: [
        { note: 'Reverse BFS order: 5, 4, 3, 2, 1.', state: 'all free' },
        { note: '5 and parent 3 are free: match.', state: 'matched {5, 3}, count 1' },
        { note: '4: parent 3 is taken.', state: 'count 1' },
        { note: '3: already matched.', state: 'count 1' },
        { note: '2 and parent 1 are free: match.', state: 'count 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'DP with two states',
        idea: 'dp0[u] = best in u\'s subtree with u free; dp1[u] = best with u matched to a child.',
        code: java`
// dp0[u] = Σ max(dp0[c], dp1[c])
// dp1[u] = max over child c of dp0[u] − max(dp0[c], dp1[c]) + dp0[c] + 1
// answer = max(dp0[root], dp1[root])
// Correct and O(n), but more to write and easy to get wrong in an interview.`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Linear, but the greedy below is simpler and just as fast.',
      },
      {
        level: 'optimal',
        name: 'Leaves-first greedy',
        idea: 'Process nodes in reverse BFS order; match a free node with its free parent.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        List<Integer>[] adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < n - 1; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); adj[b].add(a);
        }
        int[] order = new int[n], par = new int[n + 1];
        int tail = 0;
        order[tail++] = 1;
        par[1] = -1;
        for (int i = 0; i < tail; i++) {
            int u = order[i];
            for (int v : adj[u]) if (v != par[u]) { par[v] = u; order[tail++] = v; }
        }
        boolean[] used = new boolean[n + 1];
        int count = 0;
        for (int i = n - 1; i > 0; i--) {
            int v = order[i], p = par[v];
            if (!used[v] && !used[p]) { used[v] = used[p] = true; count++; }
        }
        System.out.println(count);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One BFS and one reverse pass.',
        gain: 'The exchange argument removes the need for two DP states.',
      },
    ],
    edgeCases: ['n = 1 has no edges: answer 0.', 'Reverse BFS order guarantees children are handled before parents.'],
    related: ['cses-1674', 'cses-1131', '/t/greedy'],
  },
  {
    id: 'cses-1131',
    gist: 'Find the diameter of a tree: the number of edges on its longest path.',
    example: 'edges 1–2, 1–3, 3–4, 3–5 → 3',
    intuition:
      'Start anywhere and walk to the farthest node A. A must be an end of some longest path. Then the farthest node from A is the other end, and that distance is the diameter. Two BFS runs, no DP needed.',
    pattern: { name: 'Two BFS (farthest from farthest)', signals: ['Longest path in a tree', 'Unweighted (or non-negative) edges', 'Tree, not a general graph'] },
    dryRun: {
      input: '1–2, 1–3, 3–4, 3–5',
      steps: [
        { note: 'BFS from 1: distances 2:1, 3:1, 4:2, 5:2.', state: 'farthest A = 4' },
        { note: 'BFS from 4: 3:1, 1:2, 5:2, 2:3.', state: 'farthest B = 2' },
        { note: 'Distance A to B.', state: 'diameter 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every node',
        idea: 'The diameter is the largest distance found from any start.',
        code: java`
int diameter(List<Integer>[] adj, int n) {
    int best = 0;
    for (int s = 1; s <= n; s++) {
        int[] d = bfs(adj, n, s);
        for (int v = 1; v <= n; v++) best = Math.max(best, d[v]);
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '2·10^5 BFS runs.',
      },
      {
        level: 'optimal',
        name: 'Two BFS',
        idea: 'BFS from 1 to find A; BFS from A; the largest distance is the answer.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static List<Integer>[] adj;
    static int n;
    static int[] bfs(int s) {
        int[] d = new int[n + 1];
        Arrays.fill(d, -1);
        int[] q = new int[n];
        int head = 0, tail = 0;
        q[tail++] = s; d[s] = 0;
        while (head < tail) {
            int u = q[head++];
            for (int v : adj[u]) if (d[v] < 0) { d[v] = d[u] + 1; q[tail++] = v; }
        }
        return d;
    }
    static int farthest(int[] d) {
        int best = 1;
        for (int v = 1; v <= n; v++) if (d[v] > d[best]) best = v;
        return best;
    }
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); n = (int) st.nval;
        adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < n - 1; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); adj[b].add(a);
        }
        int a = farthest(bfs(1));
        int[] d = bfs(a);
        System.out.println(d[farthest(d)]);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Two linear BFS runs.',
        gain: 'One fact about trees (the farthest node from anywhere is a diameter end) replaces n searches with two.',
      },
    ],
    edgeCases: ['n = 1 gives 0.', 'The two-BFS trick needs a tree with non-negative weights; it fails on general graphs.'],
    related: ['cses-1132', 'cses-1133', '/t/trees'],
    viz: 'graph',
  },
  {
    id: 'cses-1132',
    gist: 'For every node of a tree, find the largest distance from it to any other node.',
    example: 'edges 1–2, 1–3, 3–4, 3–5 → 2 3 2 3 3',
    intuition:
      'The farthest node from any node is always one of the two ends of a diameter. So find both ends A and B (two BFS runs), take distances from each, and every node\'s answer is the larger of the two.',
    pattern: { name: 'Diameter endpoints give every eccentricity', signals: ['For every node, farthest distance', 'Tree', 'Building on Tree Diameter'] },
    dryRun: {
      input: '1–2, 1–3, 3–4, 3–5',
      steps: [
        { note: 'Diameter ends: A = 4, B = 2.', state: 'two BFS' },
        { note: 'Distances from 4.', state: '[2, 3, 1, 0, 2]' },
        { note: 'Distances from 2.', state: '[1, 0, 2, 3, 3]' },
        { note: 'Take the larger per node.', state: '2 3 2 3 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every node',
        idea: 'Each node\'s answer is the max of its own BFS distances.',
        code: java`
int[] ecc(List<Integer>[] adj, int n) {
    int[] out = new int[n + 1];
    for (int s = 1; s <= n; s++) {
        int[] d = bfs(adj, n, s);
        for (int v = 1; v <= n; v++) out[s] = Math.max(out[s], d[v]);
    }
    return out;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n BFS runs.',
      },
      {
        level: 'optimal',
        name: 'Three BFS from the diameter ends',
        idea: 'BFS from 1 → A; BFS from A → B; BFS from B. Answer = max(dA, dB).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static List<Integer>[] adj;
    static int n;
    static int[] bfs(int s) {
        int[] d = new int[n + 1];
        Arrays.fill(d, -1);
        int[] q = new int[n];
        int head = 0, tail = 0;
        q[tail++] = s; d[s] = 0;
        while (head < tail) {
            int u = q[head++];
            for (int v : adj[u]) if (d[v] < 0) { d[v] = d[u] + 1; q[tail++] = v; }
        }
        return d;
    }
    static int farthest(int[] d) {
        int best = 1;
        for (int v = 1; v <= n; v++) if (d[v] > d[best]) best = v;
        return best;
    }
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); n = (int) st.nval;
        adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < n - 1; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); adj[b].add(a);
        }
        int a = farthest(bfs(1));
        int[] da = bfs(a);
        int[] db = bfs(farthest(da));
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) sb.append(Math.max(da[v], db[v])).append(v < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Three BFS runs.',
        gain: 'All n answers come from just two distance arrays.',
      },
    ],
    edgeCases: ['n = 1 prints 0.', 'Rerooting DP also solves it; the diameter trick is shorter.'],
    related: ['cses-1131', 'cses-1133', '/t/trees'],
  },
  {
    id: 'cses-1133',
    gist: 'For every node of a tree, find the sum of its distances to all other nodes.',
    example: 'edges 1–2, 1–3, 3–4, 3–5 → 6 9 5 8 8',
    intuition:
      'Compute the answer for the root once. Moving the root from u to a child c brings the sz[c] nodes in c\'s subtree one step closer and the other n − sz[c] nodes one step farther. So ans[c] = ans[u] + n − 2 · sz[c]. This is called rerooting.',
    pattern: { name: 'Rerooting DP', signals: ['Same question asked for every node as root', 'Answer changes by a simple formula along one edge', 'n up to 2·10^5'] },
    dryRun: {
      input: '1–2, 1–3, 3–4, 3–5 (n = 5)',
      steps: [
        { note: 'Subtree sizes from root 1.', state: 'sz 1:5, 2:1, 3:3, 4:1, 5:1' },
        { note: 'Root answer: sum of depths.', state: 'ans[1] = 1 + 1 + 2 + 2 = 6' },
        { note: 'Move to 2: 6 + 5 − 2·1.', state: 'ans[2] = 9' },
        { note: 'Move to 3: 6 + 5 − 2·3.', state: 'ans[3] = 5' },
        { note: 'Move to 4 and 5: 5 + 5 − 2·1.', state: 'ans[4] = ans[5] = 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every node',
        idea: 'Sum the BFS distances from each node.',
        code: java`
long[] sums(List<Integer>[] adj, int n) {
    long[] out = new long[n + 1];
    for (int s = 1; s <= n; s++) {
        int[] d = bfs(adj, n, s);
        for (int v = 1; v <= n; v++) out[s] += d[v];
    }
    return out;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n BFS runs.',
      },
      {
        level: 'optimal',
        name: 'Two passes: sizes up, answers down',
        idea: 'Reverse BFS order fills sizes and the root sum; BFS order then pushes answers to children.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        List<Integer>[] adj = new ArrayList[n + 1];
        for (int i = 1; i <= n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < n - 1; i++) {
            st.nextToken(); int a = (int) st.nval;
            st.nextToken(); int b = (int) st.nval;
            adj[a].add(b); adj[b].add(a);
        }
        int[] order = new int[n], par = new int[n + 1], depth = new int[n + 1];
        int tail = 0;
        order[tail++] = 1;
        par[1] = -1;
        for (int i = 0; i < tail; i++) {
            int u = order[i];
            for (int v : adj[u]) if (v != par[u]) { par[v] = u; depth[v] = depth[u] + 1; order[tail++] = v; }
        }
        long[] sz = new long[n + 1], ans = new long[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            int v = order[i];
            sz[v] += 1;
            if (i > 0) sz[par[v]] += sz[v];
            ans[1] += depth[v];
        }
        for (int i = 1; i < n; i++) {
            int v = order[i];
            ans[v] = ans[par[v]] + n - 2 * sz[v];
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) sb.append(ans[v]).append(v < n ? " " : "\n");
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Three linear passes.',
        gain: 'Each answer is derived from its parent\'s in O(1) instead of a fresh BFS.',
      },
    ],
    edgeCases: ['Sums reach about n²/2 = 2·10^10: use long.', 'Process children after parents in the second pass (BFS order).'],
    related: ['cses-1132', 'cses-1674', '/t/trees'],
  },
  {
    id: 'cses-1687',
    gist: 'A company tree is given by each employee\'s boss. Answer queries: who is the k-th boss above employee x (−1 if there is none)?',
    example: 'bosses 1, 1, 3, 3; query (4, 2) → 1',
    intuition:
      'Climbing one step at a time is too slow for deep trees. Precompute, for every employee, the boss 1, 2, 4, 8 … levels up. Then any k is a sum of powers of two, so you jump using the bits of k: at most 18 jumps.',
    pattern: { name: 'Binary lifting', signals: ['k-th ancestor queries', 'Many queries on a fixed tree', 'Depth can be up to n'] },
    dryRun: {
      input: 'boss[2] = 1, boss[3] = 1, boss[4] = 3, boss[5] = 3; query (4, 2)',
      steps: [
        { note: 'up[0]: direct bosses.', state: 'up0[4] = 3, up0[3] = 1' },
        { note: 'up[1]: two levels up.', state: 'up1[4] = up0[3] = 1' },
        { note: 'k = 2 = binary 10: use bit 1.', state: 'x = up1[4] = 1' },
        { note: 'Answer.', state: '1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Climb one boss at a time',
        idea: 'Follow boss[] k times.',
        code: java`
int kthBoss(int[] boss, int x, int k) {
    while (k-- > 0 && x != 0) x = boss[x];
    return x == 0 ? -1 : x;
}`,
        tc: 'O(k) per query',
        sc: 'O(n)',
        why: '2·10^5 queries on a chain of 2·10^5 is 4·10^10 steps.',
      },
      {
        level: 'optimal',
        name: 'Jump tables by powers of two',
        idea: 'up[j][v] = up[j − 1][up[j − 1][v]]; answer by walking the set bits of k.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); int q = (int) st.nval;
        final int LOG = 18;
        int[][] up = new int[LOG][n + 1];
        for (int v = 2; v <= n; v++) { st.nextToken(); up[0][v] = (int) st.nval; }
        for (int j = 1; j < LOG; j++)
            for (int v = 1; v <= n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st.nextToken(); int x = (int) st.nval;
            st.nextToken(); int k = (int) st.nval;
            for (int j = 0; j < LOG && x != 0; j++) if ((k >> j & 1) == 1) x = up[j][x];
            if (k >= (1 << LOG)) x = 0;
            sb.append(x == 0 ? -1 : x).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + q) log n)',
        sc: 'O(n log n)',
        why: '18 levels of n entries, 18 jumps per query.',
        gain: 'Any distance is at most 18 jumps once you have power-of-two shortcuts.',
      },
    ],
    edgeCases: ['Use 0 as "no boss" so jumping past the root stays at 0.', 'k larger than the depth must print −1.'],
    related: ['cses-1674', 'cses-1750', '/t/trees'],
  },
];
