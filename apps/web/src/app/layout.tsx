import type { Metadata } from "next";
import { QueryProvider } from "@/lib/query-client";
import { AuthProvider } from "@/lib/auth/auth-context";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mercatus",
  description: "The AI talent marketplace connecting workers, recruiters, and teams.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <QueryProvider><AuthProvider><SiteHeader />{children}</AuthProvider></QueryProvider>
      </body>
    </html>
  );
}
