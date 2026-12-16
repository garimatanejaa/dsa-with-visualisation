# DryRun · DSA in Java, visualised

A fast static site for interview prep in Java. Every topic has:

- **Concept**: the one idea, when to reach for it, patterns to spot, a Java template, common mistakes.
- **Visualise**: a step-by-step dry run you can play, pause, step and scrub, with the matching Java line highlighted. Type your own input or hit Random.
- **Problems**: classic interview problems solved **brute force → better → optimal**, each with time and space complexity and why.

Plus a cheat sheet: constraints → expected complexity, problem signals → pattern, and Java collection costs.

## Topics (roadmap order)

Arrays & hashing · Two pointers · Sliding window · Binary search · Sorting · Linked list · Stacks & queues · Recursion & backtracking · Trees · Heaps · Graphs · Greedy · Dynamic programming

13 visualisers: Kadane, trapping rain water, sliding window, binary search, sorting (bubble / insertion / merge / quick), linked list reversal, monotonic stack, N-Queens, tree traversals (in / pre / post / level), min-heap, graph BFS / DFS / Dijkstra, LCS table, activity selection.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run check    # runs every visualiser on default and random inputs and renders every page
```

## Deploy

Import the repo at [vercel.com/new](https://vercel.com/new). Vite is detected automatically; `vercel.json` adds the SPA rewrite so deep links like `/t/graphs` work.

## Add a topic or problem

- Content lives in `src/content/*.ts` (one `Topic` object per topic; see `src/lib/types.ts`).
- Visualisers live in `src/viz/*.tsx`. A visualiser's `generate()` returns frames (`line`, `msg`, `vars`, state) and `Render` draws one frame. Mark Java lines with `//#name` and use `marked()` to get line numbers.
