import { choose, plural } from "./tracer.js";
import { layoutForest, painter, row } from "./diagram.js";

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export const arrayCode = [
  "rank each suffix by its first letter",
  "for k = 1, 2, 4, ...",
  "  give suffix i the pair (rank[i], rank[i + k])",
  "  sort the suffixes by their pairs",
  "  new rank = position, equal pairs share a rank",
  "  if all ranks are different: stop",
];

export function runArray(t, { text }) {
  const s = `${text}$`;
  const n = s.length;
  const paint = painter(t);
  let sa = [...Array(n).keys()];
  const letters = [...new Set(s)].sort(cmp);
  let rank = [...s].map((c) => letters.indexOf(c));
  const show = (line, note, { pairs = null, done = false, ask = null } = {}) => paint(line, note, {
    ask,
    tables: [{ label: `Suffixes of ${s}`, wide: true, head: pairs ? ["suffix", "rank", "pair"] : ["suffix", "rank"], rows: sa.map((i) => row(String(i), [s.slice(i), rank[i], ...(pairs ? [`(${pairs[i].join(", ")})`] : [])], done ? { 0: "done" } : pairs ? { 2: "look" } : {})) }],
  });
  show(null, `A suffix is the end of a word. ${s} has ${n} of them. $ marks the end and comes before every letter. We want them in dictionary order.`);
  sa.sort((x, y) => rank[x] - rank[y] || x - y);
  show(0, "Sort by the first letter only. Suffixes with the same first letter share a rank for now.");
  for (let k = 1; k < n && new Set(rank).size < n; k *= 2) {
    const pairs = rank.map((r, i) => [r, i + k < n ? rank[i + k] : -1]);
    show(2, `Now compare the first ${2 * k} letters. We do not need to read them: the rank of suffix i covers the first ${k}, and the rank of suffix i + ${k} covers the next ${k}.`, { pairs });
    const by = (x, y) => pairs[x][0] - pairs[y][0] || pairs[x][1] - pairs[y][1];
    sa.sort((x, y) => by(x, y) || x - y);
    t.compares += n;
    show(3, "Sort by the pairs.", { pairs });
    const next = Array(n).fill(0);
    for (let p = 1; p < n; p++) next[sa[p]] = next[sa[p - 1]] + (by(sa[p - 1], sa[p]) ? 1 : 0);
    rank = next;
    const all = new Set(rank).size === n;
    show(4, `Give new ranks. ${all ? "All ranks are different now, so the order is final." : `${plural(new Set(rank).size, "different rank")} for ${n} suffixes, so some are still tied.`}`, { ask: choose("Are we finished?", ["Yes", "No"], all ? "Yes" : "No", all ? "No two suffixes share a rank." : "Some suffixes still share a rank.") });
  }
  show(5, `The suffix array is ${sa.join(", ")}. All places where a word occurs are now next to each other, so it can be found by binary search.`, { done: true });
  return sa;
}

export const treeCode = [
  "for each suffix of the text",
  "  walk down from the root while letters match",
  "  if we stop in the middle of an edge: split it",
  "  add a leaf for the letters that are left",
];

export function runTree(t, { text }) {
  const s = `${text}$`;
  const paint = painter(t);
  let id = 0;
  const node = (label = "", leaf = null) => ({ id: id++, label, leaf, kids: [] });
  const root = node();
  const view = (x) => ({ id: x.id, text: x.leaf === null ? "" : String(x.leaf), label: x.label, children: [...x.kids].sort((a, b) => cmp(a.label, b.label)).map(view) });
  const show = (line, note, marks = {}, ask = null) => paint(line, note, { ...layoutForest([view(root)], { gapX: 92, gapY: 104 }), marks, ask });
  show(null, `A suffix tree holds every ending of ${s}. Read the letters from the root down to a leaf to get one suffix. The number in the leaf says where it starts.`);
  for (let i = 0; i < s.length; i++) {
    let rest = s.slice(i);
    const start = rest;
    let at = root;
    for (;;) {
      const kid = at.kids.find((k) => k.label[0] === rest[0]);
      t.compares++;
      if (!kid) {
        const leaf = node(rest, i);
        at.kids.push(leaf);
        t.writes++;
        show(3, at === root ? `Add suffix ${i}, ${start}. No edge at the root starts with ${rest[0]}, so it gets its own.` : `Add a leaf for what is left: ${rest}. That is suffix ${i}, ${start}.`, { [leaf.id]: "move" });
        break;
      }
      let k = 0;
      while (k < kid.label.length && kid.label[k] === rest[k]) k++;
      const whole = k === kid.label.length;
      show(1, `Add suffix ${i}, ${start}. The edge ${kid.label} matches the first ${plural(k, "letter")} of ${rest}.`, { [kid.id]: "look" }, choose("Do we have to split this edge?", ["Yes", "No"], whole ? "No" : "Yes", whole ? "The whole edge matches, so we walk on." : "Only part of the edge matches."));
      if (whole) at = kid;
      else {
        const mid = node(kid.label.slice(0, k));
        at.kids[at.kids.indexOf(kid)] = mid;
        kid.label = kid.label.slice(k);
        mid.kids.push(kid);
        t.writes++;
        show(2, `Split the edge after ${mid.label}. The old part, ${kid.label}, hangs below the new node.`, { [mid.id]: "move" });
        at = mid;
      }
      rest = rest.slice(k);
    }
  }
  const count = (x) => 1 + x.kids.reduce((n, k) => n + count(k), 0);
  show(null, `Finished: ${s.length} leaves, one for each suffix. To find a word, walk down from the root letter by letter. The time depends on the word, not on the text.`);
  return { leaves: s.length, nodes: count(root) };
}
