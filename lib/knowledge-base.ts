import { Rocket, Cpu, Coins, Briefcase, ShieldCheck, Newspaper, HelpCircle, type LucideIcon } from "lucide-react"
import type { Language } from "./i18n"

export interface KnowledgeTopic {
  id: string
  label: Record<Language, string>
  query: Record<Language, string>
}

export interface KnowledgeCategory {
  id: string
  icon: LucideIcon
  label: Record<Language, string>
  topics: KnowledgeTopic[]
}

// The PiFix knowledge base: 7 categories covering the full Pi Network topic
// tree. Selecting a topic sends its `query` straight into the real AI chat
// pipeline (same as typing the question manually), so answers always come
// from the live backend rather than a separate hardcoded FAQ engine.
export const KNOWLEDGE_BASE: KnowledgeCategory[] = [
  {
    id: "getting-started",
    icon: Rocket,
    label: { th: "เริ่มต้นใช้งาน", en: "Getting Started", vi: "Bắt đầu" },
    topics: [
      {
        id: "pi-what",
        label: { th: "Pi คืออะไร", en: "What is Pi", vi: "Pi là gì" },
        query: {
          th: "Pi Network คืออะไร",
          en: "What is Pi Network?",
          vi: "Pi Network là gì?",
        },
      },
      {
        id: "how-to-mine",
        label: { th: "ขุดยังไง", en: "How to mine", vi: "Cách đào" },
        query: {
          th: "วิธีขุด Pi ทำยังไง",
          en: "How do I mine Pi?",
          vi: "Cách đào Pi như thế nào?",
        },
      },
      {
        id: "kyc-migration",
        label: { th: "KYC + Migration", en: "KYC + Migration", vi: "KYC + Migration" },
        query: {
          th: "KYC และการ Migrate Pi คืออะไร",
          en: "What are KYC and Migration?",
          vi: "KYC và Migration là gì?",
        },
      },
    ],
  },
  {
    id: "technical",
    icon: Cpu,
    label: { th: "เทคนิค", en: "Technical", vi: "Kỹ thuật" },
    topics: [
      {
        id: "blockchain",
        label: { th: "Blockchain", en: "Blockchain", vi: "Blockchain" },
        query: {
          th: "Pi Blockchain คืออะไร",
          en: "What is the Pi Blockchain?",
          vi: "Blockchain của Pi là gì?",
        },
      },
      {
        id: "protocol",
        label: { th: "Protocol 27/28", en: "Protocol 27/28", vi: "Protocol 27/28" },
        query: {
          th: "Protocol 27/28 คืออะไร",
          en: "What is Protocol 27/28?",
          vi: "Protocol 27/28 là gì?",
        },
      },
      {
        id: "consensus",
        label: { th: "SCP / Consensus", en: "SCP / Consensus", vi: "SCP / Consensus" },
        query: {
          th: "SCP และ Consensus คืออะไร",
          en: "What are SCP and Consensus?",
          vi: "SCP và Consensus là gì?",
        },
      },
      {
        id: "node",
        label: { th: "Node System", en: "Node System", vi: "Hệ thống Node" },
        query: {
          th: "Pi Node คืออะไร",
          en: "What is a Pi Node?",
          vi: "Pi Node là gì?",
        },
      },
    ],
  },
  {
    id: "economy",
    icon: Coins,
    label: { th: "เศรษฐกิจ", en: "Economy", vi: "Kinh tế" },
    topics: [
      {
        id: "tokenomics",
        label: { th: "Tokenomics", en: "Tokenomics", vi: "Tokenomics" },
        query: {
          th: "Tokenomics ของ Pi คืออะไร",
          en: "What is Pi's tokenomics?",
          vi: "Tokenomics của Pi là gì?",
        },
      },
      {
        id: "dex-amm",
        label: { th: "DEX + AMM", en: "DEX + AMM", vi: "DEX + AMM" },
        query: {
          th: "Pi DEX และ AMM คืออะไร",
          en: "What are Pi DEX and AMM?",
          vi: "Pi DEX và AMM là gì?",
        },
      },
      {
        id: "launchpad",
        label: { th: "Launchpad", en: "Launchpad", vi: "Launchpad" },
        query: {
          th: "Pi Launchpad คืออะไร",
          en: "What is Pi Launchpad?",
          vi: "Pi Launchpad là gì?",
        },
      },
      {
        id: "openpay",
        label: { th: "OpenPay + OUSD", en: "OpenPay + OUSD", vi: "OpenPay + OUSD" },
        query: {
          th: "OpenPay และ OUSD คืออะไร",
          en: "What are OpenPay and OUSD?",
          vi: "OpenPay và OUSD là gì?",
        },
      },
    ],
  },
  {
    id: "business",
    icon: Briefcase,
    label: { th: "ธุรกิจ", en: "Business", vi: "Doanh nghiệp" },
    topics: [
      {
        id: "kyb",
        label: { th: "KYB Process", en: "KYB Process", vi: "Quy trình KYB" },
        query: {
          th: "KYB คืออะไร ต้องทำยังไง",
          en: "What is KYB and how do I complete it?",
          vi: "KYB là gì và cần làm thế nào?",
        },
      },
      {
        id: "dev-tools",
        label: { th: "Developer Tools", en: "Developer Tools", vi: "Công cụ phát triển" },
        query: {
          th: "Pi Developer Tools มีอะไรบ้าง",
          en: "What developer tools does Pi offer?",
          vi: "Pi có công cụ gì cho nhà phát triển?",
        },
      },
      {
        id: "partnerships",
        label: { th: "Partnerships", en: "Partnerships", vi: "Đối tác" },
        query: {
          th: "Pi Network มีพาร์ทเนอร์ใครบ้าง",
          en: "Who are Pi Network's partners?",
          vi: "Pi Network có đối tác nào?",
        },
      },
    ],
  },
  {
    id: "safety",
    icon: ShieldCheck,
    label: { th: "ความปลอดภัย", en: "Safety", vi: "An toàn" },
    topics: [
      {
        id: "scam-patterns",
        label: { th: "Scam Patterns", en: "Scam Patterns", vi: "Hình thức lừa đảo" },
        query: {
          th: "รูปแบบการหลอกลวงเกี่ยวกับ Pi มีอะไรบ้าง",
          en: "What are common Pi scam patterns?",
          vi: "Các hình thức lừa đảo liên quan đến Pi là gì?",
        },
      },
      {
        id: "gcv",
        label: { th: "GCV Debunk", en: "GCV Debunk", vi: "Sự thật về GCV" },
        query: {
          th: "GCV คืออะไร จริงไหม",
          en: "Is GCV real?",
          vi: "GCV có thật không?",
        },
      },
      {
        id: "iou",
        label: { th: "IOU Explanation", en: "IOU Explanation", vi: "Giải thích IOU" },
        query: {
          th: "IOU คืออะไร",
          en: "What is an IOU?",
          vi: "IOU là gì?",
        },
      },
      {
        id: "official-sources",
        label: { th: "Official Sources", en: "Official Sources", vi: "Nguồn chính thức" },
        query: {
          th: "แหล่งข้อมูลที่เป็นทางการของ Pi Network คืออะไร",
          en: "What are Pi Network's official sources?",
          vi: "Nguồn thông tin chính thức của Pi Network là gì?",
        },
      },
    ],
  },
  {
    id: "news",
    icon: Newspaper,
    label: { th: "ข่าวสาร", en: "News", vi: "Tin tức" },
    topics: [
      {
        id: "latest",
        label: { th: "Latest Updates", en: "Latest Updates", vi: "Cập nhật mới nhất" },
        query: {
          th: "อัปเดตล่าสุดของ Pi Network",
          en: "What are the latest Pi Network updates?",
          vi: "Cập nhật mới nhất của Pi Network là gì?",
        },
      },
      {
        id: "protocol-updates",
        label: { th: "Protocol Updates", en: "Protocol Updates", vi: "Cập nhật Protocol" },
        query: {
          th: "อัปเดต Protocol ล่าสุด",
          en: "What are the latest protocol updates?",
          vi: "Cập nhật Protocol mới nhất là gì?",
        },
      },
      {
        id: "partnership-news",
        label: { th: "Partnership News", en: "Partnership News", vi: "Tin đối tác" },
        query: {
          th: "ข่าวพาร์ทเนอร์ล่าสุด",
          en: "What's the latest partnership news?",
          vi: "Tin tức đối tác mới nhất là gì?",
        },
      },
    ],
  },
  {
    id: "faq",
    icon: HelpCircle,
    label: { th: "คำถามทั่วไป", en: "FAQ", vi: "Câu hỏi thường gặp" },
    topics: [
      {
        id: "common",
        label: { th: "Common Questions", en: "Common Questions", vi: "Câu hỏi thường gặp" },
        query: {
          th: "คำถามที่พบบ่อยเกี่ยวกับ Pi Network",
          en: "What are common questions about Pi Network?",
          vi: "Những câu hỏi thường gặp về Pi Network là gì?",
        },
      },
      {
        id: "kyc-issues",
        label: { th: "KYC Issues", en: "KYC Issues", vi: "Vấn đề KYC" },
        query: {
          th: "KYC ไม่ผ่าน ทำไงดี",
          en: "My KYC failed, what should I do?",
          vi: "KYC của tôi không thành công, phải làm sao?",
        },
      },
      {
        id: "migration-help",
        label: { th: "Migration Help", en: "Migration Help", vi: "Hỗ trợ Migration" },
        query: {
          th: "Migration ของฉันค้าง ทำไงดี",
          en: "My migration is stuck, what should I do?",
          vi: "Migration của tôi bị kẹt, phải làm sao?",
        },
      },
    ],
  },
]

// The 3 hero suggestion chips shown on the empty chat state — reuses the
// first three Getting Started topics so content stays defined in one place.
export const POPULAR_TOPICS: KnowledgeTopic[] = KNOWLEDGE_BASE[0].topics
