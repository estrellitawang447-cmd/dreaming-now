import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "把我写成主角 - Dreaming Now",
  description: "生成式 AI 辅助的 Galgame 影视互动游戏。你写下的台词，正在反过来书写现实。",
  icons: {
    icon: "/assets/art/ui/favicon.svg",
    shortcut: "/assets/art/ui/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
