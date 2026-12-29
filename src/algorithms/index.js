import * as bubble from "./bubbleSort.js";
import * as selection from "./selectionSort.js";
import * as insertion from "./insertionSort.js";
import * as merge from "./mergeSort.js";
import * as quick from "./quickSort.js";
import * as linear from "./linearSearch.js";
import * as binary from "./binarySearch.js";
import * as list from "./linkedList.js";
import { queueCode, runQueue, runStack, stackCode } from "./stackQueue.js";
import { insertCode, runInsert, runSearch, runTraversal, searchCode, traversalCode } from "./trees.js";
import { bfsCode, dfsCode, runBfs, runDfs } from "./graphs.js";
import { array, sortExamples, sortFields, sortLegend, target, tree } from "./shared.js";
import { moreTopics } from "./moreTopics.js";
import { Tracer } from "./tracer.js";

/*
 * The one place that lists every topic. `fields` drives the input form, the
 * validation and the share link, so a new topic needs no UI code.
 */
const firstTopics = [
  {
    id: "bubble-sort", name: "Bubble sort", group: "Sorting", ...bubble, fields: sortFields, examples: sortExamples, legend: sortLegend,
    idea: "Swap neighbours that are in the wrong order until nothing needs swapping.",
    cost: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    remember: "Easy to write and good for learning, but slow. Try the already sorted example to see its best case.",
  },
  {
    id: "selection-sort", name: "Selection sort", group: "Sorting", ...selection, fields: sortFields, examples: sortExamples, legend: { ...sortLegend, key: "Smallest so far" },
    idea: "Find the smallest value left, put it at the front, and repeat.",
    cost: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    remember: "It does the same number of comparisons whatever the input, but never more than n − 1 swaps.",
  },
  {
    id: "insertion-sort", name: "Insertion sort", group: "Sorting", ...insertion, fields: sortFields, examples: sortExamples, legend: { ...sortLegend, key: "The key" },
    idea: "Take the next value and slide it back to where it belongs.",
    cost: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    remember: "Very quick on small or nearly sorted arrays. Compare the nearly sorted and reversed examples.",
  },
  {
    id: "merge-sort", name: "Merge sort", group: "Sorting", ...merge, fields: sortFields, examples: sortExamples, legend: { ...sortLegend, key: "Held in temp" },
    idea: "Split in half, sort each half, then merge the two sorted halves.",
    cost: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
    remember: "Always O(n log n), and equal values keep their order. The cost is extra memory.",
  },
  {
    id: "quick-sort", name: "Quick sort", group: "Sorting", ...quick, fields: sortFields, examples: sortExamples, legend: { ...sortLegend, key: "Pivot" },
    idea: "Choose a pivot, put smaller values on its left, then repeat on both sides.",
    cost: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n) average" },
    remember: "Fast in practice. With the last value as pivot, the already sorted example is its worst case.",
  },
  {
    id: "linear-search", name: "Linear search", group: "Searching", ...linear, fields: [array("14, 3, 27, 9, 31, 6, 18"), target("31")],
    examples: [
      { name: "Near the end", input: { values: "14, 3, 27, 9, 31, 6, 18", target: "31" } },
      { name: "First slot", input: { values: "14, 3, 27, 9, 31, 6, 18", target: "14" } },
      { name: "Not there", input: { values: "14, 3, 27, 9, 31, 6, 18", target: "50" } },
    ],
    legend: { look: "Being checked", done: "Found" },
    idea: "Check every slot from left to right until you find it.",
    cost: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)" },
    remember: "Works on any array, sorted or not.",
  },
  {
    id: "binary-search", name: "Binary search", group: "Searching", ...binary, fields: [array("3, 6, 9, 14, 18, 27, 31, 42, 50"), target("31")],
    examples: [
      { name: "Right side", input: { values: "3, 6, 9, 14, 18, 27, 31, 42, 50", target: "31" } },
      { name: "First slot", input: { values: "3, 6, 9, 14, 18, 27, 31, 42, 50", target: "3" } },
      { name: "Not there", input: { values: "3, 6, 9, 14, 18, 27, 31, 42, 50", target: "20" } },
      { name: "Unsorted input", input: { values: "42, 6, 27, 3, 50, 14, 9", target: "9" } },
    ],
    legend: { key: "Middle value", done: "Found" },
    idea: "Check the middle of a sorted array, then throw away half of it.",
    cost: { best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)" },
    remember: "The array must be sorted. A million values need at most 20 checks.",
  },
  {
    id: "stack", name: "Stack", group: "Linear structures", run: runStack, code: stackCode,
    fields: [{ key: "ops", kind: "ops", label: "Operations", initial: "push 5, push 8, push 2, pop, peek, push 9, pop, pop", ops: { push: ["value"], pop: [], peek: [] } }],
    examples: [
      { name: "Push and pop", input: { ops: "push 5, push 8, push 2, pop, peek, push 9, pop, pop" } },
      { name: "Reverse three values", input: { ops: "push 1, push 2, push 3, pop, pop, pop" } },
      { name: "Underflow", input: { ops: "push 4, pop, pop" } },
    ],
    legend: { move: "Being added or removed", look: "Being looked at" },
    idea: "Add and remove at one end only. Last in, first out.",
    cost: { push: "O(1)", pop: "O(1)", peek: "O(1)", space: "O(n)" },
    remember: "Used for undo, browser back buttons, matching brackets and function calls.",
  },
  {
    id: "queue", name: "Queue", group: "Linear structures", run: runQueue, code: queueCode,
    fields: [{ key: "ops", kind: "ops", label: "Operations", initial: "enqueue 5, enqueue 8, enqueue 2, dequeue, front, enqueue 9, dequeue", ops: { enqueue: ["value"], dequeue: [], front: [] } }],
    examples: [
      { name: "Join and leave", input: { ops: "enqueue 5, enqueue 8, enqueue 2, dequeue, front, enqueue 9, dequeue" } },
      { name: "Order is kept", input: { ops: "enqueue 1, enqueue 2, enqueue 3, dequeue, dequeue, dequeue" } },
      { name: "Underflow", input: { ops: "enqueue 4, dequeue, dequeue" } },
    ],
    legend: { move: "Being added or removed", look: "Being looked at" },
    idea: "Add at the rear, remove from the front. First in, first out.",
    cost: { enqueue: "O(1)", dequeue: "O(1)", front: "O(1)", space: "O(n)" },
    remember: "Used for printers, task schedulers and BFS.",
  },
  {
    id: "linked-list", name: "Linked list", group: "Linear structures", ...list,
    fields: [{ key: "ops", kind: "ops", label: "Operations", initial: "addlast 7, addlast 12, addfirst 3, addlast 20, find 12, delete 12", ops: { addfirst: ["value"], addlast: ["value"], find: ["value"], delete: ["value"] } }],
    examples: [
      { name: "A bit of everything", input: { ops: "addlast 7, addlast 12, addfirst 3, addlast 20, find 12, delete 12" } },
      { name: "Delete the head", input: { ops: "addlast 4, addlast 9, addlast 15, delete 4" } },
      { name: "Value not there", input: { ops: "addfirst 6, addfirst 2, find 10" } },
    ],
    legend: { look: "Being checked", move: "Being changed", done: "Found" },
    idea: "A chain of nodes, each pointing to the next.",
    cost: { "add first": "O(1)", "add last": "O(n)", find: "O(n)", delete: "O(n)" },
    remember: "Adding at the front never shifts anything. Reaching the middle means walking there.",
  },
  {
    id: "bst-insert", name: "BST: insert", group: "Trees", run: runInsert, code: insertCode, fields: [tree("50, 30, 70, 20, 40, 60, 80")],
    examples: [
      { name: "Balanced", input: { values: "50, 30, 70, 20, 40, 60, 80" } },
      { name: "Sorted input", input: { values: "10, 20, 30, 40, 50" } },
      { name: "Repeated value", input: { values: "25, 10, 40, 10, 33" } },
    ],
    legend: { look: "Current node", move: "Just added", key: "Already in the tree" },
    idea: "Smaller goes left, bigger goes right, until there is a free spot.",
    cost: { best: "O(1)", average: "O(log n)", worst: "O(n)", space: "O(n)" },
    remember: "The order you insert in decides the shape. Sorted input makes a long chain, which is the worst case.",
  },
  {
    id: "bst-search", name: "BST: search", group: "Trees", run: runSearch, code: searchCode, fields: [tree("50, 30, 70, 20, 40, 60, 80"), target("60")],
    examples: [
      { name: "A leaf", input: { values: "50, 30, 70, 20, 40, 60, 80", target: "60" } },
      { name: "Not there", input: { values: "50, 30, 70, 20, 40, 60, 80", target: "45" } },
      { name: "Chain, worst case", input: { values: "10, 20, 30, 40, 50", target: "50" } },
    ],
    legend: { look: "Current node", path: "Path taken", done: "Found" },
    idea: "Compare, then go left or right. Each step rules out a whole branch.",
    cost: { best: "O(1)", average: "O(log n)", worst: "O(n)", space: "O(1)" },
    remember: "It is binary search in the shape of a tree, as long as the tree is balanced.",
  },
  {
    id: "tree-traversal", sample: ({ order }) => order, name: "Tree traversals", group: "Trees", run: runTraversal, code: ({ order }) => traversalCode[order],
    fields: [
      tree("50, 30, 70, 20, 40, 60, 80"),
      { key: "order", kind: "select", label: "Order", initial: "inorder", options: { inorder: "In-order", preorder: "Pre-order", postorder: "Post-order", levelorder: "Level order" } },
    ],
    examples: [
      { name: "In-order", input: { values: "50, 30, 70, 20, 40, 60, 80", order: "inorder" } },
      { name: "Pre-order", input: { values: "50, 30, 70, 20, 40, 60, 80", order: "preorder" } },
      { name: "Post-order", input: { values: "50, 30, 70, 20, 40, 60, 80", order: "postorder" } },
      { name: "Level order", input: { values: "50, 30, 70, 20, 40, 60, 80", order: "levelorder" } },
    ],
    legend: { look: "Current node", done: "Already output" },
    idea: "Four ways to visit every node exactly once.",
    cost: { time: "O(n)", "space, depth-first": "O(height)", "space, level order": "O(width)" },
    remember: "The names tell you when the node itself is output: before, between or after its two sides.",
  },
  ...[
    { id: "bfs", name: "Breadth-first search", run: runBfs, code: bfsCode, idea: "Visit everything one step away, then two steps, and so on.", remember: "Finds the path with the fewest edges when edges have no weights. It needs a queue." },
    { id: "dfs", name: "Depth-first search", run: runDfs, code: dfsCode, idea: "Follow one path as far as it goes, then back up.", remember: "Useful for finding cycles and connected parts. The call stack remembers the way back." },
  ].map((g) => ({
    ...g, group: "Graphs",
    fields: [
      { key: "edges", kind: "edges", label: "Edges", initial: "A-B, A-C, B-D, C-D, C-E, D-F, E-F" },
      { key: "start", kind: "node", label: "Start at", initial: "A" },
    ],
    examples: [
      { name: "With a loop", input: { edges: "A-B, A-C, B-D, C-D, C-E, D-F, E-F", start: "A" } },
      { name: "Tree shape", input: { edges: "A-B, A-C, B-D, B-E, C-F, C-G", start: "A" } },
      { name: "Two separate parts", input: { edges: "A-B, B-C, A-C, X-Y", start: "A" } },
    ],
    legend: { key: "Current node", look: "Neighbour being checked", path: "Waiting", done: "Visited" },
    cost: { time: "O(V + E)", space: "O(V)" },
  })),
];

export const groups = ["Sorting", "Searching", "Linear structures", "Trees", "Heaps, hashing and sets", "Range queries", "Recursion", "Graphs", "Weighted graphs", "Strings", "Geometry", "Hard problems"];
export const topics = [...firstTopics, ...moreTopics].sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group));
export const sorts = topics.filter((x) => x.fields === sortFields);
// Which code sample goes with this input. Most topics have just one.
export const sampleFor = (topic, input) => topic.sample?.(input) ?? topic.id;
export const findTopic = (id) => topics.find((x) => x.id === id);
export const codeFor = (topic, input) => (typeof topic.code === "function" ? topic.code(input) : topic.code);

const MAX_QUESTIONS = 8;

export function trace(topic, input) {
  const t = new Tracer();
  const result = topic.run(t, input);
  // Too many questions gets tiring, so keep a few spread over the whole run.
  const asking = t.frames.filter((f) => f.ask);
  if (asking.length > MAX_QUESTIONS) {
    const keep = new Set(Array.from({ length: MAX_QUESTIONS }, (_, k) => asking[Math.floor((k * asking.length) / MAX_QUESTIONS)]));
    asking.forEach((f) => !keep.has(f) && (f.ask = null));
  }
  return { frames: t.frames, result };
}

export function countWork(topic, input) {
  const t = new Tracer(false);
  topic.run(t, input);
  return { compares: t.compares, writes: t.writes };
}
