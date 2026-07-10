import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MATCHBOARD 26 — FIFA World Cup 2026",
  description:
    "Live departures-board style fixtures, standings and team data for the FIFA World Cup 2026.",
};

const NAV = [
  { href: "/", label: "Board" },
  { href: "/matches", label: "Fixtures" },
  { href: "/standings", label: "Groups" },
  { href: "/teams", label: "Teams" },
  { href: "/h2h", label: "Head-to-head" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-[var(--board-border)] bg-[var(--board-panel)] sticky top-0 z-30">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
              <Link href="/" className="flex items-baseline gap-2 shrink-0">
                <span className="font-mono font-bold text-[var(--board-amber)] tracking-tight text-lg">
                  MATCHBOARD
                </span>
                <span className="font-mono text-[var(--board-muted)] text-lg">26</span>
              </Link>
              <nav className="flex items-center gap-1 overflow-x-auto text-sm">
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-2 rounded text-[var(--board-muted)] hover:text-[var(--board-text)] hover:bg-[var(--board-panel-raised)] transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[var(--board-border)] mt-16">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-xs text-[var(--board-muted)] flex flex-col sm:flex-row gap-2 justify-between">
              <span>MATCHBOARD 26 — an independent fan project, not affiliated with FIFA.</span>
              <span>Data via football-data.org · scores may lag live TV by a few minutes.</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
