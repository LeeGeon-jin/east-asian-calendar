import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "./providers";
import { PwaRegister } from "@/components/PwaRegister";
import { hreflangLanguages } from "@/lib/locale-entries";

const ROOT_DESCRIPTION =
  "East Asian traditional calendar — Chinese, Korean, Vietnamese, and Japanese old calendar.";

export const metadata: Metadata = {
  metadataBase: new URL("https://east-asian-calendar.vercel.app"),
  title: "East Asian Calendar",
  description: ROOT_DESCRIPTION,
  applicationName: "East Asian Calendar",
  appleWebApp: {
    capable: true,
    title: "East Asian Calendar",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "East Asian Calendar",
    description: ROOT_DESCRIPTION,
    locale: "en_US",
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "East Asian Calendar",
    description: ROOT_DESCRIPTION,
  },
  alternates: {
    canonical: "/",
    languages: hreflangLanguages(),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('eac-theme-pref');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}try{var p=location.pathname.replace(/\\/+$/,'')||'/';var m={'/zh':'zh-CN','/zh-hant':'zh-TW','/vi':'vi','/ko':'ko','/ja':'ja','/en':'en'};var lang=m[p];if(lang)document.documentElement.lang=lang;}catch(e){}})();`,
          }}
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
        <PwaRegister />
      </body>
    </html>
  );
}
