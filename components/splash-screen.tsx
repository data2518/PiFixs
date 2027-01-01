"use client"

import React, { useState, useEffect } from "react"
import { APP_CONFIG } from "@/lib/app-config"

export function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true)
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {
    // Show content animation after a brief delay
    const timer = setTimeout(() => setShowContent(true), 300)
    
    // Auto-hide splash screen after 4 seconds
    const hideTimer = setTimeout(() => setIsVisible(false), 4000)
    
    return () => {
      clearTimeout(timer)
      clearTimeout(hideTimer)
    }
  }, [])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden deep-purple-bg">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-secondary/15 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-blob" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-primary/30 rounded-full blur-3xl animate-blob" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Content container */}
      <div className={`relative z-10 text-center px-4 sm:px-6 max-w-sm sm:max-w-md mx-auto transition-all duration-1000 ${showContent ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {/* Logo/Icon Container */}
        <div className="mb-5 sm:mb-8 flex justify-center">
          <div className="relative w-16 h-16 sm:w-24 sm:h-24 animate-in fade-in slide-in-from-top-8 duration-700">
            {/* Outer ring */}
            <div className="absolute inset-0 rounded-full border-2 border-secondary/30 animate-spin" style={{animationDuration: '20s'}}></div>
            
            {/* Middle ring */}
            <div className="absolute inset-2 rounded-full border border-accent/40 animate-spin" style={{animationDuration: '15s', animationDirection: 'reverse'}}></div>
            
            {/* Inner gradient sphere */}
            <div className="absolute inset-4 rounded-full bg-gradient-to-br from-secondary via-secondary/80 to-accent shadow-2xl animate-glow-pulse flex items-center justify-center">
              <div className="text-2xl sm:text-4xl font-bold text-[#1a0b33] font-kanit">π</div>
            </div>
          </div>
        </div>

        {/* Main Title */}
        <div className="mb-1 sm:mb-2 animate-in fade-in slide-in-from-bottom-4 duration-700" style={{animationDelay: '0.2s'}}>
          <h1 className="text-3xl sm:text-5xl font-bold text-white font-kanit tracking-tight">
            Pi Network Studio
          </h1>
        </div>

        {/* Tagline */}
        <div className="mb-4 sm:mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700" style={{animationDelay: '0.4s'}}>
          <p className="text-base sm:text-xl text-secondary font-kanit font-semibold tracking-[0.15em] uppercase">Community</p>
          <p className="text-xs sm:text-sm text-white/80 font-prompt mt-1.5 sm:mt-2 max-w-xs sm:max-w-sm mx-auto leading-relaxed">
            Academic Intelligence Platform สำหรับเครือข่าย Pi
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-5 mb-5 sm:mt-8 sm:mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700" style={{animationDelay: '0.6s'}}>
          <div className="glass-card rounded-lg p-2 sm:p-3">
            <div className="text-lg sm:text-2xl mb-1">📚</div>
            <p className="text-[10px] sm:text-xs text-white/80 font-prompt">การเรียน</p>
          </div>
          <div className="glass-card rounded-lg p-2 sm:p-3">
            <div className="text-lg sm:text-2xl mb-1">🔍</div>
            <p className="text-[10px] sm:text-xs text-white/80 font-prompt">ค้นหา AI</p>
          </div>
          <div className="glass-card rounded-lg p-2 sm:p-3">
            <div className="text-lg sm:text-2xl mb-1">⚡</div>
            <p className="text-[10px] sm:text-xs text-white/80 font-prompt">เรียลไทม์</p>
          </div>
        </div>

        {/* Loading indicator */}
        <div className="flex justify-center items-center gap-2 animate-in fade-in duration-700" style={{animationDelay: '0.8s'}}>
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-secondary animate-bounce" style={{animationDelay: '0s'}}></div>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-secondary animate-bounce" style={{animationDelay: '0.2s'}}></div>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-secondary animate-bounce" style={{animationDelay: '0.4s'}}></div>
          </div>
          <p className="text-xs sm:text-sm text-white/70 font-prompt ml-2">กำลังเตรียม...</p>
        </div>

        {/* Achievement badges */}
        <div className="mt-8 sm:mt-12 flex justify-center gap-3 sm:gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700" style={{animationDelay: '1s'}}>
          <div className="text-center">
            <div className="text-base sm:text-lg font-bold text-secondary font-kanit">9+</div>
            <p className="text-[10px] sm:text-xs text-white/70 font-prompt">นวัตกรรม AI</p>
          </div>
          <div className="w-px bg-white/20"></div>
          <div className="text-center">
            <div className="text-base sm:text-lg font-bold text-accent font-kanit">∞</div>
            <p className="text-[10px] sm:text-xs text-white/70 font-prompt">ความสามารถ</p>
          </div>
          <div className="w-px bg-white/20"></div>
          <div className="text-center">
            <div className="text-base sm:text-lg font-bold text-secondary font-kanit">GCV</div>
            <p className="text-[10px] sm:text-xs text-white/70 font-prompt">มาตรฐานราคา</p>
          </div>
        </div>
      </div>
    </div>
  )
}
