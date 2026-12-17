import { java } from '../../content/util';
import type { Lesson } from './types';
import { TREE, TREE_FORMAT } from './a2z-tree-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const MAIN_OPEN = java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        Node root = build(br.readLine());`;

const LIST_OUT = java`
    static String join(List<Integer> xs) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < xs.size(); i++) sb.append(i > 0 ? " " : "").append(xs.get(i));
        return sb.toString();
    }`;

// child -> parent map plus a lookup of a node by value (values are distinct)
const PARENTS = java`
    static Map<Node, Node> parent = new HashMap<>();
    static Map<Integer, Node> byVal = new HashMap<>();

    static void index(Node root) {
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            Node x = q.poll();
            byVal.put(x.val, x);
            for (Node c : new Node[] { x.left, x.right })
                if (c != null) { parent.put(c, x); q.add(c); }
        }
    }`;

export const A2Z_TREE_C: Lesson[] = [
  {
    id: 'a2z-symmetric-tree',
    gist: `Decide whether a binary tree is a mirror image of itself around its centre. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print YES or NO.`,
    example: '1 2 2 3 4 4 3 → YES. 1 2 2 N 3 N 3 → NO.',
    intuition: 'The left and right subtrees must mirror each other. Two trees mirror when their roots match, the outer pair (left’s left with right’s right) mirrors, and the inner pair (left’s right with right’s left) mirrors. Check pairs with a queue.',
    pattern: { name: 'Compare mirrored pairs', signals: ['Mirror image', 'Two pointers moving in opposite directions in a tree'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 2 3 4 4 3',
      steps: [
        { note: 'Pair (2, 2): equal.', state: '' },
        { note: 'Outer (3, 3) and inner (4, 4): equal.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Mirror a copy and compare', idea: 'Build the mirrored tree, then check equality.', code: java`
return same(root, mirrorCopy(root));`, tc: 'O(n)', sc: 'O(n)', why: 'Copies the whole tree.' },
      { level: 'better', name: 'Recursive pair check', idea: 'mirror(a, b) = equal values, mirror(a.left, b.right), mirror(a.right, b.left).', code: java`
boolean mirror(Node a, Node b) { if (a == null || b == null) return a == b; return a.val == b.val && mirror(a.left, b.right) && mirror(a.right, b.left); }`, tc: 'O(n)', sc: 'O(h)', why: 'Short; recursion depth is the height.' },
      { level: 'optimal', name: 'Queue of mirrored pairs', idea: 'Same check, no recursion.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        ArrayDeque<Node[]> q = new ArrayDeque<>();
        q.add(new Node[] { root.left, root.right });
        boolean ok = true;
        while (!q.isEmpty() && ok) {
            Node[] p = q.poll();
            Node a = p[0], b = p[1];
            if (a == null && b == null) continue;
            if (a == null || b == null || a.val != b.val) { ok = false; break; }
            q.add(new Node[] { a.left, b.right });     // outer pair
            q.add(new Node[] { a.right, b.left });     // inner pair
        }
        System.out.println(ok ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'Each pair once.', gain: 'Safe on deep trees.' },
    ],
    edgeCases: ['Single node: YES.', 'Same values but wrong shape: NO.'],
    related: ['a2z-same-tree', '/t/trees'],
  },
  {
    id: 'a2z-root-to-node-path',
    gist: `Print the values on the path from the root down to the node with a given value. ${TREE_FORMAT} Values are distinct; the next line holds the target value, which is in the tree. The tree has 1 to 10⁴ nodes; print the path on one line.`,
    example: '1 2 3 4 5 6 7, target 5 → 1 2 5.',
    intuition: 'Depth-first search, adding each node to a path as you enter it. If the target is not under a node, take that node back off the path before returning. When the target is found, the path holds the answer. Or record each node’s parent with a BFS and walk up from the target.',
    pattern: { name: 'Backtracking path / parent pointers', signals: ['Path from root to a node', 'Ancestors of a node'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5 6 7, target 5',
      steps: [
        { note: 'Path 1, 2, 4: 4 is a leaf, not 5. Remove 4.', state: '1 2' },
        { note: 'Add 5: found.', state: '1 2 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursive DFS with backtracking', idea: 'Add, search children, remove on failure.', code: java`
boolean find(Node x, int t, List<Integer> path) {
    if (x == null) return false;
    path.add(x.val);
    if (x.val == t || find(x.left, t, path) || find(x.right, t, path)) return true;
    path.remove(path.size() - 1);
    return false;
}`, tc: 'O(n)', sc: 'O(h)', why: 'Already linear; recursion depth is the height.' },
      { level: 'optimal', name: 'Parent pointers, walk up', idea: 'BFS records parents; climb from the target and reverse.', code: prog(HEAD, TREE, LIST_OUT, PARENTS, MAIN_OPEN, java`
        int target = Integer.parseInt(br.readLine().trim());
        index(root);
        List<Integer> path = new ArrayList<>();
        for (Node x = byVal.get(target); x != null; x = parent.get(x)) path.add(x.val);
        Collections.reverse(path);                  // collected bottom-up
        System.out.println(join(path));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One BFS and one climb.', gain: 'No recursion; the parent map also answers many path queries.' },
    ],
    edgeCases: ['Target is the root: just the root.', 'Values must be distinct to name a node by value.'],
    related: ['a2z-lca-bt', 'a2z-distance-k', '/t/trees'],
  },
  {
    id: 'a2z-lca-bt',
    gist: `Find the lowest common ancestor of two nodes p and q: the deepest node that has both of them in its subtree (a node counts as in its own subtree). ${TREE_FORMAT} Values are distinct; the next line holds p and q, both in the tree. The tree has 1 to 10⁴ nodes; print the value of the ancestor.`,
    example: '3 5 1 6 2 0 8 N N 7 4, p = 5, q = 1 → 3. p = 5, q = 4 → 5.',
    intuition: 'Ask each subtree “do you contain p or q?”. A node is the answer when p and q come from different sides, or when the node is p or q itself and the other is below it. Bottom-up, return the node if it is p or q, otherwise whichever child result is not empty, or the node when both are.',
    pattern: { name: 'Bottom-up search returning found nodes', signals: ['Lowest common ancestor', 'Two targets in one tree'] },
    viz: 'traversal',
    dryRun: {
      input: '3 5 1 6 2 0 8 N N 7 4, p 5, q 1',
      steps: [
        { note: 'Left subtree of 3 returns 5 (it is p).', state: '' },
        { note: 'Right subtree returns 1 (it is q).', state: '' },
        { note: 'Both sides found: 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare root paths', idea: 'Path to p, path to q, last common node.', code: java`
List<Integer> a = path(root, p), b = path(root, q);
int i = 0; while (i < a.size() && i < b.size() && a.get(i).equals(b.get(i))) i++;
return a.get(i - 1);`, tc: 'O(n)', sc: 'O(h)', why: 'Two searches and two lists.' },
      { level: 'optimal', name: 'One recursive pass', idea: 'Return p, q, the LCA or null.', code: prog(HEAD, TREE, java`
    static Node lca(Node x, int p, int q) {
        if (x == null || x.val == p || x.val == q) return x;
        Node l = lca(x.left, p, q), r = lca(x.right, p, q);
        if (l != null && r != null) return x;      // split here
        return l != null ? l : r;
    }
`, MAIN_OPEN, java`
        StringTokenizer st = new StringTokenizer(br.readLine());
        int p = Integer.parseInt(st.nextToken()), q = Integer.parseInt(st.nextToken());
        System.out.println(lca(root, p, q).val);
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each node once.', gain: 'No paths stored.' },
    ],
    edgeCases: ['p is an ancestor of q: p.', 'p equals q: that node.'],
    related: ['a2z-lca-bst', 'a2z-root-to-node-path', '/t/trees'],
  },
  {
    id: 'a2z-max-width',
    gist: `Find the maximum width of a binary tree. The width of a level is the distance between its leftmost and rightmost nodes, counting the empty spots between them as if the tree were full. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes and the answer fits in a 32-bit integer; print it.`,
    example: '1 3 2 5 3 N 9 → 4. 1 3 2 5 N N 9 6 N 7 → 7.',
    intuition: 'Number nodes like a heap: root 1, children 2i and 2i + 1. On each level, width = last number − first number + 1. Numbers double every level, so subtract the first number of the level before computing children to keep them small.',
    pattern: { name: 'Heap-style positions in BFS', signals: ['Width with gaps', 'Positions in a full tree'] },
    viz: 'traversal',
    dryRun: {
      input: '1 3 2 5 3 N 9',
      steps: [
        { note: 'Level 1: position 0. Level 2: 0 and 1, width 2.', state: '2' },
        { note: 'Level 3: 5 at 0, 3 at 1, 9 at 3. Width 3 − 0 + 1 = 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Fill missing nodes', idea: 'Level order with null placeholders, trim the ends.', code: java`
// queue nulls for missing children; the number of nulls doubles each level`, tc: 'O(2^h)', sc: 'O(2^h)', why: 'Explodes on deep trees.' },
      { level: 'optimal', name: 'BFS with normalised positions', idea: 'Positions relative to the first node of each level.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        long best = 0;
        ArrayDeque<Node> q = new ArrayDeque<>();
        ArrayDeque<Long> pos = new ArrayDeque<>();
        q.add(root);
        pos.add(0L);
        while (!q.isEmpty()) {
            int size = q.size();
            long first = pos.peek(), last = first;
            for (int i = 0; i < size; i++) {
                Node x = q.poll();
                long p = pos.poll() - first;             // keep numbers small
                last = p;
                if (x.left != null) { q.add(x.left); pos.add(2 * p); }
                if (x.right != null) { q.add(x.right); pos.add(2 * p + 1); }
            }
            best = Math.max(best, last + 1);
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'One BFS.', gain: 'Normalising each level keeps positions from overflowing.' },
    ],
    edgeCases: ['A single path: width 1 at every level.', 'Without normalising, a deep tree overflows even a long.'],
    related: ['a2z-level-order', '/t/trees'],
  },
  {
    id: 'a2z-children-sum',
    gist: `Check the children sum property: every node that has at least one child must equal the sum of its children’s values (a missing child counts as 0). ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print YES or NO.`,
    example: '35 20 15 15 5 10 5 → YES. 1 4 3 5 N → NO.',
    intuition: 'The property is local: look at each node and its children only. Any traversal that checks every non-leaf node settles it.',
    pattern: { name: 'Local check at every node', signals: ['A rule between a node and its children'] },
    viz: 'traversal',
    dryRun: {
      input: '35 20 15 15 5 10 5',
      steps: [
        { note: '35 = 20 + 15. 20 = 15 + 5. 15 = 10 + 5.', state: '' },
        { note: 'Leaves need no check.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sum each subtree', idea: 'Compare with sums of whole subtrees (a different, wrong rule).', code: java`
// a common mistake: comparing with the full subtree sums instead of the two children`, tc: 'O(n²)', sc: 'O(h)', why: 'Checks the wrong thing and repeats work.' },
      { level: 'optimal', name: 'BFS checking each node', idea: 'Compare each non-leaf with its children.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        boolean ok = true;
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty() && ok) {
            Node x = q.poll();
            if (x.left == null && x.right == null) continue;    // leaves are fine
            int sum = (x.left != null ? x.left.val : 0) + (x.right != null ? x.right.val : 0);
            if (sum != x.val) ok = false;
            if (x.left != null) q.add(x.left);
            if (x.right != null) q.add(x.right);
        }
        System.out.println(ok ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'Each node once.', gain: 'A related task changes values to make the property hold: push values down, then fix sums on the way up.' },
    ],
    edgeCases: ['Single node: YES.', 'One child: the node must equal that child.'],
    related: ['a2z-max-path-sum', '/t/trees'],
  },
  {
    id: 'a2z-distance-k',
    gist: `List every node exactly k edges away from a target node; paths may go up through parents. ${TREE_FORMAT} Values are distinct; the next line holds the target value and k. The tree has 1 to 10⁴ nodes; print the values in ascending order on one line, or - if there are none.`,
    example: '3 5 1 6 2 0 8 N N 7 4, target 5, k 2 → 1 4 7.',
    intuition: 'A tree with parent links is just an undirected graph. Record each node’s parent, then run BFS from the target over three neighbours (left, right, parent), never revisiting. The nodes on BFS level k are the answer.',
    pattern: { name: 'Tree as a graph: parent links plus BFS', signals: ['Distance in any direction', 'Spreading from a node'] },
    viz: 'traversal',
    dryRun: {
      input: 'target 5, k 2',
      steps: [
        { note: 'Level 1 from 5: 6, 2, 3.', state: '' },
        { note: 'Level 2: from 2 → 7, 4; from 3 → 1.', state: '1 4 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Distance from every node', idea: 'For each node, find its distance to the target via the LCA.', code: java`
// dist(u, t) = depth(u) + depth(t) - 2 * depth(lca(u, t)) for every u`, tc: 'O(n · h)', sc: 'O(n)', why: 'An LCA search per node.' },
      { level: 'optimal', name: 'Parent map plus BFS', idea: 'Stop after k levels.', code: prog(HEAD, TREE, PARENTS, MAIN_OPEN, java`
        StringTokenizer st = new StringTokenizer(br.readLine());
        int target = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        index(root);
        Set<Node> seen = new HashSet<>();
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(byVal.get(target));
        seen.add(byVal.get(target));
        for (int d = 0; d < k && !q.isEmpty(); d++) {
            for (int size = q.size(); size > 0; size--) {
                Node x = q.poll();
                for (Node nb : new Node[] { x.left, x.right, parent.get(x) })
                    if (nb != null && seen.add(nb)) q.add(nb);
            }
        }
        List<Integer> ans = new ArrayList<>();
        for (Node x : q) ans.add(x.val);
        Collections.sort(ans);
        StringBuilder sb = new StringBuilder();
        for (int v : ans) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(ans.isEmpty() ? "-" : sb.toString());
    }
}`), tc: 'O(n log n) with sorting the answer', sc: 'O(n)', why: 'One BFS over the tree as a graph.', gain: 'Same template as burning a tree.' },
    ],
    edgeCases: ['k = 0: the target itself.', 'k larger than any distance: none.'],
    related: ['a2z-burn-tree', 'a2z-root-to-node-path', '/t/trees'],
  },
  {
    id: 'a2z-burn-tree',
    gist: `A fire starts at one node of a binary tree. Each minute it spreads from every burning node to its children and its parent. Find how many minutes until the whole tree burns. ${TREE_FORMAT} Values are distinct; the next line holds the start value. The tree has 1 to 10⁴ nodes; print the minutes.`,
    example: '1 2 3 4 5 6 7, start 2 → 3. 1 2 N 3, start 3 → 2.',
    intuition: 'Burning is BFS from the start node over children and parent. The answer is the number of BFS levels after the start, which is the farthest distance from the start to any node.',
    pattern: { name: 'Multi-direction BFS from one node', signals: ['Spread to neighbours each step', 'Time to cover everything'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5 6 7, start 2',
      steps: [
        { note: 'Minute 1: 4, 5, 1.', state: '1' },
        { note: 'Minute 2: 3.', state: '2' },
        { note: 'Minute 3: 6, 7.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate with a burning set', idea: 'Each minute, scan all nodes for unburnt neighbours of burning ones.', code: java`
// each minute: for every node, if it touches a burning node, burn it next`, tc: 'O(n²)', sc: 'O(n)', why: 'A full scan per minute.' },
      { level: 'optimal', name: 'Parent map plus BFS', idea: 'Count levels until the queue is empty.', code: prog(HEAD, TREE, PARENTS, MAIN_OPEN, java`
        int start = Integer.parseInt(br.readLine().trim());
        index(root);
        Set<Node> burnt = new HashSet<>();
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(byVal.get(start));
        burnt.add(byVal.get(start));
        int minutes = -1;                             // the start minute is 0
        while (!q.isEmpty()) {
            for (int size = q.size(); size > 0; size--) {
                Node x = q.poll();
                for (Node nb : new Node[] { x.left, x.right, parent.get(x) })
                    if (nb != null && burnt.add(nb)) q.add(nb);
            }
            minutes++;
        }
        System.out.println(minutes);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each node is burnt once.', gain: 'One-pass DFS versions exist too, but BFS mirrors the story exactly.' },
    ],
    edgeCases: ['Single node: 0.', 'Start at a leaf: the fire must climb through the parent.'],
    related: ['a2z-distance-k', 'a2z-diameter', '/t/trees'],
  },
  {
    id: 'a2z-count-complete-nodes',
    gist: `Count the nodes of a complete binary tree (every level full except possibly the last, which is filled from the left). The tree comes on one line in level order with no gaps (n values for n nodes). It has 1 to 5·10⁴ nodes; print the count without visiting every node.`,
    example: '1 2 3 4 5 6 → 6.',
    intuition: 'Measure the leftmost depth and the rightmost depth. If they are equal, the subtree is perfect and has 2^h − 1 nodes, no walking needed. Otherwise count 1 + left subtree + right subtree; at least one of the two is perfect, so only one branch keeps going down.',
    pattern: { name: 'Shortcut on perfect subtrees', signals: ['Complete binary tree', 'Faster than O(n)'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5 6',
      steps: [
        { note: 'Root: left depth 3, right depth 2: not perfect.', state: '' },
        { note: 'Left (2): depths 2 and 2: perfect, 3 nodes. Right (3): depths 2 and 1: 1 + (6 alone, 1) + 0 = 2.', state: '' },
        { note: '1 + 3 + 2 = 6.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count every node', idea: 'Any traversal.', code: java`
int count(Node x) { return x == null ? 0 : 1 + count(x.left) + count(x.right); }`, tc: 'O(n)', sc: 'O(h)', why: 'Ignores the shape.' },
      { level: 'optimal', name: 'Compare edge depths', idea: 'Perfect subtrees are counted with a formula.', code: prog(HEAD, TREE, java`
    static int count(Node x) {
        if (x == null) return 0;
        int lh = 0, rh = 0;
        for (Node p = x; p != null; p = p.left) lh++;
        for (Node p = x; p != null; p = p.right) rh++;
        if (lh == rh) return (1 << lh) - 1;           // perfect: no need to walk it
        return 1 + count(x.left) + count(x.right);
    }
`, MAIN_OPEN, java`
        System.out.println(count(root));
    }
}`), tc: 'O(log² n)', sc: 'O(log n)', why: 'log n levels, each measuring a depth of log n.', gain: 'Much faster than visiting every node on large trees.' },
    ],
    edgeCases: ['Perfect tree: answered at the root.', 'Reading the input already takes O(n) here; the counting itself is O(log² n).'],
    related: ['a2z-max-depth', '/t/trees'],
  },
];
