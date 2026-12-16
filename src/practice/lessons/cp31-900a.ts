import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31: the last rating-800 problem we could read, then rating 900. Statements read on Codeforces; all text is our own. */
export const CP31_900_A: Lesson[] = [
  {
    id: 'cf-1857A',
    gist: 'Colour every element red or blue, using both colours, so that the red sum and the blue sum are both even or both odd. Is it possible?',
    example: '4 7 → NO (one sum is 4, the other 7).',
    intuition:
      'Two numbers have the same parity exactly when their total is even. The two colour sums add up to the whole array\'s sum, so the answer is YES exactly when the total is even. Any split then works, for example one element against the rest.',
    pattern: { name: 'Parity of the total', signals: ['Split into two groups', 'Only parity is compared', 'The two groups always add up to a fixed total'] },
    dryRun: {
      input: '5 4 3 2 1',
      steps: [
        { note: 'Total.', state: '15' },
        { note: 'Odd, so the two parts always have different parity.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every colouring',
        idea: 'Check all 2ⁿ splits where both colours are used.',
        code: java`
boolean can(int[] a) {
    int n = a.length;
    for (int mask = 1; mask < (1 << n) - 1; mask++) {
        int r = 0, b = 0;
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) r += a[i]; else b += a[i];
        if (r % 2 == b % 2) return true;
    }
    return false;
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(1)',
        why: 'n goes up to 50, so 2⁵⁰ splits.',
      },
      {
        level: 'optimal',
        name: 'Check the total',
        idea: 'YES if the sum is even, else NO.',
        gain: 'The two sums are tied together by the total, so there is nothing to search.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int sum = 0;
            for (int i = 0; i < n; i++) { st.nextToken(); sum += (int) st.nval; }
            out.append(sum % 2 == 0 ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One sum.',
      },
    ],
    edgeCases: ['n = 2 with one odd and one even: NO.', 'All odd with an even count: YES.'],
    related: ['cf-1834A', 'cf-1814A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1904A',
    gist: 'A knight moves a squares one way and b the other (in any of the 8 directions). Given a king and a queen on an infinite board, count the squares from which such a knight attacks both.',
    example: 'a = 2, b = 1, king (0,0), queen (3,3) → 2.',
    intuition:
      'A square attacks the king exactly when it is one knight move away from the king, so the candidates are the (at most 8) squares a knight move from the king. Do the same for the queen and count the squares in both lists. When a = b, some of the 8 moves coincide, so use a set to avoid counting a square twice.',
    pattern: { name: 'Intersect two small neighbour sets', signals: ['"Attacks both"', 'A fixed set of moves', 'Infinite board, so do not scan it'] },
    dryRun: {
      input: 'a = 1, b = 1, king (3,1), queen (1,3)',
      steps: [
        { note: 'Moves (±1, ±1): only 4 distinct ones.', state: 'set needed' },
        { note: 'Around the king.', state: '(4,2) (4,0) (2,2) (2,0)' },
        { note: 'Around the queen.', state: '(2,4) (2,2) (0,4) (0,2)' },
        { note: 'Common square.', state: '(2,2) → 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan a box of squares',
        idea: 'Check every square in a box around both pieces and test whether it attacks each.',
        code: java`
int count(long a, long b, long xk, long yk, long xq, long yq) {
    int c = 0;
    long r = a + b;
    for (long x = Math.min(xk, xq) - r; x <= Math.max(xk, xq) + r; x++)
        for (long y = Math.min(yk, yq) - r; y <= Math.max(yk, yq) + r; y++)
            if (attacks(x, y, xk, yk, a, b) && attacks(x, y, xq, yq, a, b)) c++;
    return c;
}`,
        tc: 'O((distance + a + b)²)',
        sc: 'O(1)',
        why: 'Coordinates go to 10⁸, so the box is far too big.',
      },
      {
        level: 'optimal',
        name: 'Two sets of 8',
        idea: 'Put the king\'s 8 knight squares into a set, then count how many of the queen\'s 8 squares are in it (each distinct square once).',
        gain: 'Only 16 squares are ever looked at.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static Set<Long> around(long x, long y, long a, long b) {
        Set<Long> s = new HashSet<>();
        long[][] d = {{a, b}, {b, a}};
        for (long[] m : d)
            for (int sx = -1; sx <= 1; sx += 2)
                for (int sy = -1; sy <= 1; sy += 2)
                    s.add((x + sx * m[0]) * 1_000_000_007L + (y + sy * m[1]));
        return s;
    }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long[] v = new long[6];
            for (int i = 0; i < 6; i++) { st.nextToken(); v[i] = (long) st.nval; }
            Set<Long> k = around(v[2], v[3], v[0], v[1]);
            Set<Long> q = around(v[4], v[5], v[0], v[1]);
            int c = 0;
            for (long p : q) if (k.contains(p)) c++;
            out.append(c).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'At most 8 entries in each set.',
      },
    ],
    edgeCases: ['a = b: only 4 distinct moves; counting all 8 doubles the answer.', 'Pieces far apart: 0.', 'Negative coordinates are fine; the board is infinite.'],
    related: ['cses-1192', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1883B',
    gist: 'Remove exactly k letters from a string. Can the letters left be rearranged into a palindrome?',
    example: 'abc, k = 2 → YES (keep one letter). fagbza, k = 2 → NO.',
    intuition:
      'Letters can be rearranged into a palindrome when at most one letter has an odd count. Removing one copy of an odd-count letter fixes it, so with odd such letters you need at least odd − 1 removals. Any extra removals can be spent in pairs or on the middle letter without breaking anything. So the answer is YES when odd − 1 ≤ k.',
    pattern: { name: 'Palindrome by letter counts', signals: ['Rearrange into a palindrome', 'Only how many of each letter matters', 'Deletions that adjust counts'] },
    dryRun: {
      input: 'bacacd, k = 2',
      steps: [
        { note: 'Counts.', state: 'a2 b1 c2 d1' },
        { note: 'Letters with odd counts.', state: 'b, d → 2' },
        { note: 'Need at least 2 − 1 = 1 removal; k = 2.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of k removals',
        idea: 'Choose which k positions to delete and test the rest.',
        code: java`
// choose k positions out of n, count letters of the rest,
// and check "at most one odd count" for each choice
boolean palin(int[] cnt) {
    int odd = 0;
    for (int c : cnt) if (c % 2 == 1) odd++;
    return odd <= 1;
}`,
        tc: 'O(C(n, k) · n)',
        sc: 'O(n)',
        why: 'Astronomical for n = 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Count odd letters',
        idea: 'odd = number of letters with an odd count. YES if odd − 1 ≤ k.',
        gain: 'Turns a choice of positions into one count over 26 letters.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            tk.nextToken();
            int k = Integer.parseInt(tk.nextToken());
            String s = br.readLine().trim();
            int[] cnt = new int[26];
            for (char c : s.toCharArray()) cnt[c - 'a']++;
            int odd = 0;
            for (int c : cnt) if (c % 2 == 1) odd++;
            out.append(odd - 1 <= k ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + 26) per test',
        sc: 'O(26)',
        why: 'One pass to count.',
      },
    ],
    edgeCases: ['k = 0: just check whether it is already palindrome-able.', 'No odd letters: odd − 1 = −1, always YES.', 'k is strictly less than n, so at least one letter stays.'],
    related: ['cses-1755', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1875A',
    gist: 'A timer starts at b and drops by 1 each second. You have tools that each add xᵢ once, but the timer can never go above a. What is the longest the timer can last?',
    example: 'a = 5, b = 3, tools 1 1 7 → 9.',
    intuition:
      'Use each tool when the timer shows 1, the lowest it can be before running out. Then the timer goes to min(1 + xᵢ, a), a gain of min(xᵢ, a − 1) seconds. Using a tool earlier only loses time to the cap. So the answer is b plus the sum of min(xᵢ, a − 1).',
    pattern: { name: 'Greedy timing: wait until the last moment', signals: ['A value with a cap', 'Boosts you may use whenever you like', 'Maximise total time'] },
    dryRun: {
      input: 'a = 5, b = 3, tools 1 1 7',
      steps: [
        { note: 'Start.', state: 'time 3' },
        { note: 'Tool 1: gain min(1, 4).', state: '+1 → 4' },
        { note: 'Tool 1 again.', state: '+1 → 5' },
        { note: 'Tool 7: capped, gain min(7, 4).', state: '+4 → 9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate second by second',
        idea: 'Tick down; when the timer reaches 1, use the next tool.',
        code: java`
long simulate(long a, long b, long[] x) {
    long time = 0, timer = b;
    int next = 0;
    while (timer > 0) {
        if (timer == 1 && next < x.length) timer = Math.min(a, timer + x[next++]);
        timer--; time++;
    }
    return time;
}`,
        tc: 'O(answer), up to 10¹¹',
        sc: 'O(1)',
        why: 'Each tool can add up to 10⁹ seconds.',
      },
      {
        level: 'optimal',
        name: 'Add the capped gains',
        idea: 'Answer = b + Σ min(xᵢ, a − 1).',
        gain: 'The simulation only ever adds min(xᵢ, a − 1) per tool, so add it directly.',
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
            st.nextToken(); int n = (int) st.nval;
            long total = b;
            for (int i = 0; i < n; i++) { st.nextToken(); total += Math.min((long) st.nval, a - 1); }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'Use long: 100 tools of 10⁹ overflow an int.',
      },
    ],
    edgeCases: ['a = 1: tools add nothing, answer b.', 'All tools smaller than a − 1: add them whole.', 'Sum up to about 10¹¹, so use long.'],
    related: ['cf-1901A', '/t/greedy'],
  },
  {
    id: 'cf-1869A',
    gist: 'One operation picks a block and replaces every element in it with the XOR of that block. Make the whole array zero in at most 8 operations, and print them.',
    example: '1 2 3 0 → one operation on the whole array (1 ⊕ 2 ⊕ 3 ⊕ 0 = 0).',
    intuition:
      'Apply the operation to a block of even length twice. The first time, every element becomes the same value v. The second time, the XOR of an even number of copies of v is 0. So for even n, use the whole array twice. For odd n, zero the first n − 1 elements that way, then do the same with the last two elements.',
    pattern: { name: 'Constructive: XOR of equal values cancels', signals: ['An operation that makes a block uniform', 'XOR of pairs is 0', 'A small fixed budget of operations'] },
    dryRun: {
      input: '1 1 9 9 0 1 8 (n = 7)',
      steps: [
        { note: 'Operation on 1..6.', state: 'all six become 1⊕1⊕9⊕9⊕0⊕1 = 1' },
        { note: 'Operation on 1..6 again: six 1s XOR to 0.', state: '0 0 0 0 0 0 8' },
        { note: 'Operation on 6..7.', state: '0 0 0 0 0 8 8' },
        { note: 'Operation on 6..7 again.', state: 'all 0, 4 operations' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search over operation sequences',
        idea: 'BFS over arrays, trying every block as the next operation, until all zeros.',
        code: java`
// state space: arrays of n values in [0, 127]
// each step tries all n(n+1)/2 blocks
// stop when the array is all zeros or depth exceeds 8`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'The number of reachable arrays explodes, so this is only a thought experiment.',
      },
      {
        level: 'optimal',
        name: 'Even block twice',
        idea: 'n even: (1, n) twice. n odd: (1, n − 1) twice, then (n − 1, n) twice.',
        gain: 'At most 4 operations, no search, and it works for every input.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            for (int i = 0; i < n; i++) st.nextToken();
            if (n % 2 == 0) {
                out.append("2\n1 ").append(n).append("\n1 ").append(n).append('\n');
            } else {
                out.append("4\n1 ").append(n - 1).append("\n1 ").append(n - 1).append('\n');
                out.append(n - 1).append(' ').append(n).append('\n');
                out.append(n - 1).append(' ').append(n).append('\n');
            }
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test (reading)',
        sc: 'O(1)',
        why: 'The values do not even matter.',
      },
    ],
    edgeCases: ['Already all zeros: the same operations still work (0 operations is also fine).', 'n = 3: (1,2) twice, then (2,3) twice.', 'Any valid list of at most 8 operations is accepted.'],
    related: ['cf-1805A', '/t/arrays-hashing'],
  },
];
