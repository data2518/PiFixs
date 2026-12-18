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

const STORAGE_KEY = "pifixs_user_avatar";

export const ProfileHeaderCard: React.FC<ProfileHeaderCardProps> = ({
  username = "@wannonam",
  isConnected = true,
  lastUpdated = "12:51",
  initialAvatarUrl = null,
  onAvatarChange,
}) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setAvatarUrl(saved);
  }, []);

  const handleSelectClick = () => {
    setErrorMsg(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, WEBP)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("ขนาดไฟล์ต้องไม่เกิน 5 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setAvatarUrl(result);
      localStorage.setItem(STORAGE_KEY, result);
      onAvatarChange?.(file, result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatarUrl(null);
    localStorage.removeItem(STORAGE_KEY);
    onAvatarChange?.(null, null);
  };

  const cleanInitial = username.replace(/^@/, "").charAt(0).toUpperCase() || "P";

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100/80">
      <div className="flex items-center gap-4">
        {/* ส่วนรูปโปรไฟล์ที่ผู้ใช้อัปโหลดเอง (แทนที่โลโก้ Pi สีเหลืองเดิม) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={handleSelectClick}
            aria-label="เปลี่ยนรูปโปรไฟล์"
            className="w-16 h-16 rounded-full overflow-hidden bg-purple-100 border-2 border-purple-200 flex items-center justify-center shadow-inner focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`รูปโปรไฟล์ของ ${username}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-purple-600">
                <span className="text-xl font-bold leading-none">{cleanInitial}</span>
                <User className="w-3.5 h-3.5 mt-0.5 opacity-70" />
              </div>
            )}
          </button>

          {/* ปุ่มไอคอนกล้องสำหรับเลือกรูป */}
          <button
            type="button"
            onClick={handleSelectClick}
            title="อัปโหลดรูปโปรไฟล์"
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-md border-2 border-white hover:bg-purple-700 active:scale-95 transition"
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

      {errorMsg && (
        <p className="mt-2 text-xs text-red-600">{errorMsg}</p>
      )}

      {/* แถวอัปเดตล่าสุด */}
      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
          <span>
            อัปเดตล่าสุด <strong className="text-gray-800">{lastUpdated}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={handleSelectClick}
          className="text-purple-600 font-medium hover:underline"
        >
          {avatarUrl ? "เปลี่ยนรูปโปรไฟล์" : "+ เพิ่มรูปโปรไฟล์"}
        </button>
      </div>
    </div>
  );
};
