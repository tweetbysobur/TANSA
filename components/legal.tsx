import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./ui.tsx";

export const CONTACT = "https://github.com/tweetbysobur/TANSA/issues";

export function Legal({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="legal">
      <Link href="/" aria-label="Tansa home"><Logo /></Link>
      <h1>{title}</h1>
      <p className="soft">Last updated 25 December 2026</p>
      {children}
      <nav aria-label="Legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/">Open Tansa</Link></nav>
    </main>
  );
}
