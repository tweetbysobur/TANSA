import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CHAPTERS, INDEX } from "../../../components/docs-content.tsx";
import { DocsNav } from "../../../components/docs-nav.tsx";
import { LANGUAGES } from "../../../lib/languages.ts";

type Props = { params: Promise<{ chapter: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CHAPTERS.map(({ slug }) => ({ chapter: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { chapter } = await params;
  const found = CHAPTERS.find((c) => c.slug === chapter);
  return found ? { title: `${found.title}, Tansa docs`, description: `${found.english} ${found.sections.map((s) => s.name).join(", ")}.` } : {};
}

export default async function Page({ params }: Props) {
  const { chapter } = await params;
  const at = CHAPTERS.findIndex((c) => c.slug === chapter);
  if (at < 0) notFound();
  const { slug, title, english, sections } = CHAPTERS[at], before = CHAPTERS[at - 1], next = CHAPTERS[at + 1];
  return (
    <div className="d-body">
      <DocsNav key={slug} index={INDEX} slug={slug} />
      <div>
        <div className="d-head"><Link href="/docs"><ArrowLeft size={18} aria-hidden="true" />All chapters</Link><h1>{title}</h1><p>{english}</p></div>
        <main>
          {sections.map((s) => <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}><h2 id={`${s.id}-title`}><a href={`#${s.id}`}>{s.name}</a></h2>{s.body}</section>)}
        </main>
        <nav className="d-next" aria-label="Chapters">
          {next && <Link className="d-ask" href={`/docs/${next.slug}`}><b className="d-letter" lang={next.language}>{LANGUAGES[next.language].letter}</b><span><span lang={next.language}>{next.ask}</span><span>{next.english}</span><strong>Next: {next.title}<ArrowRight size={18} aria-hidden="true" /></strong></span></Link>}
          {before && <Link className="d-back" href={`/docs/${before.slug}`}><ArrowLeft size={18} aria-hidden="true" />{before.title}</Link>}
        </nav>
      </div>
    </div>
  );
}
