import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tsoft - Bought Leaf Management",
  description: "Tea leaf buying and selling management system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-100">
        {children}
      </body>
    </html>
  );
}
