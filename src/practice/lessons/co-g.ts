import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch G. */
export const CO_G: Lesson[] = [
  {
    id: 'lc-special-binary-string',
    gist: 'A special binary string has as many 1s as 0s, and every prefix has at least as many 1s as 0s (think of 1 as “(” and 0 as “)”). In one move you may swap two consecutive, non-empty special substrings. Return the lexicographically largest string you can reach. Here the input is one special string of length up to 50.',
    example: '11011000 → 11100100.',
    intuition: 'Read 1 as an open bracket and 0 as a close bracket: the string is a balanced bracket sequence. It splits into top-level blocks, each “1 + inner + 0” with a special inner part. Swapping neighbours means you can arrange the top-level blocks in any order, and recursively the blocks inside each inner part too. So make each block as large as possible from the inside out, then sort the blocks in decreasing order.',
    pattern: { name: 'Recursion over balanced blocks, then sort', signals: ['Balanced 1/0 like brackets', 'Swap adjacent blocks freely'] },
    dryRun: {
      input: '11011000',
      steps: [
        { note: 'One top block: 1 + “101100” + 0.', state: '' },
        { note: 'Inner “101100” splits into “10” and “1100”; sorted descending: “1100”, “10”.', state: '' },
        { note: 'Wrap: 1 + 110010 + 0.', state: '11100100' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS over strings', idea: 'Apply every legal swap and keep the largest string seen.', code: java`
// explore all strings reachable by swapping adjacent special substrings`, tc: 'Exponential', sc: 'Exponential', why: 'Too many strings even at length 50.' },
      { level: 'optimal', name: 'Split, recurse, sort descending', idea: 'Each top-level block is solved independently, then ordered.', code: prog(HEAD, java`
    static String best(String s) {
        List<String> blocks = new ArrayList<>();
        int bal = 0, start = 0;
        for (int i = 0; i < s.length(); i++) {
            bal += s.charAt(i) == '1' ? 1 : -1;
            if (bal == 0) {                                   // a top-level block ends here
                blocks.add("1" + best(s.substring(start + 1, i)) + "0");
                start = i + 1;
            }
        }
        blocks.sort(Comparator.reverseOrder());
        return String.join("", blocks);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        System.out.println(best(br.readLine().trim()));
    }
}`), tc: 'O(n²) with n = 50', sc: 'O(n²)', why: 'Each level does a linear scan plus a sort.', gain: 'From exponential to quadratic.' },
    ],
    edgeCases: ['Sorting strings descending works because no block is a prefix of another (each block is balanced).', 'A single block keeps its outer 1 and 0.', 'Already largest: unchanged.'],
    related: ['a2z-valid-parentheses', 'a2z-remove-outer-parentheses', 'a2z-generate-parentheses'],
  },
  {
    id: 'lc-lowest-common-ancestor-of-a-binary-tree-iii',
    gist: 'Every node knows its parent (but you are not given the root). Given two nodes p and q, return their lowest common ancestor. Here the first line holds n (up to 10⁵), the second the parent of each node 0..n−1 (−1 for the root), and the third p and q.',
    example: 'parents −1 0 0 1 1, p 3, q 4 → 1. p 3, q 2 → 0.',
    intuition: 'Following parents from p gives a path to the root, and so does q: two linked lists that merge at the LCA. This is the “intersection of two lists” trick: walk both pointers up; when one reaches past the root, restart it at the other start. Both travel the same total distance, so they meet at the LCA.',
    pattern: { name: 'Two pointers that swap starts', signals: ['Parent pointers only', 'Two paths that merge'] },
    dryRun: {
      input: 'p 3 (depth 2), q 2 (depth 1)',
      steps: [
        { note: 'a: 3 → 1 → 0 → past root, jump to 2. b: 2 → 0 → past root, jump to 3.', state: '' },
        { note: 'a at 2 → 0; b at 3 → 1 → 0. They meet at 0.', state: '0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Store p’s ancestors in a set', idea: 'Walk q up until you hit one.', code: java`
Set<Integer> seen = new HashSet<>(); for (int x = p; x != -1; x = par[x]) seen.add(x);
for (int x = q; ; x = par[x]) if (seen.contains(x)) return x;`, tc: 'O(h)', sc: 'O(h)', why: 'Extra memory for the set.' },
      { level: 'better', name: 'Equalise depths', idea: 'Lift the deeper one by the depth difference, then step together.', code: java`
// depth(p), depth(q), lift, then walk both until equal`, tc: 'O(h)', sc: 'O(1)', why: 'Two extra passes to measure depth.' },
      { level: 'optimal', name: 'Swap-start pointers', idea: 'Same as the linked-list intersection.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] par = new int[n];
        for (int i = 0; i < n; i++) par[i] = ni();
        int p = ni(), q = ni();
        int a = p, b = q;
        while (a != b) {
            a = a == -1 ? q : par[a];          // past the root: restart at the other node
            b = b == -1 ? p : par[b];
        }
        System.out.println(a);
    }
}`), tc: 'O(h)', sc: 'O(1)', why: 'Each pointer walks at most both paths once.', gain: 'No set and no depth pass.' },
    ],
    edgeCases: ['p is an ancestor of q: the answer is p.', 'p = q.', 'A chain-shaped tree: h is n.'],
    related: ['a2z-lca-bt', 'a2z-intersection-ll', 'a2z-root-to-node-path'],
  },
  {
    id: 'lc-collect-coins-in-a-tree',
    gist: 'A tree has n nodes and some hold a coin. From your current node you collect every coin within distance 2, and moving along an edge costs 1. Start anywhere, collect all coins and come back to the start. Find the fewest edges travelled. Here the first line holds n (up to 3·10⁴), the second the coins (0 or 1), then n − 1 lines “a b”.',
    example: 'coins 1 0 0 0 0 1 on the path 0-1-2-3-4-5 → 2.',
    intuition: 'Leaves without coins never need visiting, so peel them off repeatedly. After that every leaf has a coin, but you can collect it from two steps away, so peel two more layers of leaves. The edges left must all be walked there and back, so the answer is 2 × (remaining edges), or 0 if nothing is left.',
    pattern: { name: 'Topological peeling of leaves', signals: ['Trim useless leaves', 'Reach within distance k'] },
    viz: 'graph',
    dryRun: {
      input: 'path 0..5, coins at 0 and 5',
      steps: [
        { note: 'No coinless leaves to cut.', state: '5 edges' },
        { note: 'Cut leaves twice: 0 and 5, then 1 and 4.', state: '1 edge (2-3)' },
        { note: 'Walk it there and back.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try each start', idea: 'For every start, compute the edges needed to get within 2 of every coin.', code: java`
// for each root: an edge is needed if its subtree has a coin deeper than 2 below it`, tc: 'O(n²)', sc: 'O(n)', why: '9·10⁸ for n = 3·10⁴.' },
      { level: 'optimal', name: 'Peel coinless leaves, then two more layers', idea: 'Count the edges that survive.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] coin = new int[n], deg = new int[n];
        for (int i = 0; i < n; i++) coin[i] = ni();
        List<Integer>[] g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        for (int i = 0; i < n - 1; i++) { int a = ni(), b = ni(); g[a].add(b); g[b].add(a); deg[a]++; deg[b]++; }
        int edges = n - 1;
        boolean[] gone = new boolean[n];
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (deg[i] == 1 && coin[i] == 0) q.add(i);
        while (!q.isEmpty()) {                                   // drop coinless leaves
            int u = q.poll(); gone[u] = true; edges--;
            for (int v : g[u]) if (!gone[v] && --deg[v] == 1 && coin[v] == 0) q.add(v);
        }
        for (int round = 0; round < 2; round++) {                // then two layers of any leaves
            List<Integer> leaves = new ArrayList<>();
            for (int i = 0; i < n; i++) if (!gone[i] && deg[i] == 1) leaves.add(i);
            for (int u : leaves) {
                gone[u] = true; edges--;
                for (int v : g[u]) if (!gone[v]) deg[v]--;
            }
        }
        System.out.println(Math.max(0, edges) * 2);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each node is removed once, plus two linear scans.', gain: 'Linear.' },
    ],
    edgeCases: ['No coins: 0.', 'All coins within 2 of one node: 0 (edges can go negative before the max).', 'A star with coins on its leaves: 0.'],
    related: ['a2z-topo-sort', 'a2z-burn-tree', 'lc-parallel-courses'],
  },
  {
    id: 'lc-design-in-memory-file-system',
    gist: 'Build a tiny file system with four commands. ls path prints the names in a folder in sorted order, or just the file name if path is a file. mkdir path makes folders, including missing parents. add path text creates the file if needed and appends text. read path prints the file’s text. Here the first line holds q (up to 300), then q lines “ls /a/b”, “mkdir /a/b”, “add /a/b/c text” or “read /a/b/c”, where text has no spaces. ls prints its names space-separated (an empty line for an empty folder).',
    example: 'ls / → (empty), mkdir /a/b/c, add /a/b/c/d hello, ls / → a, read /a/b/c/d → hello.',
    intuition: 'A file system is a tree, so use a trie keyed by path parts. Each node has a sorted map of children and, if it is a file, a text buffer. Every command walks the path from the root, creating nodes when mkdir or add asks for them.',
    pattern: { name: 'Trie over path segments', signals: ['Paths with slashes', 'Sorted listings'] },
    dryRun: {
      input: 'mkdir /a/b/c, add /a/b/c/d hello, ls /a/b/c/d',
      steps: [
        { note: 'mkdir creates a → b → c.', state: '' },
        { note: 'add creates file d under c with text hello.', state: '' },
        { note: 'ls on a file prints its own name.', state: 'd' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Map from full path to node', idea: 'ls scans every key for the prefix.', code: java`
Map<String, StringBuilder> files; Set<String> dirs; // ls filters all keys starting with path + "/"`, tc: 'O(total paths) per ls', sc: 'O(total)', why: 'ls scans everything.' },
      { level: 'optimal', name: 'Trie with TreeMap children', idea: 'Walk only the path.', code: prog(HEAD, java`
    static class Node { TreeMap<String, Node> kids = new TreeMap<>(); StringBuilder text; }
    static Node root = new Node();

    static Node walk(String path) {                     // creates missing nodes
        Node cur = root;
        for (String part : path.split("/"))
            if (!part.isEmpty()) cur = cur.kids.computeIfAbsent(part, k -> new Node());
        return cur;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String[] t = br.readLine().trim().split(" ");
            switch (t[0]) {
                case "ls" -> {
                    Node node = walk(t[1]);
                    if (node.text != null) out.append(t[1].substring(t[1].lastIndexOf('/') + 1));
                    else out.append(String.join(" ", node.kids.keySet()));
                    out.append('\n');
                }
                case "mkdir" -> walk(t[1]);
                case "add" -> {
                    Node f = walk(t[1]);
                    if (f.text == null) f.text = new StringBuilder();
                    f.text.append(t[2]);
                }
                default -> out.append(walk(t[1]).text).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(path length · log k) per command', sc: 'O(total path parts + text)', why: 'Each command touches only its own path.', gain: 'ls no longer scans everything.' },
    ],
    edgeCases: ['ls on the root “/” splits into empty parts, which are skipped.', 'ls on a file prints the file name, not its text.', 'add appends to an existing file.'],
    related: ['a2z-trie', 'a2z-trie-ii', 'lc-simplify-path'],
  },
  {
    id: 'lc-time-needed-to-rearrange-a-binary-string',
    gist: 'Every second, every “01” in the string turns into “10” at the same time. How many seconds until no “01” is left? Here the input is a binary string of length up to 1000.',
    example: '0110101 → 4. 11100 → 0.',
    intuition: 'Each 1 has to move left past all the zeros before it, one step per second. A 1 can also be held up by the 1 just ahead of it, arriving one second after that 1 finishes. So scanning left to right with zeros = zeros seen so far, the finishing time of each 1 (with zeros > 0) is max(previous + 1, zeros).',
    pattern: { name: 'Simultaneous moves as a max recurrence', signals: ['Everything moves at once', 'One item can block the next'] },
    dryRun: {
      input: '0110101',
      steps: [
        { note: 'First 1 at index 1: zeros 1 → time 1.', state: '1' },
        { note: 'Second 1: max(2, 1) = 2.', state: '2' },
        { note: 'Index 4: zeros 2 → max(3, 2) = 3. Index 6: zeros 3 → max(4, 3) = 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate', idea: 'Replace every “01” each second until none remain.', code: java`
while (s.contains("01")) { s = s.replace("01", "10"); sec++; }`, tc: 'O(n²)', sc: 'O(n)', why: 'Fine for n = 1000, but it does not scale.' },
      { level: 'optimal', name: 'One pass', idea: 'time = max(time + 1, zeros) for each 1 after a zero.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int zeros = 0, time = 0;
        for (char c : s.toCharArray()) {
            if (c == '0') zeros++;
            else if (zeros > 0) time = Math.max(time + 1, zeros);
        }
        System.out.println(time);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One scan.', gain: 'From quadratic to linear.' },
    ],
    edgeCases: ['Leading 1s never move.', 'All zeros or all ones: 0.', 'Note that String.replace already handles one round correctly, because replaced pairs do not overlap.'],
    related: ['a2z-count-set-bits', 'lc-minimum-number-of-taps-to-open-to-water-a-garden', 'lc-gas-station'],
  },
  {
    id: 'lc-count-vowel-strings-in-ranges',
    gist: 'Given words and queries [l, r], count the words in that index range that start and end with a vowel. Here the first line holds n (up to 10⁵), the second the words, the third q (up to 10⁵), then q lines “l r”. Print one count per line.',
    example: 'aba bcb ece aa e, queries [0,2] [1,4] [1,1] → 2, 3, 0.',
    intuition: 'Mark each word 1 or 0, build prefix sums once, and answer each range as pre[r + 1] − pre[l].',
    pattern: { name: 'Prefix sums for range counts', signals: ['Many range queries', 'Static data'] },
    viz: 'prefix-sum',
    dryRun: {
      input: 'marks 1 0 1 1 1',
      steps: [
        { note: 'pre = 0 1 1 2 3 4.', state: '' },
        { note: '[1,4]: pre[5] − pre[1] = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count each range', idea: 'Loop over l..r per query.', code: java`
for (int i = l; i <= r; i++) if (good[i]) cnt++;`, tc: 'O(n · q)', sc: 'O(1)', why: '10¹⁰ in the worst case.' },
      { level: 'optimal', name: 'Prefix sums', idea: 'O(1) per query.', code: prog(HEAD, java`
    static boolean vowel(char c) { return "aeiou".indexOf(c) >= 0; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] pre = new int[n + 1];
        for (int i = 0; i < n; i++) {
            String w = st.nextToken();
            pre[i + 1] = pre[i] + (vowel(w.charAt(0)) && vowel(w.charAt(w.length() - 1)) ? 1 : 0);
        }
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st = new StringTokenizer(br.readLine());
            int l = Integer.parseInt(st.nextToken()), r = Integer.parseInt(st.nextToken());
            out.append(pre[r + 1] - pre[l]).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(n + q)', sc: 'O(n)', why: 'Precompute once.', gain: 'Constant time per query.' },
    ],
    edgeCases: ['A one-letter vowel word counts (it starts and ends with the vowel).', 'l = r.', 'Use pre of size n + 1 to avoid an off-by-one.'],
    related: ['a2z-longest-subarray-sum-k', 'a2z-count-frequencies', 'lc-product-of-array-except-self'],
  },
  {
    id: 'lc-rotating-the-box',
    gist: 'A box is an m × n grid of stones “#”, obstacles “*” and empty cells “.”. Rotate it 90° clockwise; stones then fall down until they hit an obstacle, another stone or the floor, and obstacles stay put. Print the rotated box. Here the first line holds m and n (up to 500), then m rows.',
    example: 'row “#.#” → after rotation the column reads . # # from top to bottom.',
    intuition: 'After a clockwise rotation, “down” is the old “right”. So first let stones slide right inside each original row: keep a write pointer at the rightmost free spot, reset it to just left of each obstacle. Then rotate: new cell (j, m − 1 − i) takes old cell (i, j).',
    pattern: { name: 'Gravity with a write pointer, then rotate', signals: ['Items fall until blocked', 'Rotation of a grid'] },
    dryRun: {
      input: 'row # . * # . .',
      steps: [
        { note: 'Segment before *: the stone moves to index 1.', state: '. # *' },
        { note: 'Segment after *: the stone moves to index 5.', state: '. # * . . #' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate falling one step at a time', idea: 'Repeat passes until no stone can move.', code: java`
boolean moved = true; while (moved) { moved = false; /* move any stone with free space below */ }`, tc: 'O(m · n²)', sc: 'O(mn)', why: 'Many passes.' },
      { level: 'optimal', name: 'Two pointers per row, then rotate', idea: 'Each cell is visited a constant number of times.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        StringTokenizer st = new StringTokenizer(br.readLine());
        int m = Integer.parseInt(st.nextToken()), n = Integer.parseInt(st.nextToken());
        char[][] box = new char[m][];
        for (int i = 0; i < m; i++) {
            box[i] = br.readLine().trim().toCharArray();
            int write = n - 1;                              // rightmost free spot in this segment
            for (int j = n - 1; j >= 0; j--) {
                if (box[i][j] == '*') write = j - 1;
                else if (box[i][j] == '#') { box[i][j] = '.'; box[i][write--] = '#'; }
            }
        }
        StringBuilder out = new StringBuilder();
        for (int j = 0; j < n; j++) {                       // rotated row j reads old column j bottom-up
            for (int i = m - 1; i >= 0; i--) out.append(box[i][j]);
            out.append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(mn)', sc: 'O(mn)', why: 'One pass per row plus the rotation.', gain: 'No repeated passes.' },
    ],
    edgeCases: ['Clearing the cell before writing handles a stone that stays where it is.', 'A row of only obstacles.', 'm = 1 or n = 1.'],
    related: ['a2z-rotate-image', 'a2z-move-zeroes', 'a2z-set-matrix-zeroes'],
  },
  {
    id: 'lc-parallel-courses',
    gist: 'There are n courses and prerequisite pairs “a b” (take a before b). Each semester you may take any number of courses whose prerequisites are done. Find the fewest semesters to take them all, or −1 if a cycle makes it impossible. Here the first line holds n and m (up to 5000), then m lines “a b” with courses numbered 1..n.',
    example: 'n 3, (1,3) (2,3) → 2. n 3, (1,2) (2,3) (3,1) → −1.',
    intuition: 'Take every available course each semester: that is Kahn’s topological sort done level by level. The number of levels is the answer (it equals the longest chain). If some courses never reach in-degree 0, there is a cycle.',
    pattern: { name: 'BFS topological sort by levels', signals: ['Prerequisites', 'Fewest rounds when work runs in parallel'] },
    viz: 'graph',
    dryRun: {
      input: 'n 3, (1,3) (2,3)',
      steps: [
        { note: 'Semester 1: courses 1 and 2 (in-degree 0).', state: '' },
        { note: 'Course 3’s in-degree drops to 0: semester 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeat full scans', idea: 'Each semester scan all courses for ones whose prerequisites are done.', code: java`
while (done < n) { /* scan all courses and all edges */ sem++; }`, tc: 'O(n · (n + m))', sc: 'O(n + m)', why: 'Rescans everything each semester.' },
      { level: 'optimal', name: 'Kahn’s algorithm by levels', idea: 'Count the levels; check that all courses are taken.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        List<Integer>[] g = new List[n + 1];
        for (int i = 1; i <= n; i++) g[i] = new ArrayList<>();
        int[] indeg = new int[n + 1];
        for (int i = 0; i < m; i++) { int a = ni(), b = ni(); g[a].add(b); indeg[b]++; }
        ArrayDeque<Integer> q = new ArrayDeque<>();
        for (int i = 1; i <= n; i++) if (indeg[i] == 0) q.add(i);
        int semesters = 0, taken = 0;
        while (!q.isEmpty()) {
            semesters++;
            for (int size = q.size(); size > 0; size--) {
                int u = q.poll(); taken++;
                for (int v : g[u]) if (--indeg[v] == 0) q.add(v);
            }
        }
        System.out.println(taken == n ? semesters : -1);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each course and edge is processed once.', gain: 'Linear.' },
    ],
    edgeCases: ['No prerequisites: 1 semester.', 'A cycle anywhere: −1.', 'Duplicate pairs raise in-degree twice and lower it twice, which stays correct.'],
    related: ['a2z-course-schedule', 'a2z-course-schedule-ii', 'a2z-topo-sort'],
  },
];
