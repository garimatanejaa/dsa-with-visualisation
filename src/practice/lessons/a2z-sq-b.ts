import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const RULES = 'Operands are single letters or digits; operators are + − * / ^, where ^ binds tightest and groups right to left (a^b^c = a^(b^c)), * and / come next, + and − last, and the others group left to right.';

const READ = java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();`;

const PREC = java`
    static int prec(char c) {
        if (c == '^') return 3;
        if (c == '*' || c == '/') return 2;
        if (c == '+' || c == '-') return 1;
        return 0;
    }`;

// stack-of-strings converter: dir 'rtl' scans right to left, combine builds the new string
const strStack = (rtl: boolean, combine: string) => prog(HEAD, READ, java`
        Deque<String> st = new ArrayDeque<>();
        int n = s.length();
        for (int k = 0; k < n; k++) {
            char c = s.charAt(${rtl ? 'n - 1 - k' : 'k'});
            if (Character.isLetterOrDigit(c)) { st.push(String.valueOf(c)); continue; }
            String ${rtl ? 'a = st.pop(), b = st.pop()' : 'b = st.pop(), a = st.pop()'};   // a is the left operand
            st.push(${combine});
        }
        System.out.println(st.pop());
    }
}`);

const SCAN_NOTE = 'Each step copies the strings it joins, so long inputs cost O(n²) in the worst case; building an expression tree first and printing it once makes it O(n).';

export const A2Z_SQ_B: Lesson[] = [
  {
    id: 'a2z-infix-to-postfix',
    gist: `Turn an ordinary (infix) expression into postfix, where each operator comes right after its two operands. ${RULES} Here the program reads the expression (up to 10⁵ characters, brackets allowed, no spaces) and prints the postfix form.`,
    example: 'a+b*(c^d-e)^(f+g*h)-i → abcd^e-fgh*+^*+i-.',
    intuition: 'Operands go straight to the output in the order they appear. Operators have to wait until you know nothing tighter follows them, so park them on a stack. When a new operator arrives, first pop and output every waiting operator that should be applied before it (higher precedence, or equal and left-grouping). Brackets fence off a part: ( waits on the stack, and ) pops everything down to it.',
    pattern: { name: 'Shunting-yard (operator stack)', signals: ['Precedence and brackets', 'Turn infix into a form a machine evaluates left to right'] },
    viz: 'stack',
    dryRun: {
      input: 'a+b*c-d',
      steps: [
        { note: 'a → out. + → stack. b → out.', state: 'out a b, stack +' },
        { note: '* is tighter than +: push. c → out.', state: 'out a b c, stack + *' },
        { note: '−: pop * and + (both apply first), push −. d → out. End: pop −.', state: 'abc*+d-' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Split at the loosest operator, recurse', idea: 'Find the operator outside brackets that applies last, output postfix(left) postfix(right) op.', code: java`
// scan for the lowest-precedence operator at bracket depth 0
// (the rightmost one for + - * /, the leftmost for ^), split there and recurse;
// strip a bracket pair that wraps the whole part`, tc: 'O(n²) for deep or long expressions', sc: 'O(n)', why: 'Rescans the same characters at every level.' },
      { level: 'optimal', name: 'Shunting-yard', idea: 'One pass with an operator stack.', code: prog(HEAD, PREC, READ, java`
        StringBuilder out = new StringBuilder();
        char[] st = new char[s.length()];
        int top = 0;
        for (char c : s.toCharArray()) {
            if (Character.isLetterOrDigit(c)) out.append(c);
            else if (c == '(') st[top++] = c;
            else if (c == ')') {
                while (st[top - 1] != '(') out.append(st[--top]);
                top--;                                        // drop the (
            } else {
                while (top > 0 && st[top - 1] != '('
                        && (prec(st[top - 1]) > prec(c) || (prec(st[top - 1]) == prec(c) && c != '^')))
                    out.append(st[--top]);
                st[top++] = c;
            }
        }
        while (top > 0) out.append(st[--top]);
        System.out.println(out);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Each symbol is pushed and popped at most once.', gain: 'Linear, and it is how calculators and compilers do it.' },
    ],
    edgeCases: ['^ with ^ on the stack: do not pop (right grouping).', 'a−b−c must give ab−c−, so equal precedence pops for − and /.', 'Brackets never reach the output.'],
    related: ['a2z-infix-to-prefix', 'a2z-postfix-to-infix', 'a2z-valid-parentheses', '/t/stacks-queues'],
  },
  {
    id: 'a2z-prefix-to-infix',
    gist: `Turn a prefix expression (each operator before its two operands) into infix with every operation in brackets. ${RULES} Here the program reads a valid prefix expression (up to 2000 characters) and prints it as infix, writing each operation as (left op right).`,
    example: '*-A/BC-/AKL → ((A-(B/C))*((A/K)-L)).',
    intuition: 'In prefix, an operator’s operands come after it, so read from the right. Operands go on a stack. An operator takes the top two entries: the top one is its left operand (it was closer to the operator), the next is its right one. Join them in brackets and push the result back.',
    pattern: { name: 'Stack of partial expressions, right to left', signals: ['Prefix input', 'Each operator combines the two most recent results'] },
    viz: 'stack',
    dryRun: {
      input: '*+ab-cd',
      steps: [
        { note: 'd, c on the stack. − → (c-d).', state: '[(c-d)]' },
        { note: 'b, a. + → (a+b).', state: '[(c-d) (a+b)]' },
        { note: '* → ((a+b)*(c-d)).', state: '((a+b)*(c-d))' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rewrite the innermost operator repeatedly', idea: 'Find an operator followed by two finished operands, replace the three with one bracketed piece, repeat.', code: java`
// list of tokens; loop: find i with op at i and operands at i+1, i+2; replace by "(" + t[i+1] + op + t[i+2] + ")"`, tc: 'O(n²)', sc: 'O(n)', why: 'Scans from the start after every replacement.' },
      { level: 'optimal', name: 'One right-to-left pass with a stack', idea: 'Operator: pop left, pop right, push (left op right).', code: strStack(true, '"(" + a + c + b + ")"'), tc: 'O(n) stack steps', sc: 'O(n)', why: 'Each symbol is handled once.', gain: SCAN_NOTE },
    ],
    edgeCases: ['Pop order: the first pop is the left operand when reading right to left.', 'A single operand: print it as is.'],
    related: ['a2z-prefix-to-postfix', 'a2z-postfix-to-infix', '/t/stacks-queues'],
  },
  {
    id: 'a2z-prefix-to-postfix',
    gist: `Turn a prefix expression into postfix. ${RULES} Here the program reads a valid prefix expression (up to 2000 characters) and prints the postfix form.`,
    example: '*-A/BC-/AKL → ABC/-AK/L-*.',
    intuition: 'Same right-to-left stack walk as prefix to infix, but an operator joins its two operands as left + right + operator. No brackets are needed: postfix order already says which operator applies to what.',
    pattern: { name: 'Stack of partial expressions, right to left', signals: ['Convert between prefix and postfix', 'No brackets needed'] },
    viz: 'stack',
    dryRun: {
      input: '*+ab-cd',
      steps: [
        { note: 'd, c. − → cd-.', state: '[cd-]' },
        { note: 'b, a. + → ab+.', state: '[cd- ab+]' },
        { note: '* → ab+cd-*.', state: 'ab+cd-*' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Go through infix', idea: 'Convert prefix to bracketed infix, then infix to postfix.', code: java`
String infix = prefixToInfix(s);
String post = infixToPostfix(infix);`, tc: 'O(n²) for the string joins', sc: 'O(n)', why: 'Two conversions and lots of brackets to build and throw away.' },
      { level: 'optimal', name: 'Direct stack pass', idea: 'Operator: pop left, pop right, push left + right + op.', code: strStack(true, 'a + b + c'), tc: 'O(n) stack steps', sc: 'O(n)', why: 'One pass, no brackets.', gain: SCAN_NOTE },
    ],
    edgeCases: ['Reading right to left, the first pop is the left operand.'],
    related: ['a2z-prefix-to-infix', 'a2z-postfix-to-prefix', '/t/stacks-queues'],
  },
  {
    id: 'a2z-postfix-to-prefix',
    gist: `Turn a postfix expression into prefix. ${RULES} Here the program reads a valid postfix expression (up to 2000 characters) and prints the prefix form.`,
    example: 'ABC/-AK/L-* → *-A/BC-/AKL.',
    intuition: 'In postfix the operands come before their operator, so read left to right. An operator takes the top two stack entries: the top one is its right operand (it was written last), the one below is the left. Push operator + left + right.',
    pattern: { name: 'Stack of partial expressions, left to right', signals: ['Postfix input', 'Each operator combines the two latest results'] },
    viz: 'stack',
    dryRun: {
      input: 'ab+cd-*',
      steps: [
        { note: 'a, b. + → +ab.', state: '[+ab]' },
        { note: 'c, d. − → -cd.', state: '[+ab -cd]' },
        { note: '* → *+ab-cd.', state: '*+ab-cd' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Go through infix', idea: 'Postfix to bracketed infix, then infix to prefix.', code: java`
String pre = infixToPrefix(postfixToInfix(s));`, tc: 'O(n²)', sc: 'O(n)', why: 'Two conversions where one will do.' },
      { level: 'optimal', name: 'Direct stack pass', idea: 'Operator: pop right, pop left, push op + left + right.', code: strStack(false, 'c + a + b'), tc: 'O(n) stack steps', sc: 'O(n)', why: 'One pass.', gain: SCAN_NOTE },
    ],
    edgeCases: ['Reading left to right, the first pop is the right operand.'],
    related: ['a2z-prefix-to-postfix', 'a2z-postfix-to-infix', '/t/stacks-queues'],
  },
  {
    id: 'a2z-postfix-to-infix',
    gist: `Turn a postfix expression into infix with every operation in brackets. ${RULES} Here the program reads a valid postfix expression (up to 2000 characters) and prints the infix form, writing each operation as (left op right).`,
    example: 'ab*c+ → ((a*b)+c).',
    intuition: 'Read left to right. Operands go on the stack. An operator pops the right operand, then the left, and pushes (left op right). The final entry is the whole expression.',
    pattern: { name: 'Stack of partial expressions, left to right', signals: ['Rebuild readable infix from postfix'] },
    viz: 'stack',
    dryRun: {
      input: 'ab*c+',
      steps: [
        { note: 'a, b. * → (a*b).', state: '[(a*b)]' },
        { note: 'c. + → ((a*b)+c).', state: '((a*b)+c)' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rewrite the first operator repeatedly', idea: 'Find the first operator, combine the two tokens before it, repeat.', code: java`
// tokens list; find the first operator at i; replace t[i-2], t[i-1], t[i] with "(" + t[i-2] + op + t[i-1] + ")"`, tc: 'O(n²)', sc: 'O(n)', why: 'Restarts the scan after each change.' },
      { level: 'optimal', name: 'One stack pass', idea: 'Operator: pop right, pop left, push (left op right).', code: strStack(false, '"(" + a + c + b + ")"'), tc: 'O(n) stack steps', sc: 'O(n)', why: 'Each symbol once.', gain: SCAN_NOTE },
    ],
    edgeCases: ['The brackets make the order clear without any precedence rules.', 'A single operand prints as is.'],
    related: ['a2z-prefix-to-infix', 'a2z-infix-to-postfix', '/t/stacks-queues'],
  },
  {
    id: 'a2z-infix-to-prefix',
    gist: `Turn an infix expression into prefix, where each operator comes before its two operands. ${RULES} Here the program reads the expression (up to 10⁵ characters, brackets allowed, no spaces) and prints the prefix form.`,
    example: 'x+y*z/w+u → ++x/*yzwu. a^b^c → ^a^bc.',
    intuition: 'Prefix read backwards is postfix of the expression read backwards. So reverse the input, swap ( with ), run the shunting-yard, and reverse the result. One twist: reversing flips which way operators group, so for the reversed string, pop on equal precedence only for ^ (it groups right to left in the original), not for + − * /.',
    pattern: { name: 'Reverse, shunting-yard, reverse', signals: ['Infix to prefix', 'Reuse the postfix algorithm'] },
    viz: 'stack',
    dryRun: {
      input: 'a-b-c',
      steps: [
        { note: 'Reversed: c-b-a.', state: '' },
        { note: 'Shunting-yard, equal − does not pop: c b a then − −.', state: 'cba--' },
        { note: 'Reverse: --abc = (a−b)−c in prefix.', state: '--abc' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Split at the loosest operator, recurse', idea: 'Same split as for postfix, but output op prefix(left) prefix(right).', code: java`
// find the operator that applies last at bracket depth 0, emit it, recurse left then right`, tc: 'O(n²)', sc: 'O(n)', why: 'Rescans the string at every level.' },
      { level: 'optimal', name: 'Reverse trick with the grouping fix', idea: 'One shunting-yard pass on the reversed, bracket-swapped string.', code: prog(HEAD, PREC, READ, java`
        int n = s.length();
        StringBuilder out = new StringBuilder();
        char[] st = new char[n];
        int top = 0;
        for (int k = n - 1; k >= 0; k--) {
            char c = s.charAt(k);
            if (c == '(') c = ')'; else if (c == ')') c = '(';   // swap brackets as we reverse
            if (Character.isLetterOrDigit(c)) out.append(c);
            else if (c == '(') st[top++] = c;
            else if (c == ')') {
                while (st[top - 1] != '(') out.append(st[--top]);
                top--;
            } else {
                while (top > 0 && st[top - 1] != '('
                        && (prec(st[top - 1]) > prec(c) || (prec(st[top - 1]) == prec(c) && c == '^')))
                    out.append(st[--top]);
                st[top++] = c;
            }
        }
        while (top > 0) out.append(st[--top]);
        System.out.println(out.reverse());
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One linear pass plus a reverse.', gain: 'Reuses shunting-yard instead of a new algorithm.' },
    ],
    edgeCases: ['Without the grouping fix, a−b−c comes out as −a−bc, which means a−(b−c).', 'Swap the brackets, or ( and ) end up on the wrong sides.'],
    related: ['a2z-infix-to-postfix', 'a2z-prefix-to-infix', '/t/stacks-queues'],
  },
];
