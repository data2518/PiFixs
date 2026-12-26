"use client";

import React, { useState, useRef, useEffect } from "react";
import { upload } from "@vercel/blob/client";
import {
  Trash2,
  Image as ImageIcon,
  Calendar,
  Video,
  Plus,
  Globe,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import type { Language } from "@/lib/i18n";
import { ProfileHeaderCard } from "./profile-header-card";

type Tab = "photo" | "activity" | "video";

interface MediaItem {
  id: string;
  type: Tab;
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

const PINET_APP_URL = "https://apppidc9152.pinet.com";

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

const STORAGE_USER_KEY = "pifix_last_username";
const mediaKey = (user: string) => `pifix_media_${user}`;

const readLocalMedia = (user: string): MediaItem[] => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(mediaKey(user)) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalMedia = (user: string, list: MediaItem[]) => {
  try {
    window.localStorage.setItem(mediaKey(user), JSON.stringify(list));
  } catch {
    // ข้ามกรณีพื้นที่เก็บข้อมูลในเครื่องเต็ม
  }
};

export function ProfileScreen({
  language,
  onSelectLanguage,
  isAuthenticated = false,
  piAccessToken = null,
}: ProfileScreenProps) {
  const [username, setUsername] = useState("");
  const [mediaTab, setMediaTab] = useState<Tab>("photo");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // 1) ชื่อผู้ใช้ที่บันทึกไว้ในเครื่อง
  useEffect(() => {
    try {
      const cached = window.localStorage.getItem(STORAGE_USER_KEY);
      if (cached) setUsername(cached);
    } catch {}
  }, []);

  // 2) ชื่อผู้ใช้ล่าสุดจาก Pi Token
  useEffect(() => {
    if (!piAccessToken) return;
    fetch("/api/profile/media?me=1", {
      headers: { Authorization: `Bearer ${piAccessToken}` },
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (!me?.username) return;
        const formatted = `@${me.username}`;
        setUsername(formatted);
        try {
          window.localStorage.setItem(STORAGE_USER_KEY, formatted);
        } catch {}
      })
      .catch(() => {});
  }, [piAccessToken]);

  // 3) แสดงข้อมูลในเครื่องก่อน แล้วแทนด้วยข้อมูลจากเซิร์ฟเวอร์
  useEffect(() => {
    const user = safeName(username);
    if (!user) return;

    let cancelled = false;
    setItems(readLocalMedia(user));

    fetch(`/api/profile/media?username=${encodeURIComponent(user)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !Array.isArray(d?.items)) return;
        setItems(d.items);
        writeLocalMedia(user, d.items);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [username]);

  const onCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(PINET_APP_URL);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.prompt("คัดลอกลิงก์ด้านล่าง:", PINET_APP_URL);
    }
  };

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const user = safeName(username);
    if (!piAccessToken || !user) {
      return setError("กรุณาเชื่อมต่อบัญชี Pi Network ก่อนอัปโหลด");
    }

    const tab = mediaTab;
    const isVideo = tab === "video";
    const maxMB = isVideo ? 50 : 4;
    if (file.size > maxMB * 1024 * 1024) {
      return setError(isVideo ? "วิดีโอต้องไม่เกิน 50 MB" : "รูปภาพต้องไม่เกิน 4 MB");
    }

    setUploading(true);
    setError(null);
    try {
      let uploadedUrl = "";
      let uploadedPath = "";

      if (!isVideo) {
        // รูปภาพ (photo / activity): ส่งตรงผ่าน FormData เสถียรกว่าใน Pi Browser
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", tab);

        const res = await fetch("/api/profile/media", {
          method: "POST",
          headers: { Authorization: `Bearer ${piAccessToken}` },
          body: formData,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || `อัปโหลดรูปภาพไม่สำเร็จ (${res.status})`);
        }
        uploadedUrl = data.url;
        uploadedPath = data.pathname;
      } else {
        // วิดีโอ (ไฟล์ใหญ่): ใช้ Client Upload
        const safeFile = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const pathname = `media/${user}/${tab}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}__${safeFile}`;
        const blob = await upload(pathname, file, {
          access: "public",
          handleUploadUrl: "/api/profile/media",
          clientPayload: piAccessToken,
        });
        uploadedUrl = blob.url;
        uploadedPath = blob.pathname;
      }

      const newItem: MediaItem = {
        id: uploadedPath,
        type: tab,
        name: file.name,
        url: uploadedUrl,
        createdAt: Date.now(),
      };

      setItems((prev) => {
        const updated = [newItem, ...prev.filter((i) => i.id !== newItem.id)];
        writeLocalMedia(user, updated);
        return updated;
      });
    } catch (err) {
      console.error("upload error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "อัปโหลดไม่สำเร็จ กรุณาเชื่อมต่อ Pi ใหม่แล้วลองอีกครั้ง"
      );
    } finally {
      setUploading(false);
    }
  };

  const onDelete = async (id: string) => {
    const user = safeName(username);
    if (!piAccessToken || !user) {
      return setError("กรุณาเชื่อมต่อบัญชี Pi Network ก่อนลบ");
    }
    if (!window.confirm("ต้องการลบรายการนี้ใช่ไหม")) return;

    setError(null);
    try {
      const res = await fetch("/api/profile/media", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${piAccessToken}`,
        },
        body: JSON.stringify({ pathname: id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || `delete ${res.status}`);

      setItems((prev) => {
        const updated = prev.filter((i) => i.id !== id);
        writeLocalMedia(user, updated);
        return updated;
      });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "ลบไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  };

  const filtered = items.filter((i) => i.type === mediaTab);
  const EmptyIcon = mediaTab === "video" ? Video : mediaTab === "activity" ? Calendar : ImageIcon;

  return (
    <div className="h-full overflow-y-auto px-4 pt-5 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">โปรไฟล์</h1>
        <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-purple-100 shadow-sm">
          <Globe className="w-4 h-4 text-purple-600" />
          <select
            aria-label="เลือกภาษา"
            value={language}
            onChange={(e) => onSelectLanguage(e.target.value as Language)}
            className="text-xs font-medium text-gray-700 bg-transparent focus:outline-none"
          >
            <option value="th">ไทย</option>
            <option value="en">English</option>
            <option value="vi">Tiếng Việt</option>
          </select>
        </div>
      </div>

      <ProfileHeaderCard
        username={username}
        piAccessToken={piAccessToken}
        isConnected={isAuthenticated}
      />

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100 space-y-3">
        <h2 className="text-sm font-bold text-gray-900">สื่อของฉัน</h2>
        <div className="grid grid-cols-3 gap-1.5 bg-gray-100/80 p-1 rounded-xl text-xs font-medium">
          {(["photo", "activity", "video"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMediaTab(tab);
                setError(null);
              }}
              className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center gap-1 whitespace-nowrap ${
                mediaTab === tab ? "bg-white text-purple-700 shadow-sm" : "text-gray-600"
              }`}
            >
              <span>{tab === "photo" ? "รูปภาพ" : tab === "activity" ? "กิจกรรม" : "วิดีโอ"}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold">
                {items.filter((i) => i.type === tab).length}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-purple-200 bg-purple-50/50 text-purple-700 text-xs font-semibold disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {uploading ? "กำลังอัปโหลด..." : mediaTab === "video" ? "เพิ่มวิดีโอ" : "เพิ่มรูปภาพ"}
          </button>
          <span className="text-[11px] text-gray-500">
            {mediaTab === "video" ? "MP4, WEBM, MOV ไม่เกิน 50 MB" : "JPG, PNG, WEBP ไม่เกิน 4 MB"}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept={
              mediaTab === "video"
                ? "video/mp4,video/webm,video/quicktime"
                : "image/jpeg,image/png,image/webp"
            }
            onChange={onUpload}
            className="hidden"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}

        {filtered.length === 0 ? (
          <div className="border border-dashed border-gray-200 rounded-xl py-8 flex flex-col items-center justify-center text-gray-400">
            <EmptyIcon className="w-7 h-7 mb-1.5 opacity-60" />
            <span className="text-xs">
              {mediaTab === "video"
                ? "ยังไม่มีวิดีโอ"
                : mediaTab === "activity"
                ? "ยังไม่มีรูปกิจกรรม"
                : "ยังไม่มีรูปภาพ"}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="relative rounded-xl overflow-hidden border border-gray-100 aspect-square bg-gray-50"
              >
                {item.type === "video" ? (
                  <video src={item.url} controls playsInline className="w-full h-full object-cover" />
                ) : (
                  <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                )}
                <button
                  type="button"
                  aria-label="ลบ"
                  onClick={() => onDelete(item.id)}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* การ์ดทางเข้าลิงก์ PiNet */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-gray-900">ทางเข้าแอปบน PiNet</h2>
            <p className="text-[11px] text-gray-500 break-all">{PINET_APP_URL}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={PINET_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#4a0e8f] hover:bg-[#6b3fa0] text-white text-xs font-semibold transition"
          >
            <ExternalLink className="w-4 h-4" />
            เปิดลิงก์
          </a>
          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-purple-200 bg-purple-50/50 text-purple-700 text-xs font-semibold hover:bg-purple-100/70 transition"
          >
            {copiedLink ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            {copiedLink ? "คัดลอกแล้ว" : "คัดลอก"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100">
        <p className="text-xs font-bold text-gray-500 uppercase mb-2">PFX Wallet</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">ยอด PFX</span>
          <span className="text-2xl font-bold text-gray-900">
            0 <span className="text-sm font-medium text-purple-600">PFX</span>
          </span>
        </div>
      </div>
    </div>
  );
}
