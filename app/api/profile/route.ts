import { NextRequest, NextResponse } from "next/server";
import { put, list, del } from "@vercel/blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 2 * 1024 * 1024; // รูปที่ย่อแล้วควรเล็กกว่านี้มาก
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// ตรวจ access token กับ Pi API แล้วคืน username จริงของผู้ใช้
async function verifyPiUser(req: NextRequest): Promise<string | null> {
  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  try {
    const res = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: auth },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const me = await res.json();
    return me?.username ? String(me.username) : null;
  } catch {
    return null;
  }
}

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

const pathFor = (u: string) => `avatars/${safeName(u)}.jpg`;

// ดึงรูปของ username (ไม่ต้อง login)
export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get("username");
  if (!username || !safeName(username)) {
    return NextResponse.json({ error: "missing username" }, { status: 400 });
  }
  try {
    const { blobs } = await list({ prefix: pathFor(username), limit: 1 });
    const blob = blobs[0];
    if (!blob) return NextResponse.json({ url: null });
    return NextResponse.json({
      url: blob.url,
      uploadedAt: new Date(blob.uploadedAt).toISOString(),
    });
  } catch (err) {
    console.error("avatar GET error:", err);
    return NextResponse.json({ error: "storage error" }, { status: 500 });
  }
}

// อัปโหลด/แทนที่รูป (ต้องส่ง Pi access token)
export async function POST(req: NextRequest) {
  const username = await verifyPiUser(req);
  if (!username) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "no file" }, { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ error: "invalid type" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "file too large" }, { status: 413 });
    }
    const blob = await put(pathFor(username), file, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: file.type,
      cacheControlMaxAge: 60,
    });
    return NextResponse.json({
      url: blob.url,
      uploadedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("avatar POST error:", err);
    return NextResponse.json({ error: "upload failed" }, { status: 500 });
  }
}

// ลบรูป (ต้องส่ง Pi access token)
export async function DELETE(req: NextRequest) {
  const username = await verifyPiUser(req);
  if (!username) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const { blobs } = await list({ prefix: pathFor(username) });
    if (blobs.length) await del(blobs.map((b) => b.url));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("avatar DELETE error:", err);
    return NextResponse.json({ error: "delete failed" }, { status: 500 });
  }
}
