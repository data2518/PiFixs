"use client";
import { useEffect, useState } from "react";

export default function AvatarUpload() {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(localStorage.getItem("pifix-avatar") || ""), []);

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/avatar", { method: "POST", body });
    if (!res.ok) return alert("อัปโหลดไม่สำเร็จ");
    const data = await res.json();
    localStorage.setItem("pifix-avatar", data.url);
    setUrl(data.url);
  }

  return (
    <label style={{ cursor: "pointer" }}>
      {url ? <img src={url} alt="รูปโปรไฟล์" width={96} height={96}
        style={{ borderRadius: "50%", objectFit: "cover" }} /> : "เลือกรูปโปรไฟล์"}
      <input type="file" accept="image/*" hidden onChange={upload} />
    </label>
  );
}
