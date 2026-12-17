import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int ret = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { ret = ret * 10 + (b - '0'); b = in.read(); }
        return ret;
    }`;

const BASIS = java`
    static int[] basis = new int[30];
    static int rank = 0;

    // Gaussian elimination over bits: basis[b] is the kept vector whose highest bit is b
    static void insert(int x) {
        for (int b = 29; b >= 0 && x != 0; b--) {
            if ((x >> b & 1) == 0) continue;
            if (basis[b] == 0) { basis[b] = x; rank++; return; }
            x ^= basis[b];
        }
    }`;

export const BIT_A: Lesson[] = [
  {
    id: 'cses-1146',
    gist: 'Count the total number of 1 bits written when you list every number from 1 to n in binary, for n up to 10^15.',
    example: 'n = 7: 1, 10, 11, 100, 101, 110, 111 → 12 ones',
    intuition:
      'Look at one bit position at a time. Bit b repeats a pattern of 2^b zeros followed by 2^b ones as you count up, so in every full block of 2^(b+1) numbers it is on exactly 2^b times. Count the full blocks in 0..n, then add the ones from the leftover part. About 50 bit positions, each in O(1).',
    pattern: { name: 'Count per bit using the periodic pattern', signals: ['Sum of something over 1..n with n huge', 'Bits of consecutive numbers', 'Each bit position is independent'] },
    dryRun: {
      input: 'n = 7 (count over 0..7, that is 8 numbers)',
      steps: [
        { note: 'Bit 0: period 2, on 1 time per period; 4 periods.', state: '4' },
        { note: 'Bit 1: period 4, on 2 times; 2 periods.', state: '4' },
        { note: 'Bit 2: period 8, on 4 times; 1 period.', state: '4' },
        { note: 'Total.', state: '12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'popcount every number',
        idea: 'Add Long.bitCount(i) for i = 1..n.',
        code: java`
long total = 0;
for (long i = 1; i <= n; i++) total += Long.bitCount(i);`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: '10^15 iterations is impossible.',
      },
      {
        level: 'better',
        name: 'Recursive split on the highest bit',
        idea: 'If 2^p ≤ n < 2^(p+1), the numbers 0..2^p − 1 hold p·2^(p−1) ones; the rest each add one top bit plus the count for n − 2^p.',
        code: java`
static long f(long n) {
    if (n <= 0) return 0;
    int p = 63 - Long.numberOfLeadingZeros(n);
    long below = p == 0 ? 0 : (long) p << (p - 1);
    return below + (n - (1L << p) + 1) + f(n - (1L << p));
}`,
        tc: 'O(log n)',
        sc: 'O(log n)',
        why: 'Already fast; the per-bit formula is simpler to get right.',
        gain: 'Logarithmic instead of linear.',
      },
      {
        level: 'optimal',
        name: 'Full periods plus remainder, per bit',
        idea: 'For bit b with period P = 2^(b+1): (n + 1) / P full periods give 2^b each, and the remainder gives max(0, (n + 1) mod P − 2^b).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long n = Long.parseLong(br.readLine().trim());
        long total = 0, m = n + 1; // numbers 0..n
        for (int b = 0; b < 51; b++) {
            long half = 1L << b, period = half << 1;
            total += (m / period) * half + Math.max(0, m % period - half);
        }
        System.out.println(total);
    }
}`,
        tc: 'O(log n)',
        sc: 'O(1)',
        why: 'Fifty-one constant-time steps.',
        gain: 'No recursion and no edge cases at powers of two.',
      },
    ],
    edgeCases: ['Count from 0 to n so the periods line up; 0 adds no ones', 'The total is about 2.5·10^16: long', 'Bits up to 50 cover n ≤ 10^15'],
    related: ['cses-2205', 'cses-1655', 'cses-1654', '/t/arrays-hashing'],
  },
  {
    id: 'cses-1655',
    gist: 'Find the largest XOR of any contiguous subarray.',
    example: '5 1 5 9 → 13, from the subarray 1 5 9',
    intuition:
      'With prefix XORs p (p0 = 0), a subarray XOR is p[j] ^ p[i] for i < j. So the question becomes: among the prefix values, which pair has the largest XOR? Put the prefixes in a binary trie, highest bit first. For a new prefix, walk down the trie and at each bit try to go the opposite way, because a 1 in a high bit beats everything below it.',
    pattern: { name: 'Prefix XOR plus a binary trie for maximum XOR pair', signals: ['Maximum XOR of a pair or of a subarray', 'Greedy from the highest bit', 'Values up to 2^30'] },
    dryRun: {
      input: '5 1 5 9 → prefixes 0, 5, 4, 1, 8',
      steps: [
        { note: 'Trie holds 0; prefix 5 pairs with 0.', state: 'best 5' },
        { note: 'Prefix 4: best partner 0.', state: 'best 5' },
        { note: 'Prefix 1: partner 4 or 5 gives 5 or 4.', state: 'best 5' },
        { note: 'Prefix 8 (1000): wants 0 at bit 3, then a 1 at bit 2 (4 or 5), then bit 0 (5).', state: '8 ^ 5 = 13' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray',
        idea: 'Extend each start and track the running XOR.',
        code: java`
for (int i = 0; i < n; i++) {
    int x = 0;
    for (int j = i; j < n; j++) { x ^= a[j]; best = Math.max(best, x); }
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '2·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Fix answer bits greedily with a hash set',
        idea: 'Build the answer bit by bit: try to set the next bit and check with a set of prefix masks whether two prefixes reach it.',
        code: java`
for (int b = 29; b >= 0; b--) {
    mask |= 1 << b;
    Set<Integer> seen = new HashSet<>();
    for (int p : prefix) seen.add(p & mask);
    int want = ans | 1 << b;
    for (int p : seen) if (seen.contains(p ^ want)) { ans = want; break; }
}`,
        tc: 'O(30·n)',
        sc: 'O(n)',
        why: 'Right complexity, but 30 rounds of hashing boxed values.',
        gain: 'Linear in n per bit.',
      },
      {
        level: 'optimal',
        name: 'Binary trie of prefixes',
        idea: 'Insert prefixes as 30-bit paths; for each new prefix walk to the opposite child when it exists.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] child = new int[2 * (30 * (n + 1) + 1)];
        int nodes = 1;
        int pre = 0, best = 0;
        // insert prefix 0
        for (int pass = 0; pass <= n; pass++) {
            if (pass > 0) {
                pre ^= nextInt();
                int node = 0, got = 0;
                for (int b = 29; b >= 0; b--) {
                    int want = (pre >> b & 1) ^ 1;
                    if (child[2 * node + want] != 0) { got |= 1 << b; node = child[2 * node + want]; }
                    else node = child[2 * node + (want ^ 1)];
                }
                best = Math.max(best, got);
            }
            int node = 0;
            for (int b = 29; b >= 0; b--) {
                int bit = pre >> b & 1;
                if (child[2 * node + bit] == 0) child[2 * node + bit] = nodes++;
                node = child[2 * node + bit];
            }
        }
        System.out.println(best);
    }
}`,
        tc: 'O(30·n)',
        sc: 'O(30·n)',
        why: 'Each prefix walks 30 levels twice.',
        gain: 'Plain int arrays, no hashing.',
      },
    ],
    edgeCases: ['Include prefix 0 so subarrays starting at the first element count', 'Single element arrays: the element itself', 'All zeros: answer 0'],
    related: ['cses-1650', 'cses-3191', 'cses-3233', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3191',
    gist: 'Find the largest XOR you can make by picking any subset of the numbers.',
    example: '1 6 12 6 → 13 (1 ^ 12)',
    intuition:
      'Think of each number as a vector of bits and XOR as adding vectors. Gaussian elimination keeps at most 30 “basis” numbers, each with a different highest bit, that can make exactly the same XORs as the whole array. Then build the answer greedily from the top: XOR in a basis number whenever that makes the answer bigger.',
    pattern: { name: 'XOR linear basis (Gaussian elimination over bits)', signals: ['Any subset, combined by XOR', 'Maximum, count or k-th of subset XORs', 'Values fit in about 30 to 60 bits'] },
    dryRun: {
      input: '1 6 12 6',
      steps: [
        { note: '1 has highest bit 0.', state: 'basis {b0: 1}' },
        { note: '6 = 110, highest bit 2.', state: 'basis {b2: 6, b0: 1}' },
        { note: '12 = 1100, highest bit 3. The second 6 reduces to 0.', state: 'basis {b3: 12, b2: 6, b0: 1}' },
        { note: 'Greedy: 0 → 12 → 12 ^ 6 = 10 is smaller, skip → 12 ^ 1 = 13.', state: '13' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All subsets',
        idea: 'Try all 2^n subsets.',
        code: java`
for (int mask = 0; mask < 1 << n; mask++) {
    int x = 0;
    for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) x ^= a[i];
    best = Math.max(best, x);
}`,
        tc: 'O(2^n · n)',
        sc: 'O(1)',
        why: 'Only works for tiny n.',
      },
      {
        level: 'better',
        name: 'Set of reachable XORs',
        idea: 'Grow the set: every new number XORs with every reachable value.',
        code: java`
Set<Integer> reach = new HashSet<>(List.of(0));
for (int v : a) {
    List<Integer> add = new ArrayList<>();
    for (int r : reach) add.add(r ^ v);
    reach.addAll(add);
}`,
        tc: 'O(n · 2^30) worst case',
        sc: 'O(2^30)',
        why: 'The set can hold a billion values.',
        gain: 'Polynomial in n, but exponential in the bit count.',
      },
      {
        level: 'optimal',
        name: 'Linear basis plus greedy',
        idea: 'Keep one number per highest bit; then take each basis number from the top if it raises the answer.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${BASIS}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        for (int i = 0; i < n; i++) insert(nextInt());
        int ans = 0;
        for (int b = 29; b >= 0; b--) ans = Math.max(ans, ans ^ basis[b]);
        System.out.println(ans);
    }
}`,
        tc: 'O(30·n)',
        sc: 'O(30)',
        why: 'Each insert walks at most 30 bits.',
        gain: 'The whole array shrinks to 30 numbers.',
      },
    ],
    edgeCases: ['The empty subset gives 0, so the answer is never negative', 'Duplicates reduce to 0 and are dropped', 'Greedy from the top works because each basis number has a different leading bit'],
    related: ['cses-3211', 'cses-3192', 'cses-1655', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3211',
    gist: 'Count how many different values can be the XOR of some subset (the empty subset gives 0).',
    example: '3 6 5 → 4 values: 0, 3, 5, 6',
    intuition:
      'Build the XOR basis. If it has r numbers, every one of the 2^r ways to choose some of them gives a different XOR, because each basis number brings its own leading bit. And every subset of the array equals one of these. So the answer is 2^r.',
    pattern: { name: 'Count = 2^rank of the XOR basis', signals: ['Number of distinct subset XORs', 'Linear independence over bits', 'Answer is a power of two'] },
    dryRun: {
      input: '3 6 5',
      steps: [
        { note: '3 = 011 joins at bit 1.', state: 'rank 1' },
        { note: '6 = 110 joins at bit 2.', state: 'rank 2' },
        { note: '5 = 101 → ^6 = 011 → ^3 = 0: already reachable.', state: 'rank 2' },
        { note: '2^2.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate subsets into a set',
        idea: 'Put the XOR of each subset in a set.',
        code: java`
Set<Integer> s = new HashSet<>();
for (int mask = 0; mask < 1 << n; mask++) s.add(xorOf(mask));
System.out.println(s.size());`,
        tc: 'O(2^n · n)',
        sc: 'O(2^n)',
        why: 'n is up to 2·10^5.',
      },
      {
        level: 'better',
        name: 'Grow the reachable set',
        idea: 'Same as Maximum Xor Subset’s set approach; its final size is the answer.',
        code: java`
for (int v : a) if (!reach.contains(v)) { /* double the set with r ^ v */ }`,
        tc: 'O(n + 2^r)',
        sc: 'O(2^r)',
        why: '2^30 values may need storing.',
        gain: 'Skips numbers that add nothing.',
      },
      {
        level: 'optimal',
        name: 'Count the basis',
        idea: 'Insert all numbers; the answer is 1 << rank.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${BASIS}

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        for (int i = 0; i < n; i++) insert(nextInt());
        System.out.println(1L << rank);
    }
}`,
        tc: 'O(30·n)',
        sc: 'O(30)',
        why: 'One elimination pass.',
        gain: 'No values are listed at all.',
      },
    ],
    edgeCases: ['All zeros: only 0 is reachable, answer 1', 'Rank is at most 30, so 1L << rank fits easily', 'Count 0 even if no element is 0'],
    related: ['cses-3191', 'cses-3192', 'cses-3233', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3192',
    gist: 'Every subset (all 2^n of them, counted separately) has an XOR. List the k smallest of these values.',
    example: '3 5 14 8, k = 9 → 0 0 3 3 5 5 6 6 8',
    intuition:
      'Build the XOR basis with r numbers; then every reachable value is hit by exactly 2^(n − r) subsets. Next “reduce” the basis so each leading bit appears in only one basis number. With that reduced basis sorted by leading bit, the m-th smallest reachable value is simply the XOR of the basis numbers chosen by the bits of m. So the i-th smallest subset XOR is value(i >> (n − r)).',
    pattern: { name: 'Reduced XOR basis gives sorted order', signals: ['k-th smallest subset XOR', 'Each value repeated a power of two times', 'Binary digits of the index pick basis vectors'] },
    dryRun: {
      input: '3 5 14 8, k = 9',
      steps: [
        { note: 'Insert 3, 5, 14; then 8 reduces to 0 (3 ^ 5 ^ 14 = 8).', state: 'r = 3, each value appears 2^(4 − 3) = 2 times' },
        { note: 'Reduce: 3 and 5 stay; 14 loses bit 1 (^3 → 13) and bit 2 (^5 → 8).', state: 'basis 3, 5, 8 → values 0 3 5 6 8 11 13 14' },
        { note: 'Each repeated twice.', state: '0 0 3 3 5 5 6 6 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'List all subset XORs and sort',
        idea: 'Generate all 2^n values.',
        code: java`
int[] all = new int[1 << n];
for (int mask = 0; mask < 1 << n; mask++) all[mask] = xorOf(mask);
Arrays.sort(all);`,
        tc: 'O(2^n · n)',
        sc: 'O(2^n)',
        why: 'Only for tiny n.',
      },
      {
        level: 'better',
        name: 'Distinct values from the basis, sorted',
        idea: 'Generate the 2^r distinct values from the basis, sort them, and repeat each 2^(n − r) times.',
        code: java`
List<Integer> vals = new ArrayList<>(List.of(0));
for (int v : basisList) { int s = vals.size(); for (int i = 0; i < s; i++) vals.add(vals.get(i) ^ v); }
Collections.sort(vals);`,
        tc: 'O(2^r · r)',
        sc: 'O(2^r)',
        why: 'r can be 30: a billion values.',
        gain: 'Duplicates handled by counting.',
      },
      {
        level: 'optimal',
        name: 'Reduced basis and index bits',
        idea: 'Clear each leading bit from every other basis number; then value(m) is the XOR of basis numbers at the set bits of m.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${BASIS}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        for (int i = 0; i < n; i++) insert(nextInt());
        // reduce: leading bit b appears only in basis[b]
        for (int b = 0; b < 30; b++) {
            if (basis[b] == 0) continue;
            for (int c = b + 1; c < 30; c++) if ((basis[c] >> b & 1) == 1) basis[c] ^= basis[b];
        }
        int[] vec = new int[rank];
        int r = 0;
        for (int b = 0; b < 30; b++) if (basis[b] != 0) vec[r++] = basis[b];
        int e = n - rank; // every value appears 2^e times
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < k; i++) {
            int m = e >= 31 ? 0 : i >> e;
            int v = 0;
            for (int j = 0; m != 0; j++, m >>= 1) if ((m & 1) == 1) v ^= vec[j];
            sb.append(v).append(i == k - 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(30·n + 30·k)',
        sc: 'O(k)',
        why: 'Elimination, then 30 steps per printed value.',
        gain: 'Sorted order comes for free from binary counting.',
      },
    ],
    edgeCases: ['n − r can exceed 31: then all k answers are 0', 'Zeros in the array add to n − r', 'Without reducing the basis the order of values is wrong'],
    related: ['cses-3191', 'cses-3211', 'cses-1655', '/t/arrays-hashing'],
  },
  {
    id: 'cses-3233',
    gist: 'Find every distinct value that is the XOR of some contiguous subarray, and print how many there are and the sorted list.',
    example: '5 1 5 9 → 7 values: 1 4 5 8 9 12 13',
    intuition:
      'Subarray XORs are pairs of prefix XORs p[i] ^ p[j]. With values below 2^20, the set of prefix values is a 0/1 array of size 2^20, and the question “which t equals a ^ b for two prefixes?” is an XOR convolution of that array with itself. The Walsh–Hadamard transform does XOR convolutions in O(B log B), where B = 2^20. Value 0 needs care: it only counts if some prefix value appears twice.',
    pattern: { name: 'XOR convolution with Walsh–Hadamard', signals: ['All values of a ^ b over pairs from a set', 'Values bounded by 2^20', 'n² pairs too many, but the value range is small'] },
    dryRun: {
      input: '5 1 5 9 → prefixes 0 5 4 1 8',
      steps: [
        { note: 'Pairs: 0^5, 0^4, 0^1, 0^8, 5^4, 5^1, 5^8, 4^1, 4^8, 1^8.', state: '5 4 1 8 1 4 13 5 12 9' },
        { note: 'No prefix repeats, so 0 is not reachable.', state: '' },
        { note: 'Distinct sorted.', state: '1 4 5 8 9 12 13 (7 values)' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All subarrays into a set',
        idea: 'Extend each start, add every running XOR to a boolean array.',
        code: java`
for (int i = 0; i < n; i++) {
    int x = 0;
    for (int j = i; j < n; j++) { x ^= a[j]; seen[x] = true; }
}`,
        tc: 'O(n²)',
        sc: 'O(2^20)',
        why: '2·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Pairs of distinct prefix values',
        idea: 'There are at most 2^20 distinct prefixes; try all pairs of them.',
        code: java`
for (int u : distinctPrefixes) for (int v : distinctPrefixes) seen[u ^ v] = true;`,
        tc: 'O(D²), D ≤ 2^20',
        sc: 'O(2^20)',
        why: 'D² can be 10^12.',
        gain: 'Depends on distinct values, not on n.',
      },
      {
        level: 'optimal',
        name: 'Walsh–Hadamard self-convolution',
        idea: 'Transform the indicator, square every entry, transform back; nonzero entries are reachable XORs.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static void wht(long[] f) {
        for (int len = 1; len < f.length; len <<= 1)
            for (int i = 0; i < f.length; i += len << 1)
                for (int j = i; j < i + len; j++) {
                    long u = f[j], v = f[j + len];
                    f[j] = u + v;
                    f[j + len] = u - v;
                }
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int B = 1 << 20;
        long[] f = new long[B];
        boolean zero = false;
        int p = 0;
        f[0] = 1;
        for (int i = 0; i < n; i++) {
            p ^= nextInt();
            if (f[p] != 0) zero = true; // a repeated prefix makes XOR 0
            f[p] = 1;
        }
        wht(f);
        for (int i = 0; i < B; i++) f[i] *= f[i];
        wht(f); // now f[t] = B · (number of ordered pairs with XOR t)
        StringBuilder sb = new StringBuilder();
        int count = 0;
        for (int t = 0; t < B; t++) {
            if (t == 0 ? zero : f[t] != 0) {
                if (count++ > 0) sb.append(' ');
                sb.append(t);
            }
        }
        System.out.println(count);
        System.out.println(sb);
    }
}`,
        tc: 'O(B log B + n), B = 2^20',
        sc: 'O(B)',
        why: 'Two transforms of 20 levels over a million entries.',
        gain: 'Independent of how many pairs there are.',
      },
    ],
    edgeCases: ['t = 0 pairs every prefix with itself, so use the repeat check instead', 'Counts reach 2^60 after the second transform: long', 'An element equal to 0 makes 0 reachable through a repeated prefix'],
    related: ['cses-1655', 'cses-3211', 'cses-1654', '/t/arrays-hashing'],
  },
];
