import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Pack & Collect — Circular Student Essentials in Brussels",
  description:
    "Skip expensive shopping trips and end-of-semester waste. Rent sanitized Kitchen, Bedroom, Bathroom, and Cleaning kits delivered straight to your Brussels flat or student residence.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={plusJakarta.className}>{children}</body>
    </html>
  );
}