import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { brand } from "@/config/brand";
import { AppShell } from "@/components/app/app-shell";
import "./globals.css";

const geist = Geist({ variable: "--font-app", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${brand.name} demo`, template: `%s · ${brand.name} demo` },
  description: brand.description,
  applicationName: brand.name,
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: brand.name, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#ffffff",
};

/** Applies the saved theme before first paint so dark mode never flashes white. */
const themeScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(brand.storageKey)})||"{}");var t=s.state&&s.state.settings.theme;if(t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} antialiased`}
      style={
        {
          "--brand": brand.colors.primary,
          "--on-brand": brand.colors.onPrimary,
          "--brand-ink": brand.colors.primaryText,
        } as CSSProperties
      }
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
