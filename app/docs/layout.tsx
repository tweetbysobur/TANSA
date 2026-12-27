import Link from "next/link";
import type { ReactNode } from "react";
import { REPO } from "../../components/docs-content.tsx";
import { Logo } from "../../components/ui.tsx";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="d-page">
      <header className="d-top">
        <Link href="/" aria-label="Tansa home"><Logo /></Link>
        <nav aria-label="Main"><Link href="/docs">Docs</Link><Link href="/#how">How it works</Link></nav>
        <Link className="button small" href="/signin">Launch app</Link>
      </header>
      {children}
      <footer className="d-foot"><span>© 2026 Tansa</span><nav aria-label="Footer"><Link href="/">Home</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href={REPO}>Source code</a></nav></footer>
    </div>
  );
}
