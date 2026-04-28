import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FloodIQ - AI Disaster Intelligence Platform",
  description: "Powered by Gemini 1.5 Flash for disaster triage",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
