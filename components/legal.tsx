import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./ui.tsx";

export const CONTACT = "https://github.com/tweetbysobur/TANSA/issues";

export function Legal({ title, intro = "Last updated 25 December 2026", children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <main className="legal">
      <Link href="/" aria-label="Tansa home"><Logo /></Link>
      <h1>{title}</h1>
      <p className="soft">{intro}</p>
      {children}
      <nav aria-label="Pages"><Link href="/docs">Docs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/">Open Tansa</Link></nav>
    </main>
  );
}
