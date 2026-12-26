import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { list, del } from "@vercel/blob";
import { verifyPiToken } from "@/lib/pi-identity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const token =
  process.env.PUBLIC_BLOB_READ_WRITE_TOKEN ||
  process.env.BLOB_READ_WRITE_TOKEN;

const MEDIA_TYPES = ["avatar", "photo", "activity", "video"] as const;
type MediaType = (typeof MEDIA_TYPES)[number];

const isMediaType = (t: string): t is MediaType =>
  (MEDIA_TYPES as readonly string[]).includes(t);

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

async function verifyToken(piToken: string | null): Promise<string | null> {
  if (!piToken) return null;
  try {
    const me = await verifyPiToken(piToken);
    return me?.username ? safeName(me.username) || null : null;
  } catch (err) {
    console.error("Pi token verify error:", err);
    return null;
  }
}

const bearer = (req: NextRequest) => {
  const h = req.headers.get("authorization");
  return h?.startsWith("Bearer ") ? h.slice(7) : null;
};

export async function GET(req: NextRequest) {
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
    const { blobs } = await list({ prefix: `media/${user}/`, limit: 1000, token });
    const items = blobs
      .map((b) => {
        const parts = b.pathname.split("/");
        const type = parts[2] ?? "";
        const file = parts[3] ?? "";
        if (!isMediaType(type) || !file) return null;

        const [idPart, ...rest] = file.split("__");
        const ts = Number(idPart.split("-")[0]);
        const ext = file.split(".").pop()?.toLowerCase() ?? "";

        return {
          id: b.pathname,
          type,
          name: rest.join("__") || file,
          url: b.url,
          mimeType: MIME_BY_EXT[ext] ?? "application/octet-stream",
          size: b.size,
          createdAt:
            Number.isFinite(ts) && ts > 1700000000000
              ? ts
              : new Date(b.uploadedAt).getTime(),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.createdAt - a.createdAt);

    const avatar = items.find((item) => item.type === "avatar");

    return NextResponse.json(
      {
        avatarUrl: avatar?.url ?? null,
        avatarPathname: avatar?.id ?? null,
        avatarUpdatedAt: avatar?.createdAt ?? null,
        items: items.filter((item) => item.type !== "avatar"),
      },
      { headers: { "Cache-Control": "no-store" } }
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
      token,
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const user = await verifyToken(clientPayload);
        if (!user) throw new Error("unauthorized");

        const parts = pathname.split("/");
        const type = parts[2] ?? "";
        if (
          parts.length !== 4 ||
          parts[0] !== "media" ||
          parts[1] !== user ||
          !isMediaType(type)
        ) {
          throw new Error("invalid path");
        }

        const isVideo = type === "video";
        return {
          allowedContentTypes: isVideo ? VIDEO_TYPES : IMAGE_TYPES,
          maximumSizeInBytes: isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES,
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
          if (type !== "avatar" || !user) return;

          const { blobs } = await list({
            prefix: `media/${user}/avatar/`,
            limit: 100,
            token,
          });
          await Promise.all(
            blobs
              .filter((b) => b.pathname !== blob.pathname)
              .map((b) => del(b.url, { token }))
          );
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
    const { blobs } = await list({ prefix: pathname, limit: 10, token });
    const target = blobs.find((b) => b.pathname === pathname);
    if (target) await del(target.url, { token });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("media DELETE error:", err);
    return NextResponse.json({ error: "delete failed" }, { status: 500 });
  }
}
