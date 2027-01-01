"use client"

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="th">
      <body style={{ margin: 0, background: "#1a0b33", color: "#fff", fontFamily: "sans-serif" }}>
        <div
          role="alert"
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>เกิดข้อผิดพลาดในการเปิดแอป</h1>
          <p style={{ fontSize: 14, opacity: 0.7, marginBottom: 24, wordBreak: "break-all", maxWidth: 360 }}>
            {error.message}
          </p>
          <button
            onClick={reset}
            style={{
              padding: "12px 32px",
              borderRadius: 999,
              border: 0,
              background: "#FFD700",
              color: "#1a0b33",
              fontWeight: 600,
            }}
          >
            ลองใหม่
          </button>
        </div>
      </body>
    </html>
  )
}
