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

export const A2Z_TREE_B: Lesson[] = [
  {
    id: 'a2z-max-path-sum',
    gist: `A path goes from any node to any other node along edges, using each node at most once (it may be a single node). Find the largest sum of values on a path. Values can be negative. ${TREE_FORMAT} The tree has 1 to 3·10⁴ nodes with values from −1000 to 1000; print the best sum.`,
    example: '1 2 3 → 6. -10 9 20 N N 15 7 → 42 (15 → 20 → 7).',
    intuition: 'Like the diameter: every path has a highest node. At node x the best path turning there is x + (best downward path from the left, if positive) + (same from the right). What x reports to its parent is only one branch: x + the better positive side, because a path cannot fork twice.',
    pattern: { name: 'Answer at each node, one branch upward', signals: ['Best path anywhere', 'Negative values may be skipped'] },
    viz: 'tree-height',
    dryRun: {
      input: '-10 9 20 N N 15 7',
      steps: [
        { note: 'Leaves report 9, 15, 7.', state: 'best 15' },
        { note: '20: path 20 + 15 + 7 = 42. Reports 20 + 15 = 35.', state: 'best 42' },
        { note: '-10: path -10 + 9 + 35 = 34 < 42.', state: '42' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair of nodes', idea: 'Find the path between each pair and sum it.', code: java`
// for each pair (u, v): sum the values on the path through their LCA`, tc: 'O(n² · h)', sc: 'O(n)', why: 'Far too many pairs.' },
      { level: 'optimal', name: 'Post-order with a global best', idea: 'gain(x) = x + max(0, gain(left), gain(right)).', code: prog(HEAD, TREE, java`
    static long best = Long.MIN_VALUE;

    static long gain(Node x) {
        if (x == null) return 0;
        long l = Math.max(0, gain(x.left));        // drop a branch that would lower the sum
        long r = Math.max(0, gain(x.right));
        best = Math.max(best, x.val + l + r);      // path turning at x
        return x.val + Math.max(l, r);             // only one side can continue upward
    }
`, MAIN_OPEN, java`
        gain(root);
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'One visit per node.', gain: 'Separates “best path here” from “best branch to hand up”.' },
    ],
    edgeCases: ['All negative: the largest single value.', 'Start best at the smallest long, not 0.'],
    related: ['a2z-diameter', 'a2z-max-depth', '/t/trees'],
  },
  {
    id: 'a2z-same-tree',
    gist: `Decide whether two binary trees are identical in shape and values. Each tree comes on its own line in level order, with N for an empty child (an empty tree is just N). Each tree has up to 10⁴ nodes; print YES or NO.`,
    example: '1 2 3 and 1 2 3 → YES. 1 2 and 1 N 2 → NO.',
    intuition: 'Two trees are equal when both are empty, or both roots exist with equal values and their left subtrees are equal and their right subtrees are equal. Walk both in lockstep, with a queue of pairs to avoid deep recursion.',
    pattern: { name: 'Walk two trees together', signals: ['Compare structures', 'Mirror, subtree and equality checks'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 / 1 N 2',
      steps: [
        { note: 'Roots 1 and 1: equal.', state: '' },
        { note: 'Left children 2 and empty: differ.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Serialise both and compare strings', idea: 'Preorder with null markers is unique for each tree.', code: java`
return serialize(p).equals(serialize(q));`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, but builds two strings.' },
      { level: 'better', name: 'Recursion', idea: 'Equal roots and equal subtrees.', code: java`
boolean same(Node p, Node q) { if (p == null || q == null) return p == q; return p.val == q.val && same(p.left, q.left) && same(p.right, q.right); }`, tc: 'O(n)', sc: 'O(h)', why: 'Clean; stops at the first difference.' },
      { level: 'optimal', name: 'Queue of pairs', idea: 'Same check without recursion.', code: prog(HEAD, TREE, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        Node p = build(br.readLine()), q = build(br.readLine());
        ArrayDeque<Node[]> pairs = new ArrayDeque<>();
        pairs.add(new Node[] { p, q });
        boolean same = true;
        while (!pairs.isEmpty() && same) {
            Node[] pr = pairs.poll();
            Node a = pr[0], b = pr[1];
            if (a == null && b == null) continue;
            if (a == null || b == null || a.val != b.val) { same = false; break; }
            pairs.add(new Node[] { a.left, b.left });
            pairs.add(new Node[] { a.right, b.right });
        }
        System.out.println(same ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'Each pair once.', gain: 'Safe on any shape.' },
    ],
    edgeCases: ['Both empty: YES.', 'Same values in a different shape: NO.'],
    related: ['a2z-symmetric-tree', 'a2z-serialize-tree', '/t/trees'],
  },
  {
    id: 'a2z-zigzag',
    gist: `Print a binary tree level by level, with the first level left to right, the next right to left, and so on alternately, each level on its own line. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes.`,
    example: '3 9 20 N N 15 7 → 3 / 20 9 / 15 7.',
    intuition: 'Do a normal level-order walk. For each level, fill an array of that level’s size: from the front on left-to-right levels, from the back on right-to-left levels. Then flip the direction.',
    pattern: { name: 'Level order with alternating direction', signals: ['Spiral or zigzag levels'] },
    viz: 'traversal',
    dryRun: {
      input: '3 9 20 N N 15 7',
      steps: [
        { note: 'Level 1 left to right: 3.', state: '3' },
        { note: 'Level 2 right to left: 20 9.', state: '20 9' },
        { note: 'Level 3 left to right: 15 7.', state: '15 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Level order, then reverse odd levels', idea: 'Collect levels, reverse every second one.', code: java`
for (int d = 1; d < levels.size(); d += 2) Collections.reverse(levels.get(d));`, tc: 'O(n)', sc: 'O(n)', why: 'Fine, with an extra reverse pass.' },
      { level: 'optimal', name: 'Fill each level from the correct end', idea: 'Index i or size − 1 − i.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        StringBuilder out = new StringBuilder();
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(root);
        boolean leftToRight = true;
        while (!q.isEmpty()) {
            int size = q.size();
            int[] level = new int[size];
            for (int i = 0; i < size; i++) {
                Node x = q.poll();
                level[leftToRight ? i : size - 1 - i] = x.val;   // place, do not reverse later
                if (x.left != null) q.add(x.left);
                if (x.right != null) q.add(x.right);
            }
            for (int i = 0; i < size; i++) out.append(i > 0 ? " " : "").append(level[i]);
            out.append('\n');
            leftToRight = !leftToRight;
        }
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'One pass, no reversing.', gain: 'Children are always queued left then right; only the placement changes.' },
    ],
    edgeCases: ['Single node.', 'Queue children in the normal order every level.'],
    related: ['a2z-level-order', 'a2z-right-side-view', '/t/trees'],
  },
  {
    id: 'a2z-boundary',
    gist: `Print the boundary of a binary tree anticlockwise from the root: the root, then the left boundary top-down without leaves, then all leaves left to right, then the right boundary bottom-up without leaves. The left boundary follows left children when present, else right children, starting from the root’s left child (empty if there is none); the right boundary is the mirror. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the values on one line.`,
    example: '1 2 3 4 5 6 7 N N 8 9 → 1 2 4 8 9 6 7 3.',
    intuition: 'Split the job into three walks that never overlap: the left edge (stop before a leaf), every leaf by a DFS left to right, and the right edge (stop before a leaf, then reverse). The root goes first on its own, unless it is itself a leaf.',
    pattern: { name: 'Split a tree walk into parts', signals: ['Edges and leaves', 'Avoid printing a node twice'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5 6 7 N N 8 9',
      steps: [
        { note: 'Root 1. Left edge from 2: 2 (4 is a leaf, stop).', state: '1 2' },
        { note: 'Leaves: 4, 8, 9, 6, 7.', state: '1 2 4 8 9 6 7' },
        { note: 'Right edge from 3: 3 (7 is a leaf). Reversed: 3.', state: '1 2 4 8 9 6 7 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Mark nodes then collect', idea: 'Mark edge and leaf nodes in a set, then walk in the right order.', code: java`
// several passes and a visited set to avoid duplicates`, tc: 'O(n)', sc: 'O(n)', why: 'Works but is easy to get wrong.' },
      { level: 'optimal', name: 'Three separate walks', idea: 'Left edge, leaves, reversed right edge.', code: prog(HEAD, TREE, LIST_OUT, java`
    static boolean leaf(Node x) { return x.left == null && x.right == null; }

    static void leaves(Node root, List<Integer> out) {
        Deque<Node> st = new ArrayDeque<>();
        st.push(root);
        while (!st.isEmpty()) {
            Node x = st.pop();
            if (leaf(x)) out.add(x.val);
            if (x.right != null) st.push(x.right);
            if (x.left != null) st.push(x.left);
        }
    }
`, MAIN_OPEN, java`
        List<Integer> out = new ArrayList<>();
        out.add(root.val);
        if (!leaf(root)) {
            for (Node x = root.left; x != null && !leaf(x); x = x.left != null ? x.left : x.right) out.add(x.val);
            leaves(root, out);
            List<Integer> right = new ArrayList<>();
            for (Node x = root.right; x != null && !leaf(x); x = x.right != null ? x.right : x.left) right.add(x.val);
            Collections.reverse(right);                  // bottom-up
            out.addAll(right);
        }
        System.out.println(join(out));
    }
}`), tc: 'O(n)', sc: 'O(h) for the walks', why: 'Each part touches its own nodes.', gain: 'No duplicates by construction.' },
    ],
    edgeCases: ['Root is a leaf: just the root.', 'No left child: the left edge is empty, leaves still come from both sides.'],
    related: ['a2z-preorder', 'a2z-right-side-view', '/t/trees'],
  },
  {
    id: 'a2z-vertical-order',
    gist: `Give each node a column (root 0, left child column − 1, right child column + 1) and a row (its depth). List the columns from left to right; inside a column, order nodes by row, and nodes on the same row and column by value. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print one line per column.`,
    example: '3 9 20 N N 15 7 → 9 / 3 15 / 20 / 7. 1 2 3 4 5 6 7 → 4 / 2 / 1 5 6 / 3 / 7.',
    intuition: 'Label every node with (column, row, value), then sort by exactly that triple. Consecutive entries with the same column form one output line.',
    pattern: { name: 'Coordinates plus sorting', signals: ['Column views of a tree', 'Ties broken by a rule'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5 6 7',
      steps: [
        { note: '5 is (0, 2), 6 is (0, 2), 1 is (0, 0).', state: '' },
        { note: 'Column 0 sorted by row then value: 1, 5, 6.', state: '1 5 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan per column', idea: 'For each column from min to max, walk the tree and collect it.', code: java`
for (int c = minCol; c <= maxCol; c++) { /* walk the whole tree, collect nodes in column c, sort them */ }`, tc: 'O(n · width)', sc: 'O(n)', why: 'One walk per column.' },
      { level: 'optimal', name: 'BFS with coordinates, sort triples', idea: 'One walk, one sort.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        List<int[]> items = new ArrayList<>();             // {col, row, val}
        ArrayDeque<Object[]> q = new ArrayDeque<>();
        q.add(new Object[] { root, 0, 0 });
        while (!q.isEmpty()) {
            Object[] e = q.poll();
            Node x = (Node) e[0];
            int col = (int) e[1], row = (int) e[2];
            items.add(new int[] { col, row, x.val });
            if (x.left != null) q.add(new Object[] { x.left, col - 1, row + 1 });
            if (x.right != null) q.add(new Object[] { x.right, col + 1, row + 1 });
        }
        items.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                : a[1] != b[1] ? Integer.compare(a[1], b[1]) : Integer.compare(a[2], b[2]));
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < items.size(); i++) {
            boolean newCol = i == 0 || items.get(i)[0] != items.get(i - 1)[0];
            if (newCol && i > 0) out.append('\n');
            out.append(newCol ? "" : " ").append(items.get(i)[2]);
        }
        System.out.println(out);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'A linear walk and one sort.', gain: 'A TreeMap of columns works too; sorting triples is the simplest correct version.' },
    ],
    edgeCases: ['Same row and column: smaller value first.', 'Single node: one line.'],
    related: ['a2z-top-view', 'a2z-bottom-view', '/t/trees'],
  },
  {
    id: 'a2z-top-view',
    gist: `List what you see looking at a binary tree from above: for each column (root 0, left − 1, right + 1), the first node met in level order. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the values from the leftmost column to the rightmost on one line.`,
    example: '1 2 3 N 4 N 5 → 2 1 3 5. 10 20 30 40 60 → 40 20 10 30.',
    intuition: 'A level-order walk meets higher nodes first, and within a level, left before right. So the first node a BFS reaches in each column is the one seen from above. Record a column only the first time it appears.',
    pattern: { name: 'BFS with column numbers, first wins', signals: ['View of a tree from above'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 N 4 N 5',
      steps: [
        { note: '1 at column 0. 2 at −1, 3 at +1.', state: '' },
        { note: '4 at column 0: already taken by 1. 5 at +2: new.', state: '' },
        { note: 'Columns −1..2: 2 1 3 5.', state: '2 1 3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS with depth, keep the shallowest', idea: 'For each column keep the node with the smallest depth (and earliest on ties).', code: java`
// map col -> (depth, val); replace only when depth is smaller`, tc: 'O(n log n)', sc: 'O(n)', why: 'Works, but ties need care: DFS order is not level order.' },
      { level: 'optimal', name: 'BFS, first node per column', idea: 'TreeMap keeps columns sorted; putIfAbsent keeps the first.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        TreeMap<Integer, Integer> top = new TreeMap<>();
        ArrayDeque<Node> q = new ArrayDeque<>();
        ArrayDeque<Integer> cols = new ArrayDeque<>();
        q.add(root);
        cols.add(0);
        while (!q.isEmpty()) {
            Node x = q.poll();
            int c = cols.poll();
            top.putIfAbsent(c, x.val);              // first one seen in this column
            if (x.left != null) { q.add(x.left); cols.add(c - 1); }
            if (x.right != null) { q.add(x.right); cols.add(c + 1); }
        }
        StringBuilder sb = new StringBuilder();
        for (int v : top.values()) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(sb);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'BFS plus TreeMap inserts.', gain: 'Columns form a contiguous range, so an array offset by the minimum column brings it to O(n).' },
    ],
    edgeCases: ['Two nodes on the same row and column: the one met first in level order, which is the more left one.'],
    related: ['a2z-bottom-view', 'a2z-vertical-order', '/t/trees'],
  },
  {
    id: 'a2z-bottom-view',
    gist: `List what you see looking at a binary tree from below: for each column (root 0, left − 1, right + 1), the deepest node; when two nodes share the deepest row in a column, the one that comes later in level order. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the values from the leftmost column to the rightmost on one line.`,
    example: '20 8 22 5 3 N 25 N N 10 14 → 5 10 3 14 25.',
    intuition: 'The mirror of the top view: in a level-order walk, later nodes are lower (or further right on the same row). So simply overwrite each column every time you meet it; whatever is left at the end is the bottom view.',
    pattern: { name: 'BFS with column numbers, last wins', signals: ['View of a tree from below'] },
    viz: 'traversal',
    dryRun: {
      input: '20 8 22 5 3 N 25 N N 10 14',
      steps: [
        { note: 'Columns: 20 at 0, 8 at −1, 22 at +1, 5 at −2, 3 at 0, 25 at +2.', state: '' },
        { note: '10 at −1 overwrites 8, 14 at +1 overwrites 22.', state: '' },
        { note: 'Columns −2..2: 5 10 3 14 25.', state: '5 10 3 14 25' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS keeping the deepest', idea: 'Map col → (depth, val), replace when depth ≥ current.', code: java`
// DFS order breaks ties differently from level order; needs care`, tc: 'O(n log n)', sc: 'O(n)', why: 'The tie rule makes DFS awkward.' },
      { level: 'optimal', name: 'BFS, overwrite per column', idea: 'The last write per column wins.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        TreeMap<Integer, Integer> bottom = new TreeMap<>();
        ArrayDeque<Node> q = new ArrayDeque<>();
        ArrayDeque<Integer> cols = new ArrayDeque<>();
        q.add(root);
        cols.add(0);
        while (!q.isEmpty()) {
            Node x = q.poll();
            int c = cols.poll();
            bottom.put(c, x.val);                   // later in level order overwrites
            if (x.left != null) { q.add(x.left); cols.add(c - 1); }
            if (x.right != null) { q.add(x.right); cols.add(c + 1); }
        }
        StringBuilder sb = new StringBuilder();
        for (int v : bottom.values()) sb.append(sb.length() > 0 ? " " : "").append(v);
        System.out.println(sb);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'BFS plus TreeMap writes.', gain: 'One word changed from the top view: put instead of putIfAbsent.' },
    ],
    edgeCases: ['Ties on the deepest row go to the later node in level order.'],
    related: ['a2z-top-view', 'a2z-vertical-order', '/t/trees'],
  },
  {
    id: 'a2z-right-side-view',
    gist: `List what you see standing on the right of a binary tree: the last node of each level, top to bottom. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the values on one line.`,
    example: '1 2 3 N 5 N 4 → 1 3 4. 1 2 N 3 → 1 2 3.',
    intuition: 'Level order and keep the last node of each level. Or DFS visiting the right child first: the first node you reach at each new depth is the rightmost one there.',
    pattern: { name: 'One node per level', signals: ['Left or right view of a tree'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 N 5 N 4',
      steps: [
        { note: 'Level 1: 1. Level 2: 2 3, last 3.', state: '1 3' },
        { note: 'Level 3: 5 4, last 4.', state: '1 3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Store all levels', idea: 'Level order into lists, take each last element.', code: java`
for (List<Integer> lv : levels) out.add(lv.get(lv.size() - 1));`, tc: 'O(n)', sc: 'O(n)', why: 'Keeps every level.' },
      { level: 'optimal', name: 'Level order, keep the last of each level', idea: 'Track only the last node popped in each level.', code: prog(HEAD, TREE, LIST_OUT, MAIN_OPEN, java`
        List<Integer> out = new ArrayList<>();
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                Node x = q.poll();
                if (i == size - 1) out.add(x.val);   // rightmost on this level
                if (x.left != null) q.add(x.left);
                if (x.right != null) q.add(x.right);
            }
        }
        System.out.println(join(out));
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'One pass.', gain: 'Use i == 0 instead to get the left view.' },
    ],
    edgeCases: ['A deep left branch still shows when the right side is short: 1 2 N 3 → 1 2 3.'],
    related: ['a2z-level-order', 'a2z-zigzag', '/t/trees'],
  },
];
