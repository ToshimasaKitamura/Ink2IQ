import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ink2IQ - ドキュメントから自動クイズ生成",
  description:
    "ドキュメントをアップロードするだけで、AIが自動的にクイズを生成します。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        {children}
      </body>
    </html>
  );
}
