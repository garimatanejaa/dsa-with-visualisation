import { java } from '../../content/util';
import type { Lesson } from './types';

export const SA_BUILD = java`
    static int[] suffixArray(char[] t) {
        int n = t.length + 1;
        int[] s = new int[n];
        for (int i = 0; i < t.length; i++) s[i] = t[i];
        int[] p = new int[n], c = new int[n], pn = new int[n], cn = new int[n];
        int[] cnt = new int[Math.max(256, n)];
        for (int i = 0; i < n; i++) cnt[s[i]]++;
        for (int i = 1; i < 256; i++) cnt[i] += cnt[i - 1];
        for (int i = n - 1; i >= 0; i--) p[--cnt[s[i]]] = i;
        int classes = 1;
        c[p[0]] = 0;
        for (int i = 1; i < n; i++) {
            if (s[p[i]] != s[p[i - 1]]) classes++;
            c[p[i]] = classes - 1;
        }
        for (int h = 0; (1 << h) < n; h++) {
            for (int i = 0; i < n; i++) { pn[i] = p[i] - (1 << h); if (pn[i] < 0) pn[i] += n; }
            java.util.Arrays.fill(cnt, 0, classes, 0);
            for (int i = 0; i < n; i++) cnt[c[pn[i]]]++;
            for (int i = 1; i < classes; i++) cnt[i] += cnt[i - 1];
            for (int i = n - 1; i >= 0; i--) p[--cnt[c[pn[i]]]] = pn[i];
            cn[p[0]] = 0;
            classes = 1;
            for (int i = 1; i < n; i++) {
                int a1 = c[p[i]], a2 = c[(p[i] + (1 << h)) % n];
                int b1 = c[p[i - 1]], b2 = c[(p[i - 1] + (1 << h)) % n];
                if (a1 != b1 || a2 != b2) classes++;
                cn[p[i]] = classes - 1;
            }
            int[] tmp = c; c = cn; cn = tmp;
        }
        return java.util.Arrays.copyOfRange(p, 1, n);
    }`;

const SA = java`
${SA_BUILD}

    static char[] text;
    static int[] sa;

    static int cmp(int pos, char[] pat) {
        for (int j = 0; j < pat.length; j++) {
            if (pos + j == text.length) return -1;
            if (text[pos + j] != pat[j]) return text[pos + j] < pat[j] ? -1 : 1;
        }
        return 0;
    }

    static int lower(char[] pat) {
        int lo = 0, hi = sa.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (cmp(sa[mid], pat) < 0) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    static int upper(char[] pat) {
        int lo = 0, hi = sa.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (cmp(sa[mid], pat) <= 0) lo = mid + 1; else hi = mid;
        }
        return lo;
    }`;

export const STRING_B: Lesson[] = [
  {
    id: 'cses-3138',
    gist: 'For every position of a string (length up to 2 · 10^5), print the length of the longest palindrome that ends there.',
    example: 'ababbababaa → 1 1 3 3 2 4 6 8 5 5 2',
    intuition:
      'If you know the longest palindrome ending at i − 1, say it starts at j, then any palindrome ending at i is c + (palindrome ending at i − 1) + c, where c = s[i]. So walk through the palindromic suffixes of the previous position, longest first, and take the first one whose character just before it equals s[i]. A palindromic tree (eertree) stores each distinct palindrome once with a "suffix link" to its longest palindromic suffix, so this walk is quick and the total work is linear.',
    pattern: { name: 'Palindromic tree (eertree)', signals: ['Palindromes ending at each position', 'Count distinct palindromic substrings', 'Extend palindromes one character at a time'] },
    dryRun: {
      input: 'abab…',
      steps: [
        { note: 'i = 0 "a": length 1.', state: '1' },
        { note: 'i = 1 "b": a before? The suffix "a" has nothing before matching b; take "b".', state: '1' },
        { note: 'i = 2 "a": longest at 1 is "b", the character before it is a = s[2], so "aba".', state: '3' },
        { note: 'i = 3 "b": extend "aba"? before it is nothing; follow link to "a", before it is b → "bab".', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every start',
        idea: 'For each end i, try starts from the left and take the first palindrome.',
        code: java`
int[] longestEnding(String s) {
    int n = s.length();
    int[] ans = new int[n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j <= i; j++) {
            int l = j, r = i;
            while (l < r && s.charAt(l) == s.charAt(r)) { l++; r--; }
            if (l >= r) { ans[i] = i - j + 1; break; }
        }
    return ans;
}`,
        tc: 'O(n³) worst case',
        sc: 'O(n)',
        why: 'Far too slow at 2 · 10^5.',
      },
      {
        level: 'optimal',
        name: 'Eertree',
        idea: 'Keep the node of the longest palindromic suffix; follow suffix links to extend, creating a node when new.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        char[] s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int n = s.length;
        int[] len = new int[n + 2], link = new int[n + 2];
        int[][] next = new int[n + 2][26];
        len[0] = -1; link[0] = 0;
        len[1] = 0; link[1] = 0;
        int nodes = 2, last = 1;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            int c = s[i] - 'a', cur = last;
            while (!(i - len[cur] - 1 >= 0 && s[i - len[cur] - 1] == s[i])) cur = link[cur];
            if (next[cur][c] == 0) {
                int node = nodes++;
                len[node] = len[cur] + 2;
                if (len[node] == 1) link[node] = 1;
                else {
                    int q = link[cur];
                    while (!(i - len[q] - 1 >= 0 && s[i - len[q] - 1] == s[i])) q = link[q];
                    link[node] = next[q][c];
                }
                next[cur][c] = node;
            }
            last = next[cur][c];
            sb.append(len[last]).append(i == n - 1 ? '\n' : ' ');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n · 26) memory setup, O(n) steps',
        sc: 'O(26 · n)',
        why: 'There are at most n distinct palindromes, and link walks are amortised linear.',
        gain: 'Each distinct palindrome is stored once and reused at every later position.',
      },
    ],
    edgeCases: ['Node 0 is the imaginary root of length −1, which makes single letters work.', 'Every position has an answer of at least 1.', 'next[...] == 0 means "missing", which is safe because real nodes start at 2.'],
    related: ['cses-1111', 'cses-2420', '/t/two-pointers'],
  },
  {
    id: 'cses-1112',
    gist: 'Count strings of length n (up to 1000) over A–Z that contain a given pattern (length up to 100) somewhere. Answer modulo 10^9 + 7.',
    example: 'n = 6, pattern ABCDB → 52',
    intuition:
      'Counting strings that avoid the pattern is easier, then subtract from 26^n. While writing a string left to right, the only thing that matters is how much of the pattern you have matched at the end so far, a number from 0 to m − 1 (reaching m means the pattern appeared). The KMP automaton tells you, for each state and next letter, the new state. So dp[i][state] counts strings of length i that never matched fully and end in that state.',
    pattern: { name: 'DP over a KMP automaton', signals: ['Count strings that contain or avoid a pattern', 'The state is "how much of the pattern is matched"', 'n and m small enough for n · m · 26'] },
    dryRun: {
      input: 'n = 6, ABCDB',
      steps: [
        { note: 'Total strings: 26^6.', state: '' },
        { note: 'Strings containing ABCDB must have it at position 0 or 1.', state: '26 + 26' },
        { note: 'Both at once would need ABCDB = BCDB?, impossible.', state: '52' },
        { note: 'The DP gets the same by counting avoiders and subtracting.', state: '' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try all strings',
        idea: 'Enumerate 26^n strings and check each.',
        code: java`
long count(int i, int n, StringBuilder cur, String p) {
    if (i == n) return cur.indexOf(p) >= 0 ? 1 : 0;
    long c = 0;
    for (char ch = 'A'; ch <= 'Z'; ch++) {
        cur.append(ch);
        c += count(i + 1, n, cur, p);
        cur.setLength(cur.length() - 1);
    }
    return c;
}`,
        tc: 'O(26^n · n)',
        sc: 'O(n)',
        why: 'Only n ≤ 4 or so is feasible.',
      },
      {
        level: 'optimal',
        name: 'Avoiders through the automaton',
        idea: 'Build go[state][letter] from the prefix function; dp over length; answer 26^n − avoiders.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        char[] p = br.readLine().trim().toCharArray();
        int m = p.length;
        int[] pi = new int[m];
        for (int i = 1; i < m; i++) {
            int j = pi[i - 1];
            while (j > 0 && p[i] != p[j]) j = pi[j - 1];
            if (p[i] == p[j]) j++;
            pi[i] = j;
        }
        int[][] go = new int[m][26];
        for (int st = 0; st < m; st++)
            for (int c = 0; c < 26; c++) {
                if (p[st] - 'A' == c) go[st][c] = st + 1;
                else go[st][c] = st == 0 ? 0 : go[pi[st - 1]][c];
            }
        long[] dp = new long[m];
        dp[0] = 1;
        long total = 1;
        for (int i = 0; i < n; i++) {
            long[] nd = new long[m];
            for (int st = 0; st < m; st++) {
                if (dp[st] == 0) continue;
                for (int c = 0; c < 26; c++) {
                    int to = go[st][c];
                    if (to < m) nd[to] = (nd[to] + dp[st]) % MOD;
                }
            }
            dp = nd;
            total = total * 26 % MOD;
        }
        long avoid = 0;
        for (long v : dp) avoid = (avoid + v) % MOD;
        System.out.println((total - avoid + MOD) % MOD);
    }
}`,
        tc: 'O(n · m · 26)',
        sc: 'O(m · 26)',
        why: 'About 2.6 million steps.',
        gain: 'The automaton keeps exactly the information needed, so 26^n strings become m states.',
      },
    ],
    edgeCases: ['If m > n, no string can contain the pattern: the answer is 0.', 'go[st][c] for st > 0 falls back through the prefix function, so it is filled in increasing st order.', 'Subtract modulo carefully: add MOD before taking %.'],
    related: ['cses-1753', 'cses-1732', '/t/dynamic-programming'],
  },
  {
    id: 'cses-2420',
    gist: 'A string (length up to 2 · 10^5) gets point changes and queries "is s[a..b] a palindrome?". Answer every query.',
    example: 'aybabtu: 3..5 is bab → YES; after changing position 3 to x → NO',
    intuition:
      'A substring is a palindrome when it equals its reverse. Polynomial hashing turns "equal" into comparing two numbers: forward hash Σ s[i] · B^i and a reverse hash Σ s[i] · B^(n−1−i). Both are sums, so a Fenwick tree keeps them up to date under point changes and gives any range sum in O(log n). Shift the two range sums to the same power of B before comparing. Using two different moduli makes an accidental match vanishingly unlikely.',
    pattern: { name: 'Rolling hash in a Fenwick tree', signals: ['Compare substrings while the string changes', 'Palindrome or equality checks on ranges', 'Point updates, range queries'] },
    dryRun: {
      input: 'aybabtu, query 3..5',
      steps: [
        { note: 'Forward sum over b, a, b at powers 2, 3, 4.', state: '' },
        { note: 'Reverse sum over the same letters at powers 4, 3, 2.', state: '' },
        { note: 'After lining up the powers they match.', state: 'YES' },
        { note: 'Change position 3 to x: the sums now differ.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check each query by hand',
        idea: 'Compare characters from both ends of the range.',
        code: java`
boolean isPal(char[] s, int a, int b) {
    while (a < b) if (s[a++] != s[b--]) return false;
    return true;
}`,
        tc: 'O(n) per query',
        sc: 'O(1)',
        why: '2 · 10^5 queries of length 2 · 10^5 is 4 · 10^10.',
      },
      {
        level: 'optimal',
        name: 'Two Fenwick hashes, two moduli',
        idea: 'Store c · B^i and c · B^(n−1−i); compare F · B^(n−1−b) with R · B^a.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static final long[] MODS = { 1_000_000_007L, 998_244_353L };
    static final long[] BASES = { 131, 137 };
    static int n;
    static long[][] fw, rv, pw;

    static void add(long[] t, int i, long v, long mod) {
        for (i++; i <= n; i += i & -i) t[i] = (t[i] + v) % mod;
    }

    static long sum(long[] t, int i, long mod) {
        long r = 0;
        for (i++; i > 0; i -= i & -i) r = (r + t[i]) % mod;
        return r;
    }

    static void put(int i, int c, int sign) {
        for (int k = 0; k < 2; k++) {
            long mod = MODS[k];
            long v = (sign * c * 1L % mod + mod) % mod;
            add(fw[k], i, v * pw[k][i] % mod, mod);
            add(rv[k], i, v * pw[k][n - 1 - i] % mod, mod);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        n = Integer.parseInt(st.nextToken());
        int m = Integer.parseInt(st.nextToken());
        char[] s = br.readLine().trim().toCharArray();
        fw = new long[2][n + 1]; rv = new long[2][n + 1]; pw = new long[2][n];
        for (int k = 0; k < 2; k++) {
            pw[k][0] = 1;
            for (int i = 1; i < n; i++) pw[k][i] = pw[k][i - 1] * BASES[k] % MODS[k];
        }
        for (int i = 0; i < n; i++) put(i, s[i], 1);
        StringBuilder sb = new StringBuilder();
        while (m-- > 0) {
            st = new StringTokenizer(br.readLine());
            int type = Integer.parseInt(st.nextToken());
            if (type == 1) {
                int k = Integer.parseInt(st.nextToken()) - 1;
                char x = st.nextToken().charAt(0);
                put(k, s[k], -1);
                s[k] = x;
                put(k, x, 1);
            } else {
                int a = Integer.parseInt(st.nextToken()) - 1, b = Integer.parseInt(st.nextToken()) - 1;
                boolean ok = true;
                for (int k = 0; k < 2 && ok; k++) {
                    long mod = MODS[k];
                    long f = (sum(fw[k], b, mod) - sum(fw[k], a - 1, mod) + mod) % mod;
                    long r = (sum(rv[k], b, mod) - sum(rv[k], a - 1, mod) + mod) % mod;
                    if (f * pw[k][n - 1 - b] % mod != r * pw[k][a] % mod) ok = false;
                }
                sb.append(ok ? "YES" : "NO").append('\n');
            }
        }
        System.out.print(sb);
    }
}`,
        tc: 'O((n + m) log n)',
        sc: 'O(n)',
        why: 'Each update and query touches a few Fenwick paths.',
        gain: 'Hashes are sums, so a Fenwick tree keeps them current under changes.',
      },
    ],
    edgeCases: ['sum(t, −1) is 0, which handles a = 0.', 'A change removes the old character’s contribution before adding the new one.', 'A single-character range is always a palindrome.'],
    related: ['cses-1648', 'cses-3138', '/t/arrays-hashing'],
  },
  {
    id: 'cses-2102',
    gist: 'Given a text (length up to 10^5) and up to 5 · 10^5 patterns, say for each pattern whether it occurs in the text.',
    example: 'aybabtu: bab → YES, abc → NO, ayba → YES',
    intuition:
      'A pattern occurs in the text exactly when it is a prefix of some suffix of the text. Sort all suffixes once (a suffix array). Suffixes that start with the same pattern then sit next to each other, so a binary search finds where the pattern would go. If the suffix at that spot starts with the pattern, it occurs. Building the array takes O(n log n), and each pattern costs O(m log n).',
    pattern: { name: 'Suffix array + binary search', signals: ['Many patterns against one fixed text', 'Need occurrence checks, counts or first positions', 'Text up to 10^5 or 10^6'] },
    dryRun: {
      input: 'aybabtu',
      steps: [
        { note: 'Sorted suffixes: abtu, aybabtu, babtu, btu, tu, u, ybabtu.', state: '' },
        { note: 'Pattern bab: binary search lands on babtu, which starts with bab.', state: 'YES' },
        { note: 'Pattern abc: lands between abtu and aybabtu; neither starts with abc.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'indexOf for each pattern',
        idea: 'Scan the text once per pattern.',
        code: java`
boolean occurs(String text, String p) {
    return text.indexOf(p) >= 0;
}`,
        tc: 'O(k · n · m) worst case',
        sc: 'O(1)',
        why: '5 · 10^5 patterns times a 10^5 scan.',
      },
      {
        level: 'optimal',
        name: 'Suffix array, then lower bound',
        idea: 'Build the suffix array by prefix doubling; for each pattern check the suffix at its lower bound.',
        code: java`
import java.io.*;

public class Main {
${SA}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        text = br.readLine().trim().toCharArray();
        sa = suffixArray(text);
        int k = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (k-- > 0) {
            char[] p = br.readLine().trim().toCharArray();
            int i = lower(p);
            boolean found = i < sa.length && cmp(sa[i], p) == 0;
            sb.append(found ? "YES" : "NO").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n + Σ m · log n)',
        sc: 'O(n)',
        why: 'About 10^7 character checks for the largest input.',
        gain: 'Sorting the suffixes once turns every search into a binary search.',
      },
    ],
    edgeCases: ['A pattern longer than the text never matches; cmp sees the suffix end first.', 'The suffix array is built on text + a smallest sentinel, which is then dropped.', 'Aho–Corasick over the patterns is the other standard solution.'],
    related: ['cses-2103', 'cses-2104', 'cses-1753', '/t/binary-search'],
  },
  {
    id: 'cses-2103',
    gist: 'Given a text (length up to 10^5) and up to 5 · 10^5 patterns, count the occurrences of each pattern in the text.',
    example: 'aybabtu: bab → 1, abc → 0, a → 2',
    intuition:
      'Every occurrence of a pattern is a suffix that starts with it, and in the suffix array those suffixes form one contiguous block. Two binary searches find the block: the first suffix whose start is at least the pattern, and the first whose start is greater than it (comparing only the first m characters). The count is the size of the block.',
    pattern: { name: 'Suffix array range for a pattern', signals: ['Count occurrences for many patterns', 'One fixed text', 'Matching suffixes form a block'] },
    dryRun: {
      input: 'aybabtu, pattern a',
      steps: [
        { note: 'Suffixes starting with a: abtu, aybabtu.', state: '' },
        { note: 'Lower bound index 0, upper bound index 2.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Scan the text for each pattern',
        idea: 'Check every start position for each pattern.',
        code: java`
int count(String t, String p) {
    int c = 0;
    for (int i = t.indexOf(p); i >= 0; i = t.indexOf(p, i + 1)) c++;
    return c;
}`,
        tc: 'O(k · n · m) worst case',
        sc: 'O(1)',
        why: 'Too slow with 5 · 10^5 patterns.',
      },
      {
        level: 'optimal',
        name: 'Upper bound minus lower bound',
        idea: 'Same suffix array; count = upper(p) − lower(p).',
        code: java`
import java.io.*;

public class Main {
${SA}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        text = br.readLine().trim().toCharArray();
        sa = suffixArray(text);
        int k = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (k-- > 0) {
            char[] p = br.readLine().trim().toCharArray();
            sb.append(upper(p) - lower(p)).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n + Σ m · log n)',
        sc: 'O(n)',
        why: 'Two binary searches per pattern.',
        gain: 'The block’s size is the count, with no need to list the occurrences.',
      },
    ],
    edgeCases: ['Overlapping occurrences count, because they are different suffixes.', 'In upper, "≤ 0" keeps suffixes equal on the first m characters inside the block.', 'An absent pattern gives an empty block: 0.'],
    related: ['cses-2102', 'cses-2104', '/t/binary-search'],
  },
  {
    id: 'cses-2104',
    gist: 'Given a text (length up to 10^5) and up to 5 · 10^5 patterns, print the first position (1-based) where each pattern starts, or −1.',
    example: 'aybabtu: bab → 3, abc → −1, a → 1',
    intuition:
      'As in Counting Patterns, the suffixes that start with the pattern form a block of the suffix array. The answer is the smallest starting index inside that block, which is a range-minimum query over the suffix array’s values. A sparse table answers it in O(1) after O(n log n) preprocessing.',
    pattern: { name: 'Suffix array block + range minimum', signals: ['First (or last) occurrence of many patterns', 'Occurrences form a block of sorted suffixes', 'Static array, so a sparse table fits'] },
    dryRun: {
      input: 'aybabtu, pattern a',
      steps: [
        { note: 'Block: abtu (starts at 4), aybabtu (starts at 1).', state: '' },
        { note: 'Minimum start in the block.', state: '1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'indexOf for each pattern',
        idea: 'The first match found by a left-to-right scan.',
        code: java`
int first(String t, String p) {
    int i = t.indexOf(p);
    return i < 0 ? -1 : i + 1;
}`,
        tc: 'O(k · n · m) worst case',
        sc: 'O(1)',
        why: 'Too slow for 5 · 10^5 patterns.',
      },
      {
        level: 'optimal',
        name: 'Block, then sparse-table minimum',
        idea: 'Find [lower, upper) and take the minimum suffix start in it.',
        code: java`
import java.io.*;

public class Main {
${SA}

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        text = br.readLine().trim().toCharArray();
        sa = suffixArray(text);
        int n = sa.length, LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        int[][] mn = new int[LOG][n];
        mn[0] = sa.clone();
        for (int j = 1; j < LOG; j++)
            for (int i = 0; i + (1 << j) <= n; i++)
                mn[j][i] = Math.min(mn[j - 1][i], mn[j - 1][i + (1 << (j - 1))]);
        int k = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (k-- > 0) {
            char[] p = br.readLine().trim().toCharArray();
            int lo = lower(p), hi = upper(p);
            if (lo == hi) { sb.append(-1).append('\n'); continue; }
            int j = 31 - Integer.numberOfLeadingZeros(hi - lo);
            sb.append(Math.min(mn[j][lo], mn[j][hi - (1 << j)]) + 1).append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n log n + Σ m · log n)',
        sc: 'O(n log n)',
        why: 'The sparse table costs about 1.7 million ints.',
        gain: 'The block plus a range minimum gives the first position directly.',
      },
    ],
    edgeCases: ['Positions are 1-based in the output.', 'An empty block prints −1.', 'Use the overlap trick for the sparse table: two blocks of size 2^j cover the range.'],
    related: ['cses-2103', 'cses-2102', 'cses-1647', '/t/binary-search'],
  },
];
