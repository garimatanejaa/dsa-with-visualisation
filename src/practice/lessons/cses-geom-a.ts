import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static long nextLong() throws IOException {
        int b = in.read();
        while (b != '-' && (b < '0' || b > '9')) b = in.read();
        boolean neg = b == '-';
        if (neg) b = in.read();
        long r = 0;
        while (b >= '0' && b <= '9') { r = r * 10 + (b - '0'); b = in.read(); }
        return neg ? -r : r;
    }`;

const CROSS = java`
    // > 0: c is left of a→b, < 0: right, 0: on the line
    static long cross(long ax, long ay, long bx, long by, long cx, long cy) {
        return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    }`;

export const GEOM_A: Lesson[] = [
  {
    id: 'cses-2189',
    gist: 'For each query, say whether point p3 is LEFT of, RIGHT of, or on (TOUCH) the directed line from p1 to p2.',
    example: 'Line (1,1)→(5,3): point (2,3) is LEFT, (4,1) is RIGHT, (3,2) is TOUCH.',
    intuition:
      'The cross product of the vectors p1→p2 and p1→p3 is the signed area of the parallelogram they span. Its sign says which way you turn from the first vector to the second: positive means counter-clockwise (p3 is on the left), negative means clockwise (right), zero means the three points are on one line. It uses only multiplication and subtraction, so with integer input there is no rounding at all.',
    pattern: { name: 'Orientation by cross product', signals: ['Left / right / on-line questions', 'Integer coordinates: avoid slopes and floating point', 'The base of almost every geometry algorithm'] },
    dryRun: {
      input: 'p1 = (1,1), p2 = (5,3), p3 = (2,3)',
      steps: [
        { note: 'Vectors: p1→p2 = (4, 2), p1→p3 = (1, 2).', state: '(4,2), (1,2)' },
        { note: 'Cross = 4·2 − 2·1.', state: '6' },
        { note: 'Positive, so p3 is on the left.', state: 'LEFT' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Slope comparison with doubles',
        idea: 'Compute the line’s y at x3 and compare with y3.',
        code: java`
double yLine = y1 + (double) (y2 - y1) * (x3 - x1) / (x2 - x1);   // breaks on vertical lines
String ans = y3 > yLine ? "LEFT" : y3 < yLine ? "RIGHT" : "TOUCH";`,
        tc: 'O(1) per query',
        sc: 'O(1)',
        why: 'Fails for vertical lines, flips meaning when x2 < x1, and rounding breaks TOUCH for coordinates near 10^9.',
      },
      {
        level: 'better',
        name: 'Cross product with BigInteger',
        idea: 'Exact, but slower than needed.',
        code: java`
BigInteger c = dx1.multiply(dy2).subtract(dy1.multiply(dx2));`,
        tc: 'O(1) per query, heavy constant',
        sc: 'O(1)',
        why: 'Values fit in long anyway.',
        gain: 'Exact and direction-aware.',
      },
      {
        level: 'optimal',
        name: 'Cross product in long',
        idea: 'Each product is at most (2·10^9)² = 4·10^18, so the difference fits in a 64-bit long.',
        code: java`
import java.io.*;

public class Main {
${READER}
${CROSS}

    public static void main(String[] args) throws IOException {
        int t = (int) nextLong();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long x1 = nextLong(), y1 = nextLong(), x2 = nextLong(), y2 = nextLong(), x3 = nextLong(), y3 = nextLong();
            long c = cross(x1, y1, x2, y2, x3, y3);
            sb.append(c > 0 ? "LEFT" : c < 0 ? "RIGHT" : "TOUCH").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(1) per query',
        sc: 'O(1)',
        why: 'Two multiplications and a sign check.',
        gain: 'Exact, handles every direction, no special cases.',
      },
    ],
    edgeCases: ['Vertical and horizontal lines', 'p3 equal to p1 or p2 → TOUCH', 'p3 on the line but outside the segment is still TOUCH'],
    related: ['cses-2190', 'cses-2195', 'cses-2192'],
  },
  {
    id: 'cses-2190',
    gist: 'For each pair of segments, say YES if they share at least one point (crossing, touching or overlapping) and NO otherwise.',
    example: 'Segments (1,1)–(5,3) and (3,2)–(7,4) lie on one line and overlap → YES.',
    intuition:
      'Two segments cross properly when each one’s endpoints lie on opposite sides of the other’s line: both pairs of cross products have opposite signs. If they do not cross properly they can still meet at an endpoint, which happens exactly when some endpoint is on the other segment (cross product 0 and inside its bounding box). Those two checks together cover everything, including collinear overlaps.',
    pattern: { name: 'Orientation tests + on-segment checks', signals: ['Do two segments touch?', 'Need exact answers with touching counted', 'Collinear cases are the trap'] },
    dryRun: {
      input: 'A = (1,1)–(5,3), B = (2,3)–(4,1)',
      steps: [
        { note: 'Relative to A: (2,3) gives +6, (4,1) gives −6.', state: 'opposite sides' },
        { note: 'Relative to B: (1,1) and (5,3) also land on opposite sides.', state: 'opposite sides' },
        { note: 'Both pairs straddle.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Solve the line equations in doubles',
        idea: 'Intersect the two lines and check the parameters lie in [0, 1].',
        code: java`
double den = dx1 * dy2 - dy1 * dx2;
// parallel lines and rounding need separate, error-prone handling`,
        tc: 'O(1)',
        sc: 'O(1)',
        why: 'Parallel and collinear cases plus rounding make it unreliable.',
      },
      {
        level: 'better',
        name: 'Exact fractions',
        idea: 'Same parametric solve with exact rationals (BigInteger numerators and denominators).',
        code: java`
// t = num1 / den, u = num2 / den compared with 0 and 1 by cross-multiplying`,
        tc: 'O(1), heavy constant',
        sc: 'O(1)',
        why: 'Correct but clumsy; collinear overlap still needs its own code.',
        gain: 'Exact.',
      },
      {
        level: 'optimal',
        name: 'Four orientations + endpoint-on-segment',
        idea: 'YES if (d1·d2 < 0 and d3·d4 < 0) or any endpoint lies on the other segment. Compare signs, not the product, to avoid overflow.',
        code: java`
import java.io.*;

public class Main {
${READER}
${CROSS}

    static boolean onSeg(long ax, long ay, long bx, long by, long px, long py) {
        return cross(ax, ay, bx, by, px, py) == 0
            && Math.min(ax, bx) <= px && px <= Math.max(ax, bx)
            && Math.min(ay, by) <= py && py <= Math.max(ay, by);
    }

    public static void main(String[] args) throws IOException {
        int t = (int) nextLong();
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long x1 = nextLong(), y1 = nextLong(), x2 = nextLong(), y2 = nextLong();
            long x3 = nextLong(), y3 = nextLong(), x4 = nextLong(), y4 = nextLong();
            int d1 = Long.signum(cross(x1, y1, x2, y2, x3, y3)), d2 = Long.signum(cross(x1, y1, x2, y2, x4, y4));
            int d3 = Long.signum(cross(x3, y3, x4, y4, x1, y1)), d4 = Long.signum(cross(x3, y3, x4, y4, x2, y2));
            boolean yes = (d1 * d2 < 0 && d3 * d4 < 0)
                || onSeg(x1, y1, x2, y2, x3, y3) || onSeg(x1, y1, x2, y2, x4, y4)
                || onSeg(x3, y3, x4, y4, x1, y1) || onSeg(x3, y3, x4, y4, x2, y2);
            sb.append(yes ? "YES" : "NO").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(1) per query',
        sc: 'O(1)',
        why: 'A handful of cross products per query.',
        gain: 'One rule set covers proper crossings, touching ends and overlaps.',
      },
    ],
    edgeCases: ['Collinear but separate → NO', 'Collinear and overlapping → YES', 'Touching at one endpoint → YES', 'Multiplying two cross products can overflow; use signs'],
    related: ['cses-2189', 'cses-2192', 'cses-1740'],
  },
  {
    id: 'cses-2191',
    gist: 'Given the vertices of a simple polygon in order (n ≤ 1000), print twice its area.',
    example: '(1,1), (4,2), (3,5), (1,4) → 16.',
    intuition:
      'Walk around the polygon and, for each edge, take the signed area of the triangle it makes with the origin (half the cross product of the two endpoints). Triangles outside the polygon are counted once forward and once backward and cancel; what remains is exactly the polygon’s area, positive or negative depending on the walking direction. This is the shoelace formula, and doubling it keeps everything in integers.',
    pattern: { name: 'Shoelace formula', signals: ['Area of a polygon from its vertex list', 'Integer coordinates: output twice the area', 'Signed area also tells the orientation'] },
    dryRun: {
      input: '(1,1), (4,2), (3,5), (1,4)',
      steps: [
        { note: 'Edge terms x_i·y_{i+1} − x_{i+1}·y_i.', state: '1·2 − 4·1 = −2' },
        { note: 'Next edges.', state: '4·5 − 3·2 = 14, 3·4 − 1·5 = 7' },
        { note: 'Closing edge (1,4)→(1,1).', state: '1·1 − 1·4 = −3' },
        { note: 'Sum and take the absolute value.', state: '|−2 + 14 + 7 − 3| = 16' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count unit squares',
        idea: 'Test every grid cell inside the bounding box.',
        code: java`
// for each unit cell in the bounding box: inside? add its covered part`,
        tc: 'O(area)',
        sc: 'O(1)',
        why: 'The area can be 4·10^18, and partly covered cells are hard.',
      },
      {
        level: 'better',
        name: 'Triangulate from vertex 0',
        idea: 'Add signed triangle areas (v0, vi, vi+1).',
        code: java`
for (int i = 1; i + 1 < n; i++) s += cross(x[0], y[0], x[i], y[i], x[i + 1], y[i + 1]);`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Already optimal in time; signed areas make it work for non-convex polygons too.',
        gain: 'Same idea as shoelace with a vertex instead of the origin.',
      },
      {
        level: 'optimal',
        name: 'Shoelace in long',
        idea: 'Sum x_i·y_{i+1} − x_{i+1}·y_i. The true total fits in a long, so even if a partial sum wraps around, the final value is right.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long[] x = new long[n], y = new long[n];
        for (int i = 0; i < n; i++) { x[i] = nextLong(); y[i] = nextLong(); }
        long s = 0;
        for (int i = 0; i < n; i++) {
            int j = (i + 1) % n;
            s += x[i] * y[j] - x[j] * y[i];
        }
        System.out.println(Math.abs(s));
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One pass over the edges.',
        gain: 'No origin choice, no triangles, no fractions.',
      },
    ],
    edgeCases: ['Clockwise input gives a negative sum: take the absolute value', 'Twice the area is at most 8·10^18, which fits', 'Non-convex polygons work unchanged'],
    related: ['cses-2193', 'cses-2192', 'cses-1741'],
  },
  {
    id: 'cses-2192',
    gist: 'For a simple polygon and up to 1000 query points, say whether each point is INSIDE, OUTSIDE or on the BOUNDARY.',
    example: 'For the quadrilateral (1,1), (4,2), (3,5), (1,4): (2,3) is inside, (3,1) outside, (1,3) on the boundary.',
    intuition:
      'First check every edge for “point on segment”; that settles BOUNDARY exactly. Otherwise shoot a ray to the right and count how many edges it crosses: an odd count means inside. Vertices and horizontal edges on the ray are the classic trap; the fix is a half-open rule: an edge counts only if one endpoint is strictly above the point and the other is at or below. Which side of the point the crossing happens on is decided by a cross product, so no division is needed.',
    pattern: { name: 'Ray casting with a half-open rule', signals: ['Point inside a (possibly non-convex) polygon', 'Integer coordinates and exact answers', 'Boundary must be reported separately'] },
    dryRun: {
      input: 'polygon (1,1), (4,2), (3,5), (1,4); point (2,3)',
      steps: [
        { note: 'No edge contains (2,3).', state: 'not boundary' },
        { note: 'Edge (4,2)→(3,5) spans y = 3 and its crossing is to the right of x = 2.', state: 'count 1' },
        { note: 'Edge (1,4)→(1,1) spans y = 3 but crosses at x = 1, to the left.', state: 'not counted' },
        { note: 'Odd count.', state: 'INSIDE' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Angle sum in doubles',
        idea: 'Add the angles subtended by each edge; about 2π means inside.',
        code: java`
double sum = 0;
for (edge) sum += Math.atan2(cross, dot);   // inside if |sum| ≈ 2π`,
        tc: 'O(n) per point',
        sc: 'O(1)',
        why: 'Slow trig and unreliable near the boundary.',
      },
      {
        level: 'better',
        name: 'Ray casting with doubles',
        idea: 'Compute each crossing x with a division.',
        code: java`
double xi = ax + (double) (py - ay) * (bx - ax) / (by - ay);`,
        tc: 'O(n) per point',
        sc: 'O(1)',
        why: 'Rounding at 10^9 can flip answers; vertex hits need care.',
        gain: 'Linear and simple.',
      },
      {
        level: 'optimal',
        name: 'Exact ray casting',
        idea: 'Boundary by onSeg. Then for edges with (ay > py) != (by > py): the crossing is right of p when cross(a, b, p) has the same sign as (by − ay).',
        code: java`
import java.io.*;

public class Main {
${READER}
${CROSS}

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong(), m = (int) nextLong();
        long[] x = new long[n], y = new long[n];
        for (int i = 0; i < n; i++) { x[i] = nextLong(); y[i] = nextLong(); }
        StringBuilder sb = new StringBuilder();
        for (int q = 0; q < m; q++) {
            long px = nextLong(), py = nextLong();
            boolean boundary = false, inside = false;
            for (int i = 0; i < n && !boundary; i++) {
                int j = (i + 1) % n;
                long c = cross(x[i], y[i], x[j], y[j], px, py);
                if (c == 0 && Math.min(x[i], x[j]) <= px && px <= Math.max(x[i], x[j])
                        && Math.min(y[i], y[j]) <= py && py <= Math.max(y[i], y[j])) boundary = true;
                else if ((y[i] > py) != (y[j] > py)) {
                    if ((c > 0) == (y[j] > y[i])) inside = !inside;   // crossing lies to the right
                }
            }
            sb.append(boundary ? "BOUNDARY" : inside ? "INSIDE" : "OUTSIDE").append('\n');
        }
        System.out.print(sb);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n)',
        why: '10^6 edge checks in total.',
        gain: 'Exact, and the half-open rule counts a vertex on the ray exactly once.',
      },
    ],
    edgeCases: ['Point equal to a vertex → BOUNDARY', 'Ray passing through a vertex or along a horizontal edge', 'Non-convex polygons with many crossings'],
    related: ['cses-2191', 'cses-2193', 'cses-2190'],
  },
  {
    id: 'cses-2193',
    gist: 'Count the lattice points strictly inside a simple polygon (n ≤ 10^5, coordinates up to 10^9) and the lattice points on its boundary.',
    example: '(1,1), (5,3), (3,5), (1,4) → 6 inside, 8 on the boundary.',
    intuition:
      'Checking points one by one is impossible because the polygon can hold 10^18 of them. Two facts finish it. An edge from (x1, y1) to (x2, y2) passes through gcd(|dx|, |dy|) lattice points if you count one endpoint, so the boundary is a sum of gcds. Pick’s theorem then ties the three counts together: area = inside + boundary/2 − 1. With twice the area A2 from the shoelace formula, inside = (A2 − boundary + 2) / 2.',
    pattern: { name: 'Pick’s theorem + gcd on edges', signals: ['Lattice polygon (integer vertices)', 'Count integer points inside / on the edge', 'Too many points to test individually'] },
    dryRun: {
      input: '(1,1), (5,3), (3,5), (1,4)',
      steps: [
        { note: 'Shoelace terms: −2, 16, 7, −3.', state: 'A2 = 18' },
        { note: 'gcds of edges: (4,2)→2, (2,2)→2, (2,1)→1, (0,3)→3.', state: 'boundary = 8' },
        { note: 'Pick: inside = (18 − 8 + 2) / 2.', state: '6 inside, 8 boundary' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Test every point in the bounding box',
        idea: 'Run point-in-polygon on each integer point.',
        code: java`
for (long X = minX; X <= maxX; X++) for (long Y = minY; Y <= maxY; Y++) classify(X, Y);`,
        tc: 'O(area · n)',
        sc: 'O(n)',
        why: 'Impossible for big coordinates.',
      },
      {
        level: 'better',
        name: 'Scan columns',
        idea: 'For each integer x, find where the polygon is cut and count points in those ranges.',
        code: java`
// for each x: intersect all edges with the vertical line, sort, add ranges`,
        tc: 'O(width · n)',
        sc: 'O(n)',
        why: 'Width can be 2·10^9.',
        gain: 'Avoids testing points one by one.',
      },
      {
        level: 'optimal',
        name: 'Shoelace + gcd + Pick',
        idea: 'A2 = |Σ cross|, B = Σ gcd(|dx|, |dy|), I = (A2 − B + 2) / 2.',
        code: java`
import java.io.*;

public class Main {
${READER}

    static long gcd(long a, long b) { while (b != 0) { long t = a % b; a = b; b = t; } return a; }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long[] x = new long[n], y = new long[n];
        for (int i = 0; i < n; i++) { x[i] = nextLong(); y[i] = nextLong(); }
        long a2 = 0, b = 0;
        for (int i = 0; i < n; i++) {
            int j = (i + 1) % n;
            a2 += x[i] * y[j] - x[j] * y[i];
            b += gcd(Math.abs(x[j] - x[i]), Math.abs(y[j] - y[i]));
        }
        a2 = Math.abs(a2);
        System.out.println((a2 - b + 2) / 2 + " " + b);
    }
}`,
        tc: 'O(n log C)',
        sc: 'O(n)',
        why: 'One gcd per edge.',
        gain: 'Never looks at individual lattice points.',
      },
    ],
    edgeCases: ['Axis-parallel edges: gcd(d, 0) = d', 'A2 near 8·10^18 still fits in long', 'Only valid for simple polygons with integer vertices'],
    related: ['cses-2191', 'cses-2192', 'cses-1081'],
  },
  {
    id: 'cses-2194',
    gist: 'Among n ≤ 2·10^5 distinct points, find the smallest squared distance between two of them.',
    example: '(2,1), (4,4), (1,2), (6,3) → 2 (between (2,1) and (1,2)).',
    intuition:
      'Split the points by x into a left and right half and solve each half. The answer is either inside one half (call the best so far d) or a pair that crosses the middle line. A crossing pair must lie within √d of that line, and inside that strip, sorted by y, each point only needs to be compared with the few points just above it whose y-difference is below √d: a packing argument shows there are at most a constant number. Merging the halves by y as in merge sort keeps the strip sorted for free.',
    pattern: { name: 'Divide and conquer: closest pair', signals: ['Closest pair among many points', 'O(n²) too slow', 'Strip around the dividing line with a constant number of checks'] },
    dryRun: {
      input: '(1,2), (2,1), (4,4), (6,3) sorted by x',
      steps: [
        { note: 'Left half {(1,2), (2,1)} → 2. Right half {(4,4), (6,3)} → 5.', state: 'd = 2' },
        { note: 'Middle line x = 4. Strip keeps points with (x − 4)² < 2.', state: '(4,4) only' },
        { note: 'No pair in the strip.', state: 'answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'All pairs',
        idea: 'Compare every pair.',
        code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) best = Math.min(best, d2(i, j));`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: '2·10^10 pairs.',
      },
      {
        level: 'better',
        name: 'Sort by x and stop early',
        idea: 'Only compare with following points while (dx)² < best.',
        code: java`
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n && sq(x[j] - x[i]) < best; j++) best = Math.min(best, d2(i, j));`,
        tc: 'O(n²) worst case (all points on one vertical line)',
        sc: 'O(n)',
        why: 'Fast on random data, slow on adversarial data.',
        gain: 'Introduces the “only points within √best matter” idea.',
      },
      {
        level: 'optimal',
        name: 'Divide and conquer with merge by y',
        idea: 'Recurse on halves, merge by y, then scan the strip comparing each point with earlier strip points while the y-gap squared is below best.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    static long[] X, Y, tx, ty, sx, sy;
    static long best = Long.MAX_VALUE;

    static void upd(long ax, long ay, long bx, long by) {
        long dx = ax - bx, dy = ay - by, d = dx * dx + dy * dy;
        if (d < best) best = d;
    }

    static void rec(int l, int r) {                      // [l, r), sorted by x on entry, by y on exit
        if (r - l <= 3) {
            for (int i = l; i < r; i++) for (int j = i + 1; j < r; j++) upd(X[i], Y[i], X[j], Y[j]);
            for (int i = l + 1; i < r; i++)              // insertion sort by y
                for (int j = i; j > l && Y[j - 1] > Y[j]; j--) {
                    long t = Y[j]; Y[j] = Y[j - 1]; Y[j - 1] = t;
                    t = X[j]; X[j] = X[j - 1]; X[j - 1] = t;
                }
            return;
        }
        int m = (l + r) >>> 1;
        long midX = X[m];
        rec(l, m);
        rec(m, r);
        int i = l, j = m, k = l;
        while (i < m || j < r) {
            if (j >= r || (i < m && Y[i] <= Y[j])) { tx[k] = X[i]; ty[k++] = Y[i++]; }
            else { tx[k] = X[j]; ty[k++] = Y[j++]; }
        }
        System.arraycopy(tx, l, X, l, r - l);
        System.arraycopy(ty, l, Y, l, r - l);
        int cnt = 0;
        for (int p = l; p < r; p++) {
            long dx = X[p] - midX;
            if (dx * dx >= best) continue;
            for (int q = cnt - 1; q >= 0; q--) {
                long dy = Y[p] - sy[q];
                if (dy * dy >= best) break;
                upd(X[p], Y[p], sx[q], sy[q]);
            }
            sx[cnt] = X[p]; sy[cnt++] = Y[p];
        }
    }

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long[][] p = new long[n][2];
        for (int i = 0; i < n; i++) { p[i][0] = nextLong(); p[i][1] = nextLong(); }
        Arrays.sort(p, (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        X = new long[n]; Y = new long[n]; tx = new long[n]; ty = new long[n]; sx = new long[n]; sy = new long[n];
        for (int i = 0; i < n; i++) { X[i] = p[i][0]; Y[i] = p[i][1]; }
        rec(0, n);
        System.out.println(best);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Each level does linear work; the strip check is constant per point.',
        gain: 'Worst-case safe, unlike the early-stop sweep.',
      },
    ],
    edgeCases: ['All points on one vertical line', 'Two points only', 'Squared distances up to 8·10^18 still fit in long'],
    related: ['cses-2195', 'cses-3410', 'cses-2189'],
  },
  {
    id: 'cses-2195',
    gist: 'Given n ≤ 2·10^5 distinct points, print every point on the boundary of their convex hull, including points in the middle of hull edges.',
    example: 'From (2,1), (2,5), (3,3), (4,3), (4,4), (6,3) the hull points are (2,1), (2,5), (4,4), (6,3); (4,4) sits on the edge from (2,5) to (6,3).',
    intuition:
      'Sort the points by x (then y) and build the bottom chain from left to right: when adding a point, remove the previous point while the last turn would be clockwise, because then that previous point is inside. Do the same from right to left for the top chain. Popping only on strict clockwise turns (cross < 0) keeps points that sit on a straight edge, which this problem wants. Points that appear in both chains are marked once.',
    pattern: { name: 'Monotone chain (Andrew’s algorithm)', signals: ['Convex hull of many points', 'Sort once, then a stack', 'Collinear points kept or dropped by the pop rule'] },
    dryRun: {
      input: 'sorted: (2,1), (2,5), (3,3), (4,3), (4,4), (6,3)',
      steps: [
        { note: 'Lower chain: (2,1), (2,5) then (3,3) makes a clockwise turn → pop (2,5).', state: '(2,1), (3,3)' },
        { note: '(4,3) pops (3,3); (4,4) is pushed; (6,3) pops (4,4) and (4,3).', state: '(2,1), (6,3)' },
        { note: 'Upper chain from the right: (6,3), (4,4), (2,5) are on one line and stay; (2,1) closes.', state: '(6,3), (4,4), (2,5), (2,1)' },
        { note: 'Union of both chains.', state: '4 points' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Test every pair as an edge',
        idea: 'A pair is a hull edge if all other points are on one side; then collect points on those edges.',
        code: java`
for (i) for (j) if (allOnOneSide(i, j)) markPointsOnSegment(i, j);`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'Hopeless for 2·10^5.',
      },
      {
        level: 'better',
        name: 'Gift wrapping (Jarvis march)',
        idea: 'Start at the leftmost point and repeatedly pick the most clockwise next point.',
        code: java`
do { next = mostClockwiseFrom(cur); cur = next; } while (cur != start);`,
        tc: 'O(n · h)',
        sc: 'O(n)',
        why: 'h can be large (points on a curve), and collinear points need extra care.',
        gain: 'Simple when the hull is small.',
      },
      {
        level: 'optimal',
        name: 'Monotone chain keeping collinear points',
        idea: 'Sort; build lower and upper chains with “pop while cross < 0”; mark indices from both chains and print them in sorted order.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}
${CROSS}

    public static void main(String[] args) throws IOException {
        int n = (int) nextLong();
        long[][] p = new long[n][2];
        for (int i = 0; i < n; i++) { p[i][0] = nextLong(); p[i][1] = nextLong(); }
        Arrays.sort(p, (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        boolean[] on = new boolean[n];
        int[] st = new int[n];
        for (int pass = 0; pass < 2; pass++) {
            int top = 0;
            for (int t = 0; t < n; t++) {
                int i = pass == 0 ? t : n - 1 - t;
                while (top >= 2 && cross(p[st[top - 2]][0], p[st[top - 2]][1], p[st[top - 1]][0], p[st[top - 1]][1], p[i][0], p[i][1]) < 0) top--;
                st[top++] = i;
            }
            for (int t = 0; t < top; t++) on[st[t]] = true;
        }
        StringBuilder sb = new StringBuilder();
        int k = 0;
        for (int i = 0; i < n; i++) if (on[i]) { k++; sb.append(p[i][0]).append(' ').append(p[i][1]).append('\n'); }
        System.out.print(k + "\n" + sb);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates; each point is pushed and popped at most once per chain.',
        gain: 'One comparison sign decides whether collinear points stay.',
      },
    ],
    edgeCases: ['Several points with the same x on the left or right side', 'Points along a hull edge must be printed', 'Pop on cross < 0 only; cross ≤ 0 would drop edge points'],
    related: ['cses-2189', 'cses-2194', 'cses-2191'],
  },
];
