"use client";

import React, { useState, useRef, useEffect } from "react";
import { upload } from "@vercel/blob/client";
import { Trash2, Image as ImageIcon, Calendar, Video, Plus, Globe } from "lucide-react";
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
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "อัปโหลดรูปภาพไม่สำเร็จ");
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
