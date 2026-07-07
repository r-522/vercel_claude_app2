import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claude チャット",
  description: "Anthropic Claude APIを利用したストリーミングチャットアプリ",
};

const DARK_MODE_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("darkMode");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = stored === "true" || (stored === null && prefersDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <script>{DARK_MODE_INIT_SCRIPT}</script>
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
