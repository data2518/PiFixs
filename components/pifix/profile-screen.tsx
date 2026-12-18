"use client";

import React, { useState, useRef, useEffect } from "react";
import { Camera, User, RefreshCw, Trash2 } from "lucide-react";

interface ProfileHeaderCardProps {
  username?: string;
  isConnected?: boolean;
  lastUpdated?: string;
  initialAvatarUrl?: string | null;
  onAvatarChange?: (file: File | null, previewUrl: string | null) => void;
}

const getStorageKey = (username: string) =>
  `pifixs_user_avatar_${username.trim().toLowerCase()}`;

const getTimeKey = (username: string) =>
  `pifixs_user_avatar_time_${username.trim().toLowerCase()}`;

// ฟังก์ชันย่อขนาดและบีบอัดรูปภาพผ่าน Canvas เพื่อให้เก็บลง localStorage ได้ไม่เต็มโควต้า
const compressImageToBase64 = (
  file: File,
  maxSize = 512,
  quality = 0.85
): Promise<string> => {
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
        const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedDataUrl);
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
  isConnected = true,
  lastUpdated = "12:51",
  initialAvatarUrl = null,
  onAvatarChange,
}) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [displayTime, setDisplayTime] = useState<string>(lastUpdated);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const storageKey = getStorageKey(username);
  const timeKey = getTimeKey(username);

  // โหลดรูปและเวลาอัปเดตล่าสุดจาก localStorage เมื่อเปิดหน้าหรือเปลี่ยน username
  useEffect(() => {
    try {
      const savedAvatar = localStorage.getItem(storageKey);
      const savedTime = localStorage.getItem(timeKey);
      if (savedAvatar) {
        setAvatarUrl(savedAvatar);
      } else if (initialAvatarUrl) {
        setAvatarUrl(initialAvatarUrl);
      }
      if (savedTime) {
        setDisplayTime(savedTime);
      }
    } catch (err) {
      console.error("Failed to load avatar from localStorage:", err);
    }
  }, [storageKey, timeKey, initialAvatarUrl]);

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

    setIsSaving(true);
    setErrorMsg(null);

    try {
      // บีบอัดรูปก่อนบันทึกเพื่อให้เก็บลง localStorage ได้ถาวร
      const compressedBase64 = await compressImageToBase64(file, 512, 0.85);
      const now = new Date();
      const formattedTime = now.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });

      localStorage.setItem(storageKey, compressedBase64);
      localStorage.setItem(timeKey, formattedTime);

      setAvatarUrl(compressedBase64);
      setDisplayTime(formattedTime);
      onAvatarChange?.(file, compressedBase64);
    } catch (err) {
      console.error("Failed to save avatar:", err);
      setErrorMsg("ไม่สามารถบันทึกรูปภาพได้ พื้นที่จัดเก็บอาจเต็ม");
    } finally {
      setIsSaving(false);
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatarUrl(null);
    setDisplayTime(lastUpdated);
    setErrorMsg(null);
    try {
      localStorage.removeItem(storageKey);
      localStorage.removeItem(timeKey);
    } catch (err) {
      console.error("Failed to remove avatar from localStorage:", err);
    }
    onAvatarChange?.(null, null);
  };

  const cleanInitial =
    username.replace(/^@/, "").charAt(0).toUpperCase() || "P";

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100/80">
      <div className="flex items-center gap-4">
        {/* ส่วนรูปโปรไฟล์ที่ผู้ใช้อัปโหลดเอง */}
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

          {/* ปุ่มไอคอนกล้องสำหรับเลือกรูป */}
          <button
            type="button"
            onClick={handleSelectClick}
            disabled={isSaving}
            title="อัปโหลดรูปโปรไฟล์"
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-md border-2 border-white hover:bg-purple-700 active:scale-95 transition disabled:opacity-60"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          {/* ปุ่มลบรูปเมื่อมีรูปอัปโหลดอยู่ */}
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
          />
        </div>

        {/* ข้อมูลชื่อผู้ใช้และสถานะ Pi Network */}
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

      {/* แถวอัปเดตล่าสุด */}
      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <RefreshCw
            className={`w-3.5 h-3.5 text-gray-400 ${
              isSaving ? "animate-spin" : ""
            }`}
          />
          <span>
            {isSaving ? (
              "กำลังบันทึกรูปภาพ..."
            ) : (
              <>
                อัปเดตล่าสุด{" "}
                <strong className="text-gray-800">{displayTime}</strong>
              </>
            )}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSelectClick}
          disabled={isSaving}
          className="text-purple-600 font-medium hover:underline disabled:opacity-60"
        >
          {avatarUrl ? "เปลี่ยนรูปโปรไฟล์" : "+ เพิ่มรูปโปรไฟล์"}
        </button>
      </div>
    </div>
  );
};
