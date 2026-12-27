"use client";
import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Index } from "./docs-content.tsx";
import { useFinder } from "./docs-finder.tsx";

const BARS = 44;
const line = () => innerHeight * 0.3; // where the eye is

/** Reads like a voice note: the chapter is the recording, the bars are its text, and they fill as you go. */
export function DocsNav({ index, slug }: { index: Index; slug: string }) {
  const chapter = index.find((c) => c.slug === slug)!;
  const [here, setHere] = useState(chapter.sections[0].id);
  const [bars, setBars] = useState<{ tall: number; id: string }[]>(() => Array.from({ length: BARS }, () => ({ tall: 0.3, id: "" })));
  const wave = useRef<HTMLDivElement>(null);
  const { finder, open } = useFinder(index, here);
  const at = Math.max(0, chapter.sections.findIndex((s) => s.id === here));

  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".d-body main")!;
    const parts = [...main.querySelectorAll<HTMLElement>("section[id]")];
    let frame = 0;

    // Each bar is a slice of the page. The more text in the slice, the taller the bar.
    const measure = () => {
      const top = main.getBoundingClientRect().top, slice = main.offsetHeight / BARS;
      const ink = Array<number>(BARS).fill(0), owner = Array<string>(BARS).fill("");
      for (const part of parts) {
        const box = part.getBoundingClientRect();
        for (let i = 0; i < BARS; i++) if ((i + 0.5) * slice >= box.top - top) owner[i] = part.id;
        for (const el of part.querySelectorAll<HTMLElement>("h2, h3, p, li, td, dt, dd, pre, blockquote")) {
          const own = [...el.childNodes].reduce((n, c) => n + (c.nodeType === 3 || (c as Element).matches?.("code, a, b, span") ? (c.textContent ?? "").length : 0), 0);
          const mid = el.getBoundingClientRect(), i = Math.floor((mid.top + mid.height / 2 - top) / slice);
          if (i >= 0 && i < BARS) ink[i] += own;
        }
      }
      const most = Math.max(...ink, 1);
      setBars(ink.map((n, i) => ({ tall: 0.2 + 0.8 * Math.sqrt(n / most), id: owner[i] || parts[0].id })));
    };
    const read = () => {
      frame = 0;
      const box = main.getBoundingClientRect();
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      const done = end ? 1 : Math.min(1, Math.max(0, (line() - box.top) / box.height));
      wave.current?.style.setProperty("--done", String(done));
      setHere(end ? parts.at(-1)!.id : (parts.findLast((p) => p.getBoundingClientRect().top <= line()) ?? parts[0]).id);
    };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    const size = new ResizeObserver(() => { measure(); queue(); });
    size.observe(main);
    addEventListener("scroll", queue, { passive: true });
    return () => { size.disconnect(); removeEventListener("scroll", queue); cancelAnimationFrame(frame); };
  }, [slug]);

  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.getBoundingClientRect(), main = document.querySelector<HTMLElement>(".d-body main")!;
    const part = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    scrollTo({ top: main.getBoundingClientRect().top + scrollY + part * main.offsetHeight - line(), behavior: "instant" });
  };

  const strip = (className: string) => <div className={className}>{bars.map((b, i) => <i key={i} style={{ height: `${b.tall * 100}%` }} data-here={b.id === here || undefined} />)}</div>;
  return (
    <>
      <nav className="d-side" aria-label="Docs">
        <button type="button" className="d-search" onClick={() => open(true)}><Search size={18} aria-hidden="true" />Search<kbd>/</kbd></button>
        {index.map((c) => (
          <div key={c.slug}>
            <Link href={`/docs/${c.slug}`} aria-current={c.slug === slug ? "page" : undefined}><b className="d-letter" lang={c.lang}>{c.letter}</b>{c.title}</Link>
            {c.slug === slug && <ul>{c.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-current={s.id === here ? "location" : undefined}>{s.name}</a></li>)}</ul>}
          </div>
        ))}
      </nav>
      <div className="d-player">
        <button type="button" onClick={() => open()} aria-label={`Contents. You are in ${chapter.title}, ${chapter.sections[at].name}`}>
          <b className="d-letter" lang={chapter.lang}>{chapter.letter}</b>
          <span><strong>{chapter.sections[at].name}</strong><small>{at + 1} of {chapter.sections.length}</small></span>
        </button>
        <div className="d-wave" ref={wave} aria-hidden="true" onPointerDown={scrub} onPointerMove={scrub}>{strip("d-bars")}{strip("d-bars d-read")}</div>
        <button type="button" className="d-look" onClick={() => open(true)} aria-label="Search the docs"><Search size={20} aria-hidden="true" /></button>
      </div>
      {finder}
    </>
  );
}
