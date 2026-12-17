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

// in-order iterator over a BST using a stack of left spines; reverse = true walks from the largest
const ITER = java`
    static class Iter {
        final ArrayDeque<Node> st = new ArrayDeque<>();
        final boolean reverse;
        Iter(Node root, boolean reverse) { this.reverse = reverse; pushSpine(root); }
        void pushSpine(Node x) {
            while (x != null) { st.push(x); x = reverse ? x.right : x.left; }
        }
        boolean hasNext() { return !st.isEmpty(); }
        int next() {
            Node x = st.pop();
            pushSpine(reverse ? x.left : x.right);
            return x.val;
        }
    }`;

const BST_FORMAT = 'The binary search tree comes on one line in level order, with N for an empty child; all values are distinct.';

export const A2Z_TREE_F: Lesson[] = [
  {
    id: 'a2z-bst-iterator',
    gist: `Build an iterator over a binary search tree that returns values in increasing order, with next() and hasNext() taking O(1) on average and O(h) memory. ${BST_FORMAT} The next line holds a list of operations, each next or hasNext; next is only called when a value remains. The tree has 1 to 10⁵ nodes and there are up to 2·10⁵ operations. Print each result on its own line (a value for next, true or false for hasNext).`,
    example: 'Tree 7 3 15 N N 9 20, ops next next hasNext next → 3, 7, true, 9.',
    intuition: 'Iterative inorder, paused between steps. Keep a stack holding the path of left turns still to visit. next() pops the top (the smallest unvisited value), then pushes the left spine of its right subtree. The stack never holds more than one path, so memory is O(h).',
    pattern: { name: 'Controlled inorder with a stack', signals: ['Iterator over a BST', 'Lazy sorted order'] },
    viz: 'traversal',
    dryRun: {
      input: '7 3 15 N N 9 20',
      steps: [
        { note: 'Start: push 7, 3.', state: 'stack 7 3' },
        { note: 'next → 3 (no right). next → 7, push 15’s spine: 15, 9.', state: 'stack 15 9' },
        { note: 'hasNext → true. next → 9.', state: 'stack 15' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Flatten to a list first', idea: 'Inorder into a list, then index into it.', code: java`
List<Integer> all = inorder(root); int i = 0; // next() = all.get(i++)`, tc: 'O(1) per call', sc: 'O(n)', why: 'Memory grows with the whole tree.' },
      { level: 'optimal', name: 'Stack of left spines', idea: 'Push spines lazily.', code: prog(HEAD, TREE, ITER, MAIN_OPEN, java`
        Iter it = new Iter(root, false);
        StringTokenizer st = new StringTokenizer(br.readLine());
        StringBuilder sb = new StringBuilder();
        while (st.hasMoreTokens()) {
            String op = st.nextToken();
            if (op.equals("next")) sb.append(it.next()).append('\n');
            else sb.append(it.hasNext()).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(1) amortised per call', sc: 'O(h)', why: 'Each node is pushed and popped once over the whole run.', gain: 'Memory is a single path, not the whole tree.' },
    ],
    edgeCases: ['A single node: next once, then hasNext is false.', 'Flip left and right to iterate from the largest, which the two-sum lesson uses.'],
    related: ['a2z-two-sum-bst', 'a2z-merge-two-bsts', 'a2z-kth-smallest-bst'],
  },
  {
    id: 'a2z-merge-two-bsts',
    gist: 'List every value from two binary search trees in increasing order. Each tree comes on its own line in level order, with N for an empty child (N alone means empty); values are distinct within a tree but may appear in both. Each tree has 0 to 5·10⁴ nodes. Print all values on one line, or - if both trees are empty.',
    example: '2 1 4 and 1 0 3 → 0 1 1 2 3 4.',
    intuition: 'Each BST can hand out its values in order through an iterator. Run one iterator per tree and merge them like two sorted arrays: always take the smaller current value. Memory stays at the two tree heights.',
    pattern: { name: 'Merge two sorted streams', signals: ['Two sorted sources', 'BST inorder'] },
    viz: 'traversal',
    dryRun: {
      input: '2 1 4 and 1 0 3',
      steps: [
        { note: 'Heads 1 and 0: take 0.', state: '0' },
        { note: 'Heads 1 and 1: take 1 from the first, then 1 from the second.', state: '0 1 1' },
        { note: 'Continue: 2, 3, 4.', state: '0 1 1 2 3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect and sort', idea: 'Put every value into one list and sort it.', code: java`
all.addAll(values(a)); all.addAll(values(b)); Collections.sort(all);`, tc: 'O((n + m) log(n + m))', sc: 'O(n + m)', why: 'Ignores that each tree is already sorted.' },
      { level: 'better', name: 'Two inorder lists, then merge', idea: 'Linear merge of two sorted lists.', code: java`
// inorder(a), inorder(b), two-pointer merge`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Two full lists in memory.' },
      { level: 'optimal', name: 'Two iterators', idea: 'Peek at both, advance the smaller.', code: prog(HEAD, TREE, ITER, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        Iter a = new Iter(build(br.readLine()), false), b = new Iter(build(br.readLine()), false);
        StringBuilder sb = new StringBuilder();
        while (a.hasNext() || b.hasNext()) {
            boolean takeA = !b.hasNext() || (a.hasNext() && a.st.peek().val <= b.st.peek().val);
            int v = takeA ? a.next() : b.next();
            sb.append(sb.length() > 0 ? " " : "").append(v);
        }
        System.out.println(sb.length() == 0 ? "-" : sb.toString());
    }
}`), tc: 'O(n + m)', sc: 'O(h₁ + h₂) beyond the output', why: 'Each value is popped once.', gain: 'No lists of the inputs.' },
    ],
    edgeCases: ['One tree empty: the other’s inorder.', 'A value in both trees is printed twice.'],
    related: ['a2z-bst-iterator', 'a2z-sort-ll', '/t/two-pointers'],
  },
  {
    id: 'a2z-two-sum-bst',
    gist: `Decide whether two different nodes of a binary search tree add up to k. ${BST_FORMAT} The next line holds k. The tree has 1 to 10⁴ nodes and values fit in a 32-bit integer; print YES or NO.`,
    example: '5 3 6 2 4 N 7, k = 9 → YES (2 + 7, 3 + 6 or 4 + 5). k = 28 → NO.',
    intuition: 'On a sorted array you would use two pointers from both ends. A BST is a sorted array in disguise: one iterator walks up from the smallest, another walks down from the largest. If the sum is too small move the low one up, too big move the high one down, and stop when they meet.',
    pattern: { name: 'Two pointers via forward and backward iterators', signals: ['Pair sum in a BST', 'Sorted data without an array'] },
    viz: 'traversal',
    dryRun: {
      input: '5 3 6 2 4 N 7, k = 9',
      steps: [
        { note: 'low 2, high 7: sum 9.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set over a traversal', idea: 'For each value v, check whether k − v was seen.', code: java`
// BFS; if (seen.contains(k - x.val)) return true; seen.add(x.val);`, tc: 'O(n)', sc: 'O(n)', why: 'Works for any tree but stores every value.' },
      { level: 'better', name: 'Inorder list plus two pointers', idea: 'Sorted list, pointers from both ends.', code: java`
// list = inorder(root); i = 0, j = n - 1`, tc: 'O(n)', sc: 'O(n)', why: 'A list of the whole tree.' },
      { level: 'optimal', name: 'Two iterators', idea: 'Forward and backward in O(h) memory.', code: prog(HEAD, TREE, ITER, MAIN_OPEN, java`
        long k = Long.parseLong(br.readLine().trim());
        Iter lo = new Iter(root, false), hi = new Iter(root, true);
        int a = lo.next(), b = hi.next();
        boolean found = false;
        while (a < b) {                                  // distinct values, so a < b means two nodes
            long s = (long) a + b;                       // long: two big ints can overflow
            if (s == k) { found = true; break; }
            if (s < k) a = lo.next(); else b = hi.next();
        }
        System.out.println(found ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each iterator moves at most n steps.', gain: 'Constant memory beyond two stacks.' },
    ],
    edgeCases: ['A value cannot pair with itself.', 'Sums of two large values need a long.'],
    related: ['a2z-bst-iterator', '/t/two-pointers', '/t/trees'],
  },
  {
    id: 'a2z-recover-bst',
    gist: 'Exactly two values in a binary search tree were swapped by mistake. Put them back without changing the shape. The tree comes on one line in level order, with N for an empty child; values are distinct. It has 2 to 10⁴ nodes. Print the corrected tree in the same format.',
    example: '1 3 N N 2 → 3 1 N N 2. 3 1 4 N N 2 → 2 1 4 N N 3.',
    intuition: 'The inorder of a correct BST is increasing. Swapping two values creates one or two places where a value is larger than the next. The first wrong node is the larger value at the first drop; the second is the smaller value at the last drop (for neighbours, both come from the same drop). Morris inorder finds them with O(1) memory.',
    pattern: { name: 'Find the drops in a sorted sequence', signals: ['Two elements swapped', 'BST inorder'] },
    viz: 'traversal',
    dryRun: {
      input: '3 1 4 N N 2',
      steps: [
        { note: 'The tree is 3 with left 1 and right 4, and 4 has left child 2. Inorder: 1 3 2 4.', state: '' },
        { note: 'One drop: 3 > 2. first = 3, second = 2.', state: '' },
        { note: 'Swap values: 2 1 4 N N 3.', state: '2 1 4 N N 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort the inorder values and write them back', idea: 'Collect, sort, reassign in inorder.', code: java`
// vals = inorder values; sort; second inorder pass assigns vals[i++]`, tc: 'O(n log n)', sc: 'O(n)', why: 'Sorts for a problem that needs two nodes.' },
      { level: 'better', name: 'Inorder with a previous pointer', idea: 'Track drops during a stack-based inorder.', code: java`
// if (prev != null && prev.val > x.val) { if (first == null) first = prev; second = x; }`, tc: 'O(n)', sc: 'O(h)', why: 'Stack of one path.' },
      { level: 'optimal', name: 'Morris inorder with drop tracking', idea: 'Same checks, no stack.', code: prog(HEAD, TREE, SER, java`
    static Node prev, first, second;

    static void visit(Node x) {
        if (prev != null && prev.val > x.val) {
            if (first == null) first = prev;            // larger value of the first drop
            second = x;                                 // smaller value of the last drop
        }
        prev = x;
    }
`, MAIN_OPEN, java`
        Node cur = root;
        while (cur != null) {
            if (cur.left == null) { visit(cur); cur = cur.right; continue; }
            Node pred = cur.left;
            while (pred.right != null && pred.right != cur) pred = pred.right;
            if (pred.right == null) { pred.right = cur; cur = cur.left; }
            else { pred.right = null; visit(cur); cur = cur.right; }
        }
        int t = first.val; first.val = second.val; second.val = t;
        System.out.println(ser(root));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Morris visits each node in order without a stack.', gain: 'Constant extra memory.' },
    ],
    edgeCases: ['Swapped nodes next to each other in inorder: one drop only.', 'Swapping the root with a leaf works the same way.'],
    related: ['a2z-validate-bst', 'a2z-inorder', '/t/trees'],
  },
  {
    id: 'a2z-largest-bst',
    gist: 'Find the size of the largest subtree that is a binary search tree; a subtree means a node with all of its descendants. The tree comes on one line in level order, with N for an empty child; values may repeat, and a valid BST needs strictly smaller values on the left and strictly larger on the right. It has 1 to 10⁴ nodes; print the size.',
    example: '10 5 15 1 8 N 7 → 3 (the subtree 5 1 8).',
    intuition: 'A subtree is a BST when both children are BSTs and the node’s value is above the largest value on the left and below the smallest on the right. So report upward from each node: its minimum, its maximum, its size, and whether it is a BST. Use an impossible range to say “not a BST” so the parent check fails by itself.',
    pattern: { name: 'Postorder returning a summary', signals: ['Property of every subtree', 'Combine children’s answers'] },
    viz: 'traversal',
    dryRun: {
      input: '10 5 15 1 8 N 7',
      steps: [
        { note: 'Leaves 1, 8, 7: BSTs of size 1.', state: '' },
        { note: '5: 1 < 5 < 8, size 3. 15: right child 7 < 15, not a BST.', state: 'best 3' },
        { note: '10: right side is not a BST, so neither is 10.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Validate every subtree', idea: 'Run a BST check and a count from each node.', code: java`
// for each node x: if (isBst(x)) best = max(best, size(x))`, tc: 'O(n²)', sc: 'O(h)', why: 'Re-checks the same nodes from every ancestor.' },
      { level: 'optimal', name: 'One postorder pass', idea: 'Return {min, max, size}; a non-BST returns min = −∞, max = +∞.', code: prog(HEAD, TREE, java`
    static int best = 0;

    // returns {min, max, size}; a non-BST returns {-inf, +inf, 0} so every parent fails
    static long[] go(Node x) {
        if (x == null) return new long[] { Long.MAX_VALUE, Long.MIN_VALUE, 0 };
        long[] l = go(x.left), r = go(x.right);
        if (l[1] < x.val && x.val < r[0]) {
            long size = l[2] + r[2] + 1;
            best = (int) Math.max(best, size);
            return new long[] { Math.min(l[0], x.val), Math.max(r[1], x.val), size };
        }
        return new long[] { Long.MIN_VALUE, Long.MAX_VALUE, 0 };
    }
`, MAIN_OPEN, java`
        go(root);
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(h)', why: 'Each node is summarised once.', gain: 'The empty tree’s range (+∞, −∞) makes leaves pass without special cases.' },
    ],
    edgeCases: ['The whole tree is a BST: n.', 'Duplicates break the strict rule.'],
    related: ['a2z-validate-bst', 'a2z-diameter', '/t/trees'],
  },
  {
    id: 'a2z-trie',
    gist: 'Implement a prefix tree for lowercase words with three operations: insert w, search w (is w a stored word?) and startsWith p (does any stored word start with p?). The first line holds q (up to 3·10⁴), then one operation per line; words are lowercase and their total length is at most 10⁵. Print true or false for each search and startsWith.',
    example: 'insert apple, search apple → true, search app → false, startsWith app → true, insert app, search app → true.',
    intuition: 'Store words letter by letter in a tree: each node has up to 26 children and a flag saying “a word ends here”. Words that share a prefix share the path for it. Searching walks the letters; a word must end on a flagged node, a prefix only needs the path to exist.',
    pattern: { name: 'Trie (prefix tree)', signals: ['Many prefix queries', 'Dictionary of words'] },
    dryRun: {
      input: 'insert apple, insert app',
      steps: [
        { note: 'apple: path a-p-p-l-e, flag on e.', state: '' },
        { note: 'app: walk a-p-p, set the flag on the second p.', state: 'search app → true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'List of words', idea: 'Scan all words for each query.', code: java`
for (String w : words) if (w.startsWith(p)) return true;`, tc: 'O(total length) per query', sc: 'O(total length)', why: 'Every query reads everything.' },
      { level: 'better', name: 'Hash set of words and of prefixes', idea: 'Insert every prefix of each word.', code: java`
for (int i = 1; i <= w.length(); i++) prefixes.add(w.substring(0, i));`, tc: 'O(L²) per insert', sc: 'O(L²) per word', why: 'Prefix strings take quadratic space.' },
      { level: 'optimal', name: 'Array-based trie', idea: '26 child links per node.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    static class TrieNode {
        TrieNode[] next = new TrieNode[26];
        boolean end;
    }

    static TrieNode root = new TrieNode();

    static void insert(String w) {
        TrieNode x = root;
        for (int i = 0; i < w.length(); i++) {
            int c = w.charAt(i) - 'a';
            if (x.next[c] == null) x.next[c] = new TrieNode();
            x = x.next[c];
        }
        x.end = true;
    }

    static TrieNode walk(String w) {               // node at the end of w, or null
        TrieNode x = root;
        for (int i = 0; i < w.length() && x != null; i++) x = x.next[w.charAt(i) - 'a'];
        return x;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken(), w = st.nextToken();
            if (op.equals("insert")) insert(w);
            else {
                TrieNode x = walk(w);
                boolean ok = op.equals("search") ? x != null && x.end : x != null;
                sb.append(ok).append('\n');
            }
        }
        System.out.print(sb);
    }
}`, tc: 'O(L) per operation', sc: 'O(total letters · 26)', why: 'Work depends only on the word length.', gain: 'Shared prefixes are stored once.' },
    ],
    edgeCases: ['A prefix of a stored word is not a word until inserted.', 'Inserting the same word twice changes nothing.'],
    related: ['a2z-trie-ii', 'a2z-longest-complete-word', 'a2z-max-xor-pair'],
  },
  {
    id: 'a2z-trie-ii',
    gist: 'Implement a trie that counts. Operations: insert w (words may repeat), countEqual w (how many stored copies of w), countPrefix p (how many stored words start with p) and erase w (remove one copy; w is present). The first line holds q (up to 3·10⁴), then one operation per line; words are lowercase and their total length is at most 10⁵. Print the answer to each count on its own line.',
    example: 'insert apple ×2, countEqual apple → 2, countPrefix app → 2, erase apple, countPrefix app → 1.',
    intuition: 'Keep two counters in each node: how many words pass through it (prefix count) and how many end at it (word count). Insert adds 1 along the path; erase subtracts 1 along the same path. A count query walks the letters and reads the right counter.',
    pattern: { name: 'Trie with counters', signals: ['Counts of words and prefixes', 'Deletions'] },
    dryRun: {
      input: 'insert apple twice',
      steps: [
        { note: 'Every node on a-p-p-l-e gets pass 2; e gets end 2.', state: '' },
        { note: 'erase apple: subtract 1 along the path.', state: 'countPrefix app → 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Multiset of words', idea: 'Map word → count; scan keys for prefixes.', code: java`
// countPrefix: sum counts of keys that start with p`, tc: 'O(distinct words · L) per prefix query', sc: 'O(total length)', why: 'Prefix counts scan everything.' },
      { level: 'optimal', name: 'Trie with pass and end counters', idea: 'Update counters along the path.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    static class TrieNode {
        TrieNode[] next = new TrieNode[26];
        int pass, end;                      // words through this node, words ending here
    }

    static TrieNode root = new TrieNode();

    static void add(String w, int d) {
        TrieNode x = root;
        for (int i = 0; i < w.length(); i++) {
            int c = w.charAt(i) - 'a';
            if (x.next[c] == null) x.next[c] = new TrieNode();
            x = x.next[c];
            x.pass += d;
        }
        x.end += d;
    }

    static TrieNode walk(String w) {
        TrieNode x = root;
        for (int i = 0; i < w.length() && x != null; i++) x = x.next[w.charAt(i) - 'a'];
        return x;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken(), w = st.nextToken();
            switch (op) {
                case "insert": add(w, 1); break;
                case "erase": add(w, -1); break;
                case "countEqual": { TrieNode x = walk(w); sb.append(x == null ? 0 : x.end).append('\n'); break; }
                default: { TrieNode x = walk(w); sb.append(x == null ? 0 : x.pass).append('\n'); }
            }
        }
        System.out.print(sb);
    }
}`, tc: 'O(L) per operation', sc: 'O(total letters · 26)', why: 'Counters answer in one walk.', gain: 'Erase is just insert with −1.' },
    ],
    edgeCases: ['Counting a word never inserted: 0.', 'After erasing every copy the nodes stay but read 0.'],
    related: ['a2z-trie', 'a2z-distinct-substrings', '/t/trees'],
  },
  {
    id: 'a2z-longest-complete-word',
    gist: 'Among a list of words, find the longest one whose every prefix is also in the list (for “apple”: a, ap, app, appl). The first line holds n (up to 10⁵), the second the lowercase words (total length up to 10⁵). On a tie print the lexicographically smallest; if no word qualifies print None.',
    example: 'n ni nin ninj ninja ninga → ninja. ab bc → None.',
    intuition: 'Insert every word into a trie and mark word ends. A word qualifies when every node along its path is marked. Check each word by walking its letters, or search the trie depth-first only through marked nodes.',
    pattern: { name: 'Trie with end flags', signals: ['All prefixes present', 'Word built one letter at a time'] },
    dryRun: {
      input: 'n ni nin ninj ninja ninga',
      steps: [
        { note: 'ninja: n, ni, nin, ninj, ninja are all marked.', state: 'ninja' },
        { note: 'ninga: ning is not a word.', state: 'ninja' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set and prefix checks', idea: 'Check every prefix of every word in a set.', code: java`
for (int i = 1; i <= w.length(); i++) if (!set.contains(w.substring(0, i))) ok = false;`, tc: 'O(Σ L²)', sc: 'O(Σ L)', why: 'Substrings cost their length.' },
      { level: 'optimal', name: 'Trie walk per word', idea: 'One walk checks all prefixes together.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int[][] next = new int[100_005][26];
    static boolean[] end = new boolean[100_005];
    static int nodes = 1;                            // node 0 is the root

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] words = br.readLine().trim().split("\\s+");
        for (String w : words) {
            int x = 0;
            for (int i = 0; i < w.length(); i++) {
                int c = w.charAt(i) - 'a';
                if (next[x][c] == 0) next[x][c] = nodes++;
                x = next[x][c];
            }
            end[x] = true;
        }
        String best = null;
        for (String w : words) {
            int x = 0;
            boolean ok = true;
            for (int i = 0; i < w.length() && ok; i++) {
                x = next[x][w.charAt(i) - 'a'];
                ok = end[x];                         // this prefix must be a word
            }
            if (ok && (best == null || w.length() > best.length()
                    || (w.length() == best.length() && w.compareTo(best) < 0))) best = w;
        }
        System.out.println(best == null ? "None" : best);
    }
}`, tc: 'O(Σ L)', sc: 'O(Σ L · 26)', why: 'Each letter is handled twice.', gain: 'Flat arrays avoid object overhead.' },
    ],
    edgeCases: ['Single-letter words always qualify.', 'Ties go to the alphabetically smaller word.'],
    related: ['a2z-trie', 'a2z-distinct-substrings', '/t/trees'],
  },
];
