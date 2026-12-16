import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 900, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_900_D: Lesson[] = [
  {
    id: 'cf-1624B',
    gist: 'Multiply exactly one of a, b, c by some positive whole number m. Can a, b, c (in this order) then form an arithmetic progression?',
    example: '10 5 30 → YES (multiply b by 4: 10 20 30).',
    intuition:
      'In an arithmetic progression the middle is the average of the ends: 2b = a + c. Try each number as the one to change. If you change a, the new a must be 2b − c, so check that it is positive and a multiple of a. Same idea for c. If you change b, the new b is (a + c) / 2, so it must be a whole number and a multiple of b.',
    pattern: { name: 'Solve for the unknown, then check divisibility', signals: ['Exactly one value may be scaled', 'A fixed relation between three values', 'Try each choice separately'] },
    dryRun: {
      input: '2 6 3',
      steps: [
        { note: 'Change a: need 2·6 − 3 = 9, a multiple of 2?', state: 'no' },
        { note: 'Change b: need (2 + 3) / 2 = 2.5.', state: 'not whole' },
        { note: 'Change c: need 2·6 − 2 = 10, a multiple of 3?', state: 'no' },
        { note: 'Answer.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try many values of m',
        idea: 'For m = 1, 2, …, multiply each of a, b, c in turn and test 2b = a + c.',
        code: java`
boolean can(long a, long b, long c) {
    for (long m = 1; m <= 200_000_000L; m++)
        if (2 * b == a * m + c || 2 * b * m == a + c || 2 * b == a + c * m) return true;
    return false;
}`,
        tc: 'O(max value) per test',
        sc: 'O(1)',
        why: 'Up to 2·10⁸ steps for each of 10⁴ tests.',
      },
      {
        level: 'optimal',
        name: 'Three divisibility checks',
        idea: 'YES if (2b − c > 0 and divisible by a), or (a + c even and (a + c)/2 divisible by b), or (2b − a > 0 and divisible by c).',
        gain: 'Each choice has exactly one target value, so no loop over m.',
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
            long na = 2 * b - c, nc = 2 * b - a;
            boolean ok = (na > 0 && na % a == 0)
                    || ((a + c) % 2 == 0 && ((a + c) / 2) % b == 0)
                    || (nc > 0 && nc % c == 0);
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'A few arithmetic checks.',
      },
    ],
    edgeCases: ['Already an AP: m = 1 works, YES.', 'The new value must be positive: 2b − c ≤ 0 rules out changing a.', 'Order is fixed; you cannot swap the numbers.'],
    related: ['cf-1814A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1607B',
    gist: 'A grasshopper starts at x₀. On jump k it moves k steps: left if it is on an even number, right if odd. Where is it after n jumps? Both x₀ and n go up to 10¹⁴.',
    example: 'x₀ = 0, n = 2 → 1 (0 → −1 → 1).',
    intuition:
      'Simulate a few steps from an even start: after 4 jumps it is back where it started, and the pattern of offsets repeats every 4 jumps. From an even start the offset after n jumps is 0, −n, +1, n + 1 for n mod 4 = 0, 1, 2, 3. From an odd start everything mirrors, so flip the sign.',
    pattern: { name: 'Find the cycle by simulating small cases', signals: ['A rule applied step by step', 'n too big to simulate', 'Parity drives the rule'] },
    dryRun: {
      input: 'x₀ = 10, n = 10',
      steps: [
        { note: '10 is even.', state: 'use the even pattern' },
        { note: '10 mod 4 = 2.', state: 'offset +1' },
        { note: 'Answer.', state: '11' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every jump',
        idea: 'Loop k = 1..n and move left or right by k.',
        code: java`
long where(long x, long n) {
    for (long k = 1; k <= n; k++) x = (x % 2 == 0) ? x - k : x + k;
    return x;
}`,
        tc: 'O(n), up to 10¹⁴',
        sc: 'O(1)',
        why: 'Far too slow, but run it for n = 0..8 to spot the pattern.',
      },
      {
        level: 'optimal',
        name: 'Use n mod 4',
        idea: 'd = {0, −n, 1, n + 1}[n mod 4]. Answer x₀ + d if x₀ is even, x₀ − d if odd.',
        gain: 'The 4-step cycle turns 10¹⁴ jumps into one lookup.',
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
            long x = Long.parseLong(tk.nextToken());
            long n = Long.parseLong(tk.nextToken());
            long r = n % 4;
            long d = r == 0 ? 0 : r == 1 ? -n : r == 2 ? 1 : n + 1;
            out.append(Math.floorMod(x, 2) == 0 ? x + d : x - d).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'One lookup.',
      },
    ],
    edgeCases: ['Negative odd x₀: in Java, −3 % 2 is −1, so test parity with Math.floorMod or x % 2 != 0.', 'n = 0: no movement.', 'Values reach 10¹⁴: read with Long.parseLong.'],
    related: ['cf-1899A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1606A',
    gist: 'A string of a and b. Change as few letters as possible so the number of "ab" pairs equals the number of "ba" pairs, and print the result.',
    example: 'abbb → abba (or bbbb).',
    intuition:
      'Walk along the string: every switch from a to b is an "ab", every switch from b to a is a "ba". Switches alternate, so the counts are equal exactly when the string starts and ends with the same letter. If it does, change nothing. If it does not, one change fixes it: set the last letter to match the first.',
    pattern: { name: 'Only the ends matter', signals: ['Counts of transitions between two letters', 'Transitions alternate direction', 'Minimal edits'] },
    dryRun: {
      input: 'abbaab',
      steps: [
        { note: 'First letter a, last letter b.', state: 'differ' },
        { note: 'Set the last letter to a.', state: 'abbaaa' },
        { note: 'ab: 1, ba: 1.', state: 'balanced with 1 change' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every single change',
        idea: 'If already balanced, stop. Otherwise flip each position in turn and test.',
        code: java`
String fix(String s) {
    if (balanced(s)) return s;
    char[] c = s.toCharArray();
    for (int i = 0; i < c.length; i++) {
        c[i] = c[i] == 'a' ? 'b' : 'a';
        if (balanced(new String(c))) return new String(c);
        c[i] = c[i] == 'a' ? 'b' : 'a';
    }
    return s;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Works, but the ends argument says only position 0 or n − 1 ever needs to change.',
      },
      {
        level: 'optimal',
        name: 'Match the last letter to the first',
        idea: 'If s[0] ≠ s[n − 1], replace s[n − 1] with s[0].',
        gain: 'No counting at all.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            char[] s = br.readLine().trim().toCharArray();
            s[s.length - 1] = s[0];
            out.append(s).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'One assignment and printing.',
      },
    ],
    edgeCases: ['Length 1: already balanced.', 'Any minimal answer is accepted, so changing the first letter instead is also fine.'],
    related: ['cf-1791C', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1582B',
    gist: 'Count the subsequences whose sum is exactly the total minus 1.',
    example: '3 0 2 1 1 → 4.',
    intuition:
      'Removing elements must take away exactly 1 from the total. That means removing exactly one 1 and any number of 0s (removing a 0 changes nothing). With c₁ ones and c₀ zeros, that is c₁ · 2^c₀ subsequences.',
    pattern: { name: 'Count by choices: multiply independent options', signals: ['Counting subsequences', 'A sum target very close to the total', 'Zeros are free to include or drop'] },
    dryRun: {
      input: '3 0 2 1 1',
      steps: [
        { note: 'Ones and zeros.', state: 'c₁ = 2, c₀ = 1' },
        { note: 'Pick which 1 to drop.', state: '2 ways' },
        { note: 'Each 0 is in or out.', state: '2¹ = 2 ways' },
        { note: 'Multiply.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every subsequence',
        idea: 'Loop over all 2ⁿ masks and count those with sum s − 1.',
        code: java`
long count(long[] a) {
    long s = 0, c = 0;
    for (long v : a) s += v;
    for (long mask = 0; mask < 1L << a.length; mask++) {
        long sum = 0;
        for (int i = 0; i < a.length; i++) if ((mask >> i & 1) == 1) sum += a[i];
        if (sum == s - 1) c++;
    }
    return c;
}`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(1)',
        why: 'n can be 60.',
      },
      {
        level: 'optimal',
        name: 'c₁ · 2^c₀',
        idea: 'Count ones and zeros, then multiply.',
        gain: 'The structure of a "missing 1" leaves only one kind of choice.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long ones = 0;
            int zeros = 0;
            for (int i = 0; i < n; i++) {
                st.nextToken();
                if (st.nval == 1) ones++;
                else if (st.nval == 0) zeros++;
            }
            out.append(ones << zeros).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'At most 2⁵⁹, which fits in a long.',
      },
    ],
    edgeCases: ['No 1s: 0.', 'Total is 1 (one 1 and zeros): includes the empty subsequence.', 'Use a long shift: 1 << 40 overflows an int.'],
    related: ['cses-1617', '/t/recursion-backtracking'],
  },
  {
    id: 'cf-1559A',
    gist: 'An operation picks a block and replaces each element with its AND with the element mirrored inside the block. You can repeat it as often as you like. What is the smallest possible maximum?',
    example: '3 11 3 7 → 3.',
    intuition:
      'AND can only clear bits, never set them, so no element can go below the AND of the whole array. And you can reach it: taking the AND of any two neighbours (a block of length 2) and spreading it around lets every element become the AND of everything. So the answer is a₁ & a₂ & … & aₙ.',
    pattern: { name: 'AND only shrinks: take the AND of all', signals: ['Repeated bitwise AND operations', 'Minimise the maximum', 'Operations can be repeated freely'] },
    dryRun: {
      input: '11 7 15 3 7',
      steps: [
        { note: '11 & 7.', state: '3' },
        { note: '& 15.', state: '3' },
        { note: '& 3 & 7.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Apply operations until nothing changes',
        idea: 'Repeatedly apply every length-2 block until the array stops changing, then take the max.',
        code: java`
long minMax(long[] a) {
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i + 1 < a.length; i++) {
            long v = a[i] & a[i + 1];
            if (v != a[i] || v != a[i + 1]) { a[i] = a[i + 1] = v; changed = true; }
        }
    }
    long m = 0;
    for (long v : a) m = Math.max(m, v);
    return m;
}`,
        tc: 'O(n² · bits)',
        sc: 'O(1)',
        why: 'It ends at the AND of everything, which a single pass computes directly.',
      },
      {
        level: 'optimal',
        name: 'AND of the whole array',
        idea: 'Answer = a₁ & a₂ & … & aₙ.',
        gain: 'One pass, using the fact that AND never sets a bit.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int all = -1;
            for (int i = 0; i < n; i++) { st.nextToken(); all &= (int) st.nval; }
            out.append(all).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'Start from all bits set (−1) so the first AND keeps the first value.',
      },
    ],
    edgeCases: ['n = 1: the value itself.', 'A 0 anywhere makes the answer 0.', 'Start the AND at −1 (all ones), not 0.'],
    related: ['cf-1805A', 'cf-1869A', '/t/arrays-hashing'],
  },
];
