import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moore Universe Bible",
  description: "The comprehensive archive for Mariah Tyler Moore's creative works",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
