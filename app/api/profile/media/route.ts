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
        { error: "กร
