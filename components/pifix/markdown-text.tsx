import type { ReactNode } from "react"
import { isOfficialUrl } from "@/lib/chat/evidence"
import { SOURCE_TAG_BY_LABEL, SourceTagChip } from "@/components/pifix/source-tag"

// Groups: 1 tag name, 2 bold, 3 code, 4 link label, 5 link url, 6 bare domain/url, 7 italic.
const INLINE =
  /\[(Official|Community|PiFix Opinion)\]|\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|app|org|io)(?:\/[^\s)]*)?)|\*([^*\s][^*]*)\*/g

const linkClass = "text-[var(--pifix-primary)] underline break-words"

function Link({ href, children }: { href: string; children: ReactNode }) {
  return isOfficialUrl(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {children}
    </a>
  ) : (
    <span>{children}</span>
  )
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  let key = 0
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(text.slice(last, index))
    const [full, tag, bold, code, linkLabel, linkUrl, bare, italic] = match
    if (tag) {
      nodes.push(<SourceTagChip key={key++} kind={SOURCE_TAG_BY_LABEL[tag]} />)
    } else if (bold) {
      nodes.push(<strong key={key++}>{bold}</strong>)
    } else if (code) {
      nodes.push(
        <code key={key++} className="rounded bg-[var(--pifix-primary-surface)] px-1 text-[0.9em]">
          {code}
        </code>,
      )
    } else if (linkLabel && linkUrl) {
      nodes.push(
        <Link key={key++} href={linkUrl}>
          {linkLabel}
        </Link>,
      )
    } else if (bare) {
      const trimmed = bare.replace(/[.,;:!?]+$/, "")
      const trailing = bare.slice(trimmed.length)
      const href = /^https?:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`
      nodes.push(
        <Link key={key++} href={href}>
          {trimmed}
        </Link>,
      )
      if (trailing) nodes.push(trailing)
    } else if (italic) {
      nodes.push(<em key={key++}>{italic}</em>)
    } else {
      nodes.push(full)
    }
    last = index + full.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; lines: string[] }
  | { type: "ul" | "ol"; items: string[] }

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let current: Block | null = null
  const flush = () => {
    if (current) blocks.push(current)
    current = null
  }
  for (const line of text.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed) {
      flush()
      continue
    }
    const heading = trimmed.match(/^#{1,3}\s+(.*)$/)
    if (heading) {
      flush()
      blocks.push({ type: "heading", text: heading[1] })
      continue
    }
    const bullet = trimmed.match(/^[-*•]\s+(.*)$/)
    const numbered = trimmed.match(/^\d+[.)]\s+(.*)$/)
    if (bullet || numbered) {
      const type = bullet ? "ul" : "ol"
      const item = (bullet ?? numbered)![1]
      if (current && (current as Block).type === type) (current as { items: string[] }).items.push(item)
      else {
        flush()
        current = { type, items: [item] }
      }
      continue
    }
    const quote = trimmed.replace(/^>\s?/, "")
    if (current && (current as Block).type === "paragraph") (current as { lines: string[] }).lines.push(quote)
    else {
      flush()
      current = { type: "paragraph", lines: [quote] }
    }
  }
  flush()
  return blocks
}

export function MarkdownText({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2">
      {parseBlocks(text).map((block, i) => {
        if (block.type === "heading") {
          return (
            <h3 key={i} className="text-sm font-semibold">
              {renderInline(block.text)}
            </h3>
          )
        }
        if (block.type === "ul" || block.type === "ol") {
          const Tag = block.type
          return (
            <Tag
              key={i}
              className={`ml-5 flex flex-col gap-1 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}
            >
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item)}</li>
              ))}
            </Tag>
          )
        }
        return (
          <p key={i} className="whitespace-pre-line">
            {renderInline(block.lines.join("\n"))}
          </p>
        )
      })}
    </div>
  )
}
