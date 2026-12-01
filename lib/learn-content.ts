import type { Language } from "@/lib/i18n"

export type Bilingual = { th: string; en: string }

// The Learn tab is Thai/English. Vietnamese users see English.
export function pick(language: Language, text: Bilingual): string {
  return language === "th" ? text.th : text.en
}

export type CategoryId = "basics" | "mining" | "security" | "scams" | "mainnet" | "goodpioneer"

export type SourceTag = "official" | "community" | "opinion"

export interface QuizQuestion {
  question: Bilingual
  options: Bilingual[]
  answer: number
}

export interface Lesson {
  id: string
  category: CategoryId
  title: Bilingual
  minutes: number
  // Paragraphs may contain {{termId|label}} markers that become tappable glossary terms.
  body: Bilingual[]
  // Optional source tag per paragraph, aligned with body by index.
  tags?: (SourceTag | undefined)[]
  quiz: QuizQuestion[]
}

export interface Category {
  id: CategoryId
  title: Bilingual
  blurb: Bilingual
}

export const CATEGORIES: Category[] = [
  { id: "basics", title: { th: "พื้นฐาน Pi", en: "Pi Basics" }, blurb: { th: "Pi คืออะไร และกระเป๋าของคุณ", en: "What Pi is and your wallet" } },
  { id: "mining", title: { th: "ขุดและแนะนำเพื่อน", en: "Mining & Referral" }, blurb: { th: "เซสชัน 24 ชั่วโมงและทีมของคุณ", en: "24h sessions and your team" } },
  { id: "security", title: { th: "ความปลอดภัยและ KYC", en: "Security & KYC" }, blurb: { th: "ปกป้องบัญชีและยืนยันตัวตน", en: "Protect your account, verify identity" } },
  { id: "scams", title: { th: "มิจฉาชีพ", en: "Scams" }, blurb: { th: "รู้ทันผู้ขายปลอมและลิงก์ปลอม", en: "Spot fake sellers and links" } },
  { id: "mainnet", title: { th: "Mainnet และแอป Pi", en: "Mainnet & Pi Apps" }, blurb: { th: "ก้าวต่อไปของเครือข่าย", en: "The network's next phase" } },
  { id: "goodpioneer", title: { th: "Pioneer ที่ดี", en: "Good Pioneer" }, blurb: { th: "บัญชี ความปลอดภัย ข้อเท็จจริง ชุมชน", en: "Account, security, facts, community" } },
]

const Q = (
  qTh: string,
  qEn: string,
  optsTh: string[],
  optsEn: string[],
  answer: number,
): QuizQuestion => ({
  question: { th: qTh, en: qEn },
  options: optsTh.map((th, i) => ({ th, en: optsEn[i] })),
  answer,
})

export const LESSONS: Lesson[] = [
  {
    id: "basics-1",
    category: "basics",
    title: { th: "Pi Network คืออะไร", en: "What is Pi Network?" },
    minutes: 2,
    body: [
      {
        th: "Pi Network เป็นโครงการสกุลเงินดิจิทัลที่ออกแบบให้คนทั่วไปเข้าร่วมได้ผ่านแอปบนมือถือ ผู้ใช้เรียกว่า {{pioneer|Pioneer}}",
        en: "Pi Network is a digital currency project designed so everyday people can join from a mobile app. Its users are called {{pioneer|Pioneers}}.",
      },
      {
        th: "การขุดบนมือถือไม่ใช้พลังงานมากเหมือนการขุดแบบเดิม เพราะคุณแค่กดปุ่มในแอปเพื่อเริ่มเซสชัน",
        en: "Mobile mining is light on energy compared with traditional mining, because you simply tap a button in the app to start a session.",
      },
      {
        th: "แอปทางการและข้อมูลล่าสุดอยู่ที่ minepi.com เสมอ ให้ตรวจสอบกฎและฟีเจอร์ปัจจุบันจากแอป Pi ทางการ",
        en: "The official app and latest information always live at minepi.com. Check current rules and features in the official Pi app.",
      },
    ],
    quiz: [
      Q("ผู้ใช้ Pi เรียกว่าอะไร", "What are Pi users called?", ["Pioneer", "Miner Pro", "Validator"], ["Pioneers", "Miner Pro", "Validators"], 0),
      Q("คุณเริ่มเซสชันขุดบนมือถือได้อย่างไร", "How do you start a mobile mining session?", ["ซื้อเครื่องขุด", "กดปุ่มในแอป", "จ่ายค่าธรรมเนียม"], ["Buy mining hardware", "Tap a button in the app", "Pay a fee"], 1),
      Q("ควรตรวจสอบข้อมูลทางการจากที่ใด", "Where should you check official information?", ["แชทส่วนตัวที่ไม่รู้จัก", "แอป Pi ทางการและ minepi.com", "โพสต์ที่แชร์ต่อกัน"], ["Unknown private chats", "The official Pi app and minepi.com", "Forwarded posts"], 1),
    ],
  },
  {
    id: "basics-2",
    category: "basics",
    title: { th: "กระเป๋า Pi และ Passphrase", en: "Your Pi Wallet & Passphrase" },
    minutes: 3,
    body: [
      {
        th: "กระเป๋า Pi ของคุณมี {{passphrase|Passphrase}} 24 คำ ซึ่งเป็นกุญแจเดียวที่ควบคุมเหรียญในกระเป๋า",
        en: "Your Pi wallet has a 24-word {{passphrase|Passphrase}}, the only key that controls the coins in the wallet.",
      },
      {
        th: "ใครก็ตามที่ได้ Passphrase ของคุณสามารถเข้าถึงกระเป๋าได้ และทีม Pi ไม่สามารถกู้คืนให้ได้หากสูญหาย",
        en: "Anyone who gets your Passphrase can access the wallet, and it cannot be recovered for you if you lose it.",
      },
      {
        th: "จดไว้บนกระดาษและเก็บในที่ปลอดภัย อย่าถ่ายภาพ อย่าบันทึกในแชท และอย่าแชร์ให้ใครเด็ดขาด",
        en: "Write it on paper and store it somewhere safe. Never photograph it, save it in a chat, or share it with anyone.",
      },
    ],
    quiz: [
      Q("Passphrase มีกี่คำ", "How many words is the Passphrase?", ["12", "24", "6"], ["12", "24", "6"], 1),
      Q("ถ้ามีคนขอ Passphrase ควรทำอย่างไร", "If someone asks for your Passphrase, you should:", ["ส่งให้ถ้าอ้างว่าเป็นแอดมิน", "ไม่ให้ใครทั้งสิ้น", "ส่งให้เฉพาะครึ่งแรก"], ["Send it if they claim to be admin", "Never give it to anyone", "Send only the first half"], 1),
      Q("ที่เก็บ Passphrase ที่ปลอดภัยที่สุดคือ", "The safest place to keep your Passphrase is:", ["จดบนกระดาษเก็บในที่ปลอดภัย", "ถ่ายภาพเก็บในมือถือ", "ส่งให้ตัวเองในแชท"], ["Written on paper in a safe place", "A photo on your phone", "Sent to yourself in a chat"], 0),
    ],
  },
  {
    id: "mining-1",
    category: "mining",
    title: { th: "เซสชันขุด 24 ชั่วโมง", en: "The 24-Hour Mining Session" },
    minutes: 2,
    body: [
      {
        th: "เมื่อกดเริ่มขุด เซสชันจะเดิน 24 ชั่วโมง ระหว่างนั้นยอดจะเพิ่มตามอัตราต่อชั่วโมง",
        en: "When you start mining, a session runs for 24 hours. During that time your balance grows at the hourly rate.",
      },
      {
        th: "ปุ่มจะไม่เริ่มใหม่ก่อนครบเวลา เมื่อครบ 24 ชั่วโมงเซสชันจะหยุดและยอดที่ได้จะถูกบันทึกเพิ่มเข้ายอดเดิม",
        en: "The button will not restart before time is up. When 24 hours finish, the session stops and what you earned is added to your saved balance.",
      },
      {
        th: "คุณไม่จำเป็นต้องเปิดแอปค้างไว้ ยอดคำนวณจากเวลาจริงที่ผ่านไป",
        en: "You do not need to keep the app open. The balance is calculated from real elapsed time.",
      },
    ],
    quiz: [
      Q("หนึ่งเซสชันขุดนานเท่าไร", "How long is one mining session?", ["12 ชั่วโมง", "24 ชั่วโมง", "7 วัน"], ["12 hours", "24 hours", "7 days"], 1),
      Q("ต้องเปิดแอปค้างไว้ตลอดหรือไม่", "Must the app stay open the whole time?", ["ต้องเปิดตลอด", "ไม่ต้อง ยอดคำนวณจากเวลาจริง", "ต้องเปิดทุกชั่วโมง"], ["Yes, always", "No, balance uses real elapsed time", "Yes, every hour"], 1),
      Q("เมื่อครบ 24 ชั่วโมง ยอดที่ได้จะเป็นอย่างไร", "After 24 hours, what happens to earnings?", ["ถูกรีเซ็ตเป็นศูนย์", "ถูกบันทึกเพิ่มเข้ายอดเดิม", "ถูกส่งให้เพื่อน"], ["Reset to zero", "Added to your saved balance", "Sent to a friend"], 1),
    ],
  },
  {
    id: "mining-2",
    category: "mining",
    title: { th: "ทีมแนะนำเพื่อน", en: "Your Referral Team" },
    minutes: 2,
    body: [
      {
        th: "{{referral|ทีมแนะนำ}} คือคนที่คุณเชิญเข้าร่วม Pi Network ผ่านโค้ดของคุณ",
        en: "Your {{referral|referral team}} is the people you invite to Pi Network using your code.",
      },
      {
        th: "เชิญเฉพาะคนที่คุณรู้จักจริง และอธิบายให้เขารู้ทันมิจฉาชีพตั้งแต่ต้น",
        en: "Invite only people you actually know, and explain scam safety to them from the start.",
      },
      {
        th: "อย่าซื้อหรือขายโค้ดเชิญ และอย่าเชื่อคนที่สัญญาว่าจะได้ผลตอบแทนแน่นอนจากการเชิญ",
        en: "Never buy or sell invite codes, and do not trust anyone who promises guaranteed returns for inviting.",
      },
    ],
    quiz: [
      Q("ควรเชิญใคร", "Who should you invite?", ["ใครก็ได้ที่ส่งข้อความมา", "คนที่คุณรู้จักจริง", "คนที่จ่ายเงินให้"], ["Anyone who messages you", "People you actually know", "People who pay you"], 1),
      Q("การซื้อขายโค้ดเชิญเป็นเรื่องที่ควรทำหรือไม่", "Should you buy or sell invite codes?", ["ควร", "ไม่ควร", "ทำได้ถ้าราคาถูก"], ["Yes", "No", "Only if cheap"], 1),
      Q("คำสัญญาแบบใดเป็นสัญญาณอันตราย", "Which promise is a warning sign?", ["ช่วยอธิบายวิธีใช้แอป", "ผลตอบแทนแน่นอนจากการเชิญ", "แนะนำให้อ่านข้อมูลทางการ"], ["Helping explain the app", "Guaranteed returns for inviting", "Suggesting official info"], 1),
    ],
  },
  {
    id: "security-1",
    category: "security",
    title: { th: "พื้นฐาน KYC", en: "KYC Basics" },
    minutes: 3,
    body: [
      {
        th: "{{kyc|KYC}} คือการยืนยันตัวตนว่าคุณเป็นบุคคลจริง ทำในแอป Pi ที่เมนู Mainnet/KYC",
        en: "{{kyc|KYC}} confirms you are a real person. You do it inside the Pi app under Mainnet/KYC.",
      },
      {
        th: "ขั้นตอน: เลือกเอกสารประจำตัว ถ่ายภาพให้ชัด ถ่ายเซลฟี่สด แล้วกดส่ง",
        en: "Steps: choose your ID, take a clear photo, take a live selfie, then submit.",
      },
      {
        th: "ชื่อในเอกสารต้องตรงกับชื่อในโปรไฟล์ Pi หากถูกปฏิเสธมักเกิดจากภาพไม่ชัดหรือชื่อไม่ตรง ห้ามจ่ายเงินให้ใครเพื่อให้ผ่าน KYC",
        en: "The name on your document must match your Pi profile. Rejections are usually blurry photos or mismatched names. Never pay anyone to pass KYC.",
      },
    ],
    quiz: [
      Q("ทำ KYC ได้ที่ไหน", "Where do you do KYC?", ["ในแอป Pi ที่เมนู Mainnet/KYC", "ผ่านลิงก์ในแชท", "ผ่านเพื่อนที่ช่วยทำให้"], ["In the Pi app under Mainnet/KYC", "Through a chat link", "Through a friend"], 0),
      Q("สาเหตุที่พบบ่อยของการถูกปฏิเสธคือ", "A common rejection cause is:", ["ภาพไม่ชัดหรือชื่อไม่ตรง", "ใช้มือถือสีดำ", "ส่งตอนกลางวัน"], ["Blurry photo or name mismatch", "Using a black phone", "Submitting in daytime"], 0),
      Q("ถ้ามีคนขอเงินเพื่อช่วยให้ผ่าน KYC", "If someone asks money to help you pass KYC:", ["จ่ายเพื่อความเร็ว", "ปฏิเสธ นี่คือการหลอกลวง", "จ่ายครึ่งหนึ่งก่อน"], ["Pay for speed", "Refuse, it is a scam", "Pay half first"], 1),
    ],
  },
  {
    id: "security-2",
    category: "security",
    title: { th: "ปกป้องบัญชีของคุณ", en: "Protect Your Account" },
    minutes: 2,
    body: [
      {
        th: "ห้ามแชร์ {{passphrase|Passphrase}} รหัส OTP หรือรหัสยืนยันให้ใคร ไม่ว่าเขาจะอ้างว่าเป็นใคร",
        en: "Never share your {{passphrase|Passphrase}}, OTP, or verification codes with anyone, no matter who they claim to be.",
      },
      {
        th: "ใช้แอป Pi ทางการเท่านั้น และอัปเดตแอปจากสโตร์ที่เชื่อถือได้",
        en: "Use only the official Pi app, and update it from a trusted store.",
      },
      {
        th: "หากสงสัยว่าบัญชีถูกเข้าถึง ให้หยุดใช้งานลิงก์ที่ได้รับและตรวจสอบจากแอปทางการทันที",
        en: "If you suspect your account was accessed, stop using any link you received and check from the official app right away.",
      },
    ],
    quiz: [
      Q("รหัส OTP ควรแชร์กับใคร", "Who should you share your OTP with?", ["ไม่แชร์กับใคร", "แอดมินกลุ่ม", "ผู้ช่วยที่อ้างว่าเป็นทีม Pi"], ["No one", "Group admins", "Someone claiming to be Pi team"], 0),
      Q("ควรดาวน์โหลดแอป Pi จากที่ใด", "Where should you get the Pi app?", ["ไฟล์ที่ส่งมาในแชท", "สโตร์ที่เชื่อถือได้", "เว็บไซต์ไม่ทราบที่มา"], ["A file sent in chat", "A trusted store", "An unknown website"], 1),
      Q("หากสงสัยว่าบัญชีถูกเข้าถึง ควรทำอะไร", "If you suspect account access, you should:", ["กดลิงก์ที่ได้รับเพื่อแก้ไข", "ตรวจสอบจากแอปทางการ", "ส่งรหัสให้ผู้ช่วย"], ["Click the link you received", "Check from the official app", "Send codes to a helper"], 1),
    ],
  },
  {
    id: "security-3",
    category: "security",
    title: { th: "ขั้นสูง: ปกป้อง Passphrase", en: "Advanced: Protect Your Passphrase" },
    minutes: 3,
    body: [
      {
        th: "{{passphrase|Passphrase}} 24 คำคือกุญแจของกระเป๋า ผู้ที่มีคำเหล่านี้ควบคุมเหรียญของคุณได้ทั้งหมด",
        en: "Your 24-word {{passphrase|Passphrase}} is the key to your wallet. Whoever holds these words controls your coins.",
      },
      {
        th: "จดด้วยมือบนกระดาษและเก็บสำเนาในที่ปลอดภัยที่ต่างกัน อย่าถ่ายภาพ อย่าเก็บในคลาวด์ อย่าพิมพ์ลงเว็บไซต์ใดๆ",
        en: "Write it by hand on paper and keep copies in separate safe places. Do not photograph it, store it in the cloud, or type it into any website.",
      },
      {
        th: "ทีมงาน Pi จะไม่ขอ Passphrase จากคุณ ข้อความที่อ้างว่าเป็นแอดมินแล้วขอคำเหล่านี้คือมิจฉาชีพ",
        en: "The Pi team will never ask for your Passphrase. A message claiming to be an admin and asking for it is a scam.",
      },
    ],
    tags: ["official", "official", "official"],
    quiz: [
      Q("ควรเก็บ Passphrase ไว้ที่ไหน", "Where should you keep your Passphrase?", ["จดบนกระดาษในที่ปลอดภัย", "ถ่ายภาพไว้ในอัลบั้ม", "พิมพ์ลงเว็บไซต์เพื่อสำรอง"], ["Written on paper in a safe place", "A photo in your gallery", "Typed into a website as a backup"], 0),
      Q("ใครมีสิทธิ์ขอ Passphrase ของคุณ", "Who is allowed to ask for your Passphrase?", ["แอดมินที่ทักมาในแชท", "ไม่มีใครเลย", "ผู้ที่อ้างว่าจะช่วยทำ KYC"], ["An admin who messages you", "No one at all", "Someone offering KYC help"], 1),
      Q("ถ้าเห็นเว็บไซต์ขอ Passphrase คุณควรทำอย่างไร", "A website asks for your Passphrase. What do you do?", ["กรอกให้ครบ 24 คำ", "ปิดทันทีและไม่กรอก", "กรอกครึ่งเดียว"], ["Enter all 24 words", "Close it and enter nothing", "Enter half of the words"], 1),
    ],
  },
  {
    id: "security-4",
    category: "security",
    title: { th: "ขั้นสูง: ขั้นตอน KYC อย่างปลอดภัย", en: "Advanced: Safe KYC Steps" },
    minutes: 3,
    body: [
      {
        th: "ทำ KYC ภายในแอป Pi ทางการเท่านั้น และไม่มีค่าใช้จ่าย ใครเรียกเก็บเงินเพื่อ \"ช่วยผ่าน KYC\" คือมิจฉาชีพ",
        en: "Do KYC only inside the official Pi app, and it is free. Anyone charging to \"help you pass KYC\" is a scammer.",
      },
      {
        th: "เตรียมบัตรประจำตัวที่ยังไม่หมดอายุ ถ่ายในที่สว่าง ข้อมูลชัดเจน และชื่อตรงกับโปรไฟล์ Pi ของคุณ",
        en: "Prepare a valid ID, photograph it in good light with every detail readable, and make sure the name matches your Pi profile.",
      },
      {
        th: "อย่าส่งรูปบัตรหรือรูปหน้าให้ใครทางแชทหรือลิงก์ภายนอก หากสถานะค้างให้รอและตรวจสอบจากแอป Pi ทางการ",
        en: "Never send photos of your ID or face to anyone by chat or outside links. If the status is pending, wait and check in the official Pi app.",
      },
    ],
    tags: ["official", "official", "official"],
    quiz: [
      Q("KYC ที่ถูกต้องทำที่ไหน", "Where do you do KYC safely?", ["ในแอป Pi ทางการ", "ลิงก์ที่ส่งมาในแชท", "ผ่านตัวแทนที่รับจ้าง"], ["Inside the official Pi app", "A link sent in a chat", "Through a paid agent"], 0),
      Q("มีคนเรียกเก็บเงินเพื่อช่วยผ่าน KYC ควรทำอย่างไร", "Someone charges to help you pass KYC. You should:", ["จ่ายถ้าราคาไม่แพง", "ปฏิเสธ เพราะเป็นมิจฉาชีพ", "ส่งบัตรให้ก่อน"], ["Pay if it is cheap", "Decline, it is a scam", "Send your ID first"], 1),
      Q("ชื่อบนบัตรควรเป็นอย่างไร", "How should the name on your ID look?", ["ตรงกับโปรไฟล์ Pi", "ต่างจากโปรไฟล์ได้", "ไม่สำคัญ"], ["Match your Pi profile", "It can differ", "It does not matter"], 0),
    ],
  },
  {
    id: "scams-1",
    category: "scams",
    title: { th: "ผู้ขายปลอมและคำสัญญาลวง", en: "Fake Sellers & False Promises" },
    minutes: 2,
    body: [
      {
        th: "สัญญาณอันตราย: ทักมาก่อน เร่งให้โอนเงินก่อน สัญญาว่าได้กำไรแน่นอน หรือบอกว่าจะเพิ่ม Pi ให้เป็นสองเท่า",
        en: "Red flags: they message you first, push you to pay first, promise guaranteed profit, or say they will double your Pi.",
      },
      {
        th: "ทีมงานจริงจะไม่ทักแชทส่วนตัวเพื่อขอเงินหรือขอข้อมูลลับ",
        en: "Real staff will not DM you to ask for money or secrets.",
      },
      {
        th: "ก่อนทำธุรกรรมใด ให้หยุด คิด และตรวจสอบจากแหล่งทางการ ถ้าเสียไปแล้วกู้คืนได้ยาก",
        en: "Before any transaction, stop, think, and verify with official sources. Lost funds are hard to recover.",
      },
    ],
    quiz: [
      Q("ข้อใดเป็นสัญญาณอันตราย", "Which is a red flag?", ["ให้ข้อมูลจากแหล่งทางการ", "สัญญาว่าเพิ่ม Pi เป็นสองเท่า", "แนะนำให้ตรวจสอบเอง"], ["Pointing to official info", "Promising to double your Pi", "Telling you to verify yourself"], 1),
      Q("ผู้ขายให้โอนเงินก่อนแล้วจะส่งให้ทีหลัง คุณควร", "A seller says pay first, deliver later. You should:", ["โอนเพราะราคาดี", "หยุดและไม่โอน", "โอนครึ่งหนึ่ง"], ["Pay, the price is good", "Stop and do not pay", "Pay half"], 1),
      Q("เสียเงินไปแล้วมักเป็นอย่างไร", "Once money is lost, it is usually:", ["ได้คืนอัตโนมัติ", "กู้คืนได้ยาก", "คืนภายใน 24 ชั่วโมง"], ["Refunded automatically", "Hard to recover", "Returned within 24 hours"], 1),
    ],
  },
  {
    id: "scams-2",
    category: "scams",
    title: { th: "ลิงก์ปลอมและฟิชชิง", en: "Fake Links & Phishing" },
    minutes: 3,
    body: [
      {
        th: "ลิงก์ปลอมมักสะกดคล้ายของจริง เช่น เติมหรือสลับตัวอักษร ให้ดูชื่อโดเมนทั้งหมดก่อนกดทุกครั้ง",
        en: "Fake links often look like the real thing, with extra or swapped letters. Read the full domain before every tap.",
      },
      {
        th: "ไม่มีเว็บไหนที่ถูกต้องจะขอ {{passphrase|Passphrase}} ของคุณ แม้จะทำหน้าตาเหมือนแอป Pi",
        en: "No legitimate site will ask for your {{passphrase|Passphrase}}, even if it looks like the Pi app.",
      },
      {
        th: "ข้อความที่เร่งว่า 'บัญชีจะถูกปิดใน 1 ชั่วโมง' คือเทคนิคกดดันของมิจฉาชีพ",
        en: "Messages that rush you, like 'your account closes in 1 hour', are a scammer pressure tactic.",
      },
    ],
    quiz: [
      Q("ก่อนกดลิงก์ควรทำอะไร", "Before tapping a link you should:", ["ตรวจชื่อโดเมนทั้งหมด", "กดทันทีถ้าเร่งด่วน", "ส่งต่อให้เพื่อน"], ["Check the full domain", "Tap at once if urgent", "Forward it to friends"], 0),
      Q("เว็บที่ขอ Passphrase คือ", "A site that asks for your Passphrase is:", ["เว็บทางการ", "มิจฉาชีพ", "ระบบสำรอง"], ["Official", "A scam", "A backup system"], 1),
      Q("ข้อความ 'ปิดบัญชีใน 1 ชั่วโมง' คือ", "'Account closes in 1 hour' is:", ["เทคนิคกดดัน", "การแจ้งเตือนจริงเสมอ", "ข้อมูลทางการ"], ["A pressure tactic", "Always a real notice", "Official info"], 0),
    ],
  },
  {
    id: "mainnet-1",
    category: "mainnet",
    title: { th: "Mainnet คืออะไร", en: "What is Mainnet?" },
    minutes: 3,
    body: [
      {
        th: "{{mainnet|Mainnet}} คือช่วงที่เครือข่าย Pi เชื่อมต่อกับโลกภายนอกมากขึ้น ต่างจากช่วงปิดก่อนหน้านี้",
        en: "{{mainnet|Mainnet}} is the phase where the Pi network connects more openly to the outside world, unlike the earlier closed phase.",
      },
      {
        th: "การย้ายเข้า Mainnet ({{migration|Migration}}) มักต้องผ่าน KYC ก่อน ตรวจสอบเงื่อนไขล่าสุดในแอปทางการ",
        en: "Moving to Mainnet ({{migration|Migration}}) generally requires passing KYC first. Check the latest conditions in the official app.",
      },
      {
        th: "{{node|Node}} คือคอมพิวเตอร์ที่ช่วยดูแลเครือข่าย ผู้ใช้ทั่วไปไม่จำเป็นต้องรัน Node เพื่อใช้งาน Pi",
        en: "A {{node|Node}} is a computer that helps run the network. Regular users do not need to run one to use Pi.",
      },
    ],
    quiz: [
      Q("โดยทั่วไปการย้ายเข้า Mainnet ต้องผ่านอะไรก่อน", "Moving to Mainnet generally requires first passing:", ["KYC", "การโหวต", "การจ่ายค่าธรรมเนียม"], ["KYC", "A vote", "A fee"], 0),
      Q("Node คืออะไร", "What is a Node?", ["คอมพิวเตอร์ที่ช่วยดูแลเครือข่าย", "เหรียญชนิดหนึ่ง", "รหัสเชิญ"], ["A computer that helps run the network", "A type of coin", "An invite code"], 0),
      Q("ผู้ใช้ทั่วไปต้องรัน Node หรือไม่", "Must regular users run a Node?", ["ต้อง", "ไม่ต้อง", "ต้องในวันจันทร์"], ["Yes", "No", "On Mondays"], 1),
    ],
  },
  {
    id: "mainnet-2",
    category: "mainnet",
    title: { th: "แอป Pi และ Pi Browser", en: "Pi Apps & Pi Browser" },
    minutes: 2,
    body: [
      {
        th: "แอปในระบบนิเวศ Pi เปิดผ่าน Pi Browser และอาจขอสิทธิ์เข้าถึงข้อมูลโปรไฟล์ของคุณ",
        en: "Apps in the Pi ecosystem open through Pi Browser and may ask permission to read your profile information.",
      },
      {
        th: "อ่านสิทธิ์ที่แอปขอก่อนกดอนุญาตทุกครั้ง และอนุญาตเฉพาะที่จำเป็น",
        en: "Read the permissions an app requests before allowing, and grant only what is needed.",
      },
      {
        th: "ไม่มีแอปใดควรขอ {{passphrase|Passphrase}} ของคุณ หากมี ให้ปิดและรายงานทันที",
        en: "No app should ever ask for your {{passphrase|Passphrase}}. If one does, close it and report it right away.",
      },
    ],
    quiz: [
      Q("แอป Pi เปิดผ่านอะไร", "Pi apps open through:", ["Pi Browser", "อีเมล", "SMS"], ["Pi Browser", "Email", "SMS"], 0),
      Q("ก่อนกดอนุญาตสิทธิ์ ควรทำอะไร", "Before granting permissions you should:", ["อ่านสิทธิ์ที่ขอ", "อนุญาตทั้งหมดทันที", "ปิดมือถือ"], ["Read what is requested", "Allow everything", "Turn off the phone"], 0),
      Q("แอปที่ขอ Passphrase ควรทำอย่างไร", "An app asking for your Passphrase should be:", ["ปิดและรายงาน", "ให้เฉพาะบางคำ", "ให้ถ้าแอปดูน่าเชื่อถือ"], ["Closed and reported", "Given some words", "Trusted if it looks good"], 0),
    ],
  },
  {
    id: "good-1",
    category: "goodpioneer",
    title: { th: "บัญชี Pioneer ที่ดี", en: "A Good Pioneer Account" },
    minutes: 3,
    tags: ["official", "official", "official", "opinion"],
    body: [
      {
        th: "ใช้ชื่อจริงตามบัตรประจำตัวในโปรไฟล์ Pi เพราะ {{kyc|KYC}} จะตรวจว่าชื่อตรงกับเอกสาร ชื่อเล่นหรือชื่อปลอมอาจทำให้ติดปัญหาภายหลัง",
        en: "Use your real name as shown on your ID. {{kyc|KYC}} checks that your profile name matches your document, so a nickname or fake name can block you later.",
      },
      {
        th: "1 คนมี 1 บัญชีเท่านั้น บัญชีซ้ำหรือใช้ร่วมกันผิดกฎและอาจถูกลบ",
        en: "One person, one account. Extra or shared accounts break the rules and can be removed.",
      },
      {
        th: "ทำ {{kyc|KYC}} ในแอป Pi ที่เมนู Mainnet/KYC แล้วทำตาม Mainnet Checklist ในแอป และเปิดการยืนยันตัวตนสองขั้นตอน (2FA) เมื่อแอปมีให้ใช้",
        en: "Complete {{kyc|KYC}} in the Pi app under Mainnet/KYC, work through the Mainnet Checklist in the app, and turn on two-factor authentication (2FA) where the app offers it.",
      },
      {
        th: "ขุดทุกวัน กดปุ่มหนึ่งครั้งต่อรอบ 24 ชั่วโมงเพื่อให้กิจกรรมของคุณสม่ำเสมอ",
        en: "Mine every day. Tap the button once per 24-hour session so your activity stays steady.",
      },
    ],
    quiz: [
      Q("โปรไฟล์ Pi ควรใช้ชื่อแบบใด", "Which name should your Pi profile use?", ["ชื่อเล่น", "ชื่อจริงตามบัตรประจำตัว", "ชื่ออะไรก็ได้"], ["A nickname", "Your real name as on your ID", "Any name"], 1),
      Q("1 คนมีบัญชี Pi ได้กี่บัญชี", "How many Pi accounts may one person have?", ["1 บัญชี", "2 บัญชี", "เท่าจำนวนเพื่อนที่เชิญ"], ["One", "Two", "As many as friends invited"], 0),
      Q("ควรทำ Mainnet Checklist และเปิด 2FA ที่ไหน", "Where do you work through the Mainnet Checklist and turn on 2FA?", ["ในแอป Pi ทางการ", "ลิงก์ที่ส่งมาในแชท", "เว็บไซต์ของบุคคลที่สาม"], ["In the official Pi app", "A link sent in chat", "A third-party website"], 0),
    ],
  },
  {
    id: "good-2",
    category: "goodpioneer",
    title: { th: "ความปลอดภัยของ Pioneer", en: "A Good Pioneer Stays Secure" },
    minutes: 2,
    tags: ["official", "official", "official"],
    body: [
      {
        th: "{{passphrase|Passphrase}} ใช้ได้ที่เดียวคือใน Pi Wallet ของคุณเอง ห้ามพิมพ์ลงในแชท ฟอร์ม เว็บไซต์ หรือแอปใดที่อ้างว่าจะช่วยคุณ",
        en: "Your {{passphrase|Passphrase}} belongs in one place only: your own Pi Wallet. Never type it into a chat, form, website, or any app that claims to help you.",
      },
      {
        th: "KYC และ {{migration|Migration}} ไม่มีค่าใช้จ่าย ไม่มีใครอนุมัติหรือเร่งให้ได้ด้วยการจ่ายเงิน ห้ามจ่ายเงินให้ใครที่อ้างว่าช่วยได้",
        en: "KYC and {{migration|Migration}} are free. Nobody can approve or speed them up for a fee, so never pay anyone offering help.",
      },
      {
        th: "ใช้ช่องทางทางการเท่านั้น คือแอป Pi, minepi.com และศูนย์ความปลอดภัยที่ minepi.com/safety-center ข้อความส่วนตัวและลิงก์จากคนแปลกหน้าให้ถือว่ายังไม่ได้รับการยืนยัน",
        en: "Use official channels only: the Pi app, minepi.com and the Safety Center at minepi.com/safety-center. Treat private messages and links from strangers as unverified.",
      },
    ],
    quiz: [
      Q("ควรกรอก Passphrase ที่ไหน", "Where should you enter your Passphrase?", ["เฉพาะใน Pi Wallet ของคุณเอง", "เว็บที่บอกว่ากู้คืนให้ได้", "ส่งให้ผู้ช่วยในแชท"], ["Only in your own Pi Wallet", "A site that offers recovery", "To a helper in chat"], 0),
      Q("มีคนเสนอเร่ง Migration ให้โดยคิดเงิน คุณควร", "Someone offers to speed up your Migration for a fee. You should:", ["จ่ายจำนวนน้อยก่อน", "ปฏิเสธและรายงาน", "ให้ Passphrase แลกกัน"], ["Pay a small amount first", "Refuse and report it", "Trade your Passphrase"], 1),
      Q("ข้อใดคือช่องทางทางการ", "Which is an official channel?", ["ข้อความส่วนตัวจาก 'ฝ่ายสนับสนุน Pi'", "แอป Pi และ minepi.com", "โพสต์ที่ส่งต่อในกลุ่ม"], ["A private DM from 'Pi support'", "The Pi app and minepi.com", "A forwarded group post"], 1),
    ],
  },
  {
    id: "good-3",
    category: "goodpioneer",
    title: { th: "ความเชื่อผิด vs ข้อเท็จจริง", en: "Myths vs Facts" },
    minutes: 3,
    tags: ["official", "official", "official", "opinion"],
    body: [
      {
        th: "ความเชื่อผิด: Smart Contracts บน Pi ใช้งานเต็มรูปแบบแล้ว ข้อเท็จจริง: ยังไม่เปิดใช้เต็มรูปแบบ ติดตามประกาศทางการเพื่อดูสถานะ",
        en: "Myth: Pi Smart Contracts are fully live. Fact: they are not fully live yet. Follow official announcements for their status.",
      },
      {
        th: "ความเชื่อผิด: {{gcv|GCV}} คือราคาที่ Core Team กำหนด ข้อเท็จจริง: GCV เป็นแนวคิดจากชุมชน ไม่ใช่ราคาที่ Core Team กำหนดหรือรับรอง",
        en: "Myth: {{gcv|GCV}} is the Core Team's price for Pi. Fact: GCV is a community idea, not a price set or promised by the Core Team.",
      },
      {
        th: "ความเชื่อผิด: โทเคน {{iou|IOU}} คือ Pi จริง ข้อเท็จจริง: IOU ที่ซื้อขายนอกแอป Pi ไม่ใช่ Pi จริง",
        en: "Myth: an {{iou|IOU}} token is real Pi. Fact: IOU tokens traded outside the Pi app are not real Pi.",
      },
      {
        th: "ความเชื่อผิด: มีใครกำหนดราคา Pi ได้ ข้อเท็จจริง: ราคามาจากตลาด ไม่ใช่บุคคลหรือกลุ่มใด PiFix ไม่ทำนายราคา",
        en: "Myth: someone can fix Pi's price. Fact: the market sets prices, not any person or group. PiFix does not predict prices.",
      },
    ],
    quiz: [
      Q("ข้อใดจริงเกี่ยวกับ Smart Contracts บน Pi", "Which is true about Smart Contracts on Pi?", ["ใช้งานเต็มรูปแบบแล้ว", "ยังไม่เปิดใช้เต็มรูปแบบ", "มีตัวแทนขายให้"], ["Fully live for everyone", "Not fully live yet", "Agents sell them"], 1),
      Q("GCV คืออะไร", "What is GCV?", ["ราคาที่ Core Team กำหนด", "แนวคิดจากชุมชน ไม่ใช่ราคาของ Core Team", "ราคาที่รับประกัน"], ["A price set by the Core Team", "A community idea, not a Core Team price", "A guaranteed price"], 1),
      Q("โทเคน IOU คือ", "An IOU token is:", ["Pi จริง", "ไม่ใช่ Pi จริง", "เหมือน Pi บน Mainnet"], ["Real Pi", "Not real Pi", "The same as Mainnet Pi"], 1),
    ],
  },
  {
    id: "good-4",
    category: "goodpioneer",
    title: { th: "ชุมชน Pioneer ที่ดี", en: "A Good Pioneer Community" },
    minutes: 2,
    tags: ["community", "community", "opinion"],
    body: [
      {
        th: "แชร์ข้อมูลพร้อมแหล่งที่มา ใส่ลิงก์แอป Pi, minepi.com หรือบล็อก Pi และบอกให้ชัดเมื่อเป็นความเห็นส่วนตัว",
        en: "Share information with a source. Link to the Pi app, minepi.com or the Pi blog, and say clearly when it is your own opinion.",
      },
      {
        th: "เตือนผู้อื่นเมื่อเห็นการหลอกลวง ลิงก์ปลอม หรือคำขอ {{passphrase|Passphrase}} อย่าส่งต่อเหมือนเป็นข่าว",
        en: "Warn others when you see a scam, a fake link, or a request for a {{passphrase|Passphrase}}. Do not forward it as news.",
      },
      {
        th: "ห้ามชวนลงทุนหรือสัญญาผลตอบแทน Pioneer ที่ดีช่วยให้คนเรียนรู้ ไม่ใช่กดดันให้ใครซื้อหรือขาย",
        en: "Do not pitch investments or promise returns. Good Pioneers help people learn; they do not push anyone to buy or sell.",
      },
    ],
    quiz: [
      Q("วิธีแชร์ข่าวที่ดีคือ", "The best way to share news is:", ["แนบแหล่งที่มาทางการ", "ส่งต่อโดยไม่ตรวจสอบ", "แคปข่าวลือส่งต่อ"], ["With an official source link", "Forward it unchecked", "Screenshot rumors"], 0),
      Q("เห็นข้อความขอ Passphrase ควรทำอย่างไร", "You see a message asking for a Passphrase. You should:", ["เตือนผู้อื่นและรายงาน", "เมินเฉย", "ตอบไปบางคำ"], ["Warn others and report it", "Ignore it", "Reply with a few words"], 0),
      Q("Pioneer ที่ดีไม่ควรทำอะไร", "A good Pioneer should not:", ["สัญญาผลตอบแทนหรือชวนลงทุน", "แนบลิงก์ทางการ", "เตือนเรื่องมิจฉาชีพ"], ["Promise returns or pitch investments", "Link to official sources", "Warn about scams"], 0),
    ],
  },
]

export interface GlossaryTerm {
  id: string
  term: Bilingual
  definition: Bilingual
}

export const GLOSSARY: GlossaryTerm[] = [
  { id: "pioneer", term: { th: "Pioneer (ผู้บุกเบิก)", en: "Pioneer" }, definition: { th: "ผู้ใช้ที่เข้าร่วมและใช้งานเครือข่าย Pi Network", en: "A person who joins and uses the Pi Network." } },
  { id: "node", term: { th: "Node (โหนด)", en: "Node" }, definition: { th: "คอมพิวเตอร์ที่รันซอฟต์แวร์ของเครือข่ายเพื่อช่วยรักษาความปลอดภัยและความเสถียร", en: "A computer running network software that helps keep the network secure and stable." } },
  { id: "kyc", term: { th: "KYC (ยืนยันตัวตน)", en: "KYC" }, definition: { th: "กระบวนการยืนยันว่าคุณเป็นบุคคลจริง โดยใช้เอกสารประจำตัวและเซลฟี่ในแอป Pi", en: "A process confirming you are a real person, using an ID and a selfie inside the Pi app." } },
  { id: "lockup", term: { th: "Lockup (ล็อกเหรียญ)", en: "Lockup" }, definition: { th: "การล็อก Pi ไว้ตามระยะเวลาที่เลือก ตรวจสอบกฎและผลประโยชน์ปัจจุบันในแอปทางการ", en: "Locking some Pi for a chosen period. Check current rules and benefits in the official app." } },
  { id: "mainnet", term: { th: "Mainnet (เมนเน็ต)", en: "Mainnet" }, definition: { th: "ช่วงที่เครือข่ายเชื่อมต่อกับภายนอกมากขึ้น ต่างจากช่วงปิดก่อนหน้า", en: "The phase where the network connects more openly to the outside, unlike the earlier closed phase." } },
  { id: "passphrase", term: { th: "Passphrase (วลีลับ)", en: "Passphrase" }, definition: { th: "วลี 24 คำที่เป็นกุญแจเดียวของกระเป๋า ห้ามแชร์ให้ใครและกู้คืนให้ไม่ได้หากสูญหาย", en: "The 24-word phrase that is the only key to your wallet. Never share it; it cannot be recovered if lost." } },
  { id: "referral", term: { th: "Referral (ทีมแนะนำ)", en: "Referral" }, definition: { th: "คนที่คุณเชิญเข้าร่วมโดยใช้โค้ดของคุณ", en: "People you invite to join using your code." } },
  { id: "migration", term: { th: "Migration (การย้าย)", en: "Migration" }, definition: { th: "การย้ายยอดของคุณเข้าสู่ Mainnet ซึ่งโดยทั่วไปต้องผ่าน KYC ก่อน", en: "Moving your balance to Mainnet, which generally requires passing KYC first." } },
  { id: "gcv", term: { th: "GCV", en: "GCV" }, definition: { th: "แนวคิดจากชุมชนเรื่องมูลค่าฉันทามติ ไม่ใช่ราคาที่ Core Team กำหนดหรือรับรอง", en: "A community idea about a consensus value. It is not a price set or promised by the Core Team." } },
  { id: "iou", term: { th: "IOU", en: "IOU" }, definition: { th: "โทเคนที่ซื้อขายนอกแอป Pi ซึ่งไม่ใช่ Pi จริง", en: "A token traded outside the Pi app. It is not real Pi." } },
  { id: "pi", term: { th: "Pi", en: "Pi" }, definition: { th: "สกุลเงินดิจิทัลของเครือข่าย Pi Network", en: "The digital currency of the Pi Network." } },
  { id: "wallet", term: { th: "Wallet (กระเป๋า)", en: "Wallet" }, definition: { th: "ที่เก็บ Pi ของคุณในแอป Pi ปกป้องด้วย Passphrase ของคุณ", en: "Where your Pi is held in the Pi app, protected by your Passphrase." } },
  { id: "testnet", term: { th: "Testnet (เทสต์เน็ต)", en: "Testnet" }, definition: { th: "เครือข่ายทดลองสำหรับทดสอบ แยกจาก Mainnet", en: "A test network for trying things out, separate from Mainnet." } },
  { id: "pibrowser", term: { th: "Pi Browser", en: "Pi Browser" }, definition: { th: "เบราว์เซอร์ทางการของ Pi สำหรับเปิดแอปที่ทำงานกับ Pi", en: "Pi's official browser for opening apps that work with Pi." } },
  { id: "pisdk", term: { th: "Pi SDK", en: "Pi SDK" }, definition: { th: "ชุดเครื่องมือสำหรับนักพัฒนา เพื่อให้แอปเชื่อมต่อกับ Pi Network", en: "A developer toolkit that lets apps connect to the Pi Network." } },
  { id: "appstudio", term: { th: "App Studio", en: "App Studio" }, definition: { th: "เครื่องมือของ Pi ที่นักพัฒนาใช้สร้างและทดลองแอปของตน", en: "A Pi tool where developers build and try out their apps." } },
  { id: "blockexplorer", term: { th: "Block Explorer", en: "Block Explorer" }, definition: { th: "เว็บไซต์สำหรับดูธุรกรรมและบล็อกบนบล็อกเชน", en: "A site for viewing transactions and blocks on a blockchain." } },
  { id: "u2a", term: { th: "U2A (User-to-App)", en: "U2A (User-to-App)" }, definition: { th: "การชำระเงินจากผู้ใช้ไปยังแอป", en: "A payment sent from a user to an app." } },
  { id: "a2u", term: { th: "A2U (App-to-User)", en: "A2U (App-to-User)" }, definition: { th: "การชำระเงินจากแอปไปยังผู้ใช้", en: "A payment sent from an app to a user." } },
]

export interface Badge {
  id: "newbie" | "guardian" | "builder"
  name: Bilingual
  description: Bilingual
}

export const BADGES: Badge[] = [
  { id: "newbie", name: { th: "Pi Newbie", en: "Pi Newbie" }, description: { th: "ผ่านแบบทดสอบบทเรียนแรก", en: "Pass your first lesson quiz" } },
  { id: "guardian", name: { th: "Security Guardian", en: "Security Guardian" }, description: { th: "ผ่านทุกบทในหมวดความปลอดภัยและมิจฉาชีพ หรือบทความปลอดภัยของ Pioneer ที่ดี", en: "Pass every Security and Scams lesson, or the Good Pioneer security lesson" } },
  { id: "builder", name: { th: "Community Builder", en: "Community Builder" }, description: { th: "ผ่านหมวดขุดและแนะนำเพื่อน และเยี่ยมชมมุมชุมชน หรือบทชุมชนของ Pioneer ที่ดี", en: "Pass Mining & Referral and visit Community Corner, or the Good Pioneer community lesson" } },
]

export interface Tip {
  th: string
  en: string
}

export const DAILY_TIPS: Tip[] = [
  { th: "จด Passphrase 24 คำลงกระดาษ เก็บในที่ปลอดภัย และไม่ถ่ายภาพไว้", en: "Write your 24-word Passphrase on paper, keep it safe, and never photograph it." },
  { th: "กดเริ่มขุดทุก 24 ชั่วโมงเพื่อให้เซสชันต่อเนื่อง", en: "Start mining every 24 hours to keep your sessions continuous." },
  { th: "ก่อนกดลิงก์ ตรวจชื่อโดเมนทั้งหมดว่าสะกดถูกต้อง", en: "Before tapping a link, check the full domain is spelled correctly." },
  { th: "ไม่มีใครต้องเก็บเงินเพื่อช่วยให้คุณผ่าน KYC", en: "Nobody needs payment to help you pass KYC." },
  { th: "ชื่อในเอกสาร KYC ต้องตรงกับชื่อโปรไฟล์ Pi", en: "The name on your KYC document must match your Pi profile name." },
  { th: "เชิญเฉพาะคนที่รู้จักจริง และแนะนำเรื่องความปลอดภัยให้เขาด้วย", en: "Invite only people you know, and share safety basics with them." },
  { th: "รหัส OTP ไม่ใช่สิ่งที่ต้องบอกใคร แม้เขาจะอ้างว่าเป็นทีมงาน", en: "Never tell anyone your OTP, even if they claim to be staff." },
  { th: "ถ่ายภาพเอกสาร KYC ในที่สว่าง ให้เห็นตัวอักษรชัดทุกบรรทัด", en: "Photograph your KYC document in good light so every line is readable." },
  { th: "ตรวจสอบข่าวสารจากแอป Pi ทางการก่อนเชื่อข้อความที่แชร์ต่อกัน", en: "Check the official Pi app before believing forwarded messages." },
  { th: "ข้อความที่เร่งให้ตัดสินใจทันทีมักเป็นกลลวง ให้หยุดและตรวจสอบก่อน", en: "Messages that rush you are often tricks. Pause and verify first." },
]

export interface ScamFlag {
  id: string
  critical?: boolean
  text: Bilingual
}

export const SCAM_FLAGS: ScamFlag[] = [
  { id: "passphrase", critical: true, text: { th: "มีคนขอ Passphrase 24 คำของคุณ", en: "Anyone asking for your 24-word Passphrase" } },
  { id: "dm", text: { th: "ข้อความส่วนตัวจากฝ่ายสนับสนุนปลอม", en: "Fake support DMs" } },
  { id: "reward", text: { th: "ลิงก์เร่งด่วน \"รับรางวัล\"", en: "Urgent \"claim reward\" links" } },
  { id: "kyc", text: { th: "เว็บไซต์ KYC ที่ไม่เป็นทางการ", en: "Unofficial KYC sites" } },
  { id: "upgrade", text: { th: "หน้าอัปเกรดกระเป๋าปลอม", en: "Fake wallet-upgrade pages" } },
  { id: "returns", text: { th: "การรับประกันผลตอบแทน", en: "Guaranteed returns" } },
  { id: "sendfirst", text: { th: "กดดันให้ส่ง Pi ก่อน", en: "Pressure to send Pi first" } },
]

export const SCAM_ACTIONS: Bilingual[] = [
  { th: "ห้ามแชร์ Passphrase", en: "Never share Passphrase" },
  { th: "ตรวจสอบลิงก์", en: "Verify links" },
  { th: "ใช้แอปทางการ", en: "Use official apps" },
  { th: "รายงานมิจฉาชีพ", en: "Report scams" },
]

export interface ScamQuizQuestion {
  question: Bilingual
  options: Bilingual[]
  answer: number
  explanation: Bilingual
}

export const SCAM_QUIZ: ScamQuizQuestion[] = [
  {
    question: {
      th: "ผู้ใช้ที่อ้างว่าเป็นฝ่ายสนับสนุนทักข้อความส่วนตัวมาขอ Passphrase 24 คำของคุณ ควรทำอย่างไร",
      en: "Someone claiming to be support DMs you and asks for your 24-word Passphrase. What should you do?",
    },
    options: [
      { th: "ส่งให้เพื่อยืนยันตัวตน", en: "Send it to verify yourself" },
      { th: "ห้ามแชร์ นี่คือสัญญาณอันตราย", en: "Never share it; this is a red flag" },
      { th: "ส่งให้แค่บางส่วน", en: "Send only part of it" },
    ],
    answer: 1,
    explanation: {
      th: "ห้ามแชร์ Passphrase ใครก็ตามที่ขอ Passphrase ของคุณคือสัญญาณอันตราย และข้อความส่วนตัวจากฝ่ายสนับสนุนปลอมก็เป็นอีกสัญญาณหนึ่ง",
      en: "Never share your Passphrase. Anyone asking for it is a red flag, and fake support DMs are another.",
    },
  },
  {
    question: {
      th: "ข้อความเร่งให้คุณกดลิงก์ \"รับรางวัล\" ทันที คุณควรทำอะไรเป็นอย่างแรก",
      en: "A message urges you to tap a \"claim reward\" link right now. What is the best first step?",
    },
    options: [
      { th: "กดทันทีก่อนหมดเวลา", en: "Tap it right away before time runs out" },
      { th: "ตรวจสอบลิงก์และใช้แอปทางการ", en: "Verify the link and use official apps" },
      { th: "เพิ่มความเร็วด้วยการส่งต่อให้เพื่อน", en: "Forward it to friends" },
    ],
    answer: 1,
    explanation: {
      th: "ลิงก์เร่งด่วน \"รับรางวัล\" เป็นสัญญาณอันตราย ให้ตรวจสอบลิงก์และใช้แอปทางการแทน",
      en: "Urgent \"claim reward\" links are a red flag. Verify links and use official apps instead.",
    },
  },
  {
    question: {
      th: "ผู้ขายรับประกันผลตอบแทนและให้คุณส่ง Pi ก่อน ข้อใดถูกต้อง",
      en: "A seller guarantees returns and asks you to send Pi first. Which is correct?",
    },
    options: [
      { th: "ปลอดภัย เพราะมีการรับประกัน", en: "It is safe because there is a guarantee" },
      { th: "เป็นสัญญาณอันตราย ทั้งการรับประกันผลตอบแทนและการกดดันให้ส่ง Pi ก่อน", en: "Both guaranteed returns and pressure to send Pi first are red flags" },
      { th: "ส่งได้ถ้าเป็นจำนวนน้อย", en: "It is fine if the amount is small" },
    ],
    answer: 1,
    explanation: {
      th: "การรับประกันผลตอบแทนและการกดดันให้ส่ง Pi ก่อนเป็นสัญญาณอันตราย ให้รายงานมิจฉาชีพ",
      en: "Guaranteed returns and pressure to send Pi first are both red flags. Report scams.",
    },
  },
]

export const COMMUNITY_LINKS: { label: Bilingual; href: string; note: Bilingual }[] = [
  { label: { th: "เว็บไซต์ทางการ Pi", en: "Official Pi website" }, href: "https://minepi.com", note: { th: "ข้อมูลหลักและดาวน์โหลดแอป", en: "Main info and app download" } },
  { label: { th: "บล็อก Pi", en: "Pi Blog" }, href: "https://minepi.com/blog", note: { th: "ประกาศและข่าวจากทีมงาน", en: "Announcements from the team" } },
  { label: { th: "Whitepaper", en: "Whitepaper" }, href: "https://minepi.com/white-paper", note: { th: "แนวคิดและเป้าหมายของโครงการ", en: "The project's ideas and goals" } },
]

export const PIONEER_TIPS: Bilingual[] = [
  { th: "ช่วยเพื่อนใหม่ตั้งค่า Passphrase อย่างปลอดภัย แต่อย่าขอดูของเขา", en: "Help new friends set up their Passphrase safely, but never ask to see theirs." },
  { th: "แชร์เฉพาะข่าวที่ตรวจสอบจากแหล่งทางการแล้ว", en: "Share only news you have verified from official sources." },
  { th: "เตือนคนใกล้ตัวเมื่อเห็นข้อความหลอกลวง", en: "Warn people close to you when you see a scam message." },
  { th: "ตอบด้วยความสุภาพ ทุกคนเคยเป็นมือใหม่", en: "Be kind when answering questions. Everyone was a beginner once." },
]

export interface LessonMeta {
  tag: SourceTag
  sourceUrl: string
}

const LESSON_META: Record<string, LessonMeta> = {
  "basics-1": { tag: "official", sourceUrl: "https://minepi.com" },
  "basics-2": { tag: "official", sourceUrl: "https://minepi.com/safety-center" },
  "mining-1": { tag: "official", sourceUrl: "https://minepi.com/faq" },
  "mining-2": { tag: "community", sourceUrl: "https://minepi.com/faq" },
  "security-1": { tag: "official", sourceUrl: "https://minepi.com/faq" },
  "security-2": { tag: "official", sourceUrl: "https://minepi.com/safety-center" },
  "security-3": { tag: "official", sourceUrl: "https://minepi.com/safety-center" },
  "security-4": { tag: "official", sourceUrl: "https://minepi.com/faq" },
  "scams-1": { tag: "opinion", sourceUrl: "https://minepi.com/safety-center" },
  "scams-2": { tag: "official", sourceUrl: "https://minepi.com/safety-center" },
  "mainnet-1": { tag: "official", sourceUrl: "https://minepi.com/white-paper" },
  "mainnet-2": { tag: "official", sourceUrl: "https://minepi.com/blog" },
  "good-1": { tag: "official", sourceUrl: "https://minepi.com/faq" },
  "good-2": { tag: "official", sourceUrl: "https://minepi.com/safety-center" },
  "good-3": { tag: "official", sourceUrl: "https://minepi.com/blog" },
  "good-4": { tag: "community", sourceUrl: "https://minepi.com/blog" },
}

export function getLessonMeta(id: string): LessonMeta {
  return LESSON_META[id] ?? { tag: "official", sourceUrl: "https://minepi.com" }
}

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id)
}

export function getTodaysTip(date: Date = new Date()): Tip {
  const dayNumber = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000)
  return DAILY_TIPS[dayNumber % DAILY_TIPS.length]
}
