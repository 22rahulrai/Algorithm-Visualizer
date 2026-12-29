import { choose, plural } from "./tracer.js";
import { painter, row } from "./diagram.js";

export const countingCode = [
  "count = ten zeros",
  "for each x in a",
  "  count[x] = count[x] + 1",
  "for x from 0 to 9",
  "  write x into a, count[x] times",
];

export function runCounting(t, { values }) {
  const paint = painter(t);
  const count = Array(10).fill(0);
  const out = [];
  const digits = [...count.keys()];
  const show = (line, note, { i = -1, x = -1, mark = "look", ask = null } = {}) => paint(line, note, {
    ask,
    tables: [
      { label: "Your array", head: values.map((_, k) => k), rows: [row("a", values, { [i]: "look" })] },
      { label: "How many of each digit", head: digits, rows: [row("count", count, { [x]: mark })] },
      { label: "Result", head: values.map((_, k) => k), rows: [row("a", values.map((_, k) => out[k] ?? ""), Object.fromEntries(out.map((_, k) => [k, "done"])))] },
    ],
  });
  show(0, "Counting sort never compares two values. It counts how often each digit appears, then writes them out in order.");
  values.forEach((x, i) => {
    show(1, `Read slot ${i}. It holds ${x}.`, { i });
    count[x]++;
    t.writes++;
    show(2, `Add one to the counter for ${x}. We have seen it ${plural(count[x], "time")}.`, { i, x, mark: "move" });
  });
  digits.forEach((x) => {
    if (!count[x]) return;
    show(3, `The counter for ${x} says ${count[x]}.`, { x, ask: choose(`How many times is ${x} written?`, [count[x], count[x] + 1, 0], count[x], `count[${x}] is ${count[x]}.`) });
    for (let k = 0; k < count[x]; k++) out.push(x);
    t.writes += count[x];
    show(4, `Write ${x} ${plural(count[x], "time")}.`, { x, mark: "move" });
  });
  show(null, `Sorted with no comparisons at all. The work is ${values.length} values plus 10 counters.`);
  return out;
}

export const radixCode = [
  "for place in ones, tens, hundreds",
  "  for each x in a, left to right",
  "    d = digit of x at this place",
  "    add x to the end of bucket d",
  "  collect buckets 0 to 9 back into a",
];

export function runRadix(t, { values }) {
  const paint = painter(t);
  let a = [...values];
  const passes = String(Math.max(...values)).length;
  let buckets = [];
  const show = (line, note, { i = -1, d = -1, done = false, ask = null } = {}) => paint(line, note, {
    ask,
    tables: [
      { label: "Array", head: a.map((_, k) => k), rows: [row("a", a, done ? Object.fromEntries(a.map((_, k) => [k, "done"])) : { [i]: "look" })] },
      { label: "Buckets", rows: buckets.map((b, k) => row(String(k), b, k === d ? { [b.length - 1]: "move" } : {})) },
    ],
  });
  buckets = Array.from({ length: 10 }, () => []);
  show(null, "Radix sort sorts by one digit at a time, starting from the last digit. Each digit has its own bucket.");
  for (let p = 0; p < passes; p++) {
    const place = ["ones", "tens", "hundreds"][p];
    show(0, `Now sort by the ${place} digit.`);
    a.forEach((x, i) => {
      const d = Math.floor(x / 10 ** p) % 10;
      if (i < 3) show(2, `Look at the ${place} digit of ${x}.`, { i, ask: choose(`Which bucket does ${x} go into?`, [d, x % 10, Math.floor(x / 10) % 10, (d + 1) % 10].slice(0, 4), d, `Its ${place} digit is ${d}.`) });
      buckets[d].push(x);
      t.writes++;
      show(3, `The ${place} digit of ${x} is ${d}, so it joins bucket ${d}.`, { i, d });
    });
    a = buckets.flat();
    buckets = Array.from({ length: 10 }, () => []);
    show(4, `Collect the buckets from 0 to 9. Values with the same digit keep their order, which is why earlier passes are not lost.`);
  }
  show(null, `Sorted in ${plural(passes, "pass").replace("passs", "passes")}, one for each digit, with no comparisons.`, { done: true });
  return a;
}
