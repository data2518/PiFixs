import { NextRequest, NextResponse } from "next/server";
import { list, del } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

async function verifyPiToken(token: string | null): Promise<{ username: string } | null> {
  if (!token) return null;
  try {
    const res = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.username) return null;
    return { username: String(data.username) };
  } catch {
    return null;
  }
}

function getBearerToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  return auth.slice(7).trim() || null;
}

// 1) ดึงข้อมูลผู้ใช้ (?me=1) หรือดึงรูปโปรไฟล์และสื่อทั้งหมด (?username=...)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  if (searchParams.get("me") === "1") {
    const token = getBearerToken(req);
    const me = await verifyPiToken(token);
    if (!me) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ username: me.username });
  }

  const rawUser = searchParams.get("username") || "";
  const user = safeName(rawUser);
  if (!user) {
    return NextResponse.json({ error: "Missing username" }, { status: 400 });
  }

  try {
    const { blobs } = await list({ prefix: `media/${user}/` });

    // หารูปโปรไฟล์ล่าสุดในโฟลเดอร์ avatar
    const avatars = blobs
      .filter((b) => b.pathname.startsWith(`media/${user}/avatar/`))
      .sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );

    const latestAvatar = avatars[0] ?? null;

    // แยกรายการสื่อ (photo, activity, video)
    const items = blobs
      .map((b) => {
        const parts = b.pathname.split("/");
        // รูปแบบพาธ: media/{user}/{tab}/{timestamp}-{rand}__{filename}
        const tab = parts[2];
        if (tab !== "photo" && tab !== "activity" && tab !== "video") {
          return null;
        }
        const rawFile = parts.slice(3).join("/");
        const name = rawFile.includes("__")
          ? rawFile.split("__").slice(1).join("__")
          : rawFile;

        return {
          id: b.pathname,
          type: tab,
          name,
          url: b.url,
          createdAt: new Date(b.uploadedAt).getTime(),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json({
      avatarUrl: latestAvatar?.url ?? null,
      avatarPathname: latestAvatar?.pathname ?? null,
      avatarUpdatedAt: latestAvatar
        ? new Date(latestAvatar.uploadedAt).getTime()
        : null,
      items,
    });
  } catch (err) {
    console.error("GET /api/profile/media error:", err);
    return NextResponse.json(
      { error: "Failed to load media" },
      { status: 500 }
    );
  }
}

// 2) ออก Token สำหรับอัปโหลดไฟล์เข้า Vercel Blob
export async function POST(req: NextRequest) {
  const body = (await req.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const me = await verifyPiToken(clientPayload);
        if (!me) {
          throw new Error("Unauthorized: กรุณาเชื่อมต่อ Pi Network ใหม่");
        }

        const user = safeName(me.username);
        const allowedPrefix = `media/${user}/`;
        if (!pathname.startsWith(allowedPrefix)) {
          throw new Error("Forbidden: พาธไฟล์ไม่ตรงกับบัญชีผู้ใช้");
        }

        const folder = pathname.split("/")[2];
        if (!["avatar", "photo", "activity", "video"].includes(folder)) {
          throw new Error("Invalid folder");
        }

        return {
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "video/mp4",
            "video/webm",
            "video/quicktime",
          ],
          maximumSizeInBytes: 50 * 1024 * 1024, // 50 MB
        };
      },
      onUploadCompleted: async () => {
        // อัปโหลดเสร็จสมบูรณ์
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (err) {
    console.error("POST /api/profile/media error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}

// 3) ลบไฟล์ออกจาก Vercel Blob
export async function DELETE(req: NextRequest) {
  const token = getBearerToken(req);
  const me = await verifyPiToken(token);
  if (!me) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { pathname } = (await req.json()) as { pathname?: string };
    const user = safeName(me.username);

    if (!pathname || !pathname.startsWith(`media/${user}/`)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await del(pathname);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/profile/media error:", err);
    return NextResponse.json(
      { error: "Failed to delete media" },
      { status: 500 }
    );
  }
}
