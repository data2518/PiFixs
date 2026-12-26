import { NextRequest, NextResponse } from "next/server";
import { list, del, put } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";

export const dynamic = "force-dynamic";

function getBlobToken(): string | undefined {
  const token =
    process.env.PUBLIC_BLOB_READ_WRITE_TOKEN ||
    process.env.BLOB_READ_WRITE_TOKEN;
  return token?.trim() || undefined;
}

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

async function verifyPiToken(
  token: string | null
): Promise<{ username: string } | null> {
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

// 1) GET
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  if (searchParams.get("me") === "1") {
    const token = getBearerToken(req);
    const me = await verifyPiToken(token);
    if (!me) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }
    return NextResponse.json(
      { username: me.username },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const rawUser = searchParams.get("username") || "";
  const user = safeName(rawUser);
  if (!user) {
    return NextResponse.json({ error: "Missing username" }, { status: 400 });
  }

  const blobToken = getBlobToken();
  if (!blobToken) {
    return NextResponse.json(
      { error: "Missing PUBLIC_BLOB_READ_WRITE_TOKEN" },
      { status: 500 }
    );
  }

  try {
    const { blobs } = await list({
      prefix: `media/${user}/`,
      token: blobToken,
    });

    const avatars = blobs
      .filter((b) => b.pathname.startsWith(`media/${user}/avatar/`))
      .sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );

    const latestAvatar = avatars[0] ?? null;

    const items = blobs
      .map((b) => {
        const parts = b.pathname.split("/");
        const tab = parts[2];
        if (tab !== "photo" && tab !== "activity" && tab !== "video") {
          return null;
        }
        const rawFile = parts.slice(3).join("/");
        const name = rawFile.includes("__")
          ? rawFile.split("__").slice(1).join("__")
          : rawFile;

        const ext = name.split(".").pop()?.toLowerCase();
        let mimeType = "application/octet-stream";
        if (ext === "jpg" || ext === "jpeg") mimeType = "image/jpeg";
        else if (ext === "png") mimeType = "image/png";
        else if (ext === "webp") mimeType = "image/webp";
        else if (ext === "mp4") mimeType = "video/mp4";
        else if (ext === "webm") mimeType = "video/webm";
        else if (ext === "mov") mimeType = "video/quicktime";

        return {
          id: b.pathname,
          type: tab as "photo" | "activity" | "video",
          name,
          url: b.url,
          mimeType,
          size: b.size ?? 0,
          createdAt: new Date(b.uploadedAt).getTime(),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json(
      {
        avatarUrl: latestAvatar?.url ?? null,
        avatarPathname: latestAvatar?.pathname ?? null,
        avatarUpdatedAt: latestAvatar
          ? new Date(latestAvatar.uploadedAt).getTime()
          : null,
        items,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/profile/media error:", err);
    return NextResponse.json(
      { error: "Failed to load media" },
      { status: 500 }
    );
  }
}

// 2) POST
export async function POST(req: NextRequest) {
  const blobToken = getBlobToken();
  if (!blobToken) {
    return NextResponse.json(
      { error: "Missing PUBLIC_BLOB_READ_WRITE_TOKEN" },
      { status: 500 }
    );
  }

  const contentType = req.headers.get("content-type") || "";

  // แบบ FormData (รูปโปรไฟล์ / รูปภาพ / กิจกรรม)
  if (contentType.includes("multipart/form-data")) {
    const token = getBearerToken(req);
    const me = await verifyPiToken(token);
    if (!me) {
      return NextResponse.json(
        { error: "กรุณาเชื่อมต่อ Pi Network ใหม่" },
        { status: 401 }
      );
    }

    try {
      const formData = await req.formData();
      const file = formData.get("file");
      const folder = String(formData.get("folder") || "avatar");

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "ไม่พบไฟล์ที่อัปโหลด" },
          { status: 400 }
        );
      }
      if (!["avatar", "photo", "activity", "video"].includes(folder)) {
        return NextResponse.json(
          { error: "โฟลเดอร์ไม่ถูกต้อง" },
          { status: 400 }
        );
      }

      const user = safeName(me.username);
      const safeFile =
        file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "avatar.jpg";
      const pathname = `media/${user}/${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}__${safeFile}`;

      const blob = await put(pathname, file, {
        access: "public",
        token: blobToken,
      });

      // ลบ avatar เก่า
      if (folder === "avatar") {
        const { blobs } = await list({
          prefix: `media/${user}/avatar/`,
          token: blobToken,
        });
        const oldAvatars = blobs
          .filter((b) => b.pathname !== blob.pathname)
          .map((b) => b.url);
        if (oldAvatars.length > 0) {
          await del(oldAvatars, { token: blobToken }).catch((e) =>
            console.error("Failed to cleanup old avatars:", e)
          );
        }
      }

      return NextResponse.json({
        url: blob.url,
        pathname: blob.pathname,
      });
    } catch (err) {
      console.error("POST FormData /api/profile/media error:", err);
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "อัปโหลดไม่สำเร็จ" },
        { status: 500 }
      );
    }
  }

  // แบบ Client Upload (วิดีโอไฟล์ใหญ่)
  try {
    const body = (await req.json()) as HandleUploadBody;
    const jsonResponse = await handleUpload({
      body,
      request: req,
      token: blobToken,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const me = await verifyPiToken(clientPayload as string);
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
          maximumSizeInBytes: 50 * 1024 * 1024,
          tokenPayload: JSON.stringify({ user, folder }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        // ลบรูปโปรไฟล์เก่า หลังอัปโหลดรูปใหม่สำเร็จ
        try {
          const { user, folder } = JSON.parse(tokenPayload || "{}");
          if (folder !== "avatar" || !user) return;
          const { blobs } = await list({ prefix: `media/${user}/avatar/`, token: blobToken });
          const old = blobs.filter((b) => b.pathname !== blob.pathname).map((b) => b.url);
          if (old.length > 0) await del(old, { token: blobToken });
        } catch (err) {
          console.error("Failed to cleanup old avatars:", err);
        }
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

// 3) DELETE
export async function DELETE(req: NextRequest) {
  const blobToken = getBlobToken();
  if (!blobToken) {
    return NextResponse.json(
      { error: "Missing PUBLIC_BLOB_READ_WRITE_TOKEN" },
      { status: 500 }
    );
  }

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

    await del(pathname, { token: blobToken });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/profile/media error:", err);
    return NextResponse.json(
      { error: "Failed to delete media" },
      { status: 500 }
    );
  }
}
