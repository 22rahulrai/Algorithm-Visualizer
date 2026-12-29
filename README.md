# Algorithm Visualizer

Enter your own numbers and step through an algorithm one move at a time. Every step says what happened and why.

## Run it

```
npm install
npm run dev
```

`npm test` checks the algorithms, `npm run lint` checks the code, and `npm run build` makes the site in `dist/`.

## What is in it

53 topics. They cover every topic area on VisuAlgo.

| Group | Topics |
| --- | --- |
| Sorting | Bubble, selection, insertion, merge, quick, random quick, heap, counting, radix |
| Searching | Linear, binary, cycle finding |
| Linear structures | Array, bitmask, stack, queue, deque, linked list, doubly linked list |
| Trees | BST insert, search and delete, four traversals, AVL |
| Heaps, hashing and sets | Heap, build a heap, hash table (four methods), union-find |
| Range queries | Fenwick tree, segment tree |
| Recursion | Recursion tree, plain and with memoization |
| Graphs | BFS, DFS, storage, topological sort, bipartite check, bridges, strongly connected parts, matching |
| Weighted graphs | Dijkstra, Bellman-Ford, Kruskal, Prim, maximum flow |
| Strings | Suffix array, suffix tree |
| Geometry | Polygon area, point in polygon, convex hull |
| Hard problems | Vertex cover, Steiner tree, travelling salesperson, reductions |

- **Real code.** Every topic has C++, Java, Python and C#, and the lines for the current step are highlighted.
- **Your own input.** Paste numbers in almost any form: `5, 3, 8`, `[5, 3, 8]` or `5 3 8`. Mistakes are explained.
- **Share a link.** Copy link saves the topic, the input and the current step in the address. No server or login is needed. The site must be online for the link to work on another computer.
- **Step both ways.** Play, pause, go back, or drag the slider. Keys: Space, left arrow, right arrow.
- **Quiz me.** The animation pauses and asks what happens next.
- **Compare two sorts.** Both run on the same numbers, with real comparison counts for arrays of up to 1,000 values.

## How it works

Each algorithm runs once and records a list of frames (`src/algorithms/tracer.js`). A frame holds the picture, the pseudocode line, the note and sometimes a question. The player only moves through that list, which is why going back is easy.

```
src/algorithms/   the algorithms, and index.js, which lists every topic
src/code/         the C++, Java, Python and C# samples
src/components/   the page: Lesson, Compare, Board (drawing), InputForm, Controls
src/lib/          input checking, share links, playback
tests/            tests, run with Node's built-in test runner
```

To add a sorting or searching topic, write a `run(t, input)` function and a `code` list, then add an entry to `src/algorithms/index.js` or `moreTopics.js`. The form, the link, the player and the quiz work without more code.

Add a sample with the same id to each file in `src/code/`. A line that ends in `//@3` (`#@3` in Python) lights up together with line 3 of the pseudocode, counted from 0. The marker is not shown to students. The tests fail if a sample is missing.

## Font

Atkinson Hyperlegible, by the Braille Institute, under the SIL Open Font License (`public/fonts/OFL.txt`).
