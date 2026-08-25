import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "부산바이브코딩스터디 | 함께 만들고 배우는 부산 모임",
  description: "코딩을 잘 몰라도 괜찮아요. 초보자와 개발자가 함께 만들고 배우는 부산바이브코딩스터디입니다.",
  openGraph: {
    title: "부산바이브코딩스터디",
    description: "각자 만들고 싶은 것을, 함께 시작하는 부산의 스터디",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "부산바이브코딩스터디",
    description: "각자 만들고 싶은 것을, 함께 시작하는 부산의 스터디",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
