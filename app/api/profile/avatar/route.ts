// app/api/profile/avatar/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function POST(req: NextRequest) {
  try {
    const data = await req.formData();
    const file = data.get('profileImage');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'ไม่พบไฟล์รูปภาพ' }, { status: 400 });
    }

    const ext = EXT_BY_TYPE[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'ไฟล์ใหญ่เกิน 2 MB' },
        { status: 413 }
      );
    }

    // นามสกุลมาจากชนิดไฟล์ที่ตรวจแล้ว ไม่ใช้ชื่อไฟล์ของผู้ใช้
    const blob = await put(`avatars/profile.${ext}`, file, {
      access: 'public',
      addRandomSuffix: true,
      contentType: file.type,
    });

    return NextResponse.json({
      success: true,
      url: blob.url,
      message: 'อัปโหลดรูปภาพสำเร็จ',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์' },
      { status: 500 }
    );
  }
}
