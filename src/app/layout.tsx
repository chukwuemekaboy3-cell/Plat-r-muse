import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/data/site";
import { INTRO_HEAD_SCRIPT } from "@/lib/intro";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SampleBanner from "@/components/SampleBanner";
import Cursor from "@/components/Cursor";
import IntroLoader from "@/components/IntroLoader";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"], // 700 dropped: only the logo and jar initials used it (now 600)
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: SITE_TITLE, template: "%s · Plat’r Muse" },
  description: SITE_DESCRIPTION,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#33402a", // Deep Olive: matches the header in the browser bar
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the head script may add "seen-intro" to <html> before React hydrates.
    <html lang="en-NG" className={`${cormorant.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_HEAD_SCRIPT }} />
      </head>
      <body>
        <Providers>
          <Header />
          <SampleBanner />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
        <IntroLoader />
        <Cursor />
      </body>
    </html>
  );
}
