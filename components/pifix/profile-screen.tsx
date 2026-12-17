'use client';

import React, { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'pifixs_avatar';
const MAX_SIZE = 5 * 1024 * 1024; // ไฟล์ต้นฉบับไม่เกิน 5 MB (จะถูกย่อก่อนเก็บ)
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const OUTPUT_SIZE = 256; // px

export interface ProfileUploadProps {
  onUploaded?: (dataUrl: string | null) => void;
}

/** อ่านรูปโปรไฟล์ที่บันทึกไว้ (ใช้ในหน้าโปรไฟล์/ส่วนหัวได้) */
export function getSavedAvatar(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** ย่อและครอปรูปเป็นสี่เหลี่ยมจัตุรัส แล้วแปลงเป็น data URL */
function resizeToSquare(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('canvas'));
        return;
      }
      ctx.drawImage(img, sx, sy, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('load'));
    };
    img.src = url;
  });
}

export default function ProfileUpload({ onUploaded }: ProfileUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreview(getSavedAvatar());
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setMessage({ type: 'error', text: 'รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP' });
      return;
    }
    if (selected.size > MAX_SIZE) {
      setMessage({ type: 'error', text: 'ไฟล์ใหญ่เกิน 5 MB กรุณาเลือกรูปที่เล็กกว่านี้' });
      return;
    }

    try {
      const dataUrl = await resizeToSquare(selected);
      setPending(dataUrl);
      setPreview(dataUrl);
      setMessage(null);
    } catch {
      setMessage({ type: 'error', text: 'อ่านไฟล์รูปไม่ได้ กรุณาลองรูปอื่น' });
    }
  };

  const handleSave = () => {
    if (!pending) {
      setMessage({ type: 'error', text: 'กรุณาเลือกรูปภาพก่อนบันทึก' });
      return;
    }
    setSaving(true);
    try {
      localStorage.setItem(STORAGE_KEY, pending);
      setMessage({ type: 'ok', text: 'บันทึกรูปโปรไฟล์สำเร็จ!' });
      onUploaded?.(pending);
      setPending(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch {
      setMessage({ type: 'error', text: 'บันทึกไม่สำเร็จ พื้นที่จัดเก็บในเครื่องเต็มหรือถูกปิดไว้' });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ไม่ต้องทำอะไร */
    }
    setPreview(null);
    setPending(null);
    if (inputRef.current) inputRef.current.value = '';
    setMessage({ type: 'ok', text: 'ลบรูปโปรไฟล์แล้ว' });
    onUploaded?.(null);
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-purple-100 bg-white p-5 shadow-md">
      <h2 className="text-lg font-bold text-purple-900">รูปโปรไฟล์ PiFixs</h2>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="เลือกรูปโปรไฟล์"
          className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-purple-200 bg-purple-50 text-4xl shadow-inner transition hover:border-purple-400"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="รูปโปรไฟล์" className="h-full w-full object-cover" />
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

      <p className="text-center text-xs text-gray-500">
        แตะวงกลมเพื่อเลือกรูป (JPG/PNG/WebP) ระบบจะย่อและครอปเป็นสี่เหลี่ยมจัตุรัสให้อัตโนมัติ
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !pending}
          className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 px-4 py-2.5 font-medium text-white shadow transition active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? 'กำลังบันทึก...' : 'บันทึกรูป'}
        </button>
        {preview && (
          <button
            type="button"
            onClick={handleRemove}
            className="rounded-xl border border-purple-200 px-4 py-2.5 text-sm font-medium text-purple-700 transition hover:bg-purple-50"
          >
            ลบรูป
          </button>
        )}
      </div>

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
