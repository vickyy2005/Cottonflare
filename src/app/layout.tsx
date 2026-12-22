import type { Metadata } from "next";
import { Poppins, Great_Vibes } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import StorefrontShell from "@/components/StorefrontShell";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-great-vibes",
});

export const metadata: Metadata = {
  title: "Cotton Flare | Handcrafted Crochet Bouquets & Floral Gifts",
  description:
    "Handmade crochet bouquets, potted blooms, hair gajras, and curated gift boxes crafted with love.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${greatVibes.variable}`}>
      <body className="min-h-screen flex flex-col antialiased bg-[#FDF7F0] text-[#222222]">
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
