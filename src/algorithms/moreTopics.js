import * as arrayOps from "./arrayOps.js";
import * as bits from "./bits.js";
import * as cycle from "./cycleFinding.js";
import * as hashing from "./hashing.js";
import * as recursion from "./recursion.js";
import * as unionFind from "./unionFind.js";
import { avlCode, deleteCode, runAvl, runDelete } from "./balancedTrees.js";
import { countingCode, radixCode, runCounting, runRadix } from "./digitSorts.js";
import { code as doublyCode, dequeCode, run as runDoubly, runDeque } from "./doublyLinked.js";
import { hullCode, insideCode, polygonCode, runHull, runInside, runPolygon } from "./geometry.js";
import { bipartiteCode, bridgesCode, runBipartite, runBridges, runScc, runStore, runTopo, sccCode, storeCode, topoCode } from "./graphBasics.js";
import { coverCode, matchingCode, reductionCode, runCover, runMatching, runReduction, runSteiner, runTsp, steinerCode, tspCode } from "./hardProblems.js";
import { heapCode, heapifyCode, heapSortCode, runHeap, runHeapify, runHeapSort } from "./heaps.js";
import { randomCode, runRandom } from "./quickSort.js";
import { fenwickCode, runFenwick, runSegment, segmentCode } from "./ranges.js";
import { array, sortExamples, sortFields, sortLegend, target, tree } from "./shared.js";
import { arrayCode, runArray, runTree, treeCode } from "./suffixes.js";
import { bellmanCode, dijkstraCode, flowCode, kruskalCode, primCode, runBellman, runDijkstra, runFlow, runKruskal, runPrim } from "./weightedGraphs.js";

const ops = (initial, list) => ({ key: "ops", kind: "ops", label: "Operations", initial, ops: list });
const edges = (initial, extra) => ({ key: "edges", kind: "edges", label: "Edges", initial, ...extra });
const node = (key, label, initial) => ({ key, kind: "node", label, initial });
const number = (key, label, initial, low, high) => ({ key, kind: "number", label, initial, low, high });
const points = (initial, min, max) => ({ key: "points", kind: "points", label: "Points, as x y pairs", initial, min, max });
const word = { key: "text", kind: "text", label: "Your word", initial: "BANANA", max: 9 };
const wordExamples = ["BANANA", "MISSISSI", "ABCDE", "AAAA"].map((text) => ({ name: text, input: { text } }));
const cost = (time, space) => ({ time, space });
const WEIGHTED = "A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2, D-F:6, E-F:3";
const weighted = { weighted: true, low: 1, high: 99 };

export const moreTopics = [
  {
    id: "random-quick-sort", name: "Random quick sort", group: "Sorting", run: runRandom, code: randomCode, fields: sortFields, examples: sortExamples, legend: { ...sortLegend, key: "Pivot" },
    idea: "Quick sort, but the pivot is picked at random.",
    cost: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²), very unlikely", space: "O(log n) average" },
    remember: "No fixed input is bad for it any more. Try the already sorted example here and in plain quick sort.",
  },
  {
    id: "heap-sort", name: "Heap sort", group: "Sorting", run: runHeapSort, code: heapSortCode, fields: sortFields, examples: sortExamples, legend: { ...sortLegend, key: "Parent" },
    idea: "Turn the array into a max heap, then take out the biggest value again and again.",
    cost: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)" },
    remember: "Always O(n log n) with no extra array. See the Heap topic for the tree behind it.",
  },
  {
    id: "counting-sort", name: "Counting sort", group: "Sorting", run: runCounting, code: countingCode,
    fields: [{ ...array("4, 2, 7, 2, 9, 4, 0, 2"), label: "Your digits, 0 to 9", low: 0, high: 9 }],
    examples: [{ name: "Mixed", input: { values: "4, 2, 7, 2, 9, 4, 0, 2" } }, { name: "Many repeats", input: { values: "1, 0, 1, 1, 0, 0, 1, 0" } }],
    legend: { look: "Being read", move: "Just changed", done: "Written" },
    idea: "Count how often each value appears, then write them out in order.",
    cost: { time: "O(n + k)", space: "O(k)", k: "number of possible values" },
    remember: "Faster than any sort that compares, but only when the values come from a small range.",
  },
  {
    id: "radix-sort", name: "Radix sort", group: "Sorting", run: runRadix, code: radixCode,
    fields: [{ ...array("170, 45, 75, 90, 802, 24, 2, 66"), low: 0, high: 999 }],
    examples: [{ name: "Three digits", input: { values: "170, 45, 75, 90, 802, 24, 2, 66" } }, { name: "Two digits", input: { values: "53, 21, 89, 25, 51, 83" } }],
    legend: { look: "Being read", move: "Just added", done: "Sorted" },
    idea: "Sort by the last digit, then the next one, up to the first.",
    cost: { time: "O(d × (n + 10))", space: "O(n)", d: "number of digits" },
    remember: "It works because each pass keeps the order of equal digits.",
  },
  {
    id: "array", name: "Array operations", group: "Linear structures", ...arrayOps,
    fields: [array("12, 7, 25, 3, 18"), ops("get 2, set 0 40, insert 1 99, delete 3", { get: ["index"], set: ["index", "value"], insert: ["index", "value"], delete: ["index"] })],
    examples: [
      { name: "A bit of everything", input: { values: "12, 7, 25, 3, 18", ops: "get 2, set 0 40, insert 1 99, delete 3" } },
      { name: "Insert at the front", input: { values: "1, 2, 3, 4, 5, 6", ops: "insert 0 9" } },
      { name: "Insert at the end", input: { values: "1, 2, 3, 4, 5, 6", ops: "insert 6 9" } },
    ],
    legend: { look: "Being looked at", move: "Just changed" },
    idea: "Values side by side, each with a slot number.",
    cost: { "get or set": "O(1)", insert: "O(n)", delete: "O(n)", "add at the end": "O(1)" },
    remember: "Reading any slot is instant. Inserting near the front is slow, because everything after it moves.",
  },
  {
    id: "bitmask", name: "Bitmask", group: "Linear structures", ...bits,
    fields: [number("start", "Start value", "34", 0, 255), ops("set 3, check 5, clear 1, toggle 7, lowbit", { set: ["bit"], clear: ["bit"], toggle: ["bit"], check: ["bit"], lowbit: [] })],
    examples: [{ name: "All operations", input: { start: "34", ops: "set 3, check 5, clear 1, toggle 7, lowbit" } }, { name: "Toggle twice", input: { start: "5", ops: "toggle 1, toggle 1" } }],
    legend: { look: "Bit in question", key: "Mask", move: "Just changed" },
    idea: "Use the bits of one number as a row of switches.",
    cost: cost("O(1)", "O(1)"),
    remember: "OR turns a bit on, AND NOT turns it off, XOR flips it, AND checks it.",
  },
  {
    id: "doubly-linked-list", name: "Doubly linked list", group: "Linear structures", run: runDoubly, code: doublyCode,
    fields: [ops("addlast 7, addlast 12, addfirst 3, addlast 20, delete 12", { addfirst: ["value"], addlast: ["value"], delete: ["value"] })],
    examples: [{ name: "Delete in the middle", input: { ops: "addlast 7, addlast 12, addfirst 3, addlast 20, delete 12" } }, { name: "Delete both ends", input: { ops: "addlast 4, addlast 9, addlast 15, delete 4, delete 15" } }],
    legend: { look: "Being checked", move: "Being changed" },
    idea: "A linked list with arrows in both directions.",
    cost: { "add first": "O(1)", "add last": "O(1)", find: "O(n)", "delete a known node": "O(1)" },
    remember: "The second arrow costs memory, but you can step back and delete without searching for the node before.",
  },
  {
    id: "deque", name: "Deque", group: "Linear structures", run: runDeque, code: dequeCode,
    fields: [ops("pushback 5, pushback 8, pushfront 2, popback, pushfront 9, popfront", { pushfront: ["value"], pushback: ["value"], popfront: [], popback: [] })],
    examples: [{ name: "Both ends", input: { ops: "pushback 5, pushback 8, pushfront 2, popback, pushfront 9, popfront" } }, { name: "Used as a stack", input: { ops: "pushback 1, pushback 2, pushback 3, popback, popback" } }, { name: "Used as a queue", input: { ops: "pushback 1, pushback 2, pushback 3, popfront, popfront" } }],
    legend: { move: "Being added or removed" },
    idea: "A queue that is open at both ends.",
    cost: { "every operation": "O(1)", space: "O(n)" },
    remember: "It can act as a stack or as a queue. Try both examples.",
  },
  {
    id: "bst-delete", name: "BST: delete", group: "Trees", run: runDelete, code: deleteCode, fields: [tree("50, 30, 70, 20, 40, 60, 80, 65"), { ...target("50"), label: "Delete" }],
    examples: [
      { name: "Two children", input: { values: "50, 30, 70, 20, 40, 60, 80, 65", target: "50" } },
      { name: "One child", input: { values: "50, 30, 70, 20, 40, 60, 80, 65", target: "60" } },
      { name: "No children", input: { values: "50, 30, 70, 20, 40, 60, 80, 65", target: "20" } },
    ],
    legend: { look: "Current node", key: "To be deleted", move: "Moved" },
    idea: "Remove a value and keep the search order intact.",
    cost: { best: "O(1)", average: "O(log n)", worst: "O(n)", space: "O(1)" },
    remember: "Only the case with two children is tricky: the next bigger value takes the empty place.",
  },
  {
    id: "avl", name: "AVL tree", group: "Trees", run: runAvl, code: avlCode, fields: [tree("10, 20, 30, 40, 50, 25")],
    examples: [
      { name: "Sorted input", input: { values: "10, 20, 30, 40, 50, 60, 70" } },
      { name: "Double rotation", input: { values: "10, 20, 30, 40, 50, 25" } },
      { name: "Left, then right", input: { values: "30, 10, 20" } },
    ],
    legend: { path: "Path taken", key: "Out of balance", look: "Too tall", move: "Added or rotated" },
    idea: "A search tree that rotates itself back into balance after every insert.",
    cost: { search: "O(log n)", insert: "O(log n)", space: "O(n)" },
    remember: "Sorted input ruins a plain search tree. An AVL tree stays short.",
  },
  {
    id: "heap", name: "Heap", group: "Heaps, hashing and sets", run: runHeap, code: heapCode,
    fields: [ops("insert 20, insert 35, insert 10, insert 50, insert 40, extractmax", { insert: ["value"], extractmax: [] })],
    examples: [{ name: "Insert and extract", input: { ops: "insert 20, insert 35, insert 10, insert 50, insert 40, extractmax" } }, { name: "Climb to the top", input: { ops: "insert 10, insert 20, insert 30, insert 40, insert 50" } }],
    legend: { key: "Value being placed", look: "Compared with", move: "Just moved" },
    idea: "A tree that always keeps the biggest value at the top.",
    cost: { insert: "O(log n)", "extract max": "O(log n)", "read max": "O(1)", space: "O(n)" },
    remember: "This is how a priority queue works. It is stored in a plain array: the children of i are 2i + 1 and 2i + 2.",
  },
  {
    id: "build-heap", name: "Build a heap", group: "Heaps, hashing and sets", run: runHeapify, code: heapifyCode, fields: [{ ...array("4, 10, 3, 5, 1, 8, 12"), max: 15 }],
    examples: [{ name: "Mixed", input: { values: "4, 10, 3, 5, 1, 8, 12" } }, { name: "Sorted", input: { values: "1, 2, 3, 4, 5, 6, 7" } }, { name: "Already a heap", input: { values: "9, 7, 8, 3, 2, 5" } }],
    legend: { key: "Value being placed", look: "Bigger child", move: "Just moved", done: "Heap" },
    idea: "Turn a whole array into a heap at once.",
    cost: cost("O(n)", "O(1)"),
    remember: "Faster than inserting one by one, which takes O(n log n) in the worst case.",
  },
  {
    id: "hash-table", name: "Hash table", group: "Heaps, hashing and sets", ...hashing, sample: ({ method }) => `hash-${method}`,
    fields: [ops("insert 14, insert 25, insert 3, insert 36, find 36, delete 25, find 36", { insert: ["value"], find: ["value"], delete: ["value"] }), { key: "method", kind: "select", label: "On a collision", initial: "linear", options: hashing.methods }],
    examples: [{ name: "Collisions", input: { ops: "insert 14, insert 25, insert 3, insert 36, find 36, delete 25, find 36" } }, { name: "No collisions", input: { ops: "insert 1, insert 13, insert 25, find 13" } }, { name: "Value not there", input: { ops: "insert 5, insert 16, find 27" } }],
    legend: { look: "Being checked", move: "Just changed", done: "Found" },
    idea: "Work out from the value itself where to store it.",
    cost: { average: "O(1)", worst: "O(n)", space: "O(n)" },
    remember: "The four methods only differ in what they do when two values want the same slot. Change the method and compare.",
  },
  {
    id: "union-find", name: "Union-find", group: "Heaps, hashing and sets", ...unionFind,
    fields: [number("count", "How many", "8", 2, 10), ops("union 0 1, union 2 3, union 1 3, union 4 5, union 5 0, find 3, union 2 4", { union: ["a", "b"], find: ["a"] })],
    examples: [{ name: "Join groups", input: { count: "8", ops: "union 0 1, union 2 3, union 1 3, union 4 5, union 5 0, find 3, union 2 4" } }, { name: "Already together", input: { count: "4", ops: "union 0 1, union 1 2, union 0 2" } }],
    legend: { look: "Being checked", path: "Passed on the way", key: "Root", move: "New arrow" },
    idea: "Keep track of which things belong to the same group.",
    cost: { "union or find": "almost O(1)", space: "O(n)" },
    remember: "Two tricks make it fast: hang the shorter tree under the taller one, and shorten paths while you search. Kruskal uses it.",
  },
  {
    id: "fenwick-tree", name: "Fenwick tree", group: "Range queries", run: runFenwick, code: fenwickCode,
    fields: [{ ...array("3, 2, 5, 1, 4, 6, 2, 7"), min: 1, max: 12 }, ops("sum 7, add 3 10, sum 7", { sum: ["index"], add: ["index", "value"] })],
    examples: [{ name: "Sum, change, sum", input: { values: "3, 2, 5, 1, 4, 6, 2, 7", ops: "sum 7, add 3 10, sum 7" } }, { name: "One block is enough", input: { values: "3, 2, 5, 1, 4, 6, 2, 7", ops: "sum 8" } }],
    legend: { look: "Current block", move: "Just changed", done: "Already added" },
    idea: "Sums from the start of an array that stay quick when values change.",
    cost: { sum: "O(log n)", add: "O(log n)", space: "O(n)" },
    remember: "For slots l to r, take sum(r) minus sum(l − 1). It is also called a binary indexed tree.",
  },
  {
    id: "segment-tree", name: "Segment tree", group: "Range queries", run: runSegment, code: segmentCode,
    fields: [{ ...array("5, 8, 6, 3, 2, 7, 2, 6"), max: 10 }, ops("sum 2 6, set 3 10, sum 2 6", { sum: ["from", "to"], set: ["index", "value"] })],
    examples: [{ name: "Sum, change, sum", input: { values: "5, 8, 6, 3, 2, 7, 2, 6", ops: "sum 2 6, set 3 10, sum 2 6" } }, { name: "Whole array", input: { values: "5, 8, 6, 3", ops: "sum 0 3" } }],
    legend: { look: "Being checked", path: "Partly inside", done: "Used", move: "Just changed" },
    idea: "Answer questions about any part of an array, even while it changes.",
    cost: { query: "O(log n)", set: "O(log n)", build: "O(n)", space: "O(n)" },
    remember: "Replace the sum by a minimum or maximum and the same tree answers those questions too.",
  },
  {
    id: "recursion-tree", name: "Recursion tree", group: "Recursion", ...recursion, sample: ({ mode }) => `fib-${mode}`,
    fields: [number("n", "n", "5", 1, 6), { key: "mode", kind: "select", label: "Method", initial: "plain", options: { plain: "Plain recursion", memo: "With memoization" } }],
    examples: [{ name: "Plain", input: { n: "5", mode: "plain" } }, { name: "With memoization", input: { n: "5", mode: "memo" } }],
    legend: { look: "Current call", move: "Just returned", key: "Read from the memo", done: "Finished" },
    idea: "See every call that a recursive function makes, using Fibonacci numbers.",
    cost: { plain: "O(2ⁿ)", "with memo": "O(n)", space: "O(n)" },
    remember: "Writing down answers so you never work them out twice is the core of dynamic programming.",
  },
  {
    id: "graph-storage", name: "Storing a graph", group: "Graphs", run: runStore, code: storeCode, fields: [edges("A-B, A-C, B-C, B-D, C-E")],
    examples: [{ name: "Few edges", input: { edges: "A-B, B-C, C-D, D-E" } }, { name: "Many edges", input: { edges: "A-B, A-C, A-D, B-C, B-D, C-D" } }],
    legend: { look: "Current edge", move: "Just written" },
    idea: "The same graph as a matrix and as a list.",
    cost: { "matrix space": "O(V²)", "list space": "O(V + E)", "check an edge, matrix": "O(1)", "check an edge, list": "O(degree)" },
    remember: "Most graphs have few edges, so most programs use the list.",
  },
  {
    id: "topological-sort", name: "Topological sort", group: "Graphs", run: runTopo, code: topoCode, fields: [edges("A>B, A>C, B>D, C>D, D>E, C>F", { directed: true, label: "Arrows, first to second" })],
    examples: [{ name: "Order of courses", input: { edges: "A>B, A>C, B>D, C>D, D>E, C>F" } }, { name: "With a cycle", input: { edges: "A>B, B>C, C>D, D>B" } }],
    legend: { key: "Current node", look: "Being updated", path: "In the queue", done: "Output" },
    idea: "Put tasks in an order where nothing comes before the things it needs.",
    cost: cost("O(V + E)", "O(V)"),
    remember: "It works only without cycles, so it is also a way to find out whether there is one.",
  },
  {
    id: "bipartite", name: "Bipartite check", group: "Graphs", run: runBipartite, code: bipartiteCode, fields: [edges("A-B, B-C, C-D, D-A, D-E")],
    examples: [{ name: "Bipartite", input: { edges: "A-B, B-C, C-D, D-A, D-E" } }, { name: "Odd loop", input: { edges: "A-B, B-C, C-A, C-D" } }],
    legend: { key: "Colour 1", done: "Colour 2", look: "Edge being checked", move: "Conflict" },
    idea: "Can two colours be enough, with no edge between equal colours?",
    cost: cost("O(V + E)", "O(V)"),
    remember: "A graph is bipartite exactly when it has no loop with an odd number of edges.",
  },
  {
    id: "bridges", name: "Bridges and cut nodes", group: "Graphs", run: runBridges, code: bridgesCode, fields: [edges("A-B, B-C, C-A, C-D, D-E, E-F, F-D")],
    examples: [{ name: "One bridge", input: { edges: "A-B, B-C, C-A, C-D, D-E, E-F, F-D" } }, { name: "All bridges", input: { edges: "A-B, B-C, B-D" } }, { name: "No bridges", input: { edges: "A-B, B-C, C-D, D-A" } }],
    legend: { key: "Current node", look: "Being checked", path: "Visited", move: "Bridge or cut node" },
    idea: "Find the edges and nodes that hold a network together.",
    cost: cost("O(V + E)", "O(V)"),
    remember: "If the part behind an edge has no other way back, that edge is a bridge.",
  },
  {
    id: "scc", name: "Strongly connected parts", group: "Graphs", run: runScc, code: sccCode, fields: [edges("A>B, B>C, C>A, C>D, D>E, E>D", { directed: true, label: "Arrows, first to second" })],
    examples: [{ name: "Two groups", input: { edges: "A>B, B>C, C>A, C>D, D>E, E>D" } }, { name: "No loops", input: { edges: "A>B, B>C, A>C" } }],
    legend: { look: "Current node", path: "Visited", move: "New group", done: "Finished" },
    idea: "Split a directed graph into groups where everyone can reach everyone.",
    cost: cost("O(V + E)", "O(V + E)"),
    remember: "This is Kosaraju's method: two searches, the second one on reversed arrows.",
  },
  {
    id: "matching", name: "Bipartite matching", group: "Graphs", run: runMatching, code: matchingCode, fields: [edges("A-1, A-2, B-1, C-2, C-3, D-3", { sides: true, label: "Edges, left to right" })],
    examples: [{ name: "Someone must move", input: { edges: "A-1, A-2, B-1, C-2, C-3, D-3" } }, { name: "Everyone is paired", input: { edges: "A-1, A-2, B-1, C-3" } }],
    legend: { key: "Looking for a partner", look: "Being checked", move: "Just paired", done: "Paired" },
    idea: "Make as many pairs as possible, for example students and projects.",
    cost: cost("O(V × E)", "O(V)"),
    remember: "The trick is to ask someone who is already paired to move.",
  },
  {
    id: "dijkstra", name: "Dijkstra", group: "Weighted graphs", run: runDijkstra, code: dijkstraCode, fields: [edges(WEIGHTED, weighted), node("start", "Start at", "A")],
    examples: [{ name: "Six nodes", input: { edges: WEIGHTED, start: "A" } }, { name: "The direct way is longer", input: { edges: "A-B:10, A-C:2, C-B:3", start: "A" } }],
    legend: { key: "Just finished", look: "Neighbour being checked", done: "Final" },
    idea: "Find the shortest path from one node to all others.",
    cost: { "this version": "O(V²)", "with a heap": "O(E log V)", space: "O(V)" },
    remember: "Weights must not be negative. For negative weights use Bellman-Ford.",
  },
  {
    id: "bellman-ford", name: "Bellman-Ford", group: "Weighted graphs", run: runBellman, code: bellmanCode, fields: [edges("A>B:6, A>C:5, C>B:-2, B>D:-1, C>D:4", { directed: true, weighted: true, low: -99, high: 99, label: "Arrows with weights" }), node("start", "Start at", "A")],
    examples: [{ name: "Negative weights", input: { edges: "A>B:6, A>C:5, C>B:-2, B>D:-1, C>D:4", start: "A" } }, { name: "Negative cycle", input: { edges: "A>B:1, B>C:-3, C>B:1", start: "A" } }, { name: "Needs several rounds", input: { edges: "C>D:1, B>C:1, A>B:1", start: "A" } }],
    legend: { key: "From", look: "To", move: "Just improved" },
    idea: "Shortest paths that also work with negative weights.",
    cost: cost("O(V × E)", "O(V)"),
    remember: "Slower than Dijkstra, but it copes with negative weights and finds negative cycles.",
  },
  {
    id: "kruskal", name: "Kruskal", group: "Weighted graphs", run: runKruskal, code: kruskalCode, fields: [edges(WEIGHTED, weighted)],
    examples: [{ name: "Six nodes", input: { edges: WEIGHTED } }, { name: "Two separate parts", input: { edges: "A-B:3, B-C:1, A-C:2, X-Y:4" } }],
    legend: { look: "Being checked", done: "Kept", out: "Skipped" },
    idea: "Join all nodes as cheaply as possible, lightest edge first.",
    cost: cost("O(E log E)", "O(V)"),
    remember: "Union-find tells it quickly whether two nodes are already connected.",
  },
  {
    id: "prim", name: "Prim", group: "Weighted graphs", run: runPrim, code: primCode, fields: [edges(WEIGHTED, weighted), node("start", "Start at", "A")],
    examples: [{ name: "Six nodes", input: { edges: WEIGHTED, start: "A" } }, { name: "Start somewhere else", input: { edges: WEIGHTED, start: "F" } }],
    legend: { look: "Possible next edge", done: "In the tree" },
    idea: "Join all nodes as cheaply as possible by growing one tree.",
    cost: { "this version": "O(V × E)", "with a heap": "O(E log V)", space: "O(V)" },
    remember: "Same total as Kruskal, in a different order. Use the same graph in both and compare.",
  },
  {
    id: "max-flow", name: "Maximum flow", group: "Weighted graphs", run: runFlow, code: flowCode,
    fields: [edges("S>A:10, S>B:8, A>B:5, A>C:4, B>D:9, C>T:10, D>C:6, D>T:7", { directed: true, ...weighted, label: "Pipes with capacities" }), node("start", "From", "S"), node("end", "To", "T")],
    examples: [{ name: "Six nodes", input: { edges: "S>A:10, S>B:8, A>B:5, A>C:4, B>D:9, C>T:10, D>C:6, D>T:7", start: "S", end: "T" } }, { name: "One narrow pipe", input: { edges: "S>A:9, A>B:2, B>T:9", start: "S", end: "T" } }],
    legend: { key: "Start and end", look: "Path found", done: "Just used", path: "Still reachable", move: "Minimum cut" },
    idea: "How much can flow through a network of pipes at once?",
    cost: cost("O(V × E²)", "O(V + E)"),
    remember: "This is the Edmonds-Karp method. The maximum flow always equals the smallest cut.",
  },
  {
    id: "cycle-finding", name: "Cycle finding", group: "Searching", ...cycle,
    fields: [number("a", "a", "1", 0, 20), number("b", "b", "0", 0, 20), number("c", "c", "1", 0, 20), number("m", "mod", "17", 2, 20), number("start", "Start", "3", 0, 20)],
    examples: [{ name: "Tail and loop", input: { a: "1", b: "0", c: "1", m: "17", start: "3" } }, { name: "One big loop", input: { a: "0", b: "1", c: "1", m: "12", start: "0" } }, { name: "Stuck on one value", input: { a: "0", b: "2", c: "0", m: "16", start: "3" } }],
    legend: { key: "slow", look: "fast", done: "Both here" },
    idea: "Find a loop with two pointers that move at different speeds.",
    cost: cost("O(tail + loop)", "O(1)"),
    remember: "Known as the tortoise and the hare. The same idea finds a loop in a linked list.",
  },
  {
    id: "suffix-array", name: "Suffix array", group: "Strings", run: runArray, code: arrayCode, fields: [word], examples: wordExamples,
    legend: { look: "Pair to sort by", done: "In order" },
    idea: "All endings of a word, in dictionary order.",
    cost: { "this version": "O(n log² n)", space: "O(n)", "find a word of length m": "O(m log n)" },
    remember: "It does nearly everything a suffix tree does, with much less memory.",
  },
  {
    id: "suffix-tree", name: "Suffix tree", group: "Strings", run: runTree, code: treeCode, fields: [word], examples: wordExamples,
    legend: { look: "Matching edge", move: "Just added" },
    idea: "All endings of a word in one tree, with shared beginnings stored once.",
    cost: { "this version": "O(n²)", "best known": "O(n)", "find a word of length m": "O(m)" },
    remember: "A node where the tree branches is a piece of text that occurs more than once.",
  },
  {
    id: "polygon-area", name: "Polygon area", group: "Geometry", run: runPolygon, code: polygonCode, fields: [points("0 0, 6 0, 7 4, 3 6, 0 4", 3, 10)],
    examples: [{ name: "Convex", input: { points: "0 0, 6 0, 7 4, 3 6, 0 4" } }, { name: "With a dent", input: { points: "0 0, 6 0, 3 2, 6 5, 0 5" } }],
    legend: { key: "This corner", look: "Next corner", done: "Turns the right way", move: "Turns the other way" },
    idea: "The area of any polygon from its corners.",
    cost: cost("O(n)", "O(1)"),
    remember: "It works for polygons with dents too, but not if the sides cross.",
  },
  {
    id: "point-in-polygon", name: "Point in polygon", group: "Geometry", run: runInside, code: insideCode,
    fields: [points("0 0, 8 0, 8 6, 4 3, 0 6", 3, 10), number("x", "X: x", "1", -99, 99), number("y", "X: y", "4", -99, 99)],
    examples: [{ name: "Inside", input: { points: "0 0, 8 0, 8 6, 4 3, 0 6", x: "1", y: "4" } }, { name: "In the dent", input: { points: "0 0, 8 0, 8 6, 4 3, 0 6", x: "4", y: "5" } }],
    legend: { key: "Your point", look: "Side being checked", move: "Crossed" },
    idea: "Is a point inside a shape? Count crossings.",
    cost: cost("O(n)", "O(1)"),
    remember: "An odd number of crossings means inside. Maps use this to tell which area you are in.",
  },
  {
    id: "convex-hull", name: "Convex hull", group: "Geometry", run: runHull, code: hullCode, fields: [points("0 3, 2 0, 3 3, 5 1, 6 5, 3 6, 8 2, 4 4", 3, 14)],
    examples: [{ name: "Eight points", input: { points: "0 3, 2 0, 3 3, 5 1, 6 5, 3 6, 8 2, 4 4" } }, { name: "Square with points inside", input: { points: "0 0, 6 0, 6 6, 0 6, 2 3, 4 2, 3 5" } }],
    legend: { look: "Next point", key: "Might be removed", move: "Removed", done: "On the hull" },
    idea: "The shape a rubber band makes around a set of points.",
    cost: cost("O(n log n)", "O(n)"),
    remember: "Walk round the outside. Whenever you fail to turn left, the last point was not on the hull.",
  },
  {
    id: "vertex-cover", name: "Vertex cover", group: "Hard problems", run: runCover, code: coverCode, fields: [edges("A-B, A-C, B-D, C-D, C-E, D-F, E-F")],
    examples: [{ name: "Six nodes", input: { edges: "A-B, A-C, B-D, C-D, C-E, D-F, E-F" } }, { name: "Star, bad for the rule", input: { edges: "A-B, A-C, A-D, A-E" } }],
    legend: { look: "Not covered yet", done: "Covered" },
    idea: "Pick few nodes so that every edge touches one of them.",
    cost: { "this quick rule": "O(E)", "exact answer": "O(2ⁿ × E)", quality: "at most 2× the best" },
    remember: "When the exact answer takes too long, a fast answer with a guarantee is worth a lot.",
  },
  {
    id: "steiner-tree", name: "Steiner tree", group: "Hard problems", run: runSteiner, code: steinerCode,
    fields: [edges("A-B:2, B-C:2, A-D:6, B-E:1, C-F:3, D-E:2, E-F:2", weighted), { key: "terminals", kind: "nodes", label: "Must be joined", initial: "A, C, D" }],
    examples: [{ name: "Three terminals", input: { edges: "A-B:2, B-C:2, A-D:6, B-E:1, C-F:3, D-E:2, E-F:2", terminals: "A, C, D" } }, { name: "Two terminals", input: { edges: "A-B:2, B-C:2, A-D:6, B-E:1, C-F:3, D-E:2, E-F:2", terminals: "A, F" } }],
    legend: { key: "Must be joined", look: "Next path", path: "Stepping stone", done: "Joined" },
    idea: "Join some chosen nodes as cheaply as possible.",
    cost: { "this quick method": "O(V³)", "exact answer": "exponential", quality: "at most 2× the best" },
    remember: "With two terminals it is a shortest path. With all nodes it is a spanning tree. In between it is hard.",
  },
  {
    id: "travelling-salesperson", name: "Travelling salesperson", group: "Hard problems", run: runTsp, code: tspCode, fields: [{ ...points("0 0, 6 1, 2 5, 7 5, 3 1, 5 3, 1 3", 3, 9), label: "Cities, as x y pairs" }],
    examples: [{ name: "Seven cities", input: { points: "0 0, 6 1, 2 5, 7 5, 3 1, 5 3, 1 3" } }, { name: "Roads that cross", input: { points: "4 4, 6 4, 1 4, 11 4, 0 0, 12 0, 5 8" } }],
    legend: { key: "We are here", look: "Being checked", move: "Next city", done: "In the tour" },
    idea: "Visit every city once and come home by a short route.",
    cost: { "nearest city": "O(n²)", "each round of swaps": "O(n²)", "exact answer": "O(n² × 2ⁿ)" },
    remember: "Going to the nearest city feels right but is often not best. Swapping roads repairs many mistakes.",
  },
  {
    id: "np-reductions", name: "Turning one problem into another", group: "Hard problems", run: runReduction, code: reductionCode, fields: [edges("A-B, B-C, C-D, D-E, E-A, A-C")],
    examples: [{ name: "Five nodes", input: { edges: "A-B, B-C, C-D, D-E, E-A, A-C" } }, { name: "Two sides", input: { edges: "A-X, A-Y, B-X, B-Y, C-X" } }],
    legend: { key: "Independent set", look: "The other nodes", done: "Cover or clique" },
    idea: "Independent set, vertex cover and clique are the same problem in disguise.",
    cost: { "to convert": "O(V²)", "to solve": "no fast way known" },
    remember: "These are NP-complete problems. A fast solution to one of them would solve them all.",
  },
];
