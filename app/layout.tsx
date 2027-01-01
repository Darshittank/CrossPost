import type { ReactNode } from "react";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--body" });
const head = Sora({ subsets: ["latin"], variable: "--head" });
export const metadata = { title: "Crosspost" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${head.variable}`}>
      <body className="font-[family-name:var(--body)] antialiased">{children}</body>
    </html>
  );
}
