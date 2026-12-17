import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_ARR = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String line = br.readLine();
        StringTokenizer st = new StringTokenizer(line == null ? "" : line);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const SHOW_STACK = java`
    static String bottomToTop(Deque<Integer> s) {   // ArrayDeque used as a stack: top is first
        StringBuilder sb = new StringBuilder();
        Iterator<Integer> it = s.descendingIterator();
        while (it.hasNext()) sb.append(sb.length() > 0 ? " " : "").append(it.next());
        return sb.toString();
    }`;

export const A2Z_REC_C: Lesson[] = [
  {
    id: 'a2z-pow-x-n',
    gist: 'Compute x raised to the power n, where x is a real number and n is any 32-bit integer, negative included. Here the program reads “x n” and prints the result with 5 decimals.',
    example: '2.0 10 → 1024.00000. 2.0 −2 → 0.25000.',
    intuition: 'Multiplying x by itself n times is too slow when n is two billion. But x^n = (x²)^(n/2) when n is even, and x · x^(n−1) when n is odd, so each step halves n: about 31 steps. For negative n, compute (1/x)^(−n), and use a long for −n because −(−2³¹) does not fit in an int.',
    pattern: { name: 'Fast power (binary exponentiation)', signals: ['Huge exponent', 'Power modulo m', 'Matrix power for recurrences'] },
    dryRun: {
      input: '3.0 5',
      steps: [
        { note: 'n = 5 (binary 101). result = 1, base = 3.', state: 'result 1' },
        { note: 'Lowest bit 1: result = 3. base = 9, n = 2.', state: 'result 3' },
        { note: 'Bit 0: skip. base = 81, n = 1.', state: 'result 3' },
        { note: 'Bit 1: result = 3 · 81 = 243. n = 0, stop.', state: '243.00000' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Multiply n times', idea: 'Loop |n| times, then take the reciprocal if n < 0.', code: java`
double r = 1;
for (long i = 0; i < Math.abs((long) n); i++) r *= x;
return n < 0 ? 1 / r : r;`, tc: 'O(|n|)', sc: 'O(1)', why: 'Two billion multiplications is far too slow.' },
      { level: 'better', name: 'Recursive halving', idea: 'half = pow(x, n/2); answer = half·half, times x when n is odd.', code: java`
static double pow(double x, long n) {
    if (n == 0) return 1;
    double half = pow(x, n / 2);
    return (n % 2 == 0) ? half * half : half * half * x;
}`, tc: 'O(log n)', sc: 'O(log n) call stack', why: 'Fast; uses a little stack.' },
      { level: 'optimal', name: 'Iterative binary exponentiation', idea: 'Read n bit by bit, squaring the base each step.', code: prog(HEAD, java`
    static double myPow(double x, int n) {
        long e = n;                       // long: -(-2^31) overflows an int
        if (e < 0) { x = 1 / x; e = -e; }
        double result = 1, base = x;
        while (e > 0) {
            if ((e & 1) == 1) result *= base;
            base *= base;
            e >>= 1;
        }
        return result;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        double x = Double.parseDouble(st.nextToken());
        int n = Integer.parseInt(st.nextToken());
        String out = String.format(Locale.ROOT, "%.5f", myPow(x, n));
        System.out.println(out.equals("-0.00000") ? "0.00000" : out);   // tiny negatives round to -0
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'About 31 rounds for any int n, no recursion.', gain: 'Constant memory.' },
    ],
    edgeCases: ['n = −2³¹: negate as a long.', 'n = 0 gives 1, even for x = 0 by convention.', 'x = 1 or −1 with huge n.'],
    related: ['a2z-count-good-numbers', 'a2z-nth-root', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-count-good-numbers',
    gist: 'A digit string is good if digits at even indexes (0, 2, …) are even and digits at odd indexes are prime (2, 3, 5 or 7). Count good strings of length n, modulo 10⁹ + 7. Here the program reads n (1 ≤ n ≤ 10¹⁵) and prints the count.',
    example: '1 → 5. 4 → 400. 50 → 564908303.',
    intuition: 'Each position is independent: 5 choices (0, 2, 4, 6, 8) at even indexes and 4 choices at odd ones. There are ⌈n/2⌉ even indexes and ⌊n/2⌋ odd ones, so the answer is 5^⌈n/2⌉ · 4^⌊n/2⌋. With n up to 10¹⁵ the powers need fast exponentiation modulo 10⁹ + 7.',
    pattern: { name: 'Product rule + modular fast power', signals: ['Independent choices per position', 'Huge n', 'Answer modulo a prime'] },
    dryRun: {
      input: '4',
      steps: [
        { note: 'Even indexes 0 and 2: 2 of them. Odd indexes 1 and 3: 2 of them.', state: '' },
        { note: '5² · 4² = 25 · 16.', state: '400' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Multiply position by position', idea: 'Loop n times, multiplying by 5 or 4.', code: java`
long ans = 1;
for (long i = 0; i < n; i++) ans = ans * (i % 2 == 0 ? 5 : 4) % MOD;`, tc: 'O(n)', sc: 'O(1)', why: 'n = 10¹⁵ loop steps never finish.' },
      { level: 'optimal', name: 'Two modular powers', idea: '5^⌈n/2⌉ · 4^⌊n/2⌋ mod p, each by fast power.', code: prog(HEAD, java`
    static final long MOD = 1_000_000_007L;

    static long power(long b, long e) {
        long r = 1; b %= MOD;
        while (e > 0) {
            if ((e & 1) == 1) r = r * b % MOD;
            b = b * b % MOD;                 // stays below 2^63 because b < MOD
            e >>= 1;
        }
        return r;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long n = Long.parseLong(br.readLine().trim());
        long evenSlots = (n + 1) / 2, oddSlots = n / 2;
        System.out.println(power(5, evenSlots) * power(4, oddSlots) % MOD);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'About 50 squarings for n = 10¹⁵.', gain: 'Independent of n’s size.' },
    ],
    edgeCases: ['n = 1: only the even slot, 5.', 'Reduce modulo after every multiplication.', 'n needs a long.'],
    related: ['a2z-pow-x-n', 'cses-1095', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-sort-stack',
    gist: 'Sort a stack so that the largest value is on top, using recursion and only push, pop, peek and isEmpty (no loops over the stack, no extra array). Here the program reads n and the values from bottom to top, and prints the sorted stack from bottom to top.',
    example: 'bottom→top 41 3 32 2 11 → 2 3 11 32 41.',
    intuition: 'Think of it as insertion sort where the call stack holds the values. sort(s): pop the top, sort what is left, then insert the popped value into the sorted stack. insert(s, x): if the stack is empty or its top is at most x, push x; otherwise pop the top, insert x below it, and push the top back.',
    pattern: { name: 'Recursion as hidden storage', signals: ['Only stack operations allowed', 'Hold a value while recursing, put it back after'] },
    dryRun: {
      input: '3\n3 1 2',
      steps: [
        { note: 'sort pops 2, then 1, then 3. Empty stack: start inserting back.', state: '' },
        { note: 'insert 3 → [3]. insert 1: top 3 > 1, pop 3, push 1, push 3 → [1 3].', state: '1 3' },
        { note: 'insert 2: top 3 > 2, pop 3; top 1 ≤ 2, push 2; push 3 → [1 2 3].', state: '1 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy out, sort, push back', idea: 'Pop everything into a list, sort it, push it back.', code: java`
List<Integer> v = new ArrayList<>();
while (!s.isEmpty()) v.add(s.pop());
Collections.sort(v);
for (int x : v) s.push(x);`, tc: 'O(n log n)', sc: 'O(n)', why: 'Breaks the rule against using another container.' },
      { level: 'optimal', name: 'Recursive sort + recursive insert', idea: 'Insertion sort driven by recursion.', code: prog(HEAD, SHOW_STACK, java`
    static void insert(Deque<Integer> s, int x) {
        if (s.isEmpty() || s.peek() <= x) { s.push(x); return; }
        int top = s.pop();
        insert(s, x);          // x goes below the bigger top
        s.push(top);
    }

    static void sort(Deque<Integer> s) {
        if (s.isEmpty()) return;
        int top = s.pop();
        sort(s);
        insert(s, top);
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        Deque<Integer> s = new ArrayDeque<>();
        for (int v : a) s.push(v);   // a is bottom to top
        sort(s);
        System.out.println(bottomToTop(s));
    }
}`), tc: 'O(n²)', sc: 'O(n) call stack', why: 'Meets the rules; each insert may dig through the whole stack.', gain: 'No extra container.' },
    ],
    edgeCases: ['Empty stack or one value.', 'Equal values: use <= so the insert stops early.', 'Recursion depth grows with n; fine for interview sizes.'],
    related: ['a2z-reverse-stack', 'a2z-insertion-sort', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-reverse-stack',
    gist: 'Reverse a stack using recursion and only push, pop, peek and isEmpty. Here the program reads n and the values from bottom to top, and prints the reversed stack from bottom to top.',
    example: 'bottom→top 1 2 3 4 → 4 3 2 1.',
    intuition: 'Pop the top, reverse the rest, then put the popped value at the bottom. Putting something at the bottom is itself recursive: pop everything above, push the value into the empty stack, and push the others back as the calls return.',
    pattern: { name: 'Insert at the bottom with recursion', signals: ['Only stack operations', 'Reverse or rotate a stack'] },
    dryRun: {
      input: '3\n1 2 3',
      steps: [
        { note: 'reverse pops 3, 2, 1. Stack empty.', state: '' },
        { note: 'insertAtBottom(1) → [1]. insertAtBottom(2): pop 1, push 2, push 1 → [2 1].', state: '2 1' },
        { note: 'insertAtBottom(3): pop 1 and 2, push 3, push 2, push 1 → [3 2 1].', state: '3 2 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Second stack or queue', idea: 'Pop everything into a queue and push it back.', code: java`
Queue<Integer> q = new ArrayDeque<>();
while (!s.isEmpty()) q.add(s.pop());
while (!q.isEmpty()) s.push(q.poll());`, tc: 'O(n)', sc: 'O(n)', why: 'Simple, but the problem forbids another container.' },
      { level: 'optimal', name: 'Reverse with insert-at-bottom', idea: 'Two recursive functions.', code: prog(HEAD, SHOW_STACK, java`
    static void insertAtBottom(Deque<Integer> s, int x) {
        if (s.isEmpty()) { s.push(x); return; }
        int top = s.pop();
        insertAtBottom(s, x);
        s.push(top);
    }

    static void reverse(Deque<Integer> s) {
        if (s.isEmpty()) return;
        int top = s.pop();
        reverse(s);
        insertAtBottom(s, top);
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        Deque<Integer> s = new ArrayDeque<>();
        for (int v : a) s.push(v);
        reverse(s);
        System.out.println(bottomToTop(s));
    }
}`), tc: 'O(n²)', sc: 'O(n) call stack', why: 'Every bottom insert passes the whole stack.', gain: 'No extra container.' },
    ],
    edgeCases: ['Empty stack.', 'One value: unchanged.'],
    related: ['a2z-sort-stack', 'a2z-reverse-array', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-binary-strings',
    gist: 'List every binary string of length n with no two 1s next to each other, in increasing order. Here the program reads n (1 ≤ n ≤ 20) and prints the strings one per line.',
    example: '3 → 000 001 010 100 101.',
    intuition: 'Build the string left to right. A 0 can always go next. A 1 can go next only if the previous character is not 1. Trying 0 before 1 at each position gives the strings in increasing order, and the rule prunes every bad string before it is finished.',
    pattern: { name: 'Choice recursion with a constraint', signals: ['Generate all strings with a local rule', 'Prune as you build'] },
    dryRun: {
      input: '2',
      steps: [
        { note: 'Position 0: try 0 → position 1: 0 → “00”, 1 → “01”.', state: '00 01' },
        { note: 'Position 0: try 1 → position 1: 0 → “10”; 1 is blocked.', state: '00 01 10' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All 2ⁿ strings, then filter', idea: 'Loop over every bitmask and keep those without adjacent 1s.', code: java`
for (int m = 0; m < (1 << n); m++)
    if ((m & (m >> 1)) == 0) print(m, n);   // no two adjacent set bits`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Visits strings that are thrown away.' },
      { level: 'optimal', name: 'Backtracking with the rule', idea: 'Only extend with 1 after a 0 or at the start.', code: prog(HEAD, java`
    static StringBuilder out = new StringBuilder();

    static void gen(char[] s, int i) {
        if (i == s.length) { out.append(s).append('\n'); return; }
        s[i] = '0'; gen(s, i + 1);
        if (i == 0 || s[i - 1] == '0') { s[i] = '1'; gen(s, i + 1); }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        gen(new char[n], 0);
        System.out.print(out);
    }
}`), tc: 'O(F(n+2) · n), the Fibonacci number of valid strings', sc: 'O(n) recursion', why: 'Every call leads to a valid string.', gain: 'No wasted strings.' },
    ],
    edgeCases: ['n = 1: 0 and 1.', 'Output size grows like Fibonacci numbers, so n stays small.'],
    related: ['a2z-generate-parentheses', 'a2z-subsets', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-generate-parentheses',
    gist: 'List every balanced string of n pairs of brackets. Here the program reads n (1 ≤ n ≤ 8) and prints the strings in increasing order, where “(” comes before “)”.',
    example: '3 → ((())) (()()) (())() ()(()) ()()().',
    intuition: 'A string stays fixable as long as you never use more than n opening brackets and never close more than you have opened. So at each step: add “(” if open < n, add “)” if close < open. Trying “(” first gives increasing order.',
    pattern: { name: 'Backtracking with counters', signals: ['Generate all valid sequences', 'Validity depends on counts so far'] },
    viz: 'subsets',
    dryRun: {
      input: '2',
      steps: [
        { note: '“(” → “((” → only “)” allowed → “(()” → “(())”.', state: '(())' },
        { note: 'Back to “(”: add “)” → “()” → “()(” → “()()”.', state: '(()) ()()' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All 2²ⁿ strings, keep the balanced ones', idea: 'Generate every string of length 2n and check it with a counter.', code: java`
for (int m = 0; m < (1 << 2 * n); m++) {
    int bal = 0; boolean ok = true;
    for (int i = 2 * n - 1; i >= 0 && ok; i--) { bal += ((m >> i) & 1) == 0 ? 1 : -1; ok = bal >= 0; }
    if (ok && bal == 0) print(m);
}`, tc: 'O(4ⁿ · n)', sc: 'O(n)', why: 'Most strings are invalid.' },
      { level: 'optimal', name: 'Backtracking on open and close counts', idea: 'Only make moves that keep the string fixable.', code: prog(HEAD, java`
    static StringBuilder out = new StringBuilder();

    static void gen(char[] s, int i, int open, int close, int n) {
        if (i == 2 * n) { out.append(s).append('\n'); return; }
        if (open < n)     { s[i] = '('; gen(s, i + 1, open + 1, close, n); }
        if (close < open) { s[i] = ')'; gen(s, i + 1, open, close + 1, n); }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        gen(new char[2 * n], 0, 0, 0, n);
        System.out.print(out);
    }
}`), tc: 'O(Cₙ · n), Cₙ the n-th Catalan number', sc: 'O(n) recursion', why: 'Each leaf is a valid answer.', gain: 'No invalid strings built.' },
    ],
    edgeCases: ['n = 1: just “()”.', 'The count of answers is the Catalan number: 1, 2, 5, 14, 42, …'],
    related: ['a2z-valid-parentheses', 'a2z-binary-strings', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-subsets',
    gist: 'List every subset of n distinct integers. Here the program reads n (0 ≤ n ≤ 15) and the values, and prints 2ⁿ lines: for each mask from 0 to 2ⁿ − 1, the values a[i] whose bit i is set, in index order (the empty subset is an empty line).',
    example: '1 2 3 → (empty), 1, 2, 1 2, 3, 1 3, 2 3, 1 2 3.',
    intuition: 'Every value is either in or out, which is exactly one bit. So the subsets of n values match the numbers 0 to 2ⁿ − 1 one to one. The recursive view says the same thing as a tree: at index i, branch into “skip a[i]” and “take a[i]”.',
    pattern: { name: 'Pick or skip / bitmask enumeration', signals: ['All subsets', 'n up to about 20', 'Power set'] },
    viz: 'subsets',
    dryRun: {
      input: '2\n5 7',
      steps: [
        { note: 'mask 00 → {}. mask 01 → {5}.', state: ' / 5' },
        { note: 'mask 10 → {7}. mask 11 → {5 7}.', state: '7 / 5 7' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Pick or skip recursion', idea: 'At each index, recurse without and with the value.', code: java`
static void gen(int[] a, int i, List<Integer> cur, List<List<Integer>> out) {
    if (i == a.length) { out.add(new ArrayList<>(cur)); return; }
    gen(a, i + 1, cur, out);                       // skip
    cur.add(a[i]); gen(a, i + 1, cur, out);        // take
    cur.remove(cur.size() - 1);                    // undo
}`, tc: 'O(2ⁿ · n)', sc: 'O(n) recursion', why: 'Natural and extends to Subsets II and Combination Sum. Its output order differs from the mask order used here.' },
      { level: 'optimal', name: 'Bitmasks', idea: 'Mask m includes a[i] when bit i of m is set.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String line = br.readLine();
        StringTokenizer st = new StringTokenizer(line == null ? "" : line);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        StringBuilder out = new StringBuilder();
        for (int m = 0; m < (1 << n); m++) {
            boolean first = true;
            for (int i = 0; i < n; i++)
                if ((m >> i & 1) == 1) { out.append(first ? "" : " ").append(a[i]); first = false; }
            out.append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(2ⁿ · n)', sc: 'O(1) besides the output', why: 'Same work as recursion, with no call stack, and each subset has a number you can store or compare.', gain: 'No recursion; easy to reuse in bitmask DP.' },
    ],
    edgeCases: ['n = 0: only the empty subset.', 'Values must be distinct; with repeats, see Subsets II.', 'n above about 20 makes the output itself too large.'],
    related: ['a2z-subsets-ii', 'a2z-subset-sums', 'a2z-combination-sum', '/t/recursion-backtracking'],
  },
];
