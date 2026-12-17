import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "הפסקה – כל מה שקורה בבית הספר, במקום אחד",
  description: "מערכת שעות, מבחנים, שיעורים פרטניים, צ׳אט עם מורים ועוד, במקום אחד",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
