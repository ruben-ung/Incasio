import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Incasio: facturile tale, plătite la timp",
  description:
    "Incasio trimite singur remindere clienților care întârzie cu plata, până la somație, și se oprește când plătesc.",
};

export const viewport: Viewport = { themeColor: "#e9ede6", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
