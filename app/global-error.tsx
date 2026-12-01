"use client"

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", padding: 24, textAlign: "center" }}>
        <h1 style={{ fontSize: 20 }}>PiFixs could not start</h1>
        <p style={{ fontSize: 14, wordBreak: "break-word" }}>{error.message || "Unknown error"}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{ marginTop: 12, padding: "10px 20px", borderRadius: 12, border: "1px solid #6A0DAD" }}
        >
          Reload
        </button>
      </body>
    </html>
  )
}
