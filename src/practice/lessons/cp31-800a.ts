import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 800. Statements read on Codeforces; everything here is written in our own words. */
export const CP31_800_A: Lesson[] = [
  {
    id: 'cf-1903A',
    gist: 'You may reverse any block of at most k neighbouring boxes, as often as you like. Can the labels end up in non-decreasing order?',
    example: 'k = 1, labels 3 1 → NO (a length-1 reverse changes nothing). k = 2, labels 3 1 → YES.',
    intuition:
      'Reversing a block of length 2 is exactly swapping two neighbours, and neighbour swaps can sort anything (that is bubble sort). So once k ≥ 2 the answer is always YES. With k = 1 no move changes the array, so the answer is YES only if it is already sorted.',
    pattern: { name: 'Find the operation that is "strong enough"', signals: ['An operation you may repeat any number of times', 'Question is only whether a target is reachable, not how fast', 'Tiny constraints that hint the answer is a simple case split'] },
    dryRun: {
      input: 'n = 4, k = 3, labels 10 3 830 14',
      steps: [
        { note: 'k = 3 ≥ 2, so we can reverse blocks of length 2, which swaps neighbours.', state: 'swap allowed' },
        { note: 'Bubble-sort with neighbour swaps: swap 10 and 3.', state: '3 10 830 14' },
        { note: 'Swap 830 and 14.', state: '3 10 14 830' },
        { note: 'Sorted, so the answer is YES. We never needed to actually do the swaps.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search every reachable arrangement',
        idea: 'BFS over arrays: from each arrangement try every allowed reversal and stop when a sorted one appears.',
        code: java`
boolean canSort(int[] a, int k) {
    // BFS over arrangements, encoded as strings
    java.util.Set<String> seen = new java.util.HashSet<>();
    java.util.ArrayDeque<int[]> q = new java.util.ArrayDeque<>();
    q.add(a.clone()); seen.add(java.util.Arrays.toString(a));
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        if (isSorted(cur)) return true;
        for (int i = 0; i < cur.length; i++)
            for (int len = 2; len <= k && i + len <= cur.length; len++) {
                int[] nx = cur.clone();
                for (int l = i, r = i + len - 1; l < r; l++, r--) { int t = nx[l]; nx[l] = nx[r]; nx[r] = t; }
                if (seen.add(java.util.Arrays.toString(nx))) q.add(nx);
            }
    }
    return false;
}`,
        tc: 'O(n! · n²) in the worst case',
        sc: 'O(n! · n)',
        why: 'Correct, but the number of arrangements explodes even for n = 12.',
      },
      {
        level: 'optimal',
        name: 'Case split on k',
        idea: 'k ≥ 2 means neighbour swaps are allowed, so always YES. k = 1 means nothing changes, so check if it is already sorted.',
        gain: 'Replaces a search over all arrangements with one observation and an O(n) check.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int k = (int) st.nval;
            boolean sorted = true;
            long prev = Long.MIN_VALUE;
            for (int i = 0; i < n; i++) {
                st.nextToken(); long x = (long) st.nval;
                if (x < prev) sorted = false;
                prev = x;
            }
            out.append(k >= 2 || sorted ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'Each label is read once.',
      },
    ],
    edgeCases: ['n = 1: always YES.', 'k = 1 with equal labels (9 9 9): already non-decreasing, so YES.', 'k = 1 with one pair out of order: NO, since no move does anything.'],
    related: ['cf-1896A', 'cses-1662', '/t/sorting'],
    viz: 'sort',
  },
  {
    id: 'cf-1901A',
    gist: 'Drive from 0 to x and back on a number line. Each unit of distance uses 1 litre, and stations at the given points refill the tank completely. What is the smallest tank that makes the trip possible?',
    example: 'x = 7, stations 1 2 5 → 4 (5 → 7 → 5 is 4 units with no station in between).',
    intuition:
      'The tank only needs to cover the longest stretch you drive without passing a station. Those stretches are 0 to the first station, the gaps between stations, and the out-and-back from the last station to x and back, which is 2·(x − last) because there is no station at x.',
    pattern: { name: 'Longest gap between refills', signals: ['Refills reset you to full', 'Ask for the minimum capacity', 'Positions are sorted'] },
    dryRun: {
      input: 'x = 7, stations 1 2 5',
      steps: [
        { note: '0 → 1.', state: 'best = 1' },
        { note: '1 → 2.', state: 'best = 1' },
        { note: '2 → 5.', state: 'best = 3' },
        { note: '5 → 7 → 5 has no station at 7.', state: '2 · (7 − 5) = 4, best = 4' },
        { note: 'The way back from 5 to 0 reuses the same gaps.', state: 'answer 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every capacity and simulate',
        idea: 'For V = 1, 2, …, drive the route step by step and stop at the first V that never runs dry.',
        code: java`
int minTank(int[] a, int x) {
    for (int v = 1; ; v++) if (works(a, x, v)) return v;
}
boolean works(int[] a, int x, int v) {
    java.util.Set<Integer> st = new java.util.HashSet<>();
    for (int p : a) st.add(p);
    int fuel = v;
    for (int p = 1; p <= x; p++) { if (--fuel < 0) return false; if (st.contains(p)) fuel = v; }
    for (int p = x - 1; p >= 0; p--) { if (--fuel < 0) return false; if (st.contains(p)) fuel = v; }
    return true;
}`,
        tc: 'O(x²) per test',
        sc: 'O(n)',
        why: 'Fine at these limits, but it simulates what one max can tell us.',
      },
      {
        level: 'optimal',
        name: 'Take the largest gap',
        idea: 'Answer = max(a₁, every aᵢ − aᵢ₋₁, 2·(x − aₙ)).',
        gain: 'No simulation: one pass over the stations.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int x = (int) st.nval;
            int prev = 0, best = 0;
            for (int i = 0; i < n; i++) {
                st.nextToken(); int p = (int) st.nval;
                best = Math.max(best, p - prev);
                prev = p;
            }
            best = Math.max(best, 2 * (x - prev));
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'Each station is looked at once.',
      },
    ],
    edgeCases: ['Last station right before x: the doubled stretch is 2, but an inner gap may be bigger.', 'One station far from both ends (x = 10, station 7): answer 7 from 0 → 7, not 6 from 7 → 10 → 7.', 'Forgetting the factor 2 at the end is the classic wrong answer.'],
    related: ['cf-1903A', 'cses-1619', '/t/greedy'],
  },
  {
    id: 'cf-1900A',
    gist: 'A row has blocked cells (#) and empty cells (.). You can pour water into an empty cell, or move water from one cell to another. An empty cell with water on both sides fills by itself. What is the fewest pours that leave every empty cell full?',
    example: '"..#.#.." → 5, but "##....#" → 2.',
    intuition:
      'If some run of empty cells has length 3 or more, pour into its two end-adjacent cells to fill the middle one, and now the middle can feed water forever: take water from it, it refills from its neighbours. So 2 pours are enough for the whole row. Without such a run, nothing ever refills, so every empty cell needs its own pour.',
    pattern: { name: 'Find a self-refilling source', signals: ['A resource that regenerates under a local condition', 'Moving the resource is free', 'Minimise how many times you create it'] },
    dryRun: {
      input: '#...#..#.#',
      steps: [
        { note: 'Find runs of empty cells.', state: 'runs: 3, 2, 1' },
        { note: 'A run of length 3 exists.', state: 'pour at its 1st and 3rd cells' },
        { note: 'The middle cell fills by itself and keeps refilling.', state: '#~~~#..#.#' },
        { note: 'Move water from the middle to every other empty cell.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count dots only',
        idea: 'Pour once into every empty cell.',
        code: java`
int pours(String s) {
    int c = 0;
    for (char ch : s.toCharArray()) if (ch == '.') c++;
    return c;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Wrong for "...": it says 3, but 2 is enough. It misses the free refill.',
      },
      {
        level: 'optimal',
        name: 'Look for three dots in a row',
        idea: 'If "..." appears, the answer is 2. Otherwise it is the number of dots.',
        gain: 'Uses the refill rule: one run of length ≥ 3 makes every other cell free.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            br.readLine();
            String s = br.readLine().trim();
            int dots = 0;
            for (char c : s.toCharArray()) if (c == '.') dots++;
            out.append(s.contains("...") ? 2 : dots).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n) for the string',
        why: 'One scan for the count and one for the pattern.',
      },
    ],
    edgeCases: ['All blocked: 0.', 'Exactly "..": two pours, nothing refills.', 'A long run of length 3 plus many single dots: still 2.'],
    related: ['cf-1903A', '/t/greedy'],
  },
  {
    id: 'cf-1899A',
    gist: 'Two players take turns adding or subtracting 1 from n; the first player wins if the number is divisible by 3 right after their own move. If 10 moves pass without that, the second player wins. Who wins with best play?',
    example: 'n = 3 → Second, n = 5 → First.',
    intuition:
      'If n is not a multiple of 3, the first player moves to one immediately (n % 3 = 1: subtract 1; n % 3 = 2: add 1). If n is a multiple of 3, the first move leaves remainder 1 or 2, and the second player just moves back to the multiple of 3. So the first player never lands on one, and the 10-move limit runs out.',
    pattern: { name: 'Game theory: think in remainders', signals: ['Moves of ±1', 'A win condition about divisibility', 'A move limit that only matters if nobody can force a win quickly'] },
    dryRun: {
      input: 'n = 100, then n = 999',
      steps: [
        { note: '100 % 3 = 1.', state: 'first player subtracts 1 → 99' },
        { note: '99 is divisible by 3.', state: 'First wins' },
        { note: '999 % 3 = 0. First moves to 998 or 1000.', state: 'remainder 2 or 1' },
        { note: 'Second moves back to 999 every time.', state: 'Second wins' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Minimax over the 10 moves',
        idea: 'Recursively try both moves for each player, up to depth 10.',
        code: java`
boolean firstWins(int n, int move) { // move counts from 0
    if (move == 10) return false;
    boolean firstTurn = move % 2 == 0;
    boolean any = false, all = true;
    for (int d : new int[]{-1, 1}) {
        int m = n + d;
        boolean w = (firstTurn && m % 3 == 0) || firstWins(m, move + 1);
        any |= w; all &= w;
    }
    return firstTurn ? any : all;
}`,
        tc: 'O(2^10) per test',
        sc: 'O(10)',
        why: 'Small enough to run, and good for checking the pattern on many n.',
      },
      {
        level: 'optimal',
        name: 'Check n % 3',
        idea: 'First wins exactly when n is not a multiple of 3.',
        gain: 'The game tree collapses into one remainder check.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            out.append(n % 3 != 0 ? "First" : "Second").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'One modulo.',
      },
    ],
    edgeCases: ['n = 1: subtract to 0, which is divisible by 3, so First.', 'n = 3: Second.', 'The 10-move limit never matters for the answer, it only stops an endless game.'],
    related: ['cf-1858A', '/t/recursion-backtracking'],
  },
  {
    id: 'cf-1896A',
    gist: 'You have a permutation. You may pick an element that is bigger than both its neighbours and swap it with the element on its right. Can you sort the permutation?',
    example: '1 3 2 5 4 → YES, 3 1 2 → NO.',
    intuition:
      'The move can never touch the first element: the picked index starts at 2. So if the first element is not 1, it can never become sorted. If it is 1, any peak can be pushed to the right like a bubble, and repeating that sorts everything after the 1.',
    pattern: { name: 'Find what the operation can never change', signals: ['A restricted swap operation', 'Ask only whether sorting is possible', 'One position the rule can never reach'] },
    dryRun: {
      input: '1 3 2 5 4',
      steps: [
        { note: 'First element is 1, so it is already in place.', state: '1 | 3 2 5 4' },
        { note: '3 is a peak (1 < 3 > 2). Swap right.', state: '1 2 3 5 4' },
        { note: '5 is a peak (3 < 5 > 4). Swap right.', state: '1 2 3 4 5' },
        { note: 'Sorted.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Keep applying moves',
        idea: 'While some peak exists, swap it right. At the end check if the array is sorted.',
        code: java`
boolean canSort(int[] a) {
    boolean moved = true;
    while (moved) {
        moved = false;
        for (int i = 1; i + 1 < a.length; i++)
            if (a[i - 1] < a[i] && a[i] > a[i + 1]) { int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; moved = true; }
    }
    for (int i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return false;
    return true;
}`,
        tc: 'O(n²) per test',
        sc: 'O(1)',
        why: 'Works at n ≤ 10, and helps you see that only the first element matters.',
      },
      {
        level: 'optimal',
        name: 'Check the first element',
        idea: 'YES exactly when a₁ = 1.',
        gain: 'No simulation: the one fixed position decides everything.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int first = 0;
            for (int i = 0; i < n; i++) { st.nextToken(); if (i == 0) first = (int) st.nval; }
            out.append(first == 1 ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test (just reading)',
        sc: 'O(1)',
        why: 'Only the first value is used.',
      },
    ],
    edgeCases: ['Already sorted: first is 1, YES.', '5 1 2 3 4: the rest is sorted, but 5 can never move, so NO.', 'Read every number even when the answer is known, or the next test reads garbage.'],
    related: ['cf-1903A', 'cses-1662', '/t/sorting'],
  },
  {
    id: 'cf-1890A',
    gist: 'Can you reorder an array so that every two neighbours add up to the same number?',
    example: '1 1 2 → Yes (1 2 1). 1 1 4 5 → No.',
    intuition:
      'If a₁ + a₂ = a₂ + a₃ then a₁ = a₃. So the array must alternate between at most two values, x y x y …. That needs either one distinct value, or exactly two values whose counts differ by at most 1.',
    pattern: { name: 'Turn an equation into a structure', signals: ['A condition on every adjacent pair', 'You may reorder freely', 'Answer depends only on counts'] },
    dryRun: {
      input: '2 3 3 3 3',
      steps: [
        { note: 'Count values.', state: '2 ×1, 3 ×4' },
        { note: 'Two distinct values: they must alternate.', state: 'need |1 − 4| ≤ 1' },
        { note: 'Difference is 3.', state: 'No' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every ordering',
        idea: 'Generate permutations and check the condition on each.',
        code: java`
boolean good(int[] a, int k) { // permute a[k..]
    if (k == a.length) {
        for (int i = 2; i < a.length; i++) if (a[i - 2] != a[i]) return false;
        return true;
    }
    for (int i = k; i < a.length; i++) {
        int t = a[k]; a[k] = a[i]; a[i] = t;
        if (good(a, k + 1)) return true;
        t = a[k]; a[k] = a[i]; a[i] = t;
    }
    return false;
}`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Hopeless beyond n ≈ 10.',
      },
      {
        level: 'optimal',
        name: 'Count distinct values',
        idea: 'One value: Yes. Two values with counts differing by at most 1: Yes. Anything else: No.',
        gain: 'The equation a₁ = a₃ tells us the shape, so no search is needed.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            TreeMap<Integer, Integer> cnt = new TreeMap<>();
            for (int i = 0; i < n; i++) { st.nextToken(); cnt.merge((int) st.nval, 1, Integer::sum); }
            boolean ok;
            if (cnt.size() == 1) ok = true;
            else if (cnt.size() == 2) {
                int c1 = cnt.firstEntry().getValue(), c2 = cnt.lastEntry().getValue();
                ok = Math.abs(c1 - c2) <= 1;
            } else ok = false;
            out.append(ok ? "Yes" : "No").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n) per test',
        sc: 'O(n)',
        why: 'Counting with a map. A HashMap gives O(n).',
      },
    ],
    edgeCases: ['n = 2: any two numbers work, counts are 1 and 1.', 'All equal: Yes.', 'Two values 3 and 3 times: Yes (x y x y x y).'],
    related: ['cf-1878A', 'cses-1621', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1878A',
    gist: 'Is there a non-empty block of the array in which k appears strictly more often than any other value?',
    example: 'k = 4, array 4 3 4 1 → YES. k = 1, array 2 3 → NO.',
    intuition:
      'The block can be a single element. If k appears anywhere, the block [k] alone makes k the most common. If k never appears, no block can have it as most common. So the answer is just whether k is in the array.',
    pattern: { name: 'Smallest witness', signals: ['"Does there exist a subarray…"', 'A single element already satisfies the condition', 'Small constraints that tempt you into checking every subarray'] },
    dryRun: {
      input: 'k = 4, array 4 3 4 1',
      steps: [
        { note: 'Scan for 4.', state: 'found at index 1' },
        { note: 'The block [4] has 4 once and nothing else.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every block',
        idea: 'For each pair (l, r), count values and see if k is strictly the most common.',
        code: java`
boolean exists(int[] a, int k) {
    for (int l = 0; l < a.length; l++) {
        int[] cnt = new int[101];
        for (int r = l; r < a.length; r++) {
            cnt[a[r]]++;
            boolean ok = cnt[k] > 0;
            for (int v = 1; v <= 100 && ok; v++) if (v != k && cnt[v] >= cnt[k]) ok = false;
            if (ok) return true;
        }
    }
    return false;
}`,
        tc: 'O(n² · 100) per test',
        sc: 'O(100)',
        why: 'Passes here, but misses that a block of length 1 already answers it.',
      },
      {
        level: 'optimal',
        name: 'Is k in the array?',
        idea: 'Scan once for k.',
        gain: 'Spotting the length-1 witness removes all the counting.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int k = (int) st.nval;
            boolean found = false;
            for (int i = 0; i < n; i++) { st.nextToken(); if ((int) st.nval == k) found = true; }
            out.append(found ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One scan.',
      },
    ],
    edgeCases: ['n = 1: YES iff the single value is k.', 'k appears but is rare overall: still YES, the block can be just that element.'],
    related: ['cf-1890A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1873C',
    gist: 'A 10×10 target has five square rings worth 1 (outer) to 5 (centre). Given where the arrows landed, add up the score.',
    example: 'An arrow in the very corner scores 1. An arrow in one of the four centre cells scores 5.',
    intuition:
      'A cell\'s ring is set by how close it is to the nearest edge. For row i and column j (0-based), that distance is min(i, j, 9 − i, 9 − j), and the points are that distance + 1.',
    pattern: { name: 'Grid ring = distance to the nearest edge', signals: ['Concentric square rings', 'A score that depends only on position', 'Avoid hard-coding a 10×10 table'] },
    dryRun: {
      input: 'arrows at (0,0), (2,5), (4,4)',
      steps: [
        { note: '(0,0): min(0,0,9,9) = 0.', state: '+1 → 1' },
        { note: '(2,5): min(2,5,7,4) = 2.', state: '+3 → 4' },
        { note: '(4,4): min(4,4,5,5) = 4.', state: '+5 → 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Hard-code the board',
        idea: 'Type the 10×10 table of ring values and look each arrow up.',
        code: java`
String[] board = {
    "1111111111", "1222222221", "1233333321", "1234444321", "1234554321",
    "1234554321", "1234444321", "1233333321", "1222222221", "1111111111" };
int score(String[] g) {
    int s = 0;
    for (int i = 0; i < 10; i++)
        for (int j = 0; j < 10; j++)
            if (g[i].charAt(j) == 'X') s += board[i].charAt(j) - '0';
    return s;
}`,
        tc: 'O(100) per test',
        sc: 'O(100)',
        why: 'Works, but typing the table is easy to get wrong.',
      },
      {
        level: 'optimal',
        name: 'Compute the ring',
        idea: 'Points = min(i, j, 9 − i, 9 − j) + 1 for every X.',
        gain: 'One formula instead of a hand-typed table, and it works for any square size.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int sum = 0;
            for (int i = 0; i < 10; i++) {
                String row = br.readLine().trim();
                for (int j = 0; j < 10; j++)
                    if (row.charAt(j) == 'X')
                        sum += Math.min(Math.min(i, j), Math.min(9 - i, 9 - j)) + 1;
            }
            out.append(sum).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(100) per test',
        sc: 'O(1)',
        why: 'Every cell is checked once.',
      },
    ],
    edgeCases: ['No arrows: 0.', 'Every cell hit: 220.', 'Using 10 − i instead of 9 − i shifts every ring by one.'],
    related: ['cses-1192', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1866A',
    gist: 'Each step changes one number by 1. What is the fewest steps to make the product of all numbers 0?',
    example: '2 −6 5 → 2 (bring 2 down to 0).',
    intuition:
      'The product is 0 as soon as any single number is 0. The cheapest number to zero out is the one closest to 0, which costs |aᵢ| steps.',
    pattern: { name: 'Pick the cheapest single target', signals: ['The goal is reached when any one element meets a condition', 'Each element has its own cost', 'Minimise total cost'] },
    dryRun: {
      input: '2 −6 5',
      steps: [
        { note: 'Costs to reach 0.', state: '2, 6, 5' },
        { note: 'Take the minimum.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try each element and recompute the product',
        idea: 'For each i, set it to 0 on a copy, check the product is 0, add |aᵢ|, keep the best.',
        code: java`
long minOps(int[] a) {
    long best = Long.MAX_VALUE;
    for (int i = 0; i < a.length; i++) {
        int[] b = a.clone(); b[i] = 0;
        boolean zero = false;
        for (int x : b) if (x == 0) zero = true;
        if (zero) best = Math.min(best, Math.abs((long) a[i]));
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Too slow at n = 10⁵, and the product check is pointless once we see any 0 works.',
      },
      {
        level: 'optimal',
        name: 'Minimum absolute value',
        idea: 'Answer = min |aᵢ|.',
        gain: 'One pass and no copies.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        int best = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) { st.nextToken(); best = Math.min(best, Math.abs((int) st.nval)); }
        System.out.println(best);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Each number is read once.',
      },
    ],
    edgeCases: ['A 0 is already present: 0.', 'n = 1, negative: |a₁|.', 'This problem has a single test, not t tests: read the format carefully.'],
    related: ['cf-1878A', '/t/greedy'],
  },
  {
    id: 'cf-1858A',
    gist: 'Anna can press a buttons, Katie b buttons, and either can press c shared ones. Anna starts, each button is pressed once, and whoever cannot press on their turn loses. Who wins?',
    example: 'a = 1, b = 2, c = 3 → Second.',
    intuition:
      'Shared buttons are worth taking first: pressing one costs you nothing of your own and takes one away from the opponent. So both players use up the shared ones first. Anna gets ⌈c/2⌉ of them and Katie gets ⌊c/2⌋. Then each just presses her own. Anna wins exactly when her total a + ⌈c/2⌉ is larger than Katie\'s b + ⌊c/2⌋, because with equal totals Anna runs out first.',
    pattern: { name: 'Greedy in games: take the contested resource first', signals: ['Shared moves that both players can use', 'Private moves only one player can use', 'Lose when you have no move'] },
    dryRun: {
      input: 'a = 2, b = 2, c = 8',
      steps: [
        { note: 'Shared split.', state: 'Anna 4, Katie 4' },
        { note: 'Totals.', state: 'Anna 2 + 4 = 6, Katie 2 + 4 = 6' },
        { note: 'Equal totals: Anna moves first, so she runs out first.', state: 'Second' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Game search',
        idea: 'Recursively try pressing a shared or an own button and see if the opponent loses.',
        code: java`
// state: own buttons of the player to move, of the other, shared left
boolean wins(int mine, int theirs, int shared) {
    if (shared > 0 && !wins(theirs, mine, shared - 1)) return true;
    if (mine > 0 && !wins(theirs, mine - 1, shared)) return true;
    return false;
}`,
        tc: 'Exponential without memo, O(a·b·c) with it',
        sc: 'O(a·b·c)',
        why: 'Values go up to 10⁹, so even a memo table is impossible.',
      },
      {
        level: 'optimal',
        name: 'Compare totals',
        idea: 'First if a + ⌈c/2⌉ > b + ⌊c/2⌋, else Second.',
        gain: 'The greedy order makes the whole game a single comparison.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); long a = (long) st.nval;
            st.nextToken(); long b = (long) st.nval;
            st.nextToken(); long c = (long) st.nval;
            long anna = a + (c + 1) / 2, katie = b + c / 2;
            out.append(anna > katie ? "First" : "Second").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'Use long: a + c can pass 2·10⁹.',
      },
    ],
    edgeCases: ['Equal totals: Second, since Anna runs out first.', 'Odd c gives Anna the extra shared button.', 'int overflow when adding values near 10⁹.'],
    related: ['cf-1899A', '/t/greedy'],
  },
];
