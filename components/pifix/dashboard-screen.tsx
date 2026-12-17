<span className="text-xs font-semibold text-[var(--pifix-ink,#1e0538)]">
                {txt.askAi}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenLearn}
              className="flex items-center gap-3 rounded-2xl border border-[#4a0e8f]/15 bg-white/85 p-3.5 text-left shadow-sm backdrop-blur-md transition hover:border-[#4a0e8f]/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-700">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold text-[var(--pifix-ink,#1e0538)]">
                {txt.learn}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenKyc}
              className="flex items-center gap-3 rounded-2xl border border-[#4a0e8f]/15 bg-white/85 p-3.5 text-left shadow-sm backdrop-blur-md transition hover:border-[#4a0e8f]/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold text-[var(--pifix-ink,#1e0538)]">
                {txt.kyc}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenScamLearn}
              className="flex items-center gap-3 rounded-2xl border border-[#4a0e8f]/15 bg-white/85 p-3.5 text-left shadow-sm backdrop-blur-md transition hover:border-[#4a0e8f]/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold text-[var(--pifix-ink,#1e0538)]">
                {txt.scam}
              </span>
            </button>
          </div>
        </div>

        {/* Recent Messages */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--pifix-ink,#1e0538)]">
              {txt.recentTitle}
            </h2>
            <button
              type="button"
              onClick={onOpenHistory}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4a0e8f] hover:underline"
            >
              <History className="h-3.5 w-3.5" />
              <span>{txt.viewAll}</span>
            </button>
          </div>

          {recentMessages.length === 0 ? (
            <button
              type="button"
              onClick={() => onQuickAction(txt.askAi)}
              className="w-full rounded-2xl border border-dashed border-[#4a0e8f]/25 bg-white/60 p-4 text-center text-xs text-[var(--pifix-ink-faint,#6b7280)] transition hover:bg-white/80"
            >
              {txt.noMessages}
            </button>
          ) : (
            <div className="space-y-2">
              {recentMessages.slice(0, 3).map((msg, index) => (
                <button
                  key={msg.id || index}
                  type="button"
                  onClick={onOpenChat}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#4a0e8f]/10 bg-white/80 px-3.5 py-2.5 text-left shadow-sm transition hover:border-[#4a0e8f]/30"
                >
                  <p className="truncate text-xs text-[var(--pifix-ink,#1e0538)]">
                    {msg.text || msg.content || ""}
                  </p>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#4a0e8f]/50" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardScreen;
