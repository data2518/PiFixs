'use client';

import React, { useEffect, useState } from 'react';

export interface DashboardProps {
  onOpenProfile?: () => void;
  onNavigate?: (tab: string) => void;
}

const AVATAR_KEY = 'pifix-avatar';
const MAX_SIZE = 4_000_000;

const QUICK_ACTIONS = [
  { tab: 'fix', icon: '🔧', title: 'แก้ด่วน', desc: 'แก้ปัญหา Pi ที่พบบ่อย' },
  { tab: 'learn', icon: '🎓', title: 'เรียนรู้', desc: 'บทเรียนและรับ PFX' },
  { tab: 'history', icon: '🕘', title: 'ประวัติ', desc: 'ดูกิจกรรมของคุณ' },
  { tab: 'profile', icon: '👤', title: 'โปรไฟล์', desc: 'ข้อมูลและสถิติของฉัน' },
];

export function DashboardScreen({ onOpenProfile, onNavigate }: DashboardProps) {
  const [avatar, setAvatar] = useState('');
  const [uploading, setUploading] = useState(false);

  // โหลดรูปที่จำไว้
  useEffect(() => {
    try {
      setAvatar(localStorage.getItem(AVATAR_KEY) || '');
    } catch {}
  }, []);

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_SIZE) {
      alert('ใช้รูปขนาดไม่เกิน 4MB');
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/avatar', { method: 'POST', body });
      if (!res.ok) throw new Error('upload failed');
      const { url } = await res.json();
      if (!url) throw new Error('no url');
      setAvatar(url);
      localStorage.setItem(AVATAR_KEY, url);
    } catch {
      alert('อัปโหลดไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setUploading(false);
    }
  };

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
        <label
          aria-label="เปลี่ยนรูปโปรไฟล์"
          className="flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-lg text-white shadow-md transition-transform focus-within:ring-2 focus-within:ring-purple-400 active:scale-95"
        >
          {uploading ? (
            '⏳'
          ) : avatar ? (
            <img src={avatar} alt="รูปโปรไฟล์" className="h-full w-full object-cover" />
          ) : (
            '👤'
          )}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={uploading}
            onChange={uploadAvatar}
          />
        </label>
      </header>

      {/* Main */}
      <main className="flex-1 space-y-4 p-4 pb-28">
        <section className="rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 p-5 text-white shadow-lg">
          <h2 className="text-lg font-semibold">ยินดีต้อนรับสู่ PiFixs 👋</h2>
          <p className="mt-1 text-sm text-white/90">
            ผู้ช่วยดูแลและแก้ปัญหา Pi Network เลือกเมนูด้านล่างเพื่อเริ่มต้นได้เลย
          </p>
        </section>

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

export default DashboardScreen;
