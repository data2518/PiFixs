"use client"

import React from "react"

interface HeaderProps {
  isAuthenticated?: boolean
}

export function Header({ isAuthenticated = true }: HeaderProps) {
  return (
    <header className="relative w-full overflow-hidden pt-8 pb-6 sm:pt-10 sm:pb-8">
      {/* Ambient glow blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-secondary/10 blur-3xl"></div>
        <div className="absolute top-20 right-0 w-56 h-56 rounded-full bg-accent/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-4">
        {/* Glowing Pi icon */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 mb-4">
          <div className="absolute inset-0 rounded-full border border-secondary/40 animate-spin" style={{ animationDuration: "14s" }}></div>
          <div className="absolute inset-[6px] rounded-full bg-gradient-to-br from-secondary via-accent to-secondary animate-glow-pulse flex items-center justify-center">
            <span className="text-2xl sm:text-3xl font-bold font-kanit text-[#1a0b33]">π</span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold font-kanit text-white tracking-wide">
          Pi Network Studio
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-prompt text-secondary/90 tracking-[0.2em] uppercase">
          Community
        </p>
      </div>
    </header>
  )
}
