import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int b = in.read();
        while (b < '0' || b > '9') b = in.read();
        int r = 0;
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }`;

export const ADVG_A: Lesson[] = [
  {
    id: 'cses-3303',
    gist: 'Some cities have a shop. For every city, find the distance to the nearest shop in a different city, or −1 if there is none.',
    example: 'A shop city next to another shop city gets 1. A shop city whose component has no other shop gets −1.',
    intuition:
      'Without the “different city” rule this is one multi-source BFS from all shops at once. The rule only matters for shop cities: their nearest shop is themselves, so they need the second-nearest source. So run the multi-source BFS but let every city be reached by up to two different sources, keeping (source, distance) for each. Because BFS processes distances in order, the first two distinct sources to reach a city are its two nearest. A normal city reports its first distance; a shop city reports its second.',
    pattern: { name: 'Multi-source BFS keeping the two nearest sources', signals: ['Nearest special node for every node', 'A node must not count itself', 'Unweighted graph, n and m up to about 10^5'] },
    dryRun: {
      input: 'shops 2 4 5 7; roads 1–2, 1–3, 1–8, 2–4, 3–4, 5–6',
      steps: [
        { note: 'Distance 0: each shop reaches itself.', state: '2:(2,0) 4:(4,0) 5:(5,0) 7:(7,0)' },
        { note: 'Distance 1: 2 reaches 1 and 4; 4 reaches 2 and 3; 5 reaches 6.', state: 'shop 2 gets second source 4 at 1' },
        { note: 'Distance 2: 8 is reached from shop 2 through 1.', state: '' },
        { note: 'Shops 5 and 7 never get a second source.', state: '1 1 1 1 −1 1 −1 2 −1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every city',
        idea: 'Search outward from each city until a shop other than itself is found.',
        code: java`
for (int s = 1; s <= n; s++) ans[s] = bfsToOtherShop(s);`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: 'Up to 3·10^10 steps.',
      },
      {
        level: 'better',
        name: 'One BFS per shop',
        idea: 'BFS from each shop; every city keeps its best distance from a shop that isn’t itself.',
        code: java`
for (int s : shops) { int[] d = bfs(s); for (int v = 1; v <= n; v++) if (v != s) best[v] = Math.min(best[v], d[v]); }`,
        tc: 'O(k·(n + m))',
        sc: 'O(n + m)',
        why: 'Still quadratic when most cities have shops.',
        gain: 'Only shops start searches.',
      },
      {
        level: 'optimal',
        name: 'One BFS, two sources per city',
        idea: 'Each city accepts at most two different sources, so each is enqueued at most twice.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt(), k = nextInt();
        boolean[] shop = new boolean[n + 1];
        int[] shops = new int[k];
        for (int i = 0; i < k; i++) { shops[i] = nextInt(); shop[shops[i]] = true; }
        int[] head = new int[n + 1], nxt = new int[2 * m], to = new int[2 * m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            to[2 * i] = b; nxt[2 * i] = head[a]; head[a] = 2 * i;
            to[2 * i + 1] = a; nxt[2 * i + 1] = head[b]; head[b] = 2 * i + 1;
        }
        int[] src1 = new int[n + 1], d1 = new int[n + 1], d2 = new int[n + 1], seen = new int[n + 1];
        Arrays.fill(d2, -1);
        int[] qNode = new int[2 * n], qSrc = new int[2 * n], qDist = new int[2 * n];
        int qh = 0, qt = 0;
        for (int s : shops) {
            src1[s] = s; d1[s] = 0; seen[s] = 1;
            qNode[qt] = s; qSrc[qt] = s; qDist[qt++] = 0;
        }
        while (qh < qt) {
            int u = qNode[qh], src = qSrc[qh], d = qDist[qh++];
            for (int e = head[u]; e != -1; e = nxt[e]) {
                int v = to[e];
                if (seen[v] == 0) {
                    src1[v] = src; d1[v] = d + 1; seen[v] = 1;
                } else if (seen[v] == 1 && src1[v] != src) {
                    d2[v] = d + 1; seen[v] = 2;
                } else continue;
                qNode[qt] = v; qSrc[qt] = src; qDist[qt++] = d + 1;
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int v = 1; v <= n; v++) {
            int ans = shop[v] ? d2[v] : (seen[v] > 0 ? d1[v] : -1);
            sb.append(ans).append(v < n ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Every city is enqueued at most twice, so every edge is scanned at most four times.',
        gain: 'One search answers every city.',
      },
    ],
    edgeCases: [
      'A city with no road and no shop prints −1.',
      'A shop city reached first by itself (distance 0) must use its second source.',
      'm = 0: every shop city prints −1 and so does every other city.',
    ],
    related: ['cses-1667', 'cses-1192', '/t/graphs'],
  },
  {
    id: 'cses-1134',
    gist: 'Given the Prüfer code of a tree on nodes 1..n (n − 2 numbers), rebuild the tree and print its edges.',
    example: 'n = 5 and code 2 2 4 gives the edges 1–2, 2–3, 2–4, 4–5.',
    intuition:
      'The code was made by repeatedly removing the smallest leaf and writing down its neighbour. So a node appears in the code exactly (degree − 1) times, and that tells us every degree. To decode, do the same process forwards: the smallest node with degree 1 is the leaf that was removed first, and its neighbour is the next code value. Lower that neighbour’s degree; if it just became a leaf and is smaller than our scanning pointer, it is the next leaf right away. Otherwise move the pointer forward to the next degree-1 node. The last two nodes left are joined by the final edge.',
    pattern: { name: 'Prüfer decoding', signals: ['Sequence of n − 2 labels describing a tree', 'Count labelled trees (Cayley)', 'Rebuild a tree from leaf-removal order'] },
    dryRun: {
      input: 'n = 5, code 2 2 4',
      steps: [
        { note: 'Degrees: node 2 appears twice so degree 3; node 4 degree 2; others 1.', state: 'deg 1 3 1 2 1' },
        { note: 'Smallest leaf 1, joined to 2. Node 2 drops to 2.', state: '1–2' },
        { note: 'Next leaf 3, joined to 2. Node 2 drops to 1, but 2 < pointer 3, so 2 is the next leaf.', state: '2–3' },
        { note: 'Leaf 2 joined to 4. Node 4 drops to 1, it is the next leaf. Last edge 4–5.', state: '2–4, 4–5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan for the smallest leaf each time',
        idea: 'Search 1..n for the smallest unused node of degree 1 at every step.',
        code: java`
for (int v : code) { int leaf = 1; while (deg[leaf] != 1) leaf++; print(leaf, v); deg[leaf] = 0; deg[v]--; }`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '4·10^10 for n = 2·10^5.',
      },
      {
        level: 'better',
        name: 'Min-heap of leaves',
        idea: 'Keep current leaves in a priority queue.',
        code: java`
for (int v : code) { int leaf = pq.poll(); print(leaf, v); if (--deg[v] == 1) pq.add(v); }`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Fast enough; the heap is not even needed.',
        gain: 'Each leaf found in O(log n).',
      },
      {
        level: 'optimal',
        name: 'Pointer plus “new leaf is smaller” check',
        idea: 'A new leaf smaller than the pointer must be used immediately; otherwise the pointer moves forward.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] code = new int[n - 2], deg = new int[n + 2];
        for (int i = 1; i <= n; i++) deg[i] = 1;
        for (int i = 0; i < n - 2; i++) { code[i] = nextInt(); deg[code[i]]++; }
        int ptr = 1;
        while (deg[ptr] != 1) ptr++;
        int leaf = ptr;
        StringBuilder sb = new StringBuilder();
        for (int v : code) {
            sb.append(Math.min(leaf, v)).append(' ').append(Math.max(leaf, v)).append('\n');
            if (--deg[v] == 1 && v < ptr) leaf = v;            // the neighbour became the smallest leaf
            else {
                ptr++;
                while (deg[ptr] != 1) ptr++;
                leaf = ptr;
            }
        }
        sb.append(Math.min(leaf, n)).append(' ').append(Math.max(leaf, n)).append('\n');   // n is never removed
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The pointer only moves forward, so all its scanning adds up to n.',
        gain: 'Linear time, no heap.',
      },
    ],
    edgeCases: [
      'n = 3: one code value, two edges.',
      'Node n is never removed, so the last edge always ends at n.',
      'Used leaves keep degree 1 but the pointer has already passed them, so they are never picked again.',
    ],
    related: ['cses-1131', 'cses-1674', '/t/trees'],
  },
  {
    id: 'cses-1702',
    gist: 'You are given the preorder and inorder traversals of a binary tree with distinct labels. Print its postorder traversal.',
    example: 'Preorder 5 3 2 1 4 and inorder 3 5 1 2 4 give postorder 3 1 4 2 5.',
    intuition:
      'Preorder starts with the root. Finding that root in the inorder list splits inorder into the left subtree (before it) and the right subtree (after it), and their sizes tell you how to split the rest of preorder. Recursing gives the tree, and postorder is left, right, root. The recursion can be 10^5 deep on a skewed tree, so the optimal version builds the tree with an explicit stack and then prints postorder iteratively.',
    pattern: { name: 'Rebuild a binary tree from two traversals', signals: ['Preorder and inorder (or postorder and inorder) given', 'Distinct labels', 'Asked for another traversal'] },
    viz: 'traversal',
    dryRun: {
      input: 'pre 5 3 2 1 4; in 3 5 1 2 4',
      steps: [
        { note: 'Root 5. In inorder, 3 is left of 5; 1 2 4 are right.', state: 'left {3}, right {1, 2, 4}' },
        { note: 'Right subtree preorder 2 1 4: root 2, left 1, right 4.', state: '' },
        { note: 'Postorder: left subtree, right subtree, root.', state: '3 1 4 2 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recursive split with a linear search',
        idea: 'Search inorder for the root in every call.',
        code: java`
int root = pre[pl]; int k = il; while (in[k] != root) k++;
build(pl + 1, pl + k - il, il, k - 1); build(pl + k - il + 1, pr, k + 1, ir); out.add(root);`,
        tc: 'O(n²) on a skewed tree',
        sc: 'O(n) recursion',
        why: 'Slow and the recursion depth can overflow the stack.',
      },
      {
        level: 'better',
        name: 'Recursive split with a position array',
        idea: 'pos[label] = index in inorder makes each split O(1).',
        code: java`
int k = pos[pre[pl]];`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Fast, but still 10^5 levels of recursion on a chain.',
        gain: 'Linear time.',
      },
      {
        level: 'optimal',
        name: 'Stack-based construction, iterative postorder',
        idea: 'Walk preorder; while the stack top equals the next inorder value, pop (that subtree’s left side is finished); the next node is a right child of the last popped node, otherwise a left child of the top.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] pre = new int[n], ino = new int[n];
        for (int i = 0; i < n; i++) pre[i] = nextInt();
        for (int i = 0; i < n; i++) ino[i] = nextInt();
        int[] left = new int[n + 1], right = new int[n + 1], stack = new int[n];
        int top = 0, j = 0;
        stack[top++] = pre[0];
        for (int i = 1; i < n; i++) {
            int node = pre[i];
            if (stack[top - 1] != ino[j]) left[stack[top - 1]] = node;
            else {
                int last = 0;
                while (top > 0 && stack[top - 1] == ino[j]) { last = stack[--top]; j++; }
                right[last] = node;
            }
            stack[top++] = node;
        }
        // postorder = reverse of (root, right, left)
        int[] out = new int[n];
        int cnt = 0;
        top = 0;
        stack[top++] = pre[0];
        while (top > 0) {
            int u = stack[--top];
            out[cnt++] = u;
            if (left[u] != 0) stack[top++] = left[u];
            if (right[u] != 0) stack[top++] = right[u];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = n - 1; i >= 0; i--) sb.append(out[i]).append(i > 0 ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Every node is pushed and popped once in each phase.',
        gain: 'No recursion, so no stack overflow on a chain.',
      },
    ],
    edgeCases: [
      'n = 1: the postorder is the single label.',
      'A chain going only left or only right is the deepest case.',
      'Labels are 1..n, so 0 safely means “no child”.',
    ],
    related: ['cses-1674', '/t/trees', '/t/stacks-queues'],
  },
  {
    id: 'cses-1757',
    gist: 'Order n courses respecting prerequisites so that course 1 is done as early as possible, then course 2 as early as possible given that, and so on.',
    example: 'With 2 before 1 and 2 before 3, the order is 2 1 3 4.',
    intuition:
      'The tempting answer is “always take the smallest available course”, but that is the lexicographically smallest order, which is different. Example: 3 before 1, and 2 is free. Smallest-first gives 2 3 1, while putting 1 early gives 3 1 2. The fix is to think backwards: build the order from the end. Reverse every edge and repeatedly take the largest available course, which places big numbers as late as possible. Reversing that list puts small numbers as early as possible.',
    pattern: { name: 'Topological sort on the reversed graph with a max-heap', signals: ['Some items should appear as early as possible, in priority order', 'Not plain lexicographic order', 'DAG with n up to 10^5'] },
    dryRun: {
      input: 'n = 4; 2 before 1, 2 before 3',
      steps: [
        { note: 'Reversed edges: 1 → 2, 3 → 2. Available (nothing must come after them): 1, 3, 4.', state: 'heap {4, 3, 1}' },
        { note: 'Take 4, then 3, then 1. Now 2 is free.', state: '4 3 1' },
        { note: 'Take 2. Reverse the list.', state: '2 1 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try all orders',
        idea: 'Among valid orders, compare the positions of 1, then 2, and so on.',
        code: java`
// all permutations that respect the edges; pick the smallest position vector`,
        tc: 'O(n!·n)',
        sc: 'O(n)',
        why: 'Only for tiny n.',
      },
      {
        level: 'better',
        name: 'Place course i as early as possible, one by one',
        idea: 'For course 1, first take all its ancestors; then for course 2, and so on.',
        code: java`
for (int c = 1; c <= n; c++) if (!placed[c]) placeAncestorsThen(c);   // ancestors in which order?`,
        tc: 'O(n·(n + m))',
        sc: 'O(n + m)',
        why: 'Getting the order among ancestors right is itself the same problem, and it is quadratic.',
        gain: 'Shows what “as early as possible” means.',
      },
      {
        level: 'optimal',
        name: 'Reverse the edges, take the largest available, reverse the result',
        idea: 'Kahn’s algorithm on the reversed graph with a max-heap.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] head = new int[n + 1], nxt = new int[m], to = new int[m], indeg = new int[n + 1];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();                    // a before b: reversed edge b -> a
            to[i] = a; nxt[i] = head[b]; head[b] = i;
            indeg[a]++;
        }
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int v = 1; v <= n; v++) if (indeg[v] == 0) pq.add(v);
        int[] order = new int[n];
        int cnt = 0;
        while (!pq.isEmpty()) {
            int u = pq.poll();
            order[cnt++] = u;
            for (int e = head[u]; e != -1; e = nxt[e]) if (--indeg[to[e]] == 0) pq.add(to[e]);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = n - 1; i >= 0; i--) sb.append(order[i]).append(i > 0 ? ' ' : '\n');
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log n)',
        sc: 'O(n + m)',
        why: 'Standard Kahn’s algorithm with a heap.',
        gain: 'Handles the “as early as possible” rule exactly.',
      },
    ],
    edgeCases: [
      'Smallest-available-first is wrong: try 3 before 1 with course 2 free.',
      'Repeated prerequisite pairs just add to the in-degree twice and are removed twice.',
      'A course with no prerequisites still has to wait if that lets smaller courses go earlier.',
    ],
    related: ['cses-1679', '/t/graphs', '/t/heaps'],
  },
  {
    id: 'cses-1756',
    gist: 'Give every edge of an undirected graph a direction so that the directed graph has no cycle.',
    example: 'For the triangle 1–2, 2–3, 3–1, directing 1→2, 2→3, 1→3 works.',
    intuition:
      'A directed graph has no cycle exactly when its nodes can be put in an order with every edge going forwards. So pick any order and point every edge forwards. The simplest order is the labels themselves: direct each edge from the smaller label to the larger. A cycle would need to go up and eventually come back down, which this never allows.',
    pattern: { name: 'Orient along any fixed order', signals: ['Make a graph acyclic by choosing directions', 'Any valid answer accepted', 'Large graph, simple rule needed'] },
    dryRun: {
      input: 'edges 1–2, 2–3, 3–1',
      steps: [
        { note: '1–2 becomes 1→2.', state: '' },
        { note: '2–3 becomes 2→3; 3–1 becomes 1→3.', state: '' },
        { note: 'Every edge goes up in label, so no cycle.', state: '1 2 / 2 3 / 1 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every orientation',
        idea: 'Check each of the 2^m direction choices for a cycle.',
        code: java`
for (int mask = 0; mask < 1 << m; mask++) if (!hasCycle(orient(mask))) { print(mask); return; }`,
        tc: 'O(2^m·(n + m))',
        sc: 'O(n + m)',
        why: 'Only for a few edges.',
      },
      {
        level: 'better',
        name: 'DFS order',
        idea: 'Number nodes by DFS discovery time and point edges from earlier to later.',
        code: java`
// any order works; DFS just gives one`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Correct, but the DFS is unnecessary.',
        gain: 'Linear time.',
      },
      {
        level: 'optimal',
        name: 'Smaller label to larger label',
        idea: 'Labels already form an order.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) {
            int a = nextInt(), b = nextInt();
            sb.append(Math.min(a, b)).append(' ').append(Math.max(a, b)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(m)',
        sc: 'O(m) for the output',
        why: 'One comparison per edge.',
        gain: 'No graph needs to be built at all.',
      },
    ],
    edgeCases: [
      'Repeated edges between the same pair get the same direction, which is fine.',
      'Isolated nodes do not matter.',
      'The same idea makes any graph a DAG: a topological order is just an ordering of nodes.',
    ],
    related: ['cses-2177', 'cses-1679', '/t/graphs'],
  },
  {
    id: 'cses-2177',
    gist: 'Give every edge of an undirected graph a direction so that every node can reach every other node, or say it is impossible.',
    example: 'A triangle can be oriented 1→2→3→1. A single edge (a bridge) can never work.',
    intuition:
      'Robbins’ theorem: this is possible exactly when the graph is connected and has no bridge. A bridge is the only link between two parts, so whichever way it points, one side can’t return. When there is no bridge, a DFS gives the orientation: tree edges point down (parent to child), every other edge points up (descendant to ancestor). Every subtree has a back edge escaping above its root, which is exactly the “no bridge” condition, so from any node you can climb back to the root, and from the root you can go down anywhere.',
    pattern: { name: 'Robbins orientation with DFS (bridges)', signals: ['Orient an undirected graph to be strongly connected', 'Answer exists iff connected and bridgeless', 'DFS tree edges down, back edges up'] },
    dryRun: {
      input: 'edges 1–2, 1–3, 2–3',
      steps: [
        { note: 'DFS from 1 visits 3 (tree edge 1→3), then 2 (tree edge 3→2).', state: '' },
        { note: 'From 2, the edge to 1 goes to an ancestor: back edge 2→1.', state: 'low[2] = tin[1]' },
        { note: 'No bridge found and all nodes visited.', state: 'edges in input order: 2 1 / 1 3 / 3 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every orientation',
        idea: 'Check strong connectivity for each of the 2^m choices.',
        code: java`
for (int mask = 0; mask < 1 << m; mask++) if (stronglyConnected(orient(mask))) { print(mask); return; }`,
        tc: 'O(2^m·(n + m))',
        sc: 'O(n + m)',
        why: 'Only for tiny graphs.',
      },
      {
        level: 'better',
        name: 'Find bridges, then orient with a second DFS',
        idea: 'One DFS computes low-links; if no bridge, another DFS orients.',
        code: java`
if (!connected() || hasBridge()) print("IMPOSSIBLE"); else orientByDfs();`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Correct, just two passes where one is enough.',
        gain: 'Linear time.',
      },
      {
        level: 'optimal',
        name: 'One iterative DFS: orient and check bridges together',
        idea: 'Orient each edge the first time it is seen; low-links detect a bridge in the same pass.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        int[] A = new int[m], B = new int[m];
        int[] head = new int[n + 1], nxt = new int[2 * m], to = new int[2 * m];
        Arrays.fill(head, -1);
        for (int i = 0; i < m; i++) {
            A[i] = nextInt(); B[i] = nextInt();
            to[2 * i] = B[i]; nxt[2 * i] = head[A[i]]; head[A[i]] = 2 * i;
            to[2 * i + 1] = A[i]; nxt[2 * i + 1] = head[B[i]]; head[B[i]] = 2 * i + 1;
        }
        int[] tin = new int[n + 1], low = new int[n + 1], parentEdge = new int[n + 1], it = new int[n + 1], stack = new int[n];
        int[] from = new int[m], dest = new int[m];
        boolean[] oriented = new boolean[m];
        int timer = 0, top = 0;
        boolean ok = true;
        tin[1] = low[1] = ++timer; parentEdge[1] = -1; it[1] = head[1];
        stack[top++] = 1;
        while (top > 0 && ok) {
            int u = stack[top - 1];
            int e = it[u];
            if (e != -1) {
                it[u] = nxt[e];
                int id = e >> 1, v = to[e];
                if (oriented[id]) continue;
                oriented[id] = true;
                from[id] = u; dest[id] = v;                     // first time seen: point it from u
                if (tin[v] == 0) {                              // tree edge, downwards
                    tin[v] = low[v] = ++timer; parentEdge[v] = id; it[v] = head[v];
                    stack[top++] = v;
                } else low[u] = Math.min(low[u], tin[v]);        // back edge, upwards
            } else {
                top--;
                if (parentEdge[u] >= 0) {
                    int p = stack[top - 1];
                    if (low[u] > tin[p]) ok = false;            // bridge
                    low[p] = Math.min(low[p], low[u]);
                }
            }
        }
        for (int v = 1; v <= n && ok; v++) if (tin[v] == 0) ok = false;   // not connected
        if (!ok) { System.out.println("IMPOSSIBLE"); return; }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) sb.append(from[i]).append(' ').append(dest[i]).append('\n');
        System.out.print(sb);
    }
}`,
        tc: 'O(n + m)',
        sc: 'O(n + m)',
        why: 'Each edge is oriented once and each node is pushed once.',
        gain: 'A single pass and no recursion.',
      },
    ],
    edgeCases: [
      'A graph that is not connected is impossible, even without bridges.',
      'n = 1 with no edges is trivially strongly connected, but m ≥ 1 here.',
      'Skip the edge back to the parent by its id, not by the node, in case of other edges.',
    ],
    related: ['cses-2076', 'cses-1756', '/t/graphs'],
  },
];
