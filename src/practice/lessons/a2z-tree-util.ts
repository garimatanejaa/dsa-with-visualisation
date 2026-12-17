import { java } from '../../content/util';

/** Node class and a level-order builder ("N" marks an empty child), shared by the tree lessons. */
export const TREE = java`
    static class Node {
        int val;
        Node left, right;
        Node(int v) { val = v; }
    }

    // level order, N for an empty child: "1 2 3 N 4"
    static Node build(String line) {
        String[] t = line.trim().split("\\s+");
        if (t[0].isEmpty() || t[0].equals("N")) return null;
        Node root = new Node(Integer.parseInt(t[0]));
        ArrayDeque<Node> q = new ArrayDeque<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty() && i < t.length) {
            Node cur = q.poll();
            if (i < t.length && !t[i].equals("N")) { cur.left = new Node(Integer.parseInt(t[i])); q.add(cur.left); }
            i++;
            if (i < t.length && !t[i].equals("N")) { cur.right = new Node(Integer.parseInt(t[i])); q.add(cur.right); }
            i++;
        }
        return root;
    }`;

export const TREE_FORMAT = 'The tree comes on one line in level order, with N for an empty child (for example 1 2 3 N 4).';
