export type FaqLanguage = "th" | "en"

interface FaqEntry {
  id: string
  test: (text: string) => boolean
  answer: Record<FaqLanguage, string>
}

const has = (text: string, pattern: RegExp) => pattern.test(text)

const KYC = /kyc|เควายซี|ยืนยันตัวตน/i
const MIGRATION = /migrat|mainnet|เมนเน็ต|ย้ายเหรียญ|ไมเกรต|ย้าย pi/i

const SAFETY_TH =
  "⚠️ ห้ามจ่ายเงินให้ใครเพื่อทำ KYC หรือขุด Pi และห้ามบอก passphrase หรือ OTP กับใครทั้งสิ้น ตรวจสอบข้อมูลผ่านแอป Pi อย่างเป็นทางการเท่านั้น"
const SAFETY_EN =
  "⚠️ Never pay anyone to do KYC or mine Pi, and never share your passphrase or OTP with anyone. Verify everything only in the official Pi app."

const SAFETY_CENTER_TH = "คู่มือความปลอดภัยทางการ: minepi.com/safety-center"
const SAFETY_CENTER_EN = "Official safety guide: minepi.com/safety-center"

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: "good-pioneer",
    test: (t) => has(t, /good\s+pioneer|pioneer\s*ที่ดี|ไพโอเนียร์ที่ดี|ผู้บุกเบิกที่ดี/i),
    answer: {
      th: [
        "**Good Pioneer: 4 หมวดที่ควรทำ**",
        "",
        "**1. บัญชี** [Official]",
        "- ใช้ชื่อจริงตามบัตรประจำตัว",
        "- 1 คน 1 บัญชี",
        "- ทำ KYC ทำ Mainnet Checklist และเปิด 2FA เมื่อแอปมีให้ใช้",
        "- ขุดทุกวัน (รอบละ 24 ชั่วโมง)",
        "",
        "**2. ความปลอดภัย** [Official]",
        "- ห้ามบอก Passphrase ใช้ใน Pi Wallet ของคุณเท่านั้น",
        "- ห้ามจ่ายเงินให้ใครเพื่อช่วยทำ KYC หรือ Migration",
        "- เชื่อเฉพาะช่องทางทางการ: แอป Pi และ minepi.com",
        "",
        "**3. ความเชื่อผิด** [Official]",
        "- Smart Contracts ยังไม่เปิดใช้เต็มรูปแบบ",
        "- GCV ไม่ใช่ราคาที่ Core Team กำหนด",
        "- IOU ไม่ใช่ Pi จริง",
        "- [PiFix Opinion] ราคามาจากตลาด PiFix ไม่ทำนายราคา",
        "",
        "**4. ชุมชน** [Community]",
        "- แชร์ข้อมูลพร้อมแหล่งที่มา",
        "- เตือนผู้อื่นเรื่องมิจฉาชีพ",
        "- [PiFix Opinion] ไม่ชวนลงทุน การช่วยให้คนเรียนรู้ดีกว่าการชักชวนให้ซื้อขาย",
        "",
        SAFETY_CENTER_TH,
      ].join("\n"),
      en: [
        "**Good Pioneer: 4 habits**",
        "",
        "**1. Account** [Official]",
        "- Use your real name as on your ID.",
        "- One person, one account.",
        "- Complete KYC, the Mainnet Checklist, and turn on 2FA where offered.",
        "- Mine every day (one 24-hour session at a time).",
        "",
        "**2. Security** [Official]",
        "- Never share your Passphrase. Use it only in your own Pi Wallet.",
        "- Never pay anyone for KYC or Migration help.",
        "- Trust official channels only: the Pi app and minepi.com.",
        "",
        "**3. Myths** [Official]",
        "- Smart Contracts are not fully live.",
        "- GCV is not a price set by the Core Team.",
        "- IOU tokens are not real Pi.",
        "- [PiFix Opinion] Prices come from the market. PiFix does not predict prices.",
        "",
        "**4. Community** [Community]",
        "- Share information with a source.",
        "- Warn others about scams.",
        "- [PiFix Opinion] Do not pitch investments. Helping people learn beats pushing them to trade.",
        "",
        SAFETY_CENTER_EN,
      ].join("\n"),
    },
  },
  {
    id: "myths",
    test: (t) => has(t, /myths?\b|ความเชื่อผิด|ข่าวลือ|ข้อเท็จจริง|\bgcv\b|\biou\b|smart\s*contracts?|สมาร์ท\s*คอนแทร/i),
    answer: {
      th: [
        "**ความเชื่อผิด vs ข้อเท็จจริง**",
        "- [Official] Smart Contracts ยังไม่เปิดใช้เต็มรูปแบบ ติดตามประกาศทางการ",
        "- [Official] GCV เป็นแนวคิดจากชุมชน ไม่ใช่ราคาที่ Core Team กำหนด",
        "- [Official] IOU ที่ซื้อขายนอกแอป Pi ไม่ใช่ Pi จริง",
        "- [PiFix Opinion] ราคามาจากตลาด ไม่ใช่บุคคลใด PiFix ไม่ทำนายราคา",
        "- [Community] ข่าวลือแพร่เร็ว ขอแหล่งที่มาทางการก่อนแชร์",
        "",
        SAFETY_CENTER_TH,
      ].join("\n"),
      en: [
        "**Myths vs facts**",
        "- [Official] Smart Contracts are not fully live. Follow official announcements.",
        "- [Official] GCV is a community idea, not a price set by the Core Team.",
        "- [Official] IOU tokens traded outside the Pi app are not real Pi.",
        "- [PiFix Opinion] Prices come from the market, not any person. PiFix does not predict prices.",
        "- [Community] Rumors spread fast. Ask for an official source before sharing.",
        "",
        SAFETY_CENTER_EN,
      ].join("\n"),
    },
  },
  {
    id: "price",
    test: (t) => has(t, /ราคา|กี่บาท|กี่ดอลล์|มูลค่า|price|worth|how much is pi|value of pi/i),
    answer: {
      th: "PiFix ไม่แจ้งราคา Pi และไม่ให้คำแนะนำด้านการลงทุน กรุณาตรวจสอบข้อมูลอย่างเป็นทางการในแอป Pi และ minepi.com เท่านั้น",
      en: "PiFix does not give Pi prices or investment advice. Please check official information only in the Pi app and on minepi.com.",
    },
  },
  {
    id: "passphrase",
    test: (t) => has(t, /passphrase|พาสเฟรส|seed phrase|รหัสกระเป๋า|24 คำ|24 words|wallet/i),
    answer: {
      th: [
        "Wallet passphrase คืออะไร",
        "• เป็นรหัส 24 คำ ที่เป็นกุญแจเดียวในการเข้าถึง Pi Wallet ของคุณ",
        "• จดไว้บนกระดาษและเก็บในที่ปลอดภัย ไม่ถ่ายรูปหรือเก็บในแชท",
        "• หากหายจะกู้คืนไม่ได้ ทีม Pi จะไม่ขอ passphrase จากคุณเด็ดขาด",
        "• ห้ามบอกใคร ใครขอคือมิจฉาชีพ",
      ].join("\n"),
      en: [
        "What is the wallet passphrase?",
        "• It is a 24-word key and the only way to access your Pi Wallet.",
        "• Write it on paper and keep it somewhere safe. Do not photograph it or store it in chats.",
        "• If it is lost, it cannot be recovered. The Pi team will never ask you for it.",
        "• Never share it. Anyone who asks is a scammer.",
      ].join("\n"),
    },
  },
  {
    id: "scam",
    test: (t) =>
      has(t, /จ่ายเงิน|โอนเงิน|ค่าธรรมเนียม.*kyc|otp|หลอก|มิจฉาชีพ|โกง|scam|fraud|pay (for|to|someone)|send money|fee.*kyc|kyc.*fee/i),
    answer: {
      th: [
        "ความปลอดภัยเรื่อง Pi",
        "• KYC และการขุดฟรี ห้ามจ่ายเงินให้ใครเพื่อทำ KYC หรือเร่งการ Migrate",
        "• ห้ามบอก passphrase หรือ OTP กับใคร แม้จะอ้างว่าเป็นทีม Pi",
        "• อย่ากดลิงก์จากคนแปลกหน้า ใช้เฉพาะแอป Pi และ minepi.com",
      ].join("\n"),
      en: [
        "Staying safe with Pi",
        "• KYC and mining are free. Never pay anyone to do KYC or speed up Migration.",
        "• Never share your passphrase or OTP, even with someone claiming to be the Pi team.",
        "• Do not open links from strangers. Use only the Pi app and minepi.com.",
      ].join("\n"),
    },
  },
  {
    id: "kyc-rejected",
    test: (t) =>
      has(t, KYC) && has(t, /ไม่ผ่าน|ถูกปฏิเสธ|ปฏิเสธ|ตก|reject|denied|declin|fail|not approved/i),
    answer: {
      th: [
        "สาเหตุที่ KYC ไม่ผ่านที่พบบ่อย",
        "• รูปเอกสารเบลอ มีแสงสะท้อน หรือถ่ายไม่ครบทุกมุม",
        "• ชื่อในแอป Pi ไม่ตรงกับชื่อในเอกสาร",
        "• เอกสารหมดอายุ หรือเป็นชนิดที่ไม่รองรับ",
        "• เซลฟี่สดไม่ชัด ใบหน้าถูกบัง หรือไม่ตรงกับรูปในเอกสาร",
        "แก้ไขข้อมูลให้ถูกต้องแล้วลองยื่นใหม่ในแอป Pi ได้",
        SAFETY_TH,
      ].join("\n"),
      en: [
        "Common reasons KYC is rejected",
        "• The document photo is blurry, has glare, or is cropped.",
        "• The name in your Pi app does not match the name on your document.",
        "• The document is expired or of an unsupported type.",
        "• The live selfie is unclear, the face is covered, or it does not match the document photo.",
        "Fix the issue and you can try again in the Pi app.",
        SAFETY_EN,
      ].join("\n"),
    },
  },
  {
    id: "kyc-pending",
    test: (t) =>
      has(t, KYC) && has(t, /pending|รอ|นาน|กี่วัน|กี่ชั่วโมง|รอตรวจ|how long|wait|waiting|review/i),
    answer: {
      th: [
        "KYC สถานะ Pending",
        "• หมายความว่าข้อมูลของคุณอยู่ระหว่างตรวจสอบ ไม่มีระยะเวลาที่แน่นอน อาจใช้เวลาหลายวันหรือนานกว่านั้น",
        "• ไม่ต้องส่งซ้ำ รอและตรวจสอบสถานะในแอป Pi > Mainnet/KYC",
        "• ไม่มีใครเร่งผลให้ได้ ใครอ้างว่าเร่งได้โดยจ่ายเงินคือมิจฉาชีพ",
        SAFETY_TH,
      ].join("\n"),
      en: [
        "KYC status: Pending",
        "• It means your submission is being reviewed. There is no fixed time; it can take several days or longer.",
        "• Do not resubmit. Wait and check the status in Pi app > Mainnet/KYC.",
        "• Nobody can speed it up for a fee. Anyone who claims to is a scammer.",
        SAFETY_EN,
      ].join("\n"),
    },
  },
  {
    id: "name-match",
    test: (t) =>
      has(t, /ชื่อ.*(ตรง|เหมือน|ต้อง)|(ตรง|เหมือน).*ชื่อ|name.*(match|same|must|different)|match.*name/i),
    answer: {
      th: [
        "ชื่อใน KYC ต้องตรงกับเอกสาร",
        "• ชื่อและนามสกุลในแอป Pi ต้องตรงกับชื่อบนเอกสารที่ใช้ยืนยัน",
        "• ตรวจการสะกด และลำดับชื่อก่อนยื่น หากไม่ตรงอาจถูกปฏิเสธ",
      ].join("\n"),
      en: [
        "Your name must match your document",
        "• The first and last name in your Pi app must match the name on the ID you submit.",
        "• Check spelling and name order before submitting. A mismatch can lead to rejection.",
      ].join("\n"),
    },
  },
  {
    id: "documents",
    test: (t) =>
      has(t, /เอกสาร|พาสปอร์ต|หนังสือเดินทาง|บัตรประชาชน|ใบขับขี่|document|passport|driver|licen[cs]e|national id|id card|which id/i),
    answer: {
      th: [
        "เอกสารที่ใช้ยืนยัน KYC ได้",
        "• บัตรประจำตัวประชาชน",
        "• หนังสือเดินทาง (พาสปอร์ต)",
        "• ใบขับขี่",
        "ชนิดเอกสารที่รองรับอาจต่างกันตามประเทศ ให้ดูรายการในแอป Pi ตอนเลือกเอกสาร เอกสารต้องยังไม่หมดอายุและตรงกับชื่อของคุณ",
      ].join("\n"),
      en: [
        "Documents you can use for KYC",
        "• National ID card",
        "• Passport",
        "• Driver's license",
        "Supported types can vary by country, so check the list shown in the Pi app when you choose a document. It must be unexpired and match your name.",
      ].join("\n"),
    },
  },
  {
    id: "kyc-steps",
    test: (t) =>
      has(t, KYC) && has(t, /ขั้นตอน|วิธี|ทำยังไง|ทำอย่างไร|ทำไง|step|how (to|do|can)|process|guide/i),
    answer: {
      th: [
        "ขั้นตอนทำ KYC",
        "1. เปิดแอป Pi > Mainnet/KYC",
        "2. เลือกประเภทเอกสาร (ID)",
        "3. ถ่ายรูปเอกสารให้ชัด ไม่เบลอ ไม่สะท้อนแสง",
        "4. ถ่ายเซลฟี่สด (live selfie)",
        "5. ตรวจข้อมูลแล้วกดส่ง (submit)",
        "ชื่อต้องตรงกับเอกสาร แล้วรอผลในแอป Pi",
        SAFETY_TH,
      ].join("\n"),
      en: [
        "How to do KYC",
        "1. Open the Pi app > Mainnet/KYC.",
        "2. Choose your ID type.",
        "3. Take a clear photo of the document: no blur, no glare.",
        "4. Take a live selfie.",
        "5. Review your details and submit.",
        "Your name must match the document. Then wait for the result in the Pi app.",
        SAFETY_EN,
      ].join("\n"),
    },
  },
  {
    id: "kyc-and-migration",
    test: (t) => has(t, KYC) && has(t, MIGRATION),
    answer: {
      th: [
        "KYC และ Mainnet Migration",
        "• KYC คือการยืนยันตัวตนว่าคุณเป็นคนจริง 1 คน 1 บัญชี ทำในแอป Pi > Mainnet/KYC",
        "• Mainnet Migration คือการย้าย Pi ที่ขุดไว้เข้าสู่ Mainnet ซึ่งต้องผ่าน KYC และตรงตามเงื่อนไขของ Pi ก่อน",
        "• ไม่มีวันที่ยืนยัน ให้ดูสถานะในแอป Pi เท่านั้น",
        SAFETY_TH,
      ].join("\n"),
      en: [
        "KYC and Mainnet Migration",
        "• KYC verifies you are one real person with one account. Do it in the Pi app > Mainnet/KYC.",
        "• Mainnet Migration moves your mined Pi onto Mainnet. You must pass KYC and meet Pi's requirements first.",
        "• There is no confirmed date. Check your status only in the Pi app.",
        SAFETY_EN,
      ].join("\n"),
    },
  },
  {
    id: "migration",
    test: (t) => has(t, MIGRATION),
    answer: {
      th: [
        "Mainnet Migration",
        "• คือการย้าย Pi ที่ขุดไว้เข้าสู่ Mainnet",
        "• ต้องผ่าน KYC และตรงตามเงื่อนไขที่ Pi กำหนด",
        "• ระบบย้ายเป็นช่วงๆ ไม่มีวันที่ยืนยัน ดูสถานะที่แอป Pi > Mainnet",
        SAFETY_TH,
      ].join("\n"),
      en: [
        "Mainnet Migration",
        "• It moves your mined Pi onto Mainnet.",
        "• You must pass KYC and meet the requirements Pi sets.",
        "• Migration happens in stages with no confirmed date. Check the Pi app > Mainnet.",
        SAFETY_EN,
      ].join("\n"),
    },
  },
  {
    id: "mining-24h",
    test: (t) =>
      has(t, /24 ?(ชั่วโมง|ชม|h|hour)|รอบการขุด|ขุด.*(ยังไง|อย่างไร|ทุก|ใหม่|วิธี)|วิธีขุด|how.*mine|mining (session|cycle)|mine pi/i),
    answer: {
      th: [
        "การขุด Pi รอบ 24 ชั่วโมง",
        "• กดปุ่มขุดในแอป Pi เพื่อเริ่มรอบ 24 ชั่วโมง",
        "• ระหว่างรอบ ไม่ต้องกดซ้ำ ระบบจะนับต่อเอง",
        "• เมื่อครบ 24 ชั่วโมงการขุดจะหยุด ต้องกดเริ่มรอบใหม่เพื่อขุดต่อ",
        "• การขุดฟรี ไม่ต้องจ่ายเงินให้ใคร",
      ].join("\n"),
      en: [
        "24-hour Pi mining",
        "• Tap the mining button in the Pi app to start a 24-hour session.",
        "• During a session you do not need to tap again; it keeps counting.",
        "• When 24 hours end, mining stops. Start a new session to keep mining.",
        "• Mining is free. Never pay anyone for it.",
      ].join("\n"),
    },
  },
  {
    id: "kyc-what",
    test: (t) => has(t, KYC),
    answer: {
      th: [
        "KYC คืออะไร",
        "• KYC (Know Your Customer) คือการยืนยันตัวตนว่าคุณเป็นคนจริง 1 คนต่อ 1 บัญชี",
        "• ทำในแอป Pi > Mainnet/KYC ด้วยเอกสารประจำตัวและเซลฟี่สด",
        "• ผ่าน KYC แล้วจึงเตรียม Mainnet Migration ได้",
        "ถามเพิ่มได้ เช่น ขั้นตอนทำ KYC เอกสารที่ใช้ หรือสาเหตุที่ไม่ผ่าน",
        SAFETY_TH,
      ].join("\n"),
      en: [
        "What is KYC?",
        "• KYC (Know Your Customer) verifies you are one real person with one account.",
        "• You do it in the Pi app > Mainnet/KYC with an ID document and a live selfie.",
        "• Passing KYC is required before you can migrate to Mainnet.",
        "You can also ask about the KYC steps, valid documents, or why KYC is rejected.",
        SAFETY_EN,
      ].join("\n"),
    },
  },
]

export function findFaqAnswer(text: string, language: FaqLanguage): { id: string; text: string } | null {
  const entry = FAQ_ENTRIES.find((candidate) => candidate.test(text))
  return entry ? { id: entry.id, text: entry.answer[language] } : null
}
