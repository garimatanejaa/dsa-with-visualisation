import type { Topic } from '../lib/types';
import { java } from './util';

export const recursion: Topic = {
  slug: 'recursion-backtracking',
  title: 'Recursion & Backtracking',
  mono: 'Rb',
  hue: 290,
  short: 'Choose, explore, undo. Draw the recursion tree and count its nodes.',
  viz: 'queens',
  concept: {
    idea:
      'Recursion solves a problem by trusting a smaller version of itself: define the base case, then the step that shrinks the input. Backtracking is recursion over choices: make a choice, explore everything that follows, then undo it. Draw the recursion tree; the number of nodes times the work per node is your time complexity.',
    when: [
      '"Generate all": subsets, permutations, combinations, partitions.',
      'Constraint puzzles: N-Queens, Sudoku, word search.',
      'Divide and conquer: merge sort, fast power.',
      'Anything on trees and graphs that is naturally depth-first.',
    ],
    patterns: [
      { name: 'Pick / not pick', signal: '"subsets", "subsequences"', desc: 'At each index, branch on including the element or not. 2ⁿ leaves.' },
      { name: 'Loop with start index', signal: '"combinations", "combination sum"', desc: 'Loop i from start; recurse with i + 1 (or i to allow reuse). Avoids reordering duplicates.' },
      { name: 'Used[] array', signal: '"permutations"', desc: 'Loop over every element not used yet. n! leaves.' },
      { name: 'Prune early', signal: 'constraints', desc: 'Check validity before recursing, not after building the whole candidate.' },
    ],
    template: {
      title: 'Backtracking skeleton (subsets with duplicates)',
      code: java`
void backtrack(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));                       // copy: path keeps changing
    for (int i = start; i < nums.length; i++) {
        if (i > start && nums[i] == nums[i - 1]) continue; // skip duplicates (nums sorted)
        path.add(nums[i]);                                 // choose
        backtrack(nums, i + 1, path, res);                 // explore
        path.remove(path.size() - 1);                      // un-choose
    }
}`,
    },
    pitfalls: [
      'Adding path itself instead of new ArrayList<>(path): every answer ends up empty.',
      'Forgetting to undo the choice after the recursive call.',
      'A missing or wrong base case causes StackOverflowError.',
      'Java recursion depth tops out around 10⁴ frames by default; deep inputs need iteration.',
    ],
    java: [
      'list.remove(list.size() - 1) removes by index. With List<Integer>, remove(x) would remove by value.',
      'StringBuilder: append then deleteCharAt(sb.length() - 1) to undo.',
    ],
  },
  problems: [
    {
      id: 'pow-x-n',
      title: 'Pow(x, n)',
      difficulty: 'Medium',
      statement: 'Compute x raised to the power n, where n can be negative and as small as Integer.MIN_VALUE.',
      example: 'x = 2.0, n = 10  →  1024.0',
      approaches: [
        {
          level: 'brute',
          name: 'Multiply n times',
          idea: 'Loop |n| times. Use 1/x when n is negative.',
          code: java`
public double myPow(double x, int n) {
    long N = n;                       // -Integer.MIN_VALUE overflows int
    if (N < 0) { x = 1 / x; N = -N; }
    double res = 1;
    for (long i = 0; i < N; i++) res *= x;
    return res;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Two billion multiplications for the largest n.',
        },
        {
          level: 'better',
          name: 'Recursive fast power',
          idea: 'x^n = (x^(n/2))², times x once more if n is odd. The exponent halves each call.',
          code: java`
public double myPow(double x, int n) {
    long N = n;
    if (N < 0) { x = 1 / x; N = -N; }
    return pow(x, N);
}
private double pow(double x, long n) {
    if (n == 0) return 1;
    double half = pow(x, n / 2);
    return (n % 2 == 0) ? half * half : half * half * x;
}`,
          tc: 'O(log n)',
          sc: 'O(log n) call stack',
          why: 'log₂n levels of recursion.',
        },
        {
          level: 'optimal',
          name: 'Iterative binary exponentiation',
          idea: 'Read n in binary. For every set bit, multiply in the matching power x, x², x⁴, …',
          code: java`
public double myPow(double x, int n) {
    long N = n;
    if (N < 0) { x = 1 / x; N = -N; }
    double res = 1;
    while (N > 0) {
        if ((N & 1) == 1) res *= x;   // this bit contributes
        x *= x;                       // next power: x, x^2, x^4, ...
        N >>= 1;
    }
    return res;
}`,
          tc: 'O(log n)',
          sc: 'O(1)',
          why: 'One loop iteration per bit of n, no recursion.',
        },
      ],
    },
    {
      id: 'subsets',
      title: 'Subsets',
      difficulty: 'Medium',
      statement: 'Return all subsets (the power set) of an array of distinct integers.',
      example: 'nums = [1, 2, 3]  →  [[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]',
      approaches: [
        {
          level: 'brute',
          name: 'Bitmask enumeration',
          idea: 'Each number from 0 to 2ⁿ - 1 is a subset: bit i says whether nums[i] is in.',
          code: java`
public List<List<Integer>> subsets(int[] nums) {
    int n = nums.length;
    List<List<Integer>> res = new ArrayList<>();
    for (int mask = 0; mask < (1 << n); mask++) {
        List<Integer> sub = new ArrayList<>();
        for (int i = 0; i < n; i++)
            if ((mask & (1 << i)) != 0) sub.add(nums[i]);
        res.add(sub);
    }
    return res;
}`,
          tc: 'O(n · 2ⁿ)',
          sc: 'O(n · 2ⁿ) output',
          why: 'Already optimal because the output itself has 2ⁿ subsets, but it cannot prune or skip duplicates.',
        },
        {
          level: 'better',
          name: 'Iterative cascading',
          idea: 'Start with [[]]. For each number, copy every existing subset and add the number to the copy.',
          code: java`
public List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    res.add(new ArrayList<>());
    for (int x : nums) {
        int size = res.size();
        for (int i = 0; i < size; i++) {
            List<Integer> next = new ArrayList<>(res.get(i));
            next.add(x);
            res.add(next);
        }
    }
    return res;
}`,
          tc: 'O(n · 2ⁿ)',
          sc: 'O(n · 2ⁿ) output',
          why: 'The list doubles with every element.',
        },
        {
          level: 'optimal',
          name: 'Backtracking (pick / not pick)',
          idea: 'At index i, branch twice: include nums[i] or skip it. Each leaf is one subset.',
          code: java`
public List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(nums, 0, new ArrayList<>(), res);
    return res;
}
private void dfs(int[] nums, int i, List<Integer> path, List<List<Integer>> res) {
    if (i == nums.length) {
        res.add(new ArrayList<>(path));
        return;
    }
    path.add(nums[i]);                 // pick nums[i]
    dfs(nums, i + 1, path, res);
    path.remove(path.size() - 1);      // skip nums[i]
    dfs(nums, i + 1, path, res);
}`,
          tc: 'O(n · 2ⁿ)',
          sc: 'O(n) recursion + output',
          why: 'Same bound, but this shape extends to duplicates, target sums and pruning, which is why interviewers expect it.',
        },
      ],
      takeaway: 'When the output is exponential, every correct algorithm is exponential. Pick the one that generalises.',
    },
    {
      id: 'generate-parentheses',
      title: 'Generate Parentheses',
      difficulty: 'Medium',
      statement: 'Generate every well-formed string of n pairs of parentheses.',
      example: 'n = 3  →  ["((()))", "(()())", "(())()", "()(())", "()()()"]',
      approaches: [
        {
          level: 'brute',
          name: 'All 2²ⁿ strings, filter valid',
          idea: 'Build every string of ( and ) of length 2n and keep the balanced ones.',
          code: java`
public List<String> generateParenthesis(int n) {
    List<String> res = new ArrayList<>();
    build(new char[2 * n], 0, res);
    return res;
}
private void build(char[] cur, int pos, List<String> res) {
    if (pos == cur.length) {
        if (valid(cur)) res.add(new String(cur));
        return;
    }
    cur[pos] = '('; build(cur, pos + 1, res);
    cur[pos] = ')'; build(cur, pos + 1, res);
}
private boolean valid(char[] cur) {
    int bal = 0;
    for (char c : cur) {
        bal += (c == '(') ? 1 : -1;
        if (bal < 0) return false;
    }
    return bal == 0;
}`,
          tc: 'O(n · 2²ⁿ)',
          sc: 'O(n) recursion',
          why: '4ⁿ strings, each validated in O(n).',
        },
        {
          level: 'optimal',
          name: 'Backtracking with open/close counts',
          idea: 'Only add ( while fewer than n are open, and only add ) when it closes something. Invalid strings are never built.',
          code: java`
public List<String> generateParenthesis(int n) {
    List<String> res = new ArrayList<>();
    dfs(new StringBuilder(), 0, 0, n, res);
    return res;
}
private void dfs(StringBuilder sb, int open, int close, int n, List<String> res) {
    if (sb.length() == 2 * n) {
        res.add(sb.toString());
        return;
    }
    if (open < n) {                       // can still open one
        sb.append('(');
        dfs(sb, open + 1, close, n, res);
        sb.deleteCharAt(sb.length() - 1);
    }
    if (close < open) {                   // can only close what is open
        sb.append(')');
        dfs(sb, open, close + 1, n, res);
        sb.deleteCharAt(sb.length() - 1);
    }
}`,
          tc: 'O(4ⁿ / √n)',
          sc: 'O(n) recursion',
          why: 'Work is proportional to the number of valid answers (the Catalan number) times their length.',
        },
      ],
    },
    {
      id: 'n-queens',
      title: 'N-Queens',
      difficulty: 'Hard',
      statement: 'Place n queens on an n×n board so that no two attack each other. Return every board.',
      example: 'n = 4  →  [".Q..", "...Q", "Q...", "..Q."] and its mirror',
      approaches: [
        {
          level: 'better',
          name: 'Backtracking, scan to check safety',
          idea: 'Place one queen per row. Before placing, scan the earlier rows for a queen in the same column or diagonal.',
          code: java`
public List<List<String>> solveNQueens(int n) {
    List<List<String>> res = new ArrayList<>();
    place(0, n, new int[n], res);
    return res;
}
private void place(int row, int n, int[] queens, List<List<String>> res) {
    if (row == n) { res.add(draw(queens, n)); return; }
    for (int col = 0; col < n; col++) {
        if (!safe(queens, row, col)) continue;
        queens[row] = col;                 // later rows overwrite, so no undo needed
        place(row + 1, n, queens, res);
    }
}
private boolean safe(int[] queens, int row, int col) {
    for (int r = 0; r < row; r++) {
        int c = queens[r];
        if (c == col || Math.abs(c - col) == row - r) return false;
    }
    return true;
}
private List<String> draw(int[] queens, int n) {
    List<String> board = new ArrayList<>();
    for (int r = 0; r < n; r++) {
        char[] line = new char[n];
        Arrays.fill(line, '.');
        line[queens[r]] = 'Q';
        board.add(new String(line));
    }
    return board;
}`,
          tc: 'O(n! · n)',
          sc: 'O(n)',
          why: 'At most n! partial placements survive, each safety check costs O(n).',
        },
        {
          level: 'optimal',
          name: 'Backtracking with O(1) attack checks',
          idea: 'Track used columns and both diagonals in boolean arrays. On a diagonal, row + col (or row - col) is constant.',
          code: java`
public List<List<String>> solveNQueens(int n) {
    List<List<String>> res = new ArrayList<>();
    place(0, n, new int[n], new boolean[n], new boolean[2 * n], new boolean[2 * n], res);
    return res;
}
private void place(int row, int n, int[] queens, boolean[] cols, boolean[] d1, boolean[] d2,
                   List<List<String>> res) {
    if (row == n) { res.add(draw(queens, n)); return; }
    for (int col = 0; col < n; col++) {
        if (cols[col] || d1[row + col] || d2[row - col + n]) continue;   // O(1)
        queens[row] = col;
        cols[col] = d1[row + col] = d2[row - col + n] = true;
        place(row + 1, n, queens, cols, d1, d2, res);
        cols[col] = d1[row + col] = d2[row - col + n] = false;        // undo
    }
}
private List<String> draw(int[] queens, int n) {
    List<String> board = new ArrayList<>();
    for (int r = 0; r < n; r++) {
        char[] line = new char[n];
        Arrays.fill(line, '.');
        line[queens[r]] = 'Q';
        board.add(new String(line));
    }
    return board;
}`,
          tc: 'O(n!)',
          sc: 'O(n)',
          why: 'Same search tree, constant-time pruning at every node.',
        },
      ],
      takeaway: 'Encode constraints so checking them is O(1): it is the biggest constant-factor win in backtracking.',
    },
  ],
};

export const trees: Topic = {
  slug: 'trees',
  title: 'Binary Trees & BST',
  mono: 'Tr',
  hue: 135,
  short: 'One recursive function per question. Decide what each call returns.',
  viz: 'traversal',
  concept: {
    idea:
      'A tree problem is usually one recursive function that answers a question for a node by combining the answers from its left and right subtrees. Decide what each call returns (height? valid? sum?), handle null, and you get O(n) because every node is visited once. Use BFS with a queue when the question is about levels.',
    when: [
      'Height, depth, diameter, balance: bottom-up recursion.',
      'Validity with limits from ancestors (BST bounds): pass values down.',
      'Anything per level (level order, right side view, zigzag): BFS.',
      'BST questions: inorder is sorted, and you can go left or right like binary search.',
    ],
    patterns: [
      { name: 'Bottom-up DFS', signal: '"height", "diameter", "balanced"', desc: 'Return information from children, combine it at the parent.' },
      { name: 'Top-down DFS', signal: '"path from root", "bounds"', desc: 'Pass running state (sum so far, allowed range) into the recursive call.' },
      { name: 'Level order BFS', signal: '"each level", "minimum depth"', desc: 'Queue; process q.size() nodes per round to separate levels.' },
      { name: 'BST navigation', signal: '"in a BST"', desc: 'Compare with the node and go one way only: O(h) instead of O(n).' },
    ],
    template: {
      title: 'Node class + bottom-up recursion',
      code: java`
class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}

int height(TreeNode node) {
    if (node == null) return 0;          // base case
    int l = height(node.left);           // ask the children
    int r = height(node.right);
    return 1 + Math.max(l, r);           // combine
}`,
    },
    pitfalls: [
      'Recomputing subtree information at every node turns O(n) into O(n²).',
      'Validating a BST by comparing only parent and child misses deeper violations.',
      'Using int bounds breaks when a node holds Integer.MIN_VALUE or MAX_VALUE. Use long.',
      'A skewed tree has height n, so recursion depth can be n.',
    ],
    java: [
      'Queue<TreeNode> q = new ArrayDeque<>() rejects null; check children before adding.',
      'Return multiple values with a small int[] or a record.',
    ],
  },
  problems: [
    {
      id: 'diameter',
      title: 'Diameter of Binary Tree',
      difficulty: 'Easy',
      statement: 'Return the number of edges on the longest path between any two nodes. The path may skip the root.',
      example: 'root = [1, 2, 3, 4, 5]  →  3   (4 → 2 → 1 → 3)',
      approaches: [
        {
          level: 'brute',
          name: 'Height of both sides at every node',
          idea: 'The longest path through a node = height(left) + height(right). Compute it for every node.',
          code: java`
public int diameterOfBinaryTree(TreeNode root) {
    if (root == null) return 0;
    int through = height(root.left) + height(root.right);
    return Math.max(through,
            Math.max(diameterOfBinaryTree(root.left), diameterOfBinaryTree(root.right)));
}
private int height(TreeNode n) {
    return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right));
}`,
          tc: 'O(n²)',
          sc: 'O(h)',
          why: 'height() is O(n) and runs at every node. Worst on a skewed tree.',
        },
        {
          level: 'optimal',
          name: 'One DFS that returns height',
          idea: 'Compute heights bottom-up once; while you have both child heights, update the best diameter.',
          code: java`
private int best;
public int diameterOfBinaryTree(TreeNode root) {
    best = 0;
    height(root);
    return best;
}
private int height(TreeNode n) {
    if (n == null) return 0;
    int l = height(n.left), r = height(n.right);
    best = Math.max(best, l + r);      // longest path through n
    return 1 + Math.max(l, r);
}`,
          tc: 'O(n)',
          sc: 'O(h)',
          why: 'Each node is visited once.',
        },
      ],
      takeaway: 'Return one thing (height) but record another (diameter) on the side. This pattern solves many hard tree problems.',
    },
    {
      id: 'validate-bst',
      title: 'Validate Binary Search Tree',
      difficulty: 'Medium',
      statement: 'Return whether a binary tree is a valid BST: every left subtree is strictly smaller and every right subtree strictly larger.',
      example: 'root = [5, 1, 4, null, null, 3, 6]  →  false   (4 is in the right subtree of 5 but smaller)',
      approaches: [
        {
          level: 'brute',
          name: 'Compare with subtree max and min',
          idea: 'At every node, the max of the left subtree must be smaller and the min of the right subtree larger.',
          code: java`
public boolean isValidBST(TreeNode root) {
    if (root == null) return true;
    if (root.left != null && max(root.left) >= root.val) return false;
    if (root.right != null && min(root.right) <= root.val) return false;
    return isValidBST(root.left) && isValidBST(root.right);
}
private int max(TreeNode n) {
    if (n == null) return Integer.MIN_VALUE;
    return Math.max(n.val, Math.max(max(n.left), max(n.right)));
}
private int min(TreeNode n) {
    if (n == null) return Integer.MAX_VALUE;
    return Math.min(n.val, Math.min(min(n.left), min(n.right)));
}`,
          tc: 'O(n²)',
          sc: 'O(h)',
          why: 'Subtree scans repeated at every node.',
        },
        {
          level: 'better',
          name: 'Inorder must be strictly increasing',
          idea: 'Inorder traversal of a BST is sorted. Collect it and check.',
          code: java`
public boolean isValidBST(TreeNode root) {
    List<Integer> vals = new ArrayList<>();
    inorder(root, vals);
    for (int i = 1; i < vals.size(); i++)
        if (vals.get(i) <= vals.get(i - 1)) return false;
    return true;
}
private void inorder(TreeNode n, List<Integer> vals) {
    if (n == null) return;
    inorder(n.left, vals);
    vals.add(n.val);
    inorder(n.right, vals);
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'One traversal, but stores every value.',
        },
        {
          level: 'optimal',
          name: 'Pass allowed range down',
          idea: 'Each node must lie in (lo, hi). Going left tightens hi to the node value; going right tightens lo.',
          code: java`
public boolean isValidBST(TreeNode root) {
    return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
}
private boolean valid(TreeNode n, long lo, long hi) {
    if (n == null) return true;
    if (n.val <= lo || n.val >= hi) return false;
    return valid(n.left, lo, n.val) && valid(n.right, n.val, hi);
}`,
          tc: 'O(n)',
          sc: 'O(h)',
          why: 'One visit per node; only the recursion stack.',
        },
      ],
    },
    {
      id: 'lca',
      title: 'Lowest Common Ancestor',
      difficulty: 'Medium',
      statement: 'Given two nodes p and q in a binary tree, return their lowest common ancestor (a node may be its own ancestor).',
      example: 'root = [3, 5, 1, 6, 2, 0, 8], p = 5, q = 1  →  3',
      approaches: [
        {
          level: 'brute',
          name: 'Walk down while one side has both',
          idea: 'Start at the root and move into whichever child subtree still contains both nodes.',
          code: java`
public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    TreeNode cur = root;
    while (true) {
        if (contains(cur.left, p) && contains(cur.left, q)) cur = cur.left;
        else if (contains(cur.right, p) && contains(cur.right, q)) cur = cur.right;
        else return cur;
    }
}
private boolean contains(TreeNode n, TreeNode target) {
    if (n == null) return false;
    return n == target || contains(n.left, target) || contains(n.right, target);
}`,
          tc: 'O(n²)',
          sc: 'O(h)',
          why: 'Every step down repeats full subtree searches.',
        },
        {
          level: 'better',
          name: 'Compare root-to-node paths',
          idea: 'Record the path from the root to p and to q. The last node they share is the answer.',
          code: java`
public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    List<TreeNode> a = new ArrayList<>(), b = new ArrayList<>();
    path(root, p, a);
    path(root, q, b);
    TreeNode lca = null;
    for (int i = 0; i < Math.min(a.size(), b.size()) && a.get(i) == b.get(i); i++) lca = a.get(i);
    return lca;
}
private boolean path(TreeNode n, TreeNode target, List<TreeNode> out) {
    if (n == null) return false;
    out.add(n);
    if (n == target || path(n.left, target, out) || path(n.right, target, out)) return true;
    out.remove(out.size() - 1);      // target is not below n
    return false;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Two traversals plus two path lists.',
        },
        {
          level: 'optimal',
          name: 'Single recursion',
          idea: 'Return p or q when found. If both sides return something, the current node is where they split.',
          code: java`
public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    if (root == null || root == p || root == q) return root;
    TreeNode l = lowestCommonAncestor(root.left, p, q);
    TreeNode r = lowestCommonAncestor(root.right, p, q);
    if (l != null && r != null) return root;   // p and q on different sides
    return l != null ? l : r;
}`,
          tc: 'O(n)',
          sc: 'O(h)',
          why: 'One traversal, no extra lists.',
        },
      ],
      takeaway: 'In a BST it is even simpler: walk down from the root while both p and q are on the same side. O(h).',
    },
  ],
};

export const heaps: Topic = {
  slug: 'heaps',
  title: 'Heaps & Priority Queues',
  mono: 'Hp',
  hue: 15,
  short: 'Top K, K-way merge and running medians in O(log n) per step.',
  viz: 'heap',
  concept: {
    idea:
      'A heap (PriorityQueue in Java) always hands you the smallest (or largest) element in O(log n) per insert or remove, without sorting everything. Reach for it for the top K items, a running median, or whenever you repeatedly pick the best next option, as in Dijkstra or merging K sorted lists.',
    when: [
      'Top K, Kth largest or smallest, K closest points.',
      'Merging K sorted lists or arrays.',
      'Repeatedly taking the min or max while new items keep arriving.',
      'Median of a stream: two heaps.',
    ],
    patterns: [
      { name: 'Size-K heap', signal: '"k largest"', desc: 'Keep a min-heap of size k. Anything smaller than the top cannot be in the top k.' },
      { name: 'Two heaps', signal: '"median"', desc: 'Max-heap for the low half, min-heap for the high half, sizes within one.' },
      { name: 'K-way merge', signal: '"k sorted lists"', desc: 'Heap of the current head of each list; pop the min and push its successor.' },
      { name: 'Greedy with heap', signal: '"schedule", "minimum cost to connect"', desc: 'Always process the cheapest available option next.' },
    ],
    template: {
      title: 'PriorityQueue cheat sheet',
      code: java`
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
PriorityQueue<int[]> byDist = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));

// keep the k largest values seen so far
for (int x : nums) {
    minHeap.offer(x);
    if (minHeap.size() > k) minHeap.poll();   // evict the smallest
}
int kthLargest = minHeap.peek();`,
    },
    pitfalls: [
      'PriorityQueue is a min-heap by default.',
      'Iterating a PriorityQueue does not visit elements in sorted order.',
      'remove(Object) is O(n). Use lazy deletion (skip stale entries) instead.',
      'Comparator (a, b) -> a - b can overflow. Use Integer.compare.',
    ],
    java: [
      'offer and poll are O(log n), peek is O(1).',
      'new PriorityQueue<>(collection) heapifies in O(n).',
    ],
  },
  problems: [
    {
      id: 'kth-largest',
      title: 'Kth Largest Element in an Array',
      difficulty: 'Medium',
      statement: 'Return the kth largest element (by sorted position, not distinct value).',
      example: 'nums = [3, 2, 1, 5, 6, 4], k = 2  →  5',
      approaches: [
        {
          level: 'brute',
          name: 'Sort',
          idea: 'Sort ascending and read index n - k.',
          code: java`
public int findKthLargest(int[] nums, int k) {
    Arrays.sort(nums);
    return nums[nums.length - k];
}`,
          tc: 'O(n log n)',
          sc: 'O(log n)',
          why: 'Sorts everything just to read one position.',
        },
        {
          level: 'better',
          name: 'Min-heap of size k',
          idea: 'Keep the k largest seen so far; the heap top is the kth largest.',
          code: java`
public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}`,
          tc: 'O(n log k)',
          sc: 'O(k)',
          why: 'Each of n elements costs O(log k). Great when k is small or data streams in.',
        },
        {
          level: 'optimal',
          name: 'Quickselect',
          idea: 'Partition around a random pivot like quicksort, but only recurse into the side that contains index n - k.',
          code: java`
public int findKthLargest(int[] nums, int k) {
    int target = nums.length - k;          // index in ascending order
    int lo = 0, hi = nums.length - 1;
    Random rnd = new Random();
    while (true) {
        int p = partition(nums, lo, hi, lo + rnd.nextInt(hi - lo + 1));
        if (p == target) return nums[p];
        if (p < target) lo = p + 1;
        else hi = p - 1;
    }
}
private int partition(int[] a, int lo, int hi, int pivotIdx) {
    swap(a, pivotIdx, hi);
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) swap(a, i++, j);
    swap(a, i, hi);
    return i;
}
private void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`,
          tc: 'O(n) average, O(n²) worst',
          sc: 'O(1)',
          why: 'n + n/2 + n/4 + … ≈ 2n on average. The random pivot makes the worst case very unlikely.',
        },
      ],
    },
    {
      id: 'top-k-frequent',
      title: 'Top K Frequent Elements',
      difficulty: 'Medium',
      statement: 'Return the k most frequent elements, in any order.',
      example: 'nums = [1, 1, 1, 2, 2, 3], k = 2  →  [1, 2]',
      approaches: [
        {
          level: 'brute',
          name: 'Count, then sort by count',
          idea: 'Build a frequency map, sort the keys by frequency descending, take k.',
          code: java`
public int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    for (int x : nums) freq.merge(x, 1, Integer::sum);
    List<Integer> keys = new ArrayList<>(freq.keySet());
    keys.sort((a, b) -> Integer.compare(freq.get(b), freq.get(a)));
    int[] res = new int[k];
    for (int i = 0; i < k; i++) res[i] = keys.get(i);
    return res;
}`,
          tc: 'O(n log n)',
          sc: 'O(n)',
          why: 'Sorting up to n distinct keys.',
        },
        {
          level: 'better',
          name: 'Min-heap of size k by frequency',
          idea: 'Keep the k most frequent so far; evict the least frequent when the heap grows past k.',
          code: java`
public int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    for (int x : nums) freq.merge(x, 1, Integer::sum);
    PriorityQueue<Integer> heap =
            new PriorityQueue<>((a, b) -> Integer.compare(freq.get(a), freq.get(b)));
    for (int key : freq.keySet()) {
        heap.offer(key);
        if (heap.size() > k) heap.poll();
    }
    int[] res = new int[k];
    for (int i = k - 1; i >= 0; i--) res[i] = heap.poll();
    return res;
}`,
          tc: 'O(n log k)',
          sc: 'O(n)',
          why: 'Heap of size k instead of sorting all keys.',
        },
        {
          level: 'optimal',
          name: 'Bucket sort by frequency',
          idea: 'A frequency is at most n. Put each value in bucket[freq], then read buckets from high to low.',
          code: java`
@SuppressWarnings("unchecked")
public int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    for (int x : nums) freq.merge(x, 1, Integer::sum);
    List<Integer>[] bucket = new List[nums.length + 1];   // bucket[f] = values seen f times
    for (Map.Entry<Integer, Integer> e : freq.entrySet()) {
        int f = e.getValue();
        if (bucket[f] == null) bucket[f] = new ArrayList<>();
        bucket[f].add(e.getKey());
    }
    int[] res = new int[k];
    int idx = 0;
    for (int f = nums.length; f > 0 && idx < k; f--) {
        if (bucket[f] == null) continue;
        for (int v : bucket[f]) {
            if (idx == k) break;
            res[idx++] = v;
        }
    }
    return res;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Counting, bucketing and reading back are each linear.',
        },
      ],
    },
    {
      id: 'merge-k-lists',
      title: 'Merge K Sorted Lists',
      difficulty: 'Hard',
      statement: 'Merge k sorted linked lists into one sorted list. N is the total number of nodes.',
      example: '[1→4→5, 1→3→4, 2→6]  →  1→1→2→3→4→4→5→6',
      approaches: [
        {
          level: 'brute',
          name: 'Collect all values and sort',
          idea: 'Dump every value into a list, sort it, build a new list.',
          code: java`
public ListNode mergeKLists(ListNode[] lists) {
    List<Integer> vals = new ArrayList<>();
    for (ListNode l : lists)
        for (ListNode c = l; c != null; c = c.next) vals.add(c.val);
    Collections.sort(vals);
    ListNode dummy = new ListNode(0), tail = dummy;
    for (int v : vals) {
        tail.next = new ListNode(v);
        tail = tail.next;
    }
    return dummy.next;
}`,
          tc: 'O(N log N)',
          sc: 'O(N)',
          why: 'Ignores that each list is already sorted.',
        },
        {
          level: 'better',
          name: 'Merge one list at a time',
          idea: 'Fold the lists together with the two-list merge.',
          code: java`
public ListNode mergeKLists(ListNode[] lists) {
    ListNode res = null;
    for (ListNode l : lists) res = mergeTwo(res, l);
    return res;
}
private ListNode mergeTwo(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = (a != null) ? a : b;
    return dummy.next;
}`,
          tc: 'O(k · N)',
          sc: 'O(1)',
          why: 'The growing result is re-walked for each of the k lists.',
        },
        {
          level: 'optimal',
          name: 'Min-heap of list heads',
          idea: 'The next smallest node is always one of the k current heads. A heap finds it in O(log k).',
          code: java`
public ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
    for (ListNode l : lists) if (l != null) pq.offer(l);
    ListNode dummy = new ListNode(0), tail = dummy;
    while (!pq.isEmpty()) {
        ListNode min = pq.poll();
        tail.next = min;
        tail = min;
        if (min.next != null) pq.offer(min.next);   // its successor joins the race
    }
    return dummy.next;
}`,
          tc: 'O(N log k)',
          sc: 'O(k)',
          why: 'Every node is pushed and popped once in a heap of at most k nodes.',
        },
      ],
      takeaway: 'Divide and conquer (merge pairs of lists, then pairs of results) also gives O(N log k) with O(log k) stack.',
    },
    {
      id: 'median-stream',
      title: 'Find Median from Data Stream',
      difficulty: 'Hard',
      statement: 'Support addNum(x) and findMedian() as numbers arrive one by one.',
      example: 'add 1, add 2 → median 1.5, add 3 → median 2.0',
      approaches: [
        {
          level: 'brute',
          name: 'Keep a sorted list',
          idea: 'Insert each number at its sorted position; the median is in the middle.',
          code: java`
class MedianFinder {
    private final List<Integer> data = new ArrayList<>();
    public void addNum(int num) {
        int i = Collections.binarySearch(data, num);
        data.add(i < 0 ? -i - 1 : i, num);     // shifting elements is O(n)
    }
    public double findMedian() {
        int n = data.size();
        if (n % 2 == 1) return data.get(n / 2);
        return ((long) data.get(n / 2 - 1) + data.get(n / 2)) / 2.0;
    }
}`,
          tc: 'add O(n), median O(1)',
          sc: 'O(n)',
          why: 'Finding the spot is O(log n), but inserting shifts up to n elements.',
        },
        {
          level: 'optimal',
          name: 'Two heaps',
          idea: 'A max-heap holds the smaller half, a min-heap the larger half. Their tops are the middle.',
          code: java`
class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> high = new PriorityQueue<>();
    public void addNum(int num) {
        low.offer(num);
        high.offer(low.poll());                              // largest of low moves up
        if (high.size() > low.size()) low.offer(high.poll()); // low keeps the extra one
    }
    public double findMedian() {
        if (low.size() > high.size()) return low.peek();
        return ((long) low.peek() + high.peek()) / 2.0;
    }
}`,
          tc: 'add O(log n), median O(1)',
          sc: 'O(n)',
          why: 'At most three heap operations per add.',
        },
      ],
    },
  ],
};
