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
        };
      },
      onUploadCompleted: async () => {},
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
