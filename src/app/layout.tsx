import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Digital Heroes | Golf Charity Platform",
  description: "Subscription golf platform with draws and charitable impact.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="sticky top-0 z-50 border-b border-zinc-800/70 bg-zinc-950/75 backdrop-blur-xl">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 md:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-teal-500/15 ring-1 ring-teal-300/30">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4.5 w-4.5 text-teal-300">
                  <path
                    d="M4 17.5 9.8 6.8c.5-.9 1.9-.9 2.4 0L18 17.5M8.7 15h6.6M12 6v-2.2M16.8 5.6l1.6-1.6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-sm font-semibold tracking-wide text-zinc-100">Fairway For Good</span>
            </Link>

            <nav className="mx-auto flex w-fit flex-wrap items-center justify-center gap-1 rounded-full border border-zinc-800/90 bg-zinc-900/70 px-2 py-1 text-sm">
              <Link href="/charities" className="rounded-full px-3 py-1.5 text-zinc-300 transition hover:bg-zinc-800 hover:text-teal-200">
                Charities
              </Link>
              <Link href="/donate" className="rounded-full px-3 py-1.5 text-zinc-300 transition hover:bg-zinc-800 hover:text-teal-200">
                Donate
              </Link>
              <Link href="/dashboard" className="rounded-full px-3 py-1.5 text-zinc-300 transition hover:bg-zinc-800 hover:text-teal-200">
                Dashboard
              </Link>
              <Link href="/admin" className="rounded-full px-3 py-1.5 text-zinc-300 transition hover:bg-zinc-800 hover:text-teal-200">
                Admin
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              <Link href="/login" className="rounded-full px-3 py-1.5 text-sm text-zinc-300 transition hover:text-teal-200">
                Login
              </Link>
              <Link href="/register" className="rounded-full bg-teal-600 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-teal-500">
                Register
              </Link>
            </div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
