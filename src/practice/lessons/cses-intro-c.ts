import { java } from '../../content/util';
import type { Lesson } from './types';

export const INTRO_C: Lesson[] = [
  {
    id: 'cses-3399',
    gist: 'Two players each hold cards 1..n and play one card per round; the higher card scores a point, ties score nothing. Given n, a and b, build orders that give player 1 exactly a points and player 2 exactly b, or say NO.',
    example: 'n = 4, a = 1, b = 2 → YES with orders such as 1 2 3 4 and 1 3 4 2',
    intuition:
      'Rounds are either ties (same card) or decided. If a + b > n there are not enough rounds. If one player wins something but the other wins nothing, it is impossible: among the decided rounds, the card values are the same set for both players, so if one player always wins, their sum would be larger than the other’s, which cannot happen with equal sets. Otherwise, play the smallest n − a − b cards as ties. For the other k = a + b cards in order c1..ck, player 1 plays them in order and player 2 plays them rotated by a: c(a+1), …, ck, c1, …, ca. The first b rounds go to player 2 and the last a to player 1.',
    pattern: { name: 'Construction with a cyclic shift', signals: ['Build any valid arrangement', 'Find the impossible cases first', 'Rotating a sorted list creates a set number of wins'] },
    dryRun: {
      input: 'n = 4, a = 1, b = 2',
      steps: [
        { note: 'One tie: both play 1.', state: '' },
        { note: 'Cards 2 3 4: player 1 plays 2 3 4; player 2 rotates by a = 1: 3 4 2.', state: '' },
        { note: 'Rounds: tie, 3 > 2 and 4 > 3 for player 2, 4 > 2 for player 1.', state: 'a = 1, b = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every order for player 2',
        idea: 'Fix player 1 as 1..n, try every permutation for player 2 and count wins.',
        code: java`
int[] find(int n, int a, int b) {
    int[] p = new int[n];
    for (int i = 0; i < n; i++) p[i] = i + 1;
    do {
        int wa = 0, wb = 0;
        for (int i = 0; i < n; i++) { if (i + 1 > p[i]) wa++; else if (p[i] > i + 1) wb++; }
        if (wa == a && wb == b) return p.clone();
    } while (nextPermutation(p));
    return null;
}`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only for n up to about 10.',
      },
      {
        level: 'optimal',
        name: 'Ties first, then a rotation',
        idea: 'Check the two NO cases, then print 1..n and the rotated order.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int n = Integer.parseInt(st.nextToken());
            int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
            if (a + b > n || (a == 0) != (b == 0)) { sb.append("NO\n"); continue; }
            int ties = n - a - b, k = a + b;
            int[] second = new int[n];
            for (int i = 0; i < ties; i++) second[i] = i + 1;
            for (int i = 0; i < k; i++) second[ties + i] = ties + 1 + (i + a) % k;
            sb.append("YES\n");
            for (int i = 1; i <= n; i++) sb.append(i).append(i == n ? '\n' : ' ');
            for (int i = 0; i < n; i++) sb.append(second[i]).append(i == n - 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'Each order is written once.',
        gain: 'A rotation gives an exact number of wins, so no search is needed.',
      },
    ],
    edgeCases: ['a = b = 0: all rounds are ties, which is fine.', 'a = n, b = 0 is NO: one player cannot win every decided round.', 'Any valid pair of orders is accepted.'],
    related: ['cses-1070', 'cses-3311', '/t/greedy'],
  },
  {
    id: 'cses-3419',
    gist: 'Fill an n × n grid so that each cell holds the smallest non-negative number missing from the cells to its left and the cells above it. Print the grid.',
    example: 'n = 5 → first rows 0 1 2 3 4 / 1 0 3 2 5',
    intuition:
      'Fill a few rows by hand and look for a rule. Row 0 is 0, 1, 2, …; column 0 too. The diagonal is all 0. The 2 × 2 corner is 0 1 / 1 0, and the 4 × 4 corner is made of copies of it shifted by 2. That is exactly the pattern of i XOR j. It works because, among the values i XOR y for y < j together with x XOR j for x < i, every value smaller than i XOR j appears and i XOR j itself never does. So each cell is simply i XOR j.',
    pattern: { name: 'Find the pattern, then prove it', signals: ['Grid defined by a mex rule', 'Self-similar blocks of size 2^k', 'XOR of the coordinates'] },
    dryRun: {
      input: 'n = 5',
      steps: [
        { note: 'Cell (1,1): left has 1, above has 1 → mex 0 = 1 XOR 1.', state: '' },
        { note: 'Cell (1,2): left has 1, 0; above has 2 → mex 3 = 1 XOR 2.', state: '' },
        { note: 'Cell (2,4): mex 6 = 2 XOR 4.', state: 'grid of i XOR j' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compute each mex directly',
        idea: 'For each cell, mark the values to the left and above, then find the first unmarked.',
        code: java`
int[][] grid(int n) {
    int[][] g = new int[n][n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            boolean[] seen = new boolean[2 * n + 1];
            for (int k = 0; k < j; k++) seen[g[i][k]] = true;
            for (int k = 0; k < i; k++) seen[g[k][j]] = true;
            int v = 0;
            while (seen[v]) v++;
            g[i][j] = v;
        }
    return g;
}`,
        tc: 'O(n³)',
        sc: 'O(n²)',
        why: 'Fine for n = 100, but it hides the structure.',
      },
      {
        level: 'optimal',
        name: 'Each cell is i XOR j',
        idea: 'Print i ^ j.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) sb.append(i ^ j).append(j == n - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(1) besides output',
        why: 'One operation per cell.',
        gain: 'Spotting the XOR pattern removes the mex search entirely.',
      },
    ],
    edgeCases: ['n = 1 prints 0.', 'Values can exceed n − 1 (up to about 2n), so do not cap them.', 'Use the brute force to check the pattern on small n before trusting it.'],
    related: ['cses-2205', 'cses-1071', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3217',
    gist: 'On an n × n board (n from 4 to 1000), print for every square the fewest knight moves to reach the top-left corner.',
    example: 'n = 8 → first row 0 3 2 3 2 3 4 5',
    intuition:
      'Knight moves are reversible, so “moves from a square to the corner” equals “moves from the corner to that square”. Every move costs 1, so one breadth-first search from the corner gives the shortest distance to every square at once. BFS visits squares in order of distance, so the first time a square is reached is its answer.',
    pattern: { name: 'BFS from one source to every cell', signals: ['Fewest moves, all moves cost 1', 'Distance to one target from everywhere', 'Reverse the direction and search once'] },
    dryRun: {
      input: 'n = 8',
      steps: [
        { note: 'Distance 0: (0,0). Distance 1: (1,2), (2,1).', state: '' },
        { note: 'Distance 2: squares like (0,2), (2,0), (2,4), (4,2), (3,3).', state: '' },
        { note: 'Continue until every square has a distance.', state: 'grid printed' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every square',
        idea: 'Run a separate search from each square to the corner.',
        code: java`
int dist(int n, int sr, int sc) {
    int[][] d = new int[n][n];
    for (int[] row : d) java.util.Arrays.fill(row, -1);
    java.util.ArrayDeque<int[]> q = new java.util.ArrayDeque<>();
    d[sr][sc] = 0;
    q.add(new int[] { sr, sc });
    int[] dr = { 1, 2, 2, 1, -1, -2, -2, -1 }, dc = { 2, 1, -1, -2, -2, -1, 1, 2 };
    while (!q.isEmpty()) {
        int[] p = q.poll();
        if (p[0] == 0 && p[1] == 0) return d[0][0];
        for (int k = 0; k < 8; k++) {
            int r = p[0] + dr[k], c = p[1] + dc[k];
            if (r >= 0 && c >= 0 && r < n && c < n && d[r][c] < 0) { d[r][c] = d[p[0]][p[1]] + 1; q.add(new int[] { r, c }); }
        }
    }
    return -1;
}`,
        tc: 'O(n⁴)',
        sc: 'O(n²)',
        why: '10^12 steps for n = 1000.',
      },
      {
        level: 'optimal',
        name: 'One BFS from the corner',
        idea: 'Distances from (0, 0) are the answers because moves are reversible.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        int[] dist = new int[n * n];
        java.util.Arrays.fill(dist, -1);
        int[] queue = new int[n * n];
        int head = 0, tail = 0;
        dist[0] = 0;
        queue[tail++] = 0;
        int[] dr = { 1, 2, 2, 1, -1, -2, -2, -1 }, dc = { 2, 1, -1, -2, -2, -1, 1, 2 };
        while (head < tail) {
            int cell = queue[head++], r = cell / n, c = cell % n;
            for (int k = 0; k < 8; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
                int next = nr * n + nc;
                if (dist[next] < 0) { dist[next] = dist[cell] + 1; queue[tail++] = next; }
            }
        }
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++) sb.append(dist[r * n + c]).append(c == n - 1 ? '\n' : ' ');
        System.out.print(sb);
    }
}`,
        tc: 'O(n²)',
        sc: 'O(n²)',
        why: 'Each square is visited once with 8 neighbours.',
        gain: 'One search answers every square instead of one search per square.',
      },
    ],
    edgeCases: ['For n ≥ 4 every square is reachable.', 'Store cells as one int (r · n + c) to keep the queue small.', 'The corner itself prints 0.'],
    related: ['cses-1192', 'cses-1194', '/t/graphs'],
  },
  {
    id: 'cses-3311',
    gist: 'An n × m grid holds letters A to D. Give every cell a different letter from its current one so that no two side-by-side cells match, or print IMPOSSIBLE.',
    example: 'AAAA / BBBB / CCDD → a valid grid such as BCBC / CACA / ADAC',
    intuition:
      'Colour the board like a chessboard. Neighbouring cells always have different colours. Let black cells use only A or B, and white cells only C or D. Then two neighbours can never match, because they draw from different pairs. Each cell has two allowed letters and must avoid only its old one, so one of the two always works. That means the answer is never IMPOSSIBLE.',
    pattern: { name: 'Split the choices by a checkerboard', signals: ['Grid colouring with neighbour constraints', 'Two disjoint palettes for the two chessboard colours', 'Each cell avoids one value, and has two options'] },
    dryRun: {
      input: 'AAAA / BBBB / CCDD',
      steps: [
        { note: '(0,0) is black, old A → B. (0,1) is white, old A → C.', state: 'row 0: BCBC' },
        { note: '(1,0) is white, old B → C. (1,1) is black, old B → A.', state: 'row 1: CACA' },
        { note: 'Row 2: black C → A, white C → D, black D → A, white D → C.', state: 'row 2: ADAC' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Backtracking cell by cell',
        idea: 'Try each allowed letter for each cell in order, undo on a clash.',
        code: java`
boolean solve(char[][] g, char[][] out, int pos) {
    int n = g.length, m = g[0].length;
    if (pos == n * m) return true;
    int r = pos / m, c = pos % m;
    for (char ch = 'A'; ch <= 'D'; ch++) {
        if (ch == g[r][c]) continue;
        if (r > 0 && out[r - 1][c] == ch) continue;
        if (c > 0 && out[r][c - 1] == ch) continue;
        out[r][c] = ch;
        if (solve(g, out, pos + 1)) return true;
    }
    return false;
}`,
        tc: 'Exponential in the worst case',
        sc: 'O(n · m)',
        why: 'It works, but it hides why an answer always exists.',
      },
      {
        level: 'optimal',
        name: 'Checkerboard palettes',
        idea: 'Black cells pick A or B, white cells C or D, avoiding the old letter.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < n; r++) {
            String row = br.readLine();
            for (int c = 0; c < m; c++) {
                char old = row.charAt(c);
                char first = (r + c) % 2 == 0 ? 'A' : 'C';
                sb.append(old == first ? (char) (first + 1) : first);
            }
            sb.append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m) for output',
        why: 'One decision per cell.',
        gain: 'Separating the palettes removes every clash between neighbours, so no search is needed.',
      },
    ],
    edgeCases: ['A 1 × 1 grid works: just change the letter.', 'IMPOSSIBLE never happens with four letters.', 'Any valid grid is accepted, so the output may differ from the sample.'],
    related: ['cses-3399', 'cses-1192', '/t/greedy'],
  },
  {
    id: 'cses-2431',
    gist: 'Write 1, 2, 3, … one after another with no gaps: 123456789101112… For up to 1000 queries k (up to 10^18), print the digit at position k.',
    example: 'k = 7 → 7, k = 19 → 4, k = 12 → 1',
    intuition:
      'Count digits by blocks. There are 9 one-digit numbers (9 digits), 90 two-digit numbers (180 digits), 900 three-digit numbers (2700 digits), and so on. Subtract block sizes from k until k falls inside a block of d-digit numbers. Then the number is 10^(d−1) + (k − 1) / d, and the digit is at index (k − 1) mod d inside it.',
    pattern: { name: 'Skip whole blocks, then index inside one', signals: ['Position in a huge implicit sequence', 'Blocks with a closed-form size', 'Division gives the item, the remainder gives the offset'] },
    dryRun: {
      input: 'k = 19',
      steps: [
        { note: 'Skip 9 one-digit numbers: k = 10 in the two-digit block.', state: 'd = 2' },
        { note: 'Number = 10 + (10 − 1) / 2 = 14, index (10 − 1) mod 2 = 1.', state: '14' },
        { note: 'Digit 1 of 14 is 4.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Build the string',
        idea: 'Append numbers until the string is long enough.',
        code: java`
char digit(long k) {
    StringBuilder sb = new StringBuilder();
    for (long v = 1; sb.length() < k; v++) sb.append(v);
    return sb.charAt((int) (k - 1));
}`,
        tc: 'O(k)',
        sc: 'O(k)',
        why: 'k up to 10^18 is impossible.',
      },
      {
        level: 'optimal',
        name: 'Subtract block sizes',
        idea: 'Blocks hold 9 · 10^(d−1) · d digits.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long k = Long.parseLong(br.readLine().trim());
            long count = 9, start = 1;
            int d = 1;
            while (k > count * d) {
                k -= count * d;
                d++;
                count *= 10;
                start *= 10;
            }
            long number = start + (k - 1) / d;
            sb.append(Long.toString(number).charAt((int) ((k - 1) % d))).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(18) per query',
        sc: 'O(1)',
        why: 'At most 18 blocks to skip.',
        gain: 'Whole blocks are skipped with arithmetic instead of writing them out.',
      },
    ],
    edgeCases: ['count · d stays below 2 · 10^18 before k runs out, so long does not overflow.', 'k − 1 makes the index 0-based.', 'k = 10 is the 1 of 10.'],
    related: ['cses-1071', 'cses-1618', '/t/binary-search'],
  },
  {
    id: 'cses-1743',
    gist: 'Rearrange a string of capital letters (length up to 10^6) so no two neighbours are equal, choosing the smallest such string; print −1 if impossible.',
    example: 'HATTIVATTI → AHATITITVT',
    intuition:
      'Build the answer left to right, trying letters from A upwards, and take the first letter that still leaves a solvable rest. When is the rest solvable? With r letters left and the most common one appearing M times, you need M ≤ ⌈r / 2⌉. If r is odd and M = (r + 1) / 2, that letter must take every other spot starting right now, so it must not be the letter you just placed. Checking this for a candidate costs O(26), and usually the first or second candidate works.',
    pattern: { name: 'Greedy with a feasibility check', signals: ['Lexicographically smallest arrangement', 'Try the smallest choice that keeps a solution possible', 'A counting test decides feasibility'] },
    dryRun: {
      input: 'HATTIVATTI (A2 H1 I2 T4 V1)',
      steps: [
        { note: 'Place A: 9 left, max T = 4 ≤ 5. OK.', state: 'A' },
        { note: 'Can’t place A again; H: 8 left, T = 4 ≤ 4. OK.', state: 'AH' },
        { note: 'Continue: A, T, I, T, I, T, V, T.', state: 'AHATITITVT' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try permutations in sorted order',
        idea: 'Generate distinct permutations in order and stop at the first valid one.',
        code: java`
String smallest(char[] s) {
    java.util.Arrays.sort(s);
    do {
        boolean ok = true;
        for (int i = 1; i < s.length && ok; i++) ok = s[i] != s[i - 1];
        if (ok) return new String(s);
    } while (nextPermutation(s));
    return "-1";
}`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only for very short strings.',
      },
      {
        level: 'optimal',
        name: 'Greedy letter by letter with a count check',
        idea: 'Place the smallest letter ≠ previous whose removal keeps max ≤ ⌈r / 2⌉ and the odd-case rule.',
        code: java`
import java.io.*;

public class Main {
    static int[] cnt = new int[26];

    static boolean feasible(int placed, int remaining) {
        int max = 0;
        for (int c = 0; c < 26; c++) max = Math.max(max, cnt[c]);
        if (max > (remaining + 1) / 2) return false;
        return !(remaining % 2 == 1 && cnt[placed] == (remaining + 1) / 2);
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        for (int i = 0; i < n; i++) cnt[s.charAt(i) - 'A']++;
        int max = 0;
        for (int c = 0; c < 26; c++) max = Math.max(max, cnt[c]);
        if (max > (n + 1) / 2) { System.out.println(-1); return; }
        StringBuilder sb = new StringBuilder(n);
        int prev = -1;
        for (int pos = 0; pos < n; pos++) {
            for (int c = 0; c < 26; c++) {
                if (c == prev || cnt[c] == 0) continue;
                cnt[c]--;
                if (feasible(c, n - pos - 1)) { sb.append((char) ('A' + c)); prev = c; break; }
                cnt[c]++;
            }
        }
        System.out.println(sb);
    }
}`,
        tc: 'O(26² · n) worst case, about 26 · n in practice',
        sc: 'O(n)',
        why: 'Each position tries a few letters, each check is O(26).',
        gain: 'A counting test replaces exploring arrangements.',
      },
    ],
    edgeCases: ['A single letter string is its own answer.', 'If any letter appears more than ⌈n / 2⌉ times, print −1 at once.', 'With r even, the most common letter may equal the one just placed; it can start at the next-but-one spot.'],
    related: ['cses-1755', 'cses-1622', '/t/greedy'],
  },
  {
    id: 'cses-1625',
    gist: 'Count the paths on a 7 × 7 grid that start at the top-left, end at the bottom-left, visit every square exactly once (48 moves), and match a 48-character pattern of D, U, L, R and ? wildcards.',
    example: '??????R??????U??????????????????????????LD????D? → 201',
    intuition:
      'This is backtracking, and the whole job is cutting dead branches early. Two cuts do almost all the work. First, if you reach the bottom-left square before step 48, stop: the path must end there. Second, if the path hits a wall or visited square straight ahead while the squares to its left and right are both free, the unvisited area has been split in two, and no single path can cover both halves, so stop. Put a border of visited cells around the grid so every check is a simple lookup.',
    pattern: { name: 'Backtracking with pruning', signals: ['Count Hamiltonian-style paths on a tiny grid', 'Search space is huge without cuts', 'Detect a split of the free area and give up early'] },
    dryRun: {
      input: 'a path that walks down column 0 at the start',
      steps: [
        { note: 'Reaching (6,0) after 6 steps: not step 48, so cut.', state: 'cut' },
        { note: 'If the squares above and below are taken but the squares left and right are free, the free area is split in two: cut.', state: 'cut' },
        { note: 'Only paths that keep the free area connected survive to step 48.', state: '201 for the sample' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain depth-first search',
        idea: 'Try every move allowed by the pattern, with no pruning.',
        code: java`
long dfs(int r, int c, int step) {
    if (r == 7 && c == 1) return step == 48 ? 1 : 0;
    if (step == 48) return 0;
    vis[r][c] = true;
    long total = 0;
    for (int k = 0; k < 4; k++) {
        if (pat[step] != '?' && pat[step] != dirs[k]) continue;
        int nr = r + dr[k], nc = c + dc[k];
        if (!vis[nr][nc]) total += dfs(nr, nc, step + 1);
    }
    vis[r][c] = false;
    return total;
}`,
        tc: 'Billions of states for an all-? pattern',
        sc: 'O(49)',
        why: 'Correct but far too slow without cuts.',
      },
      {
        level: 'optimal',
        name: 'DFS with the early-end and split cuts',
        idea: 'Stop at the target before step 48; stop when the free area splits left and right or up and down.',
        code: java`
import java.io.*;

public class Main {
    static boolean[][] vis = new boolean[9][9];
    static char[] pat;
    static int count = 0;
    static final int[] dr = { 1, -1, 0, 0 }, dc = { 0, 0, -1, 1 };
    static final char[] dirs = { 'D', 'U', 'L', 'R' };

    static void dfs(int r, int c, int step) {
        if (r == 7 && c == 1) {
            if (step == 48) count++;
            return;
        }
        if (step == 48) return;
        if (vis[r - 1][c] && vis[r + 1][c] && !vis[r][c - 1] && !vis[r][c + 1]) return;
        if (vis[r][c - 1] && vis[r][c + 1] && !vis[r - 1][c] && !vis[r + 1][c]) return;
        vis[r][c] = true;
        char want = pat[step];
        for (int k = 0; k < 4; k++) {
            if (want != '?' && want != dirs[k]) continue;
            int nr = r + dr[k], nc = c + dc[k];
            if (!vis[nr][nc]) dfs(nr, nc, step + 1);
        }
        vis[r][c] = false;
    }

    public static void main(String[] args) throws IOException {
        pat = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        for (int i = 0; i < 9; i++) {
            vis[0][i] = vis[8][i] = vis[i][0] = vis[i][8] = true;
        }
        dfs(1, 1, 0);
        System.out.println(count);
    }
}`,
        tc: 'Exponential, but small enough with the cuts',
        sc: 'O(49)',
        why: 'The all-? case runs in well under a second in Java.',
        gain: 'The split cut throws away whole families of paths that could never cover the grid.',
      },
    ],
    edgeCases: ['The border of visited cells means no bounds checks are needed.', 'Check the target square before the split cuts, so the finishing step is counted.', 'A fixed letter in the pattern narrows the search; ? keeps all four moves.'],
    related: ['cses-1624', 'cses-1638', '/t/recursion-backtracking'],
  },
];
