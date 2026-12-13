import type { Metadata, Viewport } from "next";
import { Fraunces, Fredoka, Nunito } from "next/font/google";
import Script from "next/script";
import { getContent } from "@/lib/content";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "800"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-fredoka",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--font-nunito",
});

const { site } = getContent();
const analyticsId = process.env.NEXT_PUBLIC_ANALYTICS_ID;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.URL ?? "http://localhost:3000"),
  title: { default: `${site.name}: pre-order jus, kue kering & hampers`, template: `%s · ${site.name}` },
  description: site.heroLine,
  openGraph: {
    siteName: site.name,
    locale: "id_ID",
    type: "website",
    images: [{ url: "/logo-dapur-fiku.png", width: 480, height: 480, alt: `Logo ${site.name}` }],
  },
};

export const viewport: Viewport = {
  themeColor: "#1B3F12",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${fraunces.variable} ${fredoka.variable} ${nunito.variable}`}>
      <body>
        {children}
        {analyticsId && (
          <Script src="https://cloud.umami.is/script.js" data-website-id={analyticsId} strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
