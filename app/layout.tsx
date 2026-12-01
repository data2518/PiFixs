import type React from "react";
import type { Metadata } from "next";
import {
  Prompt,
  Noto_Sans,
  Noto_Sans_Thai,
  Noto_Sans_SC,
  Noto_Sans_Devanagari,
  Noto_Sans_Arabic,
  Fraunces,
} from "next/font/google";
import { APP_CONFIG } from "@/lib/app-config";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const prompt = Prompt({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin", "vietnamese"],
  variable: "--font-prompt-face",
  display: "swap",
});

const notoSans = Noto_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext", "cyrillic", "vietnamese"],
  variable: "--font-noto-sans",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--font-noto-thai",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari", "latin"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic"],
  variable: "--font-noto-arabic",
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-noto-sc",
  display: "swap",
  preload: false,
});

const fraunces = Fraunces({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-fraunces",
  style: ["normal", "italic"],
});

const appName = APP_CONFIG.TITLE;
const appDescription = APP_CONFIG.DESCRIPTION;

export const metadata: Metadata = {
  title: appName,
  description: appDescription,
  keywords: ["PiFix", "Pi Network", "KYC", "chatbot", "AI", "Pioneer"],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/pifix-robot.svg", type: "image/svg+xml" }],
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    title: appName,
    description: appDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: appName,
    description: appDescription,
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
    themeColor: "#6A0DAD",
    viewportFit: "cover",
  },
  generator: "v0.app",
};

const themeInitScript = `
(function () {
  try {
    var saved = window.localStorage.getItem("pifix_theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch (e) {}
})();
`;

const languageInitScript = `
(function () {
  try {
    var saved = window.localStorage.getItem("pifix_language");
    var map = { th: "th", en: "en", zh: "zh-CN", vi: "vi", fil: "fil", id: "id", ar: "ar", hi: "hi", ru: "ru" };
    if (saved && map[saved]) {
      document.documentElement.lang = map[saved];
      document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";
    }
  } catch (e) {}
})();
`;

const swRegisterScript = `
(function () {
  if ("serviceWorker" in navigator && window.location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${prompt.variable} ${notoSans.variable} ${notoSansThai.variable} ${notoSansDevanagari.variable} ${notoSansArabic.variable} ${notoSansSC.variable} ${fraunces.variable}`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: languageInitScript }} />
      </head>
      <body className="font-ui">
        {children}
        <Toaster />
        <script defer dangerouslySetInnerHTML={{ __html: swRegisterScript }} />
      </body>
    </html>
  );
}