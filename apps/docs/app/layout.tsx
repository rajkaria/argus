import type { ReactNode } from "react";
import { RootProvider } from "fumadocs-ui/provider";
import "./global.css";

export const metadata = {
  metadataBase: new URL("https://docs.argus.xyz"),
  title: {
    default: "Argus Docs",
    template: "%s · Argus Docs",
  },
  description:
    "Documentation for Argus — the Verifiable Autonomous Capital Protocol on Mantle.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
