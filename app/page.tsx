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
    "Rent sanitized Bedroom, Kitchen, Bathroom, and Cleaning kits delivered straight to your Brussels flat or student residence.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth bg-white text-[#141412]">
      <body
        className={`${plusJakarta.className} min-h-screen bg-white text-[#141412] antialiased`}
      >
        {children}
      </body>
    </html>
  );
}