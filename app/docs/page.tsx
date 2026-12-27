import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CHAPTERS, INDEX } from "../../components/docs-content.tsx";
import { FindButton } from "../../components/docs-finder.tsx";
import { HearIt } from "../../components/hear-it.tsx";
import { LANGUAGES } from "../../lib/languages.ts";

const title = "Tansa docs", description = "How Tansa works: the Sarvam AI models, the servers, the database, the API, security, limits and how to run it yourself.";
export const metadata: Metadata = { title, description, openGraph: { title, description, images: "/og.jpg" }, twitter: { card: "summary_large_image" } };

export default function Page() {
  return (
    <main className="d-home">
      <div className="d-cover">
        <img src="/meadow.webp" alt="" />
        <h1>Tansa docs</h1>
        <p>Five questions in five languages. Each answer opens a chapter in English.</p>
        <FindButton index={INDEX} />
      </div>
      <ol className="d-talk">
        {CHAPTERS.map((c) => (
          <li key={c.slug}>
            <div className="d-ask">
              <b className="d-letter" lang={c.language}>{LANGUAGES[c.language].letter}</b>
              <div>
                <p lang={c.language}>{c.ask}</p>
                <p>{c.english}</p>
                <HearIt src={`/docs/${c.slug}.mp3`}>{`Hear it in ${LANGUAGES[c.language].name}`}</HearIt>
              </div>
            </div>
            <div className="d-answer">
              <h2><Link href={`/docs/${c.slug}`}>{c.title}<ArrowRight size={24} aria-hidden="true" /></Link></h2>
              <ul>{c.sections.map((s) => <li key={s.id}><Link href={`/docs/${c.slug}#${s.id}`}><strong>{s.name}</strong><span>{s.about}</span></Link></li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
