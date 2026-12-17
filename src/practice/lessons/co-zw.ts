import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZW. */
export const CO_ZW: Lesson[] = [
  {
    id: 'lc-construct-quad-tree',
    gist: 'Build a quad tree for an n × n grid of 0s and 1s (n a power of 2). A region where every cell matches becomes a leaf holding that value; any other region splits into four equal quarters (top-left, top-right, bottom-left, bottom-right). Input: n, then n rows. Output the tree in preorder on one line: "L0" or "L1" for a leaf, "N" for a split node.',
    example: 'Grid rows 01, 11 → the whole grid is mixed, so it splits into four single cells: N L0 L1 L1 L1.',
    intuition: 'The tree is pure recursion: look at a square, and if it is uniform it is a leaf, else recurse into its four quarters. The only cost worth cutting is checking "is this square uniform?". A 2D prefix sum answers that in O(1): the square is all 0 when its sum is 0 and all 1 when its sum equals its area.',
    pattern: { name: 'Divide and conquer with 2D prefix sums', signals: ['Split a square into four quarters', 'Check whether a region is uniform many times'] },
    dryRun: {
      input: 'n = 4, rows 1100, 1100, 0011, 0011',
      steps: [
        { note: 'Whole grid sum is 8, area 16: mixed, so split.', state: 'N' },
        { note: 'Top-left 2×2 sum 4 = area: leaf 1. Top-right sum 0: leaf 0.', state: 'N L1 L0' },
        { note: 'Bottom-left sum 0: leaf 0. Bottom-right sum 4: leaf 1.', state: 'N L1 L0 L0 L1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan each square', idea: 'At every node, loop over all cells of its square to see whether they match.', code: java`
// each level of the recursion rescans the cells: O(n² log n)`, tc: 'O(n² log n)', sc: 'O(log n) stack', why: 'Every cell is rescanned once per level of the tree.' },
      { level: 'optimal', name: 'Prefix sums make each check O(1)', idea: 'Build a 2D prefix sum once; each node asks for its square’s sum and compares it with 0 and with its area.', gain: 'The uniformity check drops from the square’s area to constant time.', code: prog(HEAD, READ, java`
    static int[][] ps;
    static StringBuilder sb = new StringBuilder();

    static int sum(int r, int c, int s) {
        return ps[r + s][c + s] - ps[r][c + s] - ps[r + s][c] + ps[r][c];
    }

    static void build(int r, int c, int s) {
        int t = sum(r, c, s);
        if (t == 0 || t == s * s) { sb.append(t == 0 ? "L0 " : "L1 "); return; }
        sb.append("N ");
        int h = s / 2;
        build(r, c, h); build(r, c + h, h); build(r + h, c, h); build(r + h, c + h, h);
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        ps = new int[n + 1][n + 1];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                ps[i + 1][j + 1] = ni() + ps[i][j + 1] + ps[i + 1][j] - ps[i][j];
        build(0, 0, n);
        System.out.println(sb.toString().trim());
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'The prefix table costs n² once, and the tree has at most about 4n²/3 nodes, each O(1).' },
    ],
    edgeCases: ['A 1×1 grid is always a single leaf.', 'An all-0 or all-1 grid is one leaf, however large.', 'Quarter order matters: top-left, top-right, bottom-left, bottom-right.'],
    related: ['a2z-maximal-rectangle', 'a2z-number-of-islands', 'a2z-merge-intervals'],
  },
  {
    id: 'lc-shortest-uncommon-substring-in-an-array',
    gist: 'For each string in a list, find its shortest substring that appears in no other string of the list. If several have that length, take the lexicographically smallest; if none exists, the answer is empty (print "-"). Input: n, then n strings of lowercase letters (length up to 20). Output one answer per line.',
    example: '["cab","ad","bad","c"] → "ab", "-", "ba", "-". "ad" also sits inside "bad", and "c" also sits inside "cab".',
    intuition: 'The strings are tiny (at most 20 characters), so each has at most 210 substrings. Record, for every substring, which string owns it: the first string that contains it, or "shared" once a second string contains it too. Then each string just walks its substrings by length and takes the smallest one it owns alone.',
    pattern: { name: 'Count substrings by owner', signals: ['Short strings, few of them', '"Appears in no other string"'] },
    dryRun: {
      input: '["cab","ad","bad","c"]',
      steps: [
        { note: '"cab" owns "ca","ab","cab" alone; "a","b","c" are shared.', state: 'len 1: none, len 2: "ab" < "ca" → "ab"' },
        { note: '"ad": "a","d","ad" all appear in "bad".', state: '-' },
        { note: '"bad": "ba" appears nowhere else, and is smaller than "bad".', state: '"ba"' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search other strings each time', idea: 'For each substring of each string, test contains() against every other string.', code: java`
// n · L² substrings × n strings × L per contains`, tc: 'O(n² · L³)', sc: 'O(L)', why: 'Fine here, but repeats the same search for the same substring many times.' },
      { level: 'optimal', name: 'Owner map', idea: 'One pass fills substring → owner index (or -1 when shared). For each string, try lengths 1, 2, … and keep the smallest substring it owns alone at the first length that has one.', gain: 'Each substring is looked up once instead of searched for in every other string.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] a = new String[n];
        for (int i = 0; i < n; i++) a[i] = br.readLine().trim();
        HashMap<String, Integer> owner = new HashMap<>();
        for (int i = 0; i < n; i++) {
            HashSet<String> seen = new HashSet<>();
            for (int l = 0; l < a[i].length(); l++)
                for (int r = l + 1; r <= a[i].length(); r++) seen.add(a[i].substring(l, r));
            for (String s : seen) {
                Integer o = owner.get(s);
                owner.put(s, o == null ? i : -1);
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            String best = null;
            for (int len = 1; len <= a[i].length() && best == null; len++)
                for (int l = 0; l + len <= a[i].length(); l++) {
                    String s = a[i].substring(l, l + len);
                    if (owner.get(s) == i && (best == null || s.compareTo(best) < 0)) best = s;
                }
            sb.append(best == null ? "-" : best).append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n · L³)', sc: 'O(n · L³)', why: 'n · L² substrings, each up to L characters to hash and store.' },
    ],
    edgeCases: ['A string repeated twice in the list gets "-" for both.', 'A substring repeated inside one string still belongs to that one string.', 'Ties at the shortest length go to the lexicographically smallest.'],
    related: ['a2z-longest-common-prefix', 'a2z-trie', 'a2z-longest-substring-no-repeat'],
  },
  {
    id: 'lc-basic-calculator-iv',
    gist: 'Simplify an expression built from integers, lowercase variables, +, -, *, and parentheses. Some variables are given values and are replaced first. Print the result as terms sorted by degree (highest first), ties by the variable list in lexicographic order; each term is its coefficient followed by "*var" for each variable in sorted order, and terms with coefficient 0 are dropped. Input: the expression on one line, k, then k lines "name value". Output the terms on one line, or "-" if there are none.',
    example: '"e + 8 - a + 5" with e = 1 → -1*a 14. "(e + 8) * (e - 8)" with nothing set → 1*e*e -64.',
    intuition: 'Treat every value as a polynomial: a map from a sorted list of variables (the monomial) to its coefficient. A number is {[]: n}, a free variable is {[x]: 1}. Then +, - and * are ordinary polynomial operations, and a normal recursive-descent parser (expression → terms → factors) handles precedence and parentheses.',
    pattern: { name: 'Recursive-descent parser over polynomials', signals: ['Expression with variables to simplify', 'Output sorted by degree, then lexicographically'] },
    dryRun: {
      input: '"(e + 8) * (e - 8)"',
      steps: [
        { note: 'Left factor: {[e]:1, []:8}. Right factor: {[e]:1, []:-8}.', state: '(e + 8), (e − 8)' },
        { note: 'Multiply term by term: e·e, e·(−8), 8·e, 8·(−8).', state: '[e,e]:1, [e]:−8+8 = 0, []:−64' },
        { note: 'Drop the 0 coefficient; degree 2 comes first.', state: '1*e*e -64' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Expand as strings', idea: 'Rewrite the expression by repeatedly distributing products over sums as text, then collect like terms.', code: java`
// textual rewriting is fragile and re-scans the string many times`, tc: 'Exponential in nesting', sc: 'Large', why: 'Hard to get right with signs and parentheses.' },
      { level: 'optimal', name: 'Parse into polynomial maps', idea: 'Tokenize, then parse expr = term {(+|-) term}, term = factor {* factor}, factor = number | variable | ( expr ). Each returns a map from monomial to coefficient.', gain: 'Precedence falls out of the grammar, and the maps merge like terms automatically.', code: prog(HEAD, java`
    static ArrayList<String> tok = new ArrayList<>();
    static int pos = 0;
    static HashMap<String, Long> vars = new HashMap<>();

    static void add(Map<List<String>, Long> into, List<String> key, long c) {
        long v = into.getOrDefault(key, 0L) + c;
        if (v == 0) into.remove(key); else into.put(key, v);
    }

    static Map<List<String>, Long> mul(Map<List<String>, Long> a, Map<List<String>, Long> b) {
        Map<List<String>, Long> r = new HashMap<>();
        for (Map.Entry<List<String>, Long> x : a.entrySet())
            for (Map.Entry<List<String>, Long> y : b.entrySet()) {
                ArrayList<String> k = new ArrayList<>(x.getKey());
                k.addAll(y.getKey());
                Collections.sort(k);
                add(r, k, x.getValue() * y.getValue());
            }
        return r;
    }

    static Map<List<String>, Long> expr() {
        Map<List<String>, Long> r = term();
        while (pos < tok.size() && (tok.get(pos).equals("+") || tok.get(pos).equals("-"))) {
            long sign = tok.get(pos++).equals("+") ? 1 : -1;
            for (Map.Entry<List<String>, Long> e : term().entrySet()) add(r, e.getKey(), sign * e.getValue());
        }
        return r;
    }

    static Map<List<String>, Long> term() {
        Map<List<String>, Long> r = factor();
        while (pos < tok.size() && tok.get(pos).equals("*")) { pos++; r = mul(r, factor()); }
        return r;
    }

    static Map<List<String>, Long> factor() {
        String t = tok.get(pos++);
        Map<List<String>, Long> r = new HashMap<>();
        if (t.equals("(")) { r = expr(); pos++; return r; }
        if (Character.isDigit(t.charAt(0))) add(r, new ArrayList<>(), Long.parseLong(t));
        else if (vars.containsKey(t)) add(r, new ArrayList<>(), vars.get(t));
        else add(r, new ArrayList<>(List.of(t)), 1);
        return r;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        int k = Integer.parseInt(br.readLine().trim());
        for (int i = 0; i < k; i++) {
            String[] p = br.readLine().trim().split(" ");
            vars.put(p[0], Long.parseLong(p[1]));
        }
        for (int i = 0; i < s.length(); ) {
            char c = s.charAt(i);
            if (c == ' ') { i++; continue; }
            if (Character.isLetterOrDigit(c)) {
                int j = i;
                while (j < s.length() && Character.isLetterOrDigit(s.charAt(j))) j++;
                tok.add(s.substring(i, j)); i = j;
            } else { tok.add(String.valueOf(c)); i++; }
        }
        Map<List<String>, Long> res = expr();
        ArrayList<List<String>> keys = new ArrayList<>(res.keySet());
        keys.sort((x, y) -> {
            if (x.size() != y.size()) return y.size() - x.size();
            for (int i = 0; i < x.size(); i++) {
                int c = x.get(i).compareTo(y.get(i));
                if (c != 0) return c;
            }
            return 0;
        });
        StringBuilder sb = new StringBuilder();
        for (List<String> key : keys) {
            if (sb.length() > 0) sb.append(' ');
            sb.append(res.get(key));
            for (String v : key) sb.append('*').append(v);
        }
        System.out.println(sb.length() == 0 ? "-" : sb.toString());
    }
}`), tc: 'O(T²) per product, T = terms', sc: 'O(T)', why: 'Each multiplication pairs every term of one side with every term of the other.' },
    ],
    edgeCases: ['A variable given a value becomes a plain number before any algebra.', 'Terms that cancel to 0 disappear; if all do, print "-".', 'Ties in degree compare the variable lists word by word, so a*bc comes before ab*c.'],
    related: ['a2z-infix-to-postfix', 'a2z-valid-parentheses', 'a2z-expression-add-operators'],
  },
  {
    id: 'lc-knight-probability-in-chessboard',
    gist: 'A knight starts at (row, column) on an n × n board and makes exactly k moves, each one chosen uniformly from its 8 possible moves, even moves that leave the board. Once it leaves, it stops. Find the probability it is still on the board after k moves. Input: n k row column. Output the probability to 5 decimal places.',
    example: 'n = 3, k = 2, start (0, 0): 2 of the 8 first moves stay on, and from each of those 2 of 8 stay on again → 0.06250.',
    intuition: 'Follow the probability, not the paths. Keep a grid where each cell holds the chance of the knight standing there now. One move spreads each cell’s chance equally to its 8 targets, keeping only targets on the board. After k rounds, add the grid up.',
    pattern: { name: 'Probability DP over steps', signals: ['Random moves, fixed number of steps', '"Probability it stays inside"'] },
    dryRun: {
      input: 'n = 3, k = 2, start (0, 0)',
      steps: [
        { note: 'Start: chance 1 at (0,0).', state: '(0,0) = 1' },
        { note: 'Move 1: (1,2) and (2,1) each get 1/8.', state: '(1,2) = 0.125, (2,1) = 0.125' },
        { note: 'Move 2: each sends 1/8 of its chance to (0,0) and to one other on-board cell.', state: 'total = 4 × 0.125 / 8 = 0.0625' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Enumerate every move sequence', idea: 'Recurse over all 8^k sequences and count those that stay on the board.', code: java`
// 8^k sequences`, tc: 'O(8^k)', sc: 'O(k)', why: 'k can be 100.' },
      { level: 'optimal', name: 'Step-by-step probability grid', idea: 'next[r2][c2] += cur[r][c] / 8 for each on-board knight move, k times; the answer is the sum of the final grid.', gain: 'Paths that meet on the same cell are merged instead of counted one by one.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni(), row = ni(), col = ni();
        int[] dr = {-2, -2, -1, -1, 1, 1, 2, 2}, dc = {-1, 1, -2, 2, -2, 2, -1, 1};
        double[][] cur = new double[n][n];
        cur[row][col] = 1.0;
        for (int step = 0; step < k; step++) {
            double[][] nxt = new double[n][n];
            for (int r = 0; r < n; r++)
                for (int c = 0; c < n; c++) {
                    if (cur[r][c] == 0) continue;
                    for (int d = 0; d < 8; d++) {
                        int nr = r + dr[d], nc = c + dc[d];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < n) nxt[nr][nc] += cur[r][c] / 8.0;
                    }
                }
            cur = nxt;
        }
        double total = 0;
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++) total += cur[r][c];
        System.out.println(String.format("%.5f", total));
    }
}`), tc: 'O(k · n²)', sc: 'O(n²)', why: 'k rounds over n² cells with 8 moves each.' },
    ],
    edgeCases: ['k = 0: the answer is 1.', 'n = 1 or 2: no knight move stays on the board, so any k ≥ 1 gives 0.', 'A knight that leaves never comes back, so off-board chance is simply dropped.'],
    related: ['a2z-frog-jump', 'a2z-rotting-oranges', 'a2z-shortest-path-binary-matrix'],
  },
  {
    id: 'lc-maximum-good-subtree-score',
    gist: 'A tree rooted at 0 has values on its nodes. A set of nodes is good when no digit appears more than once across the decimal forms of all their values. For every node u, maxScore[u] is the largest sum of a good set chosen from u’s subtree. Print the sum of all maxScore values modulo 10⁹ + 7. Input: n, the values, then the parent of each node (-1 for the root).',
    example: 'Values [2, 3], parent [-1, 0]: maxScore[1] = 3, and node 0 can take both 2 and 3 → 5. Total 8.',
    intuition: 'Only 10 digits exist, so a good set is described by a 10-bit mask of digits used. For each subtree, keep best[mask] = the largest sum of a good set using exactly those digits. A node with a repeated digit inside its own value can never be chosen. Merging a child into its parent is a split of the mask into two disjoint parts, which submask enumeration covers in 3¹⁰ steps.',
    pattern: { name: 'Tree DP over a small bitmask', signals: ['At most 10 kinds of item (digits)', 'Answer needed for every subtree'] },
    dryRun: {
      input: 'values [12, 3, 21], parents [-1, 0, 0]',
      steps: [
        { note: 'Leaves: node 1 has {3}: 3; node 2 has {1,2}: 21.', state: 'maxScore[1] = 3, maxScore[2] = 21' },
        { note: 'Node 0 alone: {1,2}: 12. Merge child 1: add {1,2,3}: 15. Merge child 2: {1,2} can be 21, {1,2,3} can be 21 + 3 = 24.', state: 'best at node 0 = 24' },
        { note: 'Sum 3 + 21 + 24.', state: '48' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subset of each subtree', idea: 'For every node, enumerate all subsets of its subtree and keep the good ones.', code: java`
// 2^(subtree size) subsets per node`, tc: 'O(n · 2ⁿ)', sc: 'O(n)', why: 'Hopeless beyond about 20 nodes.' },
      { level: 'optimal', name: 'Digit-mask DP with submask merge', idea: 'best starts as {0: 0}. Adding the node’s own value d: best[m | d] = max(best[m | d], best[m] + value) for m disjoint from d. Merging a child c: new[m] = max over submasks s of m of best[s] + c[m ^ s]. maxScore[u] is the largest entry.', gain: 'Subsets collapse into 1024 digit masks; a merge costs 3¹⁰ ≈ 59 000.', code: prog(HEAD, READ, java`
    static final long NEG = Long.MIN_VALUE / 4;

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] val = new long[n];
        for (int i = 0; i < n; i++) val[i] = ni();
        int[] par = new int[n];
        ArrayList<Integer>[] kids = new ArrayList[n];
        for (int i = 0; i < n; i++) kids[i] = new ArrayList<>();
        for (int i = 0; i < n; i++) { par[i] = ni(); if (par[i] >= 0) kids[par[i]].add(i); }
        int[] order = new int[n];
        int head = 0, tail = 0;
        order[tail++] = 0;
        while (head < tail) { int u = order[head++]; for (int v : kids[u]) order[tail++] = v; }
        long[][] best = new long[n][];
        long total = 0;
        for (int idx = n - 1; idx >= 0; idx--) {
            int u = order[idx];
            long[] b = new long[1024];
            Arrays.fill(b, NEG);
            b[0] = 0;
            long v = val[u];
            int d = 0;
            boolean ok = true;
            do { int dig = (int) (v % 10); if ((d >> dig & 1) == 1) ok = false; d |= 1 << dig; v /= 10; } while (v > 0);
            if (ok) b[d] = val[u];
            for (int c : kids[u]) {
                long[] cb = best[c];
                long[] nb = new long[1024];
                for (int m = 0; m < 1024; m++) {
                    long bestM = NEG;
                    for (int s = m; ; s = (s - 1) & m) {
                        if (b[s] != NEG && cb[m ^ s] != NEG) bestM = Math.max(bestM, b[s] + cb[m ^ s]);
                        if (s == 0) break;
                    }
                    nb[m] = bestM;
                }
                b = nb;
                best[c] = null;
            }
            best[u] = b;
            long mx = 0;
            for (long x : b) mx = Math.max(mx, x);
            total = (total + mx % 1_000_000_007L) % 1_000_000_007L;
        }
        System.out.println(total);
    }
}`), tc: 'O(n · 3¹⁰)', sc: 'O(n · 2¹⁰)', why: 'Each node is merged into its parent once, at 3¹⁰ steps per merge.' },
    ],
    edgeCases: ['A value like 11 repeats a digit inside itself, so it is never chosen.', 'The empty set is always good, so maxScore is at least 0.', 'Sums can pass 10⁹ + 7: reduce only when adding to the final total.'],
    related: ['a2z-count-subsets-sum-k', 'a2z-target-sum', 'a2z-count-set-bits'],
  },
  {
    id: 'lc-minimum-cost-to-hire-k-workers',
    gist: 'Each worker has a quality and a minimum wage. Hire exactly k workers so that each is paid in proportion to their quality and at least their minimum wage. Find the smallest total pay. Input: n k, the qualities, then the minimum wages. Output the cost to 5 decimal places.',
    example: 'quality [10, 20, 5], wage [70, 50, 30], k = 2 → hire workers 0 and 2 at 7 per unit of quality: 70 + 35 = 105.00000.',
    intuition: 'In any group, the pay rate per unit of quality is set by the most demanding worker: the one with the highest wage/quality ratio. So sort workers by that ratio. When worker i is the one setting the rate, the cost is ratio[i] × (total quality of the group), and the best group is the k − 1 cheapest-quality workers among those before i, plus i. A max-heap keeps the k smallest qualities seen so far.',
    pattern: { name: 'Sort by ratio, heap of smallest k', signals: ['Pay in proportion to a measure', 'Choose exactly k to minimise a product of max ratio and sum'] },
    viz: 'heap',
    dryRun: {
      input: 'quality [10, 20, 5], wage [70, 50, 30], k = 2',
      steps: [
        { note: 'Ratios: worker 1 2.5, worker 0 7, worker 2 6. Sorted: 1, 2, 0.', state: 'order 1 (2.5), 2 (6), 0 (7)' },
        { note: 'Worker 1, then worker 2: heap {20, 5}, sum 25, cost 6 × 25 = 150.', state: 'best 150' },
        { note: 'Worker 0: push 10, pop 20 → heap {10, 5}, sum 15, cost 7 × 15 = 105.', state: 'best 105' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every group of k', idea: 'Try every k-subset; its rate is its largest ratio and its cost is rate × total quality.', code: java`
// C(n, k) subsets`, tc: 'O(C(n,k) · k)', sc: 'O(k)', why: 'n can be 10⁴.' },
      { level: 'optimal', name: 'Ratio order plus max-heap', idea: 'Walk workers by ratio; keep the k smallest qualities in a max-heap with their sum; whenever the heap holds k, cost = current ratio × sum.', gain: 'Fixing the rate-setter turns the search into "smallest k qualities so far".', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] q = new int[n], w = new int[n];
        for (int i = 0; i < n; i++) q[i] = ni();
        for (int i = 0; i < n; i++) w[i] = ni();
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, (a, b) -> Double.compare((double) w[a] / q[a], (double) w[b] / q[b]));
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
        long sum = 0;
        double best = Double.MAX_VALUE;
        for (int i : idx) {
            heap.add(q[i]);
            sum += q[i];
            if (heap.size() > k) sum -= heap.poll();
            if (heap.size() == k) best = Math.min(best, sum * ((double) w[i] / q[i]));
        }
        System.out.println(String.format("%.5f", best));
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort and one heap operation per worker.' },
    ],
    edgeCases: ['k = 1: the answer is the smallest minimum wage.', 'Workers with equal ratios can be taken in any order.', 'The rate-setter must be in the group, which is why the heap is updated before computing the cost.'],
    related: ['a2z-kth-largest-stream', 'a2z-heap-implementation', 'a2z-min-coins-greedy'],
  },
  {
    id: 'lc-design-underground-system',
    gist: 'Track rides on a metro. "in id station t" records a customer entering; "out id station t" records them leaving; "avg a b" prints the average time of all finished trips that started at station a and ended at b, to 5 decimal places. Input: q, then q commands. Every out matches an earlier in, and every avg has at least one trip.',
    example: 'in 1 Leyton 3, out 1 Paradise 8, in 2 Leyton 10, out 2 Paradise 16, avg Leyton Paradise → (5 + 6) / 2 = 5.50000.',
    intuition: 'Two hash maps do it. One remembers where and when each customer checked in. When they check out, the pair (start, end) gets the trip time added to its running total and its count bumped. An average is then total / count.',
    pattern: { name: 'Hash maps with running totals', signals: ['Events come in matched start/end pairs', 'Averages per pair of keys'] },
    dryRun: {
      input: 'the example above',
      steps: [
        { note: 'in 1: open[1] = (Leyton, 3). out 1 at 8: trip 5.', state: 'Leyton→Paradise: total 5, count 1' },
        { note: 'in 2 at 10, out 2 at 16: trip 6.', state: 'total 11, count 2' },
        { note: 'avg: 11 / 2.', state: '5.50000' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Store every trip', idea: 'Keep a list of all finished trips and scan it for each avg.', code: java`
// O(trips) per avg`, tc: 'O(q²)', sc: 'O(q)', why: 'Each average rescans every trip.' },
      { level: 'optimal', name: 'Open trips plus pair totals', idea: 'open: id → (station, time). stats: "a,b" → (total, count). out moves a trip from open into stats.', gain: 'Every command is O(1) on average.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<Integer, String> openAt = new HashMap<>();
        HashMap<Integer, Integer> openT = new HashMap<>();
        HashMap<String, long[]> stats = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String[] p = br.readLine().trim().split(" ");
            if (p[0].equals("in")) {
                int id = Integer.parseInt(p[1]);
                openAt.put(id, p[2]);
                openT.put(id, Integer.parseInt(p[3]));
            } else if (p[0].equals("out")) {
                int id = Integer.parseInt(p[1]);
                String key = openAt.remove(id) + "," + p[2];
                long[] s = stats.computeIfAbsent(key, x -> new long[2]);
                s[0] += Integer.parseInt(p[3]) - openT.remove(id);
                s[1]++;
            } else {
                long[] s = stats.get(p[1] + "," + p[2]);
                sb.append(String.format("%.5f", (double) s[0] / s[1])).append('\n');
            }
        }
        System.out.print(sb);
    }
}`), tc: 'O(1) per command', sc: 'O(customers + station pairs)', why: 'Each command touches a constant number of map entries.' },
    ],
    edgeCases: ['Direction matters: a→b and b→a are different pairs.', 'The same customer can ride again after checking out.', 'Keep the total as a whole number and divide only when asked, so no rounding piles up.'],
    related: ['a2z-lru-cache', 'a2z-kth-largest-stream', 'a2z-queue-using-array'],
  },
  {
    id: 'lc-angle-between-hands-of-a-clock',
    gist: 'Given a time as hour (1–12) and minutes (0–59), find the smaller angle in degrees between the hour hand and the minute hand. Input: hour minutes. Output the angle to 5 decimal places.',
    example: '12:30 → the minute hand is at 180°, the hour hand at 15° → 165.00000.',
    intuition: 'Measure both hands from 12 o’clock. The minute hand moves 6° per minute. The hour hand moves 30° per hour plus half a degree per minute, because it creeps toward the next hour. Their difference, folded so it is at most 180°, is the answer.',
    pattern: { name: 'Direct formula', signals: ['Two rates around a circle', '"Smaller angle" means fold over 180°'] },
    dryRun: {
      input: '3:15',
      steps: [
        { note: 'Minute hand: 15 × 6 = 90°.', state: 'm = 90' },
        { note: 'Hour hand: 3 × 30 + 15 × 0.5 = 97.5°.', state: 'h = 97.5' },
        { note: '|97.5 − 90| = 7.5, already under 180.', state: '7.50000' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate minute by minute', idea: 'Move both hands from 12:00 one minute at a time, tracking their angles.', code: java`
// up to 719 steps`, tc: 'O(minutes)', sc: 'O(1)', why: 'Works, but the formula is immediate.' },
      { level: 'optimal', name: 'Closed form', idea: 'diff = |30 × (hour mod 12) + 0.5 × minutes − 6 × minutes|; answer min(diff, 360 − diff).', gain: 'Constant time.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int hour = ni(), minutes = ni();
        double hourAngle = 30.0 * (hour % 12) + 0.5 * minutes;
        double minuteAngle = 6.0 * minutes;
        double diff = Math.abs(hourAngle - minuteAngle);
        System.out.println(String.format("%.5f", Math.min(diff, 360 - diff)));
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'A few arithmetic steps.' },
    ],
    edgeCases: ['12 counts as 0 for the hour hand.', 'At 12:00 the answer is 0.', 'The raw difference can be over 180 (e.g. 1:57), so fold it.'],
    related: ['a2z-pow-x-n', 'a2z-power-of-two', 'a2z-floor-ceil'],
  },
];
