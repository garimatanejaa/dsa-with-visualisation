import { java } from '../../content/util';
import type { Lesson } from './types';

const CSR = java`
    static int[] head, adj, wt;

    static void build(int n, int[] from, int[] to, int[] w) {
        int m = from.length;
        head = new int[n + 2];
        for (int i = 0; i < m; i++) head[from[i] + 1]++;
        for (int i = 1; i <= n + 1; i++) head[i] += head[i - 1];
        int[] pos = head.clone();
        adj = new int[m];
        wt = new int[m];
        for (int i = 0; i < m; i++) {
            adj[pos[from[i]]] = to[i];
            wt[pos[from[i]]++] = w == null ? 0 : w[i];
        }
    }`;

const SCC = java`
    static int K;

    // Kosaraju: comp[v] in 1..K, numbered in topological order of the condensed graph.
    static int[] scc(int n, int[] a, int[] b) {
        build(n, a, b, null);
        int[] ptr = new int[n + 1], stack = new int[n + 1], order = new int[n];
        boolean[] seen = new boolean[n + 1];
        int cnt = 0;
        for (int s = 1; s <= n; s++) {
            if (seen[s]) continue;
            int sp = 0;
            stack[sp++] = s;
            seen[s] = true;
            ptr[s] = head[s];
            while (sp > 0) {
                int u = stack[sp - 1];
                if (ptr[u] < head[u + 1]) {
                    int v = adj[ptr[u]++];
                    if (!seen[v]) { seen[v] = true; ptr[v] = head[v]; stack[sp++] = v; }
                } else {
                    order[cnt++] = u;
                    sp--;
                }
            }
        }
        build(n, b, a, null);
        int[] comp = new int[n + 1];
        K = 0;
        for (int i = n - 1; i >= 0; i--) {
            int s = order[i];
            if (comp[s] != 0) continue;
            K++;
            int sp = 0;
            stack[sp++] = s;
            comp[s] = K;
            while (sp > 0) {
                int u = stack[--sp];
                for (int e = head[u]; e < head[u + 1]; e++)
                    if (comp[adj[e]] == 0) { comp[adj[e]] = K; stack[sp++] = adj[e]; }
            }
        }
        return comp;
    }`;

export const GRAPH_D: Lesson[] = [
  {
    id: 'cses-1683',
    gist: 'Planets are joined by one-way teleporters. Two planets share a kingdom when each can reach the other. Label every planet with its kingdom.',
    example: 'the sample → 2 kingdoms: {1, 2, 3} and {4, 5}',
    intuition:
      'A kingdom is a strongly connected component. Kosaraju’s idea: do a DFS and record planets in the order they finish. The planet that finishes last sits in a component nothing else can enter from outside, a “source” component. Now reverse every teleporter. From that planet, the reversed graph can only reach its own component, because the edges that left the component now point into it and the edges that came in no longer exist. Peel components off one at a time in decreasing finish order.',
    pattern: { name: 'Strongly connected components (Kosaraju)', signals: ['“Mutually reachable” groups', 'Directed graph that may have cycles', 'Need to collapse cycles into single nodes'] },
    dryRun: {
      input: '1→2, 2→3, 3→1, 3→4, 4→5, 5→4',
      steps: [
        { note: 'DFS from 1: 1 → 2 → 3 → 4 → 5. 5 finishes, then 4, 3, 2, 1.', state: 'finish order 5, 4, 3, 2, 1' },
        { note: 'Reverse the edges. Start from 1, the last to finish. It reaches 3 and 2 backwards.', state: 'kingdom 1 = {1, 2, 3}' },
        { note: 'Next unlabelled in decreasing finish order is 4. It reaches 5.', state: 'kingdom 2 = {4, 5}' },
        { note: 'Print the count and the labels.', state: '2 / 1 1 1 2 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Reachability from every planet',
        idea: 'BFS from each planet; a and b share a kingdom when each BFS sees the other.',
        code: java`
boolean[][] reach = new boolean[n + 1][];
for (int s = 1; s <= n; s++) reach[s] = bfs(s);
for (int a = 1; a <= n; a++)
    if (label[a] == 0) {
        k++;
        for (int b = a; b <= n; b++) if (reach[a][b] && reach[b][a]) label[b] = k;
    }`,
        tc: 'O(n · (n + m))',
        sc: 'O(n²)',
        why: 'An n × n table is 10^10 cells for 10^5 planets.',
      },
      {
        level: 'better',
        name: 'Tarjan or Kosaraju with recursion',
        idea: 'One DFS with low-link values, or Kosaraju’s two passes, written recursively.',
        code: java`
static void dfs1(int u) {
    seen[u] = true;
    for (int v : out[u]) if (!seen[v]) dfs1(v);
    order.add(u);
}
static void dfs2(int u, int k) {
    comp[u] = k;
    for (int v : in[u]) if (comp[v] == 0) dfs2(v, k);
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Linear, but a chain of 10^5 planets overflows Java’s call stack.',
        gain: 'From n searches down to two linear passes.',
      },
      {
        level: 'optimal',
        name: 'Iterative Kosaraju',
        idea: 'First pass with an explicit stack and edge pointers for finish order; second pass on reversed edges.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}
${SCC}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = new int[m], b = new int[m];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            a[i] = Integer.parseInt(st.nextToken());
            b[i] = Integer.parseInt(st.nextToken());
        }
        int[] comp = scc(n, a, b);
        StringBuilder sb = new StringBuilder().append(K).append('\n');
        for (int v = 1; v <= n; v++) sb.append(comp[v]).append(v == n ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Two passes over the graph, with no recursion.',
        gain: 'Same linear work, and safe for deep graphs.',
      },
    ],
    edgeCases: ['No teleporters: every planet is its own kingdom', 'Self-loops change nothing', 'Any labelling is accepted, so yours can differ from the sample'],
    related: ['cses-1682', 'cses-1686', 'cses-1684', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1684',
    gist: 'Each family member makes two wishes about pizza toppings (“include x” or “leave out x”). Choose toppings so every member gets at least one wish, or say IMPOSSIBLE.',
    example: '“+1 or +2”, “−1 or +3”, “+4 or −2” → for example − + + + −',
    intuition:
      'Each wish pair is a clause “A or B”. That is the same as two implications: if A is false then B must be true, and if B is false then A must be true. Build a graph on the 2m statements “topping i is on” and “topping i is off” with these implications. If “on” and “off” for the same topping can reach each other, they sit in one strongly connected component and no choice works. Otherwise pick, for each topping, the statement whose component comes later in topological order; the implications never force a contradiction that way.',
    pattern: { name: '2-SAT with implication graph and SCC', signals: ['Each constraint names exactly two yes/no choices', '“At least one of these two”', 'Find any assignment or report none'] },
    dryRun: {
      input: '(+1 ∨ +2), (−1 ∨ +3), (+4 ∨ −2)',
      steps: [
        { note: 'Clause 1 gives −1 → +2 and −2 → +1.', state: '2 edges' },
        { note: 'Clause 2 gives +1 → +3 and −3 → −1. Clause 3 gives −4 → −2 and +2 → +4.', state: '6 edges' },
        { note: 'No topping has “on” and “off” in the same component.', state: 'satisfiable' },
        { note: 'For each topping take the side later in topological order.', state: 'one valid choice' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every topping set',
        idea: 'Check all 2^m on/off choices against every member.',
        code: java`
for (int mask = 0; mask < (1 << m); mask++) {
    boolean ok = true;
    for (int i = 0; i < n && ok; i++)
        ok = holds(wish1[i], mask) || holds(wish2[i], mask);
    if (ok) { print(mask); return; }
}
print("IMPOSSIBLE");`,
        tc: 'O(2^m · n)',
        sc: 'O(n)',
        why: 'm goes up to 10^5, so 2^m is hopeless.',
      },
      {
        level: 'better',
        name: 'Guess and propagate',
        idea: 'Set a topping, follow implications, and undo if you hit a clash.',
        code: java`
// For each unset topping: try "on", follow forced choices with a BFS;
// on a clash, undo and try "off". Each topping can cost O(n + m).`,
        tc: 'O(m · (n + m))',
        sc: 'O(n + m)',
        why: 'Correct for 2-SAT, but quadratic in the worst case.',
        gain: 'Polynomial, because two-choice clauses only ever force single values.',
      },
      {
        level: 'optimal',
        name: 'Implication graph and SCC order',
        idea: 'Contradiction ⇔ x and ¬x in one component; otherwise x is on when its component comes later.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}
${SCC}

    // topping x "on" is node 2x - 1, "off" is node 2x
    static int lit(char sign, int x) { return sign == '+' ? 2 * x - 1 : 2 * x; }
    static int neg(int v) { return v % 2 == 1 ? v + 1 : v - 1; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = new int[2 * n], b = new int[2 * n];
        for (int i = 0; i < n; i++) {
            st = new StringTokenizer(br.readLine());
            int p = lit(st.nextToken().charAt(0), Integer.parseInt(st.nextToken()));
            int q = lit(st.nextToken().charAt(0), Integer.parseInt(st.nextToken()));
            a[2 * i] = neg(p); b[2 * i] = q;
            a[2 * i + 1] = neg(q); b[2 * i + 1] = p;
        }
        int[] comp = scc(2 * m, a, b);
        StringBuilder sb = new StringBuilder();
        for (int x = 1; x <= m; x++) {
            int on = comp[2 * x - 1], off = comp[2 * x];
            if (on == off) { System.out.println("IMPOSSIBLE"); return; }
            sb.append(on > off ? '+' : '-').append(x == m ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Kosaraju numbers components in topological order, so “later” means nothing it implies can turn it false.',
        gain: 'From exponential guessing to one SCC run.',
      },
    ],
    edgeCases: ['A member wishing “+x or −x” always gets a wish; it adds harmless edges', 'The same wish twice, like “+3 or +3”, forces topping 3 on', 'Toppings nobody mentions can be either; any valid answer is accepted'],
    related: ['cses-1683', 'cses-1668', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1686',
    gist: 'Rooms hold coins and are joined by one-way tunnels. Start and end anywhere and find the most coins one walk can collect (each room counts once).',
    example: 'coins 4 5 2 7, tunnels 1⇄2, 1→3, 2→4 → 16',
    intuition:
      'Inside a strongly connected group of rooms you can visit every room and leave by any exit, so collapse each group into one big room holding their total. The collapsed graph has no cycles. Now it is “heaviest path in a DAG”: best[c] = coins in c plus the best of what c leads to. Kosaraju already numbers the groups in topological order, so filling best from the last group backwards works.',
    pattern: { name: 'SCC condensation, then DP on the DAG', signals: ['Cycles where you can loop freely', 'Each node counts once', 'Best path otherwise'] },
    dryRun: {
      input: 'coins [4, 5, 2, 7], edges 1→2, 2→1, 1→3, 2→4',
      steps: [
        { note: 'Components: {1, 2} with 9 coins, {3} with 2, {4} with 7.', state: 'groups 9, 2, 7' },
        { note: 'Condensed edges: {1,2} → {3}, {1,2} → {4}.', state: 'DAG' },
        { note: 'best{3} = 2, best{4} = 7, best{1,2} = 9 + max(2, 7) = 16.', state: '16' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every walk',
        idea: 'DFS every walk from every room and track distinct rooms collected.',
        code: java`
// From each room, explore walks while the set of collected rooms grows.
// The number of different sets is exponential.`,
        tc: 'Exponential',
        sc: 'O(n)',
        why: 'Cycles let walks wander and revisit, so the state is a whole set of rooms.',
      },
      {
        level: 'optimal',
        name: 'Condense, then fill best backwards',
        idea: 'Kosaraju gives groups in topological order; best[c] = sum[c] + max best of successors.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}
${SCC}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        long[] coins = new long[n + 1];
        st = new StringTokenizer(br.readLine());
        for (int i = 1; i <= n; i++) coins[i] = Long.parseLong(st.nextToken());
        int[] a = new int[m], b = new int[m];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            a[i] = Integer.parseInt(st.nextToken());
            b[i] = Integer.parseInt(st.nextToken());
        }
        int[] comp = scc(n, a, b);
        long[] sum = new long[K + 1], best = new long[K + 1];
        for (int v = 1; v <= n; v++) sum[comp[v]] += coins[v];
        int[] ca = new int[m], cb = new int[m];
        for (int i = 0; i < m; i++) { ca[i] = comp[a[i]]; cb[i] = comp[b[i]]; }
        build(K, ca, cb, null);
        long answer = 0;
        for (int c = K; c >= 1; c--) {
            long next = 0;
            for (int e = head[c]; e < head[c + 1]; e++)
                if (adj[e] != c) next = Math.max(next, best[adj[e]]);
            best[c] = sum[c] + next;
            answer = Math.max(answer, best[c]);
        }
        System.out.println(answer);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'An edge between two groups always goes from a smaller number to a larger one, so successors are filled first.',
        gain: 'Cycles disappear, and the rest is a linear DAG DP.',
      },
    ],
    edgeCases: ['One room: its coins', 'Totals reach 10^14, so use long', 'Several separate parts: take the best over all groups'],
    related: ['cses-1683', 'cses-1680', 'cses-1681', '/t/dynamic-programming'],
    viz: 'graph',
  },
  {
    id: 'cses-1691',
    gist: 'Find a closed route from crossing 1 that walks every two-way street exactly once, or print IMPOSSIBLE.',
    example: '6 crossings, 8 streets → a route of 9 crossings starting and ending at 1',
    intuition:
      'Each time a closed route passes through a crossing it uses two of its streets, one in and one out. So every crossing needs an even number of streets, and all streets must be connected to crossing 1. When both hold, Hierholzer’s algorithm builds the route: walk unused streets until you get stuck (you can only get stuck back where you started), then back up and splice in a new loop from the first crossing that still has unused streets.',
    pattern: { name: 'Euler circuit (Hierholzer)', signals: ['Use every edge exactly once', 'Closed route', 'All degrees even'] },
    dryRun: {
      input: 'the sample streets',
      steps: [
        { note: 'Every crossing has an even number of streets.', state: 'degrees OK' },
        { note: 'Walk from 1 along unused streets until stuck at 1.', state: 'first loop' },
        { note: 'Back up; at a crossing with unused streets, walk a new loop and splice it in.', state: 'loops merged' },
        { note: 'All 8 streets used: the route has 9 crossings.', state: 'valid route' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Backtracking over streets',
        idea: 'Try every order of unused streets from crossing 1.',
        code: java`
static boolean go(int u, int used) {
    if (used == m) return u == 1;
    for (int e : streetsAt(u)) if (!usedEdge[e]) {
        usedEdge[e] = true; path.add(other(e, u));
        if (go(other(e, u), used + 1)) return true;
        usedEdge[e] = false; path.removeLast();
    }
    return false;
}`,
        tc: 'Exponential',
        sc: 'O(m)',
        why: 'Wrong choices are only discovered deep in the search.',
      },
      {
        level: 'better',
        name: 'Fleury’s algorithm',
        idea: 'Never cross a bridge unless you must; check bridges with a DFS each step.',
        code: java`
// At each crossing, prefer a street whose removal keeps the graph connected.
// Checking that costs a DFS, so the total is O(m²).`,
        tc: 'O(m²)',
        sc: 'O(n + m)',
        why: 'Correct, but a connectivity check per street is too slow for 2·10^5 streets.',
        gain: 'No backtracking: each step is safe by the bridge rule.',
      },
      {
        level: 'optimal',
        name: 'Iterative Hierholzer',
        idea: 'Check even degrees, walk with a stack and per-crossing edge pointers, and verify every street was used.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] from = new int[2 * m], to = new int[2 * m], id = new int[2 * m], deg = new int[n + 1];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
            from[2 * i] = a; to[2 * i] = b; id[2 * i] = i;
            from[2 * i + 1] = b; to[2 * i + 1] = a; id[2 * i + 1] = i;
            deg[a]++; deg[b]++;
        }
        for (int v = 1; v <= n; v++)
            if (deg[v] % 2 == 1) { System.out.println("IMPOSSIBLE"); return; }
        build(n, from, to, id);
        int[] ptr = head.clone(), stack = new int[m + 2], route = new int[m + 1];
        boolean[] used = new boolean[m];
        int sp = 0, cnt = 0;
        stack[sp++] = 1;
        while (sp > 0) {
            int u = stack[sp - 1];
            while (ptr[u] < head[u + 1] && used[wt[ptr[u]]]) ptr[u]++;
            if (ptr[u] == head[u + 1]) {
                route[cnt++] = u;
                sp--;
            } else {
                int e = ptr[u]++;
                used[wt[e]] = true;
                stack[sp++] = adj[e];
            }
        }
        if (cnt != m + 1) { System.out.println("IMPOSSIBLE"); return; }
        StringBuilder sb = new StringBuilder();
        for (int i = cnt - 1; i >= 0; i--) sb.append(route[i]).append(i == 0 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each street is used once and each pointer only moves forward.',
        gain: 'Linear: loops are spliced in by the stack automatically.',
      },
    ],
    edgeCases: ['A crossing with odd degree: IMPOSSIBLE', 'Streets in a part not connected to crossing 1: fewer than m + 1 crossings come out, so IMPOSSIBLE', 'Crossings with no streets at all are fine'],
    related: ['cses-1693', 'cses-1692', 'cses-1669', '/t/graphs'],
    viz: 'graph',
  },
  {
    id: 'cses-1692',
    gist: 'Build the shortest bit string that contains every n-bit string as a substring.',
    example: 'n = 2 → 00110 (contains 00, 01, 11, 10)',
    intuition:
      'There are 2^n different n-bit strings, and a string of length L has L − n + 1 windows, so L is at least 2^n + n − 1. To reach that, every window must be new. Think of each (n − 1)-bit string as a node, and each n-bit string as an edge from its first n − 1 bits to its last n − 1 bits. Every node has two edges out and two in, so an Euler circuit exists. Walking it and writing one bit per edge lists every n-bit string exactly once.',
    pattern: { name: 'De Bruijn graph and Euler circuit', signals: ['Every pattern of length n exactly once', 'Overlapping windows', 'Shortest string covering all words'] },
    dryRun: {
      input: 'n = 2',
      steps: [
        { note: 'Nodes are 1-bit strings 0 and 1. Each node has edges for appending 0 or 1.', state: '0→0, 0→1, 1→0, 1→1' },
        { note: 'Hierholzer from 0 uses all four edges.', state: 'bits written: 0, 1, 1, 0' },
        { note: 'Start with n − 1 = 1 zero, then append the bits.', state: '00110' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search over strings',
        idea: 'Extend a string bit by bit and backtrack when a window repeats.',
        code: java`
static boolean go(StringBuilder s, Set<String> seen) {
    if (seen.size() == (1 << n)) return true;
    for (char c : "01".toCharArray()) {
        s.append(c);
        String w = s.substring(s.length() - n);
        if (!seen.contains(w)) { seen.add(w); if (go(s, seen)) return true; seen.remove(w); }
        s.setLength(s.length() - 1);
    }
    return false;
}`,
        tc: 'Exponential in the worst case',
        sc: 'O(2^n)',
        why: 'Backtracking can wander a long way before it hits a dead end.',
      },
      {
        level: 'optimal',
        name: 'Euler circuit on (n − 1)-bit nodes',
        idea: 'Hierholzer with two edges per node; the string is n − 1 zeros plus the bits of the circuit.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int nodes = 1 << (n - 1), mask = nodes - 1, edges = 1 << n;
        int[] ptr = new int[nodes], stack = new int[edges + 1], bit = new int[edges + 1];
        StringBuilder bits = new StringBuilder();
        int sp = 0;
        stack[sp] = 0;
        bit[sp++] = -1;
        while (sp > 0) {
            int u = stack[sp - 1];
            if (ptr[u] < 2) {
                int b = ptr[u]++;
                stack[sp] = ((u << 1) | b) & mask;
                bit[sp++] = b;
            } else {
                sp--;
                if (bit[sp] >= 0) bits.append((char) ('0' + bit[sp]));
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n - 1; i++) sb.append('0');
        sb.append(bits.reverse());
        System.out.println(sb);
    }
}`,
        tc: 'O(2^n)',
        sc: 'O(2^n)',
        why: 'Each of the 2^n edges is walked once; every node has equal in and out degree, so the circuit always exists.',
        gain: 'No search at all: the graph guarantees the answer.',
      },
    ],
    edgeCases: ['n = 1: “01” (length 2)', 'Length is always 2^n + n − 1', 'Any valid shortest string is accepted'],
    related: ['cses-1691', 'cses-1693', '/t/graphs'],
  },
  {
    id: 'cses-1693',
    gist: 'Go from level 1 to level n using every one-way teleporter exactly once, or print IMPOSSIBLE.',
    example: 'the sample → 1 3 1 2 4 2 5',
    intuition:
      'This is an Euler path in a directed graph. In the middle of the path you leave a level as often as you enter it. Level 1 must have one more teleporter out than in, level n one more in than out, and every other level must be balanced. If that holds and every teleporter is reachable from level 1, Hierholzer’s walk from level 1 uses them all and ends at n.',
    pattern: { name: 'Directed Euler path (Hierholzer)', signals: ['Use every directed edge exactly once', 'Fixed start and end', 'Out-degree minus in-degree conditions'] },
    dryRun: {
      input: '1→2, 1→3, 2→4, 2→5, 3→1, 4→2',
      steps: [
        { note: 'Level 1: out 2, in 1. Level 5: in 1, out 0. Others balanced.', state: 'degrees OK' },
        { note: 'Walk from 1: 1 → 2 → 4 → 2 → 5, stuck at 5.', state: 'back up' },
        { note: 'Back at 1 there is still 1 → 3 → 1: splice that loop in.', state: 'all 6 used' },
        { note: 'Reverse the stack-pop order.', state: 'a valid route of 7 levels' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Backtracking over teleporters',
        idea: 'Try every unused teleporter at each level.',
        code: java`
// DFS over unused teleporters, undoing choices that get stuck early.
// Exponential when many choices look equally good.`,
        tc: 'Exponential',
        sc: 'O(m)',
        why: 'The search can make a bad early choice and only notice much later.',
      },
      {
        level: 'optimal',
        name: 'Degree check, then iterative Hierholzer',
        idea: 'Check the in/out balance, walk from 1 with a stack, and confirm m + 1 levels come out.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${CSR}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] a = new int[m], b = new int[m], in = new int[n + 1], out = new int[n + 1];
        for (int i = 0; i < m; i++) {
            st = new StringTokenizer(br.readLine());
            a[i] = Integer.parseInt(st.nextToken());
            b[i] = Integer.parseInt(st.nextToken());
            out[a[i]]++;
            in[b[i]]++;
        }
        boolean ok = out[1] - in[1] == 1 && in[n] - out[n] == 1;
        for (int v = 2; v < n && ok; v++) ok = in[v] == out[v];
        if (!ok) { System.out.println("IMPOSSIBLE"); return; }
        build(n, a, b, null);
        int[] ptr = head.clone(), stack = new int[m + 2], route = new int[m + 1];
        int sp = 0, cnt = 0;
        stack[sp++] = 1;
        while (sp > 0) {
            int u = stack[sp - 1];
            if (ptr[u] == head[u + 1]) {
                route[cnt++] = u;
                sp--;
            } else {
                stack[sp++] = adj[ptr[u]++];
            }
        }
        if (cnt != m + 1) { System.out.println("IMPOSSIBLE"); return; }
        StringBuilder sb = new StringBuilder();
        for (int i = cnt - 1; i >= 0; i--) sb.append(route[i]).append(i == 0 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each teleporter is followed once; the count check catches parts that level 1 can’t reach.',
        gain: 'From exponential search to one linear walk.',
      },
    ],
    edgeCases: ['Balanced degrees but a separate loop elsewhere: the walk misses it, so IMPOSSIBLE', 'Level 1 with in = out: no path can start there and end at n, so IMPOSSIBLE', 'Teleporters touching level n after you arrive are fine as long as degrees balance'],
    related: ['cses-1691', 'cses-1692', 'cses-1678', '/t/graphs'],
    viz: 'graph',
  },
];
