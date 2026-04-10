import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Manrope } from "next/font/google";

import { AppShellProvider } from "@/components/app-shell-provider";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display"
});

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-body"
});

export const metadata: Metadata = {
  title: "AI 面试辅导团队",
  description:
    "一个由 AI 员工分工协作驱动的面试辅导工作台，用于提交简历、JD 和经历材料，并生成招聘官与职业教练双视角分析。"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>
        <AppShellProvider>{children}</AppShellProvider>
      </body>
    </html>
  );
}
