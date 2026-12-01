import { check } from "./guardrails.js";
import { retrieve } from "./retriever.js";
import { answer } from "./llm.js";

const MAX_TURNS = 6;

export function createChat() {
  const history = [];

  function remember(question, reply) {
    history.push({ role: "user", content: question });
    history.push({ role: "assistant", content: reply });
    while (history.length > MAX_TURNS * 2) history.shift();
  }

  async function send(question) {
    const verdict = check(question);
    if (!verdict.allowed) {
      remember(question, verdict.reply);
      return { text: verdict.reply, sources: [], blocked: verdict.rule };
    }

    const passages = retrieve(question);
    const text = await answer({ question, passages, history });
    const sources = [
      ...new Map(
        passages.filter((p) => p.sourceInfo).map((p) => [p.sourceInfo.id, p.sourceInfo]),
      ).values(),
    ];

    remember(question, text);
    return { text, sources, blocked: null };
  }

  return { send, reset: () => (history.length = 0) };
}

export function format({ text, sources }) {
  if (sources.length === 0) return text;
  const list = sources.map((s) => `- ${s.name}: ${s.url}`).join("\n");
  return `${text}\n\nแหล่งข้อมูล:\n${list}`;
}
