import { FAQ_ENTRIES, type FaqLanguage } from "@/lib/faq"
import { KNOWLEDGE_BASE } from "@/lib/knowledge-base"

export type RetrievedDocument = {
  id: string
  source: "faq" | "knowledge-base"
  title: string
  text: string
}

const MAX_DOCUMENTS = 3
const MAX_CHARS_PER_DOCUMENT = 1200

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 2)
}

function clip(text: string): string {
  return text.length > MAX_CHARS_PER_DOCUMENT ? `${text.slice(0, MAX_CHARS_PER_DOCUMENT)}...` : text
}

// Step 1-2 of RAG: search the local documents and pull out the relevant ones.
// The backend AI then summarizes from these instead of relying on memory.
export function retrieveDocuments(query: string, language: FaqLanguage): RetrievedDocument[] {
  const documents: RetrievedDocument[] = []

  for (const entry of FAQ_ENTRIES) {
    if (entry.test(query)) {
      documents.push({
        id: entry.id,
        source: "faq",
        title: entry.id,
        text: clip(entry.answer[language]),
      })
    }
  }

  const queryTokens = new Set(tokenize(query))
  if (queryTokens.size > 0) {
    const scored: Array<{ doc: RetrievedDocument; score: number }> = []
    for (const category of KNOWLEDGE_BASE) {
      for (const topic of category.topics) {
        const label = topic.label[language] ?? topic.label.en
        const topicQuery = topic.query[language] ?? topic.query.en
        const score = tokenize(`${label} ${topicQuery}`).filter((token) => queryTokens.has(token)).length
        if (score > 0) {
          scored.push({
            score,
            doc: {
              id: topic.id,
              source: "knowledge-base",
              title: label,
              text: `${category.label[language] ?? category.label.en}: ${topicQuery}`,
            },
          })
        }
      }
    }
    scored.sort((a, b) => b.score - a.score)
    for (const { doc } of scored) documents.push(doc)
  }

  return documents.slice(0, MAX_DOCUMENTS)
}
