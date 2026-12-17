"use client";

import React, { useState } from "react";
import { Wallet, Check, Copy, Link2 } from "lucide-react";
import type { Language } from "@/lib/i18n";

export interface PiWalletChipProps {
  language?: Language;
  username?: string;
  walletAddress?: string;
  connected?: boolean;
  network?: "mainnet" | "testnet";
  onClick?: () => void;
  onConnect?: () => void;
  className?: string;
}

const CONNECT_LABEL: Record<Language, string> = {
  th: "เชื่อมต่อ Pi Wallet",
  en: "Connect Pi Wallet",
  vi: "Kết nối Pi Wallet",
};

const COPY_ARIA_LABEL: Record<Language, string> = {
  th: "คัดลอกที่อยู่กระเป๋า",
  en: "Copy wallet address",
  vi: "Sao chép địa chỉ ví",
};

function shortenAddress(address?: string): string {
  if (!address) return "";
  if (address.length <= 12) return address;
  return `${address.slice(0, 5)}...${address.slice(-4)}`;
}

export function PiWalletChip({
  language = "th",
  username,
  walletAddress,
  connected,
  network = "testnet",
  onClick,
  onConnect,
  className = "",
}: PiWalletChipProps) {
  const [copied, setCopied] = useState(false);

  const isConnected =
    connected !== undefined ? connected : Boolean(username || walletAddress);

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!walletAddress || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    navigator.clipboard.writeText(walletAddress).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!isConnected) {
    return (
      <button
        type="button"
        onClick={onConnect || onClick}
        className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#FFD700]/45 bg-[#4a0e8f]/80 px-3.5 py-1.5 text-xs font-medium text-[#FFD700] shadow-md backdrop-blur-md transition hover:border-[#FFD700] hover:bg-[#6A0DAD]/90 active:scale-[0.98] ${className}`}
      >
        <Link2 className="h-3.5 w-3.5 shrink-0" />
        <span>{CONNECT_LABEL[language] || CONNECT_LABEL.th}</span>
      </button>
    );
  }

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`inline-flex items-center gap-2 rounded-full border border-[#FFD700]/35 bg-gradient-to-r from-[#4a0e8f]/90 to-[#2c0654]/90 px-3 py-1.5 text-xs text-white shadow-md backdrop-blur-md ${
        onClick ? "cursor-pointer transition hover:border-[#FFD700]/70" : ""
      } ${className}`}
    >
      {/* Status dot */}
      <span className="relative flex h-2 w-2 shrink-0">
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
            network === "mainnet" ? "bg-emerald-400" : "bg-[#FFD700]"
          }`}
        />
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            network === "mainnet" ? "bg-emerald-400" : "bg-[#FFD700]"
          }`}
        />
      </span>

      <Wallet className="h-3.5 w-3.5 shrink-0 text-[#FFD700]" />

      {/* Username / Short Address */}
      <span className="max-w-[140px] truncate font-medium text-purple-50">
        {username ? `@${username}` : shortenAddress(walletAddress)}
      </span>

      {walletAddress && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label={COPY_ARIA_LABEL[language] || COPY_ARIA_LABEL.th}
          className="ml-0.5 rounded-full p-0.5 text-purple-200/80 transition hover:bg-white/10 hover:text-[#FFD700]"
        >
          {copied ? (
            <Check className="h-3 w-3 text-emerald-300" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
        </button>
      )}
    </div>
  );
}

export default PiWalletChip;
