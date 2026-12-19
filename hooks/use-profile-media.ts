"use client";

import { useState, useEffect, useCallback } from "react";
import { upload } from "@vercel/blob/client";

export type MediaType = "photo" | "activity" | "video";

export interface MediaItem {
  id: string;
  type: MediaType;
  name: string;
  url: string;
  mimeType: string;
  size: number;
  createdAt: number;
}

export interface UseProfileMediaOptions {
  /** Pi username เช่น "wannonam" หรือ "@wannonam" */
  username?: string | null;
  /** Pi access token จาก Pi.authenticate() ใช้ยืนยันตัวตนตอนอัปโหลด/ลบ */
  accessToken?: string | null;
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB

const cleanName = (u?: string | null) =>
  (u ?? "").replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

// ชื่อไฟล์ที่ปลอดภัยสำหรับใช้เป็นส่วนหนึ่งของ path
const safeFileName = (name: string) =>
  name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "file";

export function useProfileMedia(options: UseProfileMediaOptions = {}) {
  const user = cleanName(options.username);
  const token = options.accessToken ?? null;

  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // โหลดรายการสื่อจากเซิร์ฟเวอร์เมื่อรู้ username
  useEffect(() => {
    if (!user) {
      setItems([]);
      setIsLoaded(true);
      return;
    }
    let cancelled = false;
    setIsLoaded(false);

    (async () => {
      try {
        const res = await fetch(
          `/api/profile/media?username=${encodeURIComponent(user)}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: { items: MediaItem[] } = await res.json();
        if (!cancelled) setItems(data.items ?? []);
      } catch (e) {
        console.error("Failed to load media from server", e);
        if (!cancelled) setError("โหลดรายการสื่อไม่สำเร็จ กรุณารีเฟรชหน้าอีกครั้ง");
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const addMedia = useCallback(
    async (file: File, type: MediaType): Promise<boolean> => {
      setError(null);

      const isVideo = type === "video";
      const validImageTypes = ["image/jpeg", "image/png", "image/webp"];
      const validVideoTypes = ["video/mp4", "video/webm", "video/quicktime"];

      if (isVideo) {
        if (!validVideoTypes.includes(file.type)) {
          setError("รองรับเฉพาะไฟล์วิดีโอ MP4, WEBM หรือ MOV เท่านั้น");
          return false;
        }
        if (file.size > MAX_VIDEO_SIZE) {
          setError("ขนาดไฟล์วิดีโอต้องไม่เกิน 50 MB");
          return false;
        }
      } else {
        if (!validImageTypes.includes(file.type)) {
          setError("รองรับเฉพาะไฟล์รูปภาพ JPG, PNG หรือ WEBP เท่านั้น");
          return false;
        }
        if (file.size > MAX_IMAGE_SIZE) {
          setError("ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB");
          return false;
        }
      }

      if (!user || !token) {
        setError("กรุณาเข้าสู่ระบบด้วย Pi Network ก่อนอัปโหลดไฟล์");
        return false;
      }

      try {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        const pathname = `media/${user}/${type}/${id}__${safeFileName(file.name)}`;

        const blob = await upload(pathname, file, {
          access: "public",
          handleUploadUrl: "/api/profile/media",
          clientPayload: token,
          contentType: file.type,
        });

        const newItem: MediaItem = {
          id: blob.pathname,
          type,
          name: safeFileName(file.name),
          url: blob.url,
          mimeType: file.type,
          size: file.size,
          createdAt: Date.now(),
        };
        setItems((prev) => [newItem, ...prev]);
        return true;
      } catch (e) {
        console.error("Failed to upload media", e);
        setError(
          e instanceof Error && e.message
            ? `อัปโหลดไม่สำเร็จ: ${e.message}`
            : "อัปโหลดไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
        );
        return false;
      }
    },
    [user, token]
  );

  const removeMedia = useCallback(
    async (id: string) => {
      setError(null);
      if (!token) {
        setError("กรุณาเข้าสู่ระบบด้วย Pi Network ก่อนลบไฟล์");
        return;
      }

      let removed: MediaItem | undefined;
      setItems((prev) => {
        removed = prev.find((i) => i.id === id);
        return prev.filter((i) => i.id !== id);
      });

      try {
        const res = await fetch("/api/profile/media", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ pathname: id }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (e) {
        console.error("Failed to delete media", e);
        // ลบไม่สำเร็จ ใส่กลับเข้ารายการ
        if (removed) {
          const back = removed;
          setItems((prev) =>
            [back, ...prev].sort((a, b) => b.createdAt - a.createdAt)
          );
        }
        setError("ลบไฟล์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      }
    },
    [token]
  );

  const getByType = useCallback(
    (type: MediaType) => items.filter((item) => item.type === type),
    [items]
  );

  return {
    items,
    isLoaded,
    error,
    setError,
    addMedia,
    removeMedia,
    getByType,
  };
}
