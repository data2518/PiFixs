"use client";

import { useState, useEffect, useCallback } from "react";

export type MediaTab = "photos" | "activities" | "videos";

export interface PhotoItem {
  id: string;
  name: string;
  url: string;
  size: number;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: string;
}

const STORAGE_KEYS = {
  photos: "pifixs_profile_photos_v1",
  activities: "pifixs_profile_activities_v1",
  videos: "pifixs_profile_videos_v1",
};

const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์ได้"));
    reader.readAsDataURL(file);
  });
}

function safeSaveToStorage(key: string, data: unknown): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "พื้นที่จัดเก็บในเบราว์เซอร์ (localStorage) เต็มแล้ว กรุณาลบไฟล์เก่าบางส่วนออกก่อน",
    };
  }
}

export function useProfileMedia() {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedPhotos = localStorage.getItem(STORAGE_KEYS.photos);
      const savedActivities = localStorage.getItem(STORAGE_KEYS.activities);
      const savedVideos = localStorage.getItem(STORAGE_KEYS.videos);

      if (savedPhotos) setPhotos(JSON.parse(savedPhotos));
      if (savedActivities) setActivities(JSON.parse(savedActivities));
      if (savedVideos) setVideos(JSON.parse(savedVideos));
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const addPhoto = useCallback(async (file: File) => {
    setError(null);
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setError("รองรับเฉพาะไฟล์รูปภาพ JPG, PNG หรือ WEBP เท่านั้น");
      return false;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setError("ขนาดรูปภาพต้องไม่เกิน 5 MB");
      return false;
    }

    try {
      const dataUrl = await readFileAsDataURL(file);
      const newItem: PhotoItem = {
        id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url: dataUrl,
        size: file.size,
        createdAt: new Date().toISOString(),
      };

      const next = [newItem, ...photos];
      const saved = safeSaveToStorage(STORAGE_KEYS.photos, next);
      if (!saved.ok) {
        setError(saved.error || "บันทึกรูปภาพไม่สำเร็จ");
        return false;
      }

      setPhotos(next);
      return true;
    } catch {
      setError("เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
      return false;
    }
  }, [photos]);

  const removePhoto = useCallback((id: string) => {
    setError(null);
    const next = photos.filter((item) => item.id !== id);
    setPhotos(next);
    safeSaveToStorage(STORAGE_KEYS.photos, next);
  }, [photos]);

  const addActivity = useCallback((title: string, description: string) => {
    setError(null);
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    if (!trimmedTitle) {
      setError("กรุณากรอกหัวข้อกิจกรรม");
      return false;
    }

    const newItem: ActivityItem = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: trimmedTitle,
      description: trimmedDesc,
      createdAt: new Date().toISOString(),
    };

    const next = [newItem, ...activities];
    const saved = safeSaveToStorage(STORAGE_KEYS.activities, next);
    if (!saved.ok) {
      setError(saved.error || "บันทึกกิจกรรมไม่สำเร็จ");
      return false;
    }

    setActivities(next);
    return true;
  }, [activities]);

  const removeActivity = useCallback((id: string) => {
    setError(null);
    const next = activities.filter((item) => item.id !== id);
    setActivities(next);
    safeSaveToStorage(STORAGE_KEYS.activities, next);
  }, [activities]);

  const addVideo = useCallback(async (file: File) => {
    setError(null);
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      setError("รองรับเฉพาะไฟล์วิดีโอ MP4, WEBM หรือ MOV เท่านั้น");
      return false;
    }
    if (file.size > MAX_VIDEO_SIZE) {
      setError("ขนาดวิดีโอต้องไม่เกิน 50 MB");
      return false;
    }

    try {
      const dataUrl = await readFileAsDataURL(file);
      const newItem: VideoItem = {
        id: `vid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url: dataUrl,
        size: file.size,
        mimeType: file.type,
        createdAt: new Date().toISOString(),
      };

      const next = [newItem, ...videos];
      const saved = safeSaveToStorage(STORAGE_KEYS.videos, next);
      if (!saved.ok) {
        // Fallback: เล่นได้ใน session ปัจจุบันแม้ไฟล์ใหญ่เกินโควตา localStorage
        const objectUrl = URL.createObjectURL(file);
        setVideos([{ ...newItem, url: objectUrl }, ...videos]);
        setError(
          "วิดีโอมีขนาดใหญ่เกินพื้นที่บันทึกถาวรของเบราว์เซอร์ แต่สามารถเล่นได้ชั่วคราวในหน้านี้"
        );
        return true;
      }

      setVideos(next);
      return true;
    } catch {
      setError("เกิดข้อผิดพลาดในการอัปโหลดวิดีโอ");
      return false;
    }
  }, [videos]);

  const removeVideo = useCallback((id: string) => {
    setError(null);
    const target = videos.find((v) => v.id === id);
    if (target && target.url.startsWith("blob:")) {
      URL.revokeObjectURL(target.url);
    }
    const next = videos.filter((item) => item.id !== id);
    setVideos(next);
    safeSaveToStorage(STORAGE_KEYS.videos, next.filter((v) => !v.url.startsWith("blob:")));
  }, [videos]);

  return {
    photos,
    activities,
    videos,
    counts: {
      photos: photos.length,
      activities: activities.length,
      videos: videos.length,
    },
    hydrated,
    error,
    clearError,
    addPhoto,
    removePhoto,
    addActivity,
    removeActivity,
    addVideo,
    removeVideo,
  };
}
