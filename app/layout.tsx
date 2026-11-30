import type { Metadata } from "next";
import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "@fontsource-variable/montserrat";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";

// Fonts are self-hosted via @fontsource, so the build never depends on Google Fonts being reachable.

export const metadata: Metadata = {
  title: "LÄYRD | Espresso Shots & Cake-in-a-Can",
  description: "Premium layered desserts and espresso shots. Made fresh. Kept simple.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      {/* Browser extensions such as Grammarly add attributes to <body> before React loads.
          suppressHydrationWarning only ignores attribute differences on this one tag, not inside the page. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
