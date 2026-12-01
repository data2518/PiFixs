// Interactive widget attached to a bot message. "settings" renders an
// inline language picker; "report" renders the /report issue form (and
// then its own submitted confirmation) directly inside the chat bubble.
export type CommandWidget =
  | { type: "settings" }
  | { type: "report"; status: "form" | "submitted"; ticketId?: string }

export interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
  citations?: Array<{ title?: string; url?: string; source?: string; accessedAt?: string; verified?: boolean }>;
  evidence?: import("@/lib/chat/evidence").EvidenceReport;
  isError?: boolean;
  retryText?: string;
  command?: CommandWidget;
  question?: string;
  rateable?: boolean;
  feedback?: "up" | "down";
  errorReportId?: string;
}
