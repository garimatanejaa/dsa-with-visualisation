import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 800, third batch. Statements read on Codeforces; all text here is our own. */
export const CP31_800_C: Lesson[] = [
  {
    id: 'cf-1805A',
    gist: 'Find a number x (below 256) such that after XOR-ing x into every element, the XOR of the whole array is 0. Print −1 if none exists.',
    example: '1 2 5 → 6, because (1⊕6) ⊕ (2⊕6) ⊕ (5⊕6) = 0.',
    intuition:
      'Let X be the XOR of the array. XOR-ing x into all n elements adds x to the total n times, and x ⊕ x = 0, so only the parity of n matters. If n is odd, the total becomes X ⊕ x, which is 0 exactly when x = X. If n is even, x cancels out, so the answer depends only on whether X is already 0.',
    pattern: { name: 'XOR cancels in pairs', signals: ['The same value XOR-ed into every element', 'A condition on the XOR of everything', 'Small value range (below 256) that tempts brute force'] },
    dryRun: {
      input: '1 2 5 (n = 3)',
      steps: [
        { note: 'X = 1 ⊕ 2 ⊕ 5.', state: '1 ⊕ 2 = 3, 3 ⊕ 5 = 6' },
        { note: 'n is odd, so the new total is X ⊕ x.', state: 'need x = 6' },
        { note: 'Answer.', state: '6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try all 256 values of x',
        idea: 'For each x from 0 to 255, XOR it into every element and check the total.',
        code: java`
int find(int[] a) {
    for (int x = 0; x < 256; x++) {
        int total = 0;
        for (int v : a) total ^= v ^ x;
        if (total == 0) return x;
    }
    return -1;
}`,
        tc: 'O(256 · n) per test',
        sc: 'O(1)',
        why: 'Passes, but misses the reason the answer is so simple.',
      },
      {
        level: 'optimal',
        name: 'Use the parity of n',
        idea: 'n odd: print X. n even: print 0 if X = 0, else −1.',
        gain: 'One pass for X and no search over x.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int x = 0;
            for (int i = 0; i < n; i++) { st.nextToken(); x ^= (int) st.nval; }
            if (n % 2 == 1) out.append(x);
            else out.append(x == 0 ? 0 : -1);
            out.append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One XOR per element.',
      },
    ],
    edgeCases: ['n even and X = 0: any x works, so 0 is fine (the sample prints 3, also valid).', 'n = 1: x = a₁.', 'X is below 256 automatically, since every aᵢ is.'],
    related: ['cf-1890A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1791C',
    gist: 'A binary string was built by repeatedly adding a 0 at one end and a 1 at the other. Given the final string, how short could the starting string have been?',
    example: '1010110 → 3 (peel 1…0, then 0…1, leaving 101).',
    intuition:
      'Undo the operations from the outside in. If the two ends differ (one 0 and one 1), that pair could have been the last added, so peel it off. Stop as soon as the ends match or the string is empty. What is left is the shortest original.',
    pattern: { name: 'Two pointers from both ends', signals: ['An operation adds to both ends at once', 'Undo it from the outside', 'Shortest possible original'] },
    viz: 'two-pointers',
    dryRun: {
      input: '1010110',
      steps: [
        { note: 'Ends 1 and 0 differ.', state: 'peel → 01011' },
        { note: 'Ends 0 and 1 differ.', state: 'peel → 101' },
        { note: 'Ends 1 and 1 match. Stop.', state: 'length 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Rebuild the string each time',
        idea: 'While the ends differ, replace s with s.substring(1, len − 1).',
        code: java`
int shortest(String s) {
    while (s.length() >= 2 && s.charAt(0) != s.charAt(s.length() - 1))
        s = s.substring(1, s.length() - 1);
    return s.length();
}`,
        tc: 'O(n²), from copying the string each step',
        sc: 'O(n)',
        why: 'Each substring copies most of the string again.',
      },
      {
        level: 'optimal',
        name: 'Move two indices inward',
        idea: 'l = 0, r = n − 1. While l < r and s[l] ≠ s[r], move both inward. Answer r − l + 1.',
        gain: 'No copies, so the work is linear.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        while (line.trim().isEmpty()) line = br.readLine();
        int t = Integer.parseInt(line.trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            br.readLine();
            String s = br.readLine().trim();
            int l = 0, r = s.length() - 1;
            while (l < r && s.charAt(l) != s.charAt(r)) { l++; r--; }
            out.append(Math.max(0, r - l + 1)).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1) besides the string',
        why: 'Each step moves both pointers.',
      },
    ],
    edgeCases: ['Even length that peels completely, like 101010: l passes r, answer 0.', 'Single character: 1.', 'Ends already equal: nothing to peel.'],
    related: ['cf-1829B', '/t/two-pointers'],
  },
  {
    id: 'cf-1789A',
    gist: 'Reorder the array so that every prefix of length 2 or more has a GCD no bigger than its length. Is that possible?',
    example: '3 6 1 → Yes (start with 1 and 3: GCD 1).',
    intuition:
      'The first two elements form a prefix of length 2, so their GCD must be at most 2. If you find such a pair and put it first, every longer prefix is fine too: its GCD can only stay the same or shrink, while its length grows. So the question is just whether some pair has GCD ≤ 2.',
    pattern: { name: 'The tightest constraint decides', signals: ['A condition on every prefix', 'Longer prefixes get easier to satisfy', 'Freedom to reorder'] },
    dryRun: {
      input: '15 35 21',
      steps: [
        { note: 'gcd(15, 35).', state: '5' },
        { note: 'gcd(15, 21).', state: '3' },
        { note: 'gcd(35, 21).', state: '7' },
        { note: 'No pair has GCD ≤ 2.', state: 'No' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every ordering',
        idea: 'Check the prefix GCD condition for every permutation.',
        code: java`
boolean anyOrder(int[] a, int k) { // permute a[k..]
    if (k == a.length) {
        int g = a[0];
        for (int i = 1; i < a.length; i++) { g = gcd(g, a[i]); if (g > i + 1) return false; }
        return true;
    }
    for (int i = k; i < a.length; i++) {
        int t = a[k]; a[k] = a[i]; a[i] = t;
        if (anyOrder(a, k + 1)) return true;
        t = a[k]; a[k] = a[i]; a[i] = t;
    }
    return false;
}`,
        tc: 'O(n! · n log A)',
        sc: 'O(n)',
        why: 'Impossible at n = 100.',
      },
      {
        level: 'optimal',
        name: 'Look for one good pair',
        idea: 'Yes if some pair i < j has gcd(aᵢ, aⱼ) ≤ 2, else No.',
        gain: 'Only the length-2 prefix can fail, so checking pairs is enough.',
        code: java`
import java.io.*;

public class Main {
    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; }
            boolean ok = false;
            for (int i = 0; i < n && !ok; i++)
                for (int j = i + 1; j < n && !ok; j++)
                    if (gcd(a[i], a[j]) <= 2) ok = true;
            out.append(ok ? "Yes" : "No").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n² log A) per test',
        sc: 'O(n)',
        why: 'About 5,000 GCDs per test.',
      },
    ],
    edgeCases: ['Any 1 in the array pairs with anything: Yes.', 'Two even numbers like 2 and 4: GCD 2, still Yes.', 'n = 2: just the one pair.'],
    related: ['cf-1890A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1788A',
    gist: 'The sequence holds only 1s and 2s. Find the smallest k where the product of the first k elements equals the product of the rest, or −1.',
    example: '2 2 1 2 1 2 → 2.',
    intuition:
      'Ones do not change a product, so each product is 2 to the power of how many 2s it contains. The two sides are equal when each side has half of the 2s. So the total count of 2s must be even, and k is the first position where the prefix holds exactly half.',
    pattern: { name: 'Prefix count instead of prefix product', signals: ['Products that would overflow', 'Only one factor that matters', 'Split point where two sides balance'] },
    dryRun: {
      input: '2 2 1 2 1 2',
      steps: [
        { note: 'Total 2s.', state: '4, need 2 on the left' },
        { note: 'k = 1: one 2 on the left.', state: 'not yet' },
        { note: 'k = 2: two 2s on the left.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Multiply both sides for every k',
        idea: 'For each k, compute both products with BigInteger and compare.',
        code: java`
int split(int[] a) {
    for (int k = 1; k < a.length; k++) {
        java.math.BigInteger l = java.math.BigInteger.ONE, r = java.math.BigInteger.ONE;
        for (int i = 0; i < k; i++) l = l.multiply(java.math.BigInteger.valueOf(a[i]));
        for (int i = k; i < a.length; i++) r = r.multiply(java.math.BigInteger.valueOf(a[i]));
        if (l.equals(r)) return k;
    }
    return -1;
}`,
        tc: 'O(n² · big-number cost)',
        sc: 'O(n)',
        why: '2¹⁰⁰⁰ does not fit in a long, so it needs big numbers and is slow.',
      },
      {
        level: 'optimal',
        name: 'Count 2s',
        idea: 'c = number of 2s. If c is odd, −1. Otherwise walk until the prefix has c/2 twos, taking k ≥ 1.',
        gain: 'Counts replace huge products, so everything fits in an int.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int[] a = new int[n];
            int twos = 0;
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; if (a[i] == 2) twos++; }
            int ans = -1;
            if (twos % 2 == 0) {
                int left = 0;
                for (int k = 1; k < n; k++) {
                    if (a[k - 1] == 2) left++;
                    if (left == twos / 2) { ans = k; break; }
                }
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'Two passes.',
      },
    ],
    edgeCases: ['No 2s at all: k = 1 (both products are 1).', 'Odd number of 2s: −1.', 'k must leave at least one element on the right.'],
    related: ['cses-1660', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1783A',
    gist: 'An array is "ugly" if some element equals the sum of everything before it. Given a sorted array, reorder it so it is not ugly, or say that you cannot.',
    example: '10 10 → NO. 1 4 4 → YES (4 1 4 works).',
    intuition:
      'If all elements are equal, the second element always equals the first, so it is impossible. Otherwise put the largest first. The second element is smaller than it, so it differs from the sum so far. From the third element on, the sum before it is already bigger than the largest value, so no element can match it.',
    pattern: { name: 'Constructive: lead with the maximum', signals: ['A condition comparing each element with a prefix sum', 'Positive numbers, so sums grow fast', 'Any valid ordering is accepted'] },
    dryRun: {
      input: '1 2 3 4 5',
      steps: [
        { note: 'Not all equal. Put 5 first, then the rest.', state: '5 1 2 3 4' },
        { note: '1 vs 5.', state: 'differ' },
        { note: '2 vs 6, 3 vs 8, 4 vs 11.', state: 'all differ' },
        { note: 'Answer.', state: 'YES, 5 1 2 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every ordering',
        idea: 'Generate permutations until one is not ugly.',
        code: java`
boolean ugly(int[] a) {
    long s = 0;
    for (int v : a) { if (v == s) return true; s += v; }
    return false;
}
// call ugly(...) on every permutation of a`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'n can be 50.',
      },
      {
        level: 'optimal',
        name: 'Largest first',
        idea: 'All equal: NO. Otherwise print aₙ, a₁, a₂, …, aₙ₋₁.',
        gain: 'One rotation, and the reason it works is easy to prove.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; }
            if (a[0] == a[n - 1]) { out.append("NO\n"); continue; }
            out.append("YES\n").append(a[n - 1]);
            for (int i = 0; i < n - 1; i++) out.append(' ').append(a[i]);
            out.append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'The input is already sorted, so no sort is needed.',
      },
    ],
    edgeCases: ['All equal: NO.', 'The first element never counts as ugly unless it is 0, and values are at least 1.', 'Your order may differ from the sample and still be accepted.'],
    related: ['cf-1831A', 'cf-1890A', '/t/greedy'],
  },
  {
    id: 'cf-1777A',
    gist: 'Merge two neighbours of the same parity into their product. What is the fewest merges so that neighbours always alternate odd and even?',
    example: '1 7 11 2 13 → 2.',
    intuition:
      'Multiplying two odds gives an odd, and two evens gives an even, so a merge keeps the parity of the block. Every pair of neighbours with the same parity needs exactly one merge to remove it, and one merge removes exactly one such pair. So count those pairs.',
    pattern: { name: 'Count bad adjacent pairs', signals: ['A rule about neighbours', 'An operation that fixes one bad pair at a time', 'Parity is what matters, not the values'] },
    dryRun: {
      input: '1 1 1 2 2 3',
      steps: [
        { note: 'Parities.', state: 'o o o e e o' },
        { note: 'Same-parity neighbours: (1,1), (1,1), (2,2).', state: '3' },
        { note: 'Answer.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate merges',
        idea: 'While some neighbours share parity, merge the first such pair in a list.',
        code: java`
int ops(java.util.List<Long> a) {
    int c = 0;
    boolean changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i + 1 < a.size(); i++)
            if (a.get(i) % 2 == a.get(i + 1) % 2) {
                a.set(i, (a.get(i) % 2)); // keep only the parity to avoid overflow
                a.remove(i + 1); c++; changed = true; break;
            }
    }
    return c;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Real products overflow fast, so even the simulation has to track only parity.',
      },
      {
        level: 'optimal',
        name: 'Count same-parity neighbours',
        idea: 'Answer = number of i with aᵢ % 2 = aᵢ₊₁ % 2.',
        gain: 'No merging at all, just one pass.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int prev = -1, ops = 0;
            for (int i = 0; i < n; i++) {
                st.nextToken(); int p = ((int) st.nval) % 2;
                if (p == prev) ops++;
                prev = p;
            }
            out.append(ops).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One scan.',
      },
    ],
    edgeCases: ['n = 1: 0.', 'Already alternating: 0.', 'All odd: n − 1.'],
    related: ['cf-1829B', '/t/arrays-hashing'],
  },
];
