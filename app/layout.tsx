import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://roflow.app"),
  title: "Roflow | HTML to Webflow Converter",
  description: "Seamlessly convert your HTML/CSS websites to Webflow-ready elements. Upload your folder, get instant Webflow-compatible JSON.",
  keywords: ["HTML to Webflow", "Webflow converter", "CSS to Webflow", "web design tools", "no-code"],
  authors: [{ name: "Roflow Team" }],
  creator: "Roflow",
  publisher: "Roflow",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://roflow.app",
    siteName: "Roflow",
    title: "Roflow | HTML to Webflow Converter",
    description: "Seamlessly convert your HTML/CSS websites to Webflow-ready elements.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Roflow - HTML to Webflow Converter",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Roflow | HTML to Webflow Converter",
    description: "Seamlessly convert your HTML/CSS websites to Webflow-ready elements.",
    images: ["/og-image.png"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col bg-background text-foreground`}
        suppressHydrationWarning
      >
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
