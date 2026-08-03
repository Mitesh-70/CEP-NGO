import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const interSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SevaSaarthi",
  description: "Collaborate. Contribute. Create Impact.",
  icons: {
    icon: "/images-website/vercel.svg",
    shortcut: "/images-website/vercel.svg",
    apple: "/images-website/vercel.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${interSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-800 antialiased">{children}</body>
    </html>
  );
}
