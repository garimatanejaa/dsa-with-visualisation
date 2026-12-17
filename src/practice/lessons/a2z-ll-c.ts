import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const SNODE = java`
    static class Node {
        int val; Node next;
        Node(int v) { val = v; }
    }

    static Node build(int[] a) {                 // array -> singly linked list
        Node dummy = new Node(0), t = dummy;
        for (int v : a) { t.next = new Node(v); t = t.next; }
        return dummy.next;
    }

    static String show(Node h) {
        StringBuilder sb = new StringBuilder();
        for (Node p = h; p != null; p = p.next) sb.append(sb.length() > 0 ? " " : "").append(p.val);
        return sb.toString();
    }

    static int[] ints(String line, int n) {
        StringTokenizer st = new StringTokenizer(line == null ? "" : line);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        return a;
    }`;

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] a = ints(br.readLine(), n);`;

export const A2Z_LL_C: Lesson[] = [
  {
    id: 'a2z-remove-nth-from-end',
    gist: 'Remove the n-th node from the end of a singly linked list and return the head. Here the program reads the length, the values and k (1 ≤ k ≤ length), and prints the list after removing the k-th node from the end.',
    example: '1 2 3 4 5 with k = 2 → 1 2 3 5. 1 with k = 1 → empty.',
    intuition: 'Start a fast pointer k steps ahead of a slow one. When fast reaches the last node, slow is standing just before the node to remove, because the gap between them is still k. A dummy node in front of the head lets you remove the head the same way as any other node.',
    pattern: { name: 'Two pointers with a fixed gap', signals: ['k-th from the end', 'One pass', 'Remove, so you need the node before it'] },
    dryRun: {
      input: '5\n1 2 3 4 5\n2',
      steps: [
        { note: 'dummy → 1 → 2 → 3 → 4 → 5. fast moves 2 steps from dummy: fast = 2.', state: 'slow dummy, fast 2' },
        { note: 'Move both until fast.next is null: slow 1, fast 3; slow 2, fast 4; slow 3, fast 5.', state: 'slow 3, fast 5' },
        { note: 'slow.next (4) is the k-th from the end. Skip it.', state: '1 2 3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count, then walk', idea: 'Count the length L; the node to remove is at position L − k from the start.', code: java`
int len = 0; for (Node p = head; p != null; p = p.next) len++;
Node dummy = new Node(0); dummy.next = head; Node prev = dummy;
for (int i = 0; i < len - k; i++) prev = prev.next;
prev.next = prev.next.next;`, tc: 'O(L), two passes', sc: 'O(1)', why: 'Fine, but walks the list twice.' },
      { level: 'optimal', name: 'Fast pointer k ahead', idea: 'One pass with a gap of k.', code: prog(HEAD, SNODE, java`
    static Node removeNthFromEnd(Node head, int k) {
        Node dummy = new Node(0); dummy.next = head;
        Node fast = dummy, slow = dummy;
        for (int i = 0; i < k; i++) fast = fast.next;     // open the gap
        while (fast.next != null) { fast = fast.next; slow = slow.next; }
        slow.next = slow.next.next;                        // skip the target
        return dummy.next;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        int k = Integer.parseInt(br.readLine().trim());
        System.out.println(show(removeNthFromEnd(build(a), k)));
    }
}`), tc: 'O(L)', sc: 'O(1)', why: 'One pass.', gain: 'Half the reads; the dummy removes the head case.' },
    ],
    edgeCases: ['k = length removes the head: the dummy handles it.', 'One node with k = 1 leaves an empty list.'],
    related: ['a2z-delete-middle', 'a2z-middle-of-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-delete-middle',
    gist: 'Delete the middle node of a singly linked list, the node at index ⌊n / 2⌋ counting from 0, and return the head. Here the program reads n (≥ 1) and the values and prints the list afterwards.',
    example: '1 3 4 7 1 2 6 → 1 3 4 1 2 6. 2 1 → 2. 1 → empty.',
    intuition: 'To delete a node you need the one before it. Give fast a head start of two steps, then move slow by one and fast by two. When fast runs out, slow is one node before the middle, so slow.next = slow.next.next removes it.',
    pattern: { name: 'Slow and fast, stopping one early', signals: ['Delete the middle', 'Need the predecessor'] },
    dryRun: {
      input: '4\n1 2 3 4',
      steps: [
        { note: 'Middle index is 2 (value 3). slow = 1, fast = 3 (two ahead).', state: 'slow 1, fast 3' },
        { note: 'fast.next = 4 exists but fast.next.next is null after one more move: slow 2, fast null.', state: 'slow 2' },
        { note: 'Skip slow.next (3).', state: '1 2 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count, then walk to index n / 2 − 1', idea: 'Two passes.', code: java`
int n = 0; for (Node p = head; p != null; p = p.next) n++;
if (n == 1) return null;
Node p = head; for (int i = 0; i < n / 2 - 1; i++) p = p.next;
p.next = p.next.next;`, tc: 'O(n), two passes', sc: 'O(1)', why: 'Correct but reads the list twice.' },
      { level: 'optimal', name: 'Slow and fast with a two-step head start', idea: 'Slow ends on the node before the middle.', code: prog(HEAD, SNODE, java`
    static Node deleteMiddle(Node head) {
        if (head.next == null) return null;          // one node
        Node slow = head, fast = head.next.next;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        slow.next = slow.next.next;
        return head;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(show(deleteMiddle(build(a))));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.', gain: 'No counting pass.' },
    ],
    edgeCases: ['One node: the list becomes empty.', 'Two nodes: the second one is the middle.'],
    related: ['a2z-middle-of-ll', 'a2z-remove-nth-from-end', '/t/linked-list'],
  },
  {
    id: 'a2z-sort-ll',
    gist: 'Sort a singly linked list in ascending order. Here the program reads n and the values and prints the sorted list.',
    example: '4 2 1 3 → 1 2 3 4.',
    intuition: 'Merge sort suits linked lists: splitting at the middle needs only slow and fast pointers, and merging two sorted lists only relinks nodes, so no extra arrays are needed. Quick sort and heap sort rely on jumping to indexes, which lists cannot do cheaply.',
    pattern: { name: 'Merge sort on nodes', signals: ['Sort a linked list', 'O(n log n) time, little extra memory'] },
    dryRun: {
      input: '4\n4 2 1 3',
      steps: [
        { note: 'Split at the middle: 4 2 | 1 3.', state: '' },
        { note: 'Split again: 4 | 2 → merge 2 4. 1 | 3 → merge 1 3.', state: '2 4 and 1 3' },
        { note: 'Merge 2 4 with 1 3: take 1, 2, 3, 4.', state: '1 2 3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy to an array and sort', idea: 'Read values out, sort them, write them back.', code: java`
List<Integer> v = new ArrayList<>();
for (Node p = head; p != null; p = p.next) v.add(p.val);
Collections.sort(v);
int i = 0; for (Node p = head; p != null; p = p.next) p.val = v.get(i++);`, tc: 'O(n log n)', sc: 'O(n)', why: 'Fast in practice, but uses an extra array and changes values, not links.' },
      { level: 'optimal', name: 'Top-down merge sort', idea: 'Split with slow and fast, sort both halves, merge.', code: prog(HEAD, SNODE, java`
    static Node merge(Node a, Node b) {
        Node dummy = new Node(0), t = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { t.next = a; a = a.next; } else { t.next = b; b = b.next; }
            t = t.next;
        }
        t.next = (a != null) ? a : b;
        return dummy.next;
    }

    static Node sort(Node head) {
        if (head == null || head.next == null) return head;
        Node slow = head, fast = head.next;          // slow ends at the first middle
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        Node right = slow.next;
        slow.next = null;                            // cut into two lists
        return merge(sort(head), sort(right));
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(show(sort(build(a))));
    }
}`), tc: 'O(n log n)', sc: 'O(log n) call stack', why: 'Only links change; recursion depth is log n.', gain: 'No array copy. A bottom-up version gets O(1) space.' },
    ],
    edgeCases: ['Empty or one node: already sorted.', 'Start fast at head.next so a two-node list splits into one and one, not two and zero.', 'Use <= in merge to keep it stable.'],
    related: ['a2z-merge-sort', 'a2z-sort-012-ll', 'a2z-merge-k-sorted-lists', '/t/linked-list'],
    viz: 'sort',
  },
  {
    id: 'a2z-sort-012-ll',
    gist: 'A singly linked list holds only 0s, 1s and 2s. Sort it by changing links, not by overwriting values. Here the program reads n and the values and prints the sorted list.',
    example: '1 2 2 1 2 0 2 2 → 0 1 1 2 2 2 2 2.',
    intuition: 'Keep three small chains, one for each value, each with its own dummy head and tail. Walk the list once and append each node to its chain. Then join the 0 chain to the 1 chain to the 2 chain, skipping any empty chain.',
    pattern: { name: 'Bucket the nodes into chains', signals: ['Few distinct values', 'Relink instead of rewriting values', 'Stable partition of a list'] },
    dryRun: {
      input: '5\n2 0 1 0 2',
      steps: [
        { note: 'Walk: 2 → twos, 0 → zeros, 1 → ones, 0 → zeros, 2 → twos.', state: 'zeros 0 0 | ones 1 | twos 2 2' },
        { note: 'Join zeros → ones → twos; end twos with null.', state: '0 0 1 2 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count and overwrite', idea: 'Count 0s, 1s and 2s, then rewrite the values in order.', code: java`
int[] cnt = new int[3];
for (Node p = head; p != null; p = p.next) cnt[p.val]++;
Node p = head;
for (int v = 0; v < 3; v++) for (int i = 0; i < cnt[v]; i++) { p.val = v; p = p.next; }`, tc: 'O(n)', sc: 'O(1)', why: 'Fast, but it rewrites values, which the problem rules out (real nodes carry more data).' },
      { level: 'optimal', name: 'Three chains, then join', idea: 'Relink each node onto its value’s chain.', code: prog(HEAD, SNODE, java`
    static Node sort012(Node head) {
        Node[] dummy = { new Node(0), new Node(0), new Node(0) };
        Node[] tail = { dummy[0], dummy[1], dummy[2] };
        for (Node p = head; p != null; p = p.next) {
            tail[p.val].next = p;
            tail[p.val] = p;
        }
        // join 0s -> 1s -> 2s, skipping empty chains
        tail[2].next = null;
        tail[1].next = dummy[2].next;
        tail[0].next = (dummy[1].next != null) ? dummy[1].next : dummy[2].next;
        return dummy[0].next;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(show(sort012(build(a))));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass; nodes move, values stay.', gain: 'Keeps each node’s data with it.' },
    ],
    edgeCases: ['A value missing entirely, such as no 1s: join 0s straight to 2s.', 'End the last chain with null, or the old links can create a cycle.'],
    related: ['a2z-sort-colors', 'a2z-odd-even-ll', 'a2z-sort-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-intersection-ll',
    gist: 'Two singly linked lists may join at some node and share everything after it. Return the node where they join, or null. Here the program reads “a b c”, then a values only in list A, b values only in list B, and c shared values (the common tail, built once and linked from both), and prints the index of the join node in A, or −1 if c = 0.',
    example: 'A = 4 1 + shared 8 4 5, B = 5 6 1 + shared 8 4 5 → join at index 2 of A.',
    intuition: 'If A has length a + c and B has length b + c, a pointer that walks A then B covers a + c + b steps before reaching the shared part a second time, and a pointer that walks B then A covers b + c + a. Same distance, so they arrive at the join node together. If there is no join, both reach null at the same moment.',
    pattern: { name: 'Two pointers that swap heads', signals: ['Where do two lists meet?', 'Different lengths', 'O(1) memory'] },
    dryRun: {
      input: '2 3 3\n4 1\n5 6 1\n8 4 5',
      steps: [
        { note: 'p walks A: 4 1 8 4 5, then switches to B. q walks B: 5 6 1 8 4 5, then switches to A.', state: '' },
        { note: 'After 8 steps p has done 4 1 8 4 5 5 6 1 and q has done 5 6 1 8 4 5 4 1.', state: 'both next at the shared 8' },
        { note: 'They meet at the shared 8, index 2 in A.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set of A’s nodes', idea: 'Store A’s nodes; the first node of B found in the set is the join.', code: java`
Set<Node> inA = new HashSet<>();
for (Node p = headA; p != null; p = p.next) inA.add(p);
for (Node q = headB; q != null; q = q.next) if (inA.contains(q)) return q;
return null;`, tc: 'O(a + b + c)', sc: 'O(a + c)', why: 'Stores a whole list.' },
      { level: 'better', name: 'Line up the lengths', idea: 'Count both lengths, move the longer list’s pointer ahead by the difference, then walk together.', code: java`
int la = len(headA), lb = len(headB);
while (la > lb) { headA = headA.next; la--; }
while (lb > la) { headB = headB.next; lb--; }
while (headA != headB) { headA = headA.next; headB = headB.next; }
return headA;`, tc: 'O(a + b + c)', sc: 'O(1)', why: 'No memory, but needs extra counting passes.' },
      { level: 'optimal', name: 'Swap heads at the end', idea: 'Each pointer walks its own list then the other one.', code: prog(HEAD, SNODE, java`
    static Node intersection(Node A, Node B) {
        Node p = A, q = B;
        while (p != q) {                       // equal distances: meet at the join or at null
            p = (p == null) ? B : p.next;
            q = (q == null) ? A : q.next;
        }
        return p;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        Node onlyA = build(ints(br.readLine(), a)), onlyB = build(ints(br.readLine(), b)), common = build(ints(br.readLine(), c));
        Node A = join(onlyA, common), B = join(onlyB, common);
        Node x = intersection(A, B);
        int idx = -1, i = 0;
        for (Node p = A; x != null; p = p.next, i++) if (p == x) { idx = i; break; }
        System.out.println(idx);
    }

    static Node join(Node h, Node tail) {      // h followed by the shared tail
        if (h == null) return tail;
        Node t = h; while (t.next != null) t = t.next;
        t.next = tail;
        return h;
    }
}`), tc: 'O(a + b + c)', sc: 'O(1)', why: 'Two pointers, at most two passes each.', gain: 'No counting, no memory.' },
    ],
    edgeCases: ['No shared part: both reach null together and null is returned.', 'One list is entirely the shared tail: the join is its head.', 'Compare nodes, not values: values like 1 may appear in both lists without being shared.'],
    related: ['a2z-detect-loop', 'a2z-loop-start', '/t/linked-list'],
  },
  {
    id: 'a2z-add-one-ll',
    gist: 'A non-negative number is stored in a singly linked list, one digit per node, most significant digit first, with no leading zeros. Add 1 to it. Here the program reads the digit count and the digits and prints the digits of the result.',
    example: '4 5 6 → 4 5 7. 9 9 9 → 1 0 0 0.',
    intuition: 'The +1 starts at the last digit, but the list only goes forwards. Recursion reaches the end first and returns the carry upward: each node adds the carry from below, keeps the last digit, and passes the new carry up. If a carry survives past the head, put a new node 1 in front.',
    pattern: { name: 'Carry back up with recursion (or reverse, add, reverse)', signals: ['Arithmetic on a forward list', 'Work must start at the tail'] },
    dryRun: {
      input: '3\n1 9 9',
      steps: [
        { note: 'Recurse to the last 9: 9 + 1 = 10, keep 0, carry 1.', state: '1 9 0' },
        { note: 'Middle 9 + 1 = 10, keep 0, carry 1.', state: '1 0 0' },
        { note: 'Head 1 + 1 = 2, carry 0.', state: '2 0 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Turn it into a number', idea: 'Read the digits into a long, add 1, rebuild the list.', code: java`
long x = 0; for (Node p = head; p != null; p = p.next) x = x * 10 + p.val;
x++; // rebuild from the digits of x`, tc: 'O(n)', sc: 'O(n)', why: 'Overflows for more than 18 digits.' },
      { level: 'better', name: 'Reverse, add, reverse back', idea: 'After reversing, the carry walks forwards; reverse again at the end.', code: java`
head = reverse(head);
int carry = 1;
for (Node p = head; p != null && carry > 0; p = p.next) { int s = p.val + carry; p.val = s % 10; carry = s / 10; }
head = reverse(head);
if (carry > 0) { Node x = new Node(1); x.next = head; head = x; }`, tc: 'O(n)', sc: 'O(1)', why: 'No overflow, but three passes.' },
      { level: 'optimal', name: 'Recursion returns the carry', idea: 'One logical pass; the call stack does the walking back.', code: prog(HEAD, SNODE, java`
    static int carryFrom(Node p) {              // adds 1 to the number starting at p
        if (p == null) return 1;                // the +1 enters at the end
        int s = p.val + carryFrom(p.next);
        p.val = s % 10;
        return s / 10;
    }

    static Node addOne(Node head) {
        if (carryFrom(head) == 0) return head;
        Node x = new Node(1); x.next = head;    // 999 -> 1000
        return x;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(show(addOne(build(a))));
    }
}`), tc: 'O(n)', sc: 'O(n) call stack', why: 'Clear and single-pass; the stack replaces the reversals.', gain: 'Fewer passes. Use the reverse version if n can be huge.' },
    ],
    edgeCases: ['All 9s: one new node in front.', 'The number 0 becomes 1.', 'Very long lists can overflow the call stack; the reverse version avoids that.'],
    related: ['a2z-add-two-numbers', 'a2z-reverse-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-add-two-numbers',
    gist: 'Two non-negative numbers are stored as linked lists with digits in reverse order (ones digit first). Return their sum in the same form. Here the program reads the length and digits of the first list, then of the second, and prints the digits of the sum.',
    example: '2 4 3 + 5 6 4 → 7 0 8 (342 + 465 = 807).',
    intuition: 'The digits already come ones first, which is exactly the order you add in on paper. Walk both lists together, add the two digits and the carry, write sum % 10 into a new node and carry sum / 10. Keep going while either list or the carry remains.',
    pattern: { name: 'Digit-by-digit addition with a carry', signals: ['Big numbers as digit lists', 'Lists of different lengths'] },
    dryRun: {
      input: '3\n2 4 3\n3\n5 6 4',
      steps: [
        { note: '2 + 5 = 7, carry 0.', state: '7' },
        { note: '4 + 6 = 10 → write 0, carry 1.', state: '7 0' },
        { note: '3 + 4 + 1 = 8, carry 0. Both lists done.', state: '7 0 8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Convert to numbers', idea: 'Build each number, add, turn back into digits.', code: java`
long x = toLong(l1), y = toLong(l2);
return fromLong(x + y);`, tc: 'O(n + m)', sc: 'O(max(n, m))', why: 'Overflows after about 18 digits, and lists can hold 100.' },
      { level: 'optimal', name: 'Walk both lists with a carry', idea: 'Schoolbook addition on the nodes.', code: prog(HEAD, SNODE, java`
    static Node add(Node l1, Node l2) {
        Node dummy = new Node(0), t = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int s = carry;
            if (l1 != null) { s += l1.val; l1 = l1.next; }
            if (l2 != null) { s += l2.val; l2 = l2.next; }
            t.next = new Node(s % 10);
            t = t.next;
            carry = s / 10;
        }
        return dummy.next;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        int m = Integer.parseInt(br.readLine().trim());
        int[] b = ints(br.readLine(), m);
        System.out.println(show(add(build(a), build(b))));
    }
}`), tc: 'O(max(n, m))', sc: 'O(max(n, m)) for the answer', why: 'Any length works because no number is ever formed.', gain: 'No overflow.' },
    ],
    edgeCases: ['Lists of different lengths.', 'A final carry adds one more node: 5 + 5 → 0 1.', 'Both numbers 0 → 0.'],
    related: ['a2z-add-one-ll', 'a2z-merge-sorted-arrays', '/t/linked-list'],
  },
];
