"use client";
import { BookOpen, LogIn, Menu, MessageCircle, Route, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Logo } from "./ui.tsx";

/** The landing page's links on a phone, in the same side panel the app uses. */
export function LandingMenu({ signedIn }: { signedIn: boolean }) {
  const menu = useRef<HTMLDialogElement>(null);
  const icon = { size: 22, strokeWidth: 1.8, "aria-hidden": true } as const;
  return (
    <>
      <button type="button" className="icon l-open" aria-label="Open menu" onClick={() => menu.current?.showModal()}><Menu size={26} strokeWidth={1.8} aria-hidden="true" /></button>
      <dialog ref={menu} tabIndex={-1} className="drawer" aria-label="Menu" onClick={(event) => (event.target === menu.current || (event.target as Element).closest("a")) && menu.current?.close()}>
        <div className="side l-menu">
          <div className="l-top"><Logo /><button type="button" className="icon" aria-label="Close menu" onClick={() => menu.current?.close()}><X size={24} strokeWidth={1.8} aria-hidden="true" /></button></div>
          <nav aria-label="Main">
            <a href="#how"><Route {...icon} />How it works</a>
            <Link href="/docs"><BookOpen {...icon} />Docs</Link>
          </nav>
          <nav className="l-account" aria-label="Account">
            {signedIn
              ? <Link href="/chats"><MessageCircle {...icon} />Open your chats</Link>
              : <><Link href="/signin"><LogIn {...icon} />Sign in</Link><Link href="/join"><UserPlus {...icon} />Create your account</Link></>}
          </nav>
        </div>
      </dialog>
    </>
  );
}
