import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { list, del } from "@vercel/blob";
import { verifyPiToken } from "@/lib/pi-identity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type MediaType = "avatar" | "photo" | "activity" | "video";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

const safeName = (u: string) =>
  u.replace(/^@/, "").toLowerCase().replace(/[^a-z0-9_-]/g, "");

async function verifyToken(token: string | null): Promise<string | null> {
  const me = token ? await verifyPiToken(token) : null;
  return me?.username ? safeName(me.username) : null;
}

const bearer = (req: NextRequest) => {
  const h = req.headers.get("authorization");
  return h?.startsWith("Bearer ") ? h.slice(7) : null;
};

export async function GET(req: NextRequest) {
  // ?me=1 : ให้เซิร์ฟเวอร์บอกชื่อผู้ใช้จาก Pi access token
  if (req.nextUrl.searchParams.get("me")) {
    const username = await verifyToken(bearer(req));
    return username
      ? NextResponse.json({ username })
      : NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const user = safeName(req.nextUrl.searchParams.get("username") ?? "");
  if (!user) {
    return NextResponse.json({ error: "missing username" }, { status: 400 });
  }

  try {
    const { blobs } = await list({ prefix: `media/${user}/`, limit: 1000 });
    const items = blobs
      .map((b) => {
        const parts = b.pathname.split("/");
        const type = parts[2] as MediaType;
        const file = parts[3] ?? "";
        if (!["avatar", "photo", "activity", "video"].includes(type) || !file) {
          return null;
        }
        const [idPart, ...rest] = file.split("__");
        const name = rest.join("__") || file;
        const ts = Number(idPart.split("-")[0]);
        const ext = file.split(".").pop()?.toLowerCase() ?? "";
        const uploadedTime = new Date(b.uploadedAt).getTime();

        return {
          id: b.pathname,
          type,
          name,
          url: b.url,
          mimeType: MIME_BY_EXT[ext] ?? "application/octet-stream",
          size: b.size,
          // ใช้เวลาจากชื่อไฟล์ถ้ามี และถ้าไม่มีหรือเพี้ยนให้ใช้เวลาที่อัปโหลดจริงบน Vercel Blob
          createdAt:
            Number.isFinite(ts) && ts > 1700000000000 ? ts : uploadedTime,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.createdAt - a.createdAt);

    // ดึงรูป avatar ล่าสุดเสมอ
    const avatarItem = items.find((item) => item.type === "avatar");
    const mediaItems = items.filter((item) => item.type !== "avatar");

    return NextResponse.json(
      {
        avatarUrl: avatarItem?.url ?? null,
        avatarPathname: avatarItem?.id ?? null,
        avatarUpdatedAt: avatarItem?.createdAt ?? null,
        items: mediaItems,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (err) {
    console.error("media GET error:", err);
    return NextResponse.json({ error: "storage error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as HandleUploadBody;
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const user = await verifyToken(clientPayload);
        if (!user) throw new Error("unauthorized");

        const parts = pathname.split("/");
        const type = parts[2] as MediaType;
        if (
          parts[0] !== "media" ||
          parts[1] !== user ||
          !["avatar", "photo", "activity", "video"].includes(type) ||
          parts.length !== 4
        ) {
          throw new Error("invalid path");
        }

        const isVideo = type === "video";
        return {
          allowedContentTypes: isVideo ? VIDEO_TYPES : IMAGE_TYPES,
          maximumSizeInBytes: isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES,
          // ใช้ true เพื่อป้องกันชื่อไฟล์ซ้ำและแก้ปัญหาเบราว์เซอร์จำแคชรูปเดิม
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ user, type }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        if (!tokenPayload) return;
        try {
          const { user, type } = JSON.parse(tokenPayload) as {
            user: string;
            type: MediaType;
          };

          // ถ้าเป็นการอัปโหลด avatar ใหม่ ให้ลบไฟล์ avatar เก่าของ user คนนี้ออก
          // เพื่อประหยัดพื้นที่ และมั่นใจว่าเวลา GET จะได้รูปล่าสุดเสมอ
          if (type === "avatar" && user) {
            const { blobs } = await list({
              prefix: `media/${user}/avatar/`,
              limit: 100,
            });
            const oldAvatars = blobs.filter(
              (b) => b.pathname !== blob.pathname
            );
            await Promise.all(oldAvatars.map((b) => del(b.url)));
          }
        } catch (err) {
          console.error("onUploadCompleted cleanup error:", err);
        }
      },
    });
    return NextResponse.json(json);
  } catch (err) {
    console.error("media POST error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "upload failed" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const user = await verifyToken(bearer(req));
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const { pathname } = (await req.json()) as { pathname?: string };
    if (!pathname || !pathname.startsWith(`media/${user}/`)) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    const { blobs } = await list({ prefix: pathname, limit: 1 });
    const target = blobs.find((b) => b.pathname === pathname);
    if (target) await del(target.url);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("media DELETE error:", err);
    return NextResponse.json({ error: "delete failed" }, { status: 500 });
  }
}
