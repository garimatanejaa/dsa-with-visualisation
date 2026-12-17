import { java } from '../../content/util';
import type { Lesson } from './types';
import { TREE } from './a2z-tree-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const MAIN_OPEN = java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        Node root = build(br.readLine());`;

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

const BST_FORMAT = 'The binary search tree comes on one line in level order, with N for an empty child; all values are distinct.';
const OUT_FORMAT = 'Print the resulting tree in the same level-order format (trailing Ns dropped), or N if it is empty.';

export const A2Z_TREE_E: Lesson[] = [
  {
    id: 'a2z-floor-bst',
    gist: `Answer floor queries on a binary search tree: for each x, the largest value in the tree that is at most x. ${BST_FORMAT} Values are between 0 and 10⁶. The next line holds q, then a line with q queries. The tree has 1 to 10⁴ nodes and q is up to 10⁴. Print each answer on its own line, or -1 when no value is at most x.`,
    example: 'Tree 8 5 12 4 7 10 14, x = 9 → 8; x = 3 → -1; x = 15 → 14.',
    intuition: 'The mirror of the ceiling. When the node’s value is at most x it is a candidate, so record it and go right to look for a larger one that still fits. When it is above x, it and its right side are too big, so go left.',
    pattern: { name: 'Binary search keeping the best candidate', signals: ['Largest value ≤ x', 'Predecessor of a key'] },
    viz: 'binary',
    dryRun: {
      input: '8 5 12 4 7 10 14, x = 9',
      steps: [
        { note: '8 ≤ 9: candidate 8, go right.', state: '8' },
        { note: '12 > 9: go left. 10 > 9: go left (empty).', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Inorder list and scan', idea: 'The last sorted value ≤ x.', code: java`
int best = -1; for (int v : sorted) if (v <= x) best = v; return best;`, tc: 'O(n) per query', sc: 'O(n)', why: 'Ignores the tree.' },
      { level: 'optimal', name: 'Walk down with a candidate', idea: 'Right on a fit, left otherwise.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        int q = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int x = Integer.parseInt(st.nextToken()), best = -1;
            for (Node cur = root; cur != null; ) {
                if (cur.val == x) { best = x; break; }
                if (cur.val < x) { best = cur.val; cur = cur.right; }   // fits; try larger
                else cur = cur.left;                                    // too big
            }
            sb.append(best).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(h) per query', sc: 'O(1)', why: 'One path per query.', gain: 'Same shape as ceiling with the directions swapped.' },
    ],
    edgeCases: ['x below the minimum: -1.', 'x equals a value: that value.'],
    related: ['a2z-ceil-bst', 'a2z-inorder-successor', '/t/binary-search'],
  },
  {
    id: 'a2z-insert-bst',
    gist: `Insert a new value into a binary search tree by attaching it as a leaf where a search for it ends. ${BST_FORMAT} The next line holds the value, which is not in the tree yet. The tree has 0 to 10⁴ nodes (N means empty). ${OUT_FORMAT}`,
    example: '4 2 7 1 3, insert 5 → 4 2 7 1 3 5.',
    intuition: 'Search for the value as if it were there. The search falls off the tree at exactly the empty spot where the value belongs, so hang a new node there. No other node moves.',
    pattern: { name: 'Search, then attach at the empty spot', signals: ['Insert into a BST'] },
    viz: 'traversal',
    dryRun: {
      input: '4 2 7 1 3, insert 5',
      steps: [
        { note: '5 > 4: go right to 7. 5 < 7: left is empty.', state: '' },
        { note: 'Attach 5 as 7’s left child.', state: '4 2 7 1 3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rebuild from sorted values', idea: 'Collect, add, sort, build a balanced tree.', code: java`
// inorder + value, sort, build a new tree: changes the whole shape`, tc: 'O(n log n)', sc: 'O(n)', why: 'Heavy, and gives a different tree than expected.' },
      { level: 'optimal', name: 'Iterative walk down', idea: 'Track the parent and the side.', code: prog(HEAD, TREE, SER, MAIN_OPEN, java`
        int v = Integer.parseInt(br.readLine().trim());
        Node fresh = new Node(v);
        if (root == null) root = fresh;
        else {
            Node cur = root;
            while (true) {
                if (v < cur.val) {
                    if (cur.left == null) { cur.left = fresh; break; }
                    cur = cur.left;
                } else {
                    if (cur.right == null) { cur.right = fresh; break; }
                    cur = cur.right;
                }
            }
        }
        System.out.println(ser(root));
    }
}`), tc: 'O(h)', sc: 'O(1)', why: 'One path down.', gain: 'No recursion, so a skewed tree is fine.' },
    ],
    edgeCases: ['Empty tree: the new node becomes the root.', 'Inserting sorted values builds a chain, which is why balanced trees exist.'],
    related: ['a2z-delete-bst', 'a2z-search-bst', '/t/trees'],
  },
  {
    id: 'a2z-delete-bst',
    gist: `Delete a key from a binary search tree. A node with no child is removed; a node with one child is replaced by that child. A node with two children takes the value of its inorder successor (the smallest value in its right subtree), and that successor node is removed instead, its right child taking its place. ${BST_FORMAT} The next line holds the key, which may be missing. The tree has 1 to 10⁴ nodes. ${OUT_FORMAT}`,
    example: '5 3 6 2 4 N 7, delete 3 → 5 4 6 2 N N 7.',
    intuition: 'Find the node. The easy cases are no child or one child: link the parent straight past it. With two children, some value must sit there that is larger than everything on the left and smaller than everything on the right: the successor fits. Copy it up, then delete the successor, which has no left child, so it is one of the easy cases.',
    pattern: { name: 'Reduce to the easy case with the successor', signals: ['Delete from a BST', 'Node with two children'] },
    viz: 'traversal',
    dryRun: {
      input: '5 3 6 2 4 N 7, delete 3',
      steps: [
        { note: '3 has children 2 and 4. Successor: smallest in the right subtree = 4.', state: '' },
        { note: 'Copy 4 into the node and delete the old 4 (a leaf).', state: '5 4 6 2 N N 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rebuild without the key', idea: 'Insert every other value into a new tree.', code: java`
// for each value != key in preorder: insert into a new tree`, tc: 'O(n · h)', sc: 'O(n)', why: 'Rebuilds everything to change one node.' },
      { level: 'optimal', name: 'Recursive delete with successor', idea: 'Return the new subtree root at each level.', code: prog(HEAD, TREE, SER, java`
    static Node delete(Node x, int key) {
        if (x == null) return null;                     // key not present
        if (key < x.val) { x.left = delete(x.left, key); return x; }
        if (key > x.val) { x.right = delete(x.right, key); return x; }
        if (x.left == null) return x.right;              // zero or one child
        if (x.right == null) return x.left;
        Node s = x.right;
        while (s.left != null) s = s.left;               // inorder successor
        x.val = s.val;
        x.right = delete(x.right, s.val);                // successor has no left child
        return x;
    }
`, MAIN_OPEN, java`
        int key = Integer.parseInt(br.readLine().trim());
        System.out.println(ser(delete(root, key)));
    }
}`), tc: 'O(h)', sc: 'O(h)', why: 'Down one path, plus one more short path for the successor.', gain: 'Every case becomes “link past one node”.' },
    ],
    edgeCases: ['Deleting the root.', 'Key missing: the tree is unchanged.', 'Using the predecessor instead is also valid, but gives a different tree; the task fixes the successor.'],
    related: ['a2z-insert-bst', 'a2z-inorder-successor', 'a2z-min-max-bst'],
  },
  {
    id: 'a2z-kth-smallest-bst',
    gist: `Find the k-th smallest value in a binary search tree (k counts from 1). ${BST_FORMAT} The next line holds k, between 1 and the number of nodes. The tree has 1 to 10⁵ nodes; print the value.`,
    example: '5 3 6 2 4 N N 1, k = 3 → 3.',
    intuition: 'An inorder walk of a BST lists values in increasing order. So walk inorder and stop at the k-th visit; there is no need to collect the whole list.',
    pattern: { name: 'Inorder of a BST is sorted', signals: ['k-th smallest or largest in a BST', 'Order statistics in a tree'] },
    viz: 'traversal',
    dryRun: {
      input: '5 3 6 2 4 N N 1, k = 3',
      steps: [
        { note: 'Inorder visits 1, 2, 3 …', state: '' },
        { note: 'Third visit is 3: stop.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect and sort', idea: 'Gather all values, sort, pick index k − 1.', code: java`
Collections.sort(all); return all.get(k - 1);`, tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting what the BST already orders.' },
      { level: 'better', name: 'Full inorder list', idea: 'Inorder into a list, pick k − 1.', code: java`
inorder(root, list); return list.get(k - 1);`, tc: 'O(n)', sc: 'O(n)', why: 'Walks the whole tree.' },
      { level: 'optimal', name: 'Iterative inorder, stop early', idea: 'Stack of left spines; count pops.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        int k = Integer.parseInt(br.readLine().trim());
        ArrayDeque<Node> st = new ArrayDeque<>();
        Node cur = root;
        while (true) {
            while (cur != null) { st.push(cur); cur = cur.left; }
            cur = st.pop();
            if (--k == 0) { System.out.println(cur.val); return; }   // k-th visit
            cur = cur.right;
        }
    }
}`), tc: 'O(h + k)', sc: 'O(h)', why: 'Stops after k visits.', gain: 'If queries repeat, store subtree sizes in each node to answer in O(h).' },
    ],
    edgeCases: ['k = 1: the minimum.', 'k = n: the maximum.'],
    related: ['a2z-inorder', 'a2z-bst-iterator', '/t/trees'],
  },
  {
    id: 'a2z-validate-bst',
    gist: 'Check whether a binary tree is a valid binary search tree: for every node, all values in its left subtree are strictly smaller and all in its right subtree strictly larger. The tree comes on one line in level order, with N for an empty child; values fit in a 32-bit integer and may repeat. It has 1 to 10⁴ nodes; print YES or NO.',
    example: '2 1 3 → YES. 5 1 4 N N 3 6 → NO (3 is in 5’s right subtree but smaller than 5).',
    intuition: 'Comparing a node only with its children is not enough: a deep node must also respect every ancestor. Carry the allowed range down: going left lowers the upper bound to the parent’s value, going right raises the lower bound. Use longs so the bounds can sit outside the int range.',
    pattern: { name: 'Pass a range down', signals: ['Validate a BST', 'Constraints from all ancestors'] },
    viz: 'traversal',
    dryRun: {
      input: '5 1 4 N N 3 6',
      steps: [
        { note: '5 in (−∞, ∞). 1 in (−∞, 5). 4 in (5, ∞)? No.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Max of left, min of right at every node', idea: 'Compute subtree extremes for each node.', code: java`
// valid(x) = maxOf(x.left) < x.val < minOf(x.right) and both sides valid`, tc: 'O(n²)', sc: 'O(h)', why: 'Recomputes extremes again and again.' },
      { level: 'better', name: 'Inorder must be strictly increasing', idea: 'Compare each visit with the previous one.', code: java`
// iterative inorder; if (prev != null && x.val <= prev) return false`, tc: 'O(n)', sc: 'O(h)', why: 'Also optimal; uses the sorted-inorder fact.' },
      { level: 'optimal', name: 'Range check with a queue', idea: 'Each node carries its (low, high) bounds.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        ArrayDeque<Object[]> q = new ArrayDeque<>();
        q.add(new Object[] { root, Long.MIN_VALUE, Long.MAX_VALUE });
        boolean ok = true;
        while (!q.isEmpty() && ok) {
            Object[] e = q.poll();
            Node x = (Node) e[0];
            long lo = (Long) e[1], hi = (Long) e[2];
            if (x.val <= lo || x.val >= hi) { ok = false; break; }   // strict bounds
            if (x.left != null) q.add(new Object[] { x.left, lo, (long) x.val });
            if (x.right != null) q.add(new Object[] { x.right, (long) x.val, hi });
        }
        System.out.println(ok ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(width)', why: 'Each node checked once against its range.', gain: 'Long bounds avoid the classic bug with values equal to Integer.MIN_VALUE or MAX_VALUE.' },
    ],
    edgeCases: ['Duplicates: NO under the strict rule.', 'A node with value Integer.MAX_VALUE must still work.'],
    related: ['a2z-largest-bst', 'a2z-recover-bst', '/t/trees'],
  },
  {
    id: 'a2z-lca-bst',
    gist: `Find the lowest common ancestor of two values in a binary search tree. ${BST_FORMAT} The next line holds p and q, both in the tree. The tree has 1 to 10⁴ nodes; print the value of the ancestor.`,
    example: '6 2 8 0 4 7 9 N N 3 5, p = 2, q = 8 → 6; p = 2, q = 4 → 2.',
    intuition: 'Values tell you which side each target is on. While both are smaller than the node, the answer is on the left; while both are larger, on the right. The first node where they split (or which equals one of them) is the answer.',
    pattern: { name: 'Walk down until the targets split', signals: ['LCA in a BST'] },
    viz: 'traversal',
    dryRun: {
      input: '6 2 8 0 4 7 9 N N 3 5, p 3, q 5',
      steps: [
        { note: 'At 6: both smaller, go left.', state: '' },
        { note: 'At 2: both larger, go right.', state: '' },
        { note: 'At 4: 3 < 4 < 5, they split.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'General tree LCA', idea: 'Ignore the order and search both sides.', code: java`
// lca(x) = x if x is p or q; else combine lca(left), lca(right)`, tc: 'O(n)', sc: 'O(h)', why: 'Searches parts the order rules out.' },
      { level: 'optimal', name: 'One path down', idea: 'Compare both targets with the node.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        StringTokenizer st = new StringTokenizer(br.readLine());
        int p = Integer.parseInt(st.nextToken()), q = Integer.parseInt(st.nextToken());
        Node x = root;
        while (true) {
            if (p < x.val && q < x.val) x = x.left;
            else if (p > x.val && q > x.val) x = x.right;
            else break;                                 // split, or x is p or q
        }
        System.out.println(x.val);
    }
}`), tc: 'O(h)', sc: 'O(1)', why: 'One step per level.', gain: 'No recursion and no searching both sides.' },
    ],
    edgeCases: ['p is an ancestor of q: p.', 'p equals q.'],
    related: ['a2z-lca-bt', 'a2z-search-bst', '/t/trees'],
  },
  {
    id: 'a2z-bst-from-preorder',
    gist: 'Rebuild a binary search tree from its preorder traversal. The first line holds n (1 to 10⁴), then the preorder on one line; values are distinct. Print the tree in level order with N for an empty child (trailing Ns dropped).',
    example: '8 5 1 7 10 12 → 8 5 10 1 7 N 12.',
    intuition: 'In preorder the root comes first, then its left subtree (all smaller), then its right subtree (all larger). Build with an upper bound: a call takes values from the preorder while they are below its bound. The left child gets the parent’s value as its bound; the right child inherits the parent’s bound. Each value is read once.',
    pattern: { name: 'Preorder with an upper bound', signals: ['BST from one traversal', 'O(n) construction'] },
    viz: 'traversal',
    dryRun: {
      input: '8 5 1 7 10 12',
      steps: [
        { note: '8 is the root, bound ∞. Left side takes values below 8: 5, then 1 (below 5), then 7 (below 8, right of 5).', state: '8 5 N 1 7' },
        { note: '10 is not below 8: it belongs to 8’s right. 12 to 10’s right.', state: '8 5 10 1 7 N 12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Insert one by one', idea: 'Insert each value into a BST in preorder.', code: java`
for (int v : pre) root = insert(root, v);`, tc: 'O(n²) on a skewed tree', sc: 'O(h)', why: 'Each insert walks down from the root.' },
      { level: 'better', name: 'Sort for inorder, then two-traversal build', idea: 'Sorted values are the inorder.', code: java`
// inorder = sorted(pre); build from preorder + inorder with an index map`, tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting is the extra cost.' },
      { level: 'optimal', name: 'Upper-bound recursion', idea: 'One index moves through the preorder.', code: prog(HEAD, TREE, SER, java`
    static int[] pre;
    static int i = 0;

    static Node make(long bound) {
        if (i == pre.length || pre[i] > bound) return null;
        Node x = new Node(pre[i++]);
        x.left = make(x.val);                            // everything below x.val
        x.right = make(bound);                           // up to the inherited bound
        return x;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        pre = new int[n];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int k = 0; k < n; k++) pre[k] = Integer.parseInt(st.nextToken());
        System.out.println(ser(make(Long.MAX_VALUE)));
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each value is placed once.', gain: 'No sorting and no repeated walks.' },
    ],
    edgeCases: ['Increasing preorder: a right chain.', 'Decreasing preorder: a left chain.'],
    related: ['a2z-build-pre-in', 'a2z-insert-bst', '/t/trees'],
  },
  {
    id: 'a2z-inorder-successor',
    gist: `Find the inorder successor of a key in a binary search tree: the smallest value strictly greater than the key. ${BST_FORMAT} The next line holds the key, which is in the tree. The tree has 1 to 10⁴ nodes; print the successor or -1 if the key is the maximum.`,
    example: '5 3 6 2 4 N N 1, key 4 → 5; key 6 → -1.',
    intuition: 'Walk down from the root. When the node is greater than the key, it could be the successor: record it and go left to look for a smaller one that is still greater. Otherwise go right. This is the ceiling search with a strict comparison.',
    pattern: { name: 'Strict ceiling in a BST', signals: ['Next larger value', 'Successor in sorted order'] },
    viz: 'binary',
    dryRun: {
      input: '5 3 6 2 4 N N 1, key 4',
      steps: [
        { note: '5 > 4: candidate 5, go left to 3.', state: '5' },
        { note: '3 ≤ 4: go right to 4. 4 ≤ 4: go right (empty).', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Inorder list', idea: 'Find the key in the sorted list, take the next one.', code: java`
int i = list.indexOf(key); return i + 1 < list.size() ? list.get(i + 1) : -1;`, tc: 'O(n)', sc: 'O(n)', why: 'Walks the whole tree.' },
      { level: 'optimal', name: 'Walk down with a candidate', idea: 'Left when greater, right otherwise.', code: prog(HEAD, TREE, MAIN_OPEN, java`
        int key = Integer.parseInt(br.readLine().trim());
        int best = -1;
        for (Node x = root; x != null; ) {
            if (x.val > key) { best = x.val; x = x.left; }
            else x = x.right;
        }
        System.out.println(best);
    }
}`), tc: 'O(h)', sc: 'O(1)', why: 'One path.', gain: 'No parent pointers needed.' },
    ],
    edgeCases: ['Key is the maximum: -1.', 'Key has a right subtree: the successor is that subtree’s minimum, and the walk finds it.'],
    related: ['a2z-ceil-bst', 'a2z-delete-bst', 'a2z-bst-iterator'],
  },
];
