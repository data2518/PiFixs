import type { Lesson, QuizQuestion, Bilingual } from "@/lib/learn-content"
import type { ExperienceLevel } from "@/lib/profile-store"

interface AdvancedLesson {
  extra: Bilingual[]
  quiz: QuizQuestion[]
}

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

const P = (th: string, en: string): Bilingual => ({ th, en })

// Advanced readers get extra detail appended to each lesson and a harder, scenario-based quiz.
const ADVANCED: Record<string, AdvancedLesson> = {
  "basics-1": {
    extra: [
      P(
        "ข้อควรระวัง: โครงการนี้ยังพัฒนาอยู่ ฟีเจอร์และเงื่อนไขอาจเปลี่ยน ดังนั้นอย่าตัดสินใจทางการเงินจากข่าวลือหรือแหล่งที่ไม่ใช่ทางการ",
        "Caveat: the project is still evolving, so features and conditions can change. Never make financial decisions based on rumors or unofficial sources.",
      ),
      P(
        "แนวทางตรวจสอบ: เทียบข้อมูลกับ minepi.com และประกาศในแอป ถ้าข้อมูลไม่มีแหล่งที่มาทางการ ให้ถือว่ายังไม่ได้รับการยืนยัน",
        "Verification habit: cross-check claims against minepi.com and in-app announcements. If a claim has no official source, treat it as unconfirmed.",
      ),
    ],
    quiz: [
      Q("คุณเห็นโพสต์อ้างว่ามีฟีเจอร์ใหม่ที่ไม่มีลิงก์ทางการ ควรทำอย่างไร", "A post claims a new feature but has no official link. What should you do?", ["เชื่อไว้ก่อนเพราะมีคนแชร์เยอะ", "ถือว่ายังไม่ยืนยันและตรวจสอบกับ minepi.com", "ส่งต่อให้ทีมของคุณทันที"], ["Believe it because many people shared it", "Treat it as unconfirmed and check minepi.com", "Forward it to your team at once"], 1),
      Q("ทำไมจึงไม่ควรตัดสินใจทางการเงินจากข่าวลือเรื่อง Pi", "Why should you avoid financial decisions based on Pi rumors?", ["เพราะเงื่อนไขและฟีเจอร์ยังเปลี่ยนได้ และข่าวลือไม่มีแหล่งทางการ", "เพราะ Pi ห้ามใช้เงิน", "เพราะข่าวลือมักถูกต้องเสมอ"], ["Conditions can still change and rumors lack official sources", "Because Pi bans spending", "Because rumors are always right"], 0),
      Q("ข้อใดเป็นหลักฐานที่ดีที่สุดสำหรับข้อมูลเกี่ยวกับกฎของ Pi", "Which is the strongest evidence for a claim about Pi rules?", ["ภาพแคปหน้าจอจากแชทกลุ่ม", "ประกาศในแอปหรือ minepi.com", "วิดีโอสรุปจากช่องที่ไม่ทราบที่มา"], ["A screenshot from a group chat", "An in-app notice or minepi.com", "A summary video from an unknown channel"], 1),
    ],
  },
  "basics-2": {
    extra: [
      P(
        "Passphrase คือ secret key ที่ใช้อนุมานสิทธิ์ควบคุมกระเป๋า ไม่มีการรีเซ็ตแบบรหัสผ่านทั่วไป เพราะไม่มีเซิร์ฟเวอร์กลางเก็บสำเนาให้กู้",
        "The Passphrase is the secret key that proves control of the wallet. There is no password-style reset, because no central server holds a copy to recover.",
      ),
      P(
        "ข้อควรระวัง: การเก็บสำเนาในคลาวด์ ภาพถ่าย หรือโน้ตในมือถือเพิ่มช่องโหว่ ถ้าต้องมีสำเนา ให้เป็นกระดาษแยกที่เก็บในที่ปลอดภัยคนละแห่ง",
        "Caveat: cloud copies, photos and phone notes add attack surface. If you keep a backup, make it a separate paper copy stored in a different safe place.",
      ),
    ],
    quiz: [
      Q("เหตุใดกระเป๋า Pi จึงกู้ Passphrase ที่หายให้ไม่ได้", "Why can a lost Passphrase not be recovered for you?", ["เพราะไม่มีเซิร์ฟเวอร์กลางเก็บสำเนาไว้กู้", "เพราะต้องรอ 30 วัน", "เพราะต้องจ่ายค่าธรรมเนียม"], ["No central server keeps a copy to recover", "You must wait 30 days", "A fee is required"], 0),
      Q("วิธีสำรอง Passphrase ข้อใดลดความเสี่ยงได้ดีที่สุด", "Which backup method reduces risk the most?", ["ภาพถ่ายซิงก์ขึ้นคลาวด์", "สำเนากระดาษแยกเก็บในที่ปลอดภัย", "โน้ตในมือถือที่มีรหัสล็อก"], ["A photo synced to the cloud", "A separate paper copy in a safe place", "A phone note behind a lock"], 1),
      Q("มีคนอ้างว่า 'ช่วยยืนยันกระเป๋า' โดยขอเพียง 3 คำจาก Passphrase ข้อใดถูก", "Someone offers to 'verify your wallet' and asks for just 3 words. Which is right?", ["ให้ได้ถ้าเป็นแค่ 3 คำ", "ไม่ให้เลย แม้แต่บางส่วน", "ให้ถ้าอ้างว่าเป็นทีม Pi"], ["Fine to share 3 words", "Share nothing, not even part of it", "Share it if they claim to be Pi team"], 1),
    ],
  },
  "mining-1": {
    extra: [
      P(
        "ยอดที่แสดงระหว่างเซสชันคำนวณจากเวลาที่ผ่านไปจริง ไม่ใช่จากการเปิดแอปค้าง การเปลี่ยนเวลาในเครื่องไม่ควรใช้เพื่อหวังผลและอาจทำให้ข้อมูลไม่ตรงกับระบบ",
        "The balance shown during a session is derived from real elapsed time, not from keeping the app open. Changing the device clock does not help and can desync what you see.",
      ),
      P(
        "ข้อควรระวัง: ตัวเลขในแอปทางการเท่านั้นที่ถือเป็นข้อมูลจริง เครื่องมือหรือแอปภายนอกที่อ้างว่า 'เร่งการขุด' ไม่ใช่ของทางการ",
        "Caveat: only the official app's figures are authoritative. Outside tools claiming to 'boost mining' are not official.",
      ),
    ],
    quiz: [
      Q("ยอดระหว่างเซสชันขุดคำนวณจากอะไร", "What is the balance during a session derived from?", ["เวลาที่ผ่านไปจริง", "จำนวนครั้งที่เปิดแอป", "จำนวนเพื่อนที่ออนไลน์"], ["Real elapsed time", "How often you open the app", "How many friends are online"], 0),
      Q("เครื่องมือภายนอกอ้างว่า 'เร่งการขุดให้เร็วขึ้น' คุณควรมองว่าอย่างไร", "An outside tool claims to 'speed up mining'. How should you see it?", ["ไม่ใช่ของทางการและเสี่ยง", "เป็นฟีเจอร์เสริมที่ปลอดภัย", "เป็นของทางการถ้ามีรีวิวดี"], ["Unofficial and risky", "A safe add-on", "Official if reviews are good"], 0),
      Q("หลังครบ 24 ชั่วโมง ถ้าไม่เริ่มเซสชันใหม่ เซสชันเดิมจะเป็นอย่างไร", "After 24 hours, if you do not start a new session, the old one:", ["หยุดและยอดถูกบันทึกแล้ว", "เดินต่อโดยอัตโนมัติ", "ถูกยกเลิกพร้อมลบยอด"], ["Stops, with earnings already saved", "Continues automatically", "Is cancelled and wipes earnings"], 0),
    ],
  },
  "mining-2": {
    extra: [
      P(
        "ความรับผิดชอบ: เมื่อคุณเชิญใคร คุณมีส่วนช่วยให้เขาเริ่มต้นอย่างปลอดภัย ควรแนะนำเรื่อง KYC Passphrase และการสังเกตมิจฉาชีพตั้งแต่วันแรก",
        "Responsibility: when you invite someone, you help set their first impression. Cover KYC, the Passphrase and scam awareness from day one.",
      ),
      P(
        "ข้อควรระวัง: ข้อเสนอ 'ทีมใหญ่ = รายได้แน่นอน' เป็นรูปแบบเดียวกับแชร์ลูกโซ่ ให้ตรวจสอบเงื่อนไขทางการก่อนเชื่อทุกครั้ง",
        "Caveat: 'a bigger team means guaranteed income' mirrors pyramid-scheme pitches. Always check official conditions before believing it.",
      ),
    ],
    quiz: [
      Q("ข้อเสนอ 'ทีมใหญ่ = ผลตอบแทนแน่นอน' คล้ายกับสิ่งใด", "'A bigger team means guaranteed income' resembles which pattern?", ["การแนะนำที่ถูกต้อง", "รูปแบบแชร์ลูกโซ่", "โปรแกรมทางการของ Pi"], ["A proper referral", "A pyramid-scheme pitch", "An official Pi program"], 1),
      Q("เมื่อคุณเชิญเพื่อนใหม่ เรื่องใดควรบอกเขาก่อน", "When inviting a new friend, what should you tell them first?", ["วิธีทำให้ได้เงินเร็วที่สุด", "พื้นฐานความปลอดภัย: Passphrase, KYC และมิจฉาชีพ", "ให้เขาโอนค่าสมัครให้คุณ"], ["How to get paid fastest", "Safety basics: Passphrase, KYC and scams", "To send you a sign-up fee"], 1),
      Q("มีคนเสนอซื้อโค้ดเชิญของคุณราคาสูง ข้อใดเหมาะสม", "Someone offers a high price for your invite code. What is appropriate?", ["ขาย เพราะราคาดี", "ปฏิเสธ การซื้อขายโค้ดไม่ควรทำ", "ขายถ้าผู้ซื้อโอนก่อน"], ["Sell, the price is good", "Refuse, trading codes should not be done", "Sell if they pay first"], 1),
    ],
  },
  "security-1": {
    extra: [
      P(
        "เกณฑ์ที่ใช้ตรวจ: ภาพเอกสารต้องเห็นครบทั้งใบ ไม่สะท้อนแสง ข้อมูลอ่านออก และชื่อกับวันเกิดสอดคล้องกับโปรไฟล์ ภาพเซลฟี่ต้องเป็นภาพสดของเจ้าของเอกสาร",
        "What gets checked: the document must be fully visible, glare-free and legible, with name and date of birth consistent with your profile. The selfie must be a live image of the document owner.",
      ),
      P(
        "ข้อควรระวัง: การส่งซ้ำหลายครั้งด้วยภาพเดิมไม่ช่วย ให้แก้สาเหตุที่ถูกปฏิเสธก่อน และดูสถานะในแอป ไม่ใช่จากผู้ที่อ้างว่า 'ลัดคิวได้'",
        "Caveat: resubmitting the same image repeatedly does not help. Fix the rejection reason first and watch the status in the app, not from anyone claiming to 'skip the queue'.",
      ),
    ],
    quiz: [
      Q("KYC ถูกปฏิเสธเพราะภาพสะท้อนแสง ควรทำอย่างไร", "Your KYC is rejected because of glare. What should you do?", ["ส่งภาพเดิมซ้ำหลายครั้ง", "ถ่ายใหม่ในที่แสงสม่ำเสมอแล้วส่งอีกครั้ง", "จ่ายเงินให้คนช่วยลัดคิว"], ["Resubmit the same image repeatedly", "Retake it in even light and resubmit", "Pay someone to skip the queue"], 1),
      Q("ข้อใดเป็นเหตุผลที่ชื่อในเอกสารต้องตรงกับโปรไฟล์", "Why must the document name match your profile?", ["เพื่อให้ระบบยืนยันว่าเป็นบุคคลเดียวกัน", "เพื่อให้ชื่อสั้นลง", "เพื่อเพิ่มอัตราขุด"], ["So the system can confirm it is the same person", "To shorten the name", "To raise mining rate"], 0),
      Q("ภาพเซลฟี่ใน KYC ควรเป็นแบบใด", "What should the KYC selfie be?", ["ภาพเก่าจากแกลเลอรี", "ภาพสดของเจ้าของเอกสาร", "ภาพที่เพื่อนถ่ายแทน"], ["An old gallery photo", "A live image of the document owner", "A photo taken by a friend of someone else"], 1),
    ],
  },
  "security-2": {
    extra: [
      P(
        "เปิดใช้การยืนยันตัวตนสองขั้นตอน (2FA) เมื่อแอปมีให้ และใช้รหัสผ่านที่ไม่ซ้ำกับบริการอื่น เพื่อลดผลกระทบหากบริการอื่นรั่ว",
        "Enable two-factor authentication (2FA) where the app offers it, and use a password you do not reuse elsewhere so a breach on another service cannot reach you.",
      ),
      P(
        "ข้อควรระวัง: แอป Pi ที่ติดตั้งจากไฟล์ที่ได้รับมา (sideload) อาจถูกดัดแปลง ใช้เฉพาะสโตร์ทางการ และตรวจสอบผู้พัฒนาก่อนติดตั้ง",
        "Caveat: a sideloaded Pi app may be tampered with. Use only official stores and check the publisher before installing.",
      ),
    ],
    quiz: [
      Q("ทำไมไม่ควรใช้รหัสผ่านซ้ำกับบริการอื่น", "Why avoid reusing a password across services?", ["เพราะรหัสซ้ำจะถูกระบบ Pi ล็อก", "เพราะถ้าบริการอื่นรั่ว บัญชีคุณอาจถูกเข้าถึง", "เพราะจะทำให้ขุดช้าลง"], ["Pi locks repeated passwords", "A breach elsewhere could expose your account", "It slows mining"], 1),
      Q("ไฟล์แอป Pi ที่เพื่อนส่งมาให้ติดตั้งโดยตรง มีความเสี่ยงอะไร", "A friend sends you a Pi app file to install directly. What is the risk?", ["อาจถูกดัดแปลงและขโมยข้อมูล", "ไม่มีความเสี่ยงถ้าเป็นเพื่อน", "ทำให้ได้ Pi เพิ่ม"], ["It may be tampered with and steal data", "No risk if it is from a friend", "It earns extra Pi"], 0),
      Q("สงสัยว่าบัญชีถูกเข้าถึง ขั้นตอนใดถูกต้องที่สุด", "You suspect account access. Which step is best?", ["กดลิงก์ในข้อความเพื่อยืนยัน", "หยุดใช้ลิงก์ที่ได้รับ ตรวจจากแอปทางการ และเปลี่ยนรหัสผ่านที่เกี่ยวข้อง", "ส่งรหัส OTP ให้ฝ่ายสนับสนุนในแชท"], ["Tap the link in the message to verify", "Stop using the link, check the official app and change related passwords", "Send the OTP to support in chat"], 1),
    ],
  },
  "scams-1": {
    extra: [
      P(
        "รูปแบบที่พบบ่อย: สร้างความเร่งด่วน อ้างอำนาจ (ทีมงาน/แอดมิน) และเสนอผลตอบแทนที่ดีเกินจริง สามอย่างนี้ปรากฏร่วมกันบ่อย",
        "Common pattern: manufactured urgency, claimed authority (staff/admin) and returns that are too good to be true. These three often appear together.",
      ),
      P(
        "แนวทางตอบสนอง: หยุดการสนทนา เก็บหลักฐาน (ภาพหน้าจอ ชื่อบัญชี) และรายงานผ่านช่องทางทางการ อย่าพยายามเอาคืนด้วยการโอนทดสอบ",
        "How to respond: stop the conversation, keep evidence (screenshots, account names) and report through official channels. Do not try a 'test transfer' to catch them.",
      ),
    ],
    quiz: [
      Q("ข้อใดคือชุดสัญญาณที่มักปรากฏร่วมกันในการหลอกลวง", "Which set of signals often appears together in scams?", ["ความเร่งด่วน การอ้างอำนาจ และผลตอบแทนเกินจริง", "การตอบช้า ภาษาสุภาพ และลิงก์ทางการ", "ราคาปกติ เอกสารครบ และไม่เร่ง"], ["Urgency, claimed authority and unrealistic returns", "Slow replies, polite tone and official links", "Normal price, full paperwork and no rush"], 0),
      Q("คุณสงสัยว่าผู้ขายหลอก ขั้นตอนใดเหมาะสมที่สุด", "You suspect a seller is lying. Which step fits best?", ["โอนเล็กน้อยเพื่อทดสอบ", "หยุด เก็บหลักฐาน และรายงานทางช่องทางทางการ", "ท้าให้ส่งสินค้าก่อนแล้วค่อยโอน"], ["Send a small test transfer", "Stop, keep evidence and report via official channels", "Dare them to ship first, then pay"], 1),
      Q("ทำไม 'ทีมงานทัก DM มาขอข้อมูล' จึงน่าสงสัย", "Why is 'staff DMing you for information' suspicious?", ["เพราะทีมงานจริงไม่ขอข้อมูลลับผ่านแชทส่วนตัว", "เพราะทีมงานไม่ใช้อินเทอร์เน็ต", "เพราะ DM ปลอดภัยเสมอ"], ["Real staff do not request secrets via private chat", "Staff do not use the internet", "DMs are always safe"], 0),
    ],
  },
  "scams-2": {
    extra: [
      P(
        "เทคนิคที่พบบ่อย: โดเมนสะกดใกล้เคียง (typosquatting) ลิงก์ย่อที่ซ่อนปลายทาง และหน้าล็อกอินปลอมที่ทำเลียนแบบแอป ตรวจ URL เต็มและใช้ไอคอน HTTPS เป็นเพียงข้อมูลประกอบ ไม่ใช่การรับรอง",
        "Common techniques: lookalike domains (typosquatting), shortened links that hide the destination, and fake login pages that mimic the app. Read the full URL, and treat the HTTPS icon as a hint, not an endorsement.",
      ),
      P(
        "ข้อควรระวัง: เว็บฟิชชิงจำนวนมากมี HTTPS ถูกต้อง การมีกุญแจไม่ได้แปลว่าปลอดภัย ให้เปิดบริการผ่านแอป Pi หรือ minepi.com โดยตรง",
        "Caveat: many phishing sites have valid HTTPS. A padlock does not mean safe. Reach services directly through the Pi app or minepi.com.",
      ),
    ],
    quiz: [
      Q("โดเมนที่สะกดคล้ายของจริงเพื่อหลอกเรียกว่าอะไร", "A lookalike domain used to deceive is called:", ["Typosquatting", "Mainnet migration", "Node syncing"], ["Typosquatting", "Mainnet migration", "Node syncing"], 0),
      Q("เว็บมีไอคอนกุญแจ HTTPS แปลว่าอะไรได้แน่นอน", "A site shows the HTTPS padlock. What can you conclude?", ["ปลอดภัยและเป็นของทางการแน่นอน", "การเชื่อมต่อเข้ารหัส แต่ยังเป็นเว็บหลอกได้", "เป็นของ Pi Core Team"], ["Definitely safe and official", "The connection is encrypted but it may still be a scam", "It belongs to the Pi Core Team"], 1),
      Q("ลิงก์ย่อที่ได้รับในแชท ควรทำอย่างไร", "You get a shortened link in chat. What should you do?", ["กดทันทีถ้าอ้างว่าเร่งด่วน", "ไม่กด และเข้าบริการผ่านแอปหรือ minepi.com โดยตรง", "ส่งต่อให้เพื่อนช่วยตรวจ"], ["Tap at once if urgent", "Do not tap; go via the app or minepi.com directly", "Forward it to a friend to check"], 1),
    ],
  },
  "mainnet-1": {
    extra: [
      P(
        "ในทางเทคนิค Mainnet คือเครือข่ายบล็อกเชนที่ทำงานจริง ต่างจาก Testnet ที่ใช้ทดสอบ Node ทำหน้าที่ตรวจสอบและเผยแพร่ธุรกรรมตามโปรโตคอล และ Migration คือกระบวนการย้ายยอดที่ตรวจสอบแล้วเข้า Mainnet",
        "Technically, Mainnet is the live blockchain network, as opposed to Testnet used for testing. Nodes validate and propagate transactions per the protocol, and Migration is the process of moving verified balances onto Mainnet.",
      ),
      P(
        "ข้อควรระวัง: ยอดที่ย้ายได้ขึ้นกับเงื่อนไขทางการ เช่น KYC และการตรวจสอบ ห้ามอ้างตัวเลขหรือกำหนดเวลาที่ไม่มีแหล่งทางการ",
        "Caveat: what can migrate depends on official conditions such as KYC and checks. Do not repeat figures or deadlines that lack an official source.",
      ),
    ],
    quiz: [
      Q("Testnet ต่างจาก Mainnet อย่างไร", "How does Testnet differ from Mainnet?", ["Testnet ใช้ทดสอบ ส่วน Mainnet เป็นเครือข่ายจริง", "Testnet เร็วกว่าและใช้แทน Mainnet ได้", "ไม่ต่างกัน"], ["Testnet is for testing; Mainnet is the live network", "Testnet is faster and replaces Mainnet", "They are the same"], 0),
      Q("หน้าที่หลักของ Node ตามโปรโตคอลคือ", "A Node's main role under the protocol is to:", ["ตรวจสอบและเผยแพร่ธุรกรรม", "เก็บ Passphrase ของผู้ใช้", "ออกรหัสเชิญ"], ["Validate and propagate transactions", "Store users' Passphrases", "Issue invite codes"], 0),
      Q("มีคนบอกกำหนดวัน Migration แน่นอนโดยไม่มีลิงก์ทางการ คุณควร", "Someone states an exact Migration date without an official link. You should:", ["ถือว่ายังไม่ยืนยันจนกว่าจะมีแหล่งทางการ", "เชื่อและแจ้งผู้อื่น", "เตรียมโอนเงินให้เขา"], ["Treat it as unconfirmed until an official source exists", "Believe it and tell others", "Prepare a transfer to them"], 0),
    ],
  },
  "mainnet-2": {
    extra: [
      P(
        "แอปบน Pi Browser ใช้ Pi SDK เพื่อขอสิทธิ์ เช่น username หรือ payments สิทธิ์แต่ละอย่างมีผลต่างกัน การอนุญาต payments หมายถึงแอปสามารถเสนอธุรกรรมให้คุณอนุมัติ",
        "Apps in Pi Browser use the Pi SDK to request scopes such as username or payments. Each scope has different impact: granting payments lets the app propose transactions for you to approve.",
      ),
      P(
        "ข้อควรระวัง: ตรวจชื่อผู้พัฒนาและรีวิวก่อนใช้ ธุรกรรมทุกรายการควรอ่านจำนวนและผู้รับก่อนกดยืนยัน เพราะการยืนยันแล้วย้อนกลับได้ยาก",
        "Caveat: check the developer and reviews before use. Read the amount and recipient on every transaction before confirming, because confirmed transactions are hard to reverse.",
      ),
    ],
    quiz: [
      Q("การอนุญาตสิทธิ์ 'payments' ให้แอปหมายความว่าอะไร", "What does granting the 'payments' scope to an app mean?", ["แอปเสนอธุรกรรมให้คุณอนุมัติได้", "แอปเข้าถึง Passphrase ได้", "แอปเปลี่ยนชื่อโปรไฟล์ได้"], ["The app can propose transactions for you to approve", "The app can read your Passphrase", "The app can rename your profile"], 0),
      Q("ก่อนกดยืนยันธุรกรรมในแอป ควรตรวจอะไร", "Before confirming a transaction in an app, check:", ["จำนวนและผู้รับ", "สีของปุ่ม", "จำนวนเพื่อนที่ใช้แอป"], ["Amount and recipient", "The button color", "How many friends use the app"], 0),
      Q("เหตุใดควรตรวจผู้พัฒนาก่อนใช้แอป", "Why check the developer before using an app?", ["เพราะแอปที่ไม่น่าเชื่อถืออาจขอสิทธิ์เกินจำเป็น", "เพราะผู้พัฒนาทุกคนปลอดภัย", "เพราะจะได้ Pi เพิ่ม"], ["Untrusted apps may request more than they need", "All developers are safe", "It earns more Pi"], 0),
    ],
  },
  "good-1": {
    extra: [
      P(
        "ข้อควรระวัง: การเปลี่ยนชื่อโปรไฟล์ภายหลังอาจกระทบการตรวจ KYC ควรตั้งให้ถูกต้องตั้งแต่ต้น และอย่ากรอกข้อมูลส่วนตัวที่ไม่จำเป็นในโปรไฟล์สาธารณะ",
        "Caveat: changing your profile name later can affect KYC review, so set it correctly from the start. Avoid putting unnecessary personal details in public profile fields.",
      ),
      P(
        "การมีหลายบัญชีหรือใช้บัญชีร่วมกันมีความเสี่ยงสองทาง คือผิดกฎ และเพิ่มพื้นที่เสี่ยงต่อการถูกเข้าถึงโดยผู้อื่น",
        "Multiple or shared accounts carry two risks: they break the rules, and they widen the chance of someone else gaining access.",
      ),
    ],
    quiz: [
      Q("เหตุใดควรตั้งชื่อโปรไฟล์ให้ตรงกับเอกสารตั้งแต่ต้น", "Why set the profile name to match your ID from the start?", ["เพื่อหลีกเลี่ยงปัญหาตอนตรวจ KYC ภายหลัง", "เพื่อให้ได้อัตราขุดสูงขึ้น", "เพื่อซ่อนตัวตนจากเพื่อน"], ["To avoid issues in KYC review later", "To get a higher mining rate", "To hide from friends"], 0),
      Q("การใช้บัญชี Pi ร่วมกันหลายคนมีความเสี่ยงใด", "What risk comes from sharing one Pi account among people?", ["ผิดกฎและเพิ่มโอกาสถูกเข้าถึงโดยผู้อื่น", "ไม่มีความเสี่ยง", "ทำให้ KYC เร็วขึ้น"], ["Breaks the rules and widens unauthorized access", "No risk", "Makes KYC faster"], 0),
      Q("ข้อใดสอดคล้องกับ Pioneer ที่ดีเรื่องข้อมูลโปรไฟล์", "Which fits a good Pioneer's profile practice?", ["กรอกเฉพาะข้อมูลที่จำเป็นและถูกต้อง", "กรอกข้อมูลส่วนตัวทุกช่อง", "ใช้ชื่อที่ไม่ตรงเอกสาร"], ["Enter only necessary, accurate details", "Fill every personal field", "Use a name that does not match your ID"], 0),
    ],
  },
  "good-2": {
    extra: [
      P(
        "การโจมตีทางสังคม (social engineering) มักอ้างเป็นฝ่ายสนับสนุนหรือเพื่อน แล้วชวนให้เปิดเผยรหัสหรือโอนเงิน ให้ยึดหลักว่า 'ไม่มีช่องทางทางการใดขอ Passphrase หรือ OTP'",
        "Social engineering often poses as support or a friend and nudges you to reveal codes or send funds. Hold to the rule: no official channel asks for your Passphrase or OTP.",
      ),
      P(
        "ข้อควรระวัง: บัญชีเพื่อนที่ถูกแฮ็กอาจส่งข้อความหลอกถึงคุณ หากข้อความผิดปกติ ให้ยืนยันกับเพื่อนผ่านอีกช่องทางหนึ่งก่อน",
        "Caveat: a hacked friend's account can message you. If a message feels off, confirm with the friend through a different channel first.",
      ),
    ],
    quiz: [
      Q("เพื่อนที่คุณรู้จักส่งข้อความขอ OTP ด่วน ควรทำอย่างไร", "A friend you know messages asking for your OTP urgently. What should you do?", ["ส่งให้เพราะเป็นเพื่อน", "ไม่ส่ง และยืนยันกับเพื่อนผ่านอีกช่องทาง", "ส่งครึ่งหนึ่ง"], ["Send it, it is a friend", "Do not send it; confirm via another channel", "Send half"], 1),
      Q("ข้อใดคือตัวอย่างของ social engineering", "Which is an example of social engineering?", ["ผู้อ้างเป็นฝ่ายสนับสนุนขอรหัสยืนยัน", "การอัปเดตแอปจากสโตร์ทางการ", "การเปิด 2FA"], ["Someone posing as support asks for a verification code", "Updating the app from the official store", "Turning on 2FA"], 0),
      Q("เสนอค่าธรรมเนียมเพื่อ 'เร่งอนุมัติ KYC' ถือเป็นอะไร", "An offer to 'fast-track KYC approval' for a fee is:", ["บริการทางการ", "การหลอกลวง เพราะ KYC ไม่มีค่าใช้จ่ายและซื้อไม่ได้", "ช่องทางพิเศษสำหรับสมาชิก"], ["An official service", "A scam, since KYC is free and cannot be bought", "A member perk"], 1),
    ],
  },
  "good-3": {
    extra: [
      P(
        "วิธีแยกข้อเท็จจริงจากความเห็น: ถามว่ามีแหล่งทางการที่ตรวจสอบได้ไหม มีวันที่และบริบทหรือไม่ และผู้พูดได้ประโยชน์จากการที่คุณเชื่อหรือไม่",
        "Separating fact from opinion: ask whether there is a verifiable official source, whether it has a date and context, and whether the speaker benefits if you believe it.",
      ),
      P(
        "ข้อควรระวัง: ตัวเลขราคาหรือเป้าหมายราคา ไม่ว่าจากใคร ไม่ใช่ข้อเท็จจริงทางการของ Pi PiFix ไม่ให้คำแนะนำการลงทุนและไม่ทำนายราคา",
        "Caveat: price figures or targets, from anyone, are not official Pi facts. PiFix gives no investment advice and does not predict prices.",
      ),
    ],
    quiz: [
      Q("คำถามใดช่วยแยกความเห็นจากข้อเท็จจริงได้ดี", "Which question best separates opinion from fact?", ["มีแหล่งทางการที่ตรวจสอบได้ไหม", "มีคนกดไลก์กี่คน", "ข้อความยาวแค่ไหน"], ["Is there a verifiable official source?", "How many likes does it have?", "How long is the post?"], 0),
      Q("เป้าหมายราคา Pi ที่อ้างว่ามาจากแหล่งใกล้ชิด ควรมองว่าอย่างไร", "A Pi price target said to come from 'insiders' should be viewed as:", ["ข้อเท็จจริงทางการ", "ยังไม่ยืนยัน และไม่ใช่คำแนะนำการลงทุน", "คำรับรองจาก Core Team"], ["Official fact", "Unconfirmed, and not investment advice", "A Core Team promise"], 1),
      Q("เหตุใดควรถามว่าผู้พูดได้ประโยชน์จากการที่คุณเชื่อหรือไม่", "Why ask whether the speaker benefits from your belief?", ["เพราะแรงจูงใจอาจบิดเบือนข้อมูล", "เพราะผู้พูดทุกคนซื่อสัตย์", "เพราะต้องรายงานทุกครั้ง"], ["Incentives can distort information", "All speakers are honest", "Every case must be reported"], 0),
    ],
  },
  "good-4": {
    extra: [
      P(
        "การเป็นชุมชนที่ดีคือการให้ข้อมูลที่ตรวจสอบได้ ใช้ถ้อยคำที่ไม่ทำให้เกิดความตื่นตระหนก และแก้ไขเมื่อพบว่าตนเองเคยส่งต่อข้อมูลผิด",
        "A healthy community shares verifiable information, avoids panic-inducing wording, and corrects itself when it has passed on wrong information.",
      ),
      P(
        "ข้อควรระวัง: การเตือนภัยควรไม่ระบุตัวบุคคลโดยไม่มีหลักฐาน เพราะอาจเป็นการกล่าวหาผิดคน ให้แนบหลักฐานและรายงานผ่านช่องทางทางการ",
        "Caveat: scam warnings should not name individuals without evidence, since you may accuse the wrong person. Attach evidence and report through official channels.",
      ),
    ],
    quiz: [
      Q("คุณส่งต่อข้อมูลไปแล้วพบว่าผิด ควรทำอย่างไร", "You passed on information and then found it wrong. What should you do?", ["ลบเงียบๆ และไม่พูดถึง", "แก้ไขต่อผู้ที่ได้รับและแนบแหล่งที่ถูกต้อง", "ส่งต่อซ้ำให้มั่นใจ"], ["Delete it quietly and say nothing", "Correct it to those who got it and add the right source", "Forward it again to be sure"], 1),
      Q("การเตือนภัยที่ดีควรเป็นอย่างไร", "A good scam warning should:", ["กล่าวหาชื่อบุคคลโดยไม่ต้องมีหลักฐาน", "แนบหลักฐานและรายงานทางช่องทางทางการ", "ใช้ถ้อยคำสร้างความตื่นตระหนก"], ["Name individuals without evidence", "Attach evidence and report via official channels", "Use panic-inducing wording"], 1),
      Q("ข้อใดสอดคล้องกับหลัก 'ไม่ชวนลงทุน'", "Which fits the 'no investment pitching' principle?", ["แนะนำให้อ่านแหล่งทางการและตัดสินใจเอง", "รับประกันว่าราคาจะขึ้น", "ชวนให้ซื้อก่อนใคร"], ["Suggest reading official sources and deciding yourself", "Guarantee the price will rise", "Urge people to buy first"], 0),
    ],
  },
}

export function getLessonForLevel(lesson: Lesson, level: ExperienceLevel): Lesson {
  if (level !== "advanced") return lesson
  const advanced = ADVANCED[lesson.id]
  if (!advanced) return lesson
  return { ...lesson, body: [...lesson.body, ...advanced.extra], quiz: advanced.quiz }
}
