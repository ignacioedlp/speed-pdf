import type { Metadata } from "next";
import { Syne, Outfit, Geist_Mono } from "next/font/google";
import "./globals.css";

/* Display font — bold, geometric, distinctive */
const displayFont = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

/* Body font — clean, modern, readable */
const bodyFont = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

/* Mono font for code blocks */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Speed PDF — Visual PDF Builder",
  description:
    "Build stunning PDFs visually and export production-ready React-PDF code. Drag & drop, live preview, and instant code generation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${displayFont.variable} ${bodyFont.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
