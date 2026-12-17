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

export const A2Z_TREE_A: Lesson[] = [
  {
    id: 'a2z-preorder',
    gist: `Print a binary tree’s values in preorder: node, then its left subtree, then its right subtree. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the values on one line.`,
    example: '1 2 3 4 5 → 1 2 4 5 3.',
    intuition: 'Recursion says it directly: visit, recurse left, recurse right. Without recursion, use a stack: pop a node, print it, push its right child and then its left child, so the left one comes out first.',
    pattern: { name: 'Depth-first traversal', signals: ['Visit a node before its children', 'Copy or serialise a tree'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'Stack [1]. Pop 1, push 3, 2.', state: '1' },
        { note: 'Pop 2, push 5, 4. Pop 4. Pop 5.', state: '1 2 4 5' },
        { note: 'Pop 3.', state: '1 2 4 5 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'Visit, then left, then right.', code: java`
void pre(Node x, List<Integer> out) { if (x == null) return; out.add(x.val); pre(x.left, out); pre(x.right, out); }`, tc: 'O(n)', sc: 'O(h) call stack', why: 'Simplest; a very deep tree can overflow the call stack.' },
      { level: 'optimal', name: 'Explicit stack', idea: 'Push right before left.', code: prog(HEAD, TREE, LIST_OUT, MAIN_OPEN, java`
        List<Integer> out = new ArrayList<>();
        Deque<Node> st = new ArrayDeque<>();
        st.push(root);
        while (!st.isEmpty()) {
            Node x = st.pop();
            out.add(x.val);
            if (x.right != null) st.push(x.right);   // pushed first, popped later
            if (x.left != null) st.push(x.left);
        }
        System.out.println(join(out));
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Same order, no recursion limit.', gain: 'Safe on skewed trees. Morris traversal gets O(1) space (see its lesson).' },
    ],
    edgeCases: ['Single node.', 'Skewed tree: recursion depth n.'],
    related: ['a2z-inorder', 'a2z-postorder', 'a2z-morris-preorder', '/t/trees'],
  },
  {
    id: 'a2z-inorder',
    gist: `Print a binary tree’s values in inorder: left subtree, node, right subtree. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the values on one line.`,
    example: '1 2 3 4 5 → 4 2 5 1 3.',
    intuition: 'With a stack: walk left as far as possible pushing nodes, then pop one, print it, and move to its right child. Morris traversal does it with no stack: before going into a left subtree, link that subtree’s rightmost node back to the current node, so you can climb back later; remove the link the second time you see it.',
    pattern: { name: 'Inorder traversal', signals: ['Sorted order of a BST', 'Left before node before right'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'Go left: push 1, 2, 4. Pop 4, print.', state: '4' },
        { note: 'Pop 2, print, go right to 5: push 5, pop, print.', state: '4 2 5' },
        { note: 'Pop 1, print, go right to 3, print.', state: '4 2 5 1 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'Left, node, right.', code: java`
void in(Node x, List<Integer> out) { if (x == null) return; in(x.left, out); out.add(x.val); in(x.right, out); }`, tc: 'O(n)', sc: 'O(h)', why: 'Simple; uses the call stack.' },
      { level: 'better', name: 'Explicit stack', idea: 'Push the left spine, pop, go right.', code: java`
Node cur = root; Deque<Node> st = new ArrayDeque<>();
while (cur != null || !st.isEmpty()) {
    while (cur != null) { st.push(cur); cur = cur.left; }
    cur = st.pop(); out.add(cur.val); cur = cur.right;
}`, tc: 'O(n)', sc: 'O(h)', why: 'No recursion, still O(h) memory.' },
      { level: 'optimal', name: 'Morris traversal', idea: 'Temporary threads from predecessors replace the stack.', code: prog(HEAD, TREE, LIST_OUT, MAIN_OPEN, java`
        List<Integer> out = new ArrayList<>();
        Node cur = root;
        while (cur != null) {
            if (cur.left == null) { out.add(cur.val); cur = cur.right; continue; }
            Node pred = cur.left;
            while (pred.right != null && pred.right != cur) pred = pred.right;
            if (pred.right == null) {      // first visit: thread back, go left
                pred.right = cur;
                cur = cur.left;
            } else {                       // second visit: left side done
                pred.right = null;
                out.add(cur.val);
                cur = cur.right;
            }
        }
        System.out.println(join(out));
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'Each edge is walked at most a few times.', gain: 'No stack at all; the tree is restored when it ends.' },
    ],
    edgeCases: ['Remove each thread on the second visit, or the tree stays changed.', 'Single node.'],
    related: ['a2z-preorder', 'a2z-postorder', 'a2z-kth-smallest-bst', '/t/trees'],
  },
  {
    id: 'a2z-postorder',
    gist: `Print a binary tree’s values in postorder: left subtree, right subtree, then the node. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the values on one line.`,
    example: '1 2 3 4 5 → 4 5 2 3 1.',
    intuition: 'Postorder is the reverse of a “node, right, left” preorder. So run a preorder that pushes left before right, collect node values, and reverse at the end. The one-stack version instead tracks the last printed node to know whether the right subtree is finished.',
    pattern: { name: 'Children before parent', signals: ['Compute a node from its subtrees', 'Delete or free a tree'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'Node-right-left order: 1 3 2 5 4.', state: '' },
        { note: 'Reverse: 4 5 2 3 1.', state: '4 5 2 3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'Left, right, node.', code: java`
void post(Node x, List<Integer> out) { if (x == null) return; post(x.left, out); post(x.right, out); out.add(x.val); }`, tc: 'O(n)', sc: 'O(h)', why: 'Simple; uses the call stack.' },
      { level: 'better', name: 'Two stacks (reverse of node-right-left)', idea: 'Collect node, right, left and reverse.', code: java`
Deque<Node> st = new ArrayDeque<>(); st.push(root);
while (!st.isEmpty()) { Node x = st.pop(); out.add(x.val); if (x.left != null) st.push(x.left); if (x.right != null) st.push(x.right); }
Collections.reverse(out);`, tc: 'O(n)', sc: 'O(n)', why: 'Easy, but holds every value before reversing.' },
      { level: 'optimal', name: 'One stack with a last-visited pointer', idea: 'Print a node when its right child is empty or just printed.', code: prog(HEAD, TREE, LIST_OUT, MAIN_OPEN, java`
        List<Integer> out = new ArrayList<>();
        Deque<Node> st = new ArrayDeque<>();
        Node cur = root, last = null;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) { st.push(cur); cur = cur.left; }
            Node top = st.peek();
            if (top.right != null && top.right != last) {
                cur = top.right;            // right subtree not done yet
            } else {
                out.add(top.val);
                last = st.pop();
            }
        }
        System.out.println(join(out));
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'The stack holds one root-to-node path.', gain: 'Memory follows the height, not the size.' },
    ],
    edgeCases: ['Single node.', 'Right-skewed tree: the last pointer is what stops an endless loop.'],
    related: ['a2z-preorder', 'a2z-inorder', 'a2z-all-traversals-one-pass', '/t/trees'],
  },
  {
    id: 'a2z-level-order',
    gist: `Print a binary tree level by level, each level left to right on its own line. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes.`,
    example: '3 9 20 N N 15 7 → 3 / 9 20 / 15 7 (three lines).',
    intuition: 'A queue gives breadth-first order. To split levels, read the queue size at the start of each level: exactly that many nodes belong to it. Pop them, print them, and push their children for the next level.',
    pattern: { name: 'BFS with level sizes', signals: ['Anything “per level”', 'Shortest distance from the root'] },
    viz: 'traversal',
    dryRun: {
      input: '3 9 20 N N 15 7',
      steps: [
        { note: 'Queue [3], size 1: print 3, push 9, 20.', state: '3' },
        { note: 'Size 2: print 9 20, push 15, 7.', state: '9 20' },
        { note: 'Size 2: print 15 7.', state: '15 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Print each depth separately', idea: 'For d from 0 to height, walk the tree and print nodes at depth d.', code: java`
for (int d = 0; d < height(root); d++) printDepth(root, d);`, tc: 'O(n · h)', sc: 'O(h)', why: 'Walks the tree once per level.' },
      { level: 'optimal', name: 'Queue, level by level', idea: 'Use the queue size to cut levels.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        StringBuilder out = new StringBuilder();
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();                    // nodes on this level
            for (int i = 0; i < size; i++) {
                Node x = q.poll();
                out.append(i > 0 ? " " : "").append(x.val);
                if (x.left != null) q.add(x.left);
                if (x.right != null) q.add(x.right);
            }
            out.append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'Each node enters and leaves the queue once.', gain: 'One pass instead of one per level.' },
    ],
    edgeCases: ['Single node: one line.', 'Missing children are simply not queued.'],
    related: ['a2z-zigzag', 'a2z-right-side-view', 'a2z-max-width', '/t/trees'],
  },
  {
    id: 'a2z-all-traversals-one-pass',
    gist: `Produce the preorder, inorder and postorder of a binary tree in a single walk. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the three orders on three lines: preorder, inorder, postorder.`,
    example: '1 2 3 4 5 → 1 2 4 5 3 / 4 2 5 1 3 / 4 5 2 3 1.',
    intuition: 'In a recursive walk every node is “seen” three times: on the way in, after the left side, and after the right side. Simulate that with a stack of (node, count). Count 1: add to preorder, push the left child. Count 2: add to inorder, push the right child. Count 3: add to postorder and pop.',
    pattern: { name: 'Stack with a visit counter', signals: ['Simulate recursion by hand', 'Several orders at once'] },
    viz: 'traversal',
    dryRun: {
      input: '1 2 3',
      steps: [
        { note: '(1,1): pre 1, push (2,1). (2,1): pre 2. (2,2): in 2. (2,3): post 2.', state: 'pre 1 2' },
        { note: '(1,2): in 1, push (3,1). 3 goes through 1, 2, 3.', state: 'in 2 1 3' },
        { note: '(1,3): post 1.', state: 'post 2 3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Three separate traversals', idea: 'Run pre, in and post one after another.', code: java`
pre(root, a); in(root, b); post(root, c);`, tc: 'O(3n)', sc: 'O(h)', why: 'Fine, but three walks.' },
      { level: 'optimal', name: 'One stack of (node, visits)', idea: 'The visit number decides which list gets the node.', code: prog(HEAD, TREE, LIST_OUT, MAIN_OPEN, java`
        List<Integer> pre = new ArrayList<>(), in = new ArrayList<>(), post = new ArrayList<>();
        Deque<Node> nodes = new ArrayDeque<>();
        Deque<Integer> visits = new ArrayDeque<>();
        nodes.push(root);
        visits.push(1);
        while (!nodes.isEmpty()) {
            Node x = nodes.peek();
            int v = visits.pop();
            if (v == 1) {
                pre.add(x.val);
                visits.push(2);
                if (x.left != null) { nodes.push(x.left); visits.push(1); }
            } else if (v == 2) {
                in.add(x.val);
                visits.push(3);
                if (x.right != null) { nodes.push(x.right); visits.push(1); }
            } else {
                post.add(x.val);
                nodes.pop();
            }
        }
        System.out.println(join(pre));
        System.out.println(join(in));
        System.out.println(join(post));
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each node is handled three times in one walk.', gain: 'Shows exactly how recursion moves through a node.' },
    ],
    edgeCases: ['Single node: the same value on all three lines.'],
    related: ['a2z-preorder', 'a2z-inorder', 'a2z-postorder', '/t/trees'],
  },
  {
    id: 'a2z-max-depth',
    gist: `Find the height of a binary tree: the number of nodes on the longest path from the root down to a leaf. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the height.`,
    example: '3 9 20 N N 15 7 → 3. 1 N 2 → 2.',
    intuition: 'The height of a tree is 1 plus the taller of its two subtrees, and an empty tree has height 0. Or count levels with a level-order walk.',
    pattern: { name: 'Combine answers from both children', signals: ['A property defined by subtrees', 'Height, size, sums'] },
    viz: 'tree-height',
    dryRun: {
      input: '3 9 20 N N 15 7',
      steps: [
        { note: 'Leaves 9, 15, 7 have height 1.', state: '' },
        { note: '20: 1 + max(1, 1) = 2.', state: '' },
        { note: '3: 1 + max(1, 2) = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Depth of every leaf', idea: 'Track the depth at each node, keep the deepest leaf.', code: java`
void walk(Node x, int d) { if (x == null) return; best = Math.max(best, d); walk(x.left, d + 1); walk(x.right, d + 1); }`, tc: 'O(n)', sc: 'O(h)', why: 'Already linear; needs a global.' },
      { level: 'better', name: 'Recursive height', idea: '1 + max(left, right).', code: java`
int height(Node x) { return x == null ? 0 : 1 + Math.max(height(x.left), height(x.right)); }`, tc: 'O(n)', sc: 'O(h)', why: 'Short, but recursion depth is the height.' },
      { level: 'optimal', name: 'Count levels with BFS', idea: 'Each finished level adds one.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        int levels = 0;
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            for (int size = q.size(); size > 0; size--) {
                Node x = q.poll();
                if (x.left != null) q.add(x.left);
                if (x.right != null) q.add(x.right);
            }
            levels++;
        }
        System.out.println(levels);
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'No recursion, so a skewed tree cannot overflow the stack.', gain: 'Same answer, safe on any shape.' },
    ],
    edgeCases: ['Empty tree has height 0 (some books count edges, giving −1).', 'Skewed tree: height n.'],
    related: ['a2z-balanced-tree', 'a2z-diameter', '/t/trees'],
  },
  {
    id: 'a2z-balanced-tree',
    gist: `Decide whether a binary tree is height-balanced: at every node, the heights of the two subtrees differ by at most 1. ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print YES or NO.`,
    example: '3 9 20 N N 15 7 → YES. 1 2 2 3 3 N N 4 4 → NO.',
    intuition: 'Checking each node by computing heights from scratch repeats work. Instead, compute heights bottom-up and let a subtree report −1 when it is already unbalanced; the −1 then travels up to the root.',
    pattern: { name: 'Height with an error signal', signals: ['A check that needs subtree heights', 'Avoid recomputing heights'] },
    viz: 'tree-height',
    dryRun: {
      input: '1 2 2 3 3 N N 4 4',
      steps: [
        { note: 'Left 2 has children 3 (height 2) and 3 (height 1): height 3.', state: '' },
        { note: 'Right 2 is a leaf: height 1.', state: '' },
        { note: 'Root: |3 − 1| = 2 > 1.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Heights from scratch at every node', idea: 'For each node, compute both heights and compare.', code: java`
boolean bal(Node x) { if (x == null) return true; return Math.abs(height(x.left) - height(x.right)) <= 1 && bal(x.left) && bal(x.right); }`, tc: 'O(n²) worst case', sc: 'O(h)', why: 'Each node’s height is recomputed by all its ancestors.' },
      { level: 'optimal', name: 'One post-order pass returning −1 on failure', idea: 'Height or −1.', code: prog(HEAD, TREE, java`
    static int check(Node x) {
        if (x == null) return 0;
        int l = check(x.left);
        if (l < 0) return -1;
        int r = check(x.right);
        if (r < 0 || Math.abs(l - r) > 1) return -1;    // unbalanced below or here
        return 1 + Math.max(l, r);
    }
`, MAIN_OPEN, java`
        System.out.println(check(root) >= 0 ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each node is visited once.', gain: 'From quadratic to linear by passing heights up.' },
    ],
    edgeCases: ['Single node: YES.', 'A chain of 3 is not balanced.'],
    related: ['a2z-max-depth', 'a2z-diameter', '/t/trees'],
  },
  {
    id: 'a2z-diameter',
    gist: `Find the diameter of a binary tree: the number of edges on the longest path between any two nodes (it need not pass through the root). ${TREE_FORMAT} The tree has 1 to 10⁴ nodes; print the diameter.`,
    example: '1 2 3 4 5 → 3 (4 → 2 → 1 → 3).',
    intuition: 'Every path has a highest node. The longest path that turns at node x is height(left) + height(right) in edges. So compute heights bottom-up and, at every node, update the best with the sum of its two child heights.',
    pattern: { name: 'Answer at each node, height upward', signals: ['Longest path anywhere in a tree', 'Combine two child heights'] },
    viz: 'tree-height',
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'Node 2: heights 1 and 1, path 2.', state: 'best 2' },
        { note: 'Node 1: left height 2, right height 1, path 3.', state: 'best 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Heights from scratch at every node', idea: 'best = max over nodes of height(l) + height(r).', code: java`
int dia(Node x) { if (x == null) return 0; return Math.max(height(x.left) + height(x.right), Math.max(dia(x.left), dia(x.right))); }`, tc: 'O(n²) worst case', sc: 'O(h)', why: 'Recomputes heights.' },
      { level: 'optimal', name: 'Height function that also updates the best', idea: 'One post-order pass.', code: prog(HEAD, TREE, java`
    static int best = 0;

    static int height(Node x) {
        if (x == null) return 0;
        int l = height(x.left), r = height(x.right);
        best = Math.max(best, l + r);         // longest path turning at x
        return 1 + Math.max(l, r);
    }
`, MAIN_OPEN, java`
        height(root);
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each node once.', gain: 'The same trick solves the maximum path sum.' },
    ],
    edgeCases: ['Single node: 0.', 'Some versions count nodes instead of edges: add 1.'],
    related: ['a2z-max-depth', 'a2z-max-path-sum', 'a2z-balanced-tree', '/t/trees'],
  },
];
