import { ArrayTrace, plural, yesNo } from "./tracer.js";

export const code = [
  "for i from 1 to n - 1",
  "  key = a[i]",
  "  j = i - 1",
  "  while j >= 0 and a[j] > key",
  "    a[j + 1] = a[j]",
  "    j = j - 1",
  "  a[j + 1] = key",
];

export function run(t, { values }) {
  const s = new ArrayTrace(t, values);
  const n = values.length;
  const belowLabel = "Key, held out of the array";
  s.show(0, "Insertion sort works like sorting playing cards in your hand: take the next card and slide it into place.", { belowLabel });

  for (let i = 1; i < n; i++) {
    const item = s.a[i];
    const key = item.v;
    let j = i - 1;
    s.a[i] = null;
    s.below = [{ item, slot: i }];
    s.show(1, `Take out ${key}. Everything to its left is already in order among itself.`, { pointers: { i, j }, range: [0, i], vars: { i, j, key }, belowLabel });

    while (j >= 0) {
      const v = s.value(j);
      s.below = [{ item, slot: j + 1 }];
      t.compares++;
      s.show(3, `Compare ${v} with the key, ${key}.`, {
        look: [j], pointers: { j }, range: [0, i], vars: { i, j, key }, belowLabel,
        ask: yesNo(`Does ${v} have to shift right?`, v > key,
          v > key ? `${v} is bigger than ${key}, so it must make room.` : `${v} is not bigger than ${key}, so the key goes right after it.`),
      });
      if (v <= key) break;
      s.a[j + 1] = s.a[j];
      s.a[j] = null;
      t.writes++;
      s.show(4, `${v} is bigger than ${key}, so it shifts one slot right to make room.`, { move: [j + 1], pointers: { j }, range: [0, i], vars: { i, j, key }, belowLabel });
      j--;
    }

    s.a[j + 1] = item;
    s.below = [];
    t.writes++;
    const reason = j < 0 ? "Nothing is left to compare with" : `${s.value(j)} is not bigger than ${key}`;
    s.show(6, `${reason}, so ${key} drops into slot ${j + 1}. Slots 0 to ${i} are now in order.`, { move: [j + 1], range: [0, i], vars: { i, j, key }, belowLabel });
  }

  s.finish(...s.a.keys());
  s.show(null, `Sorted, using ${plural(t.compares, "comparison")}. The closer the input is to sorted, the fewer it needs.`, { belowLabel });
  return s.a.map((x) => x.v);
}
