import { choose } from "./tracer.js";
import { painter, row } from "./diagram.js";

export const code = [
  "set(i)",
  "  S = S OR (1 << i)",
  "clear(i)",
  "  S = S AND NOT (1 << i)",
  "toggle(i)",
  "  S = S XOR (1 << i)",
  "check(i)",
  "  return (S AND (1 << i)) != 0",
  "lowbit()",
  "  return S AND -S",
];

const bits = (n) => (n & 255).toString(2).padStart(8, "0").split("");

export function run(t, { start, ops }) {
  const paint = painter(t);
  let S = start;
  const show = (line, note, { rows = [], i = null, mark = "look", ask = null } = {}) => paint(line, note, {
    ask, vars: { S },
    tables: [{
      label: "Bit number", head: [7, 6, 5, 4, 3, 2, 1, 0],
      rows: [row("S", bits(S), i === null ? {} : { [7 - i]: mark }), ...rows.map(([name, value]) => row(name, bits(value), i === null ? {} : { [7 - i]: "key" }))],
    }],
  });
  show(null, `A bitmask stores eight yes or no answers in one number. ${S} is ${bits(S).join("")} in binary.`);
  const info = {
    set: [1, "OR", (m) => S | m, "turns the bit on and leaves the others alone"],
    clear: [3, "AND NOT", (m) => S & ~m, "turns the bit off and leaves the others alone"],
    toggle: [5, "XOR", (m) => S ^ m, "flips the bit"],
  };
  for (const { name, bit: i } of ops) {
    if (name === "lowbit") {
      const low = S & -S;
      if (!S) show(9, "S is 0, so there is no bit that is on.");
      else show(9, `-S flips every bit and adds one. AND keeps only the lowest bit that is on: bit ${Math.log2(low)}, worth ${low}.`, { rows: [["-S", -S], ["S AND -S", low]], i: Math.log2(low) });
      continue;
    }
    if (i < 0 || i > 7) {
      show(null, `There is no bit ${i}. Use a bit from 0 to 7.`);
      continue;
    }
    const m = 1 << i;
    const on = Boolean(S & m);
    if (name === "check") {
      show(7, `Make a mask with only bit ${i} on.`, { rows: [["1 << i", m]], i, ask: choose(`Is bit ${i} on?`, ["Yes", "No"], on ? "Yes" : "No", `Bit ${i} of S is ${on ? 1 : 0}.`) });
      show(7, `S AND the mask is ${S & m}. ${on ? "That is not 0, so the bit is on." : "That is 0, so the bit is off."}`, { rows: [["1 << i", m], ["AND", S & m]], i });
      continue;
    }
    const [line, op, apply, why] = info[name];
    const next = apply(m);
    show(line, `Make a mask with only bit ${i} on. It is worth ${m}.`, { rows: [["1 << i", m]], i, ask: choose("What will S be?", [next, S, S + m, m], next, `${op} ${why}.`) });
    S = next;
    t.writes++;
    show(line, `${op} ${why}. S is now ${S}.`, { i, mark: "move" });
  }
  return S;
}
