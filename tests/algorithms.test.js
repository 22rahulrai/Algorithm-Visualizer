import test from "node:test";
import assert from "node:assert/strict";
import { codeFor, countWork, findTopic, sampleFor, sorts, topics, trace } from "../src/algorithms/index.js";
import { initialInput, parseInput, randomInput } from "../src/lib/input.js";
import { LANGUAGES, parseSource } from "../src/lib/source.js";
import { buildHash, readHash } from "../src/lib/link.js";

const ascending = (list) => [...list].sort((a, b) => a - b);
const randomList = (n, lo = -50, hi = 50) => Array.from({ length: n }, () => lo + Math.floor(Math.random() * (hi - lo + 1)));
const run = (id, raw) => {
  const topic = findTopic(id);
  const parsed = parseInput(topic, { ...initialInput(topic), ...raw });
  assert.ok(parsed.ok, JSON.stringify(parsed.errors));
  return trace(topic, parsed.value);
};

for (const sort of sorts) {
  test(`${sort.name} sorts, and never loses a value in any frame`, () => {
    for (let k = 0; k < 150; k++) {
      const values = randomList(2 + (k % 15), -9, 9);
      const { frames, result } = trace(sort, { values });
      assert.deepEqual(result, ascending(values));
      frames.forEach((f) => {
        assert.deepEqual(ascending(f.cells.map((c) => c.v)), ascending(values));
        assert.equal(new Set(f.cells.map((c) => `${c.row}:${c.slot}`)).size, values.length, "two values share a slot");
      });
      const last = frames.at(-1);
      assert.ok(last.cells.every((c) => last.marks[c.id] === "done"));
    }
  });
}

test("every example of every topic gives valid frames and questions", () => {
  for (const topic of topics) {
    for (const example of [{ input: initialInput(topic) }, ...topic.examples]) {
      const parsed = parseInput(topic, { ...initialInput(topic), ...example.input });
      assert.ok(parsed.ok, `${topic.id}: ${JSON.stringify(parsed.errors)}`);
      const { frames } = trace(topic, parsed.value);
      const lines = codeFor(topic, parsed.value).length;
      assert.ok(frames.length > 2);
      frames.forEach((f, i) => {
        assert.ok(f.line === null || (f.line >= 0 && f.line < lines), `${topic.id} line ${f.line}`);
        assert.ok(f.note && !/undefined|NaN|\[object/.test(f.note), `${topic.id}: ${f.note}`);
        if (f.ask) {
          assert.ok(f.ask.options.length > 1 && f.ask.options[f.ask.answer] !== undefined, `${topic.id}: ${f.ask.question}`);
          assert.ok(i < frames.length - 1);
        }
        Object.values(f.marks).forEach((m) => assert.ok(["look", "move", "key", "done", "path", "out"].includes(m)));
        const used = [...Object.values(f.marks), ...(f.edges ?? []).map((e) => e.mark).filter(Boolean), ...(f.tables ?? []).flatMap((x) => x.rows.flatMap((r) => Object.values(r.marks)))];
        used.forEach((m) => assert.ok(topic.legend[m], `${topic.id} has no legend for ${m}`));
        if (f.kind === "diagram") {
          const ids = new Set(f.nodes.map((n) => n.id));
          assert.equal(ids.size, f.nodes.length, `${topic.id} repeats a node id`);
          f.nodes.forEach((n) => assert.ok(n.x >= 0 && n.x <= f.w && n.y >= 0 && n.y <= f.h, `${topic.id}: node ${n.id} is off the board (${n.x}, ${n.y}) in ${f.w} x ${f.h}`));
          f.edges.forEach((e) => assert.ok(ids.has(e.a) && ids.has(e.b), `${topic.id}: edge ${e.a}-${e.b} has no node`));
        }
      });
    }
  }
});

test("bubble sort questions agree with what happens next", () => {
  const { frames } = run("bubble-sort", { values: "9 1 8 2 7 3 7" });
  frames.forEach((f, i) => f.ask && assert.equal(f.ask.answer === 0, frames[i + 1].writes > f.writes));
});

test("searches agree with a plain lookup", () => {
  for (let k = 0; k < 200; k++) {
    const values = randomList(2 + (k % 15), 0, 20);
    const target = Math.floor(Math.random() * 22);
    assert.equal(trace(findTopic("linear-search"), { values, target }).result, values.indexOf(target));
    const found = trace(findTopic("binary-search"), { values, target }).result;
    assert.equal(found === -1 ? undefined : ascending(values)[found], values.includes(target) ? target : undefined);
    assert.equal(trace(findTopic("bst-search"), { values, target }).result, values.includes(target));
    assert.deepEqual(ascending(trace(findTopic("bst-insert"), { values }).result), ascending(new Set(values)));
  }
});

test("stack, queue and linked list", () => {
  assert.deepEqual(run("stack", { ops: "push 1, push 2, pop, push 3" }).result, [1, 3]);
  assert.deepEqual(run("queue", { ops: "enqueue 1, enqueue 2, dequeue, enqueue 3" }).result, [2, 3]);
  assert.deepEqual(run("linked-list", { ops: "addlast 2, addfirst 1, addlast 3, delete 2, delete 9" }).result, [1, 3]);
  assert.deepEqual(run("linked-list", { ops: "delete 1, addfirst 1, delete 1" }).result, []);
  const full = Array.from({ length: 9 }, (_, i) => i);
  assert.equal(run("stack", { ops: full.map((n) => `push ${n}`).join() }).result.length, 8);
  assert.equal(run("linked-list", { ops: full.map((n) => `addlast ${n}`).join() }).result.length, 8);
});

test("traversals and graph orders", () => {
  const order = (o) => run("tree-traversal", { values: "50 30 70 20 40", order: o }).result;
  assert.deepEqual(order("inorder"), [20, 30, 40, 50, 70]);
  assert.deepEqual(order("preorder"), [50, 30, 20, 40, 70]);
  assert.deepEqual(order("postorder"), [20, 40, 30, 70, 50]);
  assert.deepEqual(order("levelorder"), [50, 30, 70, 20, 40]);
  const graph = { edges: "a-b, a-c, b-d, c-d, d-e, x-y", start: "a" };
  assert.deepEqual(run("bfs", graph).result, ["A", "B", "C", "D", "E"]);
  assert.deepEqual(run("dfs", graph).result, ["A", "B", "D", "C", "E"]);
});

test("input accepts common formats and explains mistakes", () => {
  const numbers = (values) => parseInput(findTopic("bubble-sort"), { values });
  for (const text of ["5,3,8", "[5, 3, 8]", "5 3 8", "{5,3,8};", "5\n3\n8"]) assert.deepEqual(numbers(text).value.values, [5, 3, 8]);
  assert.match(numbers("5, x").errors.values, /"x" is not a whole number/);
  assert.match(numbers("5").errors.values, /at least 2/);
  assert.match(numbers("5 1000").errors.values, /out of range/);
  assert.match(numbers(Array(17).fill(1).join()).errors.values, /17 numbers/);
  assert.match(parseInput(findTopic("stack"), { ops: "push" }).errors.ops, /needs a number/);
  assert.match(parseInput(findTopic("bfs"), { edges: "A-B", start: "Z" }).errors.start, /not in the graph/);
  for (const t of topics.filter((x) => x.fields[0].kind === "numbers")) assert.ok(parseInput(t, randomInput(t, initialInput(t))).ok);
});

test("share links round-trip, and bad links fall back", () => {
  for (const topic of topics) {
    const raw = initialInput(topic);
    const back = readHash(buildHash(topic.id, raw, 3));
    assert.equal(back.id, topic.id);
    assert.equal(back.step, 3);
    assert.equal(back.problem, null);
    assert.deepEqual(parseInput(topic, back.raw).value, parseInput(topic, raw).value);
  }
  assert.equal(readHash("").problem, null);
  assert.ok(readHash("#/nope").problem);
  assert.ok(readHash("#/bubble-sort?values=<script>").problem);
  assert.ok(readHash("#/tree-traversal?order=constructor").problem);
});

test("share links keep input that is separated by semicolons", () => {
  for (const topic of topics) {
    const raw = initialInput(topic);
    topic.fields.filter((f) => ["numbers", "ops", "edges", "points"].includes(f.kind)).forEach((f) => (raw[f.key] = raw[f.key].replace(/,/g, ";")));
    const back = readHash(buildHash(topic.id, raw));
    assert.equal(back.problem, null, topic.id);
    assert.deepEqual(parseInput(topic, back.raw).value, parseInput(topic, raw).value);
  }
});

test("every sample exists in every language and follows the steps", async () => {
  for (const id of Object.keys(LANGUAGES).filter((x) => x !== "pseudo")) {
    const samples = (await LANGUAGES[id].load()).default;
    for (const topic of topics) {
      for (const example of topic.examples) {
        const { value } = parseInput(topic, { ...initialInput(topic), ...example.input });
        const source = samples[sampleFor(topic, value)];
        assert.ok(source, `${id} has no sample for ${sampleFor(topic, value)}`);
        const linked = new Set(parseSource(source).flatMap((l) => l.steps));
        const used = new Set(trace(topic, value).frames.map((f) => f.line).filter((l) => l !== null));
        used.forEach((l) => assert.ok(linked.has(l), `${id} ${topic.id}: nothing is linked to line ${l}`));
        parseSource(source).forEach((l) => assert.doesNotMatch(l.text, /@\d/));
      }
    }
  }
});

test("results of the newer topics", () => {
  const near = (id, raw, check) => check(run(id, raw).result, id);
  const is = (id, raw, expected) => near(id, raw, (r) => assert.deepEqual(r, expected, id));
  is("counting-sort", { values: "4 2 7 2 0" }, [0, 2, 2, 4, 7]);
  is("radix-sort", { values: "170 45 75 90 802 24 2 66" }, [2, 24, 45, 66, 75, 90, 170, 802]);
  is("array", { values: "1 2 3", ops: "insert 1 9, delete 0, set 2 7, get 9" }, [9, 2, 7]);
  is("bitmask", { start: "34", ops: "set 3, clear 1, toggle 7, lowbit" }, 168);
  is("doubly-linked-list", { ops: "addlast 2, addfirst 1, addlast 3, delete 2, delete 1" }, [3]);
  is("deque", { ops: "pushback 1, pushfront 2, pushback 3, popfront, popback" }, [1]);
  is("bst-delete", { values: "50 30 70 60 80 65", target: "50" }, [30, 60, 65, 70, 80]);
  is("bst-delete", { values: "50", target: "50" }, []);
  is("avl", { values: "1 2 3 4 5 6 7" }, { order: [1, 2, 3, 4, 5, 6, 7], height: 3 });
  is("union-find", { count: "4", ops: "union 0 1, union 2 3" }, [0, 0, 2, 2]);
  is("fenwick-tree", { values: "1 2 3 4", ops: "add 2 5" }, [1, 8, 3, 15]);
  is("segment-tree", { values: "1 2 3 4", ops: "set 0 5, sum 1 2" }, 14);
  is("recursion-tree", { n: "5", mode: "plain" }, { value: 5, calls: 15 });
  is("recursion-tree", { n: "5", mode: "memo" }, { value: 5, calls: 9 });
  is("topological-sort", { edges: "A>B, B>C, A>C" }, ["A", "B", "C"]);
  is("topological-sort", { edges: "A>B, B>A" }, null);
  is("bipartite", { edges: "A-B, B-C, C-A" }, false);
  is("bridges", {}, { bridges: ["C-D"], cuts: ["C", "D"] });
  near("scc", {}, (r) => assert.deepEqual(r.map(String).sort(), ["A,B,C", "D,E"]));
  is("matching", {}, 3);
  is("dijkstra", {}, { A: 0, B: 3, C: 2, D: 8, E: 10, F: 13 });
  is("bellman-ford", {}, { A: 0, B: 3, C: 5, D: 2 });
  is("bellman-ford", { edges: "A>B:1, B>C:-3, C>B:1" }, null);
  is("kruskal", {}, 13);
  is("prim", {}, 13);
  is("max-flow", {}, 13);
  is("cycle-finding", {}, { start: 1, length: 6 });
  is("suffix-array", {}, [6, 5, 3, 1, 0, 4, 2]);
  is("suffix-tree", {}, { leaves: 7, nodes: 11 });
  is("polygon-area", { points: "0 0, 4 0, 4 3, 0 3" }, { area: 12, convex: true });
  is("point-in-polygon", {}, true);
  is("point-in-polygon", { x: "4", y: "5" }, false);
  near("convex-hull", { points: "0 0, 6 0, 6 6, 0 6, 2 3" }, (r) => assert.equal(r.length, 4));
  is("vertex-cover", { edges: "A-B, A-C, A-D" }, { cover: 2, best: 1 });
  is("steiner-tree", {}, 7);
  is("np-reductions", {}, { independent: 2, cover: 3, nodes: 5 });
  near("travelling-salesperson", {}, (r) => assert.ok(r.length >= r.best - 1e-9));
  for (const method of ["linear", "quadratic", "double", "chaining"]) {
    const { frames } = run("hash-table", { method, ops: "insert 14, insert 25, insert 3, delete 25, find 3, find 99" });
    assert.match(frames.at(-2).note + frames.map((f) => f.note).join(), /Found 3/);
    assert.match(frames.at(-1).note, /not in the table/);
  }
});

test("different algorithms for the same problem agree", () => {
  for (let k = 0; k < 150; k++) {
    const names = ["A", "B", "C", "D", "E", "F", "G"];
    const edges = names.slice(1).map((n, i) => [names[Math.floor(Math.random() * (i + 1))], n, 1 + Math.floor(Math.random() * 20)]);
    for (let e = 0; e < 5; e++) {
      const [a, b] = [names[Math.floor(Math.random() * 7)], names[Math.floor(Math.random() * 7)]];
      if (a !== b && !edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a))) edges.push([a, b, 1 + Math.floor(Math.random() * 20)]);
    }
    const go = (id, input) => trace(findTopic(id), input).result;
    assert.equal(go("kruskal", { edges }), go("prim", { edges, start: "A" }));
    const bothWays = edges.flatMap(([a, b, w]) => [[a, b, w], [b, a, w]]);
    assert.deepEqual(go("dijkstra", { edges, start: "C" }), go("bellman-ford", { edges: bothWays, start: "C" }));
    const sides = new Map(edges.map(([a, b]) => [`L${a}|R${b}`, [`L${a}`, `R${b}`]]));
    const pairs = [...sides.values()];
    const pipes = [...pairs.map(([a, b]) => [a, b, 1]), ...[...new Set(pairs.map((e) => e[0]))].map((a) => ["S", a, 1]), ...[...new Set(pairs.map((e) => e[1]))].map((b) => [b, "T", 1])];
    assert.equal(go("matching", { edges: pairs }), go("max-flow", { edges: pipes, start: "S", end: "T" }));
    const text = Array.from({ length: 1 + (k % 9) }, () => "AB"[Math.floor(Math.random() * 2)]).join("");
    const s = `${text}$`;
    assert.deepEqual(go("suffix-array", { text }), [...s].map((_, i) => i).sort((x, y) => (s.slice(x) < s.slice(y) ? -1 : 1)));
  }
});

test("counting mode matches the recorded run", () => {
  const values = randomList(16);
  for (const sort of sorts) {
    const { frames } = trace(sort, { values });
    assert.deepEqual(countWork(sort, { values }), { compares: frames.at(-1).compares, writes: frames.at(-1).writes });
  }
});
