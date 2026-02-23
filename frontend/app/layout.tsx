import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SlagVision — Análise de Escória de Ferro Gusa",
  description:
    "Plataforma de visão computacional para análise e classificação de escórias de alto-forno. Identifique grupos de escória, estime composição química e aperfeiçoe previsões com machine learning.",
  keywords: ["escória", "ferro gusa", "alto-forno", "visão computacional", "análise química"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.className} bg-zinc-950 antialiased`}>{children}</body>
    </html>
  );
}
