import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "POS Colorant Formulator & Rulebook | Kolor Canvas",
  description:
    "Weight-only POS machine colorant formulation studio with live patent guardrails, DELTA-S 5225 guidance, multi-source comparisons, and Lab QC log.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900 min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
