import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { buildOgUrl, safeBaseUrl } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Mesma fonte do card PNG (assets/fonts) — mantém a identidade visual entre UI e card.
const poppins = localFont({
  src: "../assets/fonts/Poppins-Bold.ttf",
  weight: "700",
  style: "normal",
  variable: "--font-poppins",
  display: "swap",
});

const title = "DevWrapped · Seu ano no GitHub em slides";
const description =
  "Gere um Wrapped do seu ano no GitHub: commits, maior sequência, linguagens, estrelas e PRs em slides animados — com um card PNG pronto para compartilhar.";

export const metadata: Metadata = {
  metadataBase: safeBaseUrl(),
  title: {
    default: title,
    template: "%s · DevWrapped",
  },
  description,
  applicationName: "DevWrapped",
  keywords: ["github", "wrapped", "devwrapped", "estatísticas", "developer", "open graph"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "DevWrapped",
    title,
    description,
    images: [{ url: buildOgUrl(), width: 1080, height: 1350, alt: "DevWrapped — seu ano no GitHub em slides" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [buildOgUrl()],
  },
};

export const viewport: Viewport = {
  themeColor: "#09080d",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // As variáveis de fonte ficam no <html> porque é lá que o shadcn aplica `font-sans`;
  // se ficassem só no <body>, `var(--font-sans)` não existiria no <html> e o texto cairia na serifa padrão.
  const fontVariables = `${geistSans.variable} ${geistMono.variable} ${poppins.variable}`;

  return (
    <html lang="pt-BR" className={`dark ${fontVariables}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
