const segmenter = new Intl.Segmenter(["th", "en"], { granularity: "word" });

const STOPWORDS = new Set([
  "และ", "หรือ", "ที่", "คือ", "เป็น", "ใน", "ของ", "ได้", "ไหม", "ไม่", "มี", "จะ", "ให้",
  "กับ", "การ", "ความ", "อะไร", "อย่างไร", "ยังไง", "ครับ", "ค่ะ", "คะ", "นะ", "หน่อย",
  "the", "a", "an", "is", "are", "of", "to", "in", "and", "or", "how", "what", "do", "does",
  "i", "you", "it", "my", "can", "for", "on",
]);

export function tokenize(text) {
  const tokens = [];
  for (const { segment, isWordLike } of segmenter.segment(String(text).toLowerCase())) {
    if (!isWordLike) continue;
    const word = segment.trim();
    if (word.length < 2 || STOPWORDS.has(word)) continue;
    tokens.push(word);
  }
  return tokens;
}

export function normalize(text) {
  return String(text).toLowerCase().replace(/\s+/g, " ").trim();
}
