import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "EdgeResQ — Data Fusion Engine for LGU Disaster Response",
  description:
    "An enterprise-grade Data Fusion Engine built for Philippine LGUs. Zero infrastructure. Zero false positives. Total response visibility.",
  openGraph: {
    title: "EdgeResQ — Data Fusion Engine for LGU Disaster Response",
    description:
      "An enterprise-grade Data Fusion Engine built for Philippine LGUs. Zero infrastructure. Zero false positives. Total response visibility.",
    type: "website",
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
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#06060b] text-slate-200 antialiased font-[family-name:var(--font-inter)]">
        {children}
      </body>
    </html>
  );
}
