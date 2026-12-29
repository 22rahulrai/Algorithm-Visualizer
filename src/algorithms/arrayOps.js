import { ArrayTrace, choose, plural } from "./tracer.js";

export const CAPACITY = 12;

export const code = [
  "get(i)",
  "  return a[i]",
  "set(i, x)",
  "  a[i] = x",
  "insert(i, x)",
  "  for k from n down to i + 1",
  "    a[k] = a[k - 1]",
  "  a[i] = x, n = n + 1",
  "delete(i)",
  "  for k from i to n - 2",
  "    a[k] = a[k + 1]",
  "  n = n - 1",
];

export function run(t, { values, ops }) {
  const s = new ArrayTrace(t, values.slice(0, CAPACITY));
  let n = s.a.length;
  let nextId = n;
  while (s.a.length < CAPACITY) s.a.push(null);
  const show = (line, note, extra = {}) => s.show(line, note, { range: n ? [0, n - 1] : null, ...extra, vars: { n, ...extra.vars } });
  show(null, `An array keeps its values side by side. This one has room for ${CAPACITY} and holds ${n}.`);

  for (const { name, index: i, value: x } of ops) {
    const limit = name === "insert" ? n : n - 1;
    if (i < 0 || i > limit) {
      show(null, `${name} ${i} is not possible. The slot must be from 0 to ${limit}.`);
      continue;
    }
    if (name === "get") show(1, `Slot ${i} holds ${s.value(i)}. The computer jumps straight there, however long the array is.`, { look: [i] });
    if (name === "set") {
      const old = s.value(i);
      s.a[i] = { id: nextId++, v: x };
      t.writes++;
      show(3, `Slot ${i} changes from ${old} to ${x}. Nothing else moves.`, { move: [i] });
    }
    if (name === "insert") {
      if (n === CAPACITY) {
        show(4, `The array is full, so ${x} cannot be inserted.`);
        continue;
      }
      show(4, `Insert ${x} at slot ${i}. Everything from there on has to make room.`, {
        look: i < n ? [i] : [],
        ask: choose("How many values have to move?", [n - i, n, 1, 0], n - i, `Slots ${i} to ${n - 1} hold ${plural(n - i, "value")}.`),
      });
      for (let k = n; k > i; k--) {
        s.a[k] = s.a[k - 1];
        s.a[k - 1] = null;
        t.writes++;
        show(6, `Move ${s.value(k)} from slot ${k - 1} to slot ${k}.`, { move: [k], pointers: { k }, range: [0, n] });
      }
      s.a[i] = { id: nextId++, v: x };
      n++;
      t.writes++;
      show(7, `Put ${x} into slot ${i}.`, { move: [i] });
    }
    if (name === "delete") {
      const gone = s.value(i);
      show(8, `Delete ${gone} from slot ${i}. The gap has to be closed.`, { look: [i] });
      s.a[i] = null;
      for (let k = i; k < n - 1; k++) {
        s.a[k] = s.a[k + 1];
        s.a[k + 1] = null;
        t.writes++;
        show(10, `Move ${s.value(k)} from slot ${k + 1} to slot ${k}.`, { move: [k], pointers: { k } });
      }
      n--;
      show(11, `${gone} is gone, and the array now holds ${plural(n, "value")}.`);
    }
  }
  return s.a.filter(Boolean).map((c) => c.v);
}
