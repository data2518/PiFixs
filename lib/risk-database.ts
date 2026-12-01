// ========== RISK DATABASE ==========
// Pi Network Safety & Fraud Prevention Database

export const RISK_DATABASE = {
  scams: {
    level: "🔴 HIGH",
    description: "การหลอกลวงทุกรูปแบบ หรือการชักชวนให้ลงทุนเกินตัว",
    mitigation: "โปรดทราบว่ามี Exchange ที่ผ่าน KYB เพียง 11 แห่งเท่านั้น อย่าแชร์ Passphrase เด็ดขาด และแนะนำให้ซื้อ Pi ด้วย 'เงินเย็น' เสมอ"
  },
  phishing: {
    level: "🔴 HIGH",
    description: "การนำเสนอเว็บไซต์หรือแอปปลอม เพื่อหลอกให้ป้อนข้อมูลส่วนตัว",
    mitigation: "ตรวจสอบ URL อย่างสมดุล ใช้ Official Links เท่านั้น ไม่ควรคลิก Links จากแชทหรืออีเมล"
  },
  "pump_and_dump": {
    level: "🟠 MEDIUM",
    description: "การปลิ้นมูลค่าสินทรัพย์ขึ้นสูงแล้วชุลมุนเพื่อเอาผลกำไร",
    mitigation: "ศึกษาข้อมูลปี่อย่างถ่องแท้ ลงทุนตามสมควร ไม่ตัดสินใจโดยอิมโพลส์"
  },
  "account_theft": {
    level: "🔴 HIGH",
    description: "การเข้าถึงบัญชีที่ไม่ได้รับอนุญาต โดยการขโมย Passphrase หรือรหัสผ่าน",
    mitigation: "ใช้ Passphrase ที่ซับซ้อน บันทึกไว้ในที่ปลอดภัย เปิดใช้ 2FA หากมี"
  },
  "fake_exchanges": {
    level: "🔴 HIGH",
    description: "แพลตฟอร์มแลกเปลี่ยนปลอมที่มีลักษณะคล้ายคลึงกับแพลตฟอร์มจริง",
    mitigation: "ตรวจสอบให้แน่ใจว่า Exchange ผ่าน KYB ใช้ Official Links เท่านั้น ตรวจสอบบทวิจารณ์และความเชื่อถือได้"
  }
} as const

export type RiskLevel = "🔴 HIGH" | "🟠 MEDIUM" | "🟡 LOW"

export type RiskCategory = keyof typeof RISK_DATABASE

export interface RiskEntry {
  level: RiskLevel
  description: string
  mitigation: string
}

// Helper function to get all risk warnings
export const getAllRiskWarnings = (): string[] => {
  return Object.entries(RISK_DATABASE).map(([key, value]) => {
    return `${key.toUpperCase()} - ${value.level}: ${value.description}`
  })
}

// Helper function to get specific risk info
export const getRiskInfo = (category: RiskCategory): RiskEntry => {
  return RISK_DATABASE[category]
}
