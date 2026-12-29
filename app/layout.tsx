import "@fontsource-variable/anek-latin";
import "@fontsource-variable/anek-bangla";
import "@fontsource-variable/anek-devanagari";
import "@fontsource-variable/anek-gujarati";
import "@fontsource-variable/anek-gurmukhi";
import "@fontsource-variable/anek-kannada";
import "@fontsource-variable/anek-malayalam";
import "@fontsource-variable/anek-odia";
import "@fontsource-variable/anek-tamil";
import "@fontsource-variable/anek-telugu";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

const description = "Tansa is a multilingual communication platform that connects people across India by enabling seamless conversations in their preferred languages through translated text and voice.";

// Shared links, invites included, show the picture and this text.
export const metadata: Metadata = {
  metadataBase: new URL("https://tansa.abdulsobur.xyz"),
  title: "Tansa",
  description,
  openGraph: { title: "Tansa. Speak yours, they hear theirs.", description, images: "/og.jpg" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
