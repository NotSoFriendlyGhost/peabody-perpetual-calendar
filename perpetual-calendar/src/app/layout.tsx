import type { Metadata } from "next";
import { Crimson_Pro, Felipa, Figtree } from "next/font/google";
import "./globals.css";

// Free stand-ins for the Yale Peabody Museum website's typefaces, which are licensed to Yale's own sites:
// Figtree for Mallory Compact (headings, navigation, text) and Crimson Pro for YaleNew (the engraved German lines in the readings panel).
const sans = Figtree({
  variable: "--font-figtree",
  weight: ["300", "400", "500"],
  subsets: ["latin"],
});

const serif = Crimson_Pro({
  variable: "--font-serif-yale",
  weight: "400",
  subsets: ["latin"],
});

// Closest web font to the hand-engraved italic in the calendar's windows: like the engraver's hand it has
// a large x-height, plain capitals and a gentle slant (compared against the seasons video).
const engraved = Felipa({
  variable: "--font-engraved",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Perpetual Calendar",
  description: "An interactive version of a German silver perpetual calendar (Calendarium Perpetuum), c. 1580.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${engraved.variable} h-full antialiased`}>
      <body className="h-full">{children}</body>
    </html>
  );
}
