"use client";

import React, { useState, useRef, useEffect } from "react";
import { Camera, User, RefreshCw, Trash2 } from "lucide-react";

interface Props {
  username?: string;
  piAccessToken?: string | null;
  isConnected?: boolean;
}

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

const compressImage = (file: File): Promise<File> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const max = 512;
        if (width > max || height > max) {
          if (width > height) {
            height = Math.round((height * max) / width);
            width = max;
          } else {
            width = Math.round((width * max) / height);
            height = max;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas error"));
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (b) =>
            b
              ? resolve(new File([b], "avatar.jpg", { type: "image/jpeg" }))
              : reject(new Error("Blob error")),
          "image/jpeg",
          0.85
        );
      };
      img.onerror = () => reject(new Error("ไฟล์รูปภาพไม่ถูกต้อง"));
      img.src = ev.target?.result as string;
    };
    reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์ได้"));
    reader.readAsDataURL(file);
  });

export function ProfileHeaderCard({
  username = "",
  piAccessToken = null,
  isConnected = true,
}: Props) {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarPath, setAvatarPath] = useState<string | null>(null);
  const [timeText, setTimeText] = useState("-");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const user = safeName(username);
  const sKey = `pifixs_av_${user}`;
  const pKey = `pifixs_av_p_${user}`;
  const tKey = `pifixs_av_t_${user}`;

  useEffect(() => {
    if (!user) {
      setAvatarUrl(null);
      setAvatarPath(null);
      setTimeText("-");
      return;
    }

    let cancelled = false;
    try {
      const av = localStorage.getItem(sKey);
      const ap = localStorage.getItem(pKey);
      const tm = localStorage.getItem(tKey);
      setAvatarUrl(av || null);
      setAvatarPath(ap || null);
      setTimeText(tm || "-");
    } catch {}

    fetch(`/api/profile/media?username=${encodeURIComponent(user)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;

        if (d.avatarUrl) {
          setAvatarUrl(d.avatarUrl);
          setAvatarPath(d.avatarPathname ?? null);
          try {
            localStorage.setItem(sKey, d.avatarUrl);
            if (d.avatarPathname) localStorage.setItem(pKey, d.avatarPathname);
          } catch {}
          if (d.avatarUpdatedAt) {
            const t = new Date(d.avatarUpdatedAt).toLocaleTimeString("th-TH", {
              hour: "2-digit",
              minute: "2-digit",
            });
            setTimeText(t);
            try {
              localStorage.setItem(tKey, t);
            } catch {}
          }
        } else {
          setAvatarUrl(null);
          setAvatarPath(null);
          setTimeText("-");
          try {
            localStorage.removeItem(sKey);
            localStorage.removeItem(pKey);
            localStorage.removeItem(tKey);
          } catch {}
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user, sKey, pKey, tKey]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setErr("รองรับเฉพาะ JPG, PNG, WEBP");
    if (file.size > 5 * 1024 * 1024) return setErr("ไฟล์ต้องไม่เกิน 5 MB");
    if (!piAccessToken || !user) {
      return setErr("กรุณาเชื่อมต่อบัญชี Pi Network ก่อนอัปโหลด");
    }

    setSaving(true);
    setErr(null);
    try {
      const compressed = await compressImage(file);
      const formData = new FormData();
      formData.append("file", compressed);
      formData.append("folder", "avatar");

      const res = await fetch("/api/profile/media", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${piAccessToken}`,
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `อัปโหลดไม่สำเร็จ (${res.status})`);
      }

      const now = new Date().toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });
      try {
        localStorage.setItem(sKey, data.url);
        if (data.pathname) localStorage.setItem(pKey, data.pathname);
        localStorage.setItem(tKey, now);
      } catch {}
      setAvatarUrl(data.url);
      setAvatarPath(data.pathname);
      setTimeText(now);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const onRemove = async () => {
    if (!piAccessToken) {
      return setErr("กรุณาเชื่อมต่อบัญชี Pi Network ก่อนลบรูปโปรไฟล์");
    }
    const old = avatarPath;
    setErr(null);
    setAvatarUrl(null);
    setAvatarPath(null);
    setTimeText("-");
    try {
      localStorage.removeItem(sKey);
      localStorage.removeItem(pKey);
      localStorage.removeItem(tKey);
    } catch {}

    if (old) {
      try {
        const res = await fetch("/api/profile/media", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${piAccessToken}`,
          },
          body: JSON.stringify({ pathname: old }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setErr(data?.error || "ลบไฟล์บนเซิร์ฟเวอร์ไม่สำเร็จ");
        }
      } catch {
        setErr("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อลบรูปได้");
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-purple-100">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <button
            type="button"
            aria-label="เปลี่ยนรูปโปรไฟล์"
            onClick={() => inputRef.current?.click()}
            disabled={saving}
            className="w-16 h-16 rounded-full overflow-hidden bg-purple-100 border-2 border-purple-200 flex items-center justify-center"
          >
            {avatar
