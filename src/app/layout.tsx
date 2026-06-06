import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "VendorBridge — Procurement & Vendor Management ERP",
  description:
    "Centralized procurement ERP that digitizes the complete vendor procurement lifecycle — from vendor registration to invoice payment.",
  keywords: [
    "procurement",
    "vendor management",
    "ERP",
    "purchase orders",
    "invoices",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <TooltipProvider delay={200}>
          {children}
        </TooltipProvider>
        <Toaster
          position="top-right"
          richColors
          closeButton
          theme="light"
          toastOptions={{
            style: {
              background: "#ffffff",
              border: "1px solid #F0E8EC",
              color: "#1A1A2E",
            },
          }}
        />
      </body>
    </html>
  );
}
