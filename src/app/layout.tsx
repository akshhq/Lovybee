import type { Metadata, Viewport } from "next";
import "@fontsource/young-serif/latin-400.css";
import "@fontsource-variable/hanken-grotesk/index.css";
import "@fontsource/dm-mono/latin-400.css";
import "@fontsource/dm-mono/latin-500.css";
import { Footer } from "@/components/Footer";
import { MotionProvider } from "@/components/MotionPrimitives";
import { Navbar } from "@/components/Navbar";
import { LiveCatalogProvider } from "@/components/LiveCatalog";
import { ShoppingProvider } from "@/components/Shopping";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { buildOrganizationJsonLd } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.brand.name} — Skin care & Beauty and Lifestyle`,
    template: `%s | ${siteConfig.brand.name}`,
  },
  description: siteConfig.brand.shortDescription,
  icons: {
    icon: assetUrl("/favicon.png"),
    apple: assetUrl("/apple-touch-icon.png"),
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.brand.name,
    locale: "en_IN",
    images: [
      {
        url: siteConfig.brand.logo.src,
        alt: siteConfig.brand.logo.alt,
      },
    ],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FDFBF7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = buildOrganizationJsonLd();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-[100dvh] flex flex-col">
        <div className="paper-grain" aria-hidden="true" />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:label focus:text-paper"
        >
          Skip to main content
        </a>

        <MotionProvider>
          <LiveCatalogProvider><ShoppingProvider>
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </ShoppingProvider></LiveCatalogProvider>
        </MotionProvider>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
