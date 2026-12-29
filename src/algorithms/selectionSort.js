import { ArrayTrace, plural, yesNo } from "./tracer.js";

export const code = [
  "for i from 0 to n - 2",
  "  min = i",
  "  for j from i + 1 to n - 1",
  "    if a[j] < a[min]",
  "      min = j",
  "  swap a[i] and a[min]",
];

export function run(t, { values }) {
  const s = new ArrayTrace(t, values);
  const n = values.length;
  let swaps = 0;
  s.show(0, "Selection sort finds the smallest remaining value and puts it at the front. Then it repeats for the rest.");

  for (let i = 0; i < n - 1; i++) {
    let min = i;
    const range = [i, n - 1];
    s.show(1, `We are filling slot ${i}. Start by assuming ${s.value(i)} is the smallest.`, { key: [min], pointers: { i, min }, range, vars: { i, min } });

    for (let j = i + 1; j < n; j++) {
      const candidate = s.value(j);
      const best = s.value(min);
      t.compares++;
      s.show(3, `Is ${candidate} smaller than ${best}, the smallest so far?`, {
        look: [j], key: [min], pointers: { i, j, min }, range, vars: { i, j, min },
        ask: yesNo(`Does ${candidate} become the new smallest?`, candidate < best,
          candidate < best ? `${candidate} is smaller than ${best}.` : `${candidate} is not smaller than ${best}, so ${best} keeps its title.`),
      });
      if (candidate < best) {
        min = j;
        s.show(4, `Yes. ${candidate} is the new smallest, so remember slot ${j}.`, { key: [min], pointers: { i, j, min }, range, vars: { i, j, min } });
      }
    }

    const smallest = s.value(min);
    if (min !== i) {
      const old = s.value(i);
      s.swap(i, min);
      swaps++;
      s.show(5, `${smallest} is the smallest of what was left. Swap it with ${old} in slot ${i}.`, { move: [i, min], pointers: { i, min }, range, vars: { i, min } });
    } else {
      s.show(5, `${smallest} was already in the right slot, so nothing moves.`, { key: [i], pointers: { i, min }, range, vars: { i, min } });
    }
    s.finish(i);
  }

  s.finish(...s.a.keys());
  s.show(null, `Sorted, using ${plural(t.compares, "comparison")} but only ${plural(swaps, "swap")}. Few swaps is what selection sort is good at.`);
  return s.a.map((x) => x.v);
}
