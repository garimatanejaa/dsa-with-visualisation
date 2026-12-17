import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch X. */
export const CO_X: Lesson[] = [
  {
    id: 'lc-number-of-subarrays-with-bounded-maximum',
    gist: 'Count the non-empty subarrays whose largest value lies between left and right (inclusive). Here the first line holds n, left and right (n up to 10⁵, values up to 10⁹), and the second the numbers.',
    example: '2 1 4 3, left 2, right 3 → 3 ([2], [2,1], [3]).',
    intuition: 'Count subarrays whose max is at most right, then subtract those whose max is at most left − 1. Counting “all values ≤ bound” is easy: for each end, add the length of the current run of values ≤ bound.',
    pattern: { name: 'Count “at most” twice and subtract', signals: ['Max inside a range', 'Counting subarrays'] },
    dryRun: {
      input: '2 1 4 3, [2, 3]',
      steps: [
        { note: 'Max ≤ 3: runs 1, 2, 0, 1 → 4.', state: '' },
        { note: 'Max ≤ 1: runs 0, 1, 0, 0 → 1. 4 − 1.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every subarray with a running max', idea: 'Extend each start.', code: java`
for (int i = 0; i < n; i++) { int mx = 0; for (int j = i; j < n; j++) { mx = Math.max(mx, a[j]); if (mx >= L && mx <= R) c++; } }`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'atMost(right) − atMost(left − 1)', idea: 'Two linear counts.', code: prog(HEAD, READ, java`
    static int[] a;

    static long atMost(long bound) {
        long total = 0, run = 0;
        for (int x : a) { run = x <= bound ? run + 1 : 0; total += run; }
        return total;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long left = ni(), right = ni();
        a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        System.out.println(atMost(right) - atMost(left - 1));
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'Each subarray counted by its right end.', gain: 'Linear.' },
    ],
    edgeCases: ['All values above right: 0.', 'left = right: subarrays whose max is exactly that value.', 'Counts reach 5·10⁹, so use long.'],
    related: ['lc-count-subarrays-with-fixed-bounds', 'a2z-nice-subarrays', 'a2z-binary-subarrays-sum'],
  },
  {
    id: 'lc-reverse-substrings-between-each-pair-of-parentheses',
    gist: 'A string of lowercase letters has balanced brackets. Reverse the text inside each pair of brackets, innermost first, then remove the brackets. Print the result. Here the input is the string (up to 2000 characters).',
    example: '(abcd) → dcba. (u(love)i) → iloveu. (ed(et(oc))el) → leetcode.',
    intuition: 'Reversing twice cancels out, so each letter’s final direction depends on how many brackets surround it. Pair every bracket with its partner. Walk the string: at a bracket, jump to its partner and flip the walking direction. Letters are printed in the order you meet them.',
    pattern: { name: 'Bracket pairing with jumps (wormholes)', signals: ['Nested reversals', 'Avoid repeated string reversal'] },
    viz: 'stack',
    dryRun: {
      input: '(u(love)i)',
      steps: [
        { note: 'At 0 jump to 9 and walk left: i. At 7 jump to 2 and walk right: l o v e.', state: 'ilove' },
        { note: 'At 7 jump to 2 again and walk left: u. At 0 jump to 9 and walk right off the end.', state: 'iloveu' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Stack of buffers', idea: 'On “)”, reverse the top buffer and append it to the one below.', code: java`
// each close reverses a buffer: O(n) per level`, tc: 'O(n²)', sc: 'O(n)', why: 'Deep nesting reverses the same letters many times.' },
      { level: 'optimal', name: 'Pair brackets, then walk with jumps', idea: 'Each character visited once.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        int[] pair = new int[n];
        ArrayDeque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (s.charAt(i) == '(') st.push(i);
            else if (s.charAt(i) == ')') { int j = st.pop(); pair[i] = j; pair[j] = i; }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0, d = 1; i < n; i += d) {
            char c = s.charAt(i);
            if (c == '(' || c == ')') { i = pair[i]; d = -d; }
            else sb.append(c);
        }
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each position is stepped on at most twice.', gain: 'No repeated reversals.' },
    ],
    edgeCases: ['No brackets: unchanged.', 'Empty brackets “()” vanish.', 'Adjacent groups like (ab)(cd).'],
    related: ['a2z-valid-parentheses', 'a2z-remove-outer-parentheses', 'a2z-reverse-stack'],
  },
  {
    id: 'lc-remove-all-occurrences-of-a-substring',
    gist: 'Keep removing the leftmost occurrence of part from s until none is left. Print what remains (possibly an empty line). Here the input is s and part on two lines (lowercase, s up to 10⁵ and part up to 1000 here).',
    example: 's daabcbaabcbc, part abc → dab. s axxxxyyyyb, part xy → ab.',
    intuition: 'Build the answer character by character like a stack. After each push, check whether the stack now ends with part, and if so pop it. Removals expose earlier text that may form new matches, which the stack handles naturally. Storing a KMP state with every stack entry makes the “ends with part” check O(1).',
    pattern: { name: 'Stack with KMP states', signals: ['Repeated removal that can cascade', 'Pattern matching on a changing string'] },
    dryRun: {
      input: 'daabcbaabcbc, abc',
      steps: [
        { note: 'Push d a a b c: the stack ends with abc, so pop it → da.', state: 'da' },
        { note: 'Push b a a b c → pop → daba. Push b c → pop → dab.', state: 'dab' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'indexOf and cut', idea: 'Find, remove, repeat.', code: java`
while ((i = s.indexOf(p)) >= 0) s = s.substring(0, i) + s.substring(i + p.length());`, tc: 'O(n² / m · m)', sc: 'O(n)', why: 'Each removal copies the string.' },
      { level: 'better', name: 'Stack and compare the tail', idea: 'After a push, compare the last m characters.', code: java`
// O(m) check after each push`, tc: 'O(n · m)', sc: 'O(n)', why: 'Fine for short parts.', gain: 'No copying.' },
      { level: 'optimal', name: 'Stack with KMP states', idea: 'state[top] = matched length after that character.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), p = br.readLine().trim();
        int m = p.length();
        int[] fail = new int[m];
        for (int i = 1, k = 0; i < m; i++) {
            while (k > 0 && p.charAt(i) != p.charAt(k)) k = fail[k - 1];
            if (p.charAt(i) == p.charAt(k)) k++;
            fail[i] = k;
        }
        char[] st = new char[s.length()];
        int[] state = new int[s.length() + 1];
        int top = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            int k = state[top];
            while (k > 0 && c != p.charAt(k)) k = fail[k - 1];
            if (c == p.charAt(k)) k++;
            st[top++] = c;
            state[top] = k;
            if (k == m) top -= m;            // the state below is already stored
        }
        System.out.println(new String(st, 0, top));
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'KMP steps are amortised over pushes.', gain: 'No re-comparison of the tail.' },
    ],
    edgeCases: ['Everything removed: empty line.', 'part longer than s: unchanged.', 'Cascades like “aabcbc” with “abc”.'],
    related: ['a2z-kmp', 'a2z-remove-k-digits', 'a2z-valid-parentheses'],
  },
  {
    id: 'lc-buildings-with-an-ocean-view',
    gist: 'Buildings stand in a line with the ocean to the right. A building can see the ocean if every building to its right is strictly shorter. Print the indices of those buildings in increasing order. Here the first line holds n (up to 10⁵) and the second the heights (up to 10⁹).',
    example: '4 2 3 1 → 0 2 3. 4 3 2 1 → 0 1 2 3. 1 3 2 4 → 3.',
    intuition: 'Walk from the right and keep the tallest height seen so far. A building sees the ocean exactly when it is taller than that maximum. Collect indices, then reverse.',
    pattern: { name: 'Leaders from the right', signals: ['Taller than everything after it', 'One direction only'] },
    dryRun: {
      input: '4 2 3 1',
      steps: [
        { note: 'Right to left: 1 (max 0) yes, 3 yes, 2 no, 4 yes.', state: '' },
        { note: 'Reverse: 0 2 3.', state: '0 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check everything to the right', idea: 'For each building scan right.', code: java`
for (int i = 0; i < n; i++) { boolean ok = true; for (int j = i + 1; j < n; j++) if (h[j] >= h[i]) ok = false; }`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Running maximum from the right', idea: 'One pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = ni();
        int[] keep = new int[n];
        int cnt = 0, max = 0;
        for (int i = n - 1; i >= 0; i--) if (h[i] > max) { keep[cnt++] = i; max = h[i]; }
        StringBuilder sb = new StringBuilder();
        for (int i = cnt - 1; i >= 0; i--) sb.append(i < cnt - 1 ? " " : "").append(keep[i]);
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One comparison per building.', gain: 'Linear.' },
    ],
    edgeCases: ['The last building always sees the ocean.', 'Equal heights block: strictly shorter is required.', 'Decreasing heights: all of them.'],
    related: ['a2z-leaders', 'a2z-next-greater-element', 'lc-the-employee-that-worked-on-the-longest-task'],
  },
  {
    id: 'lc-possible-bipartition',
    gist: 'People 1..n must be split into two groups so that no two people who dislike each other are in the same group. Print true if possible, else false. Here the first line holds n and m (n up to 2000, m up to 10⁴), then m lines “a b”.',
    example: 'n 4, dislikes 1-2 1-3 2-4 → true. n 3, dislikes 1-2 1-3 2-3 → false.',
    intuition: 'Draw a graph with an edge for each dislike. The split works exactly when the graph is two-colourable, which fails only with an odd cycle. BFS each component, giving neighbours the opposite colour, and stop at a clash.',
    pattern: { name: 'Bipartite check by BFS colouring', signals: ['Split into two groups', 'Pairs that must be apart'] },
    viz: 'graph',
    dryRun: {
      input: 'n 3, triangle',
      steps: [
        { note: '1 gets A, 2 and 3 get B.', state: '' },
        { note: 'Edge 2-3 joins two B people.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every split', idea: '2ⁿ assignments.', code: java`
// 2^n masks`, tc: 'O(2ⁿ · m)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'BFS colouring', idea: 'Every component on its own.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        List<Integer>[] g = new List[n + 1];
        for (int i = 1; i <= n; i++) g[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) { int a = ni(), b = ni(); g[a].add(b); g[b].add(a); }
        int[] col = new int[n + 1];
        int[] q = new int[n];
        boolean ok = true;
        for (int s = 1; s <= n && ok; s++) {
            if (col[s] != 0) continue;
            int h = 0, t = 0;
            q[t++] = s; col[s] = 1;
            while (h < t && ok) {
                int u = q[h++];
                for (int v : g[u]) {
                    if (col[v] == 0) { col[v] = -col[u]; q[t++] = v; }
                    else if (col[v] == col[u]) { ok = false; break; }
                }
            }
        }
        System.out.println(ok);
    }
}`), tc: 'O(n + m)', sc: 'O(n + m)', why: 'Each edge checked twice.', gain: 'Linear.' },
    ],
    edgeCases: ['No dislikes: true.', 'Several separate components.', 'Any odd cycle makes it false.'],
    related: ['a2z-bipartite', 'a2z-m-coloring', 'a2z-graph-bfs'],
  },
  {
    id: 'lc-utf-8-validation',
    gist: 'Each number is one byte (only its lowest 8 bits count). Print true if the bytes form valid UTF-8, else false. A character is 1 byte starting with 0, or 2 to 4 bytes where the first starts with that many 1s followed by a 0 and each later byte starts with 10. Here the first line holds n (up to 2·10⁴) and the second the numbers (0 to 255).',
    example: '197 130 1 → true. 235 140 4 → false.',
    intuition: 'Read the bytes left to right with a counter of continuation bytes still owed. When nothing is owed, the byte’s leading 1s say how long the character is (0 → 1 byte, 110 → 2, 1110 → 3, 11110 → 4; anything else is invalid). When something is owed, the byte must start with 10.',
    pattern: { name: 'Bit masks with a small state machine', signals: ['Variable-length encoding', 'Check prefixes of bytes'] },
    dryRun: {
      input: '235 140 4',
      steps: [
        { note: '235 = 11101011: starts 1110, owes 2.', state: '' },
        { note: '140 = 10001100 ok, owes 1. 4 = 00000100 is not 10xxxxxx.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Convert to bit strings', idea: 'Use string prefixes like “110”.', code: java`
String b = String.format("%8s", Integer.toBinaryString(x & 255)).replace(' ', '0');`, tc: 'O(n)', sc: 'O(n)', why: 'Works but builds strings for every byte.' },
      { level: 'optimal', name: 'Masks and a counter', idea: 'Compare top bits with shifts.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int owed = 0;
        boolean ok = true;
        for (int i = 0; i < n; i++) {
            int b = ni() & 0xFF;
            if (!ok) continue;
            if (owed == 0) {
                if (b >> 7 == 0) owed = 0;
                else if (b >> 5 == 0b110) owed = 1;
                else if (b >> 4 == 0b1110) owed = 2;
                else if (b >> 3 == 0b11110) owed = 3;
                else ok = false;
            } else {
                if (b >> 6 != 0b10) ok = false;
                else owed--;
            }
        }
        System.out.println(ok && owed == 0);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Constant bit checks per byte.', gain: 'No strings.' },
    ],
    edgeCases: ['A lone continuation byte (10xxxxxx) at the start: false.', 'A character cut off at the end: false.', 'Bytes starting with 11111: false.'],
    related: ['a2z-ith-bit', 'a2z-count-set-bits', 'a2z-odd-even-bit'],
  },
  {
    id: 'lc-diagonal-traverse',
    gist: 'Print all elements of an r × c matrix in diagonal zigzag order: start at the top-left and move up-right along the first diagonal, then down-left along the next, alternating. Here the first line holds r and c (r × c up to 10⁴), then the rows.',
    example: '1 2 3 / 4 5 6 / 7 8 9 → 1 2 4 7 5 3 6 8 9.',
    intuition: 'Cells on one diagonal share the same i + j. Go through d = 0 .. r + c − 2. For even d, walk the diagonal from bottom-left to top-right (row decreasing); for odd d, from top-right to bottom-left. The valid rows for diagonal d run from max(0, d − c + 1) to min(d, r − 1).',
    pattern: { name: 'Group cells by i + j', signals: ['Diagonal order', 'Alternating direction'] },
    dryRun: {
      input: '3 × 3',
      steps: [
        { note: 'd0: 1. d1 (down): 2 4. d2 (up): 7 5 3.', state: '' },
        { note: 'd3: 6 8. d4: 9.', state: '1 2 4 7 5 3 6 8 9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect each diagonal and reverse half', idea: 'Lists per diagonal, reverse the even ones.', code: java`
List<Integer>[] diag = new List[r + c - 1]; // fill by i + j, reverse when d is even`, tc: 'O(r · c)', sc: 'O(r · c)', why: 'Extra lists for every diagonal.' },
      { level: 'optimal', name: 'Index arithmetic per diagonal', idea: 'Walk each diagonal in the right direction directly.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni();
        int[][] m = new int[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) m[i][j] = ni();
        StringBuilder sb = new StringBuilder();
        for (int d = 0; d <= r + c - 2; d++) {
            int lo = Math.max(0, d - c + 1), hi = Math.min(d, r - 1);
            if (d % 2 == 0) for (int i = hi; i >= lo; i--) sb.append(sb.length() > 0 ? " " : "").append(m[i][d - i]);
            else for (int i = lo; i <= hi; i++) sb.append(sb.length() > 0 ? " " : "").append(m[i][d - i]);
        }
        System.out.println(sb);
    }
}`), tc: 'O(r · c)', sc: 'O(1) extra', why: 'Each cell printed once.', gain: 'No extra lists.' },
    ],
    edgeCases: ['One row or one column: plain order.', 'Wide versus tall matrices change the row bounds.', 'Negative values print as they are.'],
    related: ['a2z-spiral-matrix', 'a2z-rotate-image', 'lc-binary-tree-vertical-order-traversal'],
  },
  {
    id: 'lc-equal-row-and-column-pairs',
    gist: 'In an n × n grid, count the pairs (row i, column j) where row i, read left to right, is exactly the same as column j, read top to bottom. Here the first line holds n (up to 200), then the rows (values up to 10⁵).',
    example: '3 2 1 / 1 7 6 / 2 7 7 → 1. 3 1 2 2 / 1 4 4 5 / 2 4 2 2 / 2 4 2 2 → 3.',
    intuition: 'Turn each row into a key (its values joined) and count how often each key appears. Then build the key of each column and add the count of that key among rows.',
    pattern: { name: 'Hash rows, look up columns', signals: ['Compare whole rows with whole columns', 'Count equal pairs'] },
    dryRun: {
      input: 'the first example',
      steps: [
        { note: 'Row keys: 3,2,1 / 1,7,6 / 2,7,7.', state: '' },
        { note: 'Column 2 is 2,7,7, which matches row 2 once.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare every row with every column', idea: 'n² pairs, n checks each.', code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) { boolean eq = true; for (int k = 0; k < n; k++) if (g[i][k] != g[k][j]) { eq = false; break; } if (eq) c++; }`, tc: 'O(n³)', sc: 'O(1)', why: '8·10⁶ steps here, fine but cubic.' },
      { level: 'optimal', name: 'Hash map of row keys', idea: 'n keys built once each way.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] g = new int[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) g[i][j] = ni();
        HashMap<String, Integer> rows = new HashMap<>();
        for (int i = 0; i < n; i++) rows.merge(Arrays.toString(g[i]), 1, Integer::sum);
        long pairs = 0;
        int[] col = new int[n];
        for (int j = 0; j < n; j++) {
            for (int i = 0; i < n; i++) col[i] = g[i][j];
            pairs += rows.getOrDefault(Arrays.toString(col), 0);
        }
        System.out.println(pairs);
    }
}`), tc: 'O(n²)', sc: 'O(n²)', why: 'Each cell goes into two keys.', gain: 'From cubic to quadratic.' },
    ],
    edgeCases: ['Duplicate rows count once per copy.', 'Use a separator in keys so 1,23 differs from 12,3.', 'Symmetric matrix: every row matches its own column.'],
    related: ['a2z-rotate-image', 'a2z-set-matrix-zeroes', 'lc-group-anagrams'],
  },
];
