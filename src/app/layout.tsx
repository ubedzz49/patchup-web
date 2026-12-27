import type { Metadata, Viewport } from "next";
import { Amiri, Cormorant_Garamond, Fraunces, Inter, Tiro_Devanagari_Sanskrit, Noto_Nastaliq_Urdu, Noto_Sans_Devanagari, Noto_Sans_Malayalam, Noto_Sans_Tamil, Noto_Sans_Telugu } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { PwaRegister } from "@/components/pwa";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif", axes: ["SOFT", "opsz"] });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], variable: "--font-deva", weight: ["400", "500", "600"] });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-urdu", weight: ["400", "600"] });
// v8 display faces for scripture and quotes: Cormorant for the English, Amiri for Arabic,
// Tiro for Sanskrit. Loaded on demand
const display = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600"], style: ["normal", "italic"] });
const arabic = Amiri({ subsets: ["arabic"], variable: "--font-arabic", weight: ["400", "700"], preload: false });
const sanskrit = Tiro_Devanagari_Sanskrit({ subsets: ["devanagari"], variable: "--font-sanskrit", weight: "400", style: ["normal", "italic"], preload: false });
// the three southern scripts load only when a page uses them
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", weight: ["400", "500", "600"], preload: false });
const telugu = Noto_Sans_Telugu({ subsets: ["telugu"], variable: "--font-telugu", weight: ["400", "500", "600"], preload: false });
const malayalam = Noto_Sans_Malayalam({ subsets: ["malayalam"], variable: "--font-malayalam", weight: ["400", "500", "600"], preload: false });

export const metadata: Metadata = {
  title: "Patch Up · Talk today, so you don't regret tomorrow",
  description: "Guided, private conversations for families, relatives and friends, with a psychologist, a scholar of your faith, or both.",
  appleWebApp: { capable: true, title: "Patch Up", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#fbf6ef", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-role="user" className={`${sans.variable} ${serif.variable} ${deva.variable} ${urdu.variable} ${tamil.variable} ${telugu.variable} ${malayalam.variable} ${display.variable} ${arabic.variable} ${sanskrit.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <Providers>{children}</Providers>
        <PwaRegister />
      </body>
    </html>
  );
}
