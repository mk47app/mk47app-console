import type { Metadata } from "next";

import { OfferSessionProvider } from "@/components/offer/offer-session-provider";
import { t } from "@/lib/i18n";

import "./globals.css";

export const metadata: Metadata = {
  title: t("common.app.title"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <OfferSessionProvider>{children}</OfferSessionProvider>
      </body>
    </html>
  );
}
