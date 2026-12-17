import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

export const A2Z_REC_E: Lesson[] = [
  {
    id: 'a2z-palindrome-partitioning',
    gist: 'Cut a string into pieces so that every piece reads the same forwards and backwards, and list every such way of cutting. Here the program reads a lowercase string (1 to 12 letters) and prints the number of ways, then each way as its pieces separated by spaces, ordered by trying the shortest first piece first.',
    example: 'aab → 2 ways: a a b, and aa b.',
    intuition: 'Choose the first piece: any prefix that is a palindrome. Then the rest of the string is the same problem again. Backtracking walks every valid first piece, recurses on the remainder, and records a way when nothing is left. Checking “is s[i..j] a palindrome” again and again is wasteful, so fill a table once: s[i..j] is a palindrome when its ends match and s[i+1..j−1] is one.',
    pattern: { name: 'Backtracking over cut positions', signals: ['Every way to split a string', 'Each piece must satisfy a test'] },
    viz: 'subsets',
    dryRun: {
      input: 'aab',
      steps: [
        { note: 'First piece a (palindrome). Rest ab: piece a, rest b: piece b. Record a a b.', state: 'a a b' },
        { note: 'Rest ab: piece ab is not a palindrome. Back up.', state: '' },
        { note: 'First piece aa. Rest b: record aa b. First piece aab: not a palindrome.', state: 'aa b' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every cut set, then check', idea: 'There are 2ⁿ⁻¹ ways to cut; check each piece of each.', code: java`
for (int mask = 0; mask < (1 << (n - 1)); mask++) {
    // a set bit at i means "cut after position i"; keep the cut if every piece is a palindrome
}`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Builds cuts that fail on their first piece.' },
      { level: 'better', name: 'Backtracking with a direct check', idea: 'Only extend with palindromic pieces; check each piece with two pointers.', code: java`
for (int end = start; end < n; end++)
    if (isPal(s, start, end)) { cur.add(s.substring(start, end + 1)); go(end + 1); cur.remove(cur.size() - 1); }`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Prunes early, but re-checks the same substrings many times.' },
      { level: 'optimal', name: 'Palindrome table plus backtracking', idea: 'pal[i][j] precomputed in O(n²), so each check is O(1).', code: prog(HEAD, java`
    static String s;
    static boolean[][] pal;
    static int count = 0;
    static StringBuilder out = new StringBuilder();

    static void go(int start, List<String> cur) {
        if (start == s.length()) {
            count++;
            out.append(String.join(" ", cur)).append('\n');
            return;
        }
        for (int end = start; end < s.length(); end++) {
            if (!pal[start][end]) continue;
            cur.add(s.substring(start, end + 1));
            go(end + 1, cur);
            cur.remove(cur.size() - 1);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        s = br.readLine().trim();
        int n = s.length();
        pal = new boolean[n][n];
        for (int i = n - 1; i >= 0; i--)
            for (int j = i; j < n; j++)
                pal[i][j] = s.charAt(i) == s.charAt(j) && (j - i < 2 || pal[i + 1][j - 1]);
        go(0, new ArrayList<>());
        System.out.print(count + "\n" + out);
    }
}`), tc: 'O(2ⁿ · n) worst case (all equal letters), O(n²) for the table', sc: 'O(n²)', why: 'The output itself can be exponential, so the table is the only part left to save.', gain: 'Each palindrome check drops to O(1).' },
    ],
    edgeCases: ['One letter: one way.', 'All letters equal: 2ⁿ⁻¹ ways.', 'Fill the table from i = n − 1 down so pal[i + 1][j − 1] is ready.'],
    related: ['a2z-palindrome-partitioning-ii', 'a2z-subsets', 'a2z-word-break', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-word-search',
    gist: 'Decide whether a word can be traced through a letter grid by moving up, down, left or right, never using a cell twice. Here the program reads r and c (up to 6), the r grid rows, then the word (up to 15 letters), and prints true or false.',
    example: 'Grid ABCE / SFCS / ADEE: ABCCED → true, SEE → true, ABCB → false (the B would be reused).',
    intuition: 'Start from every cell holding the first letter. From a cell matching letter i, try the four neighbours for letter i + 1. Mark the cell as used while you are inside the path and unmark it when you back out, so other paths can still use it.',
    pattern: { name: 'Grid DFS with backtracking', signals: ['Path in a grid', 'Cells can’t repeat within one path', 'Yes or no'] },
    dryRun: {
      input: '3 4\nABCE\nSFCS\nADEE\nSEE',
      steps: [
        { note: 'S at (1,0): neighbours A, A, F. No E. Back out.', state: '' },
        { note: 'S at (1,3): neighbour E at (2,3) matches letter 2.', state: 'S E' },
        { note: 'From (2,3): E at (2,2) matches the last letter.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS with a visited set copy per path', idea: 'Pass a new set of used cells down each branch.', code: java`
boolean dfs(int r, int c, int i, Set<Integer> used) {
    Set<Integer> next = new HashSet<>(used); next.add(r * C + c); ...
}`, tc: 'O(r · c · 4^L · L)', sc: 'O(L²)', why: 'Copies the used set on every step.' },
      { level: 'optimal', name: 'In-place marking and early pruning', idea: 'Overwrite the cell with # while it is on the path; restore on return. Quit early if the grid lacks enough of some letter.', code: prog(HEAD, java`
    static char[][] g;
    static String w;
    static int R, C;

    static boolean dfs(int r, int c, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] != w.charAt(i)) return false;
        char keep = g[r][c];
        g[r][c] = '#';                                  // in use
        boolean ok = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1)
                  || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
        g[r][c] = keep;                                 // free it again
        return ok;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        R = Integer.parseInt(st.nextToken()); C = Integer.parseInt(st.nextToken());
        g = new char[R][];
        for (int i = 0; i < R; i++) g[i] = br.readLine().trim().toCharArray();
        w = br.readLine().trim();
        int[] have = new int[128], need = new int[128];
        for (char[] row : g) for (char ch : row) have[ch]++;
        for (char ch : w.toCharArray()) need[ch]++;
        boolean possible = true;
        for (int k = 0; k < 128; k++) if (need[k] > have[k]) possible = false;
        boolean found = false;
        for (int r = 0; possible && r < R && !found; r++)
            for (int c = 0; c < C && !found; c++)
                found = dfs(r, c, 0);
        System.out.println(found);
    }
}`), tc: 'O(r · c · 3^L): after the first step only three directions are new', sc: 'O(L) recursion', why: 'No copying; the letter count check kills hopeless searches at once.', gain: 'Constant extra memory per step.' },
    ],
    edgeCases: ['Word longer than r · c: false.', 'Restore the cell before returning, even on success paths you abandon.', 'One-letter word: any matching cell.'],
    related: ['a2z-rat-in-maze', 'a2z-number-of-islands', '/t/recursion-backtracking', '/t/graphs'],
  },
  {
    id: 'a2z-n-queens',
    gist: 'Place n queens on an n × n board so that no two share a row, column or diagonal, and list every placement. Here the program reads n (1 to 9) and prints the number of boards, then each board as n rows of . and Q followed by an empty line, in the order found by filling rows top to bottom and trying columns left to right.',
    example: 'n = 4 → 2 boards: .Q.. / ...Q / Q... / ..Q. and ..Q. / Q... / ...Q / .Q..',
    intuition: 'Exactly one queen goes in each row, so decide row by row which column it takes. A column is blocked if an earlier queen is in it or on one of its diagonals. On the “\\” diagonal row − col is constant, on the “/” diagonal row + col is constant, so three boolean arrays answer “is this square attacked?” in O(1).',
    pattern: { name: 'Row-by-row backtracking with O(1) conflict checks', signals: ['Place pieces with no attacks', 'One per row or column', 'List all arrangements'] },
    viz: 'queens',
    dryRun: {
      input: '4',
      steps: [
        { note: 'Row 0, col 0. Row 1: cols 0, 1 attacked, take col 2. Row 2: every column attacked. Back up.', state: 'Q... / ..Q.' },
        { note: 'Row 1 col 3. Row 2 col 1. Row 3: all attacked. Back up to row 0.', state: '' },
        { note: 'Row 0 col 1 → row 1 col 3 → row 2 col 0 → row 3 col 2. Record.', state: '.Q.. ...Q Q... ..Q.' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every column permutation, then check diagonals', idea: 'Try all n! column orders and keep those with no diagonal clash.', code: java`
// permute cols[0..n-1]; keep it if |cols[i] - cols[j]| != |i - j| for all i < j`, tc: 'O(n! · n²)', sc: 'O(n)', why: 'Finishes whole boards that fail on row 1.' },
      { level: 'better', name: 'Backtracking scanning earlier rows', idea: 'Place row by row; check the new queen against every earlier one.', code: java`
boolean safe(int r, int c) {
    for (int i = 0; i < r; i++) if (col[i] == c || Math.abs(col[i] - c) == r - i) return false;
    return true;
}`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Prunes early, but each check is O(n).' },
      { level: 'optimal', name: 'Backtracking with column and diagonal flags', idea: 'used[c], d1[r − c + n − 1], d2[r + c] make each check O(1).', code: prog(HEAD, java`
    static int n, count = 0;
    static int[] col;
    static boolean[] usedCol, d1, d2;
    static StringBuilder out = new StringBuilder();

    static void place(int r) {
        if (r == n) {
            count++;
            for (int i = 0; i < n; i++) {
                char[] row = new char[n];
                Arrays.fill(row, '.');
                row[col[i]] = 'Q';
                out.append(row).append('\n');
            }
            out.append('\n');
            return;
        }
        for (int c = 0; c < n; c++) {
            if (usedCol[c] || d1[r - c + n - 1] || d2[r + c]) continue;
            usedCol[c] = d1[r - c + n - 1] = d2[r + c] = true;
            col[r] = c;
            place(r + 1);
            usedCol[c] = d1[r - c + n - 1] = d2[r + c] = false;
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        n = Integer.parseInt(br.readLine().trim());
        col = new int[n];
        usedCol = new boolean[n]; d1 = new boolean[2 * n - 1]; d2 = new boolean[2 * n - 1];
        place(0);
        System.out.print(count + "\n" + out);
    }
}`), tc: 'O(n!) placements at most, O(1) per check', sc: 'O(n)', why: 'The search tree is the same; each node is cheaper.', gain: 'Conflict check drops from O(n) to O(1).' },
    ],
    edgeCases: ['n = 1: one board. n = 2 and n = 3: no boards (print 0).', 'Diagonal index r − c can be negative, so shift it by n − 1.'],
    related: ['a2z-sudoku-solver', 'a2z-m-coloring', 'a2z-generate-parentheses', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-rat-in-maze',
    gist: 'In an n × n grid of 0s (walls) and 1s (open), find every path from the top-left cell to the bottom-right cell that never visits a cell twice, written with the letters U, D, L and R. Here the program reads n (2 to 5) and the grid rows, and prints all paths in alphabetical order separated by spaces, or -1 if there is none.',
    example: '1 0 0 0 / 1 1 0 1 / 1 1 0 0 / 0 1 1 1 → DDRDRR DRDDRR.',
    intuition: 'From each cell try the four moves, mark the cell while it is on the path, and unmark when you back out. Trying the moves in the order D, L, R, U makes the paths come out already sorted, because at the first place two paths differ the earlier one took the alphabetically smaller move.',
    pattern: { name: 'Grid DFS listing all paths', signals: ['All paths, not just one', 'No cell twice', 'Output in sorted order'] },
    dryRun: {
      input: '2\n1 1\n1 1',
      steps: [
        { note: 'From (0,0) try D → (1,0), then R → (1,1). Record DR.', state: 'DR' },
        { note: 'Back to (0,0): L is outside, try R → (0,1), then D → (1,1). Record RD.', state: 'DR RD' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect paths in any order, then sort', idea: 'DFS with U D L R in any order, then sort the list.', code: java`
// dfs in U, R, D, L order; Collections.sort(paths) at the end`, tc: 'O(4^(n²) · n²) worst case', sc: 'O(n²)', why: 'Correct, with an extra sort.' },
      { level: 'optimal', name: 'DFS in alphabetical move order', idea: 'Moves tried in D, L, R, U order produce sorted output with no sort.', code: prog(HEAD, java`
    static int n;
    static int[][] g;
    static boolean[][] seen;
    static final int[] DR = { 1, 0, 0, -1 }, DC = { 0, -1, 1, 0 };
    static final char[] MV = { 'D', 'L', 'R', 'U' };
    static List<String> paths = new ArrayList<>();

    static void dfs(int r, int c, StringBuilder path) {
        if (r == n - 1 && c == n - 1) { paths.add(path.toString()); return; }
        seen[r][c] = true;
        for (int k = 0; k < 4; k++) {
            int nr = r + DR[k], nc = c + DC[k];
            if (nr < 0 || nc < 0 || nr >= n || nc >= n || g[nr][nc] == 0 || seen[nr][nc]) continue;
            path.append(MV[k]);
            dfs(nr, nc, path);
            path.setLength(path.length() - 1);
        }
        seen[r][c] = false;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        n = Integer.parseInt(br.readLine().trim());
        g = new int[n][n];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            for (int j = 0; j < n; j++) g[i][j] = Integer.parseInt(st.nextToken());
        }
        seen = new boolean[n][n];
        if (g[0][0] == 1 && g[n - 1][n - 1] == 1) dfs(0, 0, new StringBuilder());
        System.out.println(paths.isEmpty() ? "-1" : String.join(" ", paths));
    }
}`), tc: 'O(3^(n²)) worst case: after the first move at most three new directions', sc: 'O(n²)', why: 'Explores every simple path, which the output may need anyway.', gain: 'No final sort.' },
    ],
    edgeCases: ['Start or end cell is 0: -1.', 'Unmark the cell on the way back, or later paths miss it.'],
    related: ['a2z-word-search', 'a2z-number-of-islands', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-word-break',
    gist: 'Decide whether a string can be cut into pieces that are all dictionary words (a word may be used many times). Here the program reads the string (up to 300 lowercase letters), then m, then the m words on one line, and prints true or false.',
    example: 'leetcode with leet, code → true. catsandog with cats, dog, sand, and, cat → false.',
    intuition: 'Try every dictionary word that the string starts with, and recurse on what is left. The leftover is always a suffix, so the answer depends only on where it starts: at most n + 1 different questions. Remember them, or fill ok[i] = “the first i letters can be cut” from left to right.',
    pattern: { name: 'Prefix DP over cut points', signals: ['Split a string into allowed pieces', 'Yes or no', 'Pieces reused'] },
    dryRun: {
      input: 'applepen, words apple pen',
      steps: [
        { note: 'ok[0] = true (empty prefix).', state: 'ok[0]' },
        { note: 'i = 5: ok[0] and applepen[0..5) = apple is a word → ok[5] = true.', state: 'ok[0], ok[5]' },
        { note: 'i = 8: ok[5] and pen is a word → ok[8] = true.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Plain recursion', idea: 'For each word that is a prefix, recurse on the rest.', code: java`
static boolean can(String s, Set<String> dict) {
    if (s.isEmpty()) return true;
    for (int i = 1; i <= s.length(); i++)
        if (dict.contains(s.substring(0, i)) && can(s.substring(i), dict)) return true;
    return false;
}`, tc: 'O(2ⁿ) in cases like aaaa…ab', sc: 'O(n)', why: 'Re-solves the same suffix many times.' },
      { level: 'better', name: 'Memoise by start index', idea: 'Cache can(i) for each start position.', code: java`
Boolean[] memo = new Boolean[n + 1];
// same recursion on index i, store the answer`, tc: 'O(n² · L)', sc: 'O(n)', why: 'Each suffix is solved once.' },
      { level: 'optimal', name: 'Bottom-up with a length limit', idea: 'ok[i] from ok[j] for j within the longest word length of i.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int m = Integer.parseInt(br.readLine().trim());
        Set<String> dict = new HashSet<>();
        int maxLen = 0;
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < m; i++) { String w = st.nextToken(); dict.add(w); maxLen = Math.max(maxLen, w.length()); }
        int n = s.length();
        boolean[] ok = new boolean[n + 1];
        ok[0] = true;
        for (int i = 1; i <= n; i++)
            for (int j = i - 1; j >= Math.max(0, i - maxLen) && !ok[i]; j--)
                if (ok[j] && dict.contains(s.substring(j, i))) ok[i] = true;
        System.out.println(ok[n]);
    }
}`), tc: 'O(n · L · L) where L is the longest word', sc: 'O(n + dictionary)', why: 'Only cuts within one word length are tried.', gain: 'No recursion; bounded inner loop.' },
    ],
    edgeCases: ['A word longer than the string never matches.', 'Repeated letters like aaaaaaab: the brute force explodes; the table does not.'],
    related: ['a2z-palindrome-partitioning', 'a2z-lis', '/t/dynamic-programming'],
  },
  {
    id: 'a2z-m-coloring',
    gist: 'Decide whether the vertices of an undirected graph can be given colours from 1 to m so that no edge joins two vertices of the same colour. Here the program reads n (up to 10), m and e, then e edges “u v” with 0-based vertices, and prints true or false.',
    example: 'A 4-cycle with a diagonal (0-1, 1-2, 2-3, 3-0, 0-2) and m = 3 → true. Same graph with m = 2 → false.',
    intuition: 'Colour the vertices one at a time. For vertex v, try each colour that no already-coloured neighbour uses, and move on to v + 1. If no colour fits, undo and go back. Every vertex has m choices at most, but clashes cut the tree early.',
    pattern: { name: 'Backtracking assignment with constraint checks', signals: ['Assign labels to items', 'Neighbouring items must differ', 'Small n'] },
    dryRun: {
      input: 'triangle 0-1, 1-2, 2-0 with m = 2',
      steps: [
        { note: 'Vertex 0 → colour 1. Vertex 1: neighbour 0 has 1, take 2.', state: '1 2 ?' },
        { note: 'Vertex 2: neighbours have 1 and 2. Nothing fits; back up.', state: '' },
        { note: 'Vertex 1 has no other colour, vertex 0 tries 2: symmetric failure.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every colouring', idea: 'Try all mⁿ colourings and test every edge.', code: java`
// count from 0 to m^n - 1 in base m; check each edge`, tc: 'O(mⁿ · e)', sc: 'O(n)', why: 'Never stops early.' },
      { level: 'optimal', name: 'Backtracking with neighbour checks', idea: 'Only extend partial colourings that are still valid.', code: prog(HEAD, java`
    static int n, m;
    static List<Integer>[] adj;
    static int[] color;

    static boolean go(int v) {
        if (v == n) return true;
        for (int c = 1; c <= m; c++) {
            boolean free = true;
            for (int u : adj[v]) if (u == v || color[u] == c) { free = false; break; }   // a self-loop never fits
            if (!free) continue;
            color[v] = c;
            if (go(v + 1)) return true;
            color[v] = 0;                       // undo
        }
        return false;
    }

    @SuppressWarnings("unchecked")
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        n = Integer.parseInt(st.nextToken()); m = Integer.parseInt(st.nextToken());
        int e = Integer.parseInt(st.nextToken());
        adj = new List[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < e; i++) {
            st = new StringTokenizer(br.readLine());
            int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
            adj[a].add(b); adj[b].add(a);
        }
        color = new int[n];
        System.out.println(go(0));
    }
}`), tc: 'O(mⁿ · n) worst case, usually far less', sc: 'O(n + e)', why: 'Prunes every branch as soon as a clash appears.', gain: 'Stops at the first valid colouring.' },
    ],
    edgeCases: ['A self-loop can never be coloured: false.', 'No edges: true for any m ≥ 1.', 'm ≥ n: always true without self-loops.'],
    related: ['a2z-n-queens', 'a2z-bipartite', '/t/recursion-backtracking', '/t/graphs'],
  },
  {
    id: 'a2z-sudoku-solver',
    gist: 'Fill a 9 × 9 Sudoku so every row, column and 3 × 3 box holds 1 to 9 once each. Here the program reads 9 lines of 9 characters (digits, with . for an empty cell; each puzzle has exactly one solution) and prints the solved grid.',
    example: 'The usual newspaper puzzle: each empty cell gets the only digit that fits once the rest is filled.',
    intuition: 'Take the empty cells in reading order. For the next one, try each digit not already in its row, column or box; place it and move on; if a later cell has no digit left, undo and try the next digit here. Bitmasks for each row, column and box answer “is this digit free here?” with one AND.',
    pattern: { name: 'Constraint backtracking with bitmasks', signals: ['Fill cells under row, column and group rules', 'Exactly one answer'] },
    dryRun: {
      input: 'a cell in row 0, column 2, box 0',
      steps: [
        { note: 'Row 0 uses 5 3 7, column 2 uses 8, box 0 uses 5 3 6 9 8.', state: 'free: 1 2 4' },
        { note: 'Try 1, move to the next empty cell. If it later runs out of digits, come back and try 2.', state: '' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try digits and scan to check', idea: 'For each empty cell try 1 to 9, scanning the row, column and box each time.', code: java`
boolean ok(char[][] b, int r, int c, char d) {
    for (int i = 0; i < 9; i++)
        if (b[r][i] == d || b[i][c] == d || b[3 * (r / 3) + i / 3][3 * (c / 3) + i % 3] == d) return false;
    return true;
}`, tc: 'O(9^k · 27) for k empty cells', sc: 'O(k)', why: 'Each check scans 27 cells.' },
      { level: 'optimal', name: 'Bitmask backtracking', idea: 'rows[r], cols[c], boxes[b] as 9-bit masks; free digits = ~(rows | cols | boxes).', code: prog(HEAD, java`
    static char[][] b = new char[9][];
    static int[] rows = new int[9], cols = new int[9], boxes = new int[9];
    static int[] emptyR = new int[81], emptyC = new int[81];
    static int k = 0;

    static boolean solve(int i) {
        if (i == k) return true;
        int r = emptyR[i], c = emptyC[i], bx = (r / 3) * 3 + c / 3;
        int free = ~(rows[r] | cols[c] | boxes[bx]) & 0x1FF;
        while (free != 0) {
            int bit = free & -free;                 // lowest free digit
            free -= bit;
            rows[r] |= bit; cols[c] |= bit; boxes[bx] |= bit;
            b[r][c] = (char) ('1' + Integer.numberOfTrailingZeros(bit));
            if (solve(i + 1)) return true;
            rows[r] ^= bit; cols[c] ^= bit; boxes[bx] ^= bit;
        }
        b[r][c] = '.';
        return false;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        for (int r = 0; r < 9; r++) {
            b[r] = br.readLine().trim().toCharArray();
            for (int c = 0; c < 9; c++) {
                if (b[r][c] == '.') { emptyR[k] = r; emptyC[k] = c; k++; continue; }
                int bit = 1 << (b[r][c] - '1');
                rows[r] |= bit; cols[c] |= bit; boxes[(r / 3) * 3 + c / 3] |= bit;
            }
        }
        solve(0);
        StringBuilder out = new StringBuilder();
        for (char[] row : b) out.append(row).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(9^k) worst case, with O(1) checks', sc: 'O(k)', why: 'Same search, but each step only touches three integers.', gain: 'Picking the empty cell with the fewest free digits next would shrink the tree further.' },
    ],
    edgeCases: ['A full grid: print it unchanged.', 'Reset the cell to . when backing out, or a later try sees a stale digit.'],
    related: ['a2z-n-queens', 'a2z-m-coloring', 'a2z-word-search', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-expression-add-operators',
    gist: 'Put +, − or * between the digits of a number string (or nothing, to join digits) so that the expression equals a target, with no number having a leading zero. Here the program reads the digits (1 to 10) and the target, and prints how many expressions work, then each one in sorted order (by character codes).',
    example: '123 with target 6 → 2: 1*2*3 and 1+2+3. 105 with target 5 → 2: 1*0+5 and 10-5.',
    intuition: 'Grow the expression left to right: at each step choose the next number (one or more digits) and the operator before it. Keep the running value and the last term added. + and − are easy. For *, the last term must be taken back out and multiplied first: value − last + last × next. A number starting with 0 can only be 0 itself.',
    pattern: { name: 'Backtracking with operator precedence carried in state', signals: ['Insert operators between digits', 'Hit a target', '* binds tighter than + and −'] },
    dryRun: {
      input: '123, target 6',
      steps: [
        { note: 'Take 1: value 1, last 1.', state: '1' },
        { note: '+2: value 3, last 2. *3: value 3 − 2 + 2·3 = 7. +3: 6 ✓.', state: '1+2+3' },
        { note: '*2: value 1 − 1 + 1·2 = 2, last 2. *3: 2 − 2 + 6 = 6 ✓.', state: '1*2*3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Build every string, then evaluate', idea: 'Generate all 4ⁿ⁻¹ operator choices and parse each expression.', code: java`
// for each choice of {"", "+", "-", "*"} between digits: build the string, skip leading zeros, evaluate with a stack`, tc: 'O(4ⁿ · n)', sc: 'O(n)', why: 'Parses every expression from scratch.' },
      { level: 'optimal', name: 'Backtracking with value and last term', idea: 'Evaluate on the fly; * undoes the last term.', code: prog(HEAD, java`
    static String num;
    static long target;
    static List<String> res = new ArrayList<>();

    static void go(int pos, long value, long last, StringBuilder expr) {
        if (pos == num.length()) { if (value == target) res.add(expr.toString()); return; }
        int len = expr.length();
        long cur = 0;
        for (int i = pos; i < num.length(); i++) {
            if (i > pos && num.charAt(pos) == '0') break;          // no leading zeros
            cur = cur * 10 + (num.charAt(i) - '0');
            String part = num.substring(pos, i + 1);
            if (pos == 0) {
                go(i + 1, cur, cur, expr.append(part));
                expr.setLength(len);
            } else {
                go(i + 1, value + cur, cur, expr.append('+').append(part)); expr.setLength(len);
                go(i + 1, value - cur, -cur, expr.append('-').append(part)); expr.setLength(len);
                go(i + 1, value - last + last * cur, last * cur, expr.append('*').append(part)); expr.setLength(len);
            }
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        num = br.readLine().trim();
        target = Long.parseLong(br.readLine().trim());
        go(0, 0, 0, new StringBuilder());
        Collections.sort(res);
        StringBuilder out = new StringBuilder();
        out.append(res.size()).append('\n');
        for (String r : res) out.append(r).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(4ⁿ⁻¹ · n) for building the strings that are kept', sc: 'O(n) recursion', why: 'Every expression is evaluated in O(1) per step instead of re-parsed.', gain: 'No parser, no stack.' },
    ],
    edgeCases: ['Use long: 10-digit numbers overflow int.', 'Digits starting with 0: only the single 0 is allowed as a number.', 'Minus keeps last as −cur so a later * applies to the negative term.'],
    related: ['a2z-generate-parentheses', 'a2z-letter-combinations', '/t/recursion-backtracking'],
  },
];
