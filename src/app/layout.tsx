import type { Metadata } from "next";

import { fontVariables } from "@/styles/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "stills",
  description: "Bring a still to life.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="bg-canvas font-sans text-body text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
