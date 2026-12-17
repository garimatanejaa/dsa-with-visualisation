import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

// Reads q operations and drives a structure with push, pop, peek-like, size and empty.
const driver = (cls: string, peek: string) => java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        ${cls} s = new ${cls}();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            switch (op) {
                case "push": s.push(Integer.parseInt(st.nextToken())); break;
                case "pop": out.append(s.pop()).append('\n'); break;
                case "${peek}": out.append(s.${peek}()).append('\n'); break;
                case "size": out.append(s.size()).append('\n'); break;
                default: out.append(s.isEmpty()).append('\n');
            }
        }
        System.out.print(out);
    }
}`;

const STACK_IO = 'Operations: push x, pop (prints and removes the top, or -1 if empty), top (prints it, or -1), size, empty (true or false). Here the program reads q (up to 10⁵) and q operation lines, with 0 ≤ x ≤ 10⁹, and prints one line for every operation except push.';
const QUEUE_IO = 'Operations: push x (add at the back), pop (prints and removes the front, or -1 if empty), peek (prints the front, or -1), size, empty (true or false). Here the program reads q (up to 10⁵) and q operation lines, with 0 ≤ x ≤ 10⁹, and prints one line for every operation except push.';

export const A2Z_SQ_A: Lesson[] = [
  {
    id: 'a2z-stack-using-array',
    gist: `Build a stack (last in, first out) on top of a plain array. ${STACK_IO}`,
    example: 'push 1, push 2, top → 2, pop → 2, size → 1, pop → 1, pop → -1, empty → true.',
    intuition: 'Keep the items in an array and an index top pointing at the next free slot. Push writes at top and moves it up; pop moves it down and returns that slot. Everything happens at one end, so no item ever moves. When the array is full, copy it into one twice as big.',
    pattern: { name: 'Array plus top index', signals: ['Last in, first out', 'O(1) push and pop'] },
    viz: 'nge',
    dryRun: {
      input: 'push 5, push 7, pop, top',
      steps: [
        { note: 'push 5: a[0] = 5, top = 1.', state: '[5]' },
        { note: 'push 7: a[1] = 7, top = 2.', state: '[5 7]' },
        { note: 'pop: top = 1, return a[1] = 7. top: a[0] = 5.', state: '7, 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Insert at the front of a list', idea: 'Push adds at index 0 and pop removes index 0, shifting everything.', code: java`
List<Integer> a = new ArrayList<>();
void push(int x) { a.add(0, x); }
int pop() { return a.isEmpty() ? -1 : a.remove(0); }`, tc: 'O(n) per push and pop', sc: 'O(n)', why: 'Every operation shifts the whole list.' },
      { level: 'better', name: 'Fixed-size array', idea: 'Work at the end of an array with a top index; fails when full.', code: java`
int[] a = new int[1000]; int top = 0;
void push(int x) { if (top == a.length) throw new RuntimeException("overflow"); a[top++] = x; }`, tc: 'O(1)', sc: 'O(capacity)', why: 'Fast, but has a hard limit.' },
      { level: 'optimal', name: 'Growing array', idea: 'Double the array when it fills, so pushes are O(1) on average.', code: prog(HEAD, java`
    static class MyStack {
        int[] a = new int[4];
        int top = 0;                       // number of items, also the next free slot
        void push(int x) {
            if (top == a.length) a = Arrays.copyOf(a, a.length * 2);
            a[top++] = x;
        }
        int pop() { return top == 0 ? -1 : a[--top]; }
        int top() { return top == 0 ? -1 : a[top - 1]; }
        int size() { return top; }
        boolean isEmpty() { return top == 0; }
    }
`, driver('MyStack', 'top')), tc: 'O(1) amortised per operation', sc: 'O(n)', why: 'Each item is copied O(1) times on average across all doublings.', gain: 'No size limit, still O(1).' },
    ],
    edgeCases: ['pop or top on an empty stack: -1 here (LeetCode-style problems never do it).', 'Doubling: 1 + 2 + 4 + … < 2n copies in total.'],
    related: ['a2z-stack-using-ll', 'a2z-stack-using-queues', 'a2z-valid-parentheses', '/t/stacks-queues'],
  },
  {
    id: 'a2z-queue-using-array',
    gist: `Build a queue (first in, first out) on top of a plain array. ${QUEUE_IO}`,
    example: 'push 1, push 2, peek → 1, pop → 1, size → 1, pop → 2, pop → -1.',
    intuition: 'Items leave at the front and arrive at the back. Moving every item forward after each pop costs O(n); instead keep two indexes, front and back, and let them wrap around the array (a circular buffer). size tells full from empty when the indexes meet.',
    pattern: { name: 'Circular buffer', signals: ['First in, first out', 'O(1) at both ends without shifting'] },
    dryRun: {
      input: 'capacity 3: push 1, push 2, pop, push 3, push 4',
      steps: [
        { note: 'push 1, 2: slots 0, 1. front 0, size 2.', state: '[1 2 _]' },
        { note: 'pop → 1, front 1, size 1. push 3: slot 2.', state: '[_ 2 3]' },
        { note: 'push 4: back wraps to slot 0.', state: '[4 2 3], front 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Shift on every pop', idea: 'Front is always index 0; pop moves everything left.', code: java`
int pop() { if (n == 0) return -1; int x = a[0]; System.arraycopy(a, 1, a, 0, --n); return x; }`, tc: 'O(n) per pop', sc: 'O(n)', why: 'Pops get slow as the queue grows.' },
      { level: 'optimal', name: 'Circular buffer that grows', idea: 'front and size; back = (front + size) % capacity; copy out in order when full.', code: prog(HEAD, java`
    static class MyQueue {
        int[] a = new int[4];
        int front = 0, n = 0;
        void push(int x) {
            if (n == a.length) {                         // unroll into a bigger array
                int[] b = new int[a.length * 2];
                for (int i = 0; i < n; i++) b[i] = a[(front + i) % a.length];
                a = b; front = 0;
            }
            a[(front + n) % a.length] = x;
            n++;
        }
        int pop() {
            if (n == 0) return -1;
            int x = a[front];
            front = (front + 1) % a.length;
            n--;
            return x;
        }
        int peek() { return n == 0 ? -1 : a[front]; }
        int size() { return n; }
        boolean isEmpty() { return n == 0; }
    }
`, driver('MyQueue', 'peek')), tc: 'O(1) amortised', sc: 'O(n)', why: 'No shifting; the indexes wrap instead.', gain: 'Pop drops from O(n) to O(1).' },
    ],
    edgeCases: ['Track size, or front == back is ambiguous (full or empty?).', 'When growing, copy in queue order starting at front.'],
    related: ['a2z-queue-using-ll', 'a2z-queue-using-stacks', '/t/stacks-queues'],
  },
  {
    id: 'a2z-stack-using-queues',
    gist: `Build a stack using only queue operations (add at back, remove from front, look at front, size). ${STACK_IO}`,
    example: 'push 1, push 2, top → 2, pop → 2, empty → false.',
    intuition: 'A queue gives back the oldest item, a stack the newest. Fix the order at push time: add the new item at the back, then move every older item from the front to the back. Now the newest item sits at the front, so pop and top are plain queue operations.',
    pattern: { name: 'Rotate after push', signals: ['Simulate LIFO with FIFO', 'Make one operation expensive so the others are cheap'] },
    dryRun: {
      input: 'push 1, push 2, push 3',
      steps: [
        { note: 'push 1: [1].', state: 'front→ 1' },
        { note: 'push 2: [1 2], rotate once → [2 1].', state: 'front→ 2 1' },
        { note: 'push 3: [2 1 3], rotate twice → [3 2 1].', state: 'front→ 3 2 1' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Two queues, costly pop', idea: 'Pop moves all but the last item to a second queue, takes the last, then swaps the queues.', code: java`
int pop() {
    while (q1.size() > 1) q2.add(q1.poll());
    int x = q1.poll();
    Queue<Integer> t = q1; q1 = q2; q2 = t;
    return x;
}`, tc: 'push O(1), pop and top O(n)', sc: 'O(n)', why: 'Works, but needs two queues and top is also O(n).' },
      { level: 'optimal', name: 'One queue, rotate on push', idea: 'After adding, rotate size − 1 items so the newest is at the front.', code: prog(HEAD, java`
    static class MyStack {
        Queue<Integer> q = new ArrayDeque<>();
        void push(int x) {
            q.add(x);
            for (int i = 1; i < q.size(); i++) q.add(q.poll());   // older items go behind x
        }
        int pop() { return q.isEmpty() ? -1 : q.poll(); }
        int top() { return q.isEmpty() ? -1 : q.peek(); }
        int size() { return q.size(); }
        boolean isEmpty() { return q.isEmpty(); }
    }
`, driver('MyStack', 'top')), tc: 'push O(n), others O(1)', sc: 'O(n)', why: 'One queue and only push is slow.', gain: 'Simpler, and pop and top become O(1).' },
    ],
    edgeCases: ['This is an exercise: in real Java use ArrayDeque as the stack.', 'Many pushes in a row cost O(n²) total.'],
    related: ['a2z-queue-using-stacks', 'a2z-stack-using-array', '/t/stacks-queues'],
  },
  {
    id: 'a2z-queue-using-stacks',
    gist: `Build a queue using only stack operations (push, pop, top, size). ${QUEUE_IO}`,
    example: 'push 1, push 2, peek → 1, pop → 1, empty → false.',
    intuition: 'Pouring a stack into another reverses its order, which turns newest-on-top into oldest-on-top. Keep an in-stack for pushes and an out-stack for pops. Only when the out-stack is empty, pour the whole in-stack into it. Each item is poured once in its life, so the average cost is O(1).',
    pattern: { name: 'Two stacks with lazy transfer', signals: ['Simulate FIFO with LIFO', 'Amortised O(1)'] },
    dryRun: {
      input: 'push 1, push 2, pop, push 3, pop, pop',
      steps: [
        { note: 'in [1 2], out [].', state: '' },
        { note: 'pop: out empty → pour: out [2 1] (1 on top). Pop 1.', state: 'in [], out [2]' },
        { note: 'push 3 → in [3]. pop → 2 from out. pop: out empty, pour 3, pop 3.', state: '1 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Pour back and forth on every push', idea: 'Keep the oldest on top of one stack by moving everything out and back for each push.', code: java`
void push(int x) {
    while (!s1.isEmpty()) s2.push(s1.pop());
    s1.push(x);
    while (!s2.isEmpty()) s1.push(s2.pop());
}`, tc: 'push O(n), pop O(1)', sc: 'O(n)', why: 'Every push moves the whole queue twice.' },
      { level: 'optimal', name: 'Pour only when the out-stack is empty', idea: 'Each item moves from in to out exactly once.', code: prog(HEAD, java`
    static class MyQueue {
        Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
        void push(int x) { in.push(x); }
        private void pour() { if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop()); }
        int pop() { pour(); return out.isEmpty() ? -1 : out.pop(); }
        int peek() { pour(); return out.isEmpty() ? -1 : out.peek(); }
        int size() { return in.size() + out.size(); }
        boolean isEmpty() { return in.isEmpty() && out.isEmpty(); }
    }
`, driver('MyQueue', 'peek')), tc: 'O(1) amortised per operation', sc: 'O(n)', why: 'Pushes are O(1); a pour of k items pays for the next k pops.', gain: 'From O(n) per push to O(1) on average.' },
    ],
    edgeCases: ['Never pour while out still has items: it would break the order.', 'A single pop can be O(n), but n operations cost O(n) total.'],
    related: ['a2z-stack-using-queues', 'a2z-queue-using-array', '/t/stacks-queues'],
  },
  {
    id: 'a2z-stack-using-ll',
    gist: `Build a stack from linked list nodes. ${STACK_IO}`,
    example: 'push 4, push 9, pop → 9, top → 4, size → 1.',
    intuition: 'The head of a singly linked list is the one place you can add and remove in O(1). Make the head the top: push links a new node in front of it, pop moves head to head.next. Keep a counter for size.',
    pattern: { name: 'Head of a linked list as the top', signals: ['Stack without a fixed capacity', 'No resizing copies'] },
    dryRun: {
      input: 'push 4, push 9, pop',
      steps: [
        { note: 'push 4: head → 4.', state: '4' },
        { note: 'push 9: new node 9 points at 4, head → 9.', state: '9 → 4' },
        { note: 'pop: return 9, head → 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Top at the tail', idea: 'Push appends at the end; pop has to walk to the node before the tail.', code: java`
int pop() { /* walk from head to the second-to-last node, unlink the last */ }`, tc: 'pop O(n)', sc: 'O(n)', why: 'A singly linked list cannot step backwards.' },
      { level: 'optimal', name: 'Top at the head', idea: 'All work at the head is O(1).', code: prog(HEAD, java`
    static class Node { int val; Node next; Node(int v, Node n) { val = v; next = n; } }

    static class MyStack {
        Node head = null;
        int n = 0;
        void push(int x) { head = new Node(x, head); n++; }
        int pop() {
            if (head == null) return -1;
            int x = head.val;
            head = head.next;
            n--;
            return x;
        }
        int top() { return head == null ? -1 : head.val; }
        int size() { return n; }
        boolean isEmpty() { return head == null; }
    }
`, driver('MyStack', 'top')), tc: 'O(1) per operation', sc: 'O(n)', why: 'Never walks the list.', gain: 'O(1) worst case, not just amortised.' },
    ],
    edgeCases: ['Pop on an empty list: check head first.', 'Each node costs an object header, so arrays use less memory.'],
    related: ['a2z-stack-using-array', 'a2z-queue-using-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-queue-using-ll',
    gist: `Build a queue from linked list nodes. ${QUEUE_IO}`,
    example: 'push 4, push 9, pop → 4, peek → 9.',
    intuition: 'Remove at the head (O(1)) and add at the tail. Adding at the tail is O(1) only if you keep a tail pointer. When the last node leaves, both head and tail become null.',
    pattern: { name: 'Head and tail pointers', signals: ['FIFO without capacity limits'] },
    dryRun: {
      input: 'push 4, push 9, pop, pop',
      steps: [
        { note: 'push 4: head = tail = 4.', state: '4' },
        { note: 'push 9: tail.next = 9, tail = 9.', state: '4 → 9' },
        { note: 'pop → 4, head = 9. pop → 9, head = null, so tail = null too.', state: 'empty' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Head only', idea: 'Walk to the end on every push.', code: java`
void push(int x) { Node c = head; while (c.next != null) c = c.next; c.next = new Node(x); }`, tc: 'push O(n)', sc: 'O(n)', why: 'Walks the whole list each time.' },
      { level: 'optimal', name: 'Keep a tail pointer', idea: 'Push links after tail; pop unlinks head.', code: prog(HEAD, java`
    static class Node { int val; Node next; Node(int v) { val = v; } }

    static class MyQueue {
        Node head = null, tail = null;
        int n = 0;
        void push(int x) {
            Node node = new Node(x);
            if (tail == null) head = tail = node;
            else { tail.next = node; tail = node; }
            n++;
        }
        int pop() {
            if (head == null) return -1;
            int x = head.val;
            head = head.next;
            if (head == null) tail = null;        // the queue is empty again
            n--;
            return x;
        }
        int peek() { return head == null ? -1 : head.val; }
        int size() { return n; }
        boolean isEmpty() { return head == null; }
    }
`, driver('MyQueue', 'peek')), tc: 'O(1) per operation', sc: 'O(n)', why: 'Both ends are reachable directly.', gain: 'Push drops from O(n) to O(1).' },
    ],
    edgeCases: ['Reset tail when the last node is popped, or the next push links onto a dead node.'],
    related: ['a2z-queue-using-array', 'a2z-stack-using-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-valid-parentheses',
    gist: 'Decide whether a string of brackets ( ) [ ] { } is properly matched: every opener is closed by the same kind, in the right order. Here the program reads the string (1 to 10⁵ characters) and prints true or false.',
    example: '()[]{} → true. ([)] → false. {[]} → true. (( → false.',
    intuition: 'The bracket that must close next is always the most recent unclosed opener, so keep openers on a stack. On a closer, the top must be its partner; pop it. At the end, nothing may be left open.',
    pattern: { name: 'Stack of open items', signals: ['Nested matching', 'Most recent open thing closes first'] },
    viz: 'stack',
    dryRun: {
      input: '{[]}',
      steps: [
        { note: '{ push. [ push.', state: 'stack { [' },
        { note: '] matches [ on top: pop.', state: 'stack {' },
        { note: '} matches {: pop. Stack empty at the end.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Delete matched pairs until none remain', idea: 'Repeatedly remove "()", "[]" and "{}" from the string.', code: java`
String prev;
do { prev = s; s = s.replace("()", "").replace("[]", "").replace("{}", ""); } while (!s.equals(prev));
return s.isEmpty();`, tc: 'O(n²)', sc: 'O(n)', why: 'Deep nesting needs n / 2 rounds over the string.' },
      { level: 'optimal', name: 'Stack of expected closers', idea: 'Push the closer you will need; on a closer, it must equal the top.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        char[] st = new char[s.length()];
        int top = 0;
        boolean ok = true;
        for (int i = 0; i < s.length() && ok; i++) {
            char c = s.charAt(i);
            if (c == '(') st[top++] = ')';
            else if (c == '[') st[top++] = ']';
            else if (c == '{') st[top++] = '}';
            else ok = top > 0 && st[--top] == c;   // closer must match the latest opener
        }
        System.out.println(ok && top == 0);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One pass, one push or pop per character.', gain: 'From quadratic to linear.' },
    ],
    edgeCases: ['A closer on an empty stack: false.', 'Leftover openers at the end: false.', 'Odd length can never match.'],
    related: ['a2z-min-stack', 'a2z-generate-parentheses', '/t/stacks-queues'],
  },
  {
    id: 'a2z-min-stack',
    gist: 'A stack that also reports its smallest item in O(1). Operations: push x, pop (removes the top, prints nothing), top (prints it), getMin (prints the minimum). Here the program reads q (up to 10⁵) and q operation lines, x is any 32-bit integer, and pop, top and getMin are only used when the stack is not empty.',
    example: 'push −2, push 0, push −3, getMin → −3, pop, top → 0, getMin → −2.',
    intuition: 'The minimum only changes at push and pop, and pop must restore the minimum from before the matching push. So remember, with each item, what the minimum was when it went in: keep pairs (value, min so far), or a second stack of minimums. A cleverer version stores 2x − min when x is a new minimum, so one stack of longs suffices.',
    pattern: { name: 'Store the running minimum with each push', signals: ['O(1) min on a stack', 'Undo on pop'] },
    dryRun: {
      input: 'push −2, push 0, push −3, pop',
      steps: [
        { note: 'push −2: (−2, min −2).', state: '(−2,−2)' },
        { note: 'push 0: (0, min −2). push −3: (−3, min −3).', state: '(−2,−2) (0,−2) (−3,−3)' },
        { note: 'getMin → −3. pop: top pair is now (0, −2), so min is −2 again.', state: 'min −2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan on getMin', idea: 'Plain stack; getMin looks at every item.', code: java`
int getMin() { int m = Integer.MAX_VALUE; for (int v : stack) m = Math.min(m, v); return m; }`, tc: 'getMin O(n)', sc: 'O(n)', why: 'Misses the O(1) requirement.' },
      { level: 'better', name: 'Pairs of (value, min so far)', idea: 'Each entry carries the minimum at the time it was pushed.', code: java`
Deque<long[]> st = new ArrayDeque<>();
void push(int x) { long m = st.isEmpty() ? x : Math.min(x, st.peek()[1]); st.push(new long[] { x, m }); }
int getMin() { return (int) st.peek()[1]; }`, tc: 'O(1) each', sc: 'O(2n)', why: 'Simple and safe; stores two numbers per item.' },
      { level: 'optimal', name: 'One stack with the 2x − min encoding', idea: 'When x < min, push 2x − min (which is < x) and set min = x. On pop, a value below min marks a change: the old min is 2·min − value.', code: prog(HEAD, java`
    static Deque<Long> st = new ArrayDeque<>();
    static long min;

    static void push(long x) {
        if (st.isEmpty()) { st.push(x); min = x; }
        else if (x >= min) st.push(x);
        else { st.push(2 * x - min); min = x; }     // encoded: smaller than the new min
    }
    static void pop() {
        long v = st.pop();
        if (v < min) min = 2 * min - v;             // undo: recover the previous minimum
    }
    static long top() { long v = st.peek(); return v < min ? min : v; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer t = new StringTokenizer(br.readLine());
            String op = t.nextToken();
            if (op.equals("push")) push(Long.parseLong(t.nextToken()));
            else if (op.equals("pop")) pop();
            else if (op.equals("top")) out.append(top()).append('\n');
            else out.append(min).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(1) each', sc: 'O(n), one number per item', why: 'Halves the memory of the pairs version.', gain: 'Use long: 2x − min can overflow int.' },
    ],
    edgeCases: ['Equal to the current min: push it plainly (x ≥ min), or pop would restore the wrong value.', 'Extremes like −2³¹ and 2³¹ − 1 need long arithmetic.'],
    related: ['a2z-valid-parentheses', 'a2z-stack-using-array', 'a2z-online-stock-span', '/t/stacks-queues'],
  },
];
