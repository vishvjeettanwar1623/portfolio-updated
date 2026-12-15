import React from "react";
import type { Metadata } from "next";
import {
  Noto_Sans,
  Audiowide,
  Tektur,
  Syne_Mono,
  Wallpoet,
  Bungee_Outline,
} from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";

import { SoundProvider } from "@/context/SoundContext";
import { SeasonProvider } from "@/context/SeasonContext";
import { WeatherGlassProvider } from "@/context/WeatherGlassContext";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { TabTitleWatcher } from "@/components/ui/TabTitleWatcher";

const noto = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto",
  display: "swap",
});

const audiowide = Audiowide({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-audiowide",
  display: "swap",
});

const tektur = Tektur({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-tektur",
  display: "swap",
});

const syneMono = Syne_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-syne-mono",
  display: "swap",
});

const wallpoet = Wallpoet({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-wallpoet",
  display: "swap",
});

const bungeeOutline = Bungee_Outline({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bungee-outline",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} · ${SITE_CONFIG.role}`,
    template: `%s · ${SITE_CONFIG.name.split(" ")[0]}`,
  },
  description:
    "Full-Stack & Web3 Developer building high-performance decentralized protocols, kinetic frontends, and scalable systems.",
  keywords: [
    SITE_CONFIG.name,
    SITE_CONFIG.name.split(" ")[0],
    "Full-Stack Developer",
    "Web3 Developer",
    "Smart Contracts",
    "Solidity",
    "Next.js",
    "React",
    "TypeScript",
    "Creative Developer",
    "Portfolio",
  ],
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.name,
  openGraph: {
    title: `${SITE_CONFIG.name} · ${SITE_CONFIG.role}`,
    description:
      "Full-Stack & Web3 Developer building high-performance decentralized protocols and kinetic frontends.",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} · ${SITE_CONFIG.role}`,
    description:
      "Full-Stack & Web3 Developer building high-performance decentralized protocols and kinetic frontends.",
    creator: SITE_CONFIG.socials.twitter.handle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_CONFIG.url}/#person`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      jobTitle: SITE_CONFIG.role,
      sameAs: [
        SITE_CONFIG.socials.github.href,
        SITE_CONFIG.socials.linkedin.href,
        SITE_CONFIG.socials.twitter.href,
      ],
      knowsAbout: [
        "Full-Stack Development",
        "Web3 Development",
        "Smart Contracts",
        "Solidity",
        "Next.js",
        "React",
        "TypeScript",
        "Creative Web Development",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.url}/#website`,
      url: SITE_CONFIG.url,
      name: `${SITE_CONFIG.name} Portfolio`,
      publisher: {
        "@id": `${SITE_CONFIG.url}/#person`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`dark ${noto.variable} ${audiowide.variable} ${tektur.variable} ${syneMono.variable} ${wallpoet.variable} ${bungeeOutline.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased font-sans" suppressHydrationWarning>
        <TabTitleWatcher />
        <SoundProvider>
          <SeasonProvider>
            <WeatherGlassProvider>
              <SmoothScroll>
                {children}
              </SmoothScroll>
            </WeatherGlassProvider>
          </SeasonProvider>
        </SoundProvider>
      </body>
    </html>
  );
}
