import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_SC } from "next/font/google";
import { headers } from "next/headers";
import { ThemeProvider } from "@/components/providers";
import { Navbar, Footer } from "@/components/layout";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "yfanspace",
    template: "%s | yfanspace",
  },
  description: "叶以翔的个人网站 — 全栈开发、游戏开发、图形学与 Vibe Coding",
  authors: [{ name: "叶以翔" }],
  keywords: ["博客", "作品集", "全栈开发", "游戏开发", "图形学", "Vibe Coding", "WebGL", "Three.js"],
  metadataBase: new URL("https://yfanspace.com"),
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "yfanspace",
    title: "yfanspace — 叶以翔的个人网站",
    description: "全栈开发、游戏开发、图形学与 Vibe Coding",
  },
  twitter: {
    card: "summary_large_image",
    title: "yfanspace — 叶以翔的个人网站",
    description: "全栈开发、游戏开发、图形学与 Vibe Coding",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// Anti-FOUC script — runs before paint to set theme class
const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (theme === 'dark' || (!theme && prefersDark)) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    }
  } catch (e) {}
})()
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const isAdmin = headersList.get("x-is-admin") === "1";

  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansSC.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`min-h-full flex flex-col ${
          isAdmin ? "" : "pt-[76px]"
        }`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {!isAdmin && <Navbar />}
          {children}
          {!isAdmin && <Footer />}
        </ThemeProvider>
      </body>
    </html>
  );
}
