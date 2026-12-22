import { get, put } from "@vercel/blob";
import { type NextRequest, NextResponse } from "next/server";

// 1. POST: สำหรับอัปโหลดรูปโปรไฟล์ขึ้น pifixs-blob (แบบ Private)
export async function POST(request: NextRequest) {
  const userId = await getAuthenticatedUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // ตั้งชื่อไฟล์เก็บไว้ในโฟลเดอร์ของผู้ใช้คนนั้นๆ เช่น users/pi_123/avatar-173483...jpg
    const ext = file.name.split(".").pop() || "png";
    const pathname = `users/${userId}/avatar-${Date.now()}.${ext}`;

    const blob = await put(pathname, file, {
      access: "private",
      contentType: file.type,
    });

    // ส่งคืน pathname เพื่อให้นำไปบันทึกลงฐานข้อมูล (lib/db.ts) และใช้เรียกอ่านผ่าน GET
    return NextResponse.json({
      pathname: blob.pathname,
      url: `/api/blob?pathname=${encodeURIComponent(blob.pathname)}`,
    });
  } catch (error) {
    console.error("Blob upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

// 2. GET: สำหรับดึงรูปโปรไฟล์จาก pifixs-blob (แบบ Private) มาแสดงบนหน้าเว็บ
export async function GET(request: NextRequest) {
  const pathname = request.nextUrl.searchParams.get("pathname");

  // ป้องกัน Path Traversal และ URL แปลกปลอม
  if (
    !pathname ||
    /%|^https?:/.test(pathname) ||
    decodeURIComponent(new URL("https://blob.invalid/" + pathname).pathname) !==
      "/" + pathname
  ) {
    return NextResponse.json({ error: "Invalid pathname" }, { status: 400 });
  }

  const userId = await getAuthenticatedUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!(await canReadBlob(userId, pathname))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const result = await get(pathname, {
    access: "private",
  });

  if (result?.statusCode !== 200) {
    return new NextResponse("Not found", { status: 404 });
  }

  // อนุญาตให้แสดงผลภาพ เสียง วิดีโอ text/plain, json, pdf บนเบราว์เซอร์ได้โดยตรง
  const inlineTypes =
    /^((image|audio|video)\/[a-z0-9.-]+|text\/plain|application\/(json|pdf))$/i;
  let contentDisposition = result.blob.contentDisposition || "attachment";
  if (!inlineTypes.test(result.blob.contentType)) {
    contentDisposition = contentDisposition.replace(/^inline/i, "attachment");
  }

  return new NextResponse(result.stream, {
    headers: {
      "Cache-Control": "private, no-cache",
      "Content-Type": result.blob.contentType,
      "Content-Disposition": contentDisposition,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

// ตรวจสอบตัวตนผู้ใช้ (ดึงจาก Cookie หรือ Header ที่ PiFixs ส่งมา)
async function getAuthenticatedUserId(
  request: NextRequest,
): Promise<string | null> {
  const piUid =
    request.cookies.get("pi_uid")?.value ||
    request.headers.get("x-pi-uid");

  return piUid ? piUid.trim() : null;
}

// ตรวจสอบสิทธิ์ในการเข้าถึงไฟล์
async function canReadBlob(
  userId: string,
  pathname: string,
): Promise<boolean> {
  // อนุญาตให้อ่านไฟล์รูปโปรไฟล์ของตัวเอง หรือไฟล์ส่วนกลางของแอป
  if (
    pathname.startsWith(`users/${userId}/`) ||
    pathname.startsWith("lessons/") ||
    pathname.startsWith("guides/")
  ) {
    return true;
  }

  return false;
}
