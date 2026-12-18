import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SHOE KADAI — Pick a shoe and it comes with you.",
  description:
    "A one-page 3D shop for thirteen shoes, each named after a bird. Demo shop built with Next.js, three.js, GSAP, Lenis, and Rapier.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
