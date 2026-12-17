"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  GraduationCap,
  ShieldAlert,
  Pickaxe,
  History,
  User,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Gift,
} from "lucide-react";
import type { AppLanguage, Language } from "@/lib/i18n";
import type { MiningState } from "@/lib/mining";
import { PiWalletChip } from "@/components/pifix/pi-wallet-chip";
import { PfxHomeCard } from "@/components/pifix/pfx-wallet";
import { claimCheckIn } from "@/lib/pfx-store";

export interface RecentMessage {
  id: string;
  sender?: string;
  text?: string;
  content?: string;
  createdAt?: string | number;
}

export interface DashboardScreenProps {
  language: Language;
  balance?: number;
  miningState?: MiningState;
  miningNow?: number;
  recentMessages?: RecentMessage[];
  onQuickAction: (query: string) => void;
  onOpenChat: () => void;
  onOpenHistory: () => void;
  onOpenMine?: () => void;
  onSelectLanguage: (language: AppLanguage) => void;
  onOpenProfile: () => void;
  onOpenLearn: () => void;
  onOpenKyc: () => void;
  onOpenScamLearn: () => void;
  kycVerified?: boolean;
}

const TEXT: Record<
  Language,
  {
    greeting: string;
    subtitle: string;
    checkInTitle: string;
    checkInDesc: string;
    checkInBtn: string;
    checkInDone: string;
    quickActionsTitle: string;
    askAi: string;
    learn: string;
    kyc: string;
    scam: string;
    mine: string;
    history: string;
    recentTitle: string;
    viewAll: string;
    noMessages: string;
    kycBadge: string;
    kycPending: string;
    miningActive: string;
    miningIdle: string;
  }
> = {
  th: {
    greeting: "สวัสดี Pioneer",
    subtitle: "ผู้ช่วยอัจฉริยะ Pi Network",
    checkInTitle: "เช็กอินรายวัน",
    checkInDesc: "รับรางวัล +1 PFX (Testnet)",
    checkInBtn: "รับ +1 PFX",
    checkInDone: "รับรางวัลแล้ว",
    quickActionsTitle: "เมนูลัด",
    askAi: "ถามผู้ช่วย AI",
    learn: "เรียนรู้ Pi",
    kyc: "ตรวจสอบ KYC",
    scam: "ป้องกันมิจฉาชีพ",
    mine: "จำลองการขุด",
    history: "ประวัติแชท",
    recentTitle: "บทสนทนาล่าสุด",
    viewAll: "ดูทั้งหมด",
    noMessages: "ยังไม่มีบทสนทนา ลองเริ่มถามผู้ช่วย AI ได้เลย",
    kycBadge: "ยืนยัน KYC แล้ว",
    kycPending: "ยังไม่ยืนยัน KYC",
    miningActive: "กำลังจำลองการขุด",
    miningIdle: "พร้อมเริ่มรอบใหม่",
  },
  en: {
    greeting: "Hello Pioneer",
    subtitle: "Your Pi Network AI Assistant",
    checkInTitle: "Daily Check-In",
    checkInDesc: "Claim +1 PFX reward (Testnet)",
    checkInBtn: "Claim +1 PFX",
    checkInDone: "Claimed",
    quickActionsTitle: "Quick Actions",
    askAi: "Ask AI Assistant",
    learn: "Learn Pi",
    kyc: "KYC Guide",
    scam: "Scam Protection",
    mine: "Mining Sim",
    history: "Chat History",
    recentTitle: "Recent Chats",
    viewAll: "View all",
    noMessages: "No conversations yet. Start asking the AI assistant!",
    kycBadge: "KYC Verified",
    kycPending: "KYC Pending",
    miningActive: "Simulation Active",
    miningIdle: "Ready to start",
  },
  vi: {
    greeting: "Xin chào Pioneer",
    subtitle: "Trợ lý AI Pi Network của bạn",
    checkInTitle: "Điểm danh hàng ngày",
    checkInDesc: "Nhận thưởng +1 PFX (Testnet)",
    checkInBtn: "Nhận +1 PFX",
    checkInDone: "Đã nhận",
    quickActionsTitle: "Thao tác nhanh",
    askAi: "Hỏi Trợ lý AI",
    learn: "Học về Pi",
    kyc: "Hướng dẫn KYC",
    scam: "Chống lừa đảo",
    mine: "Mô phỏng khai thác",
    history: "Lịch sử chat",
    recentTitle: "Trò chuyện gần đây",
    viewAll: "Xem tất cả",
    noMessages: "Chưa có cuộc trò chuyện nào. Hãy bắt đầu hỏi trợ lý AI!",
    kycBadge: "Đã xác minh KYC",
    kycPending: "Chưa xác minh KYC",
    miningActive: "Đang mô phỏng",
    miningIdle: "Sẵn sàng bắt đầu",
  },
};

export function DashboardScreen({
  language = "th",
  balance = 0,
  miningState,
  recentMessages = [],
  onQuickAction,
  onOpenChat,
  onOpenHistory,
  onOpenMine,
  onSelectLanguage,
  onOpenProfile,
  onOpenLearn,
  onOpenKyc,
  onOpenScamLearn,
  kycVerified = false,
}: DashboardScreenProps) {
  const txt = TEXT[language] || TEXT.th;
  const [checkedIn, setCheckedIn] = useState(false);

  const handleCheckIn = () => {
    if (checkedIn) return;
    claimCheckIn();
    setCheckedIn(true);
  };

  const handleCycleLanguage = () => {
    const order: AppLanguage[] = ["th", "en", "vi"];
    const idx = order.indexOf(language);
    const next = order[(idx + 1) % order.length];
    onSelectLanguage(next);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <header
        className="flex shrink-0 items-center justify-between gap-3 px-5 pb-3"
        style={{ paddingTop: "calc(1.25rem + env(safe-area-inset-top))" }}
      >
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-[var(--pifix-ink,#1e0538)] font-ui">
            {txt.greeting}
          </h1>
          <p className="truncate text-xs text-[var(--pifix-ink-faint,#6b7280)] font-ui">
            {txt.subtitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCycleLanguage}
            className="rounded-full border border-[#4a0e8f]/25 bg-white/80 px-2.5 py-1 text-xs font-semibold uppercase text-[#4a0e8f] shadow-sm backdrop-blur-md transition hover:bg-white"
          >
            {language}
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Profile"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4a0e8f]/20 bg-white/80 text-[#4a0e8f] shadow-sm backdrop-blur-md transition hover:bg-white"
          >
            <User className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-24 space-y-4">
        {/* Wallet Chip & KYC Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PiWalletChip language={language} onClick={onOpenProfile} />
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
              kycVerified
                ? "bg-emerald-500/15 text-emerald-700 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-800 border border-amber-500/30"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {kycVerified ? txt.kycBadge : txt.kycPending}
          </span>
        </div>

        {/* PFX Wallet Card */}
        <PfxHomeCard language={language} />

        {/* Daily Check-In Card */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#FFD700]/35 bg-white/85 p-4 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4a0e8f]/10 text-[#4a0e8f]">
              <Gift className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--pifix-ink,#1e0538)]">
                {txt.checkInTitle}
              </p>
              <p className="truncate text-xs text-[var(--pifix-ink-faint,#6b7280)]">
                {txt.checkInDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={checkedIn}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              checkedIn
                ? "bg-emerald-500/15 text-emerald-700 cursor-default"
                : "bg-gradient-to-r from-[#4a0e8f] to-[#6A0DAD] text-[#FFD700] shadow-md hover:opacity-95 active:scale-[0.98]"
            }`}
          >
            {checkedIn ? txt.checkInDone : txt.checkInBtn}
          </button>
        </div>

        {/* Mining Status Card */}
        {onOpenMine && (
          <button
            type="button"
            onClick={onOpenMine}
            className="flex w-full items-center justify-between rounded-2xl border border-[#4a0e8f]/15 bg-white/80 p-4 text-left shadow-sm backdrop-blur-md transition hover:border-[#4a0e8f]/35"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4a0e8f] to-[#6A0DAD] text-[#FFD700]">
                <Pickaxe className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--pifix-ink,#1e0538)]">
                  {txt.mine}
                </p>
                <p className="text-xs text-[var(--pifix-ink-faint,#6b7280)]">
                  {miningState?.active ? txt.miningActive : txt.miningIdle} •{" "}
                  {balance.toFixed(4)} XP
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#4a0e8f]/60" />
          </button>
        )}

        {/* Quick Actions Grid */}
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold text-[var(--pifix-ink,#1e0538)]">
            {txt.quickActionsTitle}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onOpenChat}
              className="flex items-center gap-3 rounded-2xl border border-[#4a0e8f]/15 bg-white/85 p-3.5 text-left shadow-sm backdrop-blur-md transition hover:border-[#4a0e8f]/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4a0e8f]/10 text-[#4a0e8f]">
                <MessageSquare className="h-4 w-4" />
              </span>
