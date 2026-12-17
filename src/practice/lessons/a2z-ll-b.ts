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
    }`;

// builds a list whose tail links back to index pos (-1 = no cycle)
const CYCLE = java`
    static Node buildCycle(int[] a, int pos) {
        Node head = build(a), tail = null, at = null;
        int i = 0;
        for (Node p = head; p != null; p = p.next, i++) { if (i == pos) at = p; tail = p; }
        if (tail != null && pos >= 0) tail.next = at;
        return head;
    }`;

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String line = br.readLine();
        StringTokenizer st = new StringTokenizer(line == null ? "" : line);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const READ_POS = java`
        int pos = Integer.parseInt(br.readLine().trim());`;

export const A2Z_LL_B: Lesson[] = [
  {
    id: 'a2z-middle-of-ll',
    gist: 'Return the middle node of a singly linked list; when the length is even, return the second of the two middle nodes. Here the program reads n and the values (n ≥ 1) and prints the list from the middle node onwards.',
    example: '1 2 3 4 5 → 3 4 5. 1 2 3 4 5 6 → 4 5 6.',
    intuition: 'If one pointer moves one step while another moves two, the fast one reaches the end when the slow one has done exactly half the walk. So the slow pointer is standing on the middle, without ever knowing the length.',
    pattern: { name: 'Slow and fast pointers (tortoise and hare)', signals: ['Middle of a list', 'You may only walk forwards', 'One pass wanted'] },
    dryRun: {
      input: '6\n1 2 3 4 5 6',
      steps: [
        { note: 'slow = 1, fast = 1.', state: 'slow 1, fast 1' },
        { note: 'Step: slow → 2, fast → 3.', state: 'slow 2, fast 3' },
        { note: 'Step: slow → 3, fast → 5.', state: 'slow 3, fast 5' },
        { note: 'Step: slow → 4, fast → null (past 6). Stop.', state: 'slow 4 → print 4 5 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count, then walk half', idea: 'First pass counts n; second pass walks n / 2 steps.', code: java`
int n = 0; for (Node p = head; p != null; p = p.next) n++;
Node mid = head; for (int i = 0; i < n / 2; i++) mid = mid.next;`, tc: 'O(n), two passes', sc: 'O(1)', why: 'Correct, but reads the list twice.' },
      { level: 'optimal', name: 'Slow and fast pointers', idea: 'Move slow by 1 and fast by 2 until fast falls off the end.', code: prog(HEAD, SNODE, java`
    static Node middle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;          // 1 step
            fast = fast.next.next;     // 2 steps
        }
        return slow;                   // second middle when n is even
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(show(middle(build(a))));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, no counting.', gain: 'Half the reads, and the same trick finds cycles and splits lists.' },
    ],
    edgeCases: ['One node: it is the middle.', 'For the first middle on even lengths, loop while fast.next != null && fast.next.next != null.'],
    related: ['a2z-delete-middle', 'a2z-palindrome-ll', 'a2z-detect-loop', '/t/linked-list'],
    viz: 'reverse',
  },
  {
    id: 'a2z-reverse-ll',
    gist: 'Reverse a singly linked list and return the new head. Here the program reads n and the values and prints the reversed list.',
    example: '1 2 3 4 5 → 5 4 3 2 1.',
    intuition: 'Walk the list once and turn every arrow around. Before you point cur.next back at prev, save cur.next, or the rest of the list is lost. When cur runs off the end, prev is standing on the old tail, which is the new head. The recursive version says: reverse everything after head, then hang head on the end of that reversed part.',
    pattern: { name: 'Three-pointer reversal', signals: ['Reverse all or part of a list', 'Needed inside palindrome, k-group and add-one problems'] },
    dryRun: {
      input: '3\n1 2 3',
      steps: [
        { note: 'prev = null, cur = 1. Save next = 2, point 1 → null.', state: 'null ← 1   2 → 3' },
        { note: 'prev = 1, cur = 2. Save 3, point 2 → 1.', state: 'null ← 1 ← 2   3' },
        { note: 'prev = 2, cur = 3. Save null, point 3 → 2.', state: 'null ← 1 ← 2 ← 3' },
        { note: 'cur = null, so prev = 3 is the new head.', state: '3 2 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Stack of values', idea: 'Push every value, then pop them back into the nodes.', code: java`
Deque<Integer> st = new ArrayDeque<>();
for (Node p = head; p != null; p = p.next) st.push(p.val);
for (Node p = head; p != null; p = p.next) p.val = st.pop();`, tc: 'O(n)', sc: 'O(n)', why: 'Extra memory, and it rewrites values instead of links.' },
      { level: 'better', name: 'Recursion', idea: 'newHead = reverse(head.next); head.next.next = head; head.next = null.', code: java`
static Node reverse(Node head) {
    if (head == null || head.next == null) return head;
    Node newHead = reverse(head.next);
    head.next.next = head;   // the node after head now points back to it
    head.next = null;
    return newHead;
}`, tc: 'O(n)', sc: 'O(n) call stack', why: 'Changes links, but the stack grows with n and can overflow.' },
      { level: 'optimal', name: 'Iterative, three pointers', idea: 'prev, cur and a saved next.', code: prog(HEAD, SNODE, java`
    static Node reverse(Node head) {
        Node prev = null, cur = head;
        while (cur != null) {
            Node next = cur.next;   // save the rest
            cur.next = prev;        // turn the arrow
            prev = cur;
            cur = next;
        }
        return prev;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(show(reverse(build(a))));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass and constant memory.', gain: 'No stack growth.' },
    ],
    edgeCases: ['Empty list and one node return as they are.', 'Forgetting to save next before turning the arrow loses the rest of the list.'],
    related: ['a2z-reverse-dll', 'a2z-palindrome-ll', 'a2z-reverse-k-group', '/t/linked-list'],
    viz: 'reverse',
  },
  {
    id: 'a2z-detect-loop',
    gist: 'Decide whether a singly linked list has a cycle. Here the program reads n, the values, and pos, the index the tail links back to (−1 for no cycle), and prints true or false.',
    example: '3 2 0 −4 with pos 1 → true. 1 2 with pos −1 → false.',
    intuition: 'In a list without a cycle, a fast pointer that moves two steps at a time eventually falls off the end. In a cycle it can never fall off, and once both pointers are inside the loop, the fast one gains one node per step on the slow one, so it must land on it. Meeting means a cycle.',
    pattern: { name: 'Floyd’s cycle detection', signals: ['Does a pointer chain repeat?', 'O(1) memory wanted', 'Also used for duplicate-number and happy-number problems'] },
    dryRun: {
      input: '4\n3 2 0 -4\n1',
      steps: [
        { note: 'List: 3 → 2 → 0 → −4 → back to 2. slow = 3, fast = 3.', state: '' },
        { note: 'slow → 2, fast → 0.', state: 'slow 2, fast 0' },
        { note: 'slow → 0, fast → 2 (−4 then 2).', state: 'slow 0, fast 2' },
        { note: 'slow → −4, fast → −4 (0 then −4). They meet.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Remember visited nodes', idea: 'Put each node (not value) in a hash set; seeing one again means a cycle.', code: java`
Set<Node> seen = new HashSet<>();
for (Node p = head; p != null; p = p.next) if (!seen.add(p)) return true;
return false;`, tc: 'O(n)', sc: 'O(n)', why: 'Simple, but stores every node.' },
      { level: 'optimal', name: 'Slow and fast pointers', idea: 'Move 1 and 2 steps; meeting means a cycle, reaching null means none.', code: prog(HEAD, SNODE, CYCLE, java`
    static boolean hasCycle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;   // compare nodes, not values
        }
        return false;
    }

    public static void main(String[] args) throws IOException {`, READ, READ_POS, java`
        System.out.println(hasCycle(buildCycle(a, pos)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'The fast pointer closes the gap by one each step, so it meets slow within one lap.', gain: 'No extra memory.' },
    ],
    edgeCases: ['Empty list or one node without a self-loop: false.', 'A node pointing to itself is a cycle of length 1.', 'Compare node references, never values: values can repeat.'],
    related: ['a2z-loop-start', 'a2z-loop-length', 'a2z-middle-of-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-loop-start',
    gist: 'If a singly linked list has a cycle, return the node where the cycle begins; otherwise return null. Here the program reads n, the values and pos (−1 for no cycle), and prints the index of the start node, or −1.',
    example: '3 2 0 −4 with pos 1 → 1. 1 with pos −1 → −1.',
    intuition: 'Let the head be L steps before the loop start, the loop have length C, and slow and fast meet x steps into the loop. Fast walked twice as far, so 2(L + x) = L + x + kC, which gives L = kC − x. Walking L more steps from the meeting point lands exactly on the loop start. So reset one pointer to the head, move both one step at a time, and they meet at the start.',
    pattern: { name: 'Floyd, phase two', signals: ['Where does the cycle begin?', 'Find the duplicate number in 1..n'] },
    dryRun: {
      input: '4\n3 2 0 -4\n1',
      steps: [
        { note: 'Phase one: slow and fast meet at −4 (index 3).', state: 'meet at index 3' },
        { note: 'Put p at the head (3). q stays at −4.', state: 'p index 0, q index 3' },
        { note: 'Step both: p → 2 (index 1), q → 2 (index 1). Same node.', state: 'start = index 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set of nodes', idea: 'The first node seen twice is the start.', code: java`
Set<Node> seen = new HashSet<>();
for (Node p = head; p != null; p = p.next) if (!seen.add(p)) return p;
return null;`, tc: 'O(n)', sc: 'O(n)', why: 'Stores every node.' },
      { level: 'optimal', name: 'Meet, then restart one pointer from the head', idea: 'After the meeting, both move one step; they meet at the start.', code: prog(HEAD, SNODE, CYCLE, java`
    static Node cycleStart(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {                 // phase one done
                Node p = head;
                while (p != slow) { p = p.next; slow = slow.next; }
                return p;                       // L = kC - x lands here
            }
        }
        return null;
    }

    public static void main(String[] args) throws IOException {`, READ, READ_POS, java`
        Node head = buildCycle(a, pos), start = cycleStart(head);
        int idx = -1, i = 0;
        for (Node p = head; start != null; p = p.next, i++) if (p == start) { idx = i; break; }
        System.out.println(idx);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two short walks, no memory.', gain: 'Constant space.' },
    ],
    edgeCases: ['Tail linking to the head (pos 0): the meeting walk ends at the head.', 'Self-loop on the last node.', 'No cycle: return null before phase two.'],
    related: ['a2z-detect-loop', 'a2z-loop-length', '/t/linked-list'],
  },
  {
    id: 'a2z-loop-length',
    gist: 'Return the number of nodes in the cycle of a singly linked list, or 0 if there is none. Here the program reads n, the values and pos (−1 for no cycle), and prints the length.',
    example: '1 2 3 4 5 with pos 1 → 4 (2 → 3 → 4 → 5 → 2).',
    intuition: 'Once slow and fast meet, the meeting node is inside the loop. Walk from it one step at a time and count until you are back at it: that count is the loop length.',
    pattern: { name: 'Floyd, then one lap', signals: ['Size of a cycle', 'Period of a repeating sequence'] },
    dryRun: {
      input: '5\n1 2 3 4 5\n1',
      steps: [
        { note: 'slow 2, fast 3 → slow 3, fast 5 → slow 4, fast 3 → slow 5, fast 5. Meet at 5.', state: 'meet at 5' },
        { note: 'Walk 5 → 2 → 3 → 4 → 5, counting 4 steps.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Map node to its step number', idea: 'Store the step at which each node was first seen; on a repeat, length = now − then.', code: java`
Map<Node, Integer> at = new HashMap<>();
int t = 0;
for (Node p = head; p != null; p = p.next, t++) {
    Integer seen = at.put(p, t);
    if (seen != null) return t - seen;
}
return 0;`, tc: 'O(n)', sc: 'O(n)', why: 'Works but stores every node.' },
      { level: 'optimal', name: 'Meet, then count one lap', idea: 'Floyd finds a node in the loop; a lap from it counts the length.', code: prog(HEAD, SNODE, CYCLE, java`
    static int loopLength(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                int len = 1;
                for (Node p = slow.next; p != slow; p = p.next) len++;
                return len;
            }
        }
        return 0;
    }

    public static void main(String[] args) throws IOException {`, READ, READ_POS, java`
        System.out.println(loopLength(buildCycle(a, pos)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Detection plus one lap.', gain: 'No map.' },
    ],
    edgeCases: ['Self-loop: length 1.', 'Whole list is a ring (pos 0): length n.'],
    related: ['a2z-detect-loop', 'a2z-loop-start', '/t/linked-list'],
  },
  {
    id: 'a2z-palindrome-ll',
    gist: 'Decide whether a singly linked list reads the same forwards and backwards. Here the program reads n and the values and prints true or false.',
    example: '1 2 2 1 → true. 1 2 → false.',
    intuition: 'You cannot walk backwards, so make the second half walkable from the end: find the middle with slow and fast pointers, reverse the second half, and compare it with the first half node by node. Reverse it back afterwards so the caller’s list is unchanged.',
    pattern: { name: 'Middle + reverse half + compare', signals: ['Symmetry check on a singly linked list', 'O(1) extra memory wanted'] },
    dryRun: {
      input: '5\n1 2 3 2 1',
      steps: [
        { note: 'Middle (first middle) is 3. Second half after it: 2 → 1.', state: '1 2 3 | 2 1' },
        { note: 'Reverse the second half: 1 → 2.', state: 'compare 1 2 with 1 2' },
        { note: '1 = 1, 2 = 2. The second half runs out: palindrome.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy values to an array', idea: 'Two pointers on the array.', code: java`
List<Integer> v = new ArrayList<>();
for (Node p = head; p != null; p = p.next) v.add(p.val);
for (int i = 0, j = v.size() - 1; i < j; i++, j--) if (!v.get(i).equals(v.get(j))) return false;
return true;`, tc: 'O(n)', sc: 'O(n)', why: 'Easy, but copies the whole list.' },
      { level: 'optimal', name: 'Reverse the second half in place', idea: 'Find the first middle, reverse what follows, compare, restore.', code: prog(HEAD, SNODE, java`
    static Node reverse(Node h) {
        Node prev = null;
        while (h != null) { Node nx = h.next; h.next = prev; prev = h; h = nx; }
        return prev;
    }

    static boolean isPalindrome(Node head) {
        if (head == null || head.next == null) return true;
        Node slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) {   // first middle
            slow = slow.next;
            fast = fast.next.next;
        }
        Node second = reverse(slow.next);
        boolean ok = true;
        for (Node p = head, q = second; q != null; p = p.next, q = q.next)
            if (p.val != q.val) { ok = false; break; }
        slow.next = reverse(second);      // put the list back
        return ok;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(isPalindrome(build(a)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Only pointers change, and they are restored.', gain: 'No copy of the list.' },
    ],
    edgeCases: ['Empty and one-node lists are palindromes.', 'Odd length: the middle node needs no partner.', 'Restore the list if others still use it.'],
    related: ['a2z-middle-of-ll', 'a2z-reverse-ll', 'a2z-valid-palindrome', '/t/linked-list'],
    viz: 'reverse',
  },
  {
    id: 'a2z-odd-even-ll',
    gist: 'Rearrange a singly linked list so all nodes at odd positions (1st, 3rd, …) come first, followed by the nodes at even positions, each group keeping its original order. Positions count nodes, not values. Here the program reads n and the values and prints the new list.',
    example: '1 2 3 4 5 → 1 3 5 2 4. 2 1 3 5 6 4 7 → 2 3 6 7 1 5 4.',
    intuition: 'Build two chains while walking once: odd takes every other node starting at the head, even takes every other node starting at the second. Each step, odd.next skips over the even node, and even.next skips over the next odd node. At the end, hang the even chain after the last odd node.',
    pattern: { name: 'Split into two chains, then join', signals: ['Regroup nodes by position', 'In place, one pass'] },
    dryRun: {
      input: '5\n1 2 3 4 5',
      steps: [
        { note: 'odd = 1, even = 2, evenHead = 2.', state: 'odd 1 | even 2' },
        { note: '1.next = 3, odd = 3; 2.next = 4, even = 4.', state: 'odd 1 3 | even 2 4' },
        { note: '3.next = 5, odd = 5; 4.next = null, even = null.', state: 'odd 1 3 5 | even 2 4' },
        { note: 'Join: 5.next = evenHead.', state: '1 3 5 2 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect values, write them back', idea: 'Copy odd-position values then even-position values into a list, then overwrite the nodes.', code: java`
List<Integer> v = new ArrayList<>();
for (Node p = head; p != null; p = p.next == null ? null : p.next.next) v.add(p.val);
for (Node p = head == null ? null : head.next; p != null; p = p.next == null ? null : p.next.next) v.add(p.val);
int i = 0; for (Node p = head; p != null; p = p.next) p.val = v.get(i++);`, tc: 'O(n)', sc: 'O(n)', why: 'Extra list, and it moves values rather than nodes.' },
      { level: 'optimal', name: 'Two chains in one pass', idea: 'Relink odd and even nodes, then join.', code: prog(HEAD, SNODE, java`
    static Node oddEven(Node head) {
        if (head == null || head.next == null) return head;
        Node odd = head, even = head.next, evenHead = even;
        while (even != null && even.next != null) {
            odd.next = even.next;  odd = odd.next;    // next odd node
            even.next = odd.next;  even = even.next;  // next even node
        }
        odd.next = evenHead;
        return head;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(show(oddEven(build(a))));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each node is relinked once.', gain: 'No copy.' },
    ],
    edgeCases: ['Fewer than 3 nodes: unchanged.', 'Positions, not values, decide odd or even.', 'Save evenHead before the loop; it is needed at the end.'],
    related: ['a2z-sort-012-ll', 'a2z-reverse-ll', '/t/linked-list'],
  },
];
