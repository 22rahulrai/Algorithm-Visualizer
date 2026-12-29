import { findTopic, sorts, topics } from "../algorithms/index.js";
import { initialInput, parseInput } from "./input.js";

/*
 * The whole setup lives after the # in the address, so a link needs no server:
 *   #/bubble-sort?values=5,3,8&step=4
 */
export const comparePage = {
  id: "compare",
  fields: [
    { key: "values", kind: "numbers", label: "Your numbers", initial: "29, 10, 14, 37, 13, 5, 22, 8", min: 2, max: 16 },
    ...["a", "b"].map((key, i) => ({
      key, kind: "select", label: i ? "Second algorithm" : "First algorithm", initial: i ? "merge-sort" : "bubble-sort",
      options: Object.fromEntries(sorts.map((s) => [s.id, s.name])),
    })),
  ],
};

export const findPage = (id) => (id === "compare" ? comparePage : findTopic(id));

export function buildHash(id, raw, step = 0) {
  const params = new URLSearchParams();
  Object.entries(raw).forEach(([k, v]) => params.set(k, v.replace(/;/g, ",").replace(/[[\](){}]/g, " ").replace(/\s*,\s*/g, ",").trim()));
  if (step) params.set("step", String(step));
  return `#/${id}?${params.toString().replace(/%2C/g, ",")}`;
}

export function readHash(hash) {
  const [path, query = ""] = hash.replace(/^#\/?/, "").split("?");
  const page = findPage(path);
  if (!page) {
    return { id: topics[0].id, raw: initialInput(topics[0]), step: 0, problem: path ? "That link does not match any topic, so here is bubble sort." : null };
  }
  const params = new URLSearchParams(query);
  const raw = initialInput(page);
  page.fields.forEach(({ key }) => {
    if (params.has(key)) raw[key] = params.get(key).replace(/,(?=\S)/g, ", ");
  });
  const parsed = parseInput(page, raw);
  if (!parsed.ok) {
    return { id: page.id, raw: initialInput(page), step: 0, problem: `The link had input that does not work here: ${Object.values(parsed.errors)[0]} Showing the example instead.` };
  }
  const step = Number(params.get("step"));
  return { id: page.id, raw, step: Number.isInteger(step) && step > 0 ? step : 0, problem: null };
}
