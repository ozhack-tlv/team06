import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OzPro – הלוח האישי שלי",
  description: "לוח אישי לתלמידי תיכון עמוס עוז: מבחנים, מערכת שעות, ציונים ועוד",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
