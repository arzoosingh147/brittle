import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { ShieldCheck, Database, LayoutDashboard } from "lucide-react";

export const metadata: Metadata = {
  title: "Brittle — Multi-Agent Pull Request Reviewer",
  description: "Autonomous multi-agent code analysis pipeline powered by LangGraph, pgvector, and Google Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#f8f6f0] text-[#111111] antialiased min-h-screen flex flex-col" suppressHydrationWarning>
        {/* Navigation Bar */}
        <header className="sticky top-0 z-40 border-b border-[#e5e2d9] bg-[#f8f6f0]/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/dashboard" className="flex items-center gap-2.5 font-bold text-lg tracking-tight text-[#111111]">
                <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center text-white shadow-sm">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <span>
                  Brittle
                  <span className="text-[#111111] font-mono text-xs ml-1.5 px-2 py-0.5 rounded-md bg-[#efece4] border border-[#dcd8cc]">
                    PR
                  </span>
                </span>
              </Link>

              <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
                <Link
                  href="/dashboard"
                  className="px-3 py-1.5 rounded-lg text-[#555555] hover:text-[#111111] hover:bg-[#efece4] transition-colors flex items-center gap-1.5"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#111111]" />
                  Dashboard
                </Link>
                <Link
                  href="/repos"
                  className="px-3 py-1.5 rounded-lg text-[#555555] hover:text-[#111111] hover:bg-[#efece4] transition-colors flex items-center gap-1.5"
                >
                  <Database className="w-4 h-4 text-[#111111]" />
                  Repositories
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#059669] bg-[#ecfdf5] border border-[#a7f3d0] px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse" />
                Agent Pipeline Active
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#e5e2d9] py-8 text-center text-xs text-[#8a8880] bg-[#f8f6f0]">
          <p>© 2026 Brittle — Parallel Multi-Agent Code Review & Vector Store Indexing</p>
        </footer>
      </body>
    </html>
  );
}
