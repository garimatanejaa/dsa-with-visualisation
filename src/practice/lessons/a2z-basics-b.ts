import { java } from '../../content/util';
import type { Lesson } from './types';

export const A2Z_BASICS_B: Lesson[] = [
  {
    id: 'a2z-print-n-times',
    gist: 'Repeat an action n times using recursion instead of a loop. Here the program reads n and a name, and prints the name on n lines.',
    example: 'n = 3, name Garima prints Garima three times.',
    intuition:
      'Every recursive function needs two parts: a base case that stops (n == 0, do nothing) and a step that does one unit of work and hands a smaller problem to the next call (print once, then solve n − 1). Picture the calls as a stack of plates: each call waits on top of the previous one until the base case is reached, and then they all return.',
    pattern: { name: 'Base case plus one smaller call', signals: ['“Do it n times” without a loop', 'Learning how the call stack works'] },
    dryRun: {
      input: '3 Garima',
      steps: [
        { note: 'f(3) prints, calls f(2).', state: 'stack f(3)' },
        { note: 'f(2) prints, calls f(1).', state: 'stack f(3) f(2)' },
        { note: 'f(1) prints, calls f(0).', state: 'stack f(3) f(2) f(1)' },
        { note: 'f(0) is the base case and returns; every call unwinds.', state: 'stack empty' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'A plain loop',
        idea: 'The non-recursive version, for comparison.',
        code: java`
for (int i = 0; i < n; i++) System.out.println(name);`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Correct, but the exercise is to think recursively.',
      },
      {
        level: 'optimal',
        name: 'Recursion with a base case',
        idea: 'Print once, then recurse on n − 1; stop at 0.',
        code: java`
import java.util.*;

public class Main {
    static StringBuilder out = new StringBuilder();

    static void printName(int n, String name) {
        if (n == 0) return;          // base case
        out.append(name).append('\n');
        printName(n - 1, name);      // smaller problem
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        String name = sc.next();
        printName(n, name);
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) call stack',
        why: 'Each call does O(1) work; the stack holds n frames at the deepest point.',
        gain: 'The recursive form the question asks for.',
      },
    ],
    edgeCases: ['n = 0 prints nothing.', 'A missing base case recurses forever and ends in StackOverflowError.', 'Collect output in a StringBuilder instead of printing in every call.'],
    related: ['a2z-print-1-to-n', 'a2z-print-n-to-1', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-print-1-to-n',
    gist: 'Print the numbers 1 to n using recursion. Here the program reads n (1 ≤ n ≤ 10^5) and prints 1..n separated by spaces.',
    example: 'n = 5 prints 1 2 3 4 5.',
    intuition:
      'There are two natural ways. Forward: f(i, n) prints i and calls f(i + 1, n). Backtracking: f(n) first calls f(n − 1), and only after it returns prints n. In the second version the printing happens while the stack unwinds, so the smallest number comes out first. Understanding why is the whole point of this problem.',
    pattern: { name: 'Work before vs after the recursive call', signals: ['Order of output depends on where you print', 'Head vs tail recursion'] },
    dryRun: {
      input: '3',
      steps: [
        { note: 'f(3) calls f(2) first, which calls f(1), which calls f(0).', state: 'stack f(3) f(2) f(1)' },
        { note: 'f(0) returns; f(1) prints 1.', state: '1' },
        { note: 'f(2) prints 2, then f(3) prints 3.', state: '1 2 3' },
      ],
    },
    approaches: [
      {
        level: 'better',
        name: 'Forward recursion with a counter',
        idea: 'Pass the current number i; print it, then call with i + 1 until i > n.',
        code: java`
static void f(int i, int n) { if (i > n) return; out.append(i).append(' '); f(i + 1, n); }`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'Needs an extra parameter for the counter.',
      },
      {
        level: 'optimal',
        name: 'Print after the call (backtracking)',
        idea: 'Recurse to n − 1 first, then print n on the way back.',
        code: java`
import java.util.*;

public class Main {
    static StringBuilder out = new StringBuilder();

    static void printUpTo(int n) {
        if (n == 0) return;
        printUpTo(n - 1);              // print 1..n-1 first
        out.append(n).append(' ');     // then n, on the way back
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        printUpTo(n);
        System.out.println(out.toString().trim());
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'One parameter, and it teaches that work after the call runs in reverse call order.',
        gain: 'The idea behind printing a linked list or tree in order.',
      },
    ],
    edgeCases: ['n = 1 prints just 1.', 'Very large n (10^6+) can overflow the default Java stack; real code would use a loop.'],
    related: ['a2z-print-n-to-1', 'a2z-print-n-times', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-print-n-to-1',
    gist: 'Print the numbers from n down to 1 using recursion. Here the program reads n (1 ≤ n ≤ 10^5) and prints n..1 separated by spaces.',
    example: 'n = 4 prints 4 3 2 1.',
    intuition:
      'This is the mirror of printing 1 to n. Print n first and then recurse on n − 1, so the output follows the order of the calls. Or recurse first with a counter that goes up and print on the way back. Both teach the same lesson: where you put the print relative to the call decides the order.',
    pattern: { name: 'Work before the recursive call', signals: ['Output in the same order as the calls'] },
    dryRun: {
      input: '3',
      steps: [
        { note: 'f(3) prints 3, calls f(2).', state: '3' },
        { note: 'f(2) prints 2, calls f(1).', state: '3 2' },
        { note: 'f(1) prints 1, calls f(0), which stops.', state: '3 2 1' },
      ],
    },
    approaches: [
      {
        level: 'better',
        name: 'Backtracking with a counter',
        idea: 'f(i, n) calls f(i + 1, n) first and prints i after, so n is printed first.',
        code: java`
static void f(int i, int n) { if (i > n) return; f(i + 1, n); out.append(i).append(' '); }`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'Works, but needs two parameters.',
      },
      {
        level: 'optimal',
        name: 'Print, then recurse',
        idea: 'Print n, then solve n − 1.',
        code: java`
import java.util.*;

public class Main {
    static StringBuilder out = new StringBuilder();

    static void printDown(int n) {
        if (n == 0) return;
        out.append(n).append(' ');   // print first
        printDown(n - 1);            // then the rest
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        printDown(n);
        System.out.println(out.toString().trim());
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'The simplest form: a tail call that a loop could replace.',
        gain: 'One parameter.',
      },
    ],
    edgeCases: ['n = 1 prints 1.', 'Trailing spaces: trim before printing.'],
    related: ['a2z-print-1-to-n', 'a2z-sum-first-n', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-sum-first-n',
    gist: 'Find 1 + 2 + … + n. Here the program reads n (1 ≤ n ≤ 10^9) and prints the sum.',
    example: 'n = 5 gives 15.',
    intuition:
      'Recursively, sum(n) = n + sum(n − 1) with sum(0) = 0: a “functional” recursion that returns a value instead of printing. It is O(n) time and O(n) stack, which fails for n = 10^9. Gauss’s pairing gives the closed form: pair 1 with n, 2 with n − 1, and so on; each pair sums to n + 1, and there are n / 2 pairs, so the total is n(n + 1) / 2.',
    pattern: { name: 'Functional recursion, then a formula', signals: ['A sum with an obvious recurrence', 'n too large for recursion depth'] },
    dryRun: {
      input: '4',
      steps: [
        { note: 'sum(4) = 4 + sum(3) = 4 + 3 + sum(2) …', state: '4 + 3 + 2 + 1 + 0' },
        { note: 'Formula check.', state: '4 · 5 / 2 = 10' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Functional recursion',
        idea: 'Return n + sum(n − 1), with sum(0) = 0.',
        code: java`
static long sum(long n) { return n == 0 ? 0 : n + sum(n - 1); }`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'Stack overflow long before n = 10^9.',
      },
      {
        level: 'better',
        name: 'Loop',
        idea: 'Add 1..n in a loop.',
        code: java`
long s = 0; for (long i = 1; i <= n; i++) s += i;`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: '10^9 additions take about a second.',
        gain: 'No stack.',
      },
      {
        level: 'optimal',
        name: 'Gauss formula',
        idea: 'n(n + 1) / 2 in a long.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        System.out.println(n * (n + 1) / 2);   // fits in a long for n ≤ 10^9
    }
}`,
        tc: 'O(1)',
        sc: 'O(1)',
        why: 'Constant time.',
        gain: 'Instant for any n.',
      },
    ],
    edgeCases: ['Use long: 10^9 · (10^9 + 1) / 2 ≈ 5·10^17.', 'n(n + 1) is always even, so the division is exact.'],
    related: ['a2z-factorial', 'a2z-missing-number', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-factorial',
    gist: 'Compute n! = 1 · 2 · … · n. Here the program reads n (0 ≤ n ≤ 20) and prints n!.',
    example: '5! = 120 and 0! = 1.',
    intuition:
      'The recurrence is fact(n) = n · fact(n − 1), with fact(0) = 1. It is the classic example of a function that returns a value built on the way back up the stack. 20! is about 2.4·10^18, the largest factorial that fits in a long; beyond that you need BigInteger or a modulus.',
    pattern: { name: 'Functional recursion', signals: ['A product defined by a recurrence'] },
    dryRun: {
      input: '4',
      steps: [
        { note: 'fact(4) waits on fact(3), which waits on fact(2) …', state: 'stack 4 3 2 1 0' },
        { note: 'fact(0) = 1; then 1, 2, 6, 24 on the way back.', state: '24' },
      ],
    },
    approaches: [
      {
        level: 'better',
        name: 'Recursion',
        idea: 'Return n · fact(n − 1), with fact(0) = 1.',
        code: java`
static long fact(int n) { return n == 0 ? 1 : n * fact(n - 1); }`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'Fine for n ≤ 20; the stack is the only cost.',
      },
      {
        level: 'optimal',
        name: 'Loop',
        idea: 'Multiply 1..n into a long.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        System.out.println(f);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Same result with no stack frames.',
        gain: 'O(1) space.',
      },
    ],
    edgeCases: ['0! = 1.', '21! overflows a long; use BigInteger or work modulo a prime.'],
    related: ['a2z-sum-first-n', 'a2z-fibonacci-number', '/t/recursion-backtracking'],
  },
  {
    id: 'a2z-reverse-array',
    gist: 'Reverse an array in place. Here the program reads n and the values and prints them reversed.',
    example: '1 2 3 4 5 becomes 5 4 3 2 1.',
    intuition:
      'Swap the first and last element, then the second and second-to-last, moving two pointers toward each other until they meet. As recursion: rev(l, r) swaps a[l] and a[r] and calls rev(l + 1, r − 1), stopping when l ≥ r. The loop and the recursion do exactly the same swaps.',
    pattern: { name: 'Two pointers from both ends', signals: ['Reverse, palindrome, mirror positions'] },
    dryRun: {
      input: '5\n1 2 3 4 5',
      steps: [
        { note: 'Swap positions 0 and 4.', state: '5 2 3 4 1' },
        { note: 'Swap 1 and 3.', state: '5 4 3 2 1' },
        { note: 'l = r = 2, stop.', state: '5 4 3 2 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Copy into a new array',
        idea: 'b[i] = a[n − 1 − i].',
        code: java`
int[] b = new int[n]; for (int i = 0; i < n; i++) b[i] = a[n - 1 - i];`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Uses a second array.',
      },
      {
        level: 'better',
        name: 'Recursive swaps',
        idea: 'Swap the ends, recurse on the inside.',
        code: java`
static void rev(int[] a, int l, int r) { if (l >= r) return; int t = a[l]; a[l] = a[r]; a[r] = t; rev(a, l + 1, r - 1); }`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'In place, but recursion uses n / 2 frames.',
        gain: 'No second array.',
      },
      {
        level: 'optimal',
        name: 'Two-pointer loop',
        idea: 'The same swaps in a while loop.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        for (int l = 0, r = n - 1; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }
        StringBuilder sb = new StringBuilder();
        for (int x : a) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'n / 2 swaps, no extra memory.',
        gain: 'O(1) space.',
      },
    ],
    edgeCases: ['n = 1 stays the same.', 'Even and odd lengths both stop correctly with l < r.'],
    related: ['a2z-rotate-array', 'a2z-valid-palindrome', '/t/two-pointers'],
    viz: 'reverse',
  },
  {
    id: 'a2z-valid-palindrome',
    gist: 'Ignoring case and every character that is not a letter or digit, does a string read the same both ways? Here the program reads one line and prints true or false.',
    example: '“A man, a plan, a canal: Panama” is a palindrome; “race a car” is not; an empty string is.',
    intuition:
      'Use two pointers from both ends. Move each pointer past characters that are not letters or digits, then compare the two characters in lower case. One mismatch means false. When the pointers cross, every pair matched.',
    pattern: { name: 'Two pointers with skipping', signals: ['Palindrome check with characters to ignore', 'Compare mirror positions'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'a,b A',
      steps: [
        { note: 'l on a, r on A: equal ignoring case.', state: 'l 0, r 4' },
        { note: 'l skips the comma, r skips the space; both reach b.', state: 'l 2, r 2' },
        { note: 'Pointers meet, so true.', state: 'true' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Clean, then reverse',
        idea: 'Build the cleaned lower-case string and compare it with its reverse.',
        code: java`
StringBuilder t = new StringBuilder();
for (char c : s.toCharArray()) if (Character.isLetterOrDigit(c)) t.append(Character.toLowerCase(c));
return t.toString().equals(t.reverse().toString());`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Two extra strings.',
      },
      {
        level: 'better',
        name: 'Recursive check',
        idea: 'check(l, r): skip non-alphanumerics, compare, recurse on l + 1, r − 1.',
        code: java`
static boolean ok(String s, int l, int r) {
    if (l >= r) return true;
    if (!Character.isLetterOrDigit(s.charAt(l))) return ok(s, l + 1, r);
    if (!Character.isLetterOrDigit(s.charAt(r))) return ok(s, l, r - 1);
    return Character.toLowerCase(s.charAt(l)) == Character.toLowerCase(s.charAt(r)) && ok(s, l + 1, r - 1);
}`,
        tc: 'O(n)',
        sc: 'O(n) stack',
        why: 'Deep recursion for long strings.',
        gain: 'No copies of the string.',
      },
      {
        level: 'optimal',
        name: 'Two pointers in a loop',
        idea: 'Skip, compare, move inward.',
        code: java`
import java.io.*;

public class Main {
    static boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            if (!Character.isLetterOrDigit(s.charAt(l))) { l++; continue; }
            if (!Character.isLetterOrDigit(s.charAt(r))) { r--; continue; }
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
            l++; r--;
        }
        return true;
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine();
        System.out.println(isPalindrome(s == null ? "" : s));
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Each character is looked at once, nothing copied.',
        gain: 'Constant space.',
      },
    ],
    edgeCases: ['An empty or all-punctuation string is a palindrome.', 'Digits count: “0P” is not a palindrome.', 'Compare in one case only after checking the character is alphanumeric.'],
    related: ['a2z-palindrome-number', 'a2z-reverse-array', '/t/two-pointers'],
  },
  {
    id: 'a2z-fibonacci-number',
    gist: 'Fibonacci numbers start F(0) = 0, F(1) = 1, and each next one is the sum of the previous two. Here the program reads n (0 ≤ n ≤ 90) and prints F(n).',
    example: 'F(10) = 55.',
    intuition:
      'The direct recursion F(n) = F(n − 1) + F(n − 2) recomputes the same values again and again: the call tree has about 1.6^n nodes. Storing each F(i) once (memoisation) makes it linear, and since F(n) only needs the last two values, two variables are enough. This problem is the doorway from recursion to dynamic programming.',
    pattern: { name: 'Multiple recursion, then DP', signals: ['A recurrence calling itself twice', 'Overlapping subproblems'] },
    dryRun: {
      input: '6',
      steps: [
        { note: 'Start with a = F(0), b = F(1).', state: '0 1' },
        { note: 'Slide: F(2) = 1, F(3) = 2, F(4) = 3.', state: '2 3' },
        { note: 'F(5) = 5, F(6) = 8.', state: '5 8 → 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Plain recursion',
        idea: 'Return fib(n − 1) + fib(n − 2).',
        code: java`
static long fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }`,
        tc: 'O(1.62^n)',
        sc: 'O(n) stack',
        why: 'n = 50 already takes minutes.',
      },
      {
        level: 'better',
        name: 'Memoised recursion',
        idea: 'Remember each fib(i) in an array the first time it is computed.',
        code: java`
static long[] memo = new long[91];
static long fib(int n) { if (n < 2) return n; if (memo[n] != 0) return memo[n]; return memo[n] = fib(n - 1) + fib(n - 2); }`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Linear, but stores every value.',
        gain: 'Exponential to linear.',
      },
      {
        level: 'optimal',
        name: 'Two variables',
        idea: 'Keep only the last two values and slide forward.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long a = 0, b = 1;   // F(0), F(1)
        for (int i = 0; i < n; i++) { long c = a + b; a = b; b = c; }
        System.out.println(a);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Each step only needs the previous two numbers.',
        gain: 'Constant space.',
      },
    ],
    edgeCases: ['F(0) = 0 and F(1) = 1.', 'F(92) is the largest that fits in a long.', 'For huge n with a modulus, use matrix exponentiation in O(log n).'],
    related: ['a2z-factorial', 'cses-1722', '/t/dynamic-programming'],
  },
];
