import { useState, useEffect, useRef, useCallback } from "react";
import type { CommandWidget, Message } from "@/lib/types";
import { usePiNetworkAuthentication } from "./use-pi-network-authentication";
import { APP_CONFIG } from "@/lib/app-config";
import { sendChatMessage } from "@/lib/chat/chat-client";
import { retrieveDocuments } from "@/lib/chat/retrieval";
import { detectResponseLanguage } from "@/lib/chat/response-guidelines";
import { analyzeResponse, detectTopics, redactSensitive, type EvidenceReport, type Citation } from "@/lib/chat/evidence";
import {
  contentLang,
  detectBrowserLanguage,
  isAppLanguage,
  setActiveLanguage,
  t,
  useAppLanguage,
  type AppLanguage,
} from "@/lib/i18n";
import { findFaqAnswer } from "@/lib/faq";
import {
  buildLinkWarning,
  buildPassphraseWarning,
  buildScamSupport,
  buildThailandNote,
  buildTransactionDecline,
  caringOpener,
  classifyMode,
  detectEmotion,
  detectLinkRisks,
  detectPassphraseExposure,
  detectScamVictim,
  detectThailandContext,
  detectTransactionRequest,
  findSimilarQuestion,
  isUnansweredReply,
  pickReplyLanguage,
  type QuestionRecord,
} from "@/lib/chat/safety";
import { addMessage, applyServerLevel, setLevel as setStoredLevel, useProfileStats } from "@/lib/profile-store";
import {
  buildHelpText,
  buildKybText,
  buildReportPromptText,
  buildScamChecklistText,
  parseCommand,
} from "@/lib/commands";

const USER_ID_STORAGE_KEY = "pifix_user_id";
const LANGUAGE_STORAGE_KEY = "pifix_language";

// Generates (or reuses) a persistent per-device identifier so chat history,
// points, and language preference survive closing/reopening the app.
function getOrCreateUserId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(USER_ID_STORAGE_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `pi-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    window.localStorage.setItem(USER_ID_STORAGE_KEY, id);
  }
  return id;
}

const splitIntents = (text: string) =>
  text
    .split(/\?|\n|\s+(?:and|also|plus|as well as)\s+/i)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 8);

// Helper function to create messages
const createMessage = (
  text: Message["text"],
  sender: Message["sender"],
  id?: Message["id"],
  citations?: Message["citations"],
  isError?: boolean,
  command?: CommandWidget
): Message => ({
  id: id || Date.now().toString(),
  text,
  sender,
  timestamp: new Date(),
  ...(citations?.length ? { citations } : {}),
  ...(isError ? { isError: true } : {}),
  ...(command ? { command } : {}),
});

export const useChatbot = () => {
  const { isAuthenticated, authMessage, piAccessToken, error } =
    usePiNetworkAuthentication();

  const [messages, setMessages] = useState<Message[]>([
    createMessage(APP_CONFIG.WELCOME_MESSAGE, "ai", "1"),
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const language = useAppLanguage();
  const setLanguageState = setActiveLanguage;
  const [points, setPoints] = useState(0);
  const { level: experienceLevel } = useProfileStats();
  const experienceLevelRef = useRef<"beginner" | "advanced">(experienceLevel);
  const [topicHistory, setTopicHistory] = useState<string[]>([]);
  const userIdRef = useRef<string>("");
  const historyLoadedRef = useRef(false);
  const languageRef = useRef<AppLanguage>("en");
  const languageDetectedRef = useRef(false);
  const thinkingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const questionMemoryRef = useRef<QuestionRecord[]>([]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    experienceLevelRef.current = experienceLevel;
  }, [experienceLevel]);

  // Resolve the persistent device id + any previously saved language preference.
  useEffect(() => {
    userIdRef.current = getOrCreateUserId();
    const storedLanguage = typeof window !== "undefined" ? window.localStorage.getItem(LANGUAGE_STORAGE_KEY) : null;
    if (isAppLanguage(storedLanguage)) {
      setLanguageState(storedLanguage);
      languageDetectedRef.current = true;
    } else {
      // No saved preference yet: fall back to the browser's own language.
      setLanguageState(detectBrowserLanguage());
    }
  }, []);

  // Once authenticated, load the saved profile (points/language) and chat history.
  useEffect(() => {
    if (!isAuthenticated || historyLoadedRef.current || !userIdRef.current) return;
    historyLoadedRef.current = true;
    const userId = userIdRef.current;

    (async () => {
      try {
        const profileRes = await fetch(`/api/profile?userId=${encodeURIComponent(userId)}`);
        if (profileRes.ok) {
          const { profile } = await profileRes.json();
          if (profile) {
            setPoints(profile.points ?? 0);
            if (isAppLanguage(profile.language)) {
              setLanguageState(profile.language);
              languageDetectedRef.current = true;
              window.localStorage.setItem(LANGUAGE_STORAGE_KEY, profile.language);
            }
            if (profile.experience_level === "beginner" || profile.experience_level === "advanced") {
              applyServerLevel(profile.experience_level);
            }
          }
        }

        const historyRes = await fetch(`/api/history?userId=${encodeURIComponent(userId)}`);
        if (historyRes.ok) {
          const { messages: dbMessages } = await historyRes.json();
          if (Array.isArray(dbMessages) && dbMessages.length > 0) {
            setMessages(
              dbMessages.map((m: any) => ({
                id: String(m.id),
                text: m.text,
                sender: m.sender,
                timestamp: new Date(m.created_at),
                citations: m.citations ?? undefined,
              }))
            );
          }
        }
      } catch (err) {
        console.error("[v0] Failed to load saved profile/history:", err);
      }
    })();
  }, [isAuthenticated]);

  const persistMessage = useCallback(
    (sender: "user" | "ai", text: string, citations?: Message["citations"]) => {
      const userId = userIdRef.current;
      if (!userId) return;
      fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, sender, text, citations }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.points === "number") {
            setPoints(data.points);
          }
        })
        .catch((err) => console.error("[v0] Failed to persist message:", err));
    },
    []
  );

  const logFeedback = useCallback((kind: "up" | "down" | "unanswered", question: string, answer: string) => {
    const userId = userIdRef.current;
    if (!userId || !question) return;
    fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, kind, question, answer }),
    }).catch((err) => console.error("[v0] Failed to log feedback:", err));
  }, []);

  const setLanguage = useCallback((next: AppLanguage) => {
    setLanguageState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    }
    const userId = userIdRef.current;
    if (!userId) return;
    fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, language: next }),
    }).catch((err) => console.error("[v0] Failed to persist language:", err));
  }, []);

  const setExperienceLevel = useCallback((next: "beginner" | "advanced") => {
    experienceLevelRef.current = next;
    setStoredLevel(next);
    const userId = userIdRef.current;
    if (!userId) return;
    fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, experienceLevel: next }),
    }).catch((err) => console.error("[v0] Failed to persist experience level:", err));
  }, []);

  const showThinking = () => {
    const thinkingLabel = t(contentLang(languageRef.current), "thinking");
    const thinkingMessage = createMessage(`${thinkingLabel}... (0)`, "ai", "thinking");
    setMessages((prev) => [...prev, thinkingMessage]);

    let seconds = 0;
    thinkingTimerRef.current = setInterval(() => {
      seconds += 1;
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg.id === "thinking"
            ? { ...msg, text: `${thinkingLabel}... (${seconds})` }
            : msg
        )
      );
    }, 1000);
  };

  const hideThinking = () => {
    if (thinkingTimerRef.current) {
      clearInterval(thinkingTimerRef.current);
      thinkingTimerRef.current = null;
    }
    setMessages((prev) => prev.filter((msg) => msg.id !== "thinking"));
  };

  // Resolves one of the 5 slash commands entirely on-device (no AI call,
  // no latency) and returns the bot reply to show. Returns null if the
  // text isn't a recognized command, so the caller falls through to the
  // normal AI chat flow unchanged.
  const resolveCommand = useCallback((rawText: string): Message | null => {
    const parsed = parseCommand(rawText);
    if (!parsed) return null;
    const lang = contentLang(languageRef.current);
    switch (parsed.id) {
      case "help":
        return createMessage(buildHelpText(lang), "ai");
      case "kyb":
        return createMessage(buildKybText(lang), "ai");
      case "scam":
        return createMessage(buildScamChecklistText(lang), "ai");
      case "settings":
        return createMessage("", "ai", undefined, undefined, false, { type: "settings" });
      case "report":
        return createMessage(buildReportPromptText(lang), "ai", undefined, undefined, false, {
          type: "report",
          status: "form",
        });
      default:
        return null;
    }
  }, []);

  const submitReport = useCallback(
    async (messageId: string, reportText: string) => {
      const userId = userIdRef.current;
      try {
        const res = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, message: reportText }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || "Failed to submit report");
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === messageId
              ? { ...msg, command: { type: "report", status: "submitted", ticketId: data.ticketId } }
              : msg
          )
        );
      } catch (err) {
        console.error("[v0] Failed to submit report:", err);
      }
    },
    []
  );

  // The backend returns a full JSON reply, so text is revealed progressively
  // on the client. Evidence and citations attach once the reveal finishes.
  const streamReveal = useCallback(
    (id: string, full: string, evidence: EvidenceReport, citations?: Citation[]) =>
      new Promise<void>((resolve) => {
        const chars = Array.from(full);
        const step = Math.max(2, Math.ceil(chars.length / 120));
        let shown = 0;
        const timer = setInterval(() => {
          shown = Math.min(chars.length, shown + step);
          const done = shown >= chars.length;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === id
                ? { ...m, text: chars.slice(0, shown).join(""), ...(done ? { evidence, citations, rateable: true } : {}) }
                : m
            )
          );
          if (done) {
            clearInterval(timer);
            resolve();
          }
        }, 25);
      }),
    []
  );

  const sendMessage = async (overrideText?: string, isRetry = false) => {
    const rawText = (overrideText ?? input).trim();
    if (!isAuthenticated || !piAccessToken || !rawText) return;
    const redaction = redactSensitive(rawText);
    const textToSend = redaction.text;

    const userMessage = createMessage(textToSend, "user");
    if (!isRetry) {
      addMessage();
      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      persistMessage("user", userMessage.text);
    }

    const replyLang = pickReplyLanguage(rawText, contentLang(languageRef.current));

    if (redaction.found || detectPassphraseExposure(rawText)) {
      setMessages((prev) => [
        ...prev,
        createMessage(buildPassphraseWarning(replyLang), "ai", undefined, undefined, true),
      ]);
      return;
    }

    const detectedTopics = detectTopics(textToSend);
    const topics = Array.from(new Set([...topicHistory, ...detectedTopics])).slice(-10);
    if (detectedTopics.length) setTopicHistory(topics);

    const commandReply = resolveCommand(textToSend);
    if (commandReply) {
      setMessages((prev) => [...prev, commandReply]);
      if (commandReply.text) persistMessage("ai", commandReply.text);
      return;
    }

    const answerLocally = (text: string) => {
      const reply = { ...createMessage(text, "ai"), question: textToSend, rateable: true };
      setMessages((prev) => [...prev, reply]);
      persistMessage("ai", text);
    };

    const linkRisks = detectLinkRisks(textToSend);
    if (linkRisks.length) {
      answerLocally(buildLinkWarning(replyLang, linkRisks));
      return;
    }
    if (detectTransactionRequest(textToSend)) {
      answerLocally(buildTransactionDecline(replyLang));
      return;
    }
    if (detectScamVictim(textToSend)) {
      answerLocally(buildScamSupport(replyLang));
      return;
    }

    const emotion = detectEmotion(textToSend);
    const thailand = detectThailandContext(textToSend);

    // A retry re-sends the same text, so it must not count as a repeat.
    const previous = findSimilarQuestion(questionMemoryRef.current, textToSend);
    const record = previous ?? { key: textToSend, count: 0, lastAnswer: "" };
    if (!previous) questionMemoryRef.current = [...questionMemoryRef.current, record].slice(-50);
    if (!isRetry) record.count += 1;
    const isRepeat = !!previous && record.count > 1 && record.lastAnswer.length > 0;

    const faqLang = detectResponseLanguage(textToSend) === "Thai" ? "th" : "en";
    const faq = findFaqAnswer(textToSend, faqLang);
    if (faq && !isRepeat) {
      record.lastAnswer = faq.text;
      answerLocally(`${caringOpener(faqLang, emotion, messages.length)}\n\n${faq.text}`);
      return;
    }

    const responseMode = classifyMode(textToSend, splitIntents(textToSend).length, !!faq);

    setIsLoading(true);
    showThinking();

    try {
      const context = {
        history: (isRetry ? messages : [...messages, userMessage])
          .filter((message) => message.id !== "thinking" && !message.isError)
          .slice(-20)
          .map(({ sender, text }) => ({ sender, text })),
        intents: splitIntents(userMessage.text),
        requireCitations: true,
        responseMode,
        repeatInfo: isRepeat
          ? { count: record.count, previousAnswer: record.lastAnswer.slice(0, 800) }
          : undefined,
        emotion,
        thailandContext: thailand,
        responseLanguage: detectResponseLanguage(userMessage.text),
        experienceLevel: experienceLevelRef.current,
  topics,
  retrievedDocuments: retrieveDocuments(
  userMessage.text,
  detectResponseLanguage(userMessage.text) === "Thai" ? "th" : "en",
  ),
  };
  const data = await sendChatMessage(userMessage.text, piAccessToken, context);

      hideThinking();

      const responseMessages = Array.isArray(data.messages)
        ? data.messages
        : data.message
          ? [{ sender: "ai", text: data.message, citations: data.citations }]
          : [];

      if (responseMessages.length > 0) {
        const aiMsg = responseMessages
          .slice()
          .reverse()
          .find((m) => m.sender === "ai");
        const analyzed = analyzeResponse(aiMsg ? aiMsg.text : "No AI response received.", aiMsg?.citations);
        const finalText = thailand
          ? `${analyzed.text}\n\n${buildThailandNote(replyLang)}`
          : analyzed.text;
        record.lastAnswer = analyzed.text;
        const botMessage = { ...createMessage("", "ai", `ai-${Date.now()}`), question: userMessage.text };
        setMessages((prev) => [...prev, botMessage]);
        persistMessage("ai", finalText, analyzed.citations);
        if (isUnansweredReply(analyzed.text)) logFeedback("unanswered", userMessage.text, analyzed.text);
        void streamReveal(botMessage.id, finalText, analyzed.evidence, analyzed.citations);
      } else {
        logFeedback("unanswered", userMessage.text, "");
        const errorMessage = {
          ...createMessage("No response from backend.", "ai", undefined, undefined, true),
          retryText: userMessage.text,
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
      return;


    } catch (error) {
      hideThinking();
      const apiError = error as { status?: number; errorType?: string; message?: string };
      const language = detectResponseLanguage(userMessage.text);
      const text = apiError.status === 429
        ? apiError.errorType === "daily_limit_exceeded"
          ? apiError.message ||
            (language === "Thai"
              ? "ถึงขีดจำกัดการส่งข้อความรายวันแล้ว"
              : language === "Vietnamese"
                ? "Đã đạt giới hạn tin nhắn hàng ngày."
                : "Daily message limit reached.")
          : language === "Thai"
            ? "มีคำขอมากเกินไป กรุณาลองใหม่ภายหลัง"
            : language === "Vietnamese"
              ? "Có quá nhiều yêu cầu. Vui lòng thử lại sau."
              : "Too many requests. Please try again later."
        : apiError.status
          ? language === "Thai"
            ? `ไม่สามารถติดต่อเซิร์ฟเวอร์ได้ (HTTP ${apiError.status})`
            : language === "Vietnamese"
              ? `Không thể kết nối với máy chủ (HTTP ${apiError.status}).`
              : `Unable to contact the server (HTTP ${apiError.status}).`
          : language === "Thai"
            ? "ไม่สามารถติดต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ตหรือเซสชัน Pi แล้วลองใหม่"
            : language === "Vietnamese"
              ? "Không thể kết nối với máy chủ. Vui lòng kiểm tra kết nối internet hoặc phiên Pi của bạn rồi thử lại."
              : "Unable to contact the server. Check your internet connection or Pi session, then try again.";
      const errorMessage = {
        ...createMessage(text, "ai", undefined, undefined, true),
        retryText: userMessage.text,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Starts a fresh visible conversation (does not delete saved server-side
  // history, just clears the current thread back to the welcome message).
  const resetConversation = useCallback(() => {
    questionMemoryRef.current = [];
    setMessages([createMessage(APP_CONFIG.WELCOME_MESSAGE, "ai", `welcome-${Date.now()}`)]);
  }, []);

  const retryMessage = (messageId: string) => {
    const failed = messages.find((m) => m.id === messageId);
    if (!failed?.retryText || isLoading) return;
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    void sendMessage(failed.retryText, true);
  };

  const rateMessage = (messageId: string, value: "up" | "down") => {
    const target = messages.find((m) => m.id === messageId);
    if (!target?.question || target.feedback === value) return;
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, feedback: value } : m)));
    logFeedback(value, target.question, target.text);
  };

  const reportAnswerError = async (messageId: string) => {
    const target = messages.find((m) => m.id === messageId);
    const userId = userIdRef.current;
    if (!target?.question || target.errorReportId || !userId) return;
    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          message: `[ANSWER ERROR] Q: ${target.question.slice(0, 500)}\nA: ${target.text.slice(0, 1200)}`,
        }),
      });
      if (!response.ok) return;
      const data = await response.json().catch(() => ({}));
      const reportId = String(data?.ticketId ?? data?.id ?? "sent");
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, errorReportId: reportId } : m)));
    } catch (err) {
      console.error("[v0] Failed to report answer error:", err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  // Cleanup function
  useEffect(() => {
    return () => {
      if (thinkingTimerRef.current) {
        clearInterval(thinkingTimerRef.current);
      }
    };
  }, []);

  return {
    // State
    messages,
    input,
    isLoading,
    isAuthenticated,
    piAccessToken,
    authMessage,
    error,
    language,
    points,
    experienceLevel,
    topicHistory,

    // Actions
    sendMessage,
    handleKeyPress,
    handleInputChange,
    setLanguage,
    setExperienceLevel,
    resetConversation,
    submitReport,
    retryMessage,
    rateMessage,
    reportAnswerError,
  };
};
