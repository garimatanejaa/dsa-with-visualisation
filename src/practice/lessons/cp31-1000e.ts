import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1000, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1000_E: Lesson[] = [
  {
    id: 'cf-1411B',
    gist: 'A number is fair if every non-zero digit divides it. Find the smallest fair number that is at least n (n up to 10¹⁸).',
    example: '282 → 288.',
    intuition:
      'Any multiple of 2520 (the LCM of 1 … 9) is divisible by every digit, so it is fair. That means a fair number is never more than 2520 steps away. Just try n, n + 1, n + 2, … and check each one by its digits. In practice the gap is much smaller.',
    pattern: { name: 'Bounded search using the LCM', signals: ['Divisibility by its own digits', 'n too large to precompute', 'A small LCM bounds the distance'] },
    dryRun: {
      input: '282',
      steps: [
        { note: '282: 282 mod 8 ≠ 0.', state: 'no' },
        { note: '283 … 287: some digit fails.', state: 'no' },
        { note: '288: divisible by 2 and 8.', state: 'yes' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check with the full divisor list',
        idea: 'Same search, but rebuild the set of digits as strings and test each with BigInteger.',
        code: java`
long fair(long n) {
    for (long x = n; ; x++) {
        boolean ok = true;
        for (char c : Long.toString(x).toCharArray())
            if (c != '0' && x % (c - '0') != 0) { ok = false; break; }
        if (ok) return x;
    }
}`,
        tc: 'O(2520 · 19) worst case',
        sc: 'O(19)',
        why: 'This already passes once you know the 2520 bound. The optimal version just avoids string work.',
      },
      {
        level: 'optimal',
        name: 'Step forward, check digits arithmetically',
        idea: 'For x = n, n + 1, …, peel digits with % 10 and stop at the first fair x.',
        gain: 'No strings, at most 2520 tries.',
        code: java`
import java.io.*;

public class Main {
    static boolean fair(long x) {
        for (long y = x; y > 0; y /= 10) {
            long d = y % 10;
            if (d != 0 && x % d != 0) return false;
        }
        return true;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long x = Long.parseLong(br.readLine().trim());
            while (!fair(x)) x++;
            out.append(x).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(2520 · 19) per test',
        sc: 'O(1)',
        why: 'n + 2520 is still far below the long limit.',
      },
    ],
    edgeCases: ['n is already fair: print n.', 'n = 10¹⁸: read with Long.parseLong, not StreamTokenizer.', 'Zeros are skipped.'],
    related: ['cf-1475A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1374C',
    gist: 'A bracket string with equal ( and ). One move takes a character to the front or the back. Fewest moves to make it valid?',
    example: '())()()( → 1.',
    intuition:
      'Read left to right keeping the balance (+1 for (, −1 for )). Each time the balance would dip below 0, that ) has no partner; moving it to the end fixes it and costs one move. Keep the balance at 0 instead of going negative. Equivalently, the answer is how deep the balance would sink: −(minimum prefix balance).',
    pattern: { name: 'Running balance for brackets', signals: ['Brackets', 'Fix with moves to the ends', 'Equal counts guaranteed'] },
    dryRun: {
      input: ')))((((())',
      steps: [
        { note: 'Balance −1, −2, −3.', state: 'lowest so far −3' },
        { note: 'Then rises and ends at 0.', state: 'never lower' },
        { note: 'Answer.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS over strings',
        idea: 'Each state is a string; each move takes one character to the front or back. BFS until valid.',
        code: java`
int bfs(String s) {
    Map<String, Integer> d = new HashMap<>();
    ArrayDeque<String> q = new ArrayDeque<>();
    d.put(s, 0); q.add(s);
    while (!q.isEmpty()) {
        String x = q.poll();
        if (valid(x)) return d.get(x);
        for (int i = 0; i < x.length(); i++) {
            String rest = x.substring(0, i) + x.substring(i + 1);
            for (String y : new String[]{x.charAt(i) + rest, rest + x.charAt(i)})
                if (!d.containsKey(y)) { d.put(y, d.get(x) + 1); q.add(y); }
        }
    }
    return -1;
}`,
        tc: 'Exponential in n',
        sc: 'Exponential',
        why: 'Fine for n ≤ 8 to test, hopeless for n = 50.',
      },
      {
        level: 'optimal',
        name: 'Lowest prefix balance',
        idea: 'Track the balance and its minimum. Answer = −minimum.',
        gain: 'One pass, no search.',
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
            int bal = 0, min = 0;
            for (int i = 0; i < s.length(); i++) {
                bal += s.charAt(i) == '(' ? 1 : -1;
                min = Math.min(min, bal);
            }
            out.append(-min).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'One counter and its minimum.',
      },
    ],
    edgeCases: ['Already valid: the balance never goes below 0, answer 0.', ')(: one move.'],
    related: ['/t/stacks-queues', '/t/greedy'],
  },
  {
    id: 'cf-1362A',
    gist: 'Turn a into b by multiplying or dividing by 2, 4 or 8 (division only when exact). Fewest operations, or −1.',
    example: '96 → 3: two operations (÷8, ÷4).',
    intuition:
      'Every operation changes x by a power of two, so b / a (or a / b) must be a power of two, 2ᵏ. If it is not, print −1. Each operation moves the exponent by at most 3, so you need ⌈k / 3⌉ operations, and you can always reach it by using 8 as much as possible.',
    pattern: { name: 'Reduce to an exponent, then divide by the biggest step', signals: ['Multiply or divide by powers of two', 'Fewest operations', 'Values up to 10¹⁸'] },
    dryRun: {
      input: 'a = 1001, b = 1100611139403776',
      steps: [
        { note: 'b / a.', state: '2⁴⁰' },
        { note: 'k = 40.', state: '⌈40 / 3⌉' },
        { note: 'Answer.', state: '14' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS on values',
        idea: 'BFS from a with the six moves until reaching b, capping values.',
        code: java`
int bfs(long a, long b, long cap) {
    Map<Long, Integer> d = new HashMap<>();
    ArrayDeque<Long> q = new ArrayDeque<>();
    d.put(a, 0); q.add(a);
    while (!q.isEmpty()) {
        long x = q.poll();
        if (x == b) return d.get(x);
        for (long f : new long[]{2, 4, 8}) {
            if (x <= cap / f && !d.containsKey(x * f)) { d.put(x * f, d.get(x) + 1); q.add(x * f); }
            if (x % f == 0 && !d.containsKey(x / f)) { d.put(x / f, d.get(x) + 1); q.add(x / f); }
        }
    }
    return -1;
}`,
        tc: 'Depends on the cap',
        sc: 'Depends on the cap',
        why: 'Works on small numbers but needs a guessed cap.',
      },
      {
        level: 'optimal',
        name: 'Power-of-two ratio',
        idea: 'Let big / small = r. If small does not divide big, or r is not a power of two, −1. Else k = log₂ r and answer ⌈k / 3⌉.',
        gain: 'O(1) per test.',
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
            long a = Long.parseLong(tk.nextToken()), b = Long.parseLong(tk.nextToken());
            long big = Math.max(a, b), small = Math.min(a, b);
            if (big % small != 0) { out.append(-1).append('\n'); continue; }
            long r = big / small;
            if ((r & (r - 1)) != 0) { out.append(-1).append('\n'); continue; }
            int k = Long.numberOfTrailingZeros(r);
            out.append((k + 2) / 3).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1)',
        sc: 'O(1)',
        why: 'numberOfTrailingZeros gives log₂ of a power of two.',
      },
    ],
    edgeCases: ['a = b: 0.', 'Ratio 3, 5, …: −1.', 'Values up to 10¹⁸: read with Long.parseLong.'],
    related: ['cf-1374B', 'cf-1475A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1312B',
    gist: 'Reorder an array so that the values j − aⱼ are all different.',
    example: '1 1 3 5 → 5 3 1 1.',
    intuition:
      'Sort in decreasing order. Then for i < j, aᵢ ≥ aⱼ and i < j, so i − aᵢ < j − aⱼ strictly. All values differ automatically.',
    pattern: { name: 'Sort to make a difference strictly increasing', signals: ['Rearrange to make index minus value unique', 'Any valid order accepted', 'A guaranteed answer'] },
    dryRun: {
      input: '3 2 1 5 6 4',
      steps: [
        { note: 'Sort descending.', state: '6 5 4 3 2 1' },
        { note: 'i − aᵢ (1-based).', state: '−5, −3, −1, 1, 3, 5' },
        { note: 'All different.', state: 'good' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try permutations until one works',
        idea: 'Generate permutations and test the condition.',
        code: java`
boolean good(int[] a) {
    Set<Integer> seen = new HashSet<>();
    for (int i = 0; i < a.length; i++) if (!seen.add(i - a[i])) return false;
    return true;
}
// Try permutations of a until good(perm) is true.`,
        tc: 'O(n! · n) worst case',
        sc: 'O(n)',
        why: 'n = 100 is far too many permutations.',
      },
      {
        level: 'optimal',
        name: 'Sort descending',
        idea: 'Print the array from largest to smallest.',
        gain: 'A one-line argument instead of a search.',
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
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; }
            Arrays.sort(a);
            for (int i = n - 1; i >= 0; i--) out.append(a[i]).append(i > 0 ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sort ascending and print backwards.',
      },
    ],
    edgeCases: ['Equal values are fine: the index part still increases.', 'n = 1: any order.', 'Your order can differ from the sample.'],
    related: ['cf-1614B', '/t/sorting'],
  },
  {
    id: 'cf-1155A',
    gist: 'Reverse exactly one substring to make the string smaller in dictionary order, or say it is impossible.',
    example: 'abacaba → YES, 2 3 (gives aabcaba).',
    intuition:
      'If the letters never go down (each letter ≤ the next), every reversal can only make the string equal or larger, so NO. Otherwise there is a spot where s[i] > s[i + 1]. Reversing just those two letters puts the smaller one first at position i, and everything before stays the same, so the string gets smaller.',
    pattern: { name: 'Find the first descent', signals: ['Make a string lexicographically smaller', 'One reversal or swap', 'Any valid answer accepted'] },
    dryRun: {
      input: 'abacaba',
      steps: [
        { note: 'a ≤ b.', state: 'keep going' },
        { note: 'b > a at positions 2, 3.', state: 'descent' },
        { note: 'Answer.', state: 'YES 2 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every substring',
        idea: 'Reverse every s[l..r] and compare with s.',
        code: java`
int[] find(String s) {
    for (int l = 0; l < s.length(); l++)
        for (int r = l + 1; r < s.length(); r++) {
            String t = s.substring(0, l) + new StringBuilder(s.substring(l, r + 1)).reverse() + s.substring(r + 1);
            if (t.compareTo(s) < 0) return new int[]{l + 1, r + 1};
        }
    return null;
}`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'n reaches 3 · 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Swap the first descending pair',
        idea: 'Find i with s[i] > s[i + 1]; answer i + 1, i + 2. If none, NO.',
        gain: 'A single scan.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String s = br.readLine().trim();
        for (int i = 0; i + 1 < n; i++)
            if (s.charAt(i) > s.charAt(i + 1)) {
                System.out.println("YES\n" + (i + 1) + " " + (i + 2));
                return;
            }
        System.out.println("NO");
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) for the string',
        why: 'One pass.',
      },
    ],
    edgeCases: ['Sorted string (including all equal letters): NO.', 'This problem has a single test, not t tests.', 'Your positions can differ from the sample.'],
    related: ['cf-1380A', '/t/arrays-hashing'],
  },
];
