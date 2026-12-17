"use client";

import React, { useEffect, useState } from "react";
import { Wallet, ArrowUpRight, ArrowDownLeft, Copy, Check, RefreshCw } from "lucide-react";
import type { Language } from "@/lib/i18n";
import { getPfxBalance } from "@/lib/pfx-store";

export interface PfxTransaction {
  id: string;
  type: "earn" | "spend" | "transfer";
  amount: number;
  title: string;
  timestamp: string;
}

export interface PfxWalletProps {
  balance?: number;
  walletAddress?: string;
  username?: string;
  transactions?: PfxTransaction[];
  onRefresh?: () => void;
  className?: string;
}

export function PfxWallet({
  balance = 0,
  walletAddress = "G...TESTNET",
  username = "Pioneer",
  transactions = [],
  onRefresh,
  className = "",
}: PfxWalletProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!walletAddress || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(walletAddress).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`rounded-2xl border border-[#FFD700]/30 bg-gradient-to-br from-[#4a0e8f]/90 via-[#3b0b73]/90 to-[#1e0538]/95 p-5 text-white shadow-xl backdrop-blur-md ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFD700]/40 bg-[#FFD700]/15 text-[#FFD700]">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-[#FFD700]">
              PFX Wallet
            </h3>
            <p className="text-xs text-purple-200/80">{username}</p>
          </div>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh balance"
            className="rounded-lg border border-white/15 bg-white/10 p-2 text-purple-100 transition hover:border-[#FFD700]/50 hover:bg-white/20 hover:text-[#FFD700]"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Balance */}
      <div className="mt-5">
        <p className="text-xs text-purple-200/75">ยอดคงเหลือ (Balance)</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-white tabular-nums">
            {balance.toLocaleString("th-TH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 4,
            })}
          </span>
          <span className="text-sm font-semibold text-[#FFD700]">PFX</span>
        </div>
      </div>

      {/* Address Chip */}
      <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-2">
        <span className="truncate font-mono text-xs text-purple-100/90">
          {walletAddress}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="ml-2 flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs text-[#FFD700] transition hover:bg-white/10"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>คัดลอกแล้ว</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>คัดลอก</span>
            </>
          )}
        </button>
      </div>

      {/* Recent Transactions */}
      {transactions.length > 0 && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="mb-2.5 text-xs font-medium text-purple-200/80">
            รายการล่าสุด
          </p>
          <div className="space-y-2">
            {transactions.slice(0, 4).map((tx) => {
              const isEarn = tx.type === "earn";
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full ${
                        isEarn
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {isEarn ? (
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white">
                        {tx.title}
                      </p>
                      <p className="text-[11px] text-purple-200/60">
                        {tx.timestamp}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isEarn ? "text-emerald-300" : "text-amber-300"
                    }`}
                  >
                    {isEarn ? "+" : "-"}
                    {tx.amount.toLocaleString("th-TH")} PFX
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export interface PfxHomeCardProps {
  language?: Language;
  balance?: number;
  walletAddress?: string;
  username?: string;
  transactions?: PfxTransaction[];
  onRefresh?: () => void;
  onOpenWallet?: () => void;
  className?: string;
}

export function PfxHomeCard({
  balance,
  ...rest
}: PfxHomeCardProps) {
  const [storedBalance, setStoredBalance] = useState(0);

  useEffect(() => {
    setStoredBalance(getPfxBalance());
    const handleUpdate = () => setStoredBalance(getPfxBalance());
    window.addEventListener("pfx-balance-updated", handleUpdate);
    return () => window.removeEventListener("pfx-balance-updated", handleUpdate);
  }, []);

  return <PfxWallet {...rest} balance={balance ?? storedBalance} />;
}

export default PfxWallet;
