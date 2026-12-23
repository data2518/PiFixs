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

    await del(pathname, { token: BLOB_TOKEN });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/profile/media error:", err);
    return NextResponse.json(
      { error: "Failed to delete media" },
      { status: 500 }
    );
  }
}
