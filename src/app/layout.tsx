import type { Metadata } from "next";
import { Inter, Fraunces, Caveat } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700", "900"],
  style: ["normal", "italic"],
});
const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Bachpan Bites — Nostalgic Indian Snacks Delivered",
  description:
    "Khatori Khatta, Magic Pops, Poppins, Coffy Bite & more. Relive the 90s with every bite.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${hand.variable}`}>
      <body className="min-h-screen antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
