'use client';

import React, { useEffect, useRef, useState } from 'react';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export interface ProfileUploadProps {
  onUploaded?: (url: string) => void;
}

export default function ProfileUpload({ onUploaded }: ProfileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // คืนหน่วยความจำของภาพตัวอย่าง
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setMessage({ type: 'error', text: 'รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP' });
      return;
    }
    if (selected.size > MAX_SIZE) {
      setMessage({ type: 'error', text: 'ไฟล์ใหญ่เกิน 2 MB กรุณาเลือกรูปที่เล็กกว่านี้' });
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setMessage(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage({ type: 'error', text: 'กรุณาเลือกรูปภาพก่อนอัปโหลด' });
      return;
    }

    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('profileImage', file);

    try {
      const response = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setMessage({ type: 'ok', text: 'อัปโหลดรูปโปรไฟล์สำเร็จ!' });
        if (data.url && onUploaded) onUploaded(data.url);
        setFile(null);
        if (inputRef.current) inputRef.current.value = '';
      } else {
        setMessage({ type: 'error', text: data.error || 'เกิดข้อผิดพลาดในการอัปโหลด' });
      }
    } catch {
      setMessage({ type: 'error', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-purple-100 bg-white p-5 shadow-md">
      <h2 className="text-lg font-bold text-purple-900">อัปโหลดรูปโปรไฟล์ PiFixs</h2>

      {/* ภาพตัวอย่าง */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="เลือกรูปโปรไฟล์"
          className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-purple-200 bg-purple-50 text-4xl shadow-inner transition hover:border-purple-400"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="ตัวอย่างรูปโปรไฟล์" className="h-full w-full object-cover" />
          ) : (
            <span>📷</span>
          )}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <p className="text-center text-xs text-gray-500">แตะวงกลมเพื่อเลือกรูป (JPG/PNG/WebP ไม่เกิน 2 MB)</p>

      <button
        type="button"
        onClick={handleUpload}
        disabled={uploading || !file}
        className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 px-4 py-2.5 font-medium text-white shadow transition active:scale-[0.98] disabled:opacity-50"
      >
        {uploading ? 'กำลังอัปโหลด...' : 'อัปโหลด'}
      </button>

      {message && (
        <p
          role="status"
          className={`text-center text-sm ${message.type === 'ok' ? 'text-green-600' : 'text-red-600'}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
