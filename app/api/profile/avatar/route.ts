import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const username = formData.get("username") as string;
    const file = formData.get("file") as File | null;

    if (!file || !username) {
      return NextResponse.json(
        { message: "ข้อมูลไม่ครบถ้วน (ต้องระบุ username และไฟล์รูปภาพ)" },
        { status: 400 }
      );
    }

    // แปลง File เป็น Buffer และ Base64 Data URL เพื่อนำไปใช้งาน/อัปโหลดต่อ
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType = file.type || "image/png";
    const base64Image = `data:${mimeType};base64,${buffer.toString("base64")}`;

    // TODO: นำ buffer หรือ base64Image ไปอัปโหลดเข้า Storage (เช่น Vercel Blob, Supabase, S3)
    // และอัปเดต URL ในฐานข้อมูลของคุณ

    return NextResponse.json(
      {
        message: "รับไฟล์สำเร็จ",
        username,
        avatarUrl: base64Image,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Avatar upload error:", error);
    return NextResponse.json(
      { message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์ขณะอัปโหลดรูปภาพ" },
      { status: 500 }
    );
  }
}
