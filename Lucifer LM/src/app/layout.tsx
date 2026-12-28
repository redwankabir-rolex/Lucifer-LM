import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lucifer-LM — The Parasite Engine",
  description: "Clone any AI model's workflow. Reverse-engineer any mind. No cost. No subscription. Local parasite engine.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased grain">{children}</body>
    </html>
  );
}
