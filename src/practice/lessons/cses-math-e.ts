import { java } from '../../content/util';
import type { Lesson } from './types';

const READ = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }`;

export const MATH_E: Lesson[] = [
  {
    id: 'cses-1098',
    gist: 'Nim, but a move takes only 1, 2 or 3 sticks from one heap. Decide who wins with perfect play, over many test cases.',
    example: 'heaps 4 4 4 → second',
    intuition:
      'Each heap is its own small game, and a sum of independent games is decided by XOR-ing their Grundy values (Sprague-Grundy theorem). For a single heap where you may take 1 to 3, the Grundy value of x is x mod 4: heaps 0, 1, 2, 3 have values 0, 1, 2, 3, and 4 has value 0 because every move from 4 reaches 1, 2 or 3. So the first player wins exactly when the XOR of (x mod 4) is not zero.',
    pattern: { name: 'Sprague-Grundy: XOR of small games', signals: ['Several independent heaps or boards', 'A move touches one component', 'Each component has a simple, periodic Grundy value'] },
    dryRun: {
      input: 'heaps 5 7 2 5',
      steps: [
        { note: 'mod 4: 1, 3, 2, 1.', state: '' },
        { note: '1 XOR 3 = 2, XOR 2 = 0, XOR 1 = 1.', state: 'XOR = 1' },
        { note: 'Non-zero, so the first player can always rebalance.', state: 'first' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Grundy values by table',
        idea: 'g(x) = mex of g(x − 1), g(x − 2), g(x − 3). Compute up to the largest heap.',
        code: java`
int[] grundy(int max) {
    int[] g = new int[max + 1];
    for (int x = 1; x <= max; x++) {
        boolean[] seen = new boolean[5];
        for (int t = 1; t <= 3 && t <= x; t++) seen[g[x - t]] = true;
        while (seen[g[x]]) g[x]++;
    }
    return g;
}`,
        tc: 'O(max x)',
        sc: 'O(max x)',
        why: 'Heaps reach 10^9, so the table is too large, but printing it shows the 0 1 2 3 pattern.',
      },
      {
        level: 'optimal',
        name: 'XOR of x mod 4',
        idea: 'Use the periodic Grundy value directly.',
        code: java`
import java.io.*;

public class Main {
${READ}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), x = 0;
            for (int i = 0; i < n; i++) x ^= nextInt() % 4;
            sb.append(x != 0 ? "first" : "second").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(Σ n)',
        sc: 'O(1)',
        why: 'One modulo and XOR per heap.',
        gain: 'Spotting the period of the Grundy values removes the table.',
      },
    ],
    edgeCases: ['A heap of 4 behaves like an empty heap.', 'With one heap, the first player wins unless it is a multiple of 4.', 'With the move set 1..k, the value is x mod (k + 1).'],
    related: ['cses-1730', 'cses-1729', 'cses-2207', '/t/greedy'],
  },
  {
    id: 'cses-1099',
    gist: 'Stairs 1 to n hold balls. A move picks a stair k ≥ 2 and moves any positive number of its balls down to stair k − 1. The last player to move wins. Decide the winner.',
    example: 'balls 0 2 1 → first; 1 1 1 1 → second',
    intuition:
      'Only the balls on even-numbered stairs matter: the game is Nim on stairs 2, 4, 6, …. Moving balls from an even stair to an odd stair is exactly a Nim move (they leave the even heap). If the opponent moves balls from an odd stair down to an even stair, you copy by moving those same balls one more step down, to an odd stair again, so the even heaps look unchanged. Balls on stair 1 can never move. So the first player wins when the XOR of p_2, p_4, p_6, … is non-zero.',
    pattern: { name: 'Staircase Nim', signals: ['Tokens only move down one level', 'The last move wins', 'Copy strategy cancels moves on the other parity'] },
    dryRun: {
      input: 'balls 1 1 1 1',
      steps: [
        { note: 'Even stairs: stair 2 has 1, stair 4 has 1.', state: '' },
        { note: '1 XOR 1 = 0.', state: 'second' },
        { note: 'For 5 3: stair 2 has 3, XOR 3.', state: 'first' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search all positions',
        idea: 'Memoise win/lose for every ball arrangement.',
        code: java`
java.util.Map<String, Boolean> memo = new java.util.HashMap<>();
boolean win(int[] p) {
    String key = java.util.Arrays.toString(p);
    Boolean c = memo.get(key);
    if (c != null) return c;
    boolean res = false;
    for (int k = 1; k < p.length && !res; k++)
        for (int m = 1; m <= p[k] && !res; m++) {
            p[k] -= m; p[k - 1] += m;
            if (!win(p)) res = true;
            p[k] += m; p[k - 1] -= m;
        }
    memo.put(key, res);
    return res;
}`,
        tc: 'Exponential in the ball count',
        sc: 'Same',
        why: 'Up to 10^9 balls per stair.',
      },
      {
        level: 'optimal',
        name: 'XOR of even stairs',
        idea: 'With stairs numbered from 1, XOR every p_i where i is even.',
        code: java`
import java.io.*;

public class Main {
${READ}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), x = 0;
            for (int i = 1; i <= n; i++) {
                int p = nextInt();
                if (i % 2 == 0) x ^= p;
            }
            sb.append(x != 0 ? "first" : "second").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(Σ n)',
        sc: 'O(1)',
        why: 'One pass per test.',
        gain: 'The copy strategy reduces the whole staircase to plain Nim.',
      },
    ],
    edgeCases: ['Balls can be 0 here, unlike the other Nim problems.', 'With n = 1 nobody can move, so the second player wins.', 'Odd stairs are not useless to read: you still have to skip them.'],
    related: ['cses-1730', 'cses-1098', 'cses-2208', '/t/greedy'],
  },
  {
    id: 'cses-2207',
    gist: 'One heap of n coins (up to 10^6). A move splits any heap into two non-empty heaps of different sizes. The last player to move wins. Decide the winner, over many queries.',
    example: 'n = 6 → first, 7 → second, 8 → first',
    intuition:
      'Splitting a heap creates two independent games, so the value of a split is g(a) XOR g(b), and g(n) is the mex (smallest missing value) of those over all splits a + b = n with a < b. Computing this up to 10^6 directly is about 2.5 · 10^11 steps. The useful fact: computer searches have checked this game far beyond 10^6, and every heap larger than 1222 has a non-zero value, so the first player wins there. That means you only need the table up to 1222, which takes under a million steps.',
    pattern: { name: 'Grundy values with a mex over splits', signals: ['A move splits one component into independent parts', 'Value of the result is the XOR of the parts', 'Need a pattern or a known bound for large inputs'] },
    dryRun: {
      input: 'n = 1 … 8',
      steps: [
        { note: 'g(1) = g(2) = 0: no unequal split.', state: '' },
        { note: 'g(3): split 1 + 2 → 0 XOR 0 = 0, mex {0} = 1.', state: '1' },
        { note: 'g(4): 1 + 3 → 1, mex {1} = 0. g(5): {0 XOR 0, 0 XOR 1} = {0, 1} → 2.', state: '' },
        { note: 'g(6) = 1, g(7) = 0, g(8) = 2, so 6 first, 7 second, 8 first.', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Full Grundy table up to 10^6',
        idea: 'For every n, try every split and take the mex.',
        code: java`
int[] grundy(int max) {
    int[] g = new int[max + 1];
    for (int n = 3; n <= max; n++) {
        java.util.BitSet seen = new java.util.BitSet();
        for (int a = 1; 2 * a < n; a++) seen.set(g[a] ^ g[n - a]);
        g[n] = seen.nextClearBit(0);
    }
    return g;
}`,
        tc: 'O(max²)',
        sc: 'O(max)',
        why: 'Correct, but far too slow at 10^6.',
      },
      {
        level: 'optimal',
        name: 'Table up to 1222, then always first',
        idea: 'Precompute g up to a safe bound; above 1222 the value is known to be non-zero.',
        code: java`
import java.io.*;

public class Main {
${READ}

    public static void main(String[] args) throws IOException {
        int LIM = 2000;
        int[] g = new int[LIM + 1];
        for (int n = 3; n <= LIM; n++) {
            boolean[] seen = new boolean[512];
            for (int a = 1; 2 * a < n; a++) seen[g[a] ^ g[n - a]] = true;
            while (seen[g[n]]) g[n]++;
        }
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            boolean first = n > LIM || g[n] != 0;
            sb.append(first ? "first" : "second").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(LIM² + t)',
        sc: 'O(LIM)',
        why: 'About 10^6 steps for the table, then O(1) per query.',
        gain: 'A known bound on where zeros can appear cuts the table to a constant size.',
      },
    ],
    edgeCases: ['n = 1 and n = 2 cannot be split, so the second player wins.', 'The table goes to 2000 to stay clear of the last zero at 1222.', 'Grundy values stay small (under 512 here), so a boolean array works for the mex.'],
    related: ['cses-1098', 'cses-1730', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2208',
    gist: 'Several heaps of coins. A move picks any set of non-empty heaps and removes one coin from each. Whoever takes the last coin wins. Decide the winner.',
    example: 'heaps 1 2 3 → first; 2 2 → second',
    intuition:
      'Look at parity. If every heap is even, any move makes some heap odd, and the opponent can then take one coin from exactly the odd heaps, making everything even again. All-zero is all-even, so the player facing all-even never takes the last coin. If some heap is odd, the player to move takes one from each odd heap and hands over all-even. So the first player wins exactly when at least one heap is odd.',
    pattern: { name: 'Parity invariant', signals: ['A move can touch many heaps at once', 'One coin per touched heap', 'Look for a state the mover can always restore'] },
    dryRun: {
      input: 'heaps 5 5 4 5',
      steps: [
        { note: 'Odd heaps: three of them.', state: '' },
        { note: 'First takes one from each: 4 4 4 4, all even.', state: '' },
        { note: 'Whatever second does, first fixes the odd ones again.', state: 'first' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search tiny cases',
        idea: 'Memoise win/lose for small heaps, trying every non-empty subset.',
        code: java`
java.util.Map<String, Boolean> memo = new java.util.HashMap<>();
boolean win(int[] h) {
    String key = java.util.Arrays.toString(h);
    Boolean c = memo.get(key);
    if (c != null) return c;
    boolean res = false;
    int n = h.length;
    for (int mask = 1; mask < (1 << n) && !res; mask++) {
        boolean ok = true;
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1 && h[i] == 0) ok = false;
        if (!ok) continue;
        int[] g = h.clone();
        for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) g[i]--;
        if (!win(g)) res = true;
    }
    memo.put(key, res);
    return res;
}`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'Useful only to spot the parity pattern.',
      },
      {
        level: 'optimal',
        name: 'Is any heap odd?',
        idea: 'first if some x_i is odd, otherwise second.',
        code: java`
import java.io.*;

public class Main {
${READ}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            boolean odd = false;
            for (int i = 0; i < n; i++) if (nextInt() % 2 == 1) odd = true;
            sb.append(odd ? "first" : "second").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(Σ n)',
        sc: 'O(1)',
        why: 'One pass per test.',
        gain: 'A restorable invariant decides the game without search.',
      },
    ],
    edgeCases: ['Read every number even after finding an odd one, so the next test starts in the right place.', 'A single heap: first wins if it is odd.', 'This is not Nim; XOR would give wrong answers.'],
    related: ['cses-1730', 'cses-1099', '/t/greedy'],
  },
  {
    id: 'cses-2164',
    gist: 'Children 1 to n stand in a circle and every second child is removed until none remain. Answer many queries: who is the k-th child removed, for n up to 10^9?',
    example: 'n = 7: removal order 2 4 6 1 5 3 7, so k = 3 → 6',
    intuition:
      'The first lap removes all even children: 2, 4, …, so if k ≤ n/2 the answer is 2k. Otherwise the survivors form a circle of about half the size, and the game continues on it in the same way, so recurse with k − n/2. You only need to map positions back. If n is even, the survivors 1, 3, 5, … start fresh from child 1, so position j is child 2j − 1. If n is odd, child n is skipped next, then 1, 3, …, so position 1 is child n and position j ≥ 2 is child 2j − 3. Each step halves n, so a query takes O(log n).',
    pattern: { name: 'Halve and recurse on the survivors', signals: ['Josephus-style elimination', 'Each lap removes a fixed fraction', 'Huge n, many queries'] },
    dryRun: {
      input: 'n = 7, k = 5',
      steps: [
        { note: 'First lap removes 3 children (2, 4, 6). k = 5 > 3.', state: '' },
        { note: 'Survivors in order: 7, 1, 3, 5 (n odd, so 7 is first). Recurse with n = 4, k = 2.', state: '' },
        { note: 'n = 4, k = 2 ≤ 2: position 4.', state: '' },
        { note: 'Position 4 in (7, 1, 3, 5) is child 2·4 − 3.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate the circle',
        idea: 'Keep a queue; move one child to the back, remove the next, until k are removed.',
        code: java`
int kth(int n, int k) {
    java.util.ArrayDeque<Integer> q = new java.util.ArrayDeque<>();
    for (int i = 1; i <= n; i++) q.add(i);
    while (true) {
        q.add(q.poll());
        int out = q.poll();
        if (--k == 0) return out;
    }
}`,
        tc: 'O(n) per query',
        sc: 'O(n)',
        why: 'n up to 10^9 and 10^5 queries.',
      },
      {
        level: 'optimal',
        name: 'Recursive halving',
        idea: 'Answer 2k inside the first lap; otherwise recurse on the survivors and map back.',
        code: java`
import java.io.*;

public class Main {
${READ}

    static long solve(long n, long k) {
        if (n == 1) return 1;
        long half = n / 2;
        if (k <= half) return 2 * k;
        long r = solve(n - half, k - half);
        if (n % 2 == 0) return 2 * r - 1;
        return r == 1 ? n : 2 * r - 3;
    }

    public static void main(String[] args) throws IOException {
        int q = nextInt();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long n = nextInt(), k = nextInt();
            sb.append(solve(n, k)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(log n) per query',
        sc: 'O(log n)',
        why: 'About 30 steps for n = 10^9.',
        gain: 'Each lap has a formula, so you jump a whole lap at once.',
      },
    ],
    edgeCases: ['n = 1: the only child is removed first.', 'Parity of n decides who starts the next lap; mixing that up is the usual bug.', 'Use long for 2k: k can be close to 10^9.'],
    related: ['cses-2162', 'cses-2163', '/t/recursion-backtracking'],
  },
  {
    id: 'cses-2209',
    gist: 'Count the necklaces of n pearls with m colours, where two necklaces are the same if one is a rotation of the other. Answer modulo 10^9 + 7.',
    example: 'n = 4, m = 3 → 24',
    intuition:
      'Burnside\u2019s lemma: the number of distinct objects equals the average, over all symmetries, of the colourings that the symmetry leaves unchanged. Rotating by i positions splits the n pearls into gcd(i, n) cycles, and a colouring stays the same only if each cycle is one colour, so it fixes m^gcd(i, n) colourings. Average over the n rotations: (1/n) · Σ m^gcd(i, n). Rotations with the same gcd d number φ(n/d), so the sum becomes Σ over divisors d of φ(n/d) · m^d.',
    pattern: { name: 'Burnside\u2019s lemma (counting up to symmetry)', signals: ['Count objects where rotations or reflections are the same', 'Each symmetry splits positions into cycles', 'Divide by the number of symmetries'] },
    dryRun: {
      input: 'n = 4, m = 3',
      steps: [
        { note: 'Rotation 0: gcd 4 → 3^4 = 81.', state: '' },
        { note: 'Rotation 1 and 3: gcd 1 → 3 each. Rotation 2: gcd 2 → 9.', state: '' },
        { note: 'Sum 81 + 3 + 9 + 3 = 96; divide by 4.', state: '24' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Canonical form for each colouring',
        idea: 'For every colouring, take its smallest rotation and count distinct ones.',
        code: java`
int count(int n, int m) {
    java.util.Set<String> seen = new java.util.HashSet<>();
    int total = (int) Math.pow(m, n);
    for (int c = 0; c < total; c++) {
        int[] col = new int[n];
        for (int i = 0, x = c; i < n; i++, x /= m) col[i] = x % m;
        String best = null;
        for (int r = 0; r < n; r++) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < n; i++) sb.append(col[(i + r) % n]).append(',');
            if (best == null || sb.toString().compareTo(best) < 0) best = sb.toString();
        }
        seen.add(best);
    }
    return seen.size();
}`,
        tc: 'O(m^n · n²)',
        sc: 'O(m^n)',
        why: 'Only for tiny n and m.',
      },
      {
        level: 'optimal',
        name: 'Burnside with gcd',
        idea: 'Add m^gcd(i, n) for each rotation i, then multiply by the inverse of n.',
        code: java`
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    static long power(long a, long b) {
        long r = 1;
        a %= MOD;
        while (b > 0) {
            if ((b & 1) == 1) r = r * a % MOD;
            a = a * a % MOD;
            b >>= 1;
        }
        return r;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        long m = in.nextLong();
        long[] pw = new long[n + 1];
        pw[0] = 1;
        for (int i = 1; i <= n; i++) pw[i] = pw[i - 1] * m % MOD;
        long sum = 0;
        for (int i = 0; i < n; i++) {
            int a = i, b = n;
            while (a != 0) { int t = b % a; b = a; a = t; }
            sum = (sum + pw[b]) % MOD;
        }
        System.out.println(sum * power(n, MOD - 2) % MOD);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'One gcd per rotation; powers are precomputed.',
        gain: 'Burnside counts orbits without listing a single colouring.',
      },
    ],
    edgeCases: ['Rotation 0 has gcd(0, n) = n and fixes all m^n colourings.', 'Division by n is done with the modular inverse, which works because the true answer is a whole number.', 'With m = 1 the answer is 1.'],
    related: ['cses-2210', 'cses-1095', '/t/arrays-hashing'],
  },
];
