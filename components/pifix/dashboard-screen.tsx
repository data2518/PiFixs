'use client';

import React from 'react';

export interface DashboardProps {
  onOpenProfile?: () => void;
  onNavigate?: (tab: string) => void;
}

const QUICK_ACTIONS = [
  { tab: 'fix', icon: '🔧', title: 'แก้ด่วน', desc: 'แก้ปัญหา Pi ที่พบบ่อย' },
  { tab: 'learn', icon: '🎓', title: 'เรียนรู้', desc: 'บทเรียนและรับ PFX' },
  { tab: 'history', icon: '🕘', title: 'ประวัติ', desc: 'ดูกิจกรรมของคุณ' },
  { tab: 'profile', icon: '👤', title: 'โปรไฟล์', desc: 'ข้อมูลและสถิติของฉัน' },
];

export function DashboardScreen({ onOpenProfile, onNavigate }: DashboardProps) {
  const goTo = (tab: string) => {
    if (tab === 'profile' && onOpenProfile) {
      onOpenProfile();
    } else if (onNavigate) {
      onNavigate(tab);
    }
  };

  return (
    <div className="mx-auto flex h-full min-h-screen w-full max-w-md flex-col bg-gradient-to-b from-purple-50 via-white to-pink-50">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-purple-100 bg-white/80 px-4 py-3 backdrop-blur">
        <h1 className="text-xl font-bold text-purple-900">PiFixs</h1>
        <button
          type="button"
          onClick={() => goTo('profile')}
          aria-label="โปรไฟล์"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-lg text-white shadow-md transition-transform active:scale-95"
        >
          👤
        </button>
      </header>

      {/* Main */}
      <main className="flex-1 space-y-4 p-4 pb-28">
        {/* Welcome card */}
        <section className="rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 p-5 text-white shadow-lg">
          <h2 className="text-lg font-semibold">ยินดีต้อนรับสู่ PiFixs 👋</h2>
          <p className="mt-1 text-sm text-white/90">
            ผู้ช่วยดูแลและแก้ปัญหา Pi Network เลือกเมนูด้านล่างเพื่อเริ่มต้นได้เลย
          </p>
        </section>

        {/* Quick actions */}
        <section>
          <h3 className="mb-2 text-sm font-semibold text-purple-900">เมนูลัด</h3>
          <div className="grid grid-cols-2 gap-3">
            {QUICK_ACTIONS.map((item) => (
              <button
                key={item.tab}
                type="button"
                onClick={() => goTo(item.tab)}
                className="rounded-2xl border border-purple-100 bg-white p-4 text-left shadow-sm transition hover:border-purple-300 hover:shadow-md active:scale-[0.98]"
              >
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-xl">
                  {item.icon}
                </div>
                <p className="text-sm font-semibold text-gray-800">{item.title}</p>
                <p className="mt-0.5 text-xs text-gray-500">{item.desc}</p>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
