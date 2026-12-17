import type { PracticeItem } from './types';

/**
 * CSES Problem Set, read from https://cses.fi/problemset/ on 2026-12-16.
 * Format: "# Section" lines, then "taskId|Title|our own one-line summary".
 * An empty summary means we haven't written one yet; open the problem for the statement.
 */
const RAW = `
# Introductory Problems
1068|Weird Algorithm|Simulate the 3n+1 sequence until it reaches 1.
1083|Missing Number|Find the one number missing from 1..n (sum or XOR).
1069|Repetitions|Longest run of one repeated character in a DNA string.
1094|Increasing Array|Fewest unit increases to make an array non-decreasing.
1070|Permutations|Build a permutation with no two adjacent values differing by 1.
1071|Number Spiral|Value at row y, column x of an infinite number spiral, in O(1).
1072|Two Knights|Count ways to place two non-attacking knights on k×k boards.
1092|Two Sets|Split 1..n into two sets with equal sums, or say it's impossible.
1617|Bit Strings|Count bit strings of length n, modulo 1e9+7.
1618|Trailing Zeros|Count trailing zeros of n! by counting factors of 5.
1754|Coin Piles|Decide if two piles can be emptied by removing 1 and 2 coins at a time.
1755|Palindrome Reorder|Rearrange letters into a palindrome if possible.
2205|Gray Code|List all n-bit strings so neighbours differ in one bit.
2165|Tower of Hanoi|Print the minimum moves for the Tower of Hanoi.
1622|Creating Strings|Generate all distinct permutations of a string in sorted order.
1623|Apple Division|Split apples into two groups with the smallest weight difference (subsets).
1624|Chessboard and Queens|Count 8-queen placements on a board with blocked squares.
3399|Raab Game I|Build two card orders that give each player a set number of wins.
3419|Mex Grid Construction|Fill a grid where each cell is the smallest number missing from its row and column so far.
3217|Knight Moves Grid|Minimum knight moves from the corner to every square (BFS).
3311|Grid Coloring I|Recolour every cell so it changes and no two neighbours match.
2431|Digit Queries|Find the k-th digit of the string 123456789101112...
1743|String Reorder|Lexicographically smallest rearrangement with no equal neighbours.
1625|Grid Path Description|Count 7×7 grid paths matching a pattern with wildcards (pruned backtracking).
# Sorting and Searching
1621|Distinct Numbers|Count distinct values in an array.
1084|Apartments|Match applicants to apartments within a size tolerance (greedy, two pointers).
1090|Ferris Wheel|Fewest gondolas holding at most two children under a weight limit.
1091|Concert Tickets|For each customer, sell the priciest ticket under their limit (multiset).
1619|Restaurant Customers|Maximum number of customers present at once (sweep line).
1629|Movie Festival|Most non-overlapping movies you can watch (sort by end).
1640|Sum of Two Values|Find two positions whose values sum to x.
1643|Maximum Subarray Sum|Largest sum of a contiguous subarray (Kadane).
1074|Stick Lengths|Cheapest cost to make all sticks equal length (median).
2183|Missing Coin Sum|Smallest sum that can't be formed from the coins.
2216|Collecting Numbers|Rounds needed to collect 1..n in order scanning left to right.
2217|Collecting Numbers II|Same count as above under swap updates.
1141|Playlist|Longest stretch of songs with no repeat (sliding window).
1073|Towers|Fewest towers when each cube goes on a strictly larger top cube.
1163|Traffic Lights|Longest unlit segment after each light is added (ordered set).
3420|Distinct Values Subarrays|Count subarrays where all values are distinct.
3421|Distinct Values Subsequences|Count subsequences where all values are distinct.
2162|Josephus Problem I|Removal order when every second child is removed from a circle.
2163|Josephus Problem II|Removal order when every k-th child is removed (order statistics).
2168|Nested Ranges Check|For each range, does it contain another, and is it contained by one?
2169|Nested Ranges Count|For each range, how many it contains and how many contain it.
1164|Room Allocation|Fewest hotel rooms for given stays and which room each guest gets.
1620|Factory Machines|Least time for machines to make t products (binary search on time).
1630|Tasks and Deadlines|Order tasks to maximise total reward (shortest first).
1631|Reading Books|Least time for two readers to read every book.
1641|Sum of Three Values|Find three positions whose values sum to x.
1642|Sum of Four Values|Find four positions whose values sum to x.
1645|Nearest Smaller Values|For each position, nearest smaller value to its left (monotonic stack).
1660|Subarray Sums I|Count subarrays with sum x, all values positive (two pointers).
1661|Subarray Sums II|Count subarrays with sum x, values may be negative (prefix sums + map).
1662|Subarray Divisibility|Count subarrays whose sum is divisible by n.
2428|Distinct Values Subarrays II|Count subarrays with at most k distinct values.
1085|Array Division|Split into k parts minimising the largest part sum (binary search).
1632|Movie Festival II|Most movies k club members can watch in total.
1644|Maximum Subarray Sum II|Best subarray sum with length between a and b.
# Dynamic Programming
1633|Dice Combinations|Ways to make sum n by throwing dice.
1634|Minimizing Coins|Fewest coins to reach a sum.
1635|Coin Combinations I|Ordered ways to reach a sum with coins.
1636|Coin Combinations II|Unordered ways to reach a sum with coins.
1637|Removing Digits|Fewest steps to reach 0 by subtracting one of the number's digits.
1638|Grid Paths I|Paths from top-left to bottom-right avoiding traps.
1158|Book Shop|0/1 knapsack: most pages within a budget.
1746|Array Description|Fill unknowns so neighbours differ by at most 1; count ways.
2413|Counting Towers|Ways to build a 2×n tower from blocks.
1639|Edit Distance|Minimum edits to turn one string into another.
3403|Longest Common Subsequence|Find and print a longest common subsequence of two arrays.
1744|Rectangle Cutting|Fewest cuts to split a rectangle into squares.
3359|Minimal Grid Path|Lexicographically smallest string along a right/down grid path.
1745|Money Sums|All sums that can be formed with the coins (subset sum).
1097|Removal Game|Two players take from either end; maximise the first player's score.
1093|Two Sets II|Ways to split 1..n into two equal-sum sets.
3314|Mountain Range|
1145|Increasing Subsequence|Length of the longest increasing subsequence (O(n log n)).
1140|Projects|Pick non-overlapping projects for maximum reward (DP + binary search).
1653|Elevator Rides|Fewest elevator rides for everyone (bitmask DP).
2181|Counting Tilings|Ways to tile an n×m grid with dominoes (broken-profile DP).
2220|Counting Numbers|Count numbers in a range with no two equal adjacent digits (digit DP).
1748|Increasing Subsequence II|Count increasing subsequences (Fenwick tree).
# Graph Algorithms
1192|Counting Rooms|Count connected regions of floor in a grid map.
1193|Labyrinth|Shortest path in a grid maze, and print it (BFS).
1666|Building Roads|Fewest new roads to connect every city.
1667|Message Route|Shortest route between two computers (BFS).
1668|Building Teams|Split pupils into two teams with no friends together (bipartite check).
1669|Round Trip|Find any cycle in an undirected graph.
1194|Monsters|Escape a grid before monsters reach you (multi-source BFS).
1671|Shortest Routes I|Shortest distances from city 1 (Dijkstra).
1672|Shortest Routes II|All-pairs shortest distances (Floyd-Warshall).
1673|High Score|Longest path with possible positive cycles (Bellman-Ford).
1195|Flight Discount|Cheapest route with one ticket at half price (Dijkstra on states).
1197|Cycle Finding|Find a negative cycle if one exists.
1196|Flight Routes|k cheapest route prices from 1 to n.
1678|Round Trip II|Find any cycle in a directed graph.
1679|Course Schedule|Order courses respecting prerequisites (topological sort).
1680|Longest Flight Route|Longest path in a DAG and print it.
1681|Game Routes|Count paths in a DAG.
1202|Investigation|Cheapest price, number of cheapest routes, min and max flights.
1750|Planets Queries I|Where you land after k teleports (binary lifting).
1160|Planets Queries II|Fewest teleports between two planets in a functional graph.
1751|Planets Cycles|For each planet, teleports until a repeat.
1675|Road Reparation|Cheapest way to connect all cities (minimum spanning tree).
1676|Road Construction|Number and largest size of components after each road (DSU).
1682|Flight Routes Check|Can every city reach every other? (strong connectivity).
1683|Planets and Kingdoms|Label strongly connected components.
1684|Giant Pizza|Satisfy everyone's two wishes (2-SAT).
1686|Coin Collector|Most coins collectable on a path (SCC condensation + DAG DP).
1691|Mail Delivery|Route using every street once (Euler circuit).
1692|De Bruijn Sequence|Shortest string containing every n-bit string.
1693|Teleporters Path|Directed path using every teleporter once (Euler path).
1690|Hamiltonian Flights|Count routes visiting every city once (bitmask DP).
1689|Knight's Tour|Knight visits every square once (Warnsdorff's rule).
1694|Download Speed|Maximum flow from server to computer.
1695|Police Chase|Fewest streets to cut to separate two places (min cut).
1696|School Dance|Most boy-girl dance pairs (bipartite matching).
1711|Distinct Routes|Most edge-disjoint routes and print them.
# Range Queries
1646|Static Range Sum Queries|Range sums on a fixed array (prefix sums).
1647|Static Range Minimum Queries|Range minimum on a fixed array (sparse table).
1648|Dynamic Range Sum Queries|Range sums with point updates (Fenwick or segment tree).
1649|Dynamic Range Minimum Queries|Range minimum with point updates (segment tree).
1650|Range Xor Queries|XOR of a range (prefix XOR).
1651|Range Update Queries|Add to a range, read a single value (difference array + Fenwick).
1652|Forest Queries|Count trees in sub-rectangles (2D prefix sums).
1143|Hotel Queries|Assign each group to the first hotel with enough rooms (segment tree descent).
1749|List Removals|Remove the k-th remaining element repeatedly (order statistics).
1144|Salary Queries|Count salaries in a range with updates (compression + Fenwick).
2166|Prefix Sum Queries|Max prefix sum of a range with updates (segment tree).
2206|Pizzeria Queries|Cheapest pizza including travel cost, with price updates.
3304|Visible Buildings Queries|Count buildings visible from the left inside a range (next greater + binary lifting).
3163|Range Interval Queries|Count positions in a range whose value lies in [c, d] (offline sweep + Fenwick).
1190|Subarray Sum Queries|Max subarray sum of the whole array after each update.
3226|Subarray Sum Queries II|Maximum subarray sum inside a range (segment tree with 4-value merge).
1734|Distinct Values Queries|Number of distinct values in a range (offline + Fenwick).
3356|Distinct Values Queries II|Check whether a range has all distinct values, with updates (next occurrence + range min).
2416|Increasing Array Queries|Cost to make a range non-decreasing, many queries.
1664|Movie Festival Queries|Most movies watchable inside a time window (binary lifting).
1739|Forest Queries II|Sub-rectangle counts with toggles (2D Fenwick).
1735|Range Updates and Sums|Range add, range assign and range sum (lazy segment tree).
1736|Polynomial Queries|Add 1,2,3,... over a range; range sums (lazy segment tree).
1737|Range Queries and Copies|Updates and sums on copies of the array (persistent segment tree).
2184|Missing Coin Sum Queries|Smallest unmakeable sum for a range of coins.
# Tree Algorithms
1674|Subordinates|Size of each employee's subtree.
1130|Tree Matching|Maximum matching in a tree (tree DP).
1131|Tree Diameter|Longest path in a tree (two BFS or DP).
1132|Tree Distances I|Farthest node from every node.
1133|Tree Distances II|Sum of distances from every node (rerooting).
1687|Company Queries I|k-th boss of an employee (binary lifting).
1688|Company Queries II|Lowest common boss of two employees (LCA).
1135|Distance Queries|Distance between two nodes (LCA).
1136|Counting Paths|How many given paths pass through each node.
1137|Subtree Queries|Subtree sums with value updates (Euler tour + Fenwick).
1138|Path Queries|Root-to-node sums with updates.
2134|Path Queries II|Max value on a path with updates (heavy-light decomposition).
1139|Distinct Colors|Number of distinct colours in each subtree (small-to-large).
2079|Finding a Centroid|Find a node whose removal leaves no part larger than n/2.
2080|Fixed-Length Paths I|Count paths of exactly k edges (centroid decomposition).
2081|Fixed-Length Paths II|Count paths with length between k1 and k2.
# Mathematics
2164|Josephus Queries|k-th removed child in the Josephus game, answered fast.
1095|Exponentiation|a^b mod 1e9+7 (fast power).
1712|Exponentiation II|a^(b^c) mod p using Fermat's little theorem.
1713|Counting Divisors|Number of divisors of each x.
1081|Common Divisors|Largest gcd of any two numbers in an array.
1082|Sum of Divisors|Sum of σ(i) for i up to n (divisor blocks).
2182|Divisor Analysis|Count, sum and product of divisors from a prime factorisation.
2185|Prime Multiples|Numbers up to n divisible by at least one given prime (inclusion-exclusion).
2417|Counting Coprime Pairs|Count coprime pairs in an array (Möbius).
3396|Next Prime|Smallest prime above n, up to 10^12 (Miller–Rabin).
1079|Binomial Coefficients|nCk mod p for many queries (factorials + inverses).
1715|Creating Strings II|Distinct permutations of a string, counted mod p.
1716|Distributing Apples|Ways to give m apples to n children (stars and bars).
1717|Christmas Party|Count derangements.
3397|Permutation Order|k-th permutation and the rank of a permutation (factorial digits).
3398|Permutation Rounds|Rounds until a permutation returns: LCM of cycle lengths.
2064|Bracket Sequences I|Count valid bracket sequences of length n (Catalan).
2187|Bracket Sequences II|Count completions of a given bracket prefix.
2209|Counting Necklaces|Distinct necklaces up to rotation (Burnside).
2210|Counting Grids|Distinct coloured grids up to rotation (Burnside).
1722|Fibonacci Numbers|n-th Fibonacci mod p for huge n (matrix power).
1096|Throwing Dice|Ways to reach sum n with dice for huge n (matrix power).
1723|Graph Paths I|Paths of exactly k edges between two nodes (matrix power).
1724|Graph Paths II|Shortest path using exactly k edges (min-plus matrix power).
3154|System of Linear Equations|Solve equations modulo a prime with Gaussian elimination.
3355|Sum of Four Squares|Write n as four squares using a two-square table.
3406|Triangle Number Sums|Fewest triangle numbers summing to n: 1, 2 or 3.
1725|Dice Probability|Probability the dice sum lands in a range.
1726|Moving Robots|Expected number of empty squares after robots move randomly.
1727|Candy Lottery|Expected maximum of n random draws.
1728|Inversion Probability|Expected inversions when each value is random in a range.
1729|Stick Game|Winning and losing positions for a take-away game.
1730|Nim Game I|Who wins classic Nim (XOR of heaps).
1098|Nim Game II|Nim where you take 1 to 3 sticks (heaps mod 4).
1099|Stair Game|Staircase Nim (XOR of odd stairs).
2207|Grundy's Game|Split a heap into two unequal heaps; who wins (Grundy values).
2208|Another Game|Game on heaps where you take one from any subset.
# String Algorithms
1731|Word Combinations|Ways to build a string from dictionary words (trie + DP).
1753|String Matching|Count occurrences of a pattern (KMP or Z-function).
1732|Finding Borders|All lengths where prefix equals suffix.
1733|Finding Periods|All period lengths of a string.
1110|Minimal Rotation|Lexicographically smallest rotation (Booth's algorithm).
1111|Longest Palindrome|Longest palindromic substring (Manacher).
3138|All Palindromes|Longest palindrome ending at every position.
1112|Required Substring|Count strings of length n containing a pattern (KMP automaton DP).
2420|Palindrome Queries|Palindrome checks on ranges with updates (hashing + Fenwick).
2102|Finding Patterns|Does each pattern appear in the text? (Aho-Corasick or suffix array).
2103|Counting Patterns|How often each pattern appears.
2104|Pattern Positions|First position of each pattern.
2105|Distinct Substrings|Number of distinct substrings (suffix array + LCP).
1149|Distinct Subsequences|Number of distinct subsequences.
2106|Repeating Substring|Longest substring that appears twice.
2107|String Functions|Compute the Z-function and prefix function.
3225|Inverse Suffix Array|
1113|String Transform|Undo the Burrows-Wheeler transform.
2108|Substring Order I|k-th smallest distinct substring.
2109|Substring Order II|k-th smallest substring counting repeats.
2110|Substring Distribution|Count distinct substrings of every length.
# Geometry
2189|Point Location Test|Is a point left of, right of or on a line? (cross product).
2190|Line Segment Intersection|Do two segments intersect?
2191|Polygon Area|Area of a polygon (shoelace formula).
2192|Point in Polygon|Inside, outside or on the boundary?
2193|Polygon Lattice Points|Lattice points inside and on a polygon (Pick's theorem).
2194|Minimum Euclidean Distance|Closest pair of points.
2195|Convex Hull|Points on the convex hull (monotone chain).
3410|Maximum Manhattan Distances|
3411|All Manhattan Distances|
1740|Intersection Points|Intersections of horizontal and vertical segments (sweep + Fenwick).
3427|Line Segments Trace I|
3428|Line Segments Trace II|
3429|Lines and Queries I|
3430|Lines and Queries II|
1741|Area of Rectangles|Total area covered by rectangles (sweep + segment tree).
1742|Robot Path|First time a robot's path crosses itself.
# Advanced Techniques
1628|Meet in the Middle|Count subsets with sum x when n ≤ 40.
2136|Hamming Distance|Smallest Hamming distance between any two bit strings (bitsets).
3360|Corner Subgrid Check|
2137|Corner Subgrid Count|Count subgrids with all four corners black (bitsets).
2138|Reachable Nodes|Number of reachable nodes from each node in a DAG (bitsets).
2143|Reachability Queries|Can a reach b in a directed graph? (SCC + bitsets).
2072|Cut and Paste|Move substrings around (implicit treap).
2073|Substring Reversals|Reverse substrings (implicit treap).
2074|Reversals and Sums|Reverse ranges and sum ranges (implicit treap).
2076|Necessary Roads|Bridges in a graph.
2077|Necessary Cities|Articulation points in a graph.
2078|Eulerian Subgraphs|Count edge subsets where every degree is even.
2084|Monster Game I|Minimise total cost over levels (convex hull trick).
2085|Monster Game II|Same, without monotone slopes (Li Chao tree).
2086|Subarray Squares|Split into k parts minimising sum of squares (divide and conquer DP).
2087|Houses and Schools|Place k schools minimising walking cost.
2088|Knuth Division|Cheapest way to split an array (Knuth optimisation).
2111|Apples and Bananas|Count weight combinations (FFT).
2112|One Bit Positions|For each distance, count pairs of 1 bits (FFT).
2113|Signal Processing|Sliding dot products (FFT).
2101|New Roads Queries|Earliest day two cities become connected.
2133|Dynamic Connectivity|Components after adding and removing edges (offline DSU).
2121|Parcel Delivery|Cheapest way to send k parcels (min-cost flow).
2129|Task Assignment|Cheapest worker-task assignment (Hungarian or min-cost flow).
2130|Distinct Routes II|Cheapest set of k edge-disjoint routes.
# Sliding Window Problems
3220|Sliding Window Sum|Sum of every window of size k.
3221|Sliding Window Minimum|Minimum of every window (monotonic deque).
3426|Sliding Window Xor|XOR of every window of size k.
3405|Sliding Window Or|OR of every window of size k.
3222|Sliding Window Distinct Values|Distinct values in every window.
3224|Sliding Window Mode|Most frequent value in every window.
3219|Sliding Window Mex|Smallest missing value in every window.
1076|Sliding Window Median|Median of every window (two heaps or ordered sets).
1077|Sliding Window Cost|Cost to make every window equal (median + sums).
3223|Sliding Window Inversions|Inversions in every window (Fenwick).
3227|Sliding Window Advertisement|
# Interactive Problems
3112|Hidden Integer|Guess a hidden number by asking comparisons (binary search).
3139|Hidden Permutation|
3305|K-th Highest Score|
3228|Permuted Binary Strings|
3273|Colored Chairs|
3140|Inversion Sorting|
# Bitwise Operations
1146|Counting Bits|Total 1 bits in all numbers from 1 to n.
1655|Maximum Xor Subarray|Largest XOR of a subarray (binary trie on prefix XORs).
3191|Maximum Xor Subset|Largest XOR of any subset (linear basis).
3211|Number of Subset Xors|Number of distinct subset XOR values.
3192|K Subset Xors|
3233|All Subarray Xors|
2419|Xor Pyramid Peak|
3194|Xor Pyramid Diagonal|
3195|Xor Pyramid Row|
1654|SOS Bit Problem|For each x, count y that are subsets, supersets or overlap (SOS DP).
3141|And Subset Count|
# Construction Problems
2214|Inverse Inversions|Build a permutation with exactly k inversions.
2215|Monotone Subsequences|Build a permutation whose longest increasing subsequence is exactly k.
3422|Third Permutation|
3423|Permutation Prime Sums|
1697|Chess Tournament|Schedule games to match given numbers of games per player.
3424|Distinct Sums Grid|
2423|Filling Trominos|Tile a grid with L-trominoes.
2418|Grid Path Construction|Build a Hamiltonian path between two given cells.
# Advanced Graph Problems
3303|Nearest Shops|
1134|Prüfer Code|Rebuild a tree from its Prüfer code.
1702|Tree Traversals|Get the postorder from preorder and inorder.
1757|Course Schedule II|Lexicographically smallest valid course order.
1756|Acyclic Graph Edges|Orient undirected edges so the graph has no cycle.
2177|Strongly Connected Edges|Orient edges so the graph is strongly connected.
2179|Even Outdegree Edges|Orient edges so every out-degree is even.
1707|Graph Girth|Length of the shortest cycle.
3357|Fixed Length Walk Queries|
3111|Transfer Speeds Sum|
3407|MST Edge Check|
3408|MST Edge Set Check|
3409|MST Edge Cost|
1677|Network Breakdown|Components after removing edges one by one (reverse + DSU).
3114|Tree Coin Collecting I|
3149|Tree Coin Collecting II|
1700|Tree Isomorphism I|Are two rooted trees the same shape?
1701|Tree Isomorphism II|Are two unrooted trees the same shape?
1699|Flight Route Requests|Fewest one-way flights to satisfy connection requests.
1703|Critical Cities|Cities every route from 1 to n must pass through.
1203|Visiting Cities|Cities on every shortest route from 1 to n.
3308|Graph Coloring|
3158|Bus Companies|
3358|Split into Two Paths|
1704|Network Renovation|Fewest new links so the network survives any single failure.
1705|Forbidden Cities|Can you go from a to b avoiding city c?
1752|Creating Offices|Most offices with pairwise distance at least d in a tree.
1685|New Flight Routes|Fewest new flights to make a graph strongly connected.
# Counting Problems
3413|Filled Subgrid Count I|
3414|Filled Subgrid Count II|
3415|All Letter Subgrid Count I|
3416|All Letter Subgrid Count II|
3417|Border Subgrid Count I|
3418|Border Subgrid Count II|
3400|Raab Game II|
1080|Empty String|Ways to delete a string by removing equal adjacent pairs (interval DP).
2229|Permutation Inversions|Count permutations with exactly k inversions.
2176|Counting Bishops|Ways to place k non-attacking bishops.
2228|Counting Sequences|Sequences of length n using all of k values.
1078|Grid Paths II|Grid paths avoiding some cells, large grid (combinatorics + DP).
1075|Counting Permutations|Permutations with no adjacent values differing by 1.
2429|Grid Completion|
2421|Counting Reorders|Reorderings of a string with no equal neighbours.
3232|Tournament Graph Distribution|
3157|Collecting Numbers Distribution|
2415|Functional Graph Distribution|
# Additional Problems I
1087|Shortest Subsequence|Shortest DNA string that is not a subsequence.
3150|Distinct Values Sum|
3190|Distinct Values Splits|
1670|Swap Game|Fewest swaps to sort a 3×3 grid (BFS over states).
3175|Beautiful Permutation II|
2422|Multiplication Table|Median of an n×n multiplication table (binary search).
3151|Bubble Sort Rounds I|
3152|Bubble Sort Rounds II|
3306|Nearest Campsites I|
3307|Nearest Campsites II|
1142|Advertisement|Largest rectangle under a histogram.
2186|Special Substrings|Substrings where every letter appears equally often.
3169|Counting LCM Arrays|
3193|Square Subsets|
3294|Subarray Sum Constraints|
3213|Water Containers Moves|
3214|Water Containers Queries|
2425|Stack Weights|
3301|Maximum Average Subarrays|
3302|Subsets with Fixed Average|
3361|Two Array Average|
1747|Pyramid Array|Fewest adjacent swaps to make the array rise then fall.
3404|Permutation Subsequence|
1188|Bit Inversions|Longest run of equal bits after each flip.
1086|Writing Numbers|Largest n you can write with k copies of each digit.
2427|Letter Pair Move Game|
1147|Maximum Building I|Largest empty rectangle in a grid.
1162|Sorting Methods|Minimum operations for four ways of sorting a permutation.
1191|Cyclic Array|Fewest parts to split a circular array with sum limit.
2414|List of Sums|Recover numbers from all their pairwise sums.
# Additional Problems II
3215|Bouncing Ball Steps|
3216|Bouncing Ball Cycle|
3218|Knight Moves Queries|
3108|K Subset Sums I|
3109|K Subset Sums II|
2132|Increasing Array II|Cheapest unit changes to make the array non-decreasing (slope trick).
1189|Food Division|Fewest transfers around a circle to equalise food.
1698|Swap Round Sorting|Fewest rounds of disjoint swaps to sort.
2430|Binary Subsequences|Shortest bit string with exactly n distinct subsequences.
1706|School Excursion|Which group sizes can go on the trip (subset sum with bitsets).
1709|Coin Grid|Fewest row or column moves to clear all coins (König's theorem).
3312|Grid Coloring II|
2426|Programmers and Artists|Pick programmers and artists for maximum skill.
2174|Removing Digits II|Fewest digit-subtraction steps to reach 0 for huge n.
2180|Coin Arrangement|Fewest moves to put exactly one coin in each cell of a 2×n grid.
3159|Replace with Difference|
2432|Grid Puzzle I|Fill a grid matching row and column counts.
2131|Grid Puzzle II|Maximise reward while matching row and column counts (flow).
2115|Bit Substrings|Number of substrings with each count of 1 bits (FFT).
2075|Reversal Sorting|Sort by reversing ranges (implicit treap).
1159|Book Shop II|Bounded knapsack with copies of each book.
3161|GCD Subsets|
3402|Minimum Cost Pairs|
3425|Same Sum Subsets|
1157|Mex Grid Queries|
1148|Maximum Building II|Count empty rectangles of every size.
1161|Stick Divisions|Cheapest way to cut a stick (reverse Huffman).
3401|Stick Difference|
1665|Coding Company|Ways to split people into teams with limited skill spread.
2402|Two Stacks Sorting|Sort using two stacks, or say it's impossible.
`;

const SECTION: Record<string, { topic?: string; tags: string[] }> = {
  'Introductory Problems': { tags: ['math', 'implementation'] },
  'Sorting and Searching': { topic: 'sorting', tags: ['sorting', 'binary search', 'two pointers'] },
  'Dynamic Programming': { topic: 'dynamic-programming', tags: ['dp'] },
  'Graph Algorithms': { topic: 'graphs', tags: ['graphs'] },
  'Range Queries': { tags: ['segment tree', 'fenwick', 'prefix sums'] },
  'Tree Algorithms': { topic: 'trees', tags: ['trees'] },
  Mathematics: { tags: ['math', 'number theory', 'combinatorics'] },
  'String Algorithms': { tags: ['strings', 'hashing'] },
  Geometry: { tags: ['geometry'] },
  'Advanced Techniques': { tags: ['advanced'] },
  'Sliding Window Problems': { topic: 'sliding-window', tags: ['sliding window'] },
  'Interactive Problems': { tags: ['interactive', 'binary search'] },
  'Bitwise Operations': { tags: ['bit manipulation'] },
  'Construction Problems': { tags: ['constructive'] },
  'Advanced Graph Problems': { topic: 'graphs', tags: ['graphs', 'advanced'] },
  'Counting Problems': { tags: ['combinatorics', 'dp'] },
  'Additional Problems I': { tags: ['mixed'] },
  'Additional Problems II': { tags: ['mixed'] },
};

function parse(): PracticeItem[] {
  const out: PracticeItem[] = [];
  let section = '';
  for (const raw of RAW.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('# ')) {
      section = line.slice(2);
      continue;
    }
    const [id, title, summary] = line.split('|');
    const meta = SECTION[section] ?? { tags: [] };
    out.push({
      id: `cses-${id}`,
      title,
      url: `https://cses.fi/problemset/task/${id}`,
      platform: 'CSES',
      sources: ['cses'],
      group: section,
      topic: meta.topic,
      tags: meta.tags,
      summary: summary || undefined,
    });
  }
  return out;
}

export const CSES: PracticeItem[] = parse();
