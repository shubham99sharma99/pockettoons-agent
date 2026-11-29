import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import Nav from "./nav";
import { BrandMark } from "./icons";
import { ServerPill, ServerProvider } from "./server-context";
import ThemeToggle from "./theme-toggle";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", weight: ["600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "PocketToons Analytics",
  description: "An AI analyst for PocketToons: ask product questions in plain English and get answers where every number cites a query.",
};

// Runs before paint so the saved theme never flashes. Dark is the default.
const themeScript = `try{var t=localStorage.getItem("pt-theme");if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <ServerProvider>
          <header className="top">
            <div className="inner">
              <Link href="/" className="brand">
                <BrandMark />
                <span>PocketToons<small>Analytics agent</small></span>
              </Link>
              <Nav />
              <div className="top-actions">
                <ServerPill />
                <ThemeToggle />
              </div>
            </div>
          </header>
          <main>{children}</main>
          <footer className="site">
            <div className="inner">
              <span>PocketToons is a fictional freemium anime streaming app with simulated data. Built for the Pocket FM Lead Product Analyst take-home; not an official Pocket FM product.</span>
              <a href="https://github.com/shubham99sharma99/pockettoons-agent" target="_blank" rel="noreferrer">Source on GitHub</a>
            </div>
          </footer>
        </ServerProvider>
      </body>
    </html>
  );
}
