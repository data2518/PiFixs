import { readFileSync } from "node:fs";
import { tokenize, normalize } from "./analyzer.js";

const load = (name) =>
  JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), "utf8"));

const knowledge = load("knowledge.json");
const sources = new Map(load("sources.json").map((s) => [s.id, s]));

const docs = knowledge.map((entry) => {
  const text = [entry.question, entry.answer, ...(entry.keywords ?? [])].join(" ");
  const tokens = tokenize(text);
  return { entry, tokens: new Set(tokens), text: normalize(text) };
});

const docFrequency = new Map();
for (const doc of docs) {
  for (const token of doc.tokens) {
    docFrequency.set(token, (docFrequency.get(token) ?? 0) + 1);
  }
}

const idf = (token) =>
  Math.log(1 + docs.length / (1 + (docFrequency.get(token) ?? 0)));

export function retrieve(query, { limit = 4, minScore = 0.5 } = {}) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  const scored = docs.map((doc) => {
    let score = 0;
    for (const token of queryTokens) {
      if (doc.tokens.has(token)) score += idf(token);
      else if (doc.text.includes(token)) score += idf(token) * 0.5;
    }
    return { entry: doc.entry, score: score / queryTokens.length };
  });

  return scored
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry, score }) => ({
      ...entry,
      score,
      sourceInfo: sources.get(entry.source) ?? null,
    }));
}
