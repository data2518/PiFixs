"use client";

import React, { useState, useRef, useEffect } from "react";
import { upload } from "@vercel/blob/client";
import { Trash2, Image as ImageIcon, Calendar, Video, Plus, Globe } from "lucide-react";
import type { Language } from "@/lib/i18n";
import { ProfileHeaderCard } from "./profile-header-card";

interface MediaItem {
  id: string;
  type: "photo" | "activity" | "video";
  name: string;
  url: string;
  createdAt: number;
}

export interface ProfileScreenProps {
  language: Language;
  onOpenChatHistory: () => void;
  onSelectLanguage: (lang: Language) => void;
  experienceLevel: string;
  onSetExperienceLevel: (level: any) => void;
  onOpenLearn: () => void;
  onOpenMine: () => void;
  onOpenKyc: () => void;
  onOpenScamLearn: () => void;
  isAuthenticated?: boolean;
  piAccessToken?: string | null;
}

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

const STORAGE_USER_KEY = "pifix_last_username";
const getMediaStorageKey = (user: string) => `pifix_media_${user}`;

const readLocalMedia = (user: string): MediaItem[] => {
  if (typeof window === "undefined" || !user) return [];
  try {
    const raw = window.localStorage.getItem(getMediaStorageKey(user));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalMedia = (user: string, list: MediaItem[]) => {
  if (typeof window === "undefined" || !user) return;
  try {
    window.localStorage.setItem(getMediaStorageKey(user), JSON.stringify(list));
  } catch {
    // ข้ามกรณีพื้นที่เก็บข้อมูลในเครื่องเต็ม
  }
};

const mergeMediaLists = (local: MediaItem[], remote: MediaItem[]): MediaItem[] => {
  const map = new Map<string, MediaItem>();
  // ให้ข้อมูลจากเซิร์ฟเวอร์ (remote) เป็นหลัก
  for (const item of [...local, ...remote]) {
    if (item?.id && item?.url) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
};

export function ProfileScreen({
  language,
  onSelectLanguage,
  isAuthenticated = false,
  piAccessToken = null,
}: ProfileScreenProps) {
  const [username, setUsername] = useState("");
  const [mediaTab, setMediaTab] = useState<"photo" | "activity" | "video">("photo");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 1) โหลด username และรูปที่เคยบันทึกไว้ในเครื่องทันทีเมื่อเปิดหน้า
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const cachedUser = window.localStorage.getItem(STORAGE_USER_KEY) || "";
      if (cachedUser) {
        setUsername(cachedUser);
        const cachedItems = readLocalMedia(safeName(cachedUser));
        if (cachedItems.length > 0) setItems(cachedItems);
      }
    } catch {}
  }, []);

  // 2) ดึง username ล่าสุดจาก Pi Token เมื่อเชื่อมต่อแล้ว
  useEffect(() => {
    if (!piAccessToken) return;
    fetch("/api/profile/media?me=1", {
      headers: { Authorization: `Bearer ${piAccessToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (me?.username) {
          const formatted = `@${me.username}`;
          setUsername(formatted);
          try {
            window.localStorage.setItem(STORAGE_USER_KEY, formatted);
          } catch {}
        }
      })
      .catch(() => {});
  }, [piAccessToken]);

  // 3) โหลดรายการสื่อจาก localStorage และซิงก์กับเซิร์ฟเวอร์
  useEffect(() => {
    const user = safeName(username);
    if (!user) return;

    const localItems = readLocalMedia(user);
    if (localItems.length > 0) {
      setItems(localItems);
    }

    fetch(`/api/profile/media?username=${encodeURIComponent(user)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.items)) {
          const merged = mergeMediaLists(localItems, d.items);
          setItems(merged);
          writeLocalMedia(user, merged);
        }
      })
      .catch(() => {});
  }, [username]);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    //if (!piAccessToken) return setError("กรุณาเชื่อมต่อบัญชี Pi Network ก่อนอัปโหลด");

    const user = safeName(username);
    if (!user) {
      return setError("กำลังโหลดข้อมูลบัญชี Pi กรุณารอสักครู่แล้วลองใหม่อีกครั้ง");
    }

    const isVideo = mediaTab === "video";
    if (file.size > (isVideo ? 50 : 5) * 1024 * 1024) {
      return setError(isVideo ? "วิดีโอต้องไม่เกิน 50 MB" : "รูปภาพต้องไม่เกิน 5 MB");
    }

    setUploading(true);
    setError(null);
    try {
      const safeFile = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const pathname = `media/${user}/${mediaTab}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}__${safeFile}`;
      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/profile/media",
        clientPayload: piAccessToken,
      });

      const newItem: MediaItem = {
        id: blob.pathname,
        type: mediaTab,
        name: file.name,
        url: blob.url,
        createdAt: Date.now(),
      };

      setItems((prev) => {
        const updated = [newItem, ...prev];
        writeLocalMedia(user, updated);
        return updated;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  };

  const onDelete = (pathname: string) => {
    if (!piAccessToken) return;
    const user = safeName(username);
    if (!user) return;

    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== pathname);
      writeLocalMedia(user, updated);
      return updated;
    });

    fetch("/api/profile/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${piAccessToken}` },
      body: JSON.stringify({ pathname }),
    }).catch(() => {});
  };

  const filtered = items.filter((i) => i.type === mediaTab);

  return (
    <div className="h-full overflow-y-auto px-4 pt-5 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">โปรไฟล์</h1>
        <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-purple-100 shadow-sm">
          <Globe className="w-4 h-4 text-purple-600" />
          <select value={language} onChange={(e) => onSelectLanguage(e.target.value as Language)} className="text-xs font-medium text-gray-700 bg-transparent focus:outline-none">
            <option value="th">ไทย</option>
            <option value="en">English</option>
            <option value="vi">Tiếng Việt</option>
          </select>
        </div>
      </div>

      <ProfileHeaderCard username={username} piAccessToken={piAccessToken} isConnected={isAuthenticated} />

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100 space-y-3">
        <h2 className="text-sm font-bold text-gray-900">สื่อของฉัน</h2>
        <div className="grid grid-cols-3 gap-1.5 bg-gray-100/80 p-1 rounded-xl text-xs font-medium">
          {(["photo", "activity", "video"] as const).map((tab) => (
            <button key={tab} type="button" onClick={() => setMediaTab(tab)} className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 ${mediaTab === tab ? "bg-white text-purple-700 shadow-sm" : "text-gray-600"}`}>
              <span>{tab === "photo" ? "รูปภาพ" : tab === "activity" ? "กิจกรรม" : "วิดีโอ"}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold">
                {items.filter((i) => i.type === tab).length}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-purple-200 bg-purple-50/50 text-purple-700 text-xs font-semibold">
            <Plus className="w-4 h-4" />
            {uploading ? "กำลังอัปโหลด..." : mediaTab === "video" ? "เพิ่มวิดีโอ" : "เพิ่มรูปภาพ"}
          </button>
          <span className="text-[11px] text-gray-500">{mediaTab === "video" ? "MP4, WEBM, MOV ไม่เกิน 50 MB" : "JPG, PNG, WEBP ไม่เกิน 5 MB"}</span>
          <input ref={inputRef} type="file" accept={mediaTab === "video" ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp"} onChange={onUpload} className="hidden" />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        {filtered.length === 0 ? (
          <div className="border border-dashed border-gray-200 rounded-xl py-8 flex flex-col items-center justify-center text-gray-400">
            {mediaTab === "video" ? <Video className="w-7 h-7 mb-1.5 opacity-60" /> : mediaTab === "activity" ? <Calendar className="w-7 h-7 mb-1.5 opacity-60" /> : <ImageIcon className="w-7 h-7 mb-1.5 opacity-60" />}
            <span className="text-xs">{mediaTab === "video" ? "ยังไม่มีวิดีโอ" : mediaTab === "activity" ? "ยังไม่มีรูปกิจกรรม" : "ยังไม่มีรูปภาพ"}</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtered.map((item) => (
              <div key={item.id} className="relative group rounded-xl overflow-hidden border border-gray-100 aspect-square bg-gray-50">
                {item.type === "video" ? <video src={item.url} controls className="w-full h-full object-cover" /> : <img src={item.url} alt={item.name} className="w-full h-full object-cover" />}
                <button type="button" onClick={() => onDelete(item.id)} className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100">
        <p className="text-xs font-bold text-gray-500 uppercase mb-2">PFX Wallet</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">ยอด PFX</span>
          <span className="text-2xl font-bold text-gray-900">0 <span className="text-sm font-medium text-purple-600">PFX</span></span>
        </div>
      </div>
    </div>
  );
}
