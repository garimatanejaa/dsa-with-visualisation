import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1500, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_1500_C: Lesson[] = [
  {
    id: 'cf-1416A',
    gist: 'For every window length k, find the smallest value that appears in every window of that length, or −1.',
    example: 'a = 4 4 4 4 2 → −1 4 4 4 2.',
    intuition:
      'A value v appears in every window of length k exactly when no stretch of k positions avoids it. So look at the gaps between consecutive occurrences of v, counting from position 0 before the array and position n + 1 after it. If the largest gap is g, then v is in every window of length g or more. Record, for each g, the smallest value with that largest gap. Then the answer for k is the smallest recorded value at any g ≤ k, which is a running minimum.',
    pattern: { name: 'Largest gap between occurrences, then prefix minimum', signals: ['Appears in every window of length k', 'Answer for every k', 'Values bounded by n'] },
    dryRun: {
      input: 'a = 1 3 1 5 3 1',
      steps: [
        { note: 'Value 1 at 1, 3, 6: gaps 1, 2, 3, and 7 − 6 = 1. Largest 3.', state: 'best[3] = 1' },
        { note: 'Value 3 at 2, 5: gaps 2, 3, 2. Largest 3.', state: 'best[3] stays 1' },
        { note: 'Value 5 at 4: gaps 4, 3. Largest 4.', state: 'best[4] = 5' },
        { note: 'Running minimum over k = 1 … 6.', state: '−1 −1 1 1 1 1' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Intersect every window',
        idea: 'For each k, intersect the sets of values in all windows.',
        code: java`
for (int k = 1; k <= n; k++) {
    // set = values in window 0; intersect with each later window; take the minimum
}`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'n up to 3·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Largest gap per value',
        idea: 'One pass records each value\u2019s largest gap; best[g] = min value; answer[k] = min of best[1..k].',
        gain: 'Linear time.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] last = new int[n + 1], gap = new int[n + 1];
            for (int i = 1; i <= n; i++) {
                int v = nextInt();
                gap[v] = Math.max(gap[v], i - last[v]);
                last[v] = i;
            }
            int[] best = new int[n + 2];
            Arrays.fill(best, Integer.MAX_VALUE);
            for (int v = 1; v <= n; v++) {
                if (last[v] == 0) continue;
                int g = Math.max(gap[v], n + 1 - last[v]);
                best[g] = Math.min(best[g], v);
            }
            StringBuilder line = new StringBuilder();
            int cur = Integer.MAX_VALUE;
            for (int k = 1; k <= n; k++) {
                cur = Math.min(cur, best[k]);
                line.append(cur == Integer.MAX_VALUE ? -1 : cur).append(' ');
            }
            out.append(line.toString().trim()).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The first gap is measured from position 0, so a value missing from the start is handled too.',
      },
    ],
    edgeCases: ['k = n: the whole array, so the overall minimum.', 'All values distinct: only large k get answers.', 'Values never seen are skipped.'],
    related: ['cf-808B', '/t/sliding-window'],
  },
  {
    id: 'cf-1404A',
    gist: 'Replace each ? with 0 or 1 so that every block of k characters has exactly k/2 zeros. Is it possible?',
    example: 's = 1?0??1?, k = 4 → YES.',
    intuition:
      'Compare two neighbouring windows: they share k − 1 characters, so the character leaving must equal the character entering. That means sᵢ = sᵢ₊ₖ for every i, so the whole string is decided by its first k positions repeated. For each residue class i mod k, all fixed characters must agree; if one class has both a 0 and a 1, the answer is NO. After that, the first window has some forced 0s, some forced 1s and some free spots. It works when neither the 0s nor the 1s exceed k/2, since the free spots can fill the rest.',
    pattern: { name: 'Sliding window equality forces periodicity', signals: ['Every window of length k has the same count', 'Neighbouring windows differ by one in, one out', 'Wildcards to fill'] },
    dryRun: {
      input: 's = 1?0??1?, k = 4',
      steps: [
        { note: 'Class 0: positions 0, 4: 1 and ?.', state: '1' },
        { note: 'Class 1: positions 1, 5: ? and 1.', state: '1' },
        { note: 'Class 2: positions 2, 6: 0 and ?. Class 3: ?.', state: '1 1 0 ?' },
        { note: 'Two 1s, one 0, one free: both ≤ 2.', state: 'YES' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Try every filling',
        idea: 'Replace the question marks in all ways and test each window.',
        code: java`
// 2^(number of ?) fillings, each checked in O(n).`,
        tc: 'O(2^q · n)',
        sc: 'O(n)',
        why: 'There can be 3·10⁵ question marks.',
      },
      {
        level: 'optimal',
        name: 'Merge each residue class, then count',
        idea: 'Fold the string onto k slots; a clash means NO; then check zeros ≤ k/2 and ones ≤ k/2.',
        gain: 'One pass.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
            String s = br.readLine().trim();
            char[] slot = new char[k];
            Arrays.fill(slot, '?');
            boolean ok = true;
            for (int i = 0; i < n && ok; i++) {
                char c = s.charAt(i);
                if (c == '?') continue;
                int j = i % k;
                if (slot[j] == '?') slot[j] = c;
                else if (slot[j] != c) ok = false;
            }
            int zeros = 0, ones = 0;
            for (char c : slot) { if (c == '0') zeros++; else if (c == '1') ones++; }
            if (zeros > k / 2 || ones > k / 2) ok = false;
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(k)',
        why: 'Once the first window is balanced, every later window is the same characters shifted, so it is balanced too.',
      },
    ],
    edgeCases: ['All question marks: always YES.', 'Two fixed characters in one class that differ: NO straight away.', 'k = n: only one window to balance.'],
    related: ['/t/sliding-window', '/t/greedy'],
  },
  {
    id: 'cf-1338A',
    gist: 'At second x you may add 2ˣ⁻¹ to any chosen elements. Find the fewest seconds to make the array non-decreasing.',
    example: 'a = 0 −4 → 3: add 1 + 2 + 4 = 7 to −4 to get 3, which is ≥ 0.',
    intuition:
      'In T seconds, each element can independently receive any amount from 0 to 2ᵀ − 1, because the added powers of two can form any binary number in that range. Never lower anything; the cheapest plan is to lift each element up to the largest value before it. So the biggest drop needed is D = max over i of (prefix maximum − aᵢ). The answer is the smallest T with 2ᵀ − 1 ≥ D, which is the number of bits in D.',
    pattern: { name: 'Powers of two form any binary amount', signals: ['Add 2ˣ⁻¹ at step x to any subset', 'Make the array sorted', 'Smallest number of steps'] },
    dryRun: {
      input: 'a = 1 7 6 5',
      steps: [
        { note: 'Prefix max: 1 7 7 7.', state: 'max' },
        { note: 'Drops: 0 0 1 2.', state: 'D = 2' },
        { note: '2 = 10₂ has 2 bits.', state: 'T = 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try T = 0, 1, 2, … with a greedy check',
        idea: 'For each T, check whether lifting by at most 2ᵀ − 1 can sort the array.',
        code: java`
for (int T = 0; ; T++) {
    long limit = (1L << T) - 1, prev = Long.MIN_VALUE;
    boolean ok = true;
    for (long x : a) {
        if (x + limit < prev) { ok = false; break; }
        prev = Math.max(prev, x);
    }
    if (ok) { answer = T; break; }
}`,
        tc: 'O(n · log D)',
        sc: 'O(1)',
        why: 'Already fast, but the formula skips the loop.',
      },
      {
        level: 'optimal',
        name: 'Bit length of the largest drop',
        idea: 'Track the running maximum, the largest drop D, and print the bit length of D.',
        gain: 'One pass, no trial loop.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            long max = Long.MIN_VALUE, drop = 0;
            for (int i = 0; i < n; i++) {
                in.nextToken();
                long x = (long) in.nval;
                max = Math.max(max, x);
                drop = Math.max(drop, max - x);
            }
            out.append(64 - Long.numberOfLeadingZeros(drop)).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'The largest drop is 2·10⁹, so keep it in long; its bit length is at most 31.',
      },
    ],
    edgeCases: ['Already sorted: D = 0, answer 0.', 'Negative values are fine: only differences matter.', 'D exactly 2ᵀ needs T + 1 bits.'],
    related: ['/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1325C',
    gist: 'Label the tree\u2019s edges 0 … n − 2 so that the largest MEX of labels on any path is as small as possible. Print a labelling.',
    example: 'Star with three or more leaves: put 0, 1, 2 around the centre, and every path has MEX at most 2.',
    intuition:
      'Some path always contains both edge 0 and edge 1, so the answer is at least 2. If a vertex has degree 3 or more, put labels 0, 1 and 2 on three of its edges. Any simple path passes through at most two edges at that vertex, so no path holds all of 0, 1 and 2, and the MEX never exceeds 2. If every vertex has degree at most 2, the tree is a path, and the full path contains every label, so the answer is n − 1 whatever we do. Any labelling is then optimal.',
    pattern: { name: 'Find the lower bound, then a construction that meets it', signals: ['Assign distinct labels to minimise a worst case', 'MEX over paths', 'Any valid answer is accepted'] },
    dryRun: {
      input: 'Edges 1–2, 1–3, 2–4, 2–5, 5–6',
      steps: [
        { note: 'Vertex 2 has degree 3.', state: 'hub 2' },
        { note: 'Its edges in input order: 1–2, 2–4, 2–5 get 0, 1, 2.', state: '0 _ 1 2 _' },
        { note: 'Remaining edges get 3, 4 in order.', state: '0 3 1 2 4' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'Try every labelling',
        idea: 'Permute the labels and compute the worst path MEX for each.',
        code: java`
// (n-1)! labellings; for each, BFS from every vertex to get path label sets.`,
        tc: 'O((n − 1)! · n²)',
        sc: 'O(n)',
        why: 'Only for tiny trees; confirms the answer is 2 when a degree-3 vertex exists.',
      },
      {
        level: 'optimal',
        name: 'Small labels around a high-degree vertex',
        idea: 'Find any vertex with degree ≥ 3; give 0, 1, 2 to three of its edges; number the rest from 3.',
        gain: 'O(n).',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        int[] u = new int[n - 1], v = new int[n - 1], deg = new int[n + 1];
        for (int i = 0; i < n - 1; i++) {
            u[i] = nextInt(); v[i] = nextInt();
            deg[u[i]]++; deg[v[i]]++;
        }
        int hub = 0;
        for (int x = 1; x <= n && hub == 0; x++) if (deg[x] >= 3) hub = x;
        int[] label = new int[n - 1];
        java.util.Arrays.fill(label, -1);
        int next = 0;
        if (hub != 0)
            for (int i = 0; i < n - 1 && next < 3; i++)
                if (u[i] == hub || v[i] == hub) label[i] = next++;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n - 1; i++) {
            if (label[i] < 0) label[i] = next++;
            out.append(label[i]).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'On a path no hub exists, and labelling in input order is as good as anything.',
      },
    ],
    edgeCases: ['n = 2: one edge, label 0.', 'A path: every labelling gives the same worst case.', 'Several hubs: any one is enough.'],
    related: ['cses-1674', '/t/trees'],
  },
];
