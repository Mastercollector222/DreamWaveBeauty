import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth-provider";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { VisitorTracker } from "@/components/visitor-tracker";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "DreamWave Beauty | Nail Sets & Beauty Essentials",
    template: "%s | DreamWave Beauty",
  },
  description:
    "Shop dreamy handcrafted nail sets and beauty essentials at DreamWave Beauty.",
};

const baseHtmlClass = `${manrope.variable} ${cormorant.variable} h-full antialiased`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={baseHtmlClass}>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <CartProvider>
            <VisitorTracker />
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
