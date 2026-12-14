import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Incasio: facturile tale, plătite la timp",
  description:
    "Incasio îți pregătește la timp remindere pentru clienții care întârzie cu plata, până la somație, și se oprește când plătesc.",
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
