export type Chapter = {
  number: number
  title: string
  minutes: string
  objective: string
  content: string[]
  activity: string
  question: string
}

export const COURSE_TITLE = "Pi Network for Beginners"
export const COURSE_SUBTITLE = "A safe, step-by-step course for new Pioneers"

export const SAFETY_RULES = [
  { title: "Never share your Passphrase", body: "No one from Pi, a friend or a website will ever need your 24 words." },
  { title: "KYC is free", body: "Pi never charges for identity verification. Anyone asking for payment is a scammer." },
  { title: "Don't trust unofficial prices", body: "Prices you see outside the official Pi app are not set by Pi. Learn, do not speculate." },
  { title: "Beware of scammers", body: "Be careful with DMs, giveaways, fake apps and look-alike links." },
] as const

export const CLASS_FORMAT = [
  { time: "10 min", label: "Warm-up", body: "Recap the safety rules and the last chapter." },
  { time: "15 min", label: "Short lesson", body: "Three key ideas, explained in plain words." },
  { time: "15 min", label: "Classroom activity", body: "Work in pairs or small groups." },
  { time: "10 min", label: "Discussion", body: "Share answers to one open question." },
  { time: "5-10 min", label: "Wrap-up", body: "Write one thing you will do safely this week." },
] as const

export const CHAPTERS: Chapter[] = [
  {
    number: 1,
    title: "What is Pi?",
    minutes: "45-60 min",
    objective: "Explain in your own words what Pi Network is and what it is not.",
    content: [
      "Pi is a community-driven digital currency project built around a mobile app.",
      "People who join are called Pioneers. The network grows through trust and community.",
      "This course teaches how Pi works. It is education, not investment advice.",
    ],
    activity: "Pair talk: each person explains Pi to a partner in 3 sentences, then swaps.",
    question: "What would make a new digital project trustworthy to you?",
  },
  {
    number: 2,
    title: "Start Mining Safely",
    minutes: "45-60 min",
    objective: "Set up your account and use the daily mining session safely.",
    content: [
      "Download the Pi app only from the official app store listing.",
      "Open the app and confirm your session once a day. It does not drain your battery.",
      "Build a Security Circle with people you really know, not strangers online.",
    ],
    activity: "Checklist walk-through: verify the app, turn on a screen lock, list 3 trusted contacts.",
    question: "Why is a Security Circle of real people safer than a long list of strangers?",
  },
  {
    number: 3,
    title: "KYC: Verify Who You Are",
    minutes: "45-60 min",
    objective: "Understand why KYC exists and how to complete it inside the official app.",
    content: [
      "KYC means Know Your Customer. It helps confirm that each Pioneer is a real person.",
      "Do KYC only inside the official Pi app. It is free.",
      "Use a valid ID and follow the in-app steps. Never send ID photos to chat groups.",
    ],
    activity: "Role play: one learner plays a scammer offering paid KYC, the other spots the red flags.",
    question: "Who should you ask if a KYC message looks strange?",
  },
  {
    number: 4,
    title: "Mainnet Migration",
    minutes: "45-60 min",
    objective: "Describe what migration to the Mainnet means and what you need to get ready.",
    content: [
      "Mainnet is the open stage of the network, after the enclosed testing stage.",
      "Migration moves eligible balances step by step, based on in-app rules and progress.",
      "Timing and eligibility can change. Follow official Pi channels, not rumors.",
    ],
    activity: "Build a personal readiness list: KYC status, wallet set up, Passphrase saved offline.",
    question: "Why is it risky to trust a migration date that comes from an unofficial post?",
  },
  {
    number: 5,
    title: "Wallet Basics",
    minutes: "45-60 min",
    objective: "Tell the difference between the Pi app and the Pi Wallet, and read a wallet screen.",
    content: [
      "The Pi Wallet is where your Pi is stored and where Mainnet transactions happen.",
      "Your wallet address is public. Your Passphrase is private.",
      "Check every screen carefully before you confirm anything.",
    ],
    activity: "Screen tour: label the parts of a sample wallet screen (balance, address, activity).",
    question: "What is the difference between a wallet address and a Passphrase?",
  },
  {
    number: 6,
    title: "Your 24-Word Passphrase",
    minutes: "45-60 min",
    objective: "Create, store and protect a 24-word Passphrase without ever sharing it.",
    content: [
      "The Passphrase is the master key. Whoever has it controls the wallet.",
      "Write it on paper and store it offline. Do not take screenshots or save it in chats.",
      "Pi Support, admins and apps will never ask for it. If it is lost, it cannot be recovered.",
    ],
    activity: "Safe-storage drill: sort cards into Safe places and Unsafe places for a written Passphrase.",
    question: "If someone says they will help you, but they ask for your 24 words, what do you do?",
  },
  {
    number: 7,
    title: "Pi Browser and Pi Apps",
    minutes: "45-60 min",
    objective: "Use Pi Browser to open Pi Apps and spot fake sites and apps.",
    content: [
      "Pi Browser is the official way to open apps in the Pi ecosystem.",
      "Check the address of a site before you sign in. Look-alike addresses are common.",
      "An app asking for your Passphrase is a scam, even if it looks real.",
    ],
    activity: "Spot the difference: compare real and look-alike links and mark the fakes.",
    question: "What 3 things do you check before you sign in to a new app?",
  },
  {
    number: 8,
    title: "Myth-Busting: GCV, IOU and Fake KYC",
    minutes: "45-60 min",
    objective: "Recognize common myths and rumors and check them against official sources.",
    content: [
      "GCV: a number you see online does not mean Pi has an official price today.",
      "IOU: a promise from a third party is not an official Pi product. Be careful.",
      "Fake KYC: real KYC is free and happens only inside the official Pi app.",
    ],
    activity: "Myth or fact: groups sort rumor cards, then show where the official answer is found.",
    question: "Why do rumors spread faster than official updates, and how can we slow them down?",
  },
  {
    number: 9,
    title: "Running a Node",
    minutes: "45-60 min",
    objective: "Describe what a node is and how the Pi Node app supports the network.",
    content: [
      "A node is a computer that helps the network share and check information.",
      "Pioneers can run the official Pi Node software on a computer.",
      "Read the official requirements first. Do not pay anyone to set up a node for you.",
    ],
    activity: "Diagram: draw how many computers share one record, then explain it to the class.",
    question: "Why is it healthier for a network to have many nodes than just a few?",
  },
  {
    number: 10,
    title: "What is a Validator?",
    minutes: "45-60 min",
    objective: "Explain the role of validators in checking transactions, at a beginner level.",
    content: [
      "Validators help confirm that transactions follow the network rules.",
      "The aim is a network that many people can trust, not one that a single party controls.",
      "Be careful with anyone who sells validator spots or promises outcomes.",
    ],
    activity: "Human network game: learners pass a message and check it against the rules.",
    question: "What could go wrong if only one person checked every transaction?",
  },
  {
    number: 11,
    title: "Becoming a Developer",
    minutes: "45-60 min",
    objective: "Get to know how developers build apps for Pioneers.",
    content: [
      "Developers build Pi Apps that people open inside Pi Browser.",
      "Start at the official developer resources and read the guidelines first.",
      "Safe apps never ask for a Passphrase and are clear about what they do.",
    ],
    activity: "Idea sketch: design a simple, useful Pi App and list its 3 safety rules.",
    question: "What problem in your community could a small, safe app solve?",
  },
  {
    number: 12,
    title: "The Future of Pi and the Pioneer Role",
    minutes: "45-60 min",
    objective: "Describe a responsible Pioneer role and set personal goals for learning and safety.",
    content: [
      "The future depends on real use, a careful community and clear communication.",
      "Pioneers can help by teaching safety, reporting scams and sharing official news.",
      "No one can promise outcomes. Keep learning and make your own informed choices.",
    ],
    activity: "Goal card: write one thing you will teach and one safe habit you will keep.",
    question: "How can one Pioneer make the community safer for newcomers?",
  },
]

export const WORKSHOP_STEPS = [
  "Check the official app and your Security Circle.",
  "Review your KYC status inside the app.",
  "Write your Passphrase on paper and store it offline.",
  "Open an app in Pi Browser and check its address.",
  "Spot 3 scam messages from a sample set.",
] as const

export const FINAL_CHECKLIST = [
  "I downloaded the Pi app from the official listing.",
  "I know KYC is free and happens inside the app.",
  "My Passphrase is on paper, offline and never shared.",
  "I check links and apps before I sign in.",
  "I do not trust unofficial prices or promises.",
  "I know where to report a scam.",
  "I follow official Pi channels for news.",
  "I can teach one safety tip to a friend.",
] as const

export const PLEDGE = [
  "I will never share my Passphrase.",
  "I will tell others that KYC is free.",
  "I will not spread unofficial prices or rumors.",
  "I will warn others about scammers and report them.",
  "I will help new Pioneers learn safely.",
] as const

export const QA_PROMPTS = [
  "Which chapter was the hardest to understand?",
  "What scam have you seen or heard about?",
  "What will you do differently this week?",
] as const
