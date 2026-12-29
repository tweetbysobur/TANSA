"use client";
import { LogOut, Menu, MessageCircle, Settings, SquarePen, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { authClient } from "../lib/auth-client.ts";
import type { Home } from "../lib/chat.ts";
import type { Language } from "../lib/languages.ts";
import { takeInvite } from "../lib/invite.ts";
import { usePoll } from "../lib/use-poll.ts";
import { ChatHistory } from "./chat-history.tsx";
import { SIGN_OUT, useConfirm } from "./confirm.tsx";
import { ShareId } from "./share-id.tsx";
import { Soon } from "./soon.tsx";
import { Logo } from "./ui.tsx";

const HomeContext = createContext<{ data: (Home & { me: string; languages: Language[] }) | null; error: string; load: () => Promise<void> } | null>(null);
export const useHome = () => useContext(HomeContext)!;

const TABS = [
  { href: "/chats", label: "Chats", Icon: MessageCircle },
  { href: "/people", label: "People", Icon: Users },
  { href: "/settings", label: "Settings", Icon: Settings },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const home = usePoll<Home & { me: string; languages: Language[] }>("/api/home", 8);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => menu.current?.close(), [path]);
  const { confirm, ask } = useConfirm();
  const router = useRouter();
  useEffect(() => {
    const invite = takeInvite();
    if (invite) router.replace(`/people/${invite}`);
  }, [router]);

  const waiting = home.data?.received.length ?? 0;
  const tabs = TABS.map(({ href, label, Icon }) => (
    <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>
      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}{href === "/people" && waiting > 0 ? ` (${waiting})` : ""}</span>
    </Link>
  ));
  const extras = (
    <>
      {home.data && <ChatHistory chats={home.data.chats} />}
      <Soon />
      <div className="bottom">
        {home.data && <ShareId username={home.data.me} className="item">Share my Tansa ID</ShareId>}
        <Link className="item" href="/settings"><Settings size={22} strokeWidth={1.8} aria-hidden="true" />Settings</Link>
        <button className="item" onClick={() => ask({ ...SIGN_OUT, run: async () => { await authClient.signOut(); location.assign("/"); } })}>
          <LogOut size={22} strokeWidth={1.8} aria-hidden="true" />Sign out
        </button>
      </div>
    </>
  );
  const inChat = /^\/chats\/./.test(path);

  return (
    <HomeContext.Provider value={home}>
      <aside className="side"><Link href="/" aria-label="Tansa home"><Logo /></Link><nav aria-label="Main">{tabs}</nav>{extras}</aside>
      <dialog ref={menu} tabIndex={-1} className="drawer" aria-label="Menu" onClick={(event) => (event.target === menu.current || (event.target as Element).closest("a")) && menu.current?.close()}>
        <div className="side"><Link href="/" aria-label="Tansa home"><Logo /></Link>{extras}</div>
      </dialog>
      {confirm}
      <div className="stage">
        {!inChat && (
          <header className="bar">
            <button className="icon" aria-label="Open menu" onClick={() => { menu.current?.showModal(); menu.current?.focus(); }}><Menu size={24} strokeWidth={1.8} /></button>
            <Link href="/" aria-label="Tansa home"><Logo /></Link>
            {path === "/chats" ? <Link className="icon" href="/people" aria-label="New chat"><SquarePen size={22} strokeWidth={1.8} /></Link> : <span className="icon" />}
          </header>
        )}
        {children}
        {!inChat && <nav className="tabs glass" aria-label="Main">{tabs}</nav>}
      </div>
    </HomeContext.Provider>
  );
}
