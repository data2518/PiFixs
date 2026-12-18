"use client";

import { useState, useEffect, useCallback } from "react";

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

const STORAGE_KEY = "pifixs_profile_media_v1";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB

export function useProfileMedia() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load media from localStorage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const saveItems = useCallback((nextItems: MediaItem[]) => {
    setItems(nextItems);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
    } catch (e) {
      console.error("Storage quota exceeded", e);
      setError("พื้นที่จัดเก็บในเบราว์เซอร์เต็ม กรุณาลบไฟล์เก่าก่อนอัปโหลดเพิ่ม");
    }
  }, []);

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

      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const newItem: MediaItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
            type,
            name: file.name,
            url: reader.result as string,
            mimeType: file.type,
            size: file.size,
            createdAt: Date.now(),
          };
          saveItems([newItem, ...items]);
          resolve(true);
        };
        reader.onerror = () => {
          setError("ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่อีกครั้ง");
          resolve(false);
        };
        reader.readAsDataURL(file);
      });
    },
    [items, saveItems]
  );

  const removeMedia = useCallback(
    (id: string) => {
      setError(null);
      saveItems(items.filter((item) => item.id !== id));
    },
    [items, saveItems]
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
