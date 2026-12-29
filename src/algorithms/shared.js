// Fields, examples and colours that several topics use.
export const array = (value) => ({ key: "values", kind: "numbers", label: "Your numbers", initial: value, min: 2, max: 16 });
export const tree = (value) => ({ key: "values", kind: "numbers", label: "Values, in the order they are inserted", initial: value, min: 1, max: 15 });
export const target = (value) => ({ key: "target", kind: "number", label: "Find", initial: value });

export const sortExamples = [
  { name: "Mixed", input: { values: "29, 10, 14, 37, 13, 5" } },
  { name: "Already sorted", input: { values: "3, 8, 12, 20, 31, 45" } },
  { name: "Reversed", input: { values: "45, 31, 20, 12, 8, 3" } },
  { name: "Nearly sorted", input: { values: "3, 8, 20, 12, 31, 45" } },
  { name: "Repeated values", input: { values: "7, 3, 7, 1, 3, 7" } },
];
export const sortFields = [array("29, 10, 14, 37, 13, 5")];
export const sortLegend = { look: "Being compared", move: "Just moved", done: "In its final place" };
