import { Fraunces, Inter, IBM_Plex_Mono, Hind_Siliguri } from "next/font/google";

// Centralized font definitions so each Google Font is loaded once per app
export const displayFont = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const hindDisplayFont = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["600", "700"],
  variable: "--font-display-bn",
  display: "swap",
});

export const hindBodyFont = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["400", "500", "600"],
  variable: "--font-body-bn",
  display: "swap",
});

