import { java } from '../../content/util';

/** Fast integer reader (handles negatives) for the graph lessons. */
export const READ = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int ni() throws IOException {
        int r = 0, b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return neg ? -r : r;
    }`;

/** Reads m undirected edges on vertices 0..n-1 into sorted adjacency arrays. */
export const UNDIRECTED = java`
    static int[][] readUndirected(int n, int m) throws IOException {
        int[] eu = new int[m], ev = new int[m], deg = new int[n];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); deg[eu[i]]++; deg[ev[i]]++; }
        int[][] adj = new int[n][];
        for (int v = 0; v < n; v++) adj[v] = new int[deg[v]];
        int[] fill = new int[n];
        for (int i = 0; i < m; i++) { adj[eu[i]][fill[eu[i]]++] = ev[i]; adj[ev[i]][fill[ev[i]]++] = eu[i]; }
        for (int[] a : adj) Arrays.sort(a);             // smaller neighbours first
        return adj;
    }`;

export const GRAPH_FORMAT = 'The first line holds n and m: n vertices numbered 0 to n − 1 and m undirected edges, one “u v” pair per line after that.';

/** Reads m directed edges u v (u → v) into adjacency arrays plus in-degrees. */
export const DIRECTED = java`
    static int[] indeg;

    static int[][] readDirected(int n, int m) throws IOException {
        int[] eu = new int[m], ev = new int[m], deg = new int[n];
        indeg = new int[n];
        for (int i = 0; i < m; i++) { eu[i] = ni(); ev[i] = ni(); deg[eu[i]]++; indeg[ev[i]]++; }
        int[][] adj = new int[n][];
        for (int v = 0; v < n; v++) adj[v] = new int[deg[v]];
        int[] fill = new int[n];
        for (int i = 0; i < m; i++) adj[eu[i]][fill[eu[i]]++] = ev[i];
        return adj;
    }`;

export const DIGRAPH_FORMAT = 'The first line holds n and m: n vertices numbered 0 to n − 1 and m directed edges, one “u v” line each for an edge from u to v.';
