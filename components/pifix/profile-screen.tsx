"use client";

import React, { useState, useRef, useEffect } from "react";
import { upload } from "@vercel/blob/client";
import { Camera, User, RefreshCw, Trash2 } from "lucide-react";

interface ProfileHeaderCardProps {
  username?: string;
  piAccessToken?: string | null;
  isConnected?: boolean;
  lastUpdated?: string;
  initialAvatarUrl?: string | null;
  onAvatarChange?: (file: File | null, previewUrl: string | null) => void;
}

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

const getStorageKey = (username: string) =>
  `pifixs_user_avatar_${safeName(username)}`;

const getTimeKey = (username: string) =>
  `pifixs_user_avatar_time_${safeName(username)}`;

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
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("ไม่สามารถประมวลผลรูปภาพได้"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("บีบอัดรูปภาพล้มเหลว"));
              return;
            }
            const compressedFile = new File([blob], "avatar.jpg", {
              type: "image/jpeg",
            });
            resolve(compressedFile);
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => reject(new Error("ไฟล์รูปภาพไม่ถูกต้อง"));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพได้"));
    reader.readAsDataURL(file);
  });
};

export const ProfileHeaderCard: React.FC<ProfileHeaderCardProps> = ({
  username = "@wannonam",
  piAccessToken = null,
  isConnected = true,
  lastUpdated = "12:51",
  initialAvatarUrl = null,
  onAvatarChange,
}) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [avatarPathname, setAvatarPathname] = useState<string | null>(null);
  const [displayTime, setDisplayTime] = useState<string>(lastUpdated);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cleanUser = safeName(username);
  const storageKey = getStorageKey(username);
  const timeKey = getTimeKey(username);

  // 1. โหลดแคชจาก localStorage ทันที และดึงข้อมูลล่าสุดจาก Vercel Blob
  useEffect(() => {
    try {
      const savedAvatar = localStorage.getItem(storageKey);
      const savedTime = localStorage.getItem(timeKey);
      if (savedAvatar) setAvatarUrl(savedAvatar);
      if (savedTime) setDisplayTime(savedTime);
    } catch {
      // ignore storage error
    }

    if (!cleanUser) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/profile/media?username=${encodeURIComponent(cleanUser)}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;

        if (data.avatarUrl) {
          setAvatarUrl(data.avatarUrl);
          setAvatarPathname(data.avatarPathname ?? null);
          localStorage.setItem(storageKey, data.avatarUrl);

          if (data.avatarUpdatedAt) {
            const formatted = new Date(data.avatarUpdatedAt).toLocaleTimeString(
              "th-TH",
              { hour: "2-digit", minute: "2-digit" }
            );
            setDisplayTime(formatted);
            localStorage.setItem(timeKey, formatted);
          }
        }
      } catch (err) {
        console.error("Failed to fetch avatar from cloud:", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cleanUser, storageKey, timeKey]);

  const handleSelectClick = () => {
    setErrorMsg(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, WEBP)");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("ขนาดไฟล์ต้องไม่เกิน 5 MB");
      e.target.value = "";
      return;
    }

    if (!piAccessToken) {
      setErrorMsg("กรุณาเปิดผ่าน Pi Browser และเชื่อมต่อบัญชี Pi ก่อนอัปโหลด");
      e.target.value = "";
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      const compressedFile = await compressImageToBlob(file, 512, 0.85);
      const pathname = `media/${cleanUser}/avatar/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}__avatar.jpg`;

      // อัปโหลดตรงเข้า Vercel Blob
      const blob = await upload(pathname, compressedFile, {
        access: "public",
        handleUploadUrl: "/api/profile/media",
        clientPayload: piAccessToken,
      });

      // ลบไฟล์ avatar เก่าบน Cloud (ถ้ามี) เพื่อไม่ให้เปลืองพื้นที่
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

      const now = new Date();
      const formattedTime = now.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });

      localStorage.setItem(storageKey, blob.url);
      localStorage.setItem(timeKey, formattedTime);

      setAvatarUrl(blob.url);
      setAvatarPathname(blob.pathname);
      setDisplayTime(formattedTime);
      onAvatarChange?.(file, blob.url);
    } catch (err) {
      console.error("Failed to upload avatar:", err);
      setErrorMsg(
        err instanceof Error
          ? `อัปโหลดไม่สำเร็จ: ${err.message}`
          : "ไม่สามารถบันทึกรูปภาพขึ้นระบบได้"
      );
    } finally {
      setIsSaving(false);
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const oldPathname = avatarPathname;

    setAvatarUrl(null);
    setAvatarPathname(null);
    setDisplayTime(lastUpdated);
    setErrorMsg(null);

    try {
      localStorage.removeItem(storageKey);
      localStorage.removeItem(timeKey);
    } catch {
      // ignore
    }

    if (oldPathname && piAccessToken) {
      try {
        await fetch("/api/profile/media", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${piAccessToken}`,
          },
          body: JSON.stringify({ pathname: oldPathname }),
        });
      } catch (err) {
        console.error("Failed to delete avatar from cloud:", err);
      }
    }

    onAvatarChange?.(null, null);
  };

  const cleanInitial =
    username.replace(/^@/, "").charAt(0).toUpperCase() || "P";

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100/80">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={handleSelectClick}
            disabled={isSaving}
            aria-label="เปลี่ยนรูปโปรไฟล์"
            className="w-16 h-16 rounded-full overflow-hidden bg-purple-100 border-2 border-purple-200 flex items-center justify-center shadow-inner focus:outline-none focus:ring-2 focus:ring-purple-400 transition disabled:opacity-60"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`รูปโปรไฟล์ของ ${username}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-purple-600">
                <span className="text-xl font-bold leading-none">
                  {cleanInitial}
                </span>
                <User className="w-3.5 h-3.5 mt-0.5 opacity-70" />
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={handleSelectClick}
            disabled={isSaving}
            title="อัปโหลดรูปโปรไฟล์"
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-md border-2 border-white hover:bg-purple-700 active:scale-95 transition disabled:opacity-60"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {avatarUrl && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              title="ลบรูปโปรไฟล์"
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow border border-white hover:bg-red-600 transition"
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
