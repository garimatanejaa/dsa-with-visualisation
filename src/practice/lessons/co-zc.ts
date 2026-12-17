import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZC. */
export const CO_ZC: Lesson[] = [
  {
    id: 'lc-nim-game',
    gist: 'A heap has n stones. Players take turns removing 1, 2 or 3 stones, and whoever takes the last stone wins. You go first and both play perfectly. Print true if you win. Here the input is n (1 to 2³¹ − 1).',
    example: '4 → false. 1 → true. 5 → true.',
    intuition: 'With 4 stones you lose: whatever you take, your opponent takes the rest. With 5, 6 or 7 you take enough to leave 4 and win. The pattern repeats: a multiple of 4 is a losing position, because you can never leave your opponent on another multiple of 4, and they can always put you back on one.',
    pattern: { name: 'Win/lose positions in a game', signals: ['Two perfect players', 'Find the pattern in small cases'] },
    dryRun: {
      input: 'n 1 to 8',
      steps: [
        { note: '1, 2, 3: take all, win. 4: every move leaves 1 to 3, lose.', state: 'W W W L' },
        { note: '5 to 7: leave 4, win. 8: every move leaves 5 to 7, lose.', state: 'W W W L' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Table of positions', idea: 'win[i] = some move leaves a losing position.', code: java`
win[i] = !win[i-1] || !win[i-2] || !win[i-3];`, tc: 'O(n)', sc: 'O(n)', why: 'A table of 2·10⁹ booleans won’t fit.' },
      { level: 'optimal', name: 'n mod 4', idea: 'The table repeats every 4.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long n = ni();
        System.out.println(n % 4 != 0);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'One remainder.', gain: 'The table becomes a formula once you spot the cycle.' },
    ],
    edgeCases: ['n = 4: false.', 'Large n just needs the remainder.', 'The same reasoning works for “take 1 to k”: lose on multiples of k + 1.'],
    related: ['lc-divisor-game', 'lc-stone-game-viii', 'lc-sum-game'],
  },
  {
    id: 'lc-divisor-game',
    gist: 'Start with n on the board. On your turn pick x with 0 < x < n that divides n, and replace n with n − x. Whoever can’t move loses. You go first and both play perfectly. Print true if you win. Here the input is n (1 to 1000).',
    example: '2 → true. 3 → false.',
    intuition: 'From an even number you can always subtract 1 and hand your opponent an odd number. From an odd number, every divisor is odd, so you can only hand back an even number. At 1 you can’t move. So whoever holds an even number keeps it, keeps winning, and the odd player eventually reaches 1.',
    pattern: { name: 'Parity strategy', signals: ['Two-player game on a number', 'Small cases show a parity pattern'] },
    dryRun: { input: 'n 3', steps: [{ note: 'Only x = 1: board becomes 2.', state: '2' }, { note: 'Opponent takes 1: board 1, you can’t move.', state: 'false' }] },
    approaches: [
      { level: 'brute', name: 'Game DP', idea: 'win[i] if some divisor x leaves a losing i − x.', code: java`
for (int i = 2; i <= n; i++) for (int x = 1; x < i; x++) if (i % x == 0 && !win[i - x]) { win[i] = true; break; }`, tc: 'O(n²)', sc: 'O(n)', why: 'Works at n = 1000 and confirms the pattern.' },
      { level: 'optimal', name: 'Even wins', idea: 'The parity argument above.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        System.out.println(n % 2 == 0);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'One check.', gain: 'Proof replaces the table.' },
    ],
    edgeCases: ['n = 1: no move, false.', 'Odd numbers have only odd divisors.'],
    related: ['lc-nim-game', 'lc-sum-game', 'a2z-all-divisors'],
  },
  {
    id: 'lc-bulb-switcher',
    gist: 'n bulbs start off. In round i you toggle every i-th bulb, for rounds 1 to n. Print how many bulbs are on at the end. Here the input is n (0 to 10⁹).',
    example: '3 → 1. 0 → 0. 1 → 1.',
    intuition: 'Bulb k is toggled once for each divisor of k. Divisors come in pairs (d and k/d), so most numbers have an even count and end off. Only perfect squares have one unpaired divisor, so they end on. The answer is how many squares are at most n, which is the floor of √n.',
    pattern: { name: 'Count divisors by pairing', signals: ['Toggle by every divisor', 'Squares are the odd ones out'] },
    dryRun: { input: 'n 10', steps: [{ note: 'Squares up to 10: 1, 4, 9.', state: '3' }] },
    approaches: [
      { level: 'brute', name: 'Simulate', idea: 'Run all n rounds.', code: java`
for (int i = 1; i <= n; i++) for (int k = i; k <= n; k += i) on[k] = !on[k];`, tc: 'O(n log n)', sc: 'O(n)', why: 'A billion bulbs won’t fit in memory.' },
      { level: 'optimal', name: 'Floor of the square root', idea: 'Count the squares.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long n = ni();
        long r = (long) Math.sqrt((double) n);
        while (r * r > n) r--;
        while ((r + 1) * (r + 1) <= n) r++;
        System.out.println(r);
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'One square root with a safety fix.', gain: 'From a simulation to a formula.' },
    ],
    edgeCases: ['n = 0: 0.', 'Correct the double square root near big squares.'],
    related: ['a2z-all-divisors', 'a2z-sqrt', 'lc-nim-game'],
  },
  {
    id: 'lc-split-a-string-in-balanced-strings',
    gist: 'A balanced string has as many L as R. Split a balanced string into the most balanced pieces and print that count. Here the input is one line with the string (up to 1000 letters).',
    example: 'RLRRLLRLRL → 4. LLLLRRRR → 1.',
    intuition: 'Keep a running balance: +1 for R, −1 for L. Every time it returns to 0 you can cut, and cutting as early as possible never hurts, because the rest is still balanced. So count the zeros.',
    pattern: { name: 'Greedy cut on balance zero', signals: ['Most pieces', 'Each piece must be balanced'] },
    dryRun: { input: 'RLRRLLRLRL', steps: [{ note: 'Balance: 1 0 1 2 1 0 1 0 1 0.', state: 'four zeros' }, { note: 'Answer 4.', state: '4' }] },
    approaches: [
      { level: 'optimal', name: 'Count balance zeros', idea: 'Cut whenever the balance is 0.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int bal = 0, cuts = 0;
        for (int i = 0; i < s.length(); i++) {
            bal += s.charAt(i) == 'R' ? 1 : -1;
            if (bal == 0) cuts++;
        }
        System.out.println(cuts);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.' },
    ],
    edgeCases: ['Whole string balanced only at the end: 1.', 'Alternating RL: n/2 pieces.'],
    related: ['a2z-nesting-depth', 'a2z-remove-outer-parentheses', 'lc-contiguous-array'],
  },
  {
    id: 'lc-relative-sort-array',
    gist: 'Sort arr1 so that values appearing in arr2 come first, in arr2’s order, followed by the rest in ascending order. Here the first line holds n and arr1, the next line m and arr2 (values 0 to 1000, all of arr2 distinct and present in arr1).',
    example: 'arr1 2 3 1 3 2 4 6 7 9 2 19, arr2 2 1 4 3 9 6 → 2 2 2 1 4 3 3 9 6 7 19.',
    intuition: 'Values are small, so count them. Walk arr2 and write each value as many times as it appears, zeroing its count. Then walk 0 to 1000 and write whatever counts remain. That is counting sort with a custom order for some values.',
    pattern: { name: 'Counting sort with a custom order', signals: ['Values in a small range', 'Order given by another list'] },
    dryRun: { input: 'the example', steps: [{ note: 'Counts: 2×3, 3×2, 1, 4, 6, 7, 9, 19.', state: '' }, { note: 'arr2 order writes 2 2 2 1 4 3 3 9 6; leftovers 7 19.', state: '2 2 2 1 4 3 3 9 6 7 19' }] },
    approaches: [
      { level: 'better', name: 'Sort with a rank map', idea: 'Rank = position in arr2, or 1000 + value if absent; sort by rank.', code: java`
Integer[] a = …; Arrays.sort(a, Comparator.comparingInt(x -> rank[x]));`, tc: 'O(n log n)', sc: 'O(n)', why: 'Correct, but boxing and sorting aren’t needed.' },
      { level: 'optimal', name: 'Counting sort', idea: 'Counts, then arr2 order, then the rest.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] cnt = new int[1001];
        for (int i = 0; i < n; i++) cnt[ni()]++;
        int m = ni();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m; i++) {
            int v = ni();
            while (cnt[v]-- > 0) sb.append(v).append(' ');
            cnt[v] = 0;
        }
        for (int v = 0; v <= 1000; v++) while (cnt[v]-- > 0) sb.append(v).append(' ');
        System.out.println(sb.toString().trim());
    }
}`), tc: 'O(n + 1000)', sc: 'O(1000)', why: 'Each value is written once.', gain: 'Linear, no comparisons.' },
    ],
    edgeCases: ['No leftovers.', 'Everything is a leftover except one value.', 'Reset a count to 0 after the while loop goes to −1.'],
    related: ['a2z-sort-colors', 'a2z-frequency-sort', 'lc-count-elements-with-maximum-frequency'],
  },
  {
    id: 'lc-find-winner-on-a-tic-tac-toe-game',
    gist: 'A and B play tic-tac-toe on a 3×3 board, A first, and the list of moves is valid. Print A or B if someone has won, Draw if the board is full, or Pending otherwise. Here the first line holds the move count, then each move as row and column.',
    example: 'A on (0,0) (1,1) (2,2), B on (2,0) (1,0) → A.',
    intuition: 'Keep a score for each row, column and the two diagonals: +1 for A’s moves, −1 for B’s. A line reaching +3 means A filled it, −3 means B did. Check only the lines touched by each move.',
    pattern: { name: 'Line counters for grid games', signals: ['Check a win quickly', 'Each move touches few lines'] },
    dryRun: {
      input: 'A (0,0), B (2,0), A (1,1), B (1,0), A (2,2)',
      steps: [
        { note: 'Diagonal after A’s three moves: +1 +1 +1.', state: 'diag = 3' },
        { note: 'That’s A’s full line.', state: 'A' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Fill the board and test 8 lines', idea: 'Play all moves, then check every row, column and diagonal.', code: java`
// board[r][c] = 'X' or 'O'; check 8 lines for three equal marks`, tc: 'O(9)', sc: 'O(9)', why: 'Fine for 3×3, but doesn’t grow to n×n.' },
      { level: 'optimal', name: 'Signed line counters', idea: 'Update 2 to 4 counters per move.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int m = ni();
        int[] row = new int[3], col = new int[3];
        int d1 = 0, d2 = 0;
        for (int i = 0; i < m; i++) {
            int r = ni(), c = ni(), v = i % 2 == 0 ? 1 : -1;
            row[r] += v; col[c] += v;
            if (r == c) d1 += v;
            if (r + c == 2) d2 += v;
            if (Math.abs(row[r]) == 3 || Math.abs(col[c]) == 3 || Math.abs(d1) == 3 || Math.abs(d2) == 3) {
                System.out.println(v == 1 ? "A" : "B");
                return;
            }
        }
        System.out.println(m == 9 ? "Draw" : "Pending");
    }
}`), tc: 'O(moves)', sc: 'O(1)', why: 'Constant work per move.', gain: 'Scales to an n×n board as O(1) per move.' },
    ],
    edgeCases: ['Win on the last of 9 moves is a win, not a draw.', 'Anti-diagonal is r + c = 2.', 'Fewer than 5 moves can’t win.'],
    related: ['lc-robot-return-to-origin', 'a2z-n-queens', 'a2z-sudoku-solver'],
  },
  {
    id: 'lc-maximum-score-from-removing-substrings',
    gist: 'You can remove “ab” for x points or “ba” for y points, any number of times. Print the most points you can score. Here the first line holds the string (up to 10⁵ lowercase letters) and the second x and y (up to 10⁴).',
    example: 'cdbcbbaaabab, x 4, y 5 → 19. aabbaaxybbaabb, x 5, y 4 → 20.',
    intuition: 'Removing the more valuable pair first is always right: each removal uses one a and one b, so doing the cheaper pair first can only steal letters from a better pair. Use a stack: push letters, and when the top plus the new letter form the better pair, pop and score. Then run the same stack pass on what’s left for the cheaper pair.',
    pattern: { name: 'Greedy stack removal', signals: ['Remove adjacent pairs for points', 'One pair worth more than the other'] },
    viz: 'stack',
    dryRun: {
      input: 'cdbcbbaaabab, x 4, y 5',
      steps: [
        { note: 'ba is worth more. First pass removes ba three times: 15.', state: 'cdbcbbaaabab → cdbcab' },
        { note: 'Second pass removes ab once: 4.', state: '19' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try removals in every order', idea: 'Recursion over every possible next removal.', code: java`
// exponential search over which pair to remove next`, tc: 'Exponential', sc: 'O(n)', why: 'Hopeless at 10⁵ letters.' },
      { level: 'optimal', name: 'Two stack passes, better pair first', idea: 'Each pass is linear.', code: prog(HEAD, java`
    static char[] buf;
    static int len;
    static long points;

    static void pass(char first, char second, int gain) {
        int top = 0;
        for (int i = 0; i < len; i++) {
            char c = buf[i];
            if (c == second && top > 0 && buf[top - 1] == first) { top--; points += gain; }
            else buf[top++] = c;
        }
        len = top;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        buf = br.readLine().trim().toCharArray();
        len = buf.length;
        StringTokenizer st = new StringTokenizer(br.readLine());
        int x = Integer.parseInt(st.nextToken()), y = Integer.parseInt(st.nextToken());
        if (x >= y) { pass('a', 'b', x); pass('b', 'a', y); }
        else { pass('b', 'a', y); pass('a', 'b', x); }
        System.out.println(points);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'The stack lives inside the same array, written from the left.', gain: 'Linear, with a short exchange argument for correctness.' },
    ],
    edgeCases: ['Letters other than a and b split the string into independent parts, and the stack handles that.', 'x = y: either order.', 'No pairs: 0.'],
    related: ['lc-remove-all-occurrences-of-a-substring', 'a2z-valid-parentheses', 'a2z-remove-k-digits'],
  },
  {
    id: 'lc-convert-to-base-2',
    gist: 'Write n in base −2, using only digits 0 and 1, with no leading zeros. Here the input is n (0 to 10⁹).',
    example: '2 → 110. 3 → 111. 4 → 100. 0 → 0.',
    intuition: 'Same as ordinary base conversion: the lowest digit is n’s remainder, then divide. The difference is that in base −2 the place values alternate in sign. Take the lowest bit (n & 1), subtract it, and divide by −2. Repeat until 0, then read the bits backwards.',
    pattern: { name: 'Base conversion with a negative base', signals: ['Repeated remainder and divide', 'Keep digits non-negative'] },
    dryRun: {
      input: '2',
      steps: [
        { note: 'Bit 0, n = (2 − 0) / −2 = −1.', state: '0' },
        { note: 'Bit 1, n = (−1 − 1) / −2 = 1.', state: '10' },
        { note: 'Bit 1, n = 0. Read backwards.', state: '110' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Remainder, subtract, divide by −2', idea: 'n & 1 is always 0 or 1, even for negative n.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long n = ni();
        if (n == 0) { System.out.println(0); return; }
        StringBuilder sb = new StringBuilder();
        while (n != 0) {
            long bit = n & 1;
            sb.append(bit);
            n = (n - bit) / -2;
        }
        System.out.println(sb.reverse());
    }
}`), tc: 'O(log n)', sc: 'O(log n)', why: 'Each step removes one digit.' },
    ],
    edgeCases: ['0 prints 0.', 'Use n & 1, not n % 2, because % can be −1 for negatives.', 'Values become negative midway; that’s expected.'],
    related: ['a2z-ith-bit', 'lc-sum-of-two-integers', 'a2z-count-set-bits'],
  },
];
