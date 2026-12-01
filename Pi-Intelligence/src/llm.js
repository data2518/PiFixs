const SYSTEM_PROMPT = `You are a Pi Network system and safety assistant.
Answer ONLY from the CONTEXT passages provided. Do not answer from memory.
If the context does not cover the question, say you could not find it and point to minepi.com.
Never give buy, sell, exchange, price or investment advice. Never ask for a passphrase.
Reply in the same language as the user, concisely.`;

function buildContext(passages) {
  return passages
    .map((p, i) => `[${i + 1}] ${p.question}\n${p.answer}`)
    .join("\n\n");
}

function extractiveAnswer(passages) {
  return passages
    .slice(0, 2)
    .map((p) => p.answer)
    .join("\n\n");
}

export async function answer({ question, passages, history = [] }) {
  if (passages.length === 0) {
    return "ไม่พบข้อมูลที่เกี่ยวข้องในฐานความรู้ กรุณาตรวจสอบจาก minepi.com หรือบล็อกทางการของ Pi";
  }

  const { LLM_BASE_URL, LLM_API_KEY, LLM_MODEL } = process.env;
  if (!LLM_BASE_URL || !LLM_API_KEY || !LLM_MODEL) {
    return extractiveAnswer(passages);
  }

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    {
      role: "user",
      content: `CONTEXT:\n${buildContext(passages)}\n\nQUESTION: ${question}`,
    },
  ];

  try {
    const response = await fetch(`${LLM_BASE_URL.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LLM_API_KEY}`,
      },
      body: JSON.stringify({ model: LLM_MODEL, messages, temperature: 0.2 }),
    });
    if (!response.ok) throw new Error(`LLM request failed: ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || extractiveAnswer(passages);
  } catch {
    return extractiveAnswer(passages);
  }
}
