import { neon } from "@neondatabase/serverless"

let schemaReady: Promise<void> | null = null

// คืนค่าแรกที่เป็น connection string จริง ข้ามค่าตัวอย่างหรือค่าที่วางผิด
export function getDatabaseUrl(): string | undefined {
  return [
    process.env.DATABASE_URL,
    process.env.DATABASE_URL_DATABASE_URL,
    process.env.DATABASE_URL_POSTGRES_URL,
    process.env.DATABASE_URL_UNPOOLED,
    process.env.POSTGRES_URL,
    process.env.NEON_DATABASE_URL,
  ]
    .map((v) => v?.trim())
    .find((v) => v && /^postgres(ql)?:\/\//.test(v) && !v.includes("@host/"))
}

export function getSql() {
  const connectionString = getDatabaseUrl()

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set or is not a valid postgres URL")
  }
  return neon(connectionString)
}

export async function ensureSchema(sql: ReturnType<typeof getSql>) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS pifix_profiles (
          id TEXT PRIMARY KEY,
          points INTEGER NOT NULL DEFAULT 0,
          language TEXT NOT NULL DEFAULT 'th',
          experience_level TEXT NOT NULL DEFAULT 'beginner',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
      await sql`
        ALTER TABLE pifix_profiles ADD COLUMN IF NOT EXISTS experience_level TEXT NOT NULL DEFAULT 'beginner'
      `
      await sql`
        CREATE TABLE IF NOT EXISTS pifix_messages (
          id BIGSERIAL PRIMARY KEY,
          profile_id TEXT NOT NULL REFERENCES pifix_profiles(id) ON DELETE CASCADE,
          sender TEXT NOT NULL,
          text TEXT NOT NULL,
          citations JSONB,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
      await sql`
        CREATE INDEX IF NOT EXISTS pifix_messages_profile_id_idx
        ON pifix_messages (profile_id, created_at)
      `
      await sql`
        CREATE TABLE IF NOT EXISTS pifix_reports (
          id BIGSERIAL PRIMARY KEY,
          profile_id TEXT NOT NULL,
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'open',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS pifix_feedback (
          id BIGSERIAL PRIMARY KEY,
          profile_id TEXT NOT NULL,
          kind TEXT NOT NULL,
          question TEXT NOT NULL,
          answer TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS pifix_mining (
          user_id TEXT PRIMARY KEY,
          balance NUMERIC(20, 6) NOT NULL DEFAULT 0,
          mine_start TIMESTAMPTZ,
          cycles INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `
      await sql`ALTER TABLE pifix_mining ADD COLUMN IF NOT EXISTS last_settled TIMESTAMPTZ`
    })().catch((err) => {
      // เคลียร์ Promise ที่พังออก เพื่อให้ Request ถัดไปลองใหม่ได้
      schemaReady = null
      throw err
    })
  }
  await schemaReady
}
