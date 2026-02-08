import "./globals.css";
import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: "Flow 助理 · 个人版",
  description: "半自动交易助理（Demo）",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
