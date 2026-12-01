// Evidence layer: runs on every AI response before it is shown or stored.
// Everything here is deterministic and client-safe (no network calls, no
// third-party APIs), so it cannot leak data or depend on unofficial sources.

export type Citation = {
  title?: string
  url?: string
  source?: string
  accessedAt?: string
  verified?: boolean
}

export type StatementKind = "fact" | "opinion" | "unverified" | "debunked"

export type TaggedStatement = { text: string; kind: StatementKind }

export type EvidenceReport = {
  statements: TaggedStatement[]
  counts: Record<StatementKind, number>
  unverifiedLinks: number
  hasVerifiedCitation: boolean
  numberWarning: boolean
  flaggedNumbers: string[]
  languageBlocked: boolean
  forecastRemoved: boolean
}

// Official allowlist. Hostnames match exactly or as a subdomain.
const OFFICIAL_HOSTS = [
  "minepi.com",
  "pi.app",
  "pinet.com",
  "socialchain.app",
  "sec.or.th",
  "rd.go.th",
  "dbd.go.th",
]
// GitHub is only trusted under the official Pi Apps organisation.
const OFFICIAL_GITHUB_PATH = /^\/pi-apps(\/|$)/i

export function isOfficialUrl(url?: string): boolean {
  if (!url) return false
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:") return false
    const host = parsed.hostname.toLowerCase()
    if (host === "github.com") return OFFICIAL_GITHUB_PATH.test(parsed.pathname)
    return OFFICIAL_HOSTS.some((d) => host === d || host.endsWith(`.${d}`))
  } catch {
    return false
  }
}

export function validateCitations(citations?: Citation[]): Citation[] | undefined {
  if (!citations?.length) return undefined
  return citations.map((c) => ({ ...c, verified: isOfficialUrl(c.url) }))
}

// Number guard: price/percentage/amount-like figures with no verified source.
const NUMBER_PATTERNS: RegExp[] = [
  /[$฿€£]\s?\d[\d,.]*/g,
  /\d[\d,.]*\s?(?:USD|USDT|THB|บาท|ดอลลาร์|%|เปอร์เซ็นต์)/gi,
  /\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g,
]

function findFlaggedNumbers(text: string): string[] {
  const found = new Set<string>()
  for (const pattern of NUMBER_PATTERNS) {
    for (const match of text.matchAll(pattern)) found.add(match[0].trim())
  }
  return Array.from(found).slice(0, 6)
}

// Language guard: strip scripts outside Thai / English. Latin diacritics are
// kept so Vietnamese (a supported app language) still renders correctly.
const BLOCKED_SCRIPTS =
  /[\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/g

function applyLanguageGuard(text: string): { text: string; blocked: boolean } {
  const cleaned = text.replace(BLOCKED_SCRIPTS, "")
  return { text: cleaned.replace(/[ \t]{2,}/g, " "), blocked: cleaned.length !== text.length }
}

// Forecast guard: PiFix never estimates prices, so forecast-style sentences
// are replaced rather than shown.
const FORECAST =
  /(will\s+(?:reach|hit|go\s+to|rise|be\s+worth)|price\s+(?:target|prediction|forecast)|to\s+the\s+moon|guaranteed\s+(?:profit|return)|จะขึ้นไป|เป้าหมายราคา|ราคาจะ|คาดการณ์ราคา|sẽ\s+đạt)/i
const FORECAST_NOTICE = "[Price forecast removed. PiFix does not estimate prices.]"

function applyForecastGuard(text: string): { text: string; removed: boolean } {
  let removed = false
  const out = text
    .split("\n")
    .map((line) => {
      if (line.trimStart().startsWith("|") || !FORECAST.test(line)) return line
      removed = true
      return line.replace(/[^.!?\n]*(?:will\s+(?:reach|hit|go\s+to|rise|be\s+worth)|price\s+(?:target|prediction|forecast)|to\s+the\s+moon|guaranteed\s+(?:profit|return)|จะขึ้นไป|เป้าหมายราคา|ราคาจะ|คาดการณ์ราคา|sẽ\s+đạt)[^.!?\n]*[.!?]?/gi, FORECAST_NOTICE)
    })
    .join("\n")
  return { text: out, removed }
}

// Fact vs opinion tagger.
const HEDGE =
  /\b(i think|we think|in my view|our take|opinion|believe|probably|likely|might|may|could|seems?|community claims?|rumou?rs?|unconfirmed)\b|คิดว่า|น่าจะ|อาจ|ความเห็น|ข่าวลือ|ยังไม่ยืนยัน|có thể|theo tôi/i

function splitStatements(text: string): string[] {
  return text
    .split(/(?<=[.!?。])\s+|\n+/)
    .map((s) => s.replace(/^[-*•\s|]+|[|\s]+$/g, "").trim())
    .filter((s) => s.length > 3 && !/^:?-{2,}:?$/.test(s) && !s.startsWith("⚠"))
}

function tagStatements(text: string, hasVerifiedCitation: boolean): TaggedStatement[] {
  return splitStatements(text).slice(0, 40).map((s) => {
    let kind: StatementKind
    if (s.includes("🔴")) kind = "debunked"
    else if (HEDGE.test(s)) kind = "opinion"
    else if (s.includes("🟡")) kind = "unverified"
    else if (s.includes("🟢") || hasVerifiedCitation) kind = "fact"
    else kind = "unverified"
    return { text: s, kind }
  })
}

export function analyzeResponse(rawText: string, rawCitations?: Citation[]) {
  const citations = validateCitations(rawCitations)
  const hasVerifiedCitation = !!citations?.some((c) => c.verified)
  const unverifiedLinks = citations?.filter((c) => !c.verified).length ?? 0

  const language = applyLanguageGuard(rawText)
  const forecast = applyForecastGuard(language.text)
  const text = forecast.text

  const flaggedNumbers = hasVerifiedCitation ? [] : findFlaggedNumbers(text)
  const statements = tagStatements(text, hasVerifiedCitation)
  const counts: Record<StatementKind, number> = { fact: 0, opinion: 0, unverified: 0, debunked: 0 }
  for (const s of statements) counts[s.kind] += 1

  const evidence: EvidenceReport = {
    statements,
    counts,
    unverifiedLinks,
    hasVerifiedCitation,
    numberWarning: flaggedNumbers.length > 0,
    flaggedNumbers,
    languageBlocked: language.blocked,
    forecastRemoved: forecast.removed,
  }
  return { text, citations, evidence }
}

// Sensitive data: recovery phrases (12/24 plain words) and Stellar-style
// secret keys are removed before display, storage, or sending to the AI.
const MNEMONIC = /\b(?:[a-z]{3,8}\s+){11}(?:[a-z]{3,8}\s+){0,12}[a-z]{3,8}\b/g
const SECRET_KEY = /\bS[A-Z2-7]{55}\b/g

export function redactSensitive(text: string): { text: string; found: boolean } {
  const looksLikeMnemonic = (m: string) => {
    const words = m.trim().split(/\s+/).length
    return words === 12 || words === 24
  }
  let found = false
  let out = text.replace(MNEMONIC, (m) => {
    if (!looksLikeMnemonic(m)) return m
    found = true
    return "[removed for your safety]"
  })
  out = out.replace(SECRET_KEY, () => {
    found = true
    return "[removed for your safety]"
  })
  return { text: out, found }
}

// Topic history: coarse keyword topics, kept in memory only.
const TOPICS: Array<[string, RegExp]> = [
  ["kyc", /\bkyc\b|ยืนยันตัวตน/i],
  ["kyb", /\bkyb\b/i],
  ["mining", /mining|ขุด|đào/i],
  ["mainnet", /mainnet|เมนเน็ต/i],
  ["node", /\bnode\b|โหนด/i],
  ["wallet", /wallet|กระเป๋า|ví/i],
  ["scam", /scam|หลอก|โกง|lừa đảo/i],
  ["developer", /\bsdk\b|developer|api|นักพัฒนา/i],
]

export function detectTopics(text: string): string[] {
  return TOPICS.filter(([, re]) => re.test(text)).map(([id]) => id)
}
