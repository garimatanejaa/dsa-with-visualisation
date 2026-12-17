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

const DNODE = java`
    static class Node {
        int val; Node prev, next;
        Node(int v) { val = v; }
    }

    static Node build(int[] a) {                 // array -> doubly linked list
        Node head = null, tail = null;
        for (int v : a) {
            Node x = new Node(v);
            if (head == null) head = x; else { tail.next = x; x.prev = tail; }
            tail = x;
        }
        return head;
    }

    // forward line, then backward line (proves the prev links are right)
    static void show(Node h) {
        StringBuilder f = new StringBuilder(), b = new StringBuilder();
        Node last = null;
        for (Node p = h; p != null; p = p.next) { f.append(f.length() > 0 ? " " : "").append(p.val); last = p; }
        for (Node p = last; p != null; p = p.prev) b.append(b.length() > 0 ? " " : "").append(p.val);
        System.out.println(f);
        System.out.println(b);
    }`;

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String line = br.readLine();
        StringTokenizer st = new StringTokenizer(line == null ? "" : line);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

export const A2Z_LL_A: Lesson[] = [
  {
    id: 'a2z-delete-node',
    gist: 'You are given only a node of a singly linked list (not the head) and must delete it. It is never the tail. Here the program reads n, the distinct values, and the value of the node to delete, and prints the list afterwards.',
    example: '4 5 1 9, delete 5 → 4 1 9.',
    intuition: 'Without the head you cannot reach the previous node, so you cannot unlink this one. Instead, make this node become its successor: copy the next node’s value into it and skip the next node. The list now looks as if the given node was removed.',
    pattern: { name: 'Copy the next node, then skip it', signals: ['No access to the previous node', 'Node is guaranteed not to be the tail'] },
    dryRun: {
      input: '4\n4 5 1 9\n5',
      steps: [
        { note: 'Node holds 5; next holds 1.', state: '4 → 5 → 1 → 9' },
        { note: 'Copy 1 into it and link past the old 1.', state: '4 → 1 → 9' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Shift every later value left', idea: 'Copy each next value back one node, then drop the last node.', code: java`
while (node.next.next != null) { node.val = node.next.val; node = node.next; } node.val = node.next.val; node.next = null;`, tc: 'O(n)', sc: 'O(1)', why: 'Touches every later node.' },
      { level: 'optimal', name: 'Copy one value, skip one node', idea: 'node.val = node.next.val; node.next = node.next.next.', code: prog(HEAD, SNODE, java`
    static void deleteNode(Node node) {
        node.val = node.next.val;       // become the next node
        node.next = node.next.next;     // and drop the duplicate
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        int target = Integer.parseInt(br.readLine().trim());
        Node head = build(a), node = head;
        while (node.val != target) node = node.next;   // the judge hands you this node
        deleteNode(node);
        System.out.println(show(head));
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'Two assignments.', gain: 'Constant time.' },
    ],
    edgeCases: ['Does not work for the tail: there is no next node to copy.', 'Other references to the deleted node’s successor now point to a detached node.'],
    related: ['a2z-insert-node-ll', 'a2z-ll-length-search', '/t/linked-list'],
    viz: 'reverse',
  },
  {
    id: 'a2z-insert-node-ll',
    gist: 'Insert a value into a singly linked list so that it ends up at position p (0 is the new head, n is after the tail). Here the program reads n, the values, then “p v”, and prints the list.',
    example: '1 2 3 with p = 1, v = 9 → 1 9 2 3.',
    intuition: 'To insert at position p, walk to the node at position p − 1 and splice: new.next = prev.next, then prev.next = new. A dummy node in front of the head makes p = 0 the same as every other case.',
    pattern: { name: 'Dummy head + splice', signals: ['Insert or delete near the head', 'Avoid special cases'] },
    dryRun: {
      input: '3\n1 2 3\n1 9',
      steps: [
        { note: 'dummy → 1 → 2 → 3. Walk 1 step from dummy: prev = 1.', state: '' },
        { note: '9.next = 2; 1.next = 9.', state: '1 → 9 → 2 → 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rebuild through an array', idea: 'Copy to a list, insert there, rebuild the linked list.', code: java`
List<Integer> l = toList(head); l.add(p, v); head = build(l);`, tc: 'O(n)', sc: 'O(n)', why: 'Throws away the point of a linked list.' },
      { level: 'optimal', name: 'Walk p steps from a dummy and splice', idea: 'Two pointer changes.', code: prog(HEAD, SNODE, java`
    static Node insert(Node head, int p, int v) {
        Node dummy = new Node(0); dummy.next = head;
        Node prev = dummy;
        for (int i = 0; i < p; i++) prev = prev.next;   // node before position p
        Node x = new Node(v);
        x.next = prev.next;                              // order matters
        prev.next = x;
        return dummy.next;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        st = new StringTokenizer(br.readLine());
        int p = Integer.parseInt(st.nextToken()), v = Integer.parseInt(st.nextToken());
        System.out.println(show(insert(build(a), p, v)));
    }
}`), tc: 'O(p)', sc: 'O(1)', why: 'Only walks as far as the position.', gain: 'O(1) at the head.' },
    ],
    edgeCases: ['Empty list with p = 0.', 'p = n appends at the tail.', 'Set x.next before prev.next, or the rest of the list is lost.'],
    related: ['a2z-delete-node', 'a2z-dll-insert-delete', '/t/linked-list'],
    viz: 'reverse',
  },
  {
    id: 'a2z-ll-length-search',
    gist: 'Find the length of a singly linked list and whether it contains x. Here the program reads n, the values, then x, and prints “length 1” or “length 0”.',
    example: '1 2 3 4, x = 3 → 4 1.',
    intuition: 'A linked list has no index, so both questions are a walk from the head following next pointers: count the steps, and compare each value with x on the way.',
    pattern: { name: 'Traversal', signals: ['Visit every node once'] },
    dryRun: {
      input: '4\n1 2 3 4\n3',
      steps: [
        { note: 'Visit 1, 2, 3 (match), 4, then null.', state: '4 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursive walk', idea: 'length(h) = 1 + length(h.next).', code: java`
static int len(Node h) { return h == null ? 0 : 1 + len(h.next); }`, tc: 'O(n)', sc: 'O(n) stack', why: 'Deep recursion can overflow the stack on long lists.' },
      { level: 'optimal', name: 'Iterative walk', idea: 'One loop counts and searches.', code: prog(HEAD, SNODE, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        int x = Integer.parseInt(br.readLine().trim());
        int len = 0, found = 0;
        for (Node p = build(a); p != null; p = p.next) {
            len++;
            if (p.val == x) found = 1;
        }
        System.out.println(len + " " + found);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, no recursion.', gain: 'No stack growth.' },
    ],
    edgeCases: ['Empty list: 0 0.', 'Stop early on a match if you only need search.'],
    related: ['a2z-linear-search', 'a2z-insert-node-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-dll-insert-delete',
    gist: 'Apply operations to a doubly linked list: “I p v” inserts v at position p, “D p” deletes the node at position p. Here the program reads n, the values, q, then q operations, and prints the list forwards and then backwards.',
    example: '1 2 3, then I 0 9, D 2 → 9 1 3 / 3 1 9.',
    intuition: 'Same as a singly linked list, but every change touches up to four pointers: the new or removed node’s prev and next, and its neighbours’ links back to it. Printing backwards from the tail is a quick check that no prev pointer was forgotten.',
    pattern: { name: 'Fix both directions', signals: ['Doubly linked list edits', 'LRU caches and deques are built on this'] },
    dryRun: {
      input: '3\n1 2 3\n2\nI 0 9\nD 2',
      steps: [
        { note: 'Insert 9 at the head: 9.next = 1, 1.prev = 9.', state: '9 ⇄ 1 ⇄ 2 ⇄ 3' },
        { note: 'Delete position 2 (value 2): 1.next = 3, 3.prev = 1.', state: '9 ⇄ 1 ⇄ 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rebuild after each change', idea: 'Convert to an array, edit, rebuild with links.', code: java`
List<Integer> l = toList(head); /* apply */ head = build(l);`, tc: 'O(n) per operation, plus copying', sc: 'O(n)', why: 'Allocates a new list each time.' },
      { level: 'optimal', name: 'Walk to the position and relink', idea: 'Update prev and next on both sides.', code: prog(HEAD, DNODE, java`
    static Node insert(Node head, int p, int v) {
        Node x = new Node(v);
        if (p == 0) { x.next = head; if (head != null) head.prev = x; return x; }
        Node prev = head;
        for (int i = 0; i < p - 1; i++) prev = prev.next;
        x.next = prev.next; x.prev = prev;
        if (prev.next != null) prev.next.prev = x;
        prev.next = x;
        return head;
    }

    static Node delete(Node head, int p) {
        Node cur = head;
        for (int i = 0; i < p; i++) cur = cur.next;
        if (cur.prev != null) cur.prev.next = cur.next; else head = cur.next;
        if (cur.next != null) cur.next.prev = cur.prev;
        return head;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        Node head = build(a);
        int q = Integer.parseInt(br.readLine().trim());
        for (int i = 0; i < q; i++) {
            st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            int p = Integer.parseInt(st.nextToken());
            if (op.equals("I")) head = insert(head, p, Integer.parseInt(st.nextToken()));
            else head = delete(head, p);
        }
        show(head);
    }
}`), tc: 'O(p) per operation', sc: 'O(1) extra', why: 'Pointer changes only.', gain: 'O(1) once you hold the node.' },
    ],
    edgeCases: ['Deleting the head or the tail.', 'Inserting into an empty list.', 'Deleting the only node leaves an empty list (two empty lines).'],
    related: ['a2z-reverse-dll', 'a2z-insert-node-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-reverse-dll',
    gist: 'Reverse a doubly linked list. Here the program reads n and the values and prints the reversed list forwards and then backwards.',
    example: '1 2 3 4 → 4 3 2 1 / 1 2 3 4.',
    intuition: 'In a doubly linked list each node already points both ways. Reversing means swapping prev and next on every node. After the swap, move to the old next (now stored in prev). The last node you touch is the new head.',
    pattern: { name: 'Swap pointers in place', signals: ['Reverse a doubly linked list'] },
    dryRun: {
      input: '3\n1 2 3',
      steps: [
        { note: 'Node 1: prev null, next 2 → prev 2, next null.', state: '' },
        { note: 'Node 2: swap. Node 3: swap; it is the new head.', state: '3 ⇄ 2 ⇄ 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Reverse the values with a stack', idea: 'Push every value, then overwrite the nodes while popping.', code: java`
Deque<Integer> s = new ArrayDeque<>(); for (Node p = head; p != null; p = p.next) s.push(p.val); for (Node p = head; p != null; p = p.next) p.val = s.pop();`, tc: 'O(n)', sc: 'O(n)', why: 'Extra memory, and it changes values instead of links.' },
      { level: 'optimal', name: 'Swap prev and next on each node', idea: 'One pass, constant memory.', code: prog(HEAD, DNODE, java`
    static Node reverse(Node head) {
        Node cur = head, last = null;
        while (cur != null) {
            Node t = cur.prev; cur.prev = cur.next; cur.next = t;   // swap the two links
            last = cur;
            cur = cur.prev;                                      // old next
        }
        return last;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        show(reverse(build(a)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each node is visited once.', gain: 'No extra memory.' },
    ],
    edgeCases: ['Empty list and one node.', 'After the swap, “next” for the loop is the old next, now stored in prev.'],
    related: ['a2z-dll-insert-delete', 'a2z-reverse-array', '/t/linked-list'],
    viz: 'reverse',
  },
];
