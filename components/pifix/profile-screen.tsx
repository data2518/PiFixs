"use client";

import React, { useState, useRef, useEffect } from "react";
import { upload } from "@vercel/blob/client";
import {
  Camera,
  User,
  RefreshCw,
  Trash2,
  Image as ImageIcon,
  Calendar,
  Video,
  Plus,
  Globe,
} from "lucide-react";
import type { Language } from "@/lib/i18n";

interface ProfileHeaderCardProps {
  username?: string;
  piAccessToken?: string | null;
  isConnected?: boolean;
  lastUpdated?: string;
}

interface MediaItem {
  id: string;
  type: "photo" | "activity" | "video";
  name: string;
  url: string;
  mimeType: string;
  size: number;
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

const compressImageToBlob = (
  file: File,
  maxSize = 512,
  quality = 0.85
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height >= width && height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas error"));
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("Blob error"));
            resolve(new File([blob], "avatar.jpg", { type: "image/jpeg" }));
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Read error"));
    reader.readAsDataURL(file);
  });
};

export const ProfileHeaderCard: React.FC<ProfileHeaderCardProps> = ({
  username = "@wannonam",
  piAccessToken = null,
  isConnected = true,
  lastUpdated = "06:39",
}) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarPathname, setAvatarPathname] = useState<string | null>(null);
  const [displayTime, setDisplayTime] = useState<string>(lastUpdated);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cleanUser = safeName(username);
  const storageKey = `pifixs_avatar_${cleanUser}`;
  const timeKey = `pifixs_avatar_time_${cleanUser}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      const savedTime = localStorage.getItem(timeKey);
      if (saved) setAvatarUrl(saved);
      if (savedTime) setDisplayTime(savedTime);
    } catch {}

    if (!cleanUser) return;
    let cancelled = false;
    fetch(`/api/profile/media?username=${encodeURIComponent(cleanUser)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.avatarUrl) return;
        setAvatarUrl(data.avatarUrl);
        setAvatarPathname(data.avatarPathname ?? null);
        localStorage.setItem(storageKey, data.avatarUrl);
        if (data.avatarUpdatedAt) {
          const t = new Date(data.avatarUpdatedAt).toLocaleTimeString("th-TH", {
            hour: "2-digit",
            minute: "2-digit",
          });
          setDisplayTime(t);
          localStorage.setItem(timeKey, t);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cleanUser, storageKey, timeKey]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("รองรับเฉพาะไฟล์ JPG, PNG, WEBP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("ขนาดไฟล์ต้องไม่เกิน 5 MB");
      return;
    }
    if (!piAccessToken) {
      setErrorMsg("กรุณาเปิดผ่าน Pi Browser และเชื่อมต่อบัญชี Pi ก่อนอัปโหลด");
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);
    try {
      const compressed = await compressImageToBlob(file);
      const pathname = `media/${cleanUser}/avatar/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}__avatar.jpg`;

      const blob = await upload(pathname, compressed, {
        access: "public",
        handleUploadUrl: "/api/profile/media",
        clientPayload: piAccessToken,
      });

      if (avatarPathname && avatarPathname !== blob.pathname) {
        fetch("/api/profile/media", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${piAccessToken}`,
          },
          body: JSON.stringify({ pathname: avatarPathname }),
        }).catch(() => {});
      }

      const formattedTime = new Date().toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });
      localStorage.setItem(storageKey, blob.url);
      localStorage.setItem(timeKey, formattedTime);
      setAvatarUrl(blob.url);
      setAvatarPathname(blob.pathname);
      setDisplayTime(formattedTime);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveAvatar = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const oldPath = avatarPathname;
    setAvatarUrl(null);
    setAvatarPathname(null);
    setDisplayTime(lastUpdated);
    try {
      localStorage.removeItem(storageKey);
      localStorage.removeItem(timeKey);
    } catch {}

    if (oldPath && piAccessToken) {
      fetch("/api/profile/media", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${piAccessToken}`,
        },
        body: JSON.stringify({ pathname: oldPath }),
      }).catch(() => {});
    }
  };

  const initial = username.replace(/^@/, "").charAt(0).toUpperCase() || "P";

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100/80">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSaving}
            className="w-16 h-16 rounded-full overflow-hidden bg-purple-100 border-2 border-purple-200 flex items-center justify-center"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={username}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center text-purple-600">
                <span className="text-xl font-bold leading-none">{initial}</span>
                <User className="w-3.5 h-3.5 mt-0.5 opacity-70" />
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSaving}
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow border-2 border-white"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          {avatarUrl && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow border border-white"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-lg font-bold text-gray-900 truncate">
            {username}
          </span>
          {isConnected && (
            <div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-emerald-800">
                เชื่อมต่อกับ Pi Network แล้ว
              </span>
            </div>
          )}
        </div>
      </div>
      {errorMsg && <p className="mt-2 text-xs text-red-600">{errorMsg}</p>}
      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <RefreshCw className={`w-3.5 h-3.5 ${isSaving ? "animate-spin" : ""}`} />
          <span>
            {isSaving ? "กำลังบันทึก..." : `อัปเดตล่าสุด ${displayTime}`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isSaving}
          className="text-purple-600 font-medium hover:underline"
        >
          {avatarUrl ? "เปลี่ยนรูปโปรไฟล์" : "+ เพิ่มรูปโปรไฟล์"}
        </button>
