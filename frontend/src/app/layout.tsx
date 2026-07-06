import type { Metadata } from "next";
import { Rubik, Heebo, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "@/lib/authContext";
import "./globals.css";

// ============================================================================
// ROOT LAYOUT — Server Component. Sets the document to Hebrew + RTL (spec
// req #2: the site default is Hebrew display) and wires up Hebrew-capable
// fonts. It renders the client-side AuthProvider without itself becoming a
// Client Component — a common intentional Next.js pattern.
// ============================================================================
const rubik = Rubik({
  subsets: ["hebrew", "latin"],
  variable: "--font-rubik",
  weight: ["500", "600", "700"],
});
const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
  weight: ["400", "500", "600"],
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "בשטח — רשת הצלה מבוססת LoRa",
  description: "רשת קהילתית של דפיברילטורים מחוברי LoRa להצלת חיים בשטח.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // dir="rtl" + lang="he" flips the entire layout to right-to-left Hebrew.
    <html lang="he" dir="rtl" className={`${rubik.variable} ${heebo.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-night text-mist font-body antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
