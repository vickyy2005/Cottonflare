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
  metadataBase: new URL("https://www.cottonflare.com"),
  title: "Cotton Flare | Handcrafted Crochet Bouquets, Handkerchiefs & Gifts",
  description:
    "Handmade crochet bouquets, forever flowers, hand-embroidered cotton handkerchiefs, floral hair accessories, keychains, sew-on patches, and hoop art crafted by hand in India.",
  keywords: [
    "Cotton Flare",
    "handmade crochet bouquets",
    "hand embroidered handkerchief",
    "custom name handkerchief",
    "crochet flowers India",
    "crochet hair clips",
    "crochet keychains",
    "sew on crochet patches",
    "embroidery hoop art",
  ],
  openGraph: {
    type: "website",
    url: "https://www.cottonflare.com",
    siteName: "Cotton Flare",
    title: "Cotton Flare | Handcrafted Crochet & Embroidery Gifts",
    description:
      "Handmade crochet bouquets, custom embroidered cotton handkerchiefs, floral hair clips, keychains & DIY hoop art crafted with love.",
    images: [{ url: "/images/cotton-flare-logo.png", alt: "Cotton Flare" }],
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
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
