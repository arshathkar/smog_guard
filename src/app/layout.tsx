import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./base.css";
import "./tokens.css";
import "./glass.css";
import { PreferenceApplier } from "@/ui/PreferenceApplier";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SmogGuard — Winter Smog & Air Pollution Assistant",
  description:
    "A GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. Suggests low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to your location and lifestyle.",
  keywords: [
    "air quality",
    "smog",
    "pollution",
    "AQI",
    "PM2.5",
    "indoor air",
    "purifier",
    "winter smog",
    "India",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <PreferenceApplier />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {/* L1: Backdrop blobs */}
        <div className="backdrop-blobs" aria-hidden="true">
          <div className="blob-amber" />
        </div>
        {children}
      </body>
    </html>
  );
}
