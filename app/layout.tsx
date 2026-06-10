import type { Metadata } from "next";
import "./globals.css";
import { ToastContainer } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "SNUV — 서울대 택시 동승",
  description: "서울대 학생 카카오T 택시 동승 매칭 서비스",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full bg-gray-50 antialiased">
        {children}
        <ToastContainer />
      </body>
    </html>
  );
}
