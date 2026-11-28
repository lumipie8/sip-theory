import type { Metadata } from "next";
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/cart/CartDrawer";
import CommerceHydrator from "@/components/CommerceHydrator";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "SIP THEORY — Immersive Artisanal Beverage Commerce",
  description:
    "Interactive 3D beverage showcase & editorial e-commerce platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${syne.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#09090B] font-[family-name:var(--font-plus-jakarta)] text-zinc-100 antialiased selection:bg-[#C6A46A] selection:text-[#09090B]">
        <CommerceHydrator />
        <Navbar />
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
