import React, { useState, useRef, useEffect } from "react";
import { Camera, User, RefreshCw, Trash2 } from "lucide-react";

interface ProfileHeaderCardProps {
  username?: string;
  isConnected?: boolean;
  lastUpdated?: string;
  initialAvatarUrl?: string | null;
  onAvatarChange?: (file: File | null, previewUrl: string | null) =&gt; void;
}

const STORAGE_KEY = "pifixs_user_avatar";

export const ProfileHeaderCard: React.FC&lt;ProfileHeaderCardProps&gt; = ({
  username = "@wannonam",
  isConnected = true,
  lastUpdated = "12:51",
  initialAvatarUrl = null,
  onAvatarChange,
}) =&gt; {
  const [avatarUrl, setAvatarUrl] = useState&lt;string | null&gt;(initialAvatarUrl);
  const [errorMsg, setErrorMsg] = useState&lt;string | null&gt;(null);
  const fileInputRef = useRef&lt;HTMLInputElement&gt;(null);

  useEffect(() =&gt; {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setAvatarUrl(saved);
  }, []);

  const handleSelectClick = () =&gt; {
    setErrorMsg(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent&lt;HTMLInputElement&gt;) =&gt; {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, WEBP)");
      return;
    }

    if (file.size &gt; 5 * 1024 * 1024) {
      setErrorMsg("ขนาดไฟล์ต้องไม่เกิน 5 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () =&gt; {
      const result = reader.result as string;
      setAvatarUrl(result);
      localStorage.setItem(STORAGE_KEY, result);
      onAvatarChange?.(file, result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveAvatar = (e: React.MouseEvent) =&gt; {
    e.stopPropagation();
    setAvatarUrl(null);
    localStorage.removeItem(STORAGE_KEY);
    onAvatarChange?.(null, null);
  };

  const cleanInitial = username.replace(/^@/, "").charAt(0).toUpperCase() || "P";

  return (
    &lt;div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100/80"&gt;
      &lt;div className="flex items-center gap-4"&gt;
        {/* ส่วนรูปโปรไฟล์ที่ผู้ใช้อัปโหลดเอง (แทนที่โลโก้ Pi สีเหลืองเดิม) */}
        &lt;div className="relative shrink-0"&gt;
          &lt;button
            type="button"
            onClick={handleSelectClick}
            aria-label="เปลี่ยนรูปโปรไฟล์"
            className="w-16 h-16 rounded-full overflow-hidden bg-purple-100 border-2 border-purple-200 flex items-center justify-center shadow-inner focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
          &gt;
            {avatarUrl ? (
              &lt;img
                src={avatarUrl}
                alt={`รูปโปรไฟล์ของ ${username}`}
                className="w-full h-full object-cover"
              /&gt;
            ) : (
              &lt;div className="flex flex-col items-center justify-center text-purple-600"&gt;
                &lt;span className="text-xl font-bold leading-none"&gt;{cleanInitial}&lt;/span&gt;
                &lt;User className="w-3.5 h-3.5 mt-0.5 opacity-70" /&gt;
              &lt;/div&gt;
            )}
          &lt;/button&gt;

          {/* ปุ่มไอคอนกล้องสำหรับเลือกรูป */}
          &lt;button
            type="button"
            onClick={handleSelectClick}
            title="อัปโหลดรูปโปรไฟล์"
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-md border-2 border-white hover:bg-purple-700 active:scale-95 transition"
          &gt;
            &lt;Camera className="w-3.5 h-3.5" /&gt;
          &lt;/button&gt;

          {/* ปุ่มลบรูปเมื่อมีรูปอัปโหลดอยู่ */}
          {avatarUrl &amp;&amp; (
            &lt;button
              type="button"
              onClick={handleRemoveAvatar}
              title="ลบรูปโปรไฟล์"
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow border border-white hover:bg-red-600 transition"
            &gt;
              &lt;Trash2 className="w-3 h-3" /&gt;
            &lt;/button&gt;
          )}

          &lt;input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          /&gt;
        &lt;/div&gt;

        {/* ข้อมูลชื่อผู้ใช้และสถานะ Pi Network */}
        &lt;div className="flex flex-col min-w-0"&gt;
          &lt;span className="text-lg font-bold text-gray-900 truncate"&gt;
            {username}
          &lt;/span&gt;
          {isConnected &amp;&amp; (
            &lt;div className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 w-fit"&gt;
              &lt;span className="w-2 h-2 rounded-full bg-emerald-500" /&gt;
              &lt;span className="text-xs font-medium text-emerald-800"&gt;
                เชื่อมต่อกับ Pi Network แล้ว
              &lt;/span&gt;
            &lt;/div&gt;
          )}
        &lt;/div&gt;
      &lt;/div&gt;

      {errorMsg &amp;&amp; (
        &lt;p className="mt-2 text-xs text-red-600"&gt;{errorMsg}&lt;/p&gt;
      )}

      {/* แถวอัปเดตล่าสุด */}
      &lt;div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500"&gt;
        &lt;div className="flex items-center gap-1.5"&gt;
          &lt;RefreshCw className="w-3.5 h-3.5 text-gray-400" /&gt;
          &lt;span&gt;
            อัปเดตล่าสุด &lt;strong className="text-gray-800"&gt;{lastUpdated}&lt;/strong&gt;
          &lt;/span&gt;
        &lt;/div&gt;
        &lt;button
          type="button"
          onClick={handleSelectClick}
          className="text-purple-600 font-medium hover:underline"
        &gt;
          {avatarUrl ? "เปลี่ยนรูปโปรไฟล์" : "+ เพิ่มรูปโปรไฟล์"}
        &lt;/button&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  );
};
