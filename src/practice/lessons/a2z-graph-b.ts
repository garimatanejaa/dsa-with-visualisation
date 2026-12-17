import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ, GRAPH_FORMAT } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const DIRS = java`
    static final int[] DR = { -1, 1, 0, 0 }, DC = { 0, 0, -1, 1 };`;

const PRINT_GRID = java`
    static void printGrid(int[][] g) {
        StringBuilder sb = new StringBuilder();
        for (int[] row : g) {
            for (int j = 0; j < row.length; j++) sb.append(j > 0 ? " " : "").append(row[j]);
            sb.append('\n');
        }
        System.out.print(sb);
    }`;

export const A2Z_GRAPH_B: Lesson[] = [
  {
    id: 'a2z-number-of-islands',
    gist: 'Count the islands in a grid of 1s (land) and 0s (water): an island is a group of land cells joined up, down, left or right. The first line holds the rows and columns (up to 300 each), then each row as a string of 0s and 1s.',
    example: '11000 / 11000 / 00100 / 00011 → 3.',
    intuition: 'Each island is a connected component of land cells. Scan the grid; when you meet land not yet visited, that is a new island, and a BFS or DFS from it marks all its cells so they are not counted again.',
    pattern: { name: 'Components on a grid', signals: ['Count regions', 'Cells joined to neighbours'] },
    viz: 'graph',
    dryRun: {
      input: '11000 / 11000 / 00100 / 00011',
      steps: [
        { note: '(0,0) is new land: mark the 2×2 block.', state: '1' },
        { note: '(2,2): new island. (3,3): new island, marks (3,4) too.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursive flood from each land cell', idea: 'Mark with recursion.', code: java`
void sink(int r, int c) { if (out of range || g[r][c] != '1') return; g[r][c] = '0'; sink(r+1,c); sink(r-1,c); sink(r,c+1); sink(r,c-1); }`, tc: 'O(nm)', sc: 'O(nm) call stack', why: 'Right count, but an island of 90 000 cells overflows the stack.' },
      { level: 'optimal', name: 'BFS with an array queue', idea: 'Sink each island as it is found.', code: prog(HEAD, DIRS, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        char[][] g = new char[n][];
        for (int i = 0; i < n; i++) g[i] = br.readLine().trim().toCharArray();
        int[] q = new int[n * m];
        int islands = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) {
                if (g[i][j] != '1') continue;
                islands++;
                int head = 0, tail = 0;
                q[tail++] = i * m + j;
                g[i][j] = '0';                              // mark when queued
                while (head < tail) {
                    int r = q[head] / m, c = q[head++] % m;
                    for (int d = 0; d < 4; d++) {
                        int nr = r + DR[d], nc = c + DC[d];
                        if (nr < 0 || nc < 0 || nr >= n || nc >= m || g[nr][nc] != '1') continue;
                        g[nr][nc] = '0';
                        q[tail++] = nr * m + nc;
                    }
                }
            }
        System.out.println(islands);
    }
}`), tc: 'O(nm)', sc: 'O(nm)', why: 'Each cell is queued at most once.', gain: 'No recursion, so any island size is safe.' },
    ],
    edgeCases: ['Diagonal neighbours do not join islands here (some versions count 8 directions).', 'All water: 0.'],
    related: ['a2z-connected-components', 'a2z-distinct-islands', 'a2z-number-of-enclaves'],
  },
  {
    id: 'a2z-flood-fill',
    gist: 'Recolour the region of an image that contains a starting pixel: every pixel joined to it up, down, left or right through pixels of the same original colour gets the new colour. The first line holds the rows and columns (up to 50 each), then the image with values separated by spaces, then “sr sc color”. Print the new image.',
    example: '1 1 1 / 1 1 0 / 1 0 1, start (1,1), colour 2 → 2 2 2 / 2 2 0 / 2 0 1.',
    intuition: 'This is the paint-bucket tool. From the start pixel, spread to neighbours that still have the original colour and repaint them. If the new colour equals the old one there is nothing to do, and skipping that case also avoids looping forever.',
    pattern: { name: 'Flood fill (BFS/DFS on a grid)', signals: ['Repaint a connected region'] },
    viz: 'graph',
    dryRun: {
      input: 'start (1,1), old colour 1, new 2',
      steps: [
        { note: 'Paint (1,1), spread to (0,1), (1,0).', state: '' },
        { note: 'Then (0,0), (0,2), (2,0). (2,2) is not joined.', state: '2 2 2 / 2 2 0 / 2 0 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeat sweeps', idea: 'Repaint any old-colour pixel next to a new-colour one until nothing changes.', code: java`
// while (changed) scan all pixels`, tc: 'O((nm)²)', sc: 'O(1)', why: 'Many full sweeps.' },
      { level: 'optimal', name: 'BFS from the start pixel', idea: 'Repaint on enqueue.', code: prog(HEAD, READ, DIRS, PRINT_GRID, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] g = new int[n][m];
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) g[i][j] = ni();
        int sr = ni(), sc = ni(), color = ni(), old = g[sr][sc];
        if (old != color) {                               // same colour: nothing changes
            ArrayDeque<int[]> q = new ArrayDeque<>();
            g[sr][sc] = color;
            q.add(new int[] { sr, sc });
            while (!q.isEmpty()) {
                int[] p = q.poll();
                for (int d = 0; d < 4; d++) {
                    int r = p[0] + DR[d], c = p[1] + DC[d];
                    if (r < 0 || c < 0 || r >= n || c >= m || g[r][c] != old) continue;
                    g[r][c] = color;
                    q.add(new int[] { r, c });
                }
            }
        }
        printGrid(g);
    }
}`), tc: 'O(nm)', sc: 'O(nm)', why: 'Each pixel repainted once.', gain: 'The repaint itself marks pixels as visited.' },
    ],
    edgeCases: ['New colour equals old: unchanged image.', 'A region touching the border.'],
    related: ['a2z-number-of-islands', 'a2z-surrounded-regions', '/t/graphs'],
  },
  {
    id: 'a2z-cycle-undirected',
    gist: `Decide whether an undirected graph has a cycle. ${GRAPH_FORMAT} There are no self-loops or repeated edges; n is up to 10⁵ and m up to 2·10⁵. Print YES or NO.`,
    example: 'n 4, edges 0-1, 1-2, 2-0, 2-3 → YES. 0-1, 1-2, 2-3 → NO.',
    intuition: 'During BFS, each vertex is reached through one edge from its parent. Seeing an already-visited vertex through any other edge means there were two different routes to it, which together form a cycle. Union-find says the same thing more simply: an edge whose ends are already connected closes a cycle.',
    pattern: { name: 'Visited neighbour that is not the parent / union-find', signals: ['Cycle in an undirected graph'] },
    viz: 'graph',
    dryRun: {
      input: '0-1, 1-2, 2-0, 2-3',
      steps: [
        { note: 'Union 0-1, union 1-2.', state: '' },
        { note: 'Edge 2-0: both already in one set → cycle.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remove each edge and test connectivity', idea: 'An edge is on a cycle if its ends stay connected without it.', code: java`
// for each edge: BFS without it; if ends still connected → cycle`, tc: 'O(m (n + m))', sc: 'O(n + m)', why: 'A search per edge.' },
      { level: 'better', name: 'BFS with parents', idea: 'Visited neighbour other than the parent → cycle.', code: java`
for (int v : adj[u]) { if (!seen[v]) { seen[v] = true; par[v] = u; q.add(v); } else if (v != par[u]) return true; }`, tc: 'O(n + m)', sc: 'O(n + m)', why: 'Linear, needs adjacency lists and a loop over components.' },
      { level: 'optimal', name: 'Union-find on the edge list', idea: 'An edge inside one set closes a cycle.', code: prog(HEAD, READ, java`
    static int[] parent;

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        boolean cycle = false;
        for (int i = 0; i < m; i++) {
            int a = find(ni()), b = find(ni());
            if (a == b) cycle = true;                     // already connected another way
            else parent[a] = b;
        }
        System.out.println(cycle ? "YES" : "NO");
    }
}`), tc: 'O((n + m) α(n))', sc: 'O(n)', why: 'Near-constant work per edge.', gain: 'Works across all components with no extra loop.' },
    ],
    edgeCases: ['A forest (m < n per component) has no cycle.', 'With parallel edges, the parent check must count edges, not vertices.'],
    related: ['a2z-cycle-directed', 'a2z-disjoint-set', '/t/graphs'],
  },
  {
    id: 'a2z-zero-one-matrix',
    gist: 'For every cell of a 0/1 grid, find the distance (steps up, down, left or right) to the nearest 0. The first line holds the rows and columns (rows × columns up to 10⁵), then the grid with values separated by spaces; there is at least one 0. Print the distance grid.',
    example: '0 0 0 / 0 1 0 / 1 1 1 → 0 0 0 / 0 1 0 / 1 2 1.',
    intuition: 'Turn the question around: instead of searching from each 1 for a 0, start a BFS from every 0 at once. The first time the BFS reaches a cell is along a shortest route from the nearest 0.',
    pattern: { name: 'Multi-source BFS', signals: ['Distance to the nearest of many targets'] },
    viz: 'graph',
    dryRun: {
      input: '0 0 0 / 0 1 0 / 1 1 1',
      steps: [
        { note: 'All 0s start at distance 0.', state: '' },
        { note: 'Level 1: (1,1), (2,0), (2,2). Level 2: (2,1).', state: '0 0 0 / 0 1 0 / 1 2 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS from each 1', idea: 'Search outward until a 0 is found.', code: java`
// for each cell with 1: BFS until reaching a 0`, tc: 'O((nm)²)', sc: 'O(nm)', why: 'One search per cell.' },
      { level: 'better', name: 'Two dynamic-programming sweeps', idea: 'Top-left pass then bottom-right pass.', code: java`
// d[i][j] = min(d[i-1][j], d[i][j-1]) + 1, then the reverse pass with d[i+1][j], d[i][j+1]`, tc: 'O(nm)', sc: 'O(1) extra', why: 'Also optimal, but less obvious why it is correct.' },
      { level: 'optimal', name: 'BFS from all zeros', idea: 'Distance −1 means unvisited.', code: prog(HEAD, READ, DIRS, PRINT_GRID, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] d = new int[n][m];
        int[] q = new int[n * m];
        int head = 0, tail = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) {
                int v = ni();
                d[i][j] = v == 0 ? 0 : -1;
                if (v == 0) q[tail++] = i * m + j;         // every 0 is a source
            }
        while (head < tail) {
            int r = q[head] / m, c = q[head++] % m;
            for (int k = 0; k < 4; k++) {
                int nr = r + DR[k], nc = c + DC[k];
                if (nr < 0 || nc < 0 || nr >= n || nc >= m || d[nr][nc] != -1) continue;
                d[nr][nc] = d[r][c] + 1;
                q[tail++] = nr * m + nc;
            }
        }
        printGrid(d);
    }
}`), tc: 'O(nm)', sc: 'O(nm)', why: 'Each cell gets its distance once.', gain: 'Same template as rotting oranges.' },
    ],
    edgeCases: ['A single 0: distances form a diamond around it.', 'A very thin grid (1 × 10⁵) still works with a flat queue.'],
    related: ['a2z-rotting-oranges', 'a2z-shortest-path-unit', '/t/graphs'],
  },
  {
    id: 'a2z-surrounded-regions',
    gist: 'A board holds X and O. Flip every O to X unless it is joined (up, down, left, right) through Os to an O on the border. The first line holds the rows and columns (up to 200 each), then each row as a string of X and O. Print the board after flipping.',
    example: 'XXXX / XOOX / XXOX / XOXX → XXXX / XXXX / XXXX / XOXX.',
    intuition: 'It is easier to find what survives than what flips. An O survives exactly when it can reach the border. So start a BFS from every border O and mark everything it reaches. Afterwards, every unmarked O is surrounded and becomes X.',
    pattern: { name: 'Search from the border inward', signals: ['Regions that do or do not touch the edge'] },
    viz: 'graph',
    dryRun: {
      input: 'XXXX / XOOX / XXOX / XOXX',
      steps: [
        { note: 'Border Os: only (3,1). Mark it; it reaches nothing else.', state: '' },
        { note: 'Flip the unmarked Os at (1,1), (1,2), (2,2).', state: 'XXXX / XXXX / XXXX / XOXX' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check each O region separately', idea: 'BFS each region; flip it if it never touched the border.', code: java`
// for each unvisited O: collect its region; if none on the border, flip all`, tc: 'O(nm)', sc: 'O(nm)', why: 'Also linear, but needs to store each region before deciding.' },
      { level: 'optimal', name: 'BFS from border Os', idea: 'Mark safe cells, flip the rest.', code: prog(HEAD, DIRS, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        char[][] b = new char[n][];
        for (int i = 0; i < n; i++) b[i] = br.readLine().trim().toCharArray();
        boolean[][] safe = new boolean[n][m];
        ArrayDeque<int[]> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++)
                if ((i == 0 || j == 0 || i == n - 1 || j == m - 1) && b[i][j] == 'O') {
                    safe[i][j] = true;
                    q.add(new int[] { i, j });
                }
        while (!q.isEmpty()) {
            int[] p = q.poll();
            for (int d = 0; d < 4; d++) {
                int r = p[0] + DR[d], c = p[1] + DC[d];
                if (r < 0 || c < 0 || r >= n || c >= m || b[r][c] != 'O' || safe[r][c]) continue;
                safe[r][c] = true;
                q.add(new int[] { r, c });
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) sb.append(b[i][j] == 'O' && !safe[i][j] ? 'X' : b[i][j]);
            sb.append('\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(nm)', sc: 'O(nm)', why: 'Each cell marked at most once.', gain: 'One search covers all safe regions together.' },
    ],
    edgeCases: ['A board of one or two rows: every O is on the border.', 'Diagonal touching does not save an O.'],
    related: ['a2z-number-of-enclaves', 'a2z-flood-fill', '/t/graphs'],
  },
  {
    id: 'a2z-number-of-enclaves',
    gist: 'Count the land cells (1s) in a 0/1 grid from which you cannot walk off the grid, moving up, down, left or right over land. The first line holds the rows and columns (up to 500 each), then the grid with values separated by spaces.',
    example: '0 0 0 0 / 1 0 1 0 / 0 1 1 0 / 0 0 0 0 → 3.',
    intuition: 'The same trick as surrounded regions: land that can reach the border is the land that escapes. Run a BFS from every border land cell and mark what it reaches. The answer is the land cells left unmarked.',
    pattern: { name: 'Search from the border inward', signals: ['Cells that cannot reach the edge'] },
    viz: 'graph',
    dryRun: {
      input: '0 0 0 0 / 1 0 1 0 / 0 1 1 0 / 0 0 0 0',
      steps: [
        { note: 'Border land: (1,0). It escapes, and reaches nothing else.', state: '' },
        { note: 'Unmarked land: (1,2), (2,1), (2,2).', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Escape search from every land cell', idea: 'BFS from each 1 to see if it reaches the border.', code: java`
// for each land cell: BFS; count it if no border cell is reached`, tc: 'O((nm)²)', sc: 'O(nm)', why: 'Same region searched again for each of its cells.' },
      { level: 'optimal', name: 'Sink border-connected land', idea: 'Count what remains.', code: prog(HEAD, READ, DIRS, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        int[][] g = new int[n][m];
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) g[i][j] = ni();
        int[] q = new int[n * m];
        int head = 0, tail = 0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++)
                if ((i == 0 || j == 0 || i == n - 1 || j == m - 1) && g[i][j] == 1) {
                    g[i][j] = 0;                           // escapes: remove it
                    q[tail++] = i * m + j;
                }
        while (head < tail) {
            int r = q[head] / m, c = q[head++] % m;
            for (int d = 0; d < 4; d++) {
                int nr = r + DR[d], nc = c + DC[d];
                if (nr < 0 || nc < 0 || nr >= n || nc >= m || g[nr][nc] != 1) continue;
                g[nr][nc] = 0;
                q[tail++] = nr * m + nc;
            }
        }
        int left = 0;
        for (int[] row : g) for (int v : row) left += v;
        System.out.println(left);
    }
}`), tc: 'O(nm)', sc: 'O(nm)', why: 'One BFS from all border land.', gain: 'Linear, from the same idea as surrounded regions.' },
    ],
    edgeCases: ['All land touching the border: 0.', 'A single row or column: 0.'],
    related: ['a2z-surrounded-regions', 'a2z-number-of-islands', '/t/graphs'],
  },
  {
    id: 'a2z-word-ladder',
    gist: 'Transform a begin word into an end word one letter at a time, where every word after the first must be in a given list. Find the number of words in the shortest such sequence (counting both ends), or 0 if impossible. The first line holds the begin and end words, the second n (up to 5000), the third the list; all words are lowercase and of the same length (1 to 10), and the begin and end words differ.',
    example: 'hit cog, list hot dot dog lot log cog → 5 (hit hot dot dog cog).',
    intuition: 'Words are vertices and one-letter changes are edges, all of equal cost, so BFS finds the shortest sequence. To list a word’s neighbours, try every position with every letter and look the result up in a set; remove words from the set once queued so they are not visited again.',
    pattern: { name: 'BFS on an implicit graph', signals: ['Fewest transformations', 'Neighbours generated on the fly'] },
    viz: 'graph',
    dryRun: {
      input: 'hit → cog',
      steps: [
        { note: 'Level 1: hit. Level 2: hot.', state: '' },
        { note: 'Level 3: dot, lot. Level 4: dog, log. Level 5: cog.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Build all edges by comparing pairs', idea: 'Two words are adjacent if they differ in one letter.', code: java`
for (i) for (j) if (diffByOne(w[i], w[j])) addEdge(i, j);`, tc: 'O(n² · L)', sc: 'O(n²)', why: 'Pair comparison is slow for 5000 words.' },
      { level: 'optimal', name: 'BFS generating neighbours by letter', idea: '26 · L candidates per word, checked in a hash set.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        String begin = st.nextToken(), end = st.nextToken();
        int n = Integer.parseInt(br.readLine().trim());
        Set<String> left = new HashSet<>(Arrays.asList(br.readLine().trim().split("\\s+")));
        if (n == 0 || !left.contains(end)) { System.out.println(0); return; }
        left.remove(begin);
        ArrayDeque<String> q = new ArrayDeque<>();
        q.add(begin);
        for (int steps = 1; !q.isEmpty(); steps++) {
            for (int size = q.size(); size > 0; size--) {
                char[] w = q.poll().toCharArray();
                if (new String(w).equals(end)) { System.out.println(steps); return; }
                for (int i = 0; i < w.length; i++) {
                    char keep = w[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        if (c == keep) continue;
                        w[i] = c;
                        String cand = new String(w);
                        if (left.remove(cand)) q.add(cand);   // remove = mark visited
                    }
                    w[i] = keep;
                }
            }
        }
        System.out.println(0);
    }
}`, tc: 'O(n · L · 26 · L)', sc: 'O(n · L)', why: 'Each word is expanded once; building a candidate costs L.', gain: 'Searching from both ends at once cuts the explored area a lot more.' },
    ],
    edgeCases: ['End word not in the list: 0.', 'Begin word may or may not be in the list.'],
    related: ['a2z-word-ladder-ii', 'a2z-graph-bfs', '/t/graphs'],
  },
  {
    id: 'a2z-word-ladder-ii',
    gist: 'Same rules as Word Ladder, but list every shortest sequence from the begin word to the end word. The first line holds the begin and end words, the second n (up to 500), the third the list; words are lowercase and of the same length (1 to 5), and the begin and end words differ. Print the number of sequences, then each sequence on its own line (words separated by spaces), sorted alphabetically; print 0 if there is none.',
    example: 'hit cog, list hot dot dog lot log cog → 2, then hit hot dot dog cog and hit hot lot log cog.',
    intuition: 'Do it in two phases. First a BFS from the begin word that records each word’s level, and for each word, which words one level up lead to it. Then walk backwards from the end word through those parents; every route found this way is shortest by construction. Removing a whole level only after it finishes lets a word keep several parents from the same level.',
    pattern: { name: 'BFS layers, then backtrack through parents', signals: ['All shortest paths', 'Paths, not just the length'] },
    viz: 'graph',
    dryRun: {
      input: 'hit → cog',
      steps: [
        { note: 'Levels: hit | hot | dot lot | dog log | cog.', state: '' },
        { note: 'Parents of cog: dog, log. Of dog: dot. Of log: lot. Of dot and lot: hot.', state: '' },
        { note: 'Backtrack from cog: two routes.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS storing whole paths', idea: 'Queue holds sequences; stop after the first level that reaches the end.', code: java`
// queue of List<String>; each expansion copies the list`, tc: 'Exponential in the worst case', sc: 'Large', why: 'Copies a list for every partial path.' },
      { level: 'optimal', name: 'Level BFS with parent lists, then DFS', idea: 'Store parents only between consecutive levels.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    static Map<String, List<String>> parents = new HashMap<>();
    static List<String> paths = new ArrayList<>();
    static String begin;

    static void back(String w, ArrayDeque<String> path) {
        path.addFirst(w);
        if (w.equals(begin)) paths.add(String.join(" ", path));
        else for (String p : parents.get(w)) back(p, path);
        path.removeFirst();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        begin = st.nextToken();
        String end = st.nextToken();
        br.readLine();
        Set<String> left = new HashSet<>(Arrays.asList(br.readLine().trim().split("\\s+")));
        left.remove(begin);
        List<String> level = new ArrayList<>(List.of(begin));
        boolean found = false;
        while (!level.isEmpty() && !found) {
            Map<String, List<String>> nextLevel = new LinkedHashMap<>();
            for (String word : level) {
                char[] w = word.toCharArray();
                for (int i = 0; i < w.length; i++) {
                    char keep = w[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        if (c == keep) continue;
                        w[i] = c;
                        String cand = new String(w);
                        if (left.contains(cand)) nextLevel.computeIfAbsent(cand, k -> new ArrayList<>()).add(word);
                    }
                    w[i] = keep;
                }
            }
            left.removeAll(nextLevel.keySet());            // after the whole level: several parents allowed
            parents.putAll(nextLevel);
            found = nextLevel.containsKey(end);
            level = new ArrayList<>(nextLevel.keySet());
        }
        if (!found) { System.out.println(0); return; }
        back(end, new ArrayDeque<>());
        Collections.sort(paths);
        StringBuilder sb = new StringBuilder().append(paths.size()).append('\n');
        for (String p : paths) sb.append(p).append('\n');
        System.out.print(sb);
    }
}`, tc: 'O(n · L · 26 · L + size of the answer)', sc: 'O(n · L + parent links)', why: 'BFS is linear; backtracking only follows shortest routes.', gain: 'No dead-end paths are ever built.' },
    ],
    edgeCases: ['Removing words as soon as they are first seen loses routes that share a level.', 'The answer can be large; that is the output’s cost, not the search’s.'],
    related: ['a2z-word-ladder', 'a2z-graph-bfs', '/t/recursion-backtracking'],
  },
];
