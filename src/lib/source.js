// A sample line can end in "//@3" or "#@3,4": the pseudocode lines it belongs to.
export function parseSource(text) {
  return text.split("\n").map((line) => {
    const match = line.match(/^(.*?)\s*(?:\/\/|#)@([\d,]+)$/);
    return match ? { text: match[1], steps: match[2].split(",").map(Number) } : { text: line, steps: [] };
  });
}

export const LANGUAGES = {
  pseudo: { name: "Pseudocode" },
  cpp: { name: "C++", load: () => import("../code/cpp.js"), note: "Put #include <bits/stdc++.h> and using namespace std; at the top." },
  java: { name: "Java", load: () => import("../code/java.js"), note: "Put import java.util.*; at the top and the methods inside a class." },
  python: { name: "Python", load: () => import("../code/python.js"), note: null },
  csharp: { name: "C#", load: () => import("../code/csharp.js"), note: "Put using System; using System.Linq; and using System.Collections.Generic; at the top and the methods inside a class." },
};
