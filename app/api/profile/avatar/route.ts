// app/api/profile/avatar/route.ts (ตัวอย่าง API หลังบ้าน Next.js App Router)
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const formData = await req.formData();
  const username = formData.get("username") as string;
  const file = formData.get("file") as File | null;

  if (!file || !username) {
    return NextResponse.json({ message: "ข้อมูลไม่ครบถ้วน" }, { status: 400 });
  }

  // อัปโหลดไฟล์ไปยัง Storage (เช่น S3 / Supabase / Cloudinary) แล้วรับ URL จริง
  // const uploadedUrl = await uploadToStorage(file, `avatars/${username}.jpg`);
  // await db.user.update({ where: { username }, data: { avatarUrl: uploadedUrl } });

  const uploadedUrl = `https://cdn.pifixs.app/avatars/${username.replace("@", "")}.jpg?t=${Date.now()}`;
  return NextResponse.json({ avatarUrl: uploadedUrl });
}

export async function DELETE(req: Request) {
  const { username } = await req.json();
  // await db.user.update({ where: { username }, data: { avatarUrl: null } });
  return NextResponse.json({ success: true });
}
