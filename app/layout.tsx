import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SENTINEL — AI Damage Scan",
    template: "%s | SENTINEL",
  },
  description:
    "Military-grade AI damage detection. Upload any image and receive instant structural damage analysis with confidence scoring and heatmap visualisation.",
  keywords: [
    "damage detection",
    "AI scan",
    "structural analysis",
    "computer vision",
    "ResNet",
    "Grad-CAM",
  ],
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#070B0F",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=JetBrains+Mono:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-sentinel-bg text-sentinel-text font-body antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
