import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, DM_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import PwaRegistro from "@/components/PwaRegistro";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-playfair",
});
const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});

export const metadata: Metadata = {
  title: "FinStreak, de Arquitectura Financiera",
  description:
    "Aprende a manejar tu dinero jugando. Curso gratis de 438 lecciones de Arquitectura Financiera, con retos, rachas y amigos.",
  appleWebApp: { capable: true, title: "FinStreak", statusBarStyle: "black-translucent" },
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#c9a84c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${playfair.variable} ${dmMono.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
        </ThemeProvider>
        <PwaRegistro />
      </body>
    </html>
  );
}
