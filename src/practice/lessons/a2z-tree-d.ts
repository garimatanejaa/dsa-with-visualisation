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

// level order with N for empty children, trailing Ns dropped (same format as the input)
const SER = java`
    static String ser(Node root) {
        if (root == null) return "N";
        List<String> out = new ArrayList<>();
        List<Node> level = new ArrayList<>();
        level.add(root);
        while (!level.isEmpty()) {
            List<Node> next = new ArrayList<>();
            for (Node x : level) {
                if (x == null) { out.add("N"); continue; }
                out.add(String.valueOf(x.val));
                next.add(x.left);
                next.add(x.right);
            }
            boolean any = false;
            for (Node x : next) if (x != null) { any = true; break; }
            level = any ? next : new ArrayList<>();
        }
        int end = out.size();
        while (end > 0 && out.get(end - 1).equals("N")) end--;
        return String.join(" ", out.subList(0, end));
    }`;

const INTS = java`
    static int[] ints(String line, int n) {
        int[] a = new int[n];
        StringTokenizer st = new StringTokenizer(line);
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        return a;
    }`;

const BST_FORMAT = 'The binary search tree comes on one line in level order, with N for an empty child; all values are distinct.';

export const A2Z_TREE_D: Lesson[] = [
  {
    id: 'a2z-build-pre-in',
    gist: 'Rebuild a binary tree from its preorder and inorder traversals. The first line holds n (1 to 10⁴), then a line with the preorder and a line with the inorder; values are distinct. Print the tree in level order with N for an empty child (trailing Ns dropped).',
    example: 'pre 3 9 20 15 7, in 9 3 15 20 7 → 3 9 20 N N 15 7.',
    intuition: 'Preorder always starts with the root. Find that root inside the inorder: everything to its left forms the left subtree, everything to its right the right subtree, and the size of the left part tells you how much of the preorder belongs to it. Repeat on each part. A hash map from value to inorder index makes each lookup O(1).',
    pattern: { name: 'Divide by the root’s position', signals: ['Two traversals given', 'Rebuild the tree'] },
    viz: 'traversal',
    dryRun: {
      input: 'pre 3 9 20 15 7, in 9 3 15 20 7',
      steps: [
        { note: 'Root 3 sits at inorder index 1: left part [9], right part [15 20 7].', state: '3' },
        { note: 'Next preorder 9: a leaf on the left.', state: '3 9' },
        { note: 'Next 20 splits [15 20 7] into 15 and 7.', state: '3 9 20 N N 15 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Linear search for the root', idea: 'Scan the inorder for each root.', code: java`
int k = lo; while (in[k] != pre[p]) k++;   // O(n) per node`, tc: 'O(n²) on a skewed tree', sc: 'O(h)', why: 'Each search walks the inorder range again.' },
      { level: 'optimal', name: 'Index map plus recursion on ranges', idea: 'One pointer moves through the preorder; ranges come from the inorder.', code: prog(HEAD, TREE, SER, INTS, java`
    static int[] pre;
    static int p = 0;
    static Map<Integer, Integer> pos = new HashMap<>();

    static Node make(int lo, int hi) {                 // inorder range [lo, hi]
        if (lo > hi) return null;
        Node x = new Node(pre[p++]);
        int k = pos.get(x.val);
        x.left = make(lo, k - 1);                       // preorder visits the left side first
        x.right = make(k + 1, hi);
        return x;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        pre = ints(br.readLine(), n);
        int[] in = ints(br.readLine(), n);
        for (int i = 0; i < n; i++) pos.put(in[i], i);
        System.out.println(ser(make(0, n - 1)));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each node is made once with an O(1) lookup.', gain: 'The map removes the repeated scans.' },
    ],
    edgeCases: ['Duplicate values make the tree ambiguous; the task says they are distinct.', 'A skewed tree means deep recursion; very deep inputs need an iterative version.'],
    related: ['a2z-build-in-post', 'a2z-bst-from-preorder', '/t/trees'],
  },
  {
    id: 'a2z-build-in-post',
    gist: 'Rebuild a binary tree from its inorder and postorder traversals. The first line holds n (1 to 10⁴), then a line with the inorder and a line with the postorder; values are distinct. Print the tree in level order with N for an empty child (trailing Ns dropped).',
    example: 'in 9 3 15 20 7, post 9 15 7 20 3 → 3 9 20 N N 15 7.',
    intuition: 'Postorder ends with the root. Read it from the back: root, then the right subtree’s root, then the left. So take roots from the end, and build the right subtree before the left. The inorder split works exactly as in the preorder version.',
    pattern: { name: 'Divide by the root’s position, from the back', signals: ['Inorder plus postorder', 'Rebuild the tree'] },
    viz: 'traversal',
    dryRun: {
      input: 'in 9 3 15 20 7, post 9 15 7 20 3',
      steps: [
        { note: 'Last postorder value 3 is the root; inorder splits [9] and [15 20 7].', state: '3' },
        { note: 'Going backwards: 20 is the right root, then 7 its right, 15 its left.', state: '3 N 20 15 7' },
        { note: 'Finally 9 on the left.', state: '3 9 20 N N 15 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy sub-arrays', idea: 'Slice inorder and postorder for each call.', code: java`
// build(inSlice, postSlice): new arrays for both halves every call`, tc: 'O(n²)', sc: 'O(n²)', why: 'Copying costs as much as the tree is deep.' },
      { level: 'optimal', name: 'Index map, pointer from the end', idea: 'Right subtree first.', code: prog(HEAD, TREE, SER, INTS, java`
    static int[] post;
    static int p;
    static Map<Integer, Integer> pos = new HashMap<>();

    static Node make(int lo, int hi) {
        if (lo > hi) return null;
        Node x = new Node(post[p--]);
        int k = pos.get(x.val);
        x.right = make(k + 1, hi);                      // reading backwards meets the right side first
        x.left = make(lo, k - 1);
        return x;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] in = ints(br.readLine(), n);
        post = ints(br.readLine(), n);
        for (int i = 0; i < n; i++) pos.put(in[i], i);
        p = n - 1;
        System.out.println(ser(make(0, n - 1)));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass with O(1) lookups.', gain: 'Same idea as preorder, mirrored.' },
    ],
    edgeCases: ['Building left before right here gives a wrong tree: the most common bug.', 'Preorder plus postorder alone cannot always fix the tree.'],
    related: ['a2z-build-pre-in', '/t/trees'],
  },
  {
    id: 'a2z-serialize-tree',
    gist: `Turn a binary tree into a string and back. ${TREE_FORMAT} It has 0 to 10⁴ nodes (N alone means empty). Serialise it as its preorder, comma-separated, with N for each empty child, and print that line. Then rebuild the tree from that string and print the rebuilt tree in level order (same format as the input).`,
    example: '1 2 3 N N 4 5 → 1,2,N,N,3,4,N,N,5,N,N then 1 2 3 N N 4 5.',
    intuition: 'A traversal alone loses the shape, but marking every empty child keeps it: with the Ns, preorder determines the tree exactly. To rebuild, read tokens in the same order: a value makes a node, then its left subtree is read, then its right; an N ends a branch.',
    pattern: { name: 'Traversal with null markers', signals: ['Store a tree as text', 'Shape must survive'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 N N 4 5',
      steps: [
        { note: 'Preorder with markers: 1, 2, N, N, 3, 4, N, N, 5, N, N.', state: '' },
        { note: 'Rebuild: 1, left = 2 (two Ns end it), right = 3 with children 4 and 5.', state: '1 2 3 N N 4 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Store two traversals', idea: 'Save preorder and inorder, rebuild from both.', code: java`
// works only for distinct values, and stores twice the data`, tc: 'O(n)', sc: 'O(n)', why: 'Breaks with duplicate values.' },
      { level: 'optimal', name: 'Preorder with N markers', idea: 'An explicit stack for writing; an index pointer for reading.', code: prog(HEAD, TREE, SER, java`
    static String serialize(Node root) {
        StringBuilder sb = new StringBuilder();
        ArrayDeque<Node> st = new ArrayDeque<>();
        Node nil = new Node(0);                          // stands for an empty child
        st.push(root == null ? nil : root);
        while (!st.isEmpty()) {
            Node x = st.pop();
            if (sb.length() > 0) sb.append(',');
            if (x == nil) { sb.append('N'); continue; }
            sb.append(x.val);
            st.push(x.right == null ? nil : x.right);   // right first so left pops first
            st.push(x.left == null ? nil : x.left);
        }
        return sb.toString();
    }

    static String[] tok;
    static int at = 0;

    static Node deserialize() {
        String t = tok[at++];
        if (t.equals("N")) return null;
        Node x = new Node(Integer.parseInt(t));
        x.left = deserialize();
        x.right = deserialize();
        return x;
    }
`, MAIN_OPEN, java`
        String s = serialize(root);
        System.out.println(s);
        tok = s.split(",");
        System.out.println(ser(deserialize()));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each node and each empty child is written and read once.', gain: 'Handles duplicates and any shape.' },
    ],
    edgeCases: ['Empty tree: the string is just N.', 'Negative values: parse the whole token, not one character.'],
    related: ['a2z-build-pre-in', 'a2z-level-order', '/t/trees'],
  },
  {
    id: 'a2z-morris-preorder',
    gist: `Print the preorder of a binary tree using O(1) extra memory (no stack and no recursion). ${TREE_FORMAT} The tree has 1 to 10⁵ nodes; print the values on one line.`,
    example: '1 2 3 4 5 → 1 2 4 5 3.',
    intuition: 'Before going left, you need a way back. Morris borrows an empty pointer: the rightmost node of the left subtree (the inorder predecessor) gets a temporary right link to the current node. The first time you create that link, print the current node and go left. The second time you find it, remove it and go right. Every link is made and removed once.',
    pattern: { name: 'Morris threading', signals: ['Traversal with O(1) space', 'Temporary links to predecessors'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'At 1: predecessor 5 gets 5 → 1. Print 1, go to 2.', state: '1' },
        { note: 'At 2: predecessor 4 gets 4 → 2. Print 2, go to 4; 4 has no left: print 4, follow the thread to 2.', state: '1 2 4' },
        { note: 'At 2 again: remove 4 → 2, go to 5. Print 5, follow the thread to 1, remove it, go to 3. Print 3.', state: '1 2 4 5 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'Root, left, right.', code: java`
void pre(Node x) { if (x == null) return; out.add(x.val); pre(x.left); pre(x.right); }`, tc: 'O(n)', sc: 'O(h)', why: 'Uses the call stack; a deep tree overflows it.' },
      { level: 'better', name: 'Explicit stack', idea: 'Push right then left.', code: java`
st.push(root); while (!st.isEmpty()) { Node x = st.pop(); out.add(x.val); if (x.right != null) st.push(x.right); if (x.left != null) st.push(x.left); }`, tc: 'O(n)', sc: 'O(h)', why: 'Still O(h) memory.' },
      { level: 'optimal', name: 'Morris preorder', idea: 'Print when the thread is created.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        StringBuilder sb = new StringBuilder();
        Node cur = root;
        while (cur != null) {
            if (cur.left == null) {
                sb.append(sb.length() > 0 ? " " : "").append(cur.val);
                cur = cur.right;
                continue;
            }
            Node pred = cur.left;
            while (pred.right != null && pred.right != cur) pred = pred.right;
            if (pred.right == null) {
                sb.append(sb.length() > 0 ? " " : "").append(cur.val);  // first visit
                pred.right = cur;                                       // thread back
                cur = cur.left;
            } else {
                pred.right = null;                                      // second visit: undo
                cur = cur.right;
            }
        }
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each edge is walked at most a few times while finding predecessors.', gain: 'No stack at all, and the tree is restored at the end.' },
    ],
    edgeCases: ['The only difference from Morris inorder is when you print: on creating the thread instead of on removing it.', 'The tree is changed during the walk, so nothing else may read it at the same time.'],
    related: ['a2z-inorder', 'a2z-preorder', 'a2z-flatten-tree'],
  },
  {
    id: 'a2z-flatten-tree',
    gist: `Rewire a binary tree in place into a linked list that follows its preorder: each node’s right pointer goes to the next node and every left pointer becomes empty. ${TREE_FORMAT} The tree has 1 to 10⁵ nodes. Print the values reached by following right pointers from the root.`,
    example: '1 2 5 3 4 N 6 → 1 2 3 4 5 6.',
    intuition: 'For a node with a left subtree, the right subtree should come right after the last node of the left subtree in preorder, which is that subtree’s rightmost node. So hang the right subtree there, move the left subtree to the right, clear the left, and step right. This is Morris’s idea used to rewire instead of to visit.',
    pattern: { name: 'Rewire using the rightmost node of the left subtree', signals: ['Tree to list in place', 'Preorder order'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 5 3 4 N 6',
      steps: [
        { note: 'At 1: rightmost of the left subtree is 4. 4.right = 5; 1.right = 2; 1.left = null.', state: '1 → 2 …' },
        { note: 'At 2: rightmost of left (3) gets 3.right = 4; 2.right = 3.', state: '1 2 3 4 5 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Store preorder, relink', idea: 'Collect nodes in preorder into a list, then link them.', code: java`
for (int i = 0; i + 1 < list.size(); i++) { list.get(i).left = null; list.get(i).right = list.get(i + 1); }`, tc: 'O(n)', sc: 'O(n)', why: 'Extra list of every node.' },
      { level: 'better', name: 'Reverse preorder recursion', idea: 'Visit right, left, node, keeping the previously visited node.', code: java`
void go(Node x) { if (x == null) return; go(x.right); go(x.left); x.right = prev; x.left = null; prev = x; }`, tc: 'O(n)', sc: 'O(h)', why: 'Neat, but deep trees overflow the stack.' },
      { level: 'optimal', name: 'Morris-style rewiring', idea: 'No stack, no list.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        for (Node cur = root; cur != null; cur = cur.right) {
            if (cur.left == null) continue;
            Node last = cur.left;
            while (last.right != null) last = last.right;     // end of the left part in preorder
            last.right = cur.right;
            cur.right = cur.left;
            cur.left = null;
        }
        StringBuilder sb = new StringBuilder();
        for (Node x = root; x != null; x = x.right) {
            if (x.left != null) throw new IllegalStateException("left pointer left behind");
            sb.append(sb.length() > 0 ? " " : "").append(x.val);
        }
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Every node is passed a constant number of times overall.', gain: 'Constant memory and safe on any depth.' },
    ],
    edgeCases: ['Already a right chain: nothing changes.', 'A left chain becomes a right chain.'],
    related: ['a2z-morris-preorder', 'a2z-preorder', '/t/trees'],
  },
  {
    id: 'a2z-search-bst',
    gist: `Find the node holding a value in a binary search tree and print the subtree rooted there. ${BST_FORMAT} The next line holds the value. The tree has 1 to 10⁴ nodes. Print that subtree in level order with N for an empty child, or N if the value is not in the tree.`,
    example: '4 2 7 1 3, value 2 → 2 1 3. Value 5 → N.',
    intuition: 'In a BST everything left of a node is smaller and everything right is larger. So compare and move one way: you never need to look in both subtrees.',
    pattern: { name: 'Binary search on a BST', signals: ['Binary search tree', 'Find a value'] },
    viz: 'binary',
    dryRun: {
      input: '4 2 7 1 3, value 2',
      steps: [
        { note: '2 < 4: go left.', state: '' },
        { note: 'Found 2.', state: '2 1 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search the whole tree', idea: 'Any traversal, ignoring the order.', code: java`
// BFS over all nodes until x.val == target`, tc: 'O(n)', sc: 'O(n)', why: 'Throws away the BST property.' },
      { level: 'optimal', name: 'Walk down one path', idea: 'Left if smaller, right if larger.', code: prog(HEAD, TREE, SER, MAIN_OPEN, java`
        int v = Integer.parseInt(br.readLine().trim());
        Node x = root;
        while (x != null && x.val != v) x = v < x.val ? x.left : x.right;
        System.out.println(ser(x));
    }
}`), tc: 'O(h)', sc: 'O(1)', why: 'One step per level.', gain: 'O(log n) on a balanced tree.' },
    ],
    edgeCases: ['Not found: N.', 'A skewed BST makes h = n.'],
    related: ['a2z-insert-bst', 'a2z-ceil-bst', '/t/binary-search'],
  },
  {
    id: 'a2z-min-max-bst',
    gist: `Find the smallest and the largest value in a binary search tree. ${BST_FORMAT} The tree has 1 to 10⁴ nodes. Print the minimum and the maximum separated by a space.`,
    example: '5 3 8 1 4 N 9 → 1 9.',
    intuition: 'Smaller values always live to the left, so keep going left until you cannot: that node is the minimum. The maximum is at the end of the rightmost path.',
    pattern: { name: 'Follow one edge of the BST', signals: ['Minimum or maximum of a BST'] },
    viz: 'traversal',
    dryRun: {
      input: '5 3 8 1 4 N 9',
      steps: [
        { note: 'Left from 5: 3, then 1, which has no left.', state: 'min 1' },
        { note: 'Right from 5: 8, then 9.', state: 'max 9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan all nodes', idea: 'Track min and max over every node.', code: java`
// any traversal, min/max of all values`, tc: 'O(n)', sc: 'O(n)', why: 'Visits nodes the order already rules out.' },
      { level: 'optimal', name: 'Leftmost and rightmost', idea: 'Two walks down.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        Node lo = root, hi = root;
        while (lo.left != null) lo = lo.left;
        while (hi.right != null) hi = hi.right;
        System.out.println(lo.val + " " + hi.val);
    }
}`), tc: 'O(h)', sc: 'O(1)', why: 'Two paths only.', gain: 'Same trick finds a subtree’s minimum when deleting a node.' },
    ],
    edgeCases: ['Single node: it is both.', 'Root with no left child is the minimum.'],
    related: ['a2z-delete-bst', 'a2z-search-bst', '/t/trees'],
  },
  {
    id: 'a2z-ceil-bst',
    gist: `Answer ceiling queries on a binary search tree: for each x, the smallest value in the tree that is at least x. ${BST_FORMAT} Values are between 0 and 10⁶. The next line holds q, then a line with q queries. The tree has 1 to 10⁴ nodes and q is up to 10⁴. Print each answer on its own line, or -1 when no value is at least x.`,
    example: 'Tree 8 5 12 4 7 10 14, x = 6 → 7; x = 13 → 14; x = 15 → -1.',
    intuition: 'Walk down like a search. When the node’s value is at least x, it is a candidate; record it and go left to look for a smaller one that still fits. When it is less than x, it and its whole left side are too small, so go right.',
    pattern: { name: 'Binary search keeping the best candidate', signals: ['Smallest value ≥ x', 'Lower bound in a BST'] },
    viz: 'binary',
    dryRun: {
      input: '8 5 12 4 7 10 14, x = 6',
      steps: [
        { note: '8 ≥ 6: candidate 8, go left.', state: '8' },
        { note: '5 < 6: go right.', state: '8' },
        { note: '7 ≥ 6: candidate 7, go left (empty).', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Inorder list and scan', idea: 'Inorder gives sorted values; take the first ≥ x.', code: java`
for (int v : sorted) if (v >= x) return v; return -1;`, tc: 'O(n) per query', sc: 'O(n)', why: 'Ignores the tree for each query.' },
      { level: 'optimal', name: 'Walk down with a candidate', idea: 'Go left on a fit, right otherwise.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        int q = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int x = Integer.parseInt(st.nextToken()), best = -1;
            for (Node cur = root; cur != null; ) {
                if (cur.val == x) { best = x; break; }
                if (cur.val > x) { best = cur.val; cur = cur.left; }   // fits; try smaller
                else cur = cur.right;                                  // too small
            }
            sb.append(best).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(h) per query', sc: 'O(1)', why: 'One path per query.', gain: 'The floor is the mirror image: candidate when ≤ x, then go right.' },
    ],
    edgeCases: ['x equals a value: that value.', 'x above the maximum: -1.'],
    related: ['a2z-floor-bst', 'a2z-search-bst', '/t/binary-search'],
  },
];
