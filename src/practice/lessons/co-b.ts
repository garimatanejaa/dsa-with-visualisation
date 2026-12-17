import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch B. */
export const CO_B: Lesson[] = [
  {
    id: 'a2z-lis',
    gist: 'Find the length of the longest strictly increasing subsequence (elements in order, not necessarily next to each other). Here the first line holds n (up to 10⁵) and the second the numbers (−10⁹ to 10⁹).',
    example: '10 9 2 5 3 7 101 18 → 4 (2 3 7 18). 7 7 7 → 1.',
    intuition: 'Keep, for every length L, the smallest value that can end an increasing subsequence of length L. These “tails” are sorted, so for each new number you binary search the first tail that is ≥ it and replace it (a smaller ending is always better), or append if the number beats every tail. The number of tails is the answer.',
    pattern: { name: 'Patience sorting with binary search', signals: ['Longest increasing or non-decreasing chain', 'n too large for n²'] },
    viz: 'binary',
    dryRun: {
      input: '10 9 2 5 3 7 101 18',
      steps: [
        { note: '10 → [10]. 9 replaces 10 → [9]. 2 → [2].', state: 'tails 2' },
        { note: '5 appends → [2 5]. 3 replaces 5 → [2 3].', state: 'tails 2 3' },
        { note: '7 → [2 3 7]. 101 → [2 3 7 101]. 18 replaces 101.', state: 'tails 2 3 7 18 → 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsequences', idea: 'Take or skip each element.', code: java`
static int f(int i, int prev) { if (i == n) return 0; int skip = f(i + 1, prev);
  return (prev < 0 || a[i] > a[prev]) ? Math.max(skip, 1 + f(i + 1, i)) : skip; }`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'DP over end positions', idea: 'dp[i] = 1 + max dp[j] for j < i with a[j] < a[i].', code: java`
for (int i = 0; i < n; i++) { dp[i] = 1; for (int j = 0; j < i; j++) if (a[j] < a[i]) dp[i] = Math.max(dp[i], dp[j] + 1); }`, tc: 'O(n²)', sc: 'O(n)', why: '10¹⁰ steps for n = 10⁵.' },
      { level: 'optimal', name: 'Tails array with binary search', idea: 'Replace the first tail ≥ x.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] tails = new int[n];
        int len = 0;
        for (int i = 0; i < n; i++) {
            int x = ni();
            int lo = 0, hi = len;                 // first tail >= x
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (tails[mid] < x) lo = mid + 1; else hi = mid;
            }
            tails[lo] = x;
            if (lo == len) len++;
        }
        System.out.println(len);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One binary search per number.', gain: 'From n² to n log n.' },
    ],
    edgeCases: ['Equal values do not extend a strictly increasing chain, so search for ≥ x, not > x.', 'All decreasing: 1.', 'The tails array is not itself a valid subsequence; only its length is.'],
    related: ['a2z-three-sum', 'a2z-lcs', 'a2z-maximum-subarray'],
  },
  {
    id: 'lc-string-compression',
    gist: 'Compress a list of characters in place: each run of a repeated character becomes the character followed by the run length if the length is more than 1 (written digit by digit). Return the new length. Here the input is one line with the characters as a string (up to 2000 printable characters, no spaces); print the new length and then the compressed characters.',
    example: 'aabbccc → 6, a2b2c3. a → 1, a. abbbbbbbbbbbb → 4, ab12.',
    intuition: 'Use two pointers on the same array: a read pointer that walks through each run and a write pointer that only moves forward. The compressed form of a run is never longer than the run itself, so writing never overtakes reading and you can overwrite in place.',
    pattern: { name: 'Read and write pointers in place', signals: ['Rewrite an array in place', 'Output never longer than input'] },
    dryRun: {
      input: 'aabbccc',
      steps: [
        { note: 'Run a×2: write a, 2.', state: 'a2' },
        { note: 'Run b×2: write b, 2.', state: 'a2b2' },
        { note: 'Run c×3: write c, 3. Length 6.', state: 'a2b2c3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Build a new string', idea: 'Append each run to a StringBuilder and copy back.', code: java`
StringBuilder sb = new StringBuilder(); /* for each run: sb.append(c); if (len > 1) sb.append(len); */`, tc: 'O(n)', sc: 'O(n)', why: 'Correct, but uses extra space the problem asks you to avoid.' },
      { level: 'optimal', name: 'Two pointers in place', idea: 'Read a run, write its letter and digits.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        char[] c = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        int write = 0, read = 0, n = c.length;
        while (read < n) {
            char ch = c[read];
            int start = read;
            while (read < n && c[read] == ch) read++;
            c[write++] = ch;
            int len = read - start;
            if (len > 1)
                for (char d : Integer.toString(len).toCharArray()) c[write++] = d;   // 12 → '1', '2'
        }
        System.out.println(write);
        System.out.println(new String(c, 0, write));
    }
}`), tc: 'O(n)', sc: 'O(1) extra (the digit string is at most 4 chars)', why: 'One pass, writing behind the reader.', gain: 'No second array.' },
    ],
    edgeCases: ['A run of 1 writes only the letter.', 'Runs of 10 or more write several digits.', 'Digits can appear as characters in the input; they are treated like any letter.'],
    related: ['a2z-remove-outer-parentheses', 'a2z-reverse-words', 'a2z-max-consecutive-ones'],
  },
  {
    id: 'lc-time-based-key-value-store',
    gist: 'Build a store where set(key, value, timestamp) records a value and get(key, timestamp) returns the value set for that key at the largest timestamp ≤ the given one, or an empty string. Timestamps of set calls only increase. Here the first line holds q (up to 2·10⁵), then q lines “set key value t” or “get key t” (keys and values are lowercase words, t up to 10⁷). Print each get result on its own line, using - for an empty result.',
    example: 'set foo bar 1, get foo 1 → bar, get foo 3 → bar, set foo bar2 4, get foo 4 → bar2, get foo 5 → bar2.',
    intuition: 'Each key gets its own list of (timestamp, value), and since set timestamps only increase, the list is already sorted. A get is “the last entry with timestamp ≤ t”, which is a binary search on that list.',
    pattern: { name: 'Hash map of sorted lists plus binary search', signals: ['Versioned values', 'Latest version at or before a time'] },
    viz: 'binary',
    dryRun: {
      input: 'set foo bar 1, set foo bar2 4, get foo 3',
      steps: [
        { note: 'foo → [(1, bar), (4, bar2)].', state: '' },
        { note: 'get foo 3: last timestamp ≤ 3 is 1.', state: 'bar' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan the list backwards', idea: 'Walk from the newest entry until timestamp ≤ t.', code: java`
for (int i = list.size() - 1; i >= 0; i--) if (list.get(i).t <= t) return list.get(i).v;`, tc: 'O(sets) per get', sc: 'O(total)', why: 'Old timestamps make every get walk the whole history.' },
      { level: 'better', name: 'TreeMap per key', idea: 'floorEntry(t).', code: java`
Map<String, TreeMap<Integer, String>> m; m.get(k).floorEntry(t);`, tc: 'O(log n)', sc: 'O(total)', why: 'Simple, with tree overhead per entry.' },
      { level: 'optimal', name: 'Array lists and binary search', idea: 'Appends are already sorted, so no tree is needed.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        int q = Integer.parseInt(br.readLine().trim());
        Map<String, ArrayList<Integer>> times = new HashMap<>();
        Map<String, ArrayList<String>> vals = new HashMap<>();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken(), key = st.nextToken();
            if (op.equals("set")) {
                String v = st.nextToken();
                int t = Integer.parseInt(st.nextToken());
                times.computeIfAbsent(key, x -> new ArrayList<>()).add(t);
                vals.computeIfAbsent(key, x -> new ArrayList<>()).add(v);
            } else {
                int t = Integer.parseInt(st.nextToken());
                ArrayList<Integer> ts = times.get(key);
                String ans = "-";
                if (ts != null) {
                    int lo = 0, hi = ts.size() - 1, best = -1;    // last index with ts <= t
                    while (lo <= hi) {
                        int mid = (lo + hi) >>> 1;
                        if (ts.get(mid) <= t) { best = mid; lo = mid + 1; } else hi = mid - 1;
                    }
                    if (best >= 0) ans = vals.get(key).get(best);
                }
                out.append(ans).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per set, O(log n) per get', sc: 'O(total)', why: 'Uses the given increasing order.', gain: 'No tree nodes, just arrays.' },
    ],
    edgeCases: ['get before any set for that key: empty.', 'get with t below the first timestamp: empty.', 'Several keys share timestamps independently.'],
    related: ['a2z-two-sum', 'a2z-lru-cache', 'a2z-search-rotated'],
  },
  {
    id: 'lc-basic-calculator-ii',
    gist: 'Evaluate an expression with non-negative integers, + − * / and spaces, where * and / bind tighter and division truncates toward zero. No brackets. Here the input is one line with the expression (up to 3·10⁵ characters, always valid, every intermediate value fits in a 32-bit int).',
    example: '3+2*2 → 7. 3/2 → 1. 3+5 / 2 → 5. 14-3/2 → 13.',
    intuition: 'Multiplication and division must happen before addition. So read terms: a + or − starts a new term, and * or / changes the current term. Keep the sum of finished terms and the value of the term being built; when a + or − arrives, add the current term to the sum.',
    pattern: { name: 'One pass with a running term', signals: ['Two precedence levels', 'No brackets'] },
    dryRun: {
      input: '14-3/2',
      steps: [
        { note: '14: term 14.', state: 'sum 0, term 14' },
        { note: '−3: finish 14, term −3.', state: 'sum 14, term −3' },
        { note: '/2: term = −3 / 2 = −1 (toward zero).', state: 'sum 14, term −1' },
        { note: 'End: 14 + (−1).', state: '13' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Two passes over a token list', idea: 'First apply every * and /, then every + and −.', code: java`
List<Long> nums; List<Character> ops; /* collapse * and / into the left number, then add up */`, tc: 'O(n)', sc: 'O(n)', why: 'Works, but needs token lists.' },
      { level: 'better', name: 'Stack of terms', idea: 'Push +x or −x; for * or / pop, combine and push back. Sum the stack.', code: java`
Deque<Long> st = new ArrayDeque<>(); /* op '+': push(x), '-': push(-x), '*': push(pop()*x), '/': push(pop()/x) */`, tc: 'O(n)', sc: 'O(n)', why: 'Clear, but the stack holds every term.' },
      { level: 'optimal', name: 'Sum and current term only', idea: 'The stack never needs more than its top.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine();
        long sum = 0, term = 0, num = 0;
        char op = '+';                                      // operator before num
        for (int i = 0; i <= s.length(); i++) {
            char c = i < s.length() ? s.charAt(i) : '+';      // a final '+' flushes the last number
            if (c == ' ') continue;
            if (c >= '0' && c <= '9') { num = num * 10 + (c - '0'); continue; }
            if (op == '+') { sum += term; term = num; }
            else if (op == '-') { sum += term; term = -num; }
            else if (op == '*') term = term * num;
            else term = term / num;                          // Java truncates toward zero
            op = c;
            num = 0;
        }
        System.out.println(sum + term);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, three variables.', gain: 'No stack.' },
    ],
    edgeCases: ['Spaces anywhere, including around numbers.', 'Division of a negative term truncates toward zero, which Java’s / already does.', 'A single number.'],
    related: ['a2z-prefix-to-infix', 'a2z-valid-parentheses', 'lc-decode-string'],
  },
  {
    id: 'lc-subarray-product-less-than-k',
    gist: 'Count the contiguous subarrays whose product is strictly less than k. Here the first line holds n and k (n up to 3·10⁴, k up to 10⁶) and the second the numbers (1 to 1000).',
    example: '10 5 2 6, k 100 → 8. 1 2 3, k 0 → 0.',
    intuition: 'All numbers are positive, so growing a window only increases its product and shrinking it only decreases it. For each right end, move the left end until the product is below k. Then every subarray ending at right and starting anywhere from left to right works, which is right − left + 1 new subarrays.',
    pattern: { name: 'Variable sliding window', signals: ['Count subarrays under a limit', 'Values are all positive'] },
    viz: 'window',
    dryRun: {
      input: '10 5 2 6, k 100',
      steps: [
        { note: 'r 0: product 10, count 1.', state: 'total 1' },
        { note: 'r 1: 50, count 2. r 2: 100 ≥ 100, drop 10 → 10, count 2.', state: 'total 5' },
        { note: 'r 3: 60, count 3.', state: 'total 8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every start, extend until too big', idea: 'Stop early since products only grow.', code: java`
for (int i = 0; i < n; i++) { long p = 1; for (int j = i; j < n && (p *= a[j]) < k; j++) cnt++; }`, tc: 'O(n²) worst case', sc: 'O(1)', why: 'All 1s with a large k scan everything.' },
      { level: 'optimal', name: 'Sliding window', idea: 'Count right − left + 1 at each step.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        if (k <= 1) { System.out.println(0); return; }     // no product of positives is < 1
        long prod = 1, count = 0;
        int left = 0;
        for (int right = 0; right < n; right++) {
            prod *= a[right];
            while (prod >= k) prod /= a[left++];
            count += right - left + 1;                     // subarrays ending at right
        }
        System.out.println(count);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each pointer moves at most n times.', gain: 'Linear.' },
    ],
    edgeCases: ['k ≤ 1: no subarray qualifies, and the window loop would otherwise run past right.', 'A single element ≥ k empties the window.', 'Counts can exceed 32 bits only for much larger n, but long is safe.'],
    related: ['a2z-longest-subarray-sum-k-pos', 'a2z-binary-subarrays-sum', 'a2z-nice-subarrays'],
  },
  {
    id: 'lc-maximal-square',
    gist: 'In a 0/1 grid, find the area of the largest square made only of 1s. Here the first line holds rows and cols (up to 300 each) and the next lines the rows as strings of 0 and 1.',
    example: '10100 / 10111 / 11111 / 10010 → 4.',
    intuition: 'Let side[i][j] be the largest all-1 square whose bottom-right corner is (i, j). It can only be one bigger than the smallest of the three squares ending above, to the left and diagonally up-left, because all three must be full for the bigger square to be full.',
    pattern: { name: '2D DP on corners', signals: ['Largest square or rectangle of a value', 'Answer at a cell depends on its neighbours'] },
    viz: 'lcs',
    dryRun: {
      input: 'rows 10111 and 11111 (rows 1 and 2)',
      steps: [
        { note: 'Row 1, col 3: min(0, 1, 1) + 1 = 1. col 4: 1.', state: '' },
        { note: 'Row 2, col 3: min(up 1, left 1, diag 1) + 1 = 2.', state: 'side 2' },
        { note: 'Largest side 2, area 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Grow a square from every cell', idea: 'Try each size until a 0 appears.', code: java`
for each (i, j) for (int s = 1; fits; s++) if (!allOnes(i, j, s)) break;`, tc: 'O((rc)²) worst case', sc: 'O(1)', why: 'Rechecks the same cells many times.' },
      { level: 'better', name: 'Full DP table', idea: 'side[i][j] = 1 + min of three neighbours.', code: java`
int[][] side = new int[r + 1][c + 1];`, tc: 'O(rc)', sc: 'O(rc)', why: 'Linear time, full table.' },
      { level: 'optimal', name: 'One row of DP', idea: 'Keep the previous row and the diagonal in a variable.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        int[] side = new int[c + 1];
        int best = 0;
        for (int i = 0; i < r; i++) {
            String row = br.readLine().trim();
            int diag = 0;                                   // side[i-1][j-1]
            for (int j = 1; j <= c; j++) {
                int up = side[j];
                if (row.charAt(j - 1) == '1') side[j] = 1 + Math.min(diag, Math.min(up, side[j - 1]));
                else side[j] = 0;
                diag = up;
                best = Math.max(best, side[j]);
            }
        }
        System.out.println(best * best);
    }
}`), tc: 'O(rc)', sc: 'O(c)', why: 'Each cell is read once.', gain: 'One row instead of the whole table.' },
    ],
    edgeCases: ['No 1s: 0.', 'One row or column: at most 1.', 'Remember to return the area, not the side.'],
    related: ['a2z-unique-paths', 'a2z-minimum-path-sum', 'a2z-lcs'],
  },
  {
    id: 'lc-first-missing-positive',
    gist: 'Find the smallest positive integer missing from an unsorted array, in O(n) time and O(1) extra space. Here the first line holds n (up to 10⁵) and the second the numbers (−2³¹ to 2³¹ − 1).',
    example: '1 2 0 → 3. 3 4 −1 1 → 2. 7 8 9 11 12 → 1.',
    intuition: 'The answer is between 1 and n + 1, because n numbers can fill at most 1..n. So use the array itself as a checklist: put each value v in 1..n at index v − 1 by swapping. Afterwards the first index i whose value is not i + 1 gives the answer i + 1.',
    pattern: { name: 'Cyclic placement (index as hash)', signals: ['Values in 1..n', 'O(1) extra space'] },
    dryRun: {
      input: '3 4 −1 1',
      steps: [
        { note: 'i 0: 3 goes to index 2 → −1 4 3 1.', state: '' },
        { note: 'i 1: 4 to index 3 → −1 1 3 4; then 1 to index 0 → 1 −1 3 4.', state: '' },
        { note: 'Index 1 holds −1, not 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check 1, 2, 3, … by scanning', idea: 'Search for each candidate.', code: java`
for (int x = 1; ; x++) { boolean found = false; for (int v : a) if (v == x) found = true; if (!found) return x; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Quadratic.' },
      { level: 'better', name: 'Hash set or boolean array', idea: 'Mark 1..n and scan.', code: java`
boolean[] seen = new boolean[n + 2]; for (int v : a) if (v > 0 && v <= n) seen[v] = true;`, tc: 'O(n)', sc: 'O(n)', why: 'Linear time, linear space.' },
      { level: 'optimal', name: 'Swap each value home', idea: 'The array is its own boolean array.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++)
            while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i]) {   // stop on duplicates
                int v = a[i];
                a[i] = a[v - 1];
                a[v - 1] = v;
            }
        int ans = n + 1;
        for (int i = 0; i < n; i++) if (a[i] != i + 1) { ans = i + 1; break; }
        System.out.println(ans);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Every swap puts one value home for good, so at most n swaps.', gain: 'No extra array.' },
    ],
    edgeCases: ['Duplicates: the a[a[i] − 1] != a[i] check prevents an endless swap.', 'All of 1..n present: n + 1.', 'Huge or negative values are just skipped.'],
    related: ['a2z-two-sum', 'a2z-max-consecutive-ones', 'a2z-rotate-array'],
  },
  {
    id: 'lc-simplify-path',
    gist: 'Turn a Unix-style absolute path into its simplest form: “.” is the current folder, “..” goes up one (staying at the root if already there), repeated slashes count as one, and the result starts with one slash and has no trailing slash. Here the input is one line with the path (up to 3000 characters).',
    example: '/home/ → /home. /../ → /. /home//foo/ → /home/foo. /a/./b/../../c/ → /c.',
    intuition: 'Split on slashes and walk the parts with a stack of folder names: skip empty parts and “.”, pop on “..” if there is anything to pop, and push anything else (even “...”, which is a normal name). Join the stack with slashes at the end.',
    pattern: { name: 'Stack of path parts', signals: ['Go into and back out of nested things', 'Undo the last step'] },
    viz: 'stack',
    dryRun: {
      input: '/a/./b/../../c/',
      steps: [
        { note: 'a → [a]. “.” skipped. b → [a, b].', state: '[a, b]' },
        { note: '“..” pops b, “..” pops a.', state: '[]' },
        { note: 'c → [c].', state: '/c' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeated string replacement', idea: 'Replace “//” and “/./” and “/x/../” until nothing changes.', code: java`
while (changed) { p = p.replace("//", "/").replace("/./", "/"); p = removeOneDotDot(p); }`, tc: 'O(n²)', sc: 'O(n)', why: 'Many passes and fiddly cases.' },
      { level: 'optimal', name: 'Split and use a stack', idea: 'Each part is handled once.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        String path = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        Deque<String> stack = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) { if (!stack.isEmpty()) stack.pollLast(); }
            else stack.addLast(part);                       // "..." is an ordinary name
        }
        StringBuilder sb = new StringBuilder();
        for (String s : stack) sb.append('/').append(s);
        System.out.println(sb.length() == 0 ? "/" : sb.toString());
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One split, one pass.', gain: 'No repeated rewriting.' },
    ],
    edgeCases: ['“..” at the root stays at the root.', '“...” and names like “.a” are real folders.', 'Empty result prints “/”.'],
    related: ['a2z-valid-parentheses', 'lc-decode-string', 'a2z-reverse-words'],
  },
];
