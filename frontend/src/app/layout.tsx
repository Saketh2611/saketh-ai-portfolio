import type { Metadata } from "next";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/site";
import { RobotAssistant } from "@/components/RobotAssistant";
import "./globals.css";

const bebas = localFont({
  src: "./fonts/bebas-neue-latin.woff2",
  variable: "--font-bebas",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 800",
  variable: "--font-inter",
  display: "swap",
});

const plexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-regular-latin.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-medium-latin.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Saketh Vaddiparthi — AI Engineer",
  description:
    "AI Engineer building RAG pipelines, LLM agents, and production backend systems. Chat with an AI assistant that knows his work.",
  openGraph: {
    title: "Saketh Vaddiparthi — AI Engineer",
    description:
      "AI Engineer building RAG pipelines, LLM agents, and production backend systems. Chat with an AI assistant that knows his work.",
    url: SITE_URL,
    siteName: "Saketh Vaddiparthi",
    type: "website",
    images: [{ url: `${SITE_URL}/opengraph-image` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saketh Vaddiparthi — AI Engineer",
    description:
      "AI Engineer building RAG pipelines, LLM agents, and production backend systems. Chat with an AI assistant that knows his work.",
    images: [`${SITE_URL}/opengraph-image`],
  },
  verification: {
    google: "Q4lfruhPccMwhzcAt9MXywZOL7k2QWr6br9ORavoRmk",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${bebas.variable} ${inter.variable} ${plexMono.variable}`}>
      <body>
        {children}
        <RobotAssistant />
      </body>
    </html>
  );
}
