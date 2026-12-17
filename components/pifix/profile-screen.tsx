'use client';

import React, { useState } from 'react';

export default function ProfileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('กรุณาเลือกรูปภาพก่อนอัปโหลด');
      return;
    }

    setUploading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('profileImage', file);

    try {
      const response = await fetch('/api/user/profile/avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('อัปโหลดรูปโปรไฟล์สำเร็จ!');
      } else {
        setMessage(data.error || 'เกิดข้อผิดพลาดในการอัปโหลด');
      }
    } catch (error) {
      setMessage('เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto bg-white rounded-xl shadow-md space-y-4">
      <h2 className="text-lg font-bold">อัปโหลดรูปโปรไฟล์ PiFixs</h2>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      <button
        onClick={handleUpload}
        disabled={uploading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {uploading ? 'กำลังอัปโหลด...' : 'อัปโหลด'}
      </button>
      {message && <p className="text-sm text-gray-600">{message}</p>}
    </div>
  );
}
