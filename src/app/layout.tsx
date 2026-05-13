import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "사내 모의 피싱 훈련",
  description: "사내 모의 피싱 캠페인 운영 플랫폼"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
