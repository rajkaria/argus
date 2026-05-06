import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://argus.xyz"),
  title: {
    default: "Argus — Verifiable Autonomous Capital Protocol",
    template: "%s · Argus",
  },
  description:
    "Argus is the trust layer for AI-managed capital on Mantle. Every agent decision is sealed in hardware, attested on-chain, and auditable forever.",
  keywords: [
    "Argus",
    "Mantle",
    "ERC-8004",
    "AI agent",
    "verifiable AI",
    "TEE attestation",
    "DeFi",
    "RWA",
  ],
  openGraph: {
    title: "Argus — Verifiable Autonomous Capital Protocol",
    description:
      "BlackRock, built by AI. Owned by users. Verified by math. Argus is the trust layer for agentic finance on Mantle.",
    url: "https://argus.xyz",
    siteName: "Argus",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Argus — Verifiable Autonomous Capital Protocol",
    description:
      "Every AI agent decision sealed in hardware, attested on-chain, auditable forever. Built on Mantle.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
