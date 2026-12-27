"use client";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Index } from "./docs-content.tsx";

/** Shows the words around the match, so you can tell why a section came up. */
function Snippet({ text, find }: { text: string; find: string }) {
  const at = text.toLowerCase().indexOf(find);
  if (at < 0) return null;
  const from = at < 36 ? 0 : text.lastIndexOf(" ", at - 24) + 1;
  return <small>{from > 0 && "… "}{text.slice(from, at)}<mark>{text.slice(at, at + find.length)}</mark>{text.slice(at + find.length, at + find.length + 60).replace(/\s\S*$/, "")} …</small>;
}

/** Contents and search in one place. Empty, it lists every section. Press / to open it. */
export function useFinder(index: Index, here?: string) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const router = useRouter();
  const find = text.trim().toLowerCase();
  const found = index.map((c) => ({
    ...c, sections: c.sections
      .map((s) => ({ ...s, rank: !find ? 1 : s.name.toLowerCase().includes(find) ? 3 : s.about.toLowerCase().includes(find) ? 2 : s.text.toLowerCase().includes(find) ? 1 : 0 }))
      .filter((s) => s.rank),
  })).filter((c) => c.sections.length);
  const best = found.flatMap((c) => c.sections.map((s) => ({ href: `/docs/${c.slug}#${s.id}`, rank: s.rank }))).sort((a, b) => b.rank - a.rank)[0];

  const open = (search = false) => {
    setText("");
    dialog.current?.showModal();
    if (search) field.current?.focus();
    else dialog.current?.focus();
  };
  const close = () => dialog.current?.close();

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || dialog.current?.open || (e.target as HTMLElement).closest("input, textarea")) return;
      e.preventDefault();
      open(true);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const finder = (
    <dialog className="d-find" ref={dialog} tabIndex={-1} aria-label="Find in the docs" onClick={(e) => e.target === dialog.current && close()}>
      <form onSubmit={(e) => { e.preventDefault(); if (find && best) { close(); router.push(best.href); } }}>
        <Search size={20} aria-hidden="true" />
        <input ref={field} type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search the docs" aria-label="Search the docs" enterKeyHint="go" autoComplete="off" />
        <button type="button" aria-label="Close" onClick={close}><X size={22} aria-hidden="true" /></button>
      </form>
      <div className="d-found">
        {found.map((c) => (
          <div key={c.slug}>
            <h2><b className="d-letter" lang={c.lang}>{c.letter}</b>{c.title}</h2>
            {c.sections.map((s) => (
              <Link key={s.id} href={`/docs/${c.slug}#${s.id}`} onClick={close} aria-current={here === s.id ? "location" : undefined}>
                {s.name}{find && s.rank === 1 ? <Snippet text={s.text} find={find} /> : <small>{s.about}</small>}
              </Link>
            ))}
          </div>
        ))}
        {!found.length && <p role="status">Nothing matches “{text.trim()}”. Try a shorter word.</p>}
      </div>
    </dialog>
  );
  return { finder, open };
}

export function FindButton({ index }: { index: Index }) {
  const { finder, open } = useFinder(index);
  return <><button type="button" className="d-search" onClick={() => open(true)}><Search size={20} aria-hidden="true" />Search the docs<kbd>/</kbd></button>{finder}</>;
}
