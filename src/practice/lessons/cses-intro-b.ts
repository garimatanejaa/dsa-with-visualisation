import { java } from '../../content/util';
import type { Lesson } from './types';

export const INTRO_B: Lesson[] = [
  {
    id: 'cses-1618',
    gist: 'Count how many zeros n! (n factorial) ends with.',
    example: 'n = 20 → 4',
    intuition:
      'Each trailing zero is a factor 10 = 2 × 5. Factorials have far more 2s than 5s, so count the 5s. Every multiple of 5 gives one, every multiple of 25 gives one more, every multiple of 125 one more, and so on.',
    pattern: {
      name: 'Count prime factors in a factorial (Legendre)',
      signals: ['Trailing zeros, or "how many times does p divide n!"', 'n is too big to compute n!', 'Answer is a sum of n / p^k'],
    },
    dryRun: {
      input: 'n = 130',
      steps: [
        { note: 'Multiples of 5.', state: '130 / 5 = 26' },
        { note: 'Multiples of 25 give a second 5.', state: '130 / 25 = 5' },
        { note: 'Multiples of 125 give a third.', state: '130 / 125 = 1' },
        { note: 'Add them up.', state: '26 + 5 + 1 = 32' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Compute n! with BigInteger',
        idea: 'Build the factorial and count zeros at the end.',
        code: java`
import java.math.BigInteger;

int zeros(int n) {
    BigInteger f = BigInteger.ONE;
    for (int i = 2; i <= n; i++) f = f.multiply(BigInteger.valueOf(i));
    String s = f.toString();
    int z = 0;
    for (int i = s.length() - 1; i >= 0 && s.charAt(i) == '0'; i--) z++;
    return z;
}`,
        tc: 'Roughly O(n² log n) digit work',
        sc: 'O(n log n) digits',
        why: 'n! for n = 10^9 has billions of digits.',
      },
      {
        level: 'better',
        name: 'Count fives in each number',
        idea: 'For every i ≤ n, divide out 5s and add them up.',
        code: java`
long zeros(int n) {
    long z = 0;
    for (int i = 5; i <= n; i += 5) {
        int x = i;
        while (x % 5 == 0) { z++; x /= 5; }
    }
    return z;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Still 2·10^8 steps for n = 10^9.',
        gain: 'Avoids big numbers entirely by counting only what makes zeros.',
      },
      {
        level: 'optimal',
        name: 'Sum n / 5^k',
        idea: 'Add n/5 + n/25 + n/125 + … until the power passes n.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        long n = Long.parseLong(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        long z = 0;
        for (long p = 5; p <= n; p *= 5) z += n / p;
        System.out.println(z);
    }
}`,
        tc: 'O(log₅ n)',
        sc: 'O(1)',
        why: 'About 13 iterations for n = 10^9.',
        gain: 'Counts all multiples of each power at once instead of one number at a time.',
      },
    ],
    edgeCases: ['n < 5 gives 0.', 'Use long for p so p *= 5 does not overflow near the top.'],
    related: ['cses-1617', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1754',
    gist: 'Two piles have a and b coins. In one move you take 2 from one pile and 1 from the other. Can you empty both piles exactly?',
    example: 'a = 2, b = 1 → YES; a = 2, b = 2 → NO',
    intuition:
      'Every move removes 3 coins, so a + b must be a multiple of 3. Also, a pile can lose at most 2 coins for every 1 the other loses, so neither pile may be more than twice the other. Those two conditions are enough.',
    pattern: {
      name: 'Invariants and bounds',
      signals: ['Moves remove fixed amounts', 'Yes/no question with huge values', 'Look for something every move keeps the same'],
    },
    dryRun: {
      input: 'a = 4, b = 5',
      steps: [
        { note: 'Total must be divisible by 3.', state: '4 + 5 = 9 ✓' },
        { note: 'Bigger pile at most twice the smaller.', state: '5 ≤ 2·4 ✓' },
        { note: 'Check by hand: x moves (2 from a), y moves (2 from b).', state: '2x + y = 4, x + 2y = 5 → x=1, y=2 ✓' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search all move sequences',
        idea: 'Recursively try both moves with memo on (a, b).',
        code: java`
Map<Long, Boolean> memo = new HashMap<>();
boolean can(long a, long b) {
    if (a == 0 && b == 0) return true;
    if (a < 0 || b < 0) return false;
    long key = a * 2_000_000_007L + b;
    if (memo.containsKey(key)) return memo.get(key);
    boolean r = can(a - 2, b - 1) || can(a - 1, b - 2);
    memo.put(key, r);
    return r;
}`,
        tc: 'O(a · b)',
        sc: 'O(a · b)',
        why: 'Values up to 10^9 make the state space huge.',
      },
      {
        level: 'optimal',
        name: 'Two conditions',
        idea: '(a + b) % 3 == 0 and 2·min ≥ max.',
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
            long a = Long.parseLong(st.nextToken()), b = Long.parseLong(st.nextToken());
            boolean ok = (a + b) % 3 == 0 && 2 * Math.min(a, b) >= Math.max(a, b);
            sb.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'Two arithmetic checks.',
        gain: 'Solving 2x + y = a, x + 2y = b shows those conditions are exactly when x, y are whole and non-negative.',
      },
    ],
    edgeCases: ['a = b = 0 is YES.', 'a = 0, b = 3 is NO: 3 > 2·0.', '2·min can reach 2·10^9, which overflows int.'],
    related: ['cses-1092'],
  },
  {
    id: 'cses-1755',
    gist: 'Rearrange the letters of a string (A to Z) into a palindrome. Print any such palindrome, or say it is impossible.',
    example: 'AAAACACBA → AAACBCAAA',
    intuition:
      'In a palindrome each letter pairs with its mirror, so every letter count must be even, except at most one that sits in the middle. Count letters, put half of each on the left, the odd one in the middle, and mirror the left half.',
    pattern: {
      name: 'Count frequencies, then build',
      signals: ['Rearrange letters freely', 'Palindrome or anagram condition', 'Small alphabet (26 letters)'],
    },
    dryRun: {
      input: 's = AABBC',
      steps: [
        { note: 'Count letters.', state: 'A:2 B:2 C:1' },
        { note: 'Odd counts: only C. OK.', state: 'odd=1' },
        { note: 'Left half: half of each count.', state: 'left = AB' },
        { note: 'Middle, then mirror.', state: 'AB + C + BA = ABCBA' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try permutations',
        idea: 'Generate permutations until one reads the same backwards.',
        code: java`
String found = null;
void tryAll(char[] s, boolean[] used, StringBuilder cur) {
    if (found != null) return;
    if (cur.length() == s.length) {
        String p = cur.toString();
        if (p.equals(cur.reverse().toString())) found = p;
        cur.reverse();
        return;
    }
    for (int i = 0; i < s.length; i++) {
        if (used[i]) continue;
        used[i] = true; cur.append(s[i]);
        tryAll(s, used, cur);
        cur.deleteCharAt(cur.length() - 1); used[i] = false;
    }
}`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'Only possible for tiny strings.',
      },
      {
        level: 'optimal',
        name: 'Counts and mirror',
        idea: 'Fail if more than one count is odd; otherwise build left + middle + reverse(left).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[26];
        for (char c : s.toCharArray()) cnt[c - 'A']++;
        int odd = -1;
        for (int i = 0; i < 26; i++) {
            if (cnt[i] % 2 == 1) {
                if (odd != -1) { System.out.println("NO SOLUTION"); return; }
                odd = i;
            }
        }
        StringBuilder left = new StringBuilder();
        for (int i = 0; i < 26; i++)
            for (int k = 0; k < cnt[i] / 2; k++) left.append((char) ('A' + i));
        StringBuilder out = new StringBuilder(left);
        if (odd != -1) out.append((char) ('A' + odd));
        out.append(new StringBuilder(left).reverse());
        System.out.println(out);
    }
}`,
        tc: 'O(n + 26)',
        sc: 'O(n)',
        why: 'One count pass and one build pass.',
        gain: 'Only the counts matter, so there is nothing to search.',
      },
    ],
    edgeCases: ['A single letter is already a palindrome.', 'Even length with one odd count is impossible: the counting check covers it automatically.'],
    related: ['cses-1622', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2205',
    gist: 'List all 2ⁿ binary strings of length n so that each one differs from the previous in exactly one bit.',
    example: 'n = 2 → 00 01 11 10',
    intuition:
      'Take the list for n − 1, write it once with a 0 in front, then write it backwards with a 1 in front. The join only flips the first bit, and inside each half neighbours already differ by one bit. The same list comes out of the formula g = i XOR (i >> 1).',
    pattern: {
      name: 'Reflect and prefix (Gray code)',
      signals: ['List every state with one change between neighbours', 'Answer for n builds on the answer for n − 1', 'Bit tricks with XOR'],
    },
    dryRun: {
      input: 'n = 3',
      steps: [
        { note: 'n = 1.', state: '0 1' },
        { note: 'n = 2: 0+list, then 1+reversed list.', state: '00 01 11 10' },
        { note: 'n = 3: same again.', state: '000 001 011 010 110 111 101 100' },
        { note: 'Formula check: i = 5 (101).', state: '101 XOR 010 = 111 ✓' },
      ],
    },
    approaches: [
      {
        level: 'better',
        name: 'Reflect the list',
        idea: 'Grow the list from length 1 by prefixing 0 to it and 1 to its reverse.',
        code: java`
List<String> gray(int n) {
    List<String> g = new ArrayList<>(List.of("0", "1"));
    for (int len = 2; len <= n; len++) {
        List<String> next = new ArrayList<>();
        for (String s : g) next.add("0" + s);
        for (int i = g.size() - 1; i >= 0; i--) next.add("1" + g.get(i));
        g = next;
    }
    return g;
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(2ⁿ · n)',
        why: 'Every string is built once per level; easy to explain in an interview.',
      },
      {
        level: 'optimal',
        name: 'Formula i XOR (i >> 1)',
        idea: 'The i-th Gray code is i ^ (i >> 1); print it as n bits.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < (1 << n); i++) {
            int g = i ^ (i >> 1);
            for (int b = n - 1; b >= 0; b--) sb.append((g >> b) & 1);
            sb.append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(2ⁿ · n) output',
        why: 'Output size itself is 2ⁿ · n, so you cannot do better.',
        gain: 'No lists to copy: each code is computed directly from its index.',
      },
    ],
    edgeCases: ['n = 1 prints 0 and 1.', 'Pad with leading zeros to exactly n bits.'],
    related: ['cses-1623', 'cses-1617'],
  },
  {
    id: 'cses-2165',
    gist: 'Move a tower of n disks from the left stack to the right stack, one disk at a time, never putting a larger disk on a smaller one. Print the fewest moves.',
    example: 'n = 2 → 3 moves: 1→2, 1→3, 2→3',
    intuition:
      'To move the biggest disk, all the others must be out of the way on the middle stack. So: move n − 1 disks to the middle, move the big one, move n − 1 disks on top of it. The same idea solves each smaller tower, giving 2ⁿ − 1 moves.',
    pattern: {
      name: 'Recursion on a smaller copy',
      signals: ['The problem for n contains the same problem for n − 1', 'Classic "print the moves"', 'Answer grows like 2ⁿ'],
    },
    dryRun: {
      input: 'n = 3, from 1 to 3 using 2',
      steps: [
        { note: 'Move 2 disks from 1 to 2.', state: '1→3, 1→2, 3→2' },
        { note: 'Move the biggest disk.', state: '1→3' },
        { note: 'Move 2 disks from 2 to 3.', state: '2→1, 2→3, 1→3' },
        { note: 'Total.', state: '7 = 2³ − 1 moves' },
      ],
    },
    approaches: [
      {
        level: 'optimal',
        name: 'Recursion',
        idea: 'hanoi(n, from, to, via) = hanoi(n−1, from, via, to); move; hanoi(n−1, via, to, from).',
        code: java`
import java.io.*;

public class Main {
    static StringBuilder sb = new StringBuilder();

    static void hanoi(int n, int from, int to, int via) {
        if (n == 0) return;
        hanoi(n - 1, from, via, to);
        sb.append(from).append(' ').append(to).append('\n');
        hanoi(n - 1, via, to, from);
    }

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(new BufferedReader(new InputStreamReader(System.in)).readLine().trim());
        hanoi(n, 1, 3, 2);
        System.out.println((1 << n) - 1);
        System.out.print(sb);
    }
}`,
        tc: 'O(2ⁿ)',
        sc: 'O(n) recursion depth',
        why: 'Every move is printed once and 2ⁿ − 1 moves is the proven minimum.',
      },
    ],
    edgeCases: ['n = 1 is a single move 1 3.', 'Build output in a StringBuilder: there are up to 65 535 lines.'],
    related: ['cses-1622', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-1622',
    gist: 'Print every distinct rearrangement of a string, in alphabetical order, with the count first.',
    example: 'aabac → 20 strings, starting aaabc, aaacb, …',
    intuition:
      'Sort the letters to get the smallest string, then repeatedly jump to the next larger rearrangement. The next-permutation step never produces the same string twice, so duplicates disappear without a set.',
    pattern: {
      name: 'Next permutation',
      signals: ['All permutations in sorted order', 'Repeated letters must not repeat outputs', 'Small n (up to 8)'],
    },
    dryRun: {
      input: 's = aab',
      steps: [
        { note: 'Sort.', state: 'aab' },
        { note: 'Find rightmost i with s[i] < s[i+1]: i=1. Swap with the next bigger to its right, reverse the tail.', state: 'aba' },
        { note: 'Rightmost rise is at i=0. Swap a with b, reverse tail.', state: 'baa' },
        { note: 'No rise left: done.', state: '3 strings' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Generate all, dedupe with a TreeSet',
        idea: 'Backtrack over every permutation and add it to a sorted set.',
        code: java`
void gen(char[] s, boolean[] used, StringBuilder cur, TreeSet<String> out) {
    if (cur.length() == s.length) { out.add(cur.toString()); return; }
    for (int i = 0; i < s.length; i++) {
        if (used[i]) continue;
        used[i] = true; cur.append(s[i]);
        gen(s, used, cur, out);
        cur.deleteCharAt(cur.length() - 1); used[i] = false;
    }
}`,
        tc: 'O(n! · n log)',
        sc: 'O(n! · n)',
        why: 'With repeated letters it builds the same string many times before the set drops copies.',
      },
      {
        level: 'optimal',
        name: 'Sort, then next permutation',
        idea: 'Sort once, then apply next-permutation until it fails.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static boolean next(char[] a) {
        int i = a.length - 2;
        while (i >= 0 && a[i] >= a[i + 1]) i--;
        if (i < 0) return false;
        int j = a.length - 1;
        while (a[j] <= a[i]) j--;
        char t = a[i]; a[i] = a[j]; a[j] = t;
        for (int l = i + 1, r = a.length - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
        return true;
    }

    public static void main(String[] args) throws IOException {
        char[] a = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        Arrays.sort(a);
        StringBuilder sb = new StringBuilder();
        int count = 0;
        do { sb.append(a).append('\n'); count++; } while (next(a));
        System.out.print(count + "\n" + sb);
    }
}`,
        tc: 'O(k · n) for k distinct strings',
        sc: 'O(k · n) output',
        why: 'Each output costs O(n) to produce, and no duplicate is ever made.',
        gain: 'Skips duplicates by construction and outputs in sorted order for free.',
      },
    ],
    edgeCases: ['All letters equal gives exactly one string.', 'Use >= and <= in next-permutation so equal letters are handled.'],
    related: ['cses-1755', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-1623',
    gist: 'Split n apples (n ≤ 20) with given weights into two groups so the difference of the group weights is as small as possible.',
    example: 'weights 3 2 7 4 1 → 1 (groups 3+2+4 and 7+1)',
    intuition:
      'With n ≤ 20 there are only about a million ways to choose group A, so try them all. For each choice, group B is everything else, so the difference is |total − 2·sumA|.',
    pattern: {
      name: 'Try every subset',
      signals: ['n ≤ 20 (2²⁰ ≈ 10^6)', 'Each item goes to one of two sides', 'Minimise a difference'],
    },
    dryRun: {
      input: 'w = [3, 2, 7, 4, 1], total = 17',
      steps: [
        { note: 'A = {} : diff = 17.', state: 'best = 17' },
        { note: 'A = {7}: |17 − 14| = 3.', state: 'best = 3' },
        { note: 'A = {7, 1}: |17 − 16| = 1.', state: 'best = 1' },
        { note: 'No subset sums to 8.5, so 1 is the best possible.', state: 'answer = 1' },
      ],
    },
    approaches: [
      {
        level: 'better',
        name: 'Recursion: left or right',
        idea: 'For each apple, try it in group A and in group B.',
        code: java`
long best(long[] w, int i, long sumA, long total) {
    if (i == w.length) return Math.abs(total - 2 * sumA);
    return Math.min(best(w, i + 1, sumA + w[i], total), best(w, i + 1, sumA, total));
}`,
        tc: 'O(2ⁿ)',
        sc: 'O(n) recursion',
        why: 'Visits each subset once. Clear to explain.',
      },
      {
        level: 'optimal',
        name: 'Bitmask loop',
        idea: 'Each number 0..2ⁿ−1 is a subset; bit i says whether apple i is in group A.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long[] w = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) total += w[i] = Long.parseLong(st.nextToken());
        long best = Long.MAX_VALUE;
        for (int mask = 0; mask < (1 << n); mask++) {
            long a = 0;
            for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) a += w[i];
            best = Math.min(best, Math.abs(total - 2 * a));
        }
        System.out.println(best);
    }
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'About 2·10^7 simple steps for n = 20.',
        gain: 'Same search with no recursion; the same mask trick is used for many subset problems.',
      },
    ],
    edgeCases: ['n = 1 gives the single weight.', 'Weights up to 10^9 times 20 overflow int: use long.'],
    related: ['cses-1092', 'cses-1158'],
  },
  {
    id: 'cses-1624',
    gist: 'Place 8 queens on an 8×8 board so none attack each other, without using squares marked as reserved. Count the placements.',
    example: 'An empty board has 92 placements.',
    intuition:
      'Every row needs exactly one queen. Place them row by row, and keep three sets of flags: used columns, used "\\" diagonals (r − c) and used "/" diagonals (r + c). A square is safe when none of its three flags is set, so each check is O(1).',
    pattern: {
      name: 'Backtracking with constraint flags',
      signals: ['Place items so none conflict', 'Small board', 'Count all valid arrangements'],
    },
    dryRun: {
      input: 'Smaller board, 4 queens, nothing reserved',
      steps: [
        { note: 'Row 0: try column 0.', state: 'Q . . .' },
        { note: 'Row 1: columns 0, 1 attacked; try 2.', state: '. . Q .' },
        { note: 'Row 2: every column attacked: backtrack.', state: 'undo row 1' },
        { note: 'Row 1 column 3, then row 2 column 1, then row 3 stuck: backtrack further.', state: 'undo row 0' },
        { note: 'Row 0 column 1 leads to a full placement.', state: '. Q . . | . . . Q | Q . . . | . . Q .' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'One queen per row, check at the end',
        idea: 'Try all 8⁸ ways to choose a column per row, then validate.',
        code: java`
int count(char[][] g) {
    int cnt = 0;
    int[] col = new int[8];
    for (int code = 0; code < (1 << 24); code++) {      // 8 rows × 3 bits = one column per row
        for (int r = 0; r < 8; r++) col[r] = (code >> (3 * r)) & 7;
        boolean ok = true;
        for (int i = 0; i < 8 && ok; i++) {
            if (g[i][col[i]] == '*') ok = false;
            for (int j = i + 1; j < 8 && ok; j++)
                if (col[i] == col[j] || Math.abs(col[i] - col[j]) == j - i) ok = false;
        }
        if (ok) cnt++;
    }
    return cnt;
}`,
        tc: 'O(8⁸ · 8²)',
        sc: 'O(8)',
        why: 'About a billion checks: too slow.',
      },
      {
        level: 'optimal',
        name: 'Backtrack with flags',
        idea: 'Place a queen in row r only where column and both diagonals are free; undo after recursing.',
        code: java`
import java.io.*;

public class Main {
    static char[][] g = new char[8][];
    static boolean[] col = new boolean[8], d1 = new boolean[15], d2 = new boolean[15];
    static int count = 0;

    static void place(int r) {
        if (r == 8) { count++; return; }
        for (int c = 0; c < 8; c++) {
            if (g[r][c] == '*' || col[c] || d1[r - c + 7] || d2[r + c]) continue;
            col[c] = d1[r - c + 7] = d2[r + c] = true;
            place(r + 1);
            col[c] = d1[r - c + 7] = d2[r + c] = false;
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        for (int i = 0; i < 8; i++) g[i] = br.readLine().trim().toCharArray();
        place(0);
        System.out.println(count);
    }
}`,
        tc: 'Far below 8!: the board prunes most branches',
        sc: 'O(8)',
        why: 'Conflicts are caught as soon as a queen is placed, not at the end.',
        gain: 'Pruning early cuts millions of dead branches.',
      },
    ],
    edgeCases: ['A fully reserved row gives 0.', 'The "\\" diagonal index r − c can be negative, so shift it by 7.'],
    related: ['/t/recursion-backtracking', 'cses-1072'],
    viz: 'queens',
  },
];
