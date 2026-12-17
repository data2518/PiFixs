import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // จำกัด 1MB เพราะ Base64 จะใหญ่กว่า[STRIPPED 3 bytes]ไฟล์จริงอีก ~33%
    if (file.size > 1024 * 1024) {
      return NextResponse.json({ error: 'ไฟล์ใหญ่เกิน 1MB กรุณาย่อรูปก่อน' }, { status: 400 });
    }

    const type = file.type || 'image/jpeg';
    if (!type.startsWith('image/')) {
      return NextResponse.json({ error: 'ไฟล์นี้ไม่ใช่รูปภาพ' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');
    const url = `data:${type};base64,${base64}`;

    return NextResponse.json({ url });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
