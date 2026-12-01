import type { ReactNode } from "react"
import {
  CHAPTERS,
  CLASS_FORMAT,
  COURSE_SUBTITLE,
  COURSE_TITLE,
  FINAL_CHECKLIST,
  PLEDGE,
  QA_PROMPTS,
  SAFETY_RULES,
  WORKSHOP_STEPS,
  type Chapter,
} from "@/lib/course-data"

const H1 = "text-3xl font-bold leading-tight text-balance md:text-[4.6cqw]"
const H2 = "text-2xl font-bold leading-tight text-balance md:text-[3.2cqw]"
const LABEL = "text-xs font-bold uppercase tracking-wider text-[var(--c-mint-dark)] md:text-[1.2cqw]"
const BODY = "text-base leading-snug md:text-[1.7cqw]"
const CARD = "rounded-2xl border border-[var(--c-line)] bg-white p-4 md:p-[1.6cqw]"

function Slide({ children }: { children: ReactNode }) {
  return <div className="flex h-full flex-col gap-4 p-5 md:gap-[1.6cqw] md:p-[3cqw]">{children}</div>
}

function Reminders({ compact = false }: { compact?: boolean }) {
  return (
    <ul
      className={`grid gap-2 md:grid-cols-4 md:gap-[1cqw] ${compact ? "" : "mt-auto"}`}
      aria-label="Safety reminders"
    >
      {SAFETY_RULES.map((rule) => (
        <li
          key={rule.title}
          className="rounded-xl bg-[var(--c-amber)] px-3 py-2 text-sm font-semibold leading-tight text-[var(--c-ink)] md:px-[1.2cqw] md:py-[0.9cqw] md:text-[1.25cqw]"
        >
          {rule.title}
        </li>
      ))}
    </ul>
  )
}

function TitleSlide() {
  return (
    <Slide>
      <div className="flex flex-1 flex-col justify-center gap-4 md:gap-[2cqw]">
        <p className={LABEL}>Beginner course &middot; 12 chapters &middot; 45-60 minutes each</p>
        <h1 className={H1}>{COURSE_TITLE}</h1>
        <p className="max-w-3xl text-lg leading-snug md:text-[2.2cqw]">{COURSE_SUBTITLE}</p>
        <p className="max-w-3xl text-sm leading-snug text-[var(--c-ink-soft)] md:text-[1.4cqw]">
          This course is for education only. It is not investment advice, and it does not promise any price or return.
        </p>
      </div>
      <Reminders />
    </Slide>
  )
}

function AgendaSlide() {
  return (
    <Slide>
      <h2 className={H2}>Course roadmap</h2>
      <ol className="grid flex-1 grid-cols-2 gap-2 md:grid-cols-3 md:gap-[1cqw]">
        {CHAPTERS.map((chapter) => (
          <li
            key={chapter.number}
            className="flex items-center gap-3 rounded-xl border border-[var(--c-line)] bg-white px-3 py-2 md:gap-[1cqw] md:px-[1.2cqw]"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--c-mint)] text-sm font-bold text-white md:size-[3cqw] md:text-[1.4cqw]">
              {chapter.number}
            </span>
            <span className="text-sm font-semibold leading-tight md:text-[1.4cqw]">{chapter.title}</span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-[var(--c-ink-soft)] md:text-[1.4cqw]">
        Then: Workshop, Final checklist, Pioneer Pledge and Q&amp;A.
      </p>
    </Slide>
  )
}

function SafetySlide() {
  return (
    <Slide>
      <p className={LABEL}>Repeated in every chapter</p>
      <h2 className={H2}>Four safety rules to remember</h2>
      <ul className="grid flex-1 gap-3 md:grid-cols-2 md:gap-[1.4cqw]">
        {SAFETY_RULES.map((rule, i) => (
          <li key={rule.title} className={`${CARD} flex flex-col gap-2 md:gap-[0.8cqw]`}>
            <span className="flex size-9 items-center justify-center rounded-full bg-[var(--c-mint)] text-base font-bold text-white md:size-[3.4cqw] md:text-[1.7cqw]">
              {i + 1}
            </span>
            <h3 className="text-xl font-bold leading-tight md:text-[2.2cqw]">{rule.title}</h3>
            <p className={BODY}>{rule.body}</p>
          </li>
        ))}
      </ul>
    </Slide>
  )
}

function FormatSlide() {
  return (
    <Slide>
      <p className={LABEL}>How every chapter runs</p>
      <h2 className={H2}>One chapter, about an hour</h2>
      <ol className="flex flex-1 flex-col gap-2 md:gap-[1cqw]">
        {CLASS_FORMAT.map((step) => (
          <li key={step.label} className={`${CARD} flex items-center gap-4 md:gap-[2cqw]`}>
            <span className="w-20 shrink-0 text-base font-bold text-[var(--c-mint-dark)] md:w-[9cqw] md:text-[1.9cqw]">
              {step.time}
            </span>
            <div>
              <p className="text-lg font-bold leading-tight md:text-[2cqw]">{step.label}</p>
              <p className={BODY}>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Slide>
  )
}

function ChapterSlide({ chapter }: { chapter: Chapter }) {
  return (
    <Slide>
      <header className="flex items-center gap-3 md:gap-[1.6cqw]">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--c-mint)] text-2xl font-bold text-white md:size-[5.6cqw] md:text-[3cqw]">
          {chapter.number}
        </span>
        <div className="min-w-0 flex-1">
          <p className={LABEL}>
            Chapter {chapter.number} of 12 &middot; {chapter.minutes}
          </p>
          <h2 className="text-xl font-bold leading-tight text-balance md:text-[3cqw]">{chapter.title}</h2>
        </div>
      </header>

      <div className="grid flex-1 gap-3 md:grid-cols-2 md:gap-[1.2cqw]">
        <section className={`${CARD} bg-[var(--c-mint-tint)]`}>
          <h3 className={LABEL}>Objective</h3>
          <p className={`${BODY} mt-1 font-semibold`}>{chapter.objective}</p>
        </section>
        <section className={`${CARD} row-span-2`}>
          <h3 className={LABEL}>Key ideas</h3>
          <ul className={`${BODY} mt-1 flex list-disc flex-col gap-1 pl-5 md:gap-[0.6cqw]`}>
            {chapter.content.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        <section className={CARD}>
          <h3 className={LABEL}>Classroom activity</h3>
          <p className={`${BODY} mt-1`}>{chapter.activity}</p>
        </section>
        <section className={`${CARD} md:col-span-2`}>
          <h3 className={LABEL}>Discussion question</h3>
          <p className={`${BODY} mt-1 font-semibold`}>{chapter.question}</p>
        </section>
      </div>

      <Reminders compact />
    </Slide>
  )
}

function WorkshopSlide() {
  return (
    <Slide>
      <p className={LABEL}>Hands-on practice</p>
      <h2 className={H2}>Workshop: your safe Pioneer setup</h2>
      <ol className="flex flex-1 flex-col gap-2 md:gap-[1cqw]">
        {WORKSHOP_STEPS.map((step, i) => (
          <li key={step} className={`${CARD} flex items-center gap-3 md:gap-[1.4cqw]`}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--c-mint)] text-sm font-bold text-white md:size-[3cqw] md:text-[1.5cqw]">
              {i + 1}
            </span>
            <span className="text-base font-semibold md:text-[1.9cqw]">{step}</span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-[var(--c-ink-soft)] md:text-[1.4cqw]">
        Work in pairs. Use practice screens only, never real Passphrases.
      </p>
    </Slide>
  )
}

function ChecklistSlide() {
  return (
    <Slide>
      <p className={LABEL}>Before you finish</p>
      <h2 className={H2}>Final checklist</h2>
      <ul className="grid flex-1 gap-2 md:grid-cols-2 md:gap-[1cqw]">
        {FINAL_CHECKLIST.map((item) => (
          <li key={item} className={`${CARD} flex items-start gap-3 md:gap-[1cqw]`}>
            <span
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 rounded-md border-2 border-[var(--c-mint)] md:size-[2cqw]"
            />
            <span className={BODY}>{item}</span>
          </li>
        ))}
      </ul>
    </Slide>
  )
}

function PledgeSlide() {
  return (
    <Slide>
      <div className="flex flex-1 flex-col justify-center gap-4 rounded-3xl bg-[var(--c-mint)] p-6 text-white md:gap-[1.6cqw] md:p-[3cqw]">
        <p className="text-xs font-bold uppercase tracking-wider md:text-[1.2cqw]">Say it together</p>
        <h2 className={H2}>The Pioneer Pledge</h2>
        <ul className="flex flex-col gap-2 text-lg font-semibold leading-snug md:gap-[1cqw] md:text-[2.2cqw]">
          {PLEDGE.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </Slide>
  )
}

function QaSlide() {
  return (
    <Slide>
      <div className="flex flex-1 flex-col justify-center gap-4 md:gap-[2cqw]">
        <h2 className={H1}>Questions &amp; answers</h2>
        <ul className="flex flex-col gap-3 md:gap-[1.2cqw]">
          {QA_PROMPTS.map((prompt) => (
            <li key={prompt} className={`${CARD} text-lg font-semibold md:text-[2.1cqw]`}>
              {prompt}
            </li>
          ))}
        </ul>
        <p className="text-sm text-[var(--c-ink-soft)] md:text-[1.4cqw]">
          Thank you, Pioneers. Stay curious and stay safe.
        </p>
      </div>
      <Reminders />
    </Slide>
  )
}

export type SlideEntry = { title: string; node: ReactNode }

export function buildSlides(): SlideEntry[] {
  return [
    { title: "Title", node: <TitleSlide /> },
    { title: "Course roadmap", node: <AgendaSlide /> },
    { title: "Safety rules", node: <SafetySlide /> },
    { title: "How chapters run", node: <FormatSlide /> },
    ...CHAPTERS.map((chapter) => ({
      title: `Chapter ${chapter.number}: ${chapter.title}`,
      node: <ChapterSlide chapter={chapter} />,
    })),
    { title: "Workshop", node: <WorkshopSlide /> },
    { title: "Final checklist", node: <ChecklistSlide /> },
    { title: "Pioneer Pledge", node: <PledgeSlide /> },
    { title: "Q&A", node: <QaSlide /> },
  ]
}
