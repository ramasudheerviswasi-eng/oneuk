import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { PWAInstallPrompt } from "@/components/common/PWAInstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#073B2E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "OneUK - Hyperlocal Grocery Price Discovery & Pickup",
  description:
    "Discover local independent shops, compare product prices, and order click-and-collect across multiple nearby stores.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "OneUK",
  },
  icons: {
    icon: [
      { url: "/icon.png?v=9", sizes: "64x64", type: "image/png" },
      { url: "/favicon-32x32.png?v=9", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico?v=9", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png?v=9", sizes: "180x180", type: "image/png" },
      { url: "/brand/pwa/apple-touch-icon-v7.png?v=9", sizes: "180x180", type: "image/png" },
      { url: "/apple-touch-icon-precomposed.png?v=9", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Early capture script for PWA beforeinstallprompt to prevent Chromium race conditions */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
              window.addEventListener('beforeinstallprompt', function(e){
                e.preventDefault();
                window.deferredPrompt = e;
                window.dispatchEvent(new CustomEvent('pwa-prompt-available', { detail: e }));
              });
            })();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
        <AppProviders>
          {children}
          <PWAInstallPrompt />
        </AppProviders>
      </body>
    </html>
  );
}
