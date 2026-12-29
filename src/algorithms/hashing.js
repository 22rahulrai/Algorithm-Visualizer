import { choose, plural } from "./tracer.js";
import { painter, row } from "./diagram.js";

const M = 11;
const mod = (x, m) => ((x % m) + m) % m;
const h2 = (x) => 7 - mod(x, 7);

export const methods = { linear: "Linear probing", quadratic: "Quadratic probing", double: "Double hashing", chaining: "Separate chaining" };
const step = { linear: "slot = (home + i) mod 11", quadratic: "slot = (home + i * i) mod 11", double: "slot = (home + i * (7 - x mod 7)) mod 11" };

export const code = ({ method }) => method === "chaining"
  ? ["insert(x)", "  home = x mod 11", "  add x to the end of list[home]", "find(x)", "  search list[x mod 11] for x", "delete(x)", "  remove x from list[x mod 11]"]
  : ["insert(x)", "  home = x mod 11", `  for i = 0, 1, 2, ...: ${step[method]}`, "    if slot is free: put x there", "find(x)", "  try the same slots, in the same order", "    stop at x, or at an empty slot", "delete(x)", "  find x, then mark its slot as deleted"];

export function run(t, { method, ops }) {
  return method === "chaining" ? runChaining(t, ops) : runProbing(t, ops, method);
}

function runChaining(t, ops) {
  const paint = painter(t);
  const lists = Array.from({ length: M }, () => []);
  const show = (line, note, { h = -1, k = -1, mark = "look", ask = null } = {}) =>
    paint(line, note, { ask, tables: [{ label: "Each slot holds a list", rows: lists.map((l, i) => row(String(i), l.length ? l : [""], i === h ? { [Math.max(0, k)]: mark } : {})) }] });
  show(null, "A hash function turns a value into a slot number. Here it is x mod 11. If two values want the same slot, they share a list.");
  for (const { name, value: x } of ops) {
    const h = mod(x, M);
    if (name === "insert") {
      show(1, `Where does ${x} go?`, { ask: choose(`What is ${x} mod 11?`, [h, mod(h + 1, M), mod(h + 4, M)], h, `${x} mod 11 is ${h}.`) });
      if (lists[h].includes(x)) {
        show(2, `${x} is already in list ${h}.`, { h, k: lists[h].indexOf(x) });
        continue;
      }
      const crowd = lists[h].length;
      lists[h].push(x);
      t.writes++;
      show(2, `${x} mod 11 is ${h}. ${crowd ? `Slot ${h} is taken, so ${x} joins the list there. This is a collision.` : `Put ${x} in list ${h}.`}`, { h, k: crowd, mark: "move" });
      continue;
    }
    const line = name === "find" ? 4 : 6;
    let k = 0;
    while (k < lists[h].length && lists[h][k] !== x) {
      t.compares++;
      show(line, `Look in list ${h}. ${lists[h][k]} is not ${x}.`, { h, k: k++ });
    }
    if (k === lists[h].length) {
      show(line, `The end of list ${h}. ${x} is not in the table.`, { h });
      continue;
    }
    show(line, `Found ${x} in list ${h}.`, { h, k, mark: "done" });
    if (name === "delete") {
      lists[h].splice(k, 1);
      show(6, `Remove ${x} from list ${h}.`, { h });
    }
  }
  return lists;
}

function runProbing(t, ops, method) {
  const paint = painter(t);
  const slots = Array(M).fill(null);
  const DEL = "deleted";
  const offset = { linear: (i) => i, quadratic: (i) => i * i, double: (i, x) => i * h2(x) }[method];
  const jump = { linear: "one slot further each time", quadratic: "1, 4, 9 and so on slots from home", double: "a step size that depends on the value itself" }[method];
  const show = (line, note, { at = -1, mark = "look", tried = [], ask = null } = {}) =>
    paint(line, note, {
      ask, aux: [{ label: "Slots tried", items: tried.map(String) }],
      tables: [{ label: "Hash table", head: slots.map((_, i) => i), rows: [row("table", slots.map((s) => (s === DEL ? "×" : s ?? "")), { [at]: mark })] }],
    });
  show(null, `The home slot of x is x mod 11. If it is taken, ${methods[method].toLowerCase()} tries ${jump}.`);
  for (const { name, value: x } of ops) {
    const home = mod(x, M);
    const tried = [];
    const inserting = name === "insert";
    let free = -1;
    let found = -1;
    if (inserting) show(1, `Where does ${x} go?`, { ask: choose(`What is ${x} mod 11?`, [home, mod(home + 1, M), mod(home + 4, M)], home, `${x} mod 11 is ${home}.`) });
    for (let i = 0; i < M; i++) {
      const at = mod(home + offset(i, x), M);
      tried.push(at);
      t.compares++;
      const s = slots[at];
      if (s === x) {
        found = at;
        break;
      }
      if (s === DEL && free < 0) free = at;
      if (s === null) {
        if (free < 0) free = at;
        if (!inserting) show(6, `Slot ${at} is empty. If ${x} were in the table we would have met it by now.`, { at, tried: [...tried] });
        break;
      }
      show(inserting ? 2 : 5, s === DEL ? `Slot ${at} had a value that was deleted. Keep looking, ${x} could be further on.` : `Slot ${at} holds ${s}${inserting ? ". That is a collision, so try the next one" : `, not ${x}`}.`, { at, tried: [...tried] });
    }
    if (inserting) {
      if (found >= 0) show(2, `${x} is already in slot ${found}.`, { at: found, tried });
      else if (free < 0) show(2, `No free slot after ${plural(M, "try").replace("trys", "tries")}, so ${x} cannot be added. A real table would grow before it got this full.`, { tried });
      else {
        slots[free] = x;
        t.writes++;
        show(3, `Slot ${free} is free, so ${x} goes there after ${tried.length === 1 ? "one try" : `${tried.length} tries`}.`, { at: free, mark: "move", tried });
      }
    } else if (found >= 0) {
      show(name === "find" ? 6 : 8, `Found ${x} in slot ${found}.`, { at: found, mark: "done", tried });
      if (name === "delete") {
        slots[found] = DEL;
        show(8, `Mark slot ${found} as deleted, not empty. An empty slot would stop later searches too early.`, { at: found, mark: "move" });
      }
    } else show(name === "find" ? 6 : 8, `${x} is not in the table.`, { tried });
  }
  return slots;
}
