import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { GlobalTopBar } from "@/components/shell/GlobalTopBar";
import { GuidedDemoOverlay } from "@/components/shell/GuidedDemoOverlay";
import { ComingSoonModal } from "@/components/shell/ComingSoonModal";
import { ToastContainer } from "@/components/shared/ToastContainer";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyMrSam 2.0 — Thane & Mumbai Pet-Care Marketplace Prototype",
  description:
    "Interactive 3-portal prototype for MyMrSam 2.0: Customer App, Vendor Portal, and Super Admin Portal serving Thane & Mumbai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FFFDF9] text-[#262324] flex flex-col">
        <GlobalTopBar />
        <div className="flex-1 flex flex-col">{children}</div>
        <GuidedDemoOverlay />
        <ComingSoonModal />
        <ToastContainer />
      </body>
    </html>
  );
}
