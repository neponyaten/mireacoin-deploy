import type { Metadata } from "next";
import "./globals.css";
import "./mireacoin.css";

export const metadata: Metadata = {
  title: "MireaCoin | Студенческая коллекция",
  description: "Получайте MC за учебные баллы из Pulse, собирайте монеты и участвуйте в рейтинге МИРЭА.",
  icons: {
    icon: { url: "/brand/mireacoin-mark.svg", type: "image/svg+xml" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" data-theme="light" suppressHydrationWarning>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
