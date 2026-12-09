import { Onest } from "next/font/google";

// Onest: savremen, čitljiv font sa punom podrškom za č ć š ž đ (latin-ext) i ćirilicu
export const onest = Onest({
  subsets: ["latin", "latin-ext"],
  variable: "--font-onest",
  display: "swap",
});
