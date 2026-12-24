import { put } from "@vercel/blob";

export async function POST(req) {
  const file = (await req.formData()).get("file");
  if (!file || !file.type.startsWith("image/") || file.size > 4_000_000) {
    return Response.json({ error: "ใช้รูปไม่เกิน 4MB" }, { status: 400 });
  }
  const { url } = await put(`avatars/${crypto.randomUUID()}`, file, {
    access: "public",
    contentType: file.type,
  });
  return Response.json({ url });
}
