import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZU. */
export const CO_ZU: Lesson[] = [
  {
    id: 'lc-smallest-common-region',
    gist: 'Each list names a region followed by the regions directly inside it. Given two regions, print the smallest region that contains both. Input: r, then r lines of names (no spaces inside a name), then the two names.',
    example: 'Earth ⊃ NorthAmerica, SouthAmerica; NorthAmerica ⊃ UnitedStates, Canada; UnitedStates ⊃ NewYork, Boston; Canada ⊃ Ontario, Quebec. Quebec and NewYork → NorthAmerica.',
    intuition: 'The lists describe a tree, each region pointing to its parent. The answer is the lowest common ancestor. Collect every ancestor of the first region (including itself), then climb from the second until you hit one of them.',
    pattern: { name: 'LCA with parent pointers', signals: ['A containment tree given as lists', 'Smallest thing containing both'] },
    dryRun: {
      input: 'Quebec and NewYork',
      steps: [
        { note: 'Ancestors of Quebec: Quebec, Canada, NorthAmerica, Earth.', state: 'set of 4' },
        { note: 'Climb from NewYork: NewYork no, UnitedStates no, NorthAmerica yes.', state: 'NorthAmerica' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search the tree from the root', idea: 'Build child lists and run a recursive LCA from the root.', code: java`
// needs the root and a recursion`, tc: 'O(N)', sc: 'O(N)', why: 'Same speed, but you must find the root and recurse.' },
      { level: 'optimal', name: 'Parent map and one climb', idea: 'Map child → parent, store ancestors of a in a set, walk up from b.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int r = Integer.parseInt(br.readLine().trim());
        HashMap<String, String> parent = new HashMap<>();
        for (int i = 0; i < r; i++) {
            String[] p = br.readLine().trim().split("\\s+");
            for (int j = 1; j < p.length; j++) parent.put(p[j], p[0]);
        }
        String[] q = br.readLine().trim().split("\\s+");
        HashSet<String> anc = new HashSet<>();
        for (String x = q[0]; x != null; x = parent.get(x)) anc.add(x);
        String y = q[1];
        while (!anc.contains(y)) y = parent.get(y);
        System.out.println(y);
    }
}`), tc: 'O(N + depth)', sc: 'O(N)', why: 'Building the map reads each name once, and each climb is at most the depth.', gain: 'No root search and no recursion.' },
    ],
    edgeCases: ['One region inside the other: the answer is the outer one.', 'Both the same: that region.', 'The root has no parent, so the climb stops there.'],
    related: ['a2z-lca-bt', 'a2z-lca-bst', 'a2z-graph-bfs'],
  },
  {
    id: 'lc-design-search-autocomplete-system',
    gist: 'You start with sentences and how often each was typed. Then the user types characters one at a time. After each character print up to three past sentences starting with what has been typed, hottest first, ties in ASCII order. "#" ends the sentence: save it (count + 1) and print nothing. Input: n, then n lines "times sentence", then one line of typed characters. Print one line per character: the matches joined by "|", or "-" if none.',
    example: 'i love you ×5, island ×3, iroman ×2, i love leetcode ×2. Typing "i a#" → i love you|island|i love leetcode, then i love you|i love leetcode, then -, then -.',
    intuition: 'Every typed prefix is one step deeper in a trie, so keep a pointer to the current node instead of searching from the root each time. Each node keeps the sentences that pass through it; ranking those few by (−count, text) gives the top three.',
    pattern: { name: 'Trie with a moving cursor', signals: ['Characters arrive one at a time', 'Top-k by a score under a prefix'] },
    dryRun: {
      input: 'type "i", then " "',
      steps: [
        { note: '"i": all four sentences pass through. Top three by count then text: i love you, island, i love leetcode.', state: '3 shown' },
        { note: '" ": cursor moves to "i ". Only the two "i love" sentences remain.', state: '2 shown' },
        { note: '"a": no sentence starts with "i a". The cursor falls off the trie.', state: '-' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan every sentence per keystroke', idea: 'Filter all sentences by the typed prefix and sort.', code: java`
// O(N · L) per character`, tc: 'O(N · L) per call', sc: 'O(N · L)', why: 'Repeats the whole filter on every key.' },
      { level: 'optimal', name: 'Trie cursor plus small sort', idea: 'Each trie node holds the ids of its sentences. Move the cursor one character, rank that node’s ids, print the top 3. On "#", insert or bump the sentence and reset.', code: prog(HEAD, java`
    static class Node { HashMap<Character, Node> next = new HashMap<>(); HashSet<Integer> ids = new HashSet<>(); }

    static Node root = new Node();
    static ArrayList<String> text = new ArrayList<>();
    static ArrayList<Integer> count = new ArrayList<>();
    static HashMap<String, Integer> idOf = new HashMap<>();

    static void add(String s, int times) {
        Integer id = idOf.get(s);
        if (id != null) { count.set(id, count.get(id) + times); return; }
        id = text.size();
        text.add(s); count.add(times); idOf.put(s, id);
        Node u = root;
        u.ids.add(id);
        for (char c : s.toCharArray()) { u = u.next.computeIfAbsent(c, k -> new Node()); u.ids.add(id); }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        for (int i = 0; i < n; i++) {
            String line = br.readLine();
            int sp = line.indexOf(' ');
            add(line.substring(sp + 1), Integer.parseInt(line.substring(0, sp)));
        }
        String typed = br.readLine();
        StringBuilder cur = new StringBuilder(), out = new StringBuilder();
        Node node = root;
        for (char c : typed.toCharArray()) {
            if (c == '#') { add(cur.toString(), 1); cur.setLength(0); node = root; out.append("-\n"); continue; }
            cur.append(c);
            node = node == null ? null : node.next.get(c);
            if (node == null) { out.append("-\n"); continue; }
            List<Integer> ids = new ArrayList<>(node.ids);
            ids.sort((a, b) -> !count.get(a).equals(count.get(b)) ? count.get(b) - count.get(a) : text.get(a).compareTo(text.get(b)));
            StringBuilder line = new StringBuilder();
            for (int i = 0; i < Math.min(3, ids.size()); i++) { if (i > 0) line.append('|'); line.append(text.get(ids.get(i))); }
            out.append(line).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(1) to move, O(k log k) to rank k matches', sc: 'O(total length)', why: 'The cursor never restarts from the root mid-sentence.', gain: 'Each key touches only the sentences that still match.' },
    ],
    edgeCases: ['Once a prefix matches nothing, later keys of that sentence also match nothing.', 'A typed sentence that already exists just gains 1.', 'Ties break by plain character order, so a space sorts before letters.'],
    related: ['a2z-trie', 'a2z-trie-ii', 'a2z-kth-largest-stream'],
  },
  {
    id: 'lc-basic-calculator-iii',
    gist: 'Evaluate a string with non-negative integers, + − * /, parentheses and spaces. Division truncates toward zero. Every partial result fits in a 32-bit int. Input: one line.',
    example: '1+1 → 2. 6-4/2 → 4. 2*(5+5*2)/3+(6/2+8) → 21.',
    intuition: 'Read the expression as a sum of terms, where a term is a product of factors and a factor is a number or a bracketed expression. Three small functions that call each other follow that shape exactly, and precedence falls out for free.',
    pattern: { name: 'Recursive descent parsing', signals: ['Operator precedence', 'Nested brackets'] },
    dryRun: {
      input: '2*(5+5*2)/3',
      steps: [
        { note: 'term: factor 2.', state: '2' },
        { note: '* factor ( … ): inside, 5 + (5·2) = 15.', state: '2 · 15 = 30' },
        { note: '/ factor 3.', state: '10' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Two stacks (shunting yard)', idea: 'Keep numbers and operators on stacks and reduce by precedence.', code: java`
// operator and operand stacks`, tc: 'O(n)', sc: 'O(n)', why: 'Works, but the precedence rules are easy to get wrong.' },
      { level: 'optimal', name: 'expr → term → factor', idea: 'expr adds and subtracts terms; term multiplies and divides factors; factor reads a number or recurses into brackets.', code: prog(HEAD, java`
    static String s;
    static int pos = 0;

    static long expr() {
        long v = term();
        while (pos < s.length() && (s.charAt(pos) == '+' || s.charAt(pos) == '-')) {
            char op = s.charAt(pos++);
            long t = term();
            v = op == '+' ? v + t : v - t;
        }
        return v;
    }

    static long term() {
        long v = factor();
        while (pos < s.length() && (s.charAt(pos) == '*' || s.charAt(pos) == '/')) {
            char op = s.charAt(pos++);
            long f = factor();
            v = op == '*' ? v * f : v / f;
        }
        return v;
    }

    static long factor() {
        if (s.charAt(pos) == '(') {
            pos++;
            long v = expr();
            pos++;
            return v;
        }
        long v = 0;
        while (pos < s.length() && Character.isDigit(s.charAt(pos))) v = v * 10 + (s.charAt(pos++) - '0');
        return v;
    }

    public static void main(String[] args) throws IOException {
        s = new BufferedReader(new InputStreamReader(System.in)).readLine().replace(" ", "");
        System.out.println(expr());
    }
}`), tc: 'O(n)', sc: 'O(depth)', why: 'Each character is read once; recursion goes as deep as the brackets.', gain: 'The grammar itself enforces precedence.' },
    ],
    edgeCases: ['Java’s / already truncates toward zero.', 'Strip spaces first so the parser never sees them.', 'A lone number is a valid expression.'],
    related: ['a2z-infix-to-postfix', 'a2z-valid-parentheses', 'a2z-expression-add-operators'],
  },
  {
    id: 'lc-minimum-cost-to-convert-string-ii',
    gist: 'Turn source into target (same length, up to 1000) using rules "original → changed at cost". A rule rewrites one substring. Two operations may not partly overlap: their ranges are either disjoint or exactly the same (so you can chain rules on one range). Print the least cost, or −1. Input: source, target, k, then k lines "original changed cost" (k up to 100).',
    example: 'abcd → acbe with rules a→b 2, b→c 5, c→b 5, c→e 1, e→b 2, d→e 20 → 28. abcdefgh → acdeeghh with bcd→cde 1, fgh→thh 3, thh→ghh 5 → 9. abcdefgh → addddddd with bcd→ddd 100, defgh→ddddd 1578 → −1.',
    intuition: 'Two parts. First, chaining rules on one range is a shortest path between strings of the same length: number every string that appears in a rule, then run Floyd–Warshall. Second, ranges do not partly overlap, so the target splits into blocks left to right: dp[i] is the cost of the first i characters, and a block from i of length L costs dist(source block, target block), or 0 if they already match character by character.',
    pattern: { name: 'All-pairs shortest path plus prefix DP', signals: ['Rules can be chained', 'Non-overlapping pieces cover the string'] },
    dryRun: {
      input: 'abcd → acbe',
      steps: [
        { note: 'a = a: dp[1] = 0.', state: '0' },
        { note: 'b → c costs 5. c → b directly costs 5, but c → e → b costs 1 + 2 = 3.', state: 'dp[3] 8' },
        { note: 'd → e only has the direct rule, 20.', state: 'dp[4] 28' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search over whole strings', idea: 'Dijkstra over every string reachable by rules.', code: java`
// exponential state space`, tc: 'exponential', sc: 'exponential', why: 'Too many intermediate strings, and the overlap rule is hard to enforce.' },
      { level: 'optimal', name: 'Floyd on rule strings, then DP', idea: 'Group rule strings by length, Floyd within the ids, then dp[i + L] = min(dp[i] + dist(source[i, i + L), target[i, i + L))) for each rule length L.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String src = br.readLine().trim(), tgt = br.readLine().trim();
        int k = Integer.parseInt(br.readLine().trim());
        HashMap<String, Integer> id = new HashMap<>();
        String[][] rule = new String[k][2];
        long[] rc = new long[k];
        for (int i = 0; i < k; i++) {
            String[] p = br.readLine().trim().split("\\s+");
            rule[i][0] = p[0]; rule[i][1] = p[1]; rc[i] = Long.parseLong(p[2]);
            id.putIfAbsent(p[0], id.size());
            id.putIfAbsent(p[1], id.size());
        }
        int m = id.size();
        final long INF = Long.MAX_VALUE / 4;
        long[][] d = new long[m][m];
        for (long[] row : d) Arrays.fill(row, INF);
        for (int i = 0; i < m; i++) d[i][i] = 0;
        for (int i = 0; i < k; i++) {
            int a = id.get(rule[i][0]), b = id.get(rule[i][1]);
            d[a][b] = Math.min(d[a][b], rc[i]);
        }
        for (int x = 0; x < m; x++)
            for (int i = 0; i < m; i++) {
                if (d[i][x] == INF) continue;
                for (int j = 0; j < m; j++) if (d[i][x] + d[x][j] < d[i][j]) d[i][j] = d[i][x] + d[x][j];
            }
        TreeSet<Integer> lens = new TreeSet<>();
        for (String s : id.keySet()) lens.add(s.length());
        int n = src.length();
        long[] dp = new long[n + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int i = 0; i < n; i++) {
            if (dp[i] == INF) continue;
            if (src.charAt(i) == tgt.charAt(i)) dp[i + 1] = Math.min(dp[i + 1], dp[i]);
            for (int L : lens) {
                if (i + L > n) break;
                Integer a = id.get(src.substring(i, i + L)), b = id.get(tgt.substring(i, i + L));
                if (a == null || b == null || d[a][b] == INF) continue;
                dp[i + L] = Math.min(dp[i + L], dp[i] + d[a][b]);
            }
        }
        System.out.println(dp[n] == INF ? -1 : dp[n]);
    }
}`), tc: 'O(m³ + n · |lens| · n)', sc: 'O(m² + n)', why: 'm is at most 200 strings, and only rule lengths are tried at each position.', gain: 'Chains are solved once, then the string is cut greedily by DP.' },
    ],
    edgeCases: ['Matching characters cost nothing and need no rule.', 'A rule string can appear with different lengths only as different ids, and Floyd never mixes lengths since no rule joins them.', 'Costs add up past 2³¹, so use long.'],
    related: ['a2z-floyd-warshall', 'a2z-word-break', 'a2z-edit-distance'],
  },
  {
    id: 'lc-design-graph-with-shortest-path-calculator',
    gist: 'A directed weighted graph on n nodes supports two commands: "add u v c" adds an edge, and "path a b" prints the cheapest cost from a to b, or −1. Input: n e, then e edges, then q, then q commands. n up to 100, up to 100 calls.',
    example: 'n 4, edges 0→2 5, 0→1 2, 1→2 1, 3→0 3. path 3 2 → 6; path 0 3 → −1; add 1 3 4; path 0 3 → 6.',
    intuition: 'Edges only get added, and queries are few, so the simplest correct plan is Dijkstra from a on every query. The graph is tiny and dense, so the array version of Dijkstra is as good as a heap.',
    pattern: { name: 'Dijkstra per query', signals: ['Few queries', 'Edges added over time'] },
    viz: 'graph',
    dryRun: {
      input: 'path 3 2',
      steps: [
        { note: 'From 3: 0 at 3.', state: 'd0 3' },
        { note: 'From 0: 1 at 5, 2 at 8.', state: 'd1 5, d2 8' },
        { note: 'From 1: 2 at 6, better.', state: '6' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Floyd–Warshall kept up to date', idea: 'Keep all pairs; on add u→v, relax every pair through that edge in O(n²).', code: java`
// O(n³) build, O(n²) per add`, tc: 'O(n³ + adds · n²)', sc: 'O(n²)', why: 'Great when queries dominate, extra memory otherwise.' },
      { level: 'optimal', name: 'Array Dijkstra on each query', idea: 'Store the matrix of best edge costs; for path a b, run O(n²) Dijkstra.', code: prog(HEAD, READ, java`
    static int n;
    static long[][] w;
    static final long INF = Long.MAX_VALUE / 4;

    static long path(int a, int b) {
        long[] d = new long[n];
        Arrays.fill(d, INF);
        d[a] = 0;
        boolean[] done = new boolean[n];
        for (int it = 0; it < n; it++) {
            int u = -1;
            for (int i = 0; i < n; i++) if (!done[i] && d[i] < INF && (u < 0 || d[i] < d[u])) u = i;
            if (u < 0) break;
            if (u == b) return d[u];
            done[u] = true;
            for (int v = 0; v < n; v++) if (w[u][v] < INF && d[u] + w[u][v] < d[v]) d[v] = d[u] + w[u][v];
        }
        return d[b] == INF ? -1 : d[b];
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        int e = ni();
        w = new long[n][n];
        for (long[] row : w) Arrays.fill(row, INF);
        for (int i = 0; i < e; i++) { int u = ni(), v = ni(), c = ni(); w[u][v] = Math.min(w[u][v], c); }
        int q = ni();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int kind = in.read();
            while (kind != 'a' && kind != 'p') kind = in.read();
            while (in.read() > ' ') { }
            int x = ni(), y = ni();
            if (kind == 'a') { int c = ni(); w[x][y] = Math.min(w[x][y], c); }
            else sb.append(path(x, y)).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n²) per query, O(1) per add', sc: 'O(n²)', why: 'With n = 100 a query is 10⁴ steps.', gain: 'No upkeep when edges are added.' },
    ],
    edgeCases: ['path a a is 0.', 'Parallel edges: keep the cheapest.', 'Unreachable prints −1.'],
    related: ['a2z-dijkstra', 'a2z-floyd-warshall', 'a2z-graph-bfs'],
  },
  {
    id: 'lc-verbal-arithmetic-puzzle',
    gist: 'Given words and a result word, decide whether letters can be mapped to distinct digits so that the words add up to the result, with no multi-letter word starting with 0. Up to 10 distinct letters, words up to 7 letters. Input: the words on one line, the result on the next. Print true or false.',
    example: 'SEND MORE = MONEY → true. SIX SEVEN SEVEN = TWENTY → true. LEET CODE = POINT → false.',
    intuition: 'Move everything to one side: each letter gets a weight, the sum of its place values in the words minus its place values in the result. The puzzle is solved when Σ weight × digit = 0. Assign digits to letters with the largest |weight| first, and prune whenever the remaining letters cannot possibly bring the sum back to 0.',
    pattern: { name: 'Backtracking with a bound', signals: ['Distinct digits for letters', 'One linear equation to satisfy'] },
    dryRun: {
      input: 'SEND + MORE = MONEY',
      steps: [
        { note: 'Weights: M = 1000 − 10000 = −9000, S = 1000, O = 100 − 1000 = −900, …', state: 'sort by |weight|' },
        { note: 'Try M = 1: running sum −9000. The rest must add 9000, which S near 9 can still do.', state: 'continue' },
        { note: 'Search finds 9567 + 1085 = 10652.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All digit assignments', idea: 'Try every injective map from letters to digits.', code: java`
// up to 10! maps`, tc: 'O(10! · L)', sc: 'O(1)', why: '3.6 · 10⁶ maps, each checked in full.' },
      { level: 'optimal', name: 'Weighted search with pruning', idea: 'Sort letters by |weight|; after each choice, check that the leftover letters’ best and worst possible totals still straddle 0.', code: prog(HEAD, java`
    static int k;
    static long[] wt;
    static boolean[] lead, used = new boolean[10];
    static long[] maxRest;

    static boolean go(int i, long sum) {
        if (i == k) return sum == 0;
        if (Math.abs(sum) > maxRest[i]) return false;
        for (int dgt = 0; dgt <= 9; dgt++) {
            if (used[dgt] || (dgt == 0 && lead[i])) continue;
            used[dgt] = true;
            if (go(i + 1, sum + wt[i] * dgt)) return true;
            used[dgt] = false;
        }
        return false;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String[] words = br.readLine().trim().split("\\s+");
        String res = br.readLine().trim();
        long[] w = new long[26];
        boolean[] ld = new boolean[26], seen = new boolean[26];
        String[] all = Arrays.copyOf(words, words.length + 1);
        all[words.length] = res;
        for (int t = 0; t < all.length; t++) {
            String s = all[t];
            long p = 1;
            for (int i = s.length() - 1; i >= 0; i--, p *= 10) {
                int c = s.charAt(i) - 'A';
                seen[c] = true;
                w[c] += t < words.length ? p : -p;
            }
            if (s.length() > 1) ld[s.charAt(0) - 'A'] = true;
        }
        List<Integer> letters = new ArrayList<>();
        for (int c = 0; c < 26; c++) if (seen[c]) letters.add(c);
        letters.sort((a, b) -> Long.compare(Math.abs(w[b]), Math.abs(w[a])));
        k = letters.size();
        wt = new long[k]; lead = new boolean[k]; maxRest = new long[k + 1];
        for (int i = 0; i < k; i++) { wt[i] = w[letters.get(i)]; lead[i] = ld[letters.get(i)]; }
        for (int i = k - 1; i >= 0; i--) maxRest[i] = maxRest[i + 1] + 9 * Math.abs(wt[i]);
        System.out.println(go(0, 0));
    }
}`), tc: 'O(10!) worst case, far less in practice', sc: 'O(k)', why: 'The bound cuts off branches as soon as balancing is impossible.', gain: 'Big weights are fixed first, so the bound bites early.' },
    ],
    edgeCases: ['A one-letter word may be 0.', 'A letter used in both a word and the result has a mixed weight, maybe 0.', 'More than 10 letters cannot work, but the input never has that.'],
    related: ['a2z-sudoku-solver', 'a2z-m-coloring', 'a2z-n-queens'],
  },
  {
    id: 'lc-zuma-game',
    gist: 'A row of coloured balls (R, Y, B, G, W, up to 16) and a hand of up to 5 balls. Insert one hand ball anywhere; any run of 3 or more of one colour vanishes, and the gap can trigger more runs. Print the fewest balls needed to clear the row, or −1. Input: board line, hand line.',
    example: 'WRRBBW, hand RB → −1. WWRRBBWW, hand WRBRW → 2. G, hand GGGGG → 2. RBYYBBRRB, hand YRBGB → 3.',
    intuition: 'The state is (board, hand), and both are tiny, so breadth-first search over states finds the fewest insertions. Two rules keep the branching small without losing answers: inserting a colour right before the same colour is the same as after it, so skip duplicates; and only insert c at i if it matches board[i], or if board[i − 1] and board[i] are equal and differ from c (splitting a pair can set up a later chain).',
    pattern: { name: 'BFS over small states with pruning', signals: ['Few moves', 'Chain reactions after each move'] },
    dryRun: {
      input: 'WWRRBBWW, hand WRBRW',
      steps: [
        { note: 'Insert R into RR: RRR vanishes → WWBBWW.', state: 'used 1' },
        { note: 'Insert B into BB: BBB vanishes → WWWW vanishes → empty.', state: 'used 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every insert everywhere', idea: 'BFS with every colour at every position.', code: java`
// branching about 17 × 5 per level`, tc: 'O((17 · 5)^h)', sc: 'large', why: 'Works but explores many equivalent boards.' },
      { level: 'optimal', name: 'BFS with memo and safe pruning', idea: 'Sort the hand, keep a visited set of board#hand, apply the two insertion rules, collapse runs after each insert.', code: prog(HEAD, java`
    static String clean(String s) {
        boolean changed = true;
        while (changed) {
            changed = false;
            for (int i = 0; i < s.length(); ) {
                int j = i;
                while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
                if (j - i >= 3) { s = s.substring(0, i) + s.substring(j); changed = true; break; }
                i = j;
            }
        }
        return s;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String board = br.readLine().trim();
        char[] h = br.readLine().trim().toCharArray();
        Arrays.sort(h);
        String hand = new String(h);
        ArrayDeque<String[]> q = new ArrayDeque<>();
        HashSet<String> seen = new HashSet<>();
        q.add(new String[] {board, hand});
        seen.add(board + "#" + hand);
        int step = 0;
        while (!q.isEmpty()) {
            step++;
            for (int sz = q.size(); sz > 0; sz--) {
                String[] cur = q.poll();
                String b = cur[0], hd = cur[1];
                for (int i = 0; i <= b.length(); i++) {
                    for (int j = 0; j < hd.length(); j++) {
                        char c = hd.charAt(j);
                        if (j > 0 && hd.charAt(j - 1) == c) continue;
                        if (i > 0 && b.charAt(i - 1) == c) continue;
                        boolean useful = i < b.length() && b.charAt(i) == c;
                        if (!useful && i > 0 && i < b.length() && b.charAt(i - 1) == b.charAt(i) && b.charAt(i) != c) useful = true;
                        if (!useful) continue;
                        String nb = clean(b.substring(0, i) + c + b.substring(i));
                        if (nb.isEmpty()) { System.out.println(step); return; }
                        String nh = hd.substring(0, j) + hd.substring(j + 1);
                        if (seen.add(nb + "#" + nh)) q.add(new String[] {nb, nh});
                    }
                }
            }
        }
        System.out.println(-1);
    }
}`), tc: 'small: boards ≤ 16, hand ≤ 5', sc: 'O(states)', why: 'Memo and the two rules cut the tree down to a few thousand states.', gain: 'BFS level = balls used, so the first empty board is the answer.' },
    ],
    edgeCases: ['A board that cannot be cleared gives −1.', 'Runs collapse in chains: keep cleaning until nothing changes.', 'The famous shortcut “only insert next to the same colour” misses some answers; the pair-splitting rule fixes it.'],
    related: ['a2z-word-ladder', 'a2z-graph-bfs', 'a2z-valid-parentheses'],
  },
  {
    id: 'lc-transform-array-to-all-equal-elements',
    gist: 'An array holds only 1 and −1. One operation picks an index i and flips the signs of nums[i] and nums[i + 1]. With at most k operations, can you make every element equal? Input: n k, then nums. Print true or false.',
    example: '1 −1 1 −1 1, k 3 → true. −1 −1 −1 1 1 1, k 5 → false.',
    intuition: 'Pick the final value (try 1 and −1). Scan left to right: if nums[i] is wrong, you must flip at i, since no later flip can touch it again. That fixes every element but the last; the target works only if the last one comes out right. Count the flips and compare with k.',
    pattern: { name: 'Left-to-right forced flips', signals: ['An operation on a pair of neighbours', 'Each position has one last chance'] },
    dryRun: {
      input: '1 −1 1 −1 1, target 1',
      steps: [
        { note: 'i = 1 is −1: flip 1, 2 → 1 1 −1 −1 1.', state: 'ops 1' },
        { note: 'i = 2 is −1: flip 2, 3 → 1 1 1 1 1.', state: 'ops 2' },
        { note: 'Last is 1, and 2 ≤ 3.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search every flip sequence', idea: 'BFS over arrays up to k flips.', code: java`
// 2ⁿ states`, tc: 'O(2ⁿ · n)', sc: 'O(2ⁿ)', why: 'Only fine for tiny n.' },
      { level: 'optimal', name: 'Greedy for each target', idea: 'For target in {1, −1}: walk i = 0 … n − 2, flip when nums[i] ≠ target, then check the last.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        boolean ok = false;
        for (int target = -1; target <= 1; target += 2) {
            int[] b = a.clone();
            int ops = 0;
            for (int i = 0; i + 1 < n; i++) {
                if (b[i] != target) { b[i] = -b[i]; b[i + 1] = -b[i + 1]; ops++; }
            }
            if (b[n - 1] == target && ops <= k) ok = true;
        }
        System.out.println(ok);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each forced flip is the only way to fix its position, so the count is the minimum.', gain: 'From a search to two linear passes.' },
    ],
    edgeCases: ['One element: already equal.', 'Flipping a pair twice undoes it, so the greedy never does that.', 'Parity: a target can be impossible whatever k is.'],
    related: ['a2z-min-coins-greedy', 'a2z-assign-cookies', 'a2z-next-permutation'],
  },
];
