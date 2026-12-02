import type { SourceTag } from "@/lib/learn-content"

const LABEL: Record<SourceTag, string> = {
  official: "Official",
  community: "Community",
  opinion: "PiFix Opinion",
}

const STYLE: Record<SourceTag, string> = {
  official: "bg-[var(--pifix-primary-surface)] text-[var(--pifix-success)]",
  community: "bg-[var(--pifix-primary-surface)] text-[var(--pifix-primary)]",
  opinion: "bg-[var(--pifix-primary-surface)] text-[var(--pifix-ink-faint)]",
}

export const SOURCE_TAG_BY_LABEL: Record<string, SourceTag> = {
  Official: "official",
  Community: "community",
  "PiFix Opinion": "opinion",
}

export function SourceTagChip({ kind }: { kind: SourceTag }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 align-middle text-[10px] font-semibold font-ui leading-none ${STYLE[kind]}`}
    >
      {LABEL[kind]}
    </span>
  )
}
