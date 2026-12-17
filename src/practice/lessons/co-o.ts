import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch O. */
export const CO_O: Lesson[] = [
  {
    id: 'lc-flatten-2d-vector',
    gist: 'Build an iterator over a 2D list of integers (rows may be empty) with next(), which returns the next number in row order, and hasNext(). Here the first line holds r, then r lines “len v1 … vlen”, then q and q operations, each “next” or “hasNext”. next is only called when a number remains.',
    example: 'rows [1,2] [3] [4], next next next hasNext hasNext next hasNext → 1 2 3 true true 4 false.',
    intuition: 'Keep two indices, row and column, and never copy the data. Before answering either call, skip forward past empty rows and finished rows. Then hasNext is “row < rows” and next returns the current cell and moves the column on.',
    pattern: { name: 'Lazy iterator with an advance step', signals: ['Iterator over nested data', 'Empty inner lists'] },
    dryRun: {
      input: '[[1,2],[],[3]]',
      steps: [
        { note: 'next → 1, next → 2; column passes the end of row 0.', state: '' },
        { note: 'Advance skips row 0 and the empty row 1; next → 3.', state: '' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Flatten up front', idea: 'Copy everything into one list.', code: java`
List<Integer> flat = new ArrayList<>(); for (int[] r : rows) for (int x : r) flat.add(x);`, tc: 'O(total) to build, O(1) per call', sc: 'O(total)', why: 'Extra copy of all the data, which interviewers usually rule out.' },
      { level: 'optimal', name: 'Two pointers with advance()', idea: 'Skip empty rows only when asked.', code: prog(HEAD, READ, java`
    static int[][] v;
    static int row = 0, col = 0;

    static void advance() {
        while (row < v.length && col == v[row].length) { row++; col = 0; }
    }

    public static void main(String[] args) throws IOException {
        int r = ni();
        v = new int[r][];
        for (int i = 0; i < r; i++) { v[i] = new int[ni()]; for (int j = 0; j < v[i].length; j++) v[i][j] = ni(); }
        int q = ni();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String op = nextWord();
            advance();
            if (op.equals("next")) out.append(v[row][col++]).append('\n');
            else out.append(row < v.length).append('\n');
        }
        System.out.print(out);
    }

    static String nextWord() throws IOException {               // reads a word with the same stream as ni()
        int c = in.read();
        while (c <= ' ') c = in.read();
        StringBuilder sb = new StringBuilder();
        while (c > ' ') { sb.append((char) c); c = in.read(); }
        return sb.toString();
    }
}`), tc: 'O(1) amortised per call', sc: 'O(1) extra', why: 'Each row is skipped once in total.', gain: 'No copy of the data.' },
    ],
    edgeCases: ['All rows empty: hasNext is false at once.', 'Empty rows between and at the end.', 'Calling hasNext many times in a row must not move anything.'],
    related: ['lc-nested-list-weight-sum', 'a2z-bst-iterator', 'a2z-merge-sorted-arrays'],
  },
  {
    id: 'lc-design-snake-game',
    gist: 'A snake game runs on a height × width board. The snake starts at the top-left as one cell. Food appears one piece at a time at given cells, in order. Each move (U, D, L, R) shifts the head; eating food adds one to the score and the length. Print the score after each move, or −1 when the snake leaves the board or runs into its own body (the cell the tail is just leaving is free). Here the first line holds width and height, then k and k lines “row col” of food, then q and q moves on one line. No moves follow a −1.',
    example: 'width 3, height 2, food (1,2) (0,1), moves R D R U L U → 0 0 1 1 2 −1.',
    intuition: 'Keep the body in a deque (head at the front) and a set of occupied cells for O(1) collision checks. On a move, compute the new head. If it is food, grow: keep the tail. Otherwise remove the tail first, then check the new head against the set; that order is what makes moving into the old tail cell legal.',
    pattern: { name: 'Deque plus hash set simulation', signals: ['Body that moves like a queue', 'Fast “is this cell taken”'] },
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'R to (0,1); D to (1,1).', state: '0 0' },
        { note: 'R to (1,2): food, length 2, score 1. U to (0,2). L to (0,1): food, score 2.', state: '1 1 2' },
        { note: 'U leaves the board.', state: '−1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan the body list', idea: 'Check every body cell for a collision.', code: java`
for (int[] b : body) if (b[0] == r && b[1] == c) return -1;`, tc: 'O(length) per move', sc: 'O(length)', why: 'Slow once the snake is long.' },
      { level: 'optimal', name: 'Deque and a set of cell ids', idea: 'Cell id = row × width + col.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int w = ni(), h = ni(), k = ni();
        int[][] food = new int[k][2];
        for (int i = 0; i < k; i++) { food[i][0] = ni(); food[i][1] = ni(); }
        int q = ni();
        ArrayDeque<Integer> body = new ArrayDeque<>();
        HashSet<Integer> taken = new HashSet<>();
        body.addFirst(0); taken.add(0);
        int fi = 0, score = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int c = in.read();
            while (c <= ' ') c = in.read();
            int head = body.peekFirst(), r = head / w, col = head % w;
            if (c == 'U') r--; else if (c == 'D') r++; else if (c == 'L') col--; else col++;
            if (r < 0 || r >= h || col < 0 || col >= w) { out.append(-1).append('\n'); break; }
            int cell = r * w + col;
            if (fi < k && food[fi][0] == r && food[fi][1] == col) { fi++; score++; }
            else taken.remove(body.pollLast());               // the tail moves first
            if (taken.contains(cell)) { out.append(-1).append('\n'); break; }
            body.addFirst(cell); taken.add(cell);
            out.append(score).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per move', sc: 'O(length + food)', why: 'Each move adds and removes at most one cell.', gain: 'Constant time collision checks.' },
    ],
    edgeCases: ['Moving into the cell the tail just left is fine.', 'Eating food keeps the tail, so that cell stays occupied.', 'A length-2 snake reversing direction bites itself only if it has grown.'],
    related: ['lc-design-hit-counter', 'lc-snakes-and-ladders', 'a2z-rotting-oranges'],
  },
  {
    id: 'lc-find-words-that-can-be-formed-by-characters',
    gist: 'A word is good if it can be spelled with the letters in chars, each letter used at most once per word. Print the total length of all good words. Here the first line holds chars, the second holds n (up to 1000) and the words (each up to 100 lowercase letters).',
    example: 'chars atach, words cat bt hat tree → 6.',
    intuition: 'Count the 26 letters in chars once. For each word, count its letters and compare: it is good when no letter is needed more often than chars has it.',
    pattern: { name: 'Letter counts as a multiset check', signals: ['“Can be built from”', 'Lowercase only'] },
    dryRun: {
      input: 'atach; cat, bt, hat, tree',
      steps: [
        { note: 'chars: a2 c1 h1 t1.', state: '' },
        { note: 'cat and hat fit; bt needs b; tree needs r and e.', state: '3 + 3 = 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remove letters from a list', idea: 'Copy chars and delete each used letter.', code: java`
// list.remove(Character.valueOf(c)) for every letter`, tc: 'O(total · |chars|)', sc: 'O(|chars|)', why: 'Each removal scans the list.' },
      { level: 'optimal', name: 'Two count arrays', idea: 'Compare 26 counts.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String chars = br.readLine().trim();
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int[] have = new int[26];
        for (char c : chars.toCharArray()) have[c - 'a']++;
        long total = 0;
        for (int i = 0; i < n; i++) {
            String w = st.nextToken();
            int[] need = new int[26];
            boolean ok = true;
            for (char c : w.toCharArray()) if (++need[c - 'a'] > have[c - 'a']) { ok = false; break; }
            if (ok) total += w.length();
        }
        System.out.println(total);
    }
}`), tc: 'O(|chars| + total letters)', sc: 'O(26)', why: 'Each letter once.', gain: 'Stops a word at the first letter that runs out.' },
    ],
    edgeCases: ['A letter needed twice but present once.', 'No good words: 0.', 'Words longer than chars can never be good.'],
    related: ['a2z-highest-lowest-frequency', 'a2z-count-frequencies', 'a2z-valid-anagram'],
  },
  {
    id: 'lc-high-five',
    gist: 'Each record is a student id and a score. For every student, the top-five average is the sum of their five highest scores divided by 5 (integer division). Print “id average” for each student in increasing id order. Here the first line holds n (up to 1000), then n lines “id score”; every student has at least five scores.',
    example: '[1,91] [1,92] [2,93] [2,97] [1,60] [2,77] [1,65] [1,87] [1,100] [2,100] [2,76] → 1 87, 2 88.',
    intuition: 'Group scores by id in a sorted map, and keep only each student’s best five with a small min-heap: push each score and pop the smallest once the heap holds six. Then average what is left.',
    pattern: { name: 'Top k per group with a size-k min-heap', signals: ['Best k items per key', 'Output sorted by key'] },
    viz: 'heap',
    dryRun: {
      input: 'student 1: 91 92 60 65 87 100',
      steps: [
        { note: 'Heap keeps 65 87 91 92 100 after dropping 60.', state: '' },
        { note: '435 / 5 = 87.', state: '1 87' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Store all scores and sort', idea: 'Sort each student’s list and take the top five.', code: java`
// Map<Integer, List<Integer>>, sort each list descending`, tc: 'O(n log n)', sc: 'O(n)', why: 'Fine here, but keeps every score.' },
      { level: 'optimal', name: 'TreeMap of min-heaps of size 5', idea: 'O(log 5) per record.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        TreeMap<Integer, PriorityQueue<Integer>> best = new TreeMap<>();
        for (int i = 0; i < n; i++) {
            int id = ni(), score = ni();
            PriorityQueue<Integer> pq = best.computeIfAbsent(id, x -> new PriorityQueue<>());
            pq.add(score);
            if (pq.size() > 5) pq.poll();                    // drop the smallest of six
        }
        StringBuilder out = new StringBuilder();
        for (var e : best.entrySet()) {
            int sum = 0;
            for (int s : e.getValue()) sum += s;
            out.append(e.getKey()).append(' ').append(sum / 5).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(n log s) with s students', sc: 'O(5s)', why: 'Heaps never grow past six.', gain: 'Memory per student is constant.' },
    ],
    edgeCases: ['Exactly five scores: average all of them.', 'Duplicate scores count separately.', 'Integer division rounds down.'],
    related: ['a2z-kth-largest-array', 'a2z-top-k-frequent', 'lc-k-closest-points-to-origin'],
  },
  {
    id: 'lc-minimum-cost-to-move-chips-to-the-same-position',
    gist: 'Chips sit at integer positions. Moving a chip by 2 is free and moving it by 1 costs 1. Print the least cost to gather all chips at one position. Here the first line holds n (up to 100) and the second the positions (up to 10⁹).',
    example: '1 2 3 → 1. 2 2 2 3 3 → 2.',
    intuition: 'Free moves by 2 let every chip reach any position of the same parity at no cost. So only parity matters: gather at an even or an odd spot, paying 1 for each chip of the other parity. The answer is the smaller of the two parity counts.',
    pattern: { name: 'Reduce the state to an invariant (parity)', signals: ['Free moves of size 2', 'Cost only for odd steps'] },
    dryRun: {
      input: '2 2 2 3 3',
      steps: [
        { note: 'Even: 3 chips. Odd: 2 chips.', state: '' },
        { note: 'Move the 2 odd chips by 1 each.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every target position', idea: 'Cost for target t is the number of chips with a different parity from t.', code: java`
for (int t : pos) { int c = 0; for (int p : pos) if ((p - t) % 2 != 0) c++; best = Math.min(best, c); }`, tc: 'O(n²)', sc: 'O(1)', why: 'Each target only depends on its parity.' },
      { level: 'optimal', name: 'Count by parity', idea: 'min(even, odd).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), odd = 0;
        for (int i = 0; i < n; i++) if ((ni() & 1) == 1) odd++;
        System.out.println(Math.min(odd, n - odd));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No targets at all.' },
    ],
    edgeCases: ['All the same parity: 0.', 'One chip: 0.', 'Large positions do not matter.'],
    related: ['a2z-count-set-bits', 'lc-minimum-value-to-get-positive-step-by-step-sum', 'a2z-majority-element'],
  },
  {
    id: 'lc-minimum-value-to-get-positive-step-by-step-sum',
    gist: 'Start with a positive integer startValue and add the numbers of an array one by one. Print the smallest startValue for which the running total never drops below 1. Here the first line holds n (up to 100) and the second the numbers (from −100 to 100).',
    example: '−3 2 −3 4 2 → 5. 1 2 → 1.',
    intuition: 'The running total is startValue plus a prefix sum. Its lowest point is startValue + (lowest prefix sum). That must be at least 1, so startValue = 1 − lowest prefix, but never less than 1.',
    pattern: { name: 'Minimum prefix sum', signals: ['A running total must stay above a floor', 'Choose the starting offset'] },
    viz: 'prefix-sum',
    dryRun: {
      input: '−3 2 −3 4 2',
      steps: [
        { note: 'Prefixes −3 −1 −4 0 2; lowest −4.', state: '' },
        { note: '1 − (−4) = 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try startValue 1, 2, 3, …', idea: 'Simulate each one.', code: java`
for (int s = 1; ; s++) if (works(s)) return s;`, tc: 'O(n · answer)', sc: 'O(1)', why: 'The answer can be 10⁴.' },
      { level: 'optimal', name: 'Track the lowest prefix', idea: 'One pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), sum = 0, low = 0;
        for (int i = 0; i < n; i++) { sum += ni(); low = Math.min(low, sum); }
        System.out.println(1 - low);                       // low <= 0, so this is at least 1
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No simulation.' },
    ],
    edgeCases: ['All positive: 1.', 'Starting the lowest prefix at 0 keeps the answer at least 1.', 'One big negative number.'],
    related: ['lc-dungeon-game', 'a2z-longest-subarray-sum-k', 'a2z-print-max-subarray'],
  },
  {
    id: 'lc-binary-tree-vertical-order-traversal',
    gist: 'Print a binary tree column by column, from the leftmost column to the rightmost. The root is in column 0, a left child is one column left and a right child one column right. Within a column, list nodes from top to bottom, and nodes in the same row and column from left to right. Here the input is the tree in level order with null for missing children; print each column on its own line.',
    example: '3 9 20 null null 15 7 → 9 / 3 15 / 20 / 7.',
    intuition: 'BFS visits nodes top to bottom and, within a row, left to right, which is exactly the order needed inside each column. So run BFS carrying each node’s column and append it to that column’s list. Track the smallest and largest column to print them in order without sorting.',
    pattern: { name: 'BFS with a column index', signals: ['Column-wise output', 'Ties broken by row, then left to right'] },
    viz: 'traversal',
    dryRun: {
      input: '3 9 20 null null 15 7',
      steps: [
        { note: '3 in column 0; 9 in −1; 20 in 1.', state: '' },
        { note: '15 in 0, 7 in 2.', state: '9 | 3 15 | 20 | 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'DFS, then sort by (column, row, visit order)', idea: 'Record each node and sort.', code: java`
// list of (col, row, seq, val), sort`, tc: 'O(n log n)', sc: 'O(n)', why: 'DFS order alone is wrong inside a row, so it needs a sort.' },
      { level: 'optimal', name: 'BFS into column lists', idea: 'Columns range over at most n values.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String line = new BufferedReader(new InputStreamReader(System.in)).readLine();
        String[] t = line == null ? new String[0] : line.trim().split("\\s+");
        if (t.length == 0 || t[0].isEmpty() || t[0].equals("null")) return;
        int n = t.length;
        int[] val = new int[n], left = new int[n], right = new int[n];
        Arrays.fill(left, -1); Arrays.fill(right, -1);
        int cnt = 0;
        int[] q = new int[n];
        int h = 0, tl = 0, idx = 1;
        val[cnt] = Integer.parseInt(t[0]); q[tl++] = cnt++;
        while (h < tl && idx < n) {                      // build the tree from level order
            int u = q[h++];
            if (idx < n && !t[idx].equals("null")) { val[cnt] = Integer.parseInt(t[idx]); left[u] = cnt; q[tl++] = cnt++; }
            idx++;
            if (idx < n && !t[idx].equals("null")) { val[cnt] = Integer.parseInt(t[idx]); right[u] = cnt; q[tl++] = cnt++; }
            idx++;
        }
        HashMap<Integer, List<Integer>> cols = new HashMap<>();
        int[] col = new int[cnt];
        int lo = 0, hi = 0;
        h = 0; tl = 0; q[tl++] = 0;
        while (h < tl) {
            int u = q[h++];
            cols.computeIfAbsent(col[u], x -> new ArrayList<>()).add(val[u]);
            lo = Math.min(lo, col[u]); hi = Math.max(hi, col[u]);
            if (left[u] >= 0) { col[left[u]] = col[u] - 1; q[tl++] = left[u]; }
            if (right[u] >= 0) { col[right[u]] = col[u] + 1; q[tl++] = right[u]; }
        }
        StringBuilder out = new StringBuilder();
        for (int c = lo; c <= hi; c++) {
            List<Integer> l = cols.get(c);
            for (int i = 0; i < l.size(); i++) out.append(i > 0 ? " " : "").append(l.get(i));
            out.append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each node once; columns are contiguous.', gain: 'No sort.' },
    ],
    edgeCases: ['Empty tree: print nothing.', 'Two nodes in the same row and column: left one first.', 'A deep node from the left can land in a column to the right of the root.'],
    related: ['a2z-vertical-order', 'a2z-top-view', 'a2z-bottom-view'],
  },
  {
    id: 'lc-maximum-candies-you-can-get-from-boxes',
    gist: 'There are n boxes. Each is open or locked, holds some candies, some keys (to other boxes) and some other boxes. You start with some boxes. You can open a box you have if it is open or you hold its key; then you take its candies, keys and boxes. Print the most candies you can collect. Here the first line holds n (up to 1000), then the status line (1 open), the candies line, then n lines “k keys…”, then n lines “c boxes…”, then “m initialBoxes…”. Each box is contained in at most one other box.',
    example: 'status 1 0 1 0, candies 7 5 4 100, keys [] [] [1] [], contains [1,2] [3] [] [], initial [0] → 16.',
    intuition: 'Keep three sets: boxes you have, keys you hold, and boxes already opened. Use a queue of boxes ready to open (have it and can open it). Opening a box may unlock a box you already have or hand you a box you can already open; push those onto the queue. It ends when nothing new can be opened.',
    pattern: { name: 'BFS where edges unlock over time', signals: ['Keys and locks', 'Items found inside items'] },
    viz: 'traversal',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Open 0: +7, get boxes 1 and 2. Box 2 is open.', state: '7' },
        { note: 'Open 2: +4, get key 1. Now box 1 opens: +5, get box 3 (locked, no key).', state: '16' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeat full scans', idea: 'Loop over all boxes until no new box opens.', code: java`
while (changed) { changed = false; for (int b = 0; b < n; b++) if (canOpen(b)) { open(b); changed = true; } }`, tc: 'O(n²) scans', sc: 'O(n)', why: 'Each round may open only one box.' },
      { level: 'optimal', name: 'Queue of openable boxes', idea: 'A box enters the queue once, when the last missing condition arrives.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        boolean[] open = new boolean[n], have = new boolean[n], done = new boolean[n];
        int[] candies = new int[n];
        int[][] keys = new int[n][], inside = new int[n][];
        for (int i = 0; i < n; i++) open[i] = ni() == 1;
        for (int i = 0; i < n; i++) candies[i] = ni();
        for (int i = 0; i < n; i++) { keys[i] = new int[ni()]; for (int j = 0; j < keys[i].length; j++) keys[i][j] = ni(); }
        for (int i = 0; i < n; i++) { inside[i] = new int[ni()]; for (int j = 0; j < inside[i].length; j++) inside[i][j] = ni(); }
        ArrayDeque<Integer> q = new ArrayDeque<>();
        int m = ni();
        for (int i = 0; i < m; i++) { int b = ni(); have[b] = true; if (open[b]) { done[b] = true; q.add(b); } }
        long total = 0;
        while (!q.isEmpty()) {
            int b = q.poll();
            total += candies[b];
            for (int k : keys[b]) {
                open[k] = true;                                // a key works like the box being open
                if (have[k] && !done[k]) { done[k] = true; q.add(k); }
            }
            for (int c : inside[b]) {
                have[c] = true;
                if (open[c] && !done[c]) { done[c] = true; q.add(c); }
            }
        }
        System.out.println(total);
    }
}`), tc: 'O(n + keys + boxes)', sc: 'O(n)', why: 'Each box and each key is handled once.', gain: 'No repeated scans.' },
    ],
    edgeCases: ['A key arrives before the box: remember it as open.', 'A box arrives before its key: it waits.', 'A key to a box you never get is useless.'],
    related: ['a2z-number-of-provinces', 'a2z-rotting-oranges', 'lc-bus-routes'],
  },
];
