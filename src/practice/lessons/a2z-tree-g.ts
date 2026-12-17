import { java } from '../../content/util';
import type { Lesson } from './types';

export const A2Z_TREE_G: Lesson[] = [
  {
    id: 'a2z-distinct-substrings',
    gist: 'Count the different non-empty substrings of a string of lowercase letters (length 1 to 500).',
    example: 'abab → 7 (a, b, ab, ba, aba, bab, abab). aaa → 3.',
    intuition: 'Every substring is a prefix of some suffix. Insert every suffix into a trie: each new node created is a substring never seen before, because the path to it spells it out. So the answer is the number of trie nodes, not counting the root.',
    pattern: { name: 'Trie of all suffixes', signals: ['Count distinct substrings', 'Prefixes of suffixes'] },
    dryRun: {
      input: 'abab',
      steps: [
        { note: 'Suffix abab: 4 new nodes.', state: '4' },
        { note: 'bab: 3 new nodes.', state: '7' },
        { note: 'ab and b already exist: no new nodes.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set of substrings', idea: 'Insert every s[i..j].', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j <= n; j++) set.add(s.substring(i, j));`, tc: 'O(n³)', sc: 'O(n³) characters', why: 'Each substring costs its own length to build and hash.' },
      { level: 'optimal', name: 'Suffix trie, count new nodes', idea: 'Walk each suffix; a missing child is a new substring.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int n = s.length();
        int[][] next = new int[n * (n + 1) / 2 + 1][26];   // at most one node per substring
        int nodes = 1;                                     // node 0 is the root
        for (int i = 0; i < n; i++) {
            int x = 0;
            for (int j = i; j < n; j++) {
                int c = s.charAt(j) - 'a';
                if (next[x][c] == 0) next[x][c] = nodes++; // a substring not seen before
                x = next[x][c];
            }
        }
        System.out.println(nodes - 1);
    }
}`, tc: 'O(n²)', sc: 'O(n² · 26)', why: 'Each suffix is walked once and each step is O(1).', gain: 'A suffix automaton or suffix array brings this to about O(n) for long strings.' },
    ],
    edgeCases: ['All letters equal: n substrings.', 'Some versions also count the empty string; this one does not.'],
    related: ['a2z-trie-ii', 'cses-2105', '/t/trees'],
  },
  {
    id: 'a2z-max-xor-pair',
    gist: 'Find the largest XOR of two values chosen from an array (the same position may be used twice, giving 0). The first line holds n (1 to 10⁵), the second the values, each between 0 and 2³¹ − 1.',
    example: '3 10 5 25 2 8 → 28 (5 XOR 25).',
    intuition: 'XOR is largest when the highest bits differ. Put every number into a trie of its bits, from bit 30 down. For each number, walk the trie preferring the opposite bit at each level: taking it sets that bit of the result, and a higher bit is worth more than all lower bits together, so being greedy from the top is safe.',
    pattern: { name: 'Bit trie with greedy opposite choice', signals: ['Maximum XOR', 'Choose bits from the top'] },
    dryRun: {
      input: '5 = 00101, 25 = 11001',
      steps: [
        { note: 'For 5, bit 4 is 0: prefer 1 → only 25 has it. Result bit 4 set.', state: '10000' },
        { note: 'Following 25’s path the remaining bits give 11100.', state: '28' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All pairs', idea: 'Try every pair.', code: java`
for (int i = 0; i < n; i++) for (int j = i; j < n; j++) best = Math.max(best, a[i] ^ a[j]);`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ pairs at the limit.' },
      { level: 'optimal', name: 'Binary trie of 31 levels', idea: 'Insert all, then query each.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        int[][] child = new int[n * 31 + 1][2];
        int nodes = 1;
        for (int v : a) {
            int x = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (v >> b) & 1;
                if (child[x][bit] == 0) child[x][bit] = nodes++;
                x = child[x][bit];
            }
        }
        int best = 0;
        for (int v : a) {
            int x = 0, cur = 0;
            for (int b = 30; b >= 0; b--) {
                int want = ((v >> b) & 1) ^ 1;            // the opposite bit sets this bit of the XOR
                if (child[x][want] != 0) { cur |= 1 << b; x = child[x][want]; }
                else x = child[x][want ^ 1];
            }
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}`, tc: 'O(31 n)', sc: 'O(31 n)', why: 'Each number walks 31 levels twice.', gain: 'From quadratic to linear.' },
    ],
    edgeCases: ['n = 1: 0.', 'Values up to 2³¹ − 1 need 31 bits, bits 30 down to 0.'],
    related: ['a2z-max-xor-queries', 'a2z-trie', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-max-xor-queries',
    gist: 'Answer queries on an array: for a query (x, m), find the largest x XOR a over array values a with a ≤ m, or -1 if no value is at most m. The first line holds n and q (up to 10⁵ each), then the n values, then q lines “x m”; all numbers are between 0 and 10⁹. Print one answer per line.',
    example: 'Array 0 1 2 3 4; (3, 1) → 3; (1, 3) → 3; (5, 6) → 7.',
    intuition: 'The limit m is what makes this hard: a trie of all values could suggest a value above m. Answer the queries offline in increasing order of m. Sort the values too, and before each query insert every value ≤ m into the bit trie. Now the trie holds exactly the allowed values, and the usual greedy walk works.',
    pattern: { name: 'Offline queries sorted by limit + bit trie', signals: ['Maximum XOR with a constraint', 'Queries that can be reordered'] },
    dryRun: {
      input: 'Array 0..4, queries (3,1), (1,3), (5,6)',
      steps: [
        { note: 'm = 1: insert 0, 1. Best 3 XOR ? = 3 (with 0).', state: '3' },
        { note: 'm = 3: insert 2, 3. 1 XOR 2 = 3.', state: '3' },
        { note: 'm = 6: insert 4. 5 XOR 2 = 7.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan per query', idea: 'Try every value ≤ m.', code: java`
for (int v : a) if (v <= m) best = Math.max(best, x ^ v);`, tc: 'O(n · q)', sc: 'O(1)', why: '10¹⁰ steps at the limit.' },
      { level: 'optimal', name: 'Sort queries by m, grow the trie', idea: 'Two sorted orders and one pointer.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    static int[][] child;
    static int nodes = 1;

    static void insert(int v) {
        int x = 0;
        for (int b = 29; b >= 0; b--) {                // 10^9 < 2^30
            int bit = (v >> b) & 1;
            if (child[x][bit] == 0) child[x][bit] = nodes++;
            x = child[x][bit];
        }
    }

    static int best(int v) {
        int x = 0, cur = 0;
        for (int b = 29; b >= 0; b--) {
            int want = ((v >> b) & 1) ^ 1;
            if (child[x][want] != 0) { cur |= 1 << b; x = child[x][want]; }
            else x = child[x][want ^ 1];
        }
        return cur;
    }

    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = next(in), q = next(in);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = next(in);
        Arrays.sort(a);
        int[] qx = new int[q], qm = new int[q];
        Integer[] order = new Integer[q];
        for (int i = 0; i < q; i++) { qx[i] = next(in); qm[i] = next(in); order[i] = i; }
        Arrays.sort(order, (i, j) -> Integer.compare(qm[i], qm[j]));
        child = new int[n * 30 + 1][2];
        int[] ans = new int[q];
        int p = 0;
        for (int id : order) {
            while (p < n && a[p] <= qm[id]) insert(a[p++]);   // only values allowed so far
            ans[id] = p == 0 ? -1 : best(qx[id]);
        }
        StringBuilder sb = new StringBuilder();
        for (int v : ans) sb.append(v).append('\n');
        System.out.print(sb);
    }

    static int next(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }
}`, tc: 'O((n + q) log + 30 (n + q))', sc: 'O(30 n)', why: 'Sorting plus 30 steps per insert and per query.', gain: 'Turning online limits into an offline sweep is a reusable trick.' },
    ],
    edgeCases: ['m below every value: -1.', 'Answers must be printed in the original query order.'],
    related: ['a2z-max-xor-pair', 'a2z-trie', '/t/sorting'],
  },
];
