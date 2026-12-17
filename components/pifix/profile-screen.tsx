'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Camera, Image as ImageIcon, X, Check, RotateCw } from 'lucide-react';

interface ProfileAvatarUploaderProps {
  username: string;
  initialAvatarUrl?: string | null;
  uploadEndpoint?: string;
  authToken?: string;
  onAvatarUpdated?: (avatarUrl: string, file?: File) => void;
}

export default function ProfileAvatarUploader({
  username,
  initialAvatarUrl = null,
  uploadEndpoint = '/api/profile/avatar',
  authToken,
  onAvatarUpdated,
}: ProfileAvatarUploaderProps) {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [previewBlob, setPreviewBlob] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialAvatarUrl) {
      setAvatarUrl(initialAvatarUrl);
      localStorage.setItem('pifixs_avatar_' + username, initialAvatarUrl);
      return;
    }
    const saved = localStorage.getItem('pifixs_avatar_' + username);
    if (saved) {
      setAvatarUrl(saved);
      onAvatarUpdated?.(saved);
      return;
    }
  }, [initialAvatarUrl, username]);

  const processImageToSquare = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        const img = new Image();

        img.onload = () => {
          const size = 400;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            reject(new Error('ไม่สามารถสร้าง Canvas ได้'));
            return;
          }

          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;

          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('ไม่สามารถแปลงไฟล์รูปภาพ'));
                return;
              }
              const processedFile = new File([blob], 'avatar.jpg', {
                type: 'image/jpeg',
              });
              setCroppedFile(processedFile);

              const objectUrl = URL.createObjectURL(blob);
              setPreviewBlob(objectUrl);
              resolve(objectUrl);
            },
            'image/jpeg',
            0.85
          );
        };

        img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้อง'));
        img.src = event.target?.result as string;
      };

      reader.onerror = () => reject(new Error('อ่านไฟล์ไม่สำเร็จ'));
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setErrorMsg(null);
      const url = await processImageToSquare(file);
      setPreviewUrl(url);
      setIsSheetOpen(false);
      e.target.value = '';
    } catch (err: any) {
      setErrorMsg(err.message || 'เกิดข้อผิดพลาด');
    }
  };

  const handleCameraChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await handleFileChange(e);
  };

  const handleConfirmSave = async () => {
    if (!croppedFile) return;
    setIsSaving(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append('file', croppedFile);
    formData.append('username', username);

    try {
      const headers: HeadersInit = {};
      if (authToken) {
        headers['Authorization'] = 'Bearer ' + authToken;
      }

      const res = await fetch(uploadEndpoint, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถอัปโหลดรูปภาพได้');
      }

      const finalAvatarUrl = data.url || previewBlob;

      if (uploadEndpoint) {
        const finalPayload = new FormData();
        finalPayload.append('file', croppedFile);
        finalPayload.append('username', username);

        await fetch(uploadEndpoint, {
          method: 'POST',
          headers,
          body: finalPayload,
        });
      }

      setAvatarUrl(finalAvatarUrl);
      localStorage.setItem('pifixs_avatar_' + username, finalAvatarUrl);

      if (previewBlob) URL.revokeObjectURL(previewBlob);
      setPreviewBlob(null);
      setPreviewUrl(null);
      setCroppedFile(null);
      setIsSheetOpen(false);

      onAvatarUpdated?.(finalAvatarUrl, croppedFile);
    } catch (err: any) {
      setErrorMsg(err.message || 'ไม่สามารถอัปโหลดไฟล์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefault = async () => {
    setIsSaving(true);
    setErrorMsg(null);

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = 'Bearer ' + authToken;
      }

      await fetch(uploadEndpoint, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ username }),
      });

      localStorage.removeItem('pifixs_avatar_' + username);
      setAvatarUrl(null);
      setPreviewUrl(null);
      setCroppedFile(null);
      setIsSheetOpen(false);

      onAvatarUpdated?.('');
    } catch {
      setErrorMsg('ไม่สามารถลบรูปโปรไฟล์ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center bg-transparent">
      {/* 1. โปรไฟล์แสดงผลหลักและปุ่มเปิดชีท (วงกลม) */}
      <div className="relative inline-block">
        {avatarUrl || previewBlob ? (
          <img
            src={previewBlob || avatarUrl!}
            alt={username}
            className="w-24 h-24 rounded-full object-cover"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-slate-200 text-slate-800 text-base font-bold flex items-center justify-center">
            {username.slice(0, 2).toUpperCase()}
          </div>
        )}

        {/* ปุ่มเปลี่ยนรูป */}
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setIsSheetOpen(true);
          }}
          aria-label="เปลี่ยนรูปโปรไฟล์"
          className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow-md hover:bg-red-600 transition"
        >
          <Camera aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 2. Bottom Sheet เลือกช่องทาง (อัปโหลด / แกลเลอรี) */}
      {isSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={() => setIsSheetOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-6 pb-8 shadow-2xl transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">
                เปลี่ยนรูปโปรไฟล์
              </h3>
              <button
                type="button"
                onClick={() => setIsSheetOpen(false)}
                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setErrorMsg(null);
                  setPreviewUrl(null);
                  setCroppedFile(null);
                  setIsSheetOpen(false);
                }}
                className="flex-1 rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={isSaving || !croppedFile}
                onClick={handleConfirmSave}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-40"
              >
                <Check className="h-4 w-4" />
                <span>{isSaving ? 'กำลังอัปโหลด...' : 'ยืนยันรูปใหม่'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal ตรวจสอบภาพ Preview (พร้อมปุ่มยืนยัน) */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 mb-4">
              ตรวจสอบรูปภาพ (Preview)
            </h3>

            <div className="mx-auto my-6 h-32 w-32 overflow-hidden rounded-full border-4 border-white shadow-xl">
              <img
                src={previewUrl}
                alt="รูปตัวอย่าง"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setPreviewUrl(null);
                  setCroppedFile(null);
                  setErrorMsg(null);
                }}
                className="flex-1 rounded-full bg-gray-100 px-4 py-3 text-sm text-gray-700 hover:bg-gray-200"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleConfirmSave}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-40"
              >
                <Check className="h-4 w-4" />
                <span>{isSaving ? 'กำลังอัปโหลด...' : 'ยืนยันรูปนี้'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs text-red-600">
          {errorMsg}
        </div>
      )}

      {/* Hidden Input สำหรับจัดการไฟล์ */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleCameraChange}
        className="hidden"
      />
    </div>
  );
}
