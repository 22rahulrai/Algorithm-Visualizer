import { ArrayTrace, plural, yesNo } from "./tracer.js";

export const code = [
  "quickSort(lo, hi)",
  "  if lo >= hi: return",
  "  pivot = a[hi]",
  "  p = lo",
  "  for i from lo to hi - 1",
  "    if a[i] < pivot",
  "      swap a[i] and a[p]",
  "      p = p + 1",
  "  swap a[p] and a[hi]",
  "  quickSort(lo, p - 1)",
  "  quickSort(p + 1, hi)",
];

export const randomCode = [code[0], code[1], "  swap a random value from lo..hi into a[hi]", ...code.slice(2)];

// Pass a random() to choose the pivot at random; its code has one extra line.
export function run(t, { values }, random = null) {
  const s = new ArrayTrace(t, values);
  const at = (line) => (random && line >= 2 ? line + 1 : line);
  s.show(at(0), "Quick sort picks one value, the pivot, and moves smaller values to its left. Then it does the same on each side.");

  const sort = (lo, hi) => {
    if (lo > hi) return;
    const range = [lo, hi];
    if (lo === hi) {
      s.finish(lo);
      s.show(at(1), `Only ${s.value(lo)} is left in this part, so it is already in place.`, { range, vars: { lo, hi } });
      return;
    }
    if (random) {
      const r = lo + Math.floor(random() * (hi - lo + 1));
      if (r !== hi) s.swap(r, hi);
      s.show(2, `Pick a random slot between ${lo} and ${hi}. It is slot ${r}, so its value moves to the end to be the pivot.`, { move: [r, hi], range, vars: { lo, hi } });
    }
    const pivot = s.value(hi);
    let p = lo;
    s.show(at(2), `Take the last value, ${pivot}, as the pivot. p marks where the next smaller value will go.`, { key: [hi], range, pointers: { p, pivot: hi }, vars: { lo, hi, pivot, p } });

    for (let i = lo; i < hi; i++) {
      const v = s.value(i);
      const pointers = { p, i, pivot: hi };
      t.compares++;
      s.show(at(5), `Is ${v} smaller than the pivot, ${pivot}?`, {
        look: [i], key: [hi], range, pointers, vars: { lo, hi, pivot, p, i },
        ask: yesNo(`Does ${v} belong on the left side?`, v < pivot,
          v < pivot ? `${v} is smaller than ${pivot}.` : `${v} is not smaller than ${pivot}, so it stays on the right side.`),
      });
      if (v < pivot) {
        const other = s.value(p);
        if (p !== i) s.swap(i, p);
        const note = p === i ? `${v} is smaller and already in the right spot. Move p forward.` : `${v} is smaller, so swap it with ${other}. Move p forward.`;
        p++;
        s.show(at(6), note, { move: p - 1 === i ? [i] : [i, p - 1], key: [hi], range, pointers: { p, i, pivot: hi }, vars: { lo, hi, pivot, p, i } });
      }
    }

    if (p !== hi) s.swap(p, hi);
    s.finish(p);
    s.show(at(8), `Put the pivot at slot ${p}. Smaller values are on its left and the rest are on its right, so ${pivot} is in its final place.`, { range, pointers: { p }, vars: { lo, hi, pivot, p } });
    sort(lo, p - 1);
    sort(p + 1, hi);
  };

  sort(0, values.length - 1);
  s.show(null, `Sorted, using ${plural(t.compares, "comparison")}. A pivot near the middle splits the work evenly. A bad pivot does not.`);
  return s.a.map((x) => x.v);
}

// The same "random" numbers every time, so a shared link shows the same run.
export function runRandom(t, input) {
  let seed = 11;
  return run(t, input, () => (seed = (seed * 48271) % 2147483647) / 2147483647);
}
