import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 800, fourth batch. Statements read on Codeforces; all text here is our own. */
export const CP31_800_D: Lesson[] = [
  {
    id: 'cf-1766A',
    gist: 'A number is "extremely round" if exactly one of its digits is non-zero, like 7, 30 or 500. Count such numbers from 1 to n.',
    example: 'n = 42 → 13 (1 to 9, then 10, 20, 30, 40).',
    intuition:
      'For every number of digits there are exactly 9 round numbers: d followed by zeros, for d = 1..9. If n has L digits and starts with digit f, all shorter lengths give 9 each, and at length L the round numbers f000… and below fit, which is f of them.',
    pattern: { name: 'Count by number of digits', signals: ['A property defined by the digits', 'Count up to n', 'Few qualifying numbers per length'] },
    dryRun: {
      input: 'n = 111',
      steps: [
        { note: 'n has 3 digits.', state: 'lengths 1 and 2 give 9 + 9 = 18' },
        { note: 'Leading digit is 1.', state: 'only 100 fits at length 3' },
        { note: 'Total.', state: '19' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every number up to n',
        idea: 'Count numbers with exactly one non-zero digit.',
        code: java`
int count(int n) {
    int c = 0;
    for (int x = 1; x <= n; x++) {
        int nz = 0;
        for (int y = x; y > 0; y /= 10) if (y % 10 != 0) nz++;
        if (nz == 1) c++;
    }
    return c;
}`,
        tc: 'O(n log n) per test',
        sc: 'O(1)',
        why: 'With 10⁴ tests and n up to 10⁶, that is about 6·10¹⁰ steps.',
      },
      {
        level: 'better',
        name: 'Precompute once',
        idea: 'Build prefix counts for 1..999999 once, then answer each test by lookup.',
        gain: 'The work no longer repeats for every test.',
        code: java`
int[] pre = new int[1_000_000];
for (int x = 1; x < pre.length; x++) {
    int y = x;
    while (y % 10 == 0) y /= 10;
    pre[x] = pre[x - 1] + (y < 10 ? 1 : 0);
}
// answer = pre[n]`,
        tc: 'O(N) once, O(1) per test',
        sc: 'O(N)',
        why: 'Fast, but uses a million-entry table for something a formula gives.',
      },
      {
        level: 'optimal',
        name: 'Formula',
        idea: 'Answer = 9 · (digits − 1) + first digit.',
        gain: 'No table and no loop over numbers.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String s = br.readLine().trim();
            out.append(9 * (s.length() - 1) + (s.charAt(0) - '0')).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(digits) per test',
        sc: 'O(1)',
        why: 'Reads the number as text.',
      },
    ],
    edgeCases: ['n = 1: 1.', 'n = 999999: 9 · 6 = 54.', 'n just below a round number (like 99): 18.'],
    related: ['cf-1814A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1862B',
    gist: 'From a sequence a, someone kept the first element and every element at least as big as the one right before it in a. You get the kept sequence b. Build any a that produces exactly b.',
    example: 'b = 4 6 3 → a = 4 6 3 3 works.',
    intuition:
      'Where b goes up or stays level, copy it: it will be kept. Where b drops from bᵢ₋₁ to bᵢ, bᵢ would be thrown away because it is smaller than what came before. Fix that by putting an extra copy of bᵢ just before it. The extra copy is dropped (it is below bᵢ₋₁), and then the real bᵢ is kept because it equals the copy.',
    pattern: { name: 'Constructive: insert a helper element', signals: ['Rebuild an input from a filtered output', 'Each element only compares with its neighbour', 'Output length may be up to 2n'] },
    dryRun: {
      input: 'b = 1 7 9 5 7',
      steps: [
        { note: '1, 7, 9 go up: copy them.', state: 'a = 1 7 9' },
        { note: '5 < 9: add an extra 5 first.', state: 'a = 1 7 9 5 5' },
        { note: '7 ≥ 5: copy.', state: 'a = 1 7 9 5 5 7' },
        { note: 'Filter check: 1 7 9 keep, 5 drop, 5 keep, 7 keep.', state: '1 7 9 5 7 ✓' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search over small insertions',
        idea: 'Try inserting nothing, or one extra value v (from 1 to bᵢ), before each bᵢ, and keep a choice that makes the filter return b. Checking every combination is a search.',
        code: java`
// For each position, try "no insert" or "insert v" for v in 1..b[i],
// run the filter on the result, and stop at the first match.
java.util.List<Long> filter(java.util.List<Long> a) {
    java.util.List<Long> kept = new java.util.ArrayList<>();
    for (int i = 0; i < a.size(); i++)
        if (i == 0 || a.get(i) >= a.get(i - 1)) kept.add(a.get(i));
    return kept;
}`,
        tc: 'Exponential in n',
        sc: 'O(n)',
        why: 'Hopeless at n = 2·10⁵, but writing the filter makes the rule clear: each element is compared with the one right before it in a.',
      },
      {
        level: 'optimal',
        name: 'Duplicate each value after a drop',
        idea: 'Print b₁. For each i > 1, print bᵢ twice if bᵢ < bᵢ₋₁, else once.',
        gain: 'Each step is easy to check against the filter rule, and the length stays at most 2n.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            StringBuilder a = new StringBuilder();
            int m = 0;
            long prev = 0;
            for (int i = 0; i < n; i++) {
                st.nextToken(); long x = (long) st.nval;
                if (i > 0 && x < prev) { a.append(x).append(' '); m++; }
                a.append(x).append(' '); m++;
                prev = x;
            }
            out.append(m).append('\n').append(a.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'One pass.',
      },
    ],
    edgeCases: ['Non-decreasing b: a = b.', 'Equal neighbours count as "at least", so no extra copy.', 'Any valid a is accepted, so yours may differ from the sample.'],
    related: ['cf-1831A', 'cf-1783A', '/t/greedy'],
  },
  {
    id: 'cf-1859A',
    gist: 'Split the array into two non-empty groups b and c so that no element of c divides any element of b. Print the groups, or −1.',
    example: '2 2 2 → −1. 1 3 5 → b = 1, c = 3 5.',
    intuition:
      'A number can only divide numbers at least as big as itself. So put every copy of the minimum into b and everything else into c. Each element of c is bigger than everything in b, so it cannot divide any of them. This fails only when every element equals the minimum, and then any split puts equal numbers on both sides, which divide each other.',
    pattern: { name: 'Split by the minimum', signals: ['Divisibility between two groups', 'A divisor is never bigger than what it divides', 'Any valid split is accepted'] },
    dryRun: {
      input: '1 7 7 2 9 1 4',
      steps: [
        { note: 'Minimum is 1.', state: 'b = 1 1' },
        { note: 'Everything else goes to c.', state: 'c = 7 7 2 9 4' },
        { note: 'Each element of c is larger than 1, so it cannot divide 1.', state: 'valid' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'For each of the 2ⁿ ways to assign elements, check the divisibility rule.',
        code: java`
boolean valid(long[] b, long[] c) {
    for (long x : c) for (long y : b) if (y % x == 0) return false;
    return b.length > 0 && c.length > 0;
}
// try every bitmask of n elements and call valid(...)`,
        tc: 'O(2ⁿ · n²)',
        sc: 'O(n)',
        why: 'n can be 100.',
      },
      {
        level: 'optimal',
        name: 'Minimums in b, the rest in c',
        idea: 'If all elements are equal, −1. Otherwise b = all copies of the minimum, c = the rest.',
        gain: 'One observation about divisors replaces the search.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long[] a = new long[n];
            long min = Long.MAX_VALUE;
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; min = Math.min(min, a[i]); }
            StringBuilder b = new StringBuilder(), c = new StringBuilder();
            int lb = 0, lc = 0;
            for (long x : a) {
                if (x == min) { b.append(x).append(' '); lb++; }
                else { c.append(x).append(' '); lc++; }
            }
            if (lc == 0) out.append("-1\n");
            else out.append(lb).append(' ').append(lc).append('\n')
                    .append(b.toString().trim()).append('\n')
                    .append(c.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'Two passes.',
      },
    ],
    edgeCases: ['All equal: −1.', 'Several copies of the minimum: all of them go to b, otherwise one in c would divide one in b.', 'Your split may differ from the sample and still be accepted.'],
    related: ['cf-1789A', '/t/greedy'],
  },
];
