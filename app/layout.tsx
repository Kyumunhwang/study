import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lighthouse Study Tracker",
  description: "Lighthouse Summer School Self-Study Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <header className="header">
          <h1 className="text-gradient" style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>
            Lighthouse
          </h1>
          <nav className="flex gap-4">
            <a href="/login" className="btn btn-secondary">Login</a>
          </nav>
        </header>
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}
