import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { OwlStage } from "@/components/owl-stage";
import { PageTransition } from "@/components/page-transition";
import { RevealObserver } from "@/components/reveal-observer";
import { SiteHeader } from "@/components/site-header";
import { links, site } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${site.shortName} · ${site.role}`,
    template: `%s · ${site.shortName}`,
  },
  description: site.description,
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    "Lhiam Lingco",
    "software engineer",
    "full-stack developer",
    "Next.js",
    "TypeScript",
    "Supabase",
    "AI SDK",
    "Three.js",
    "portfolio",
  ],
  openGraph: {
    title: `${site.shortName} · ${site.role}`,
    description: site.description,
    url: "/",
    siteName: site.shortName,
    locale: "en_PH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.shortName} · ${site.role}`,
    description: site.description,
  },
  robots: { index: true, follow: true },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  description: site.description,
  sameAs: links.filter((l) => l.id !== "resume").map((l) => l.href),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        {process.env.NEXT_PUBLIC_FB_APP_ID && (
          <meta property="fb:app_id" content={process.env.NEXT_PUBLIC_FB_APP_ID} />
        )}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-ground font-sans text-ink antialiased">
        <SiteHeader />
        {children}
        <PageTransition />
        <OwlStage />
        <RevealObserver />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
